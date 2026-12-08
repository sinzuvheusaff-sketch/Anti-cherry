"use strict";

/**
 * Access commands.
 * Dashboard admins (IDs in the "Mga admin" box, or the bot account itself) can give
 * other people access to the admin commands:
 *
 *   !grant @tao [2h|1d]   give access (optional timer)
 *   !revoke @tao          remove access
 *   !access               list who was given access
 *
 * People who were granted access can use admin commands but CANNOT grant/revoke.
 * Under the hood a granted ID is added to cfg.admins, and tracked in cfg.granted
 * so it can be removed again without touching the dashboard admins.
 */

const economy = require("./economy");

const UNIT = { m: 60e3, h: 3600e3, d: 86400e3 };
function parseDuration(t) {
  const m = /^(\d+(?:\.\d+)?)\s*([mhd])$/i.exec(String(t || "").trim());
  if (!m) return null;
  const ms = parseFloat(m[1]) * UNIT[m[2].toLowerCase()];
  return ms >= 60e3 && ms <= 30 * 86400e3 ? ms : null;
}

function ensure(cfg) {
  if (!Array.isArray(cfg.admins)) cfg.admins = [];
  if (!cfg.granted || typeof cfg.granted !== "object") cfg.granted = {};
}

function fmtLeft(until) {
  if (!until) return "walang expiry";
  const s = Math.max(0, Math.round((until - Date.now()) / 1000));
  return s >= 86400 ? `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h` : s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.max(1, Math.ceil(s / 60))}m`;
}

/** Called by the reminder loop: removes expired grants and stale entries. */
function sweep(cfg, save) {
  if (!cfg || !cfg.granted || typeof cfg.granted !== "object") return;
  ensure(cfg);
  const now = Date.now();
  let changed = false;
  for (const [id, g] of Object.entries(cfg.granted)) {
    const expired = g && g.until && g.until <= now;
    const gone = !cfg.admins.map(String).includes(id); // dashboard owner removed him manually
    if (expired || gone) {
      if (expired) cfg.admins = cfg.admins.filter((x) => String(x) !== id);
      delete cfg.granted[id];
      changed = true;
    }
  }
  if (changed && typeof save === "function") save();
}

function isGranted(cfg, id) {
  return Boolean(cfg && cfg.granted && cfg.granted[String(id)]);
}

const commands = {
  grant: {
    admin: true,
    run: async ({ ev, args, cfg, save, S, prefix, isAdmin }) => {
      if (!isAdmin) return "Admin lang pwede nito 🔒";
      ensure(cfg);
      if (isGranted(cfg, ev.senderID)) return "Hindi ka pwedeng magbigay ng access. Dashboard admin lang 🔒";
      const t = economy.targetOf(ev, args);
      if (!t) return `Format: ${prefix}grant @tao [2h|1d]  (mention, reply, o ID)`;
      const id = String(t.id);
      if (id === String(S.uid || "")) return "Bot account na yan, may access na 😎";
      if (cfg.admins.map(String).includes(id) && !isGranted(cfg, id)) return "May access na siya (dashboard admin) ✅";
      let until = null;
      const word = String(t.rest || "").split(/\s+/)[0];
      if (word) {
        const ms = parseDuration(word);
        if (!ms) return `Mali ang oras. Hal: ${prefix}grant @tao 2h (1m hanggang 30d)`;
        until = Date.now() + ms;
      }
      if (!cfg.admins.map(String).includes(id)) cfg.admins.push(id);
      cfg.granted[id] = { by: String(ev.senderID), at: Date.now(), until };
      save();
      const name = (await economy.getNames(S.api, [id]))[id] || id;
      return `✅ Binigyan ng access si ${name} (${until ? "hanggang " + fmtLeft(until) : "hanggang i-revoke"}).\nPwede na siyang gumamit ng admin commands.`;
    },
  },
  revoke: {
    admin: true,
    run: async ({ ev, args, cfg, save, S, prefix, isAdmin }) => {
      if (!isAdmin) return "Admin lang pwede nito 🔒";
      ensure(cfg);
      if (isGranted(cfg, ev.senderID)) return "Hindi ka pwedeng mag-revoke. Dashboard admin lang 🔒";
      const t = economy.targetOf(ev, args);
      if (!t) return `Format: ${prefix}revoke @tao`;
      const id = String(t.id);
      if (!isGranted(cfg, id)) return "Wala siyang binigay na access. (Ang dashboard admin ay tinatanggal sa dashboard.)";
      cfg.admins = cfg.admins.filter((x) => String(x) !== id);
      delete cfg.granted[id];
      save();
      const name = (await economy.getNames(S.api, [id]))[id] || id;
      return `🚫 Tinanggal ang access ni ${name}.`;
    },
  },
  access: {
    admin: true,
    run: async ({ cfg, S }) => {
      ensure(cfg);
      sweep(cfg, () => {});
      const ids = Object.keys(cfg.granted);
      if (!ids.length) return "Walang binigyan ng access ngayon.";
      const names = await economy.getNames(S.api, ids);
      return "🔑 May access:\n" + ids.map((id, i) => `${i + 1}. ${names[id] || id} · ${fmtLeft(cfg.granted[id].until)}`).join("\n");
    },
  },
};

module.exports = { commands, sweep, isGranted };
