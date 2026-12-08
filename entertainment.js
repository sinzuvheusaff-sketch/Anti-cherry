"use strict";

/**
 * Entertainment commands (offline, no API keys needed).
 *   joke hugot pickup fact truth dare wyr rps ship rate mock reverse
 * Plugged into commands.js with:  Object.assign(COMMANDS, entertainment.commands)
 */

const economy = require("./economy");

const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

const JOKES = [
  "Bakit hindi pwedeng magtago ang bisikleta? Kasi laging two-tired 🚲",
  "Ano sabi ng 0 sa 8? Nice belt! 😂",
  "Bakit malungkot ang calendar? Kasi laging nade-date lang, di naman pinopormahan 📅",
  "Anong tawag sa isda na walang mata? Fsh 🐟",
  "Bakit nag-aral ang kamatis? Para maging well-red 🍅",
  "Ano ang paboritong subject ng pusa? Mew-sic 🐱",
  "Bakit galit ang WiFi sa tao? Kasi lagi siyang nawawalan ng connection sa'yo 📶",
  "Anong sabi ng kisame sa pader? Wag kang mag-alala, nandito lang ako sa taas mo 😌",
  "Bakit di marunong magsinungaling ang elevator? Kasi alam niya ang ups and downs 🛗",
  "Ano ang tawag sa aso na marunong mag-magic? Labracadabrador 🐕",
  "Bakit laging pagod ang kutson? Kasi buong gabi siyang may pasanin 🛏",
  "Bakit nagdala ng hagdan si Juan sa bar? Kasi sabi nila, drinks are on the house 🪜",
];
const HUGOT = [
  "Sana ako na lang ang Monday mo — kahit ayaw mo, lagi akong babalik 💔",
  "Di ako battery pero ubos na ubos na ako sa'yo 🔋",
  "Parang WiFi lang yan — kahit malapit ka, di ka pa rin connected sa akin 📶",
  "Hindi ako Math pero ikaw ang problema na gusto kong solusyunan 📐",
  "Sana maging load ako — kahit papaano, may gumagamit sa akin 📱",
  "Ang pag-ibig parang exam — walang kopyahan, walang sagot 'til the end 📝",
  "Hindi ako Google pero ikaw ang hinahanap ko sa lahat ng tanong ko 🔎",
  "Parang kape ka — masakit sa tiyan pero hinahanap-hanap ko pa rin ☕",
  "Di naman ako ulan, pero bakit lagi akong napapabayaan kapag sumikat na ang araw? 🌧",
  "Minsan, ang pinakamabigat dalhin ay yung 'kamusta' na hindi na sinasagot 💭",
];
const PICKUP = [
  "Are you WiFi? Kasi nararamdaman ko ang connection natin 📶",
  "Kape ka ba? Kasi di ako makatulog kakaisip sa'yo ☕",
  "Pwede ba kitang maging screen saver? Kasi gusto kitang tinitingnan araw-araw 📱",
  "Are you a parking ticket? Kasi may 'fine' kang nakasulat sa mukha mo 😏",
  "Tatlong salita lang: 'Pwede ba kitang tulungan?' ...ay, apat pala. Basta pwede? 😌",
  "Calculator ka ba? Kasi tuwing kasama kita, bumibilis ang bilang ng puso ko 🧮",
  "Sana library card ako — para laging nasa'yo ang hiram kong oras 📚",
  "Pagod ka na ba? Kasi buong araw kang tumatakbo sa isip ko 🏃",
];
const FACTS = [
  "Ang honey ay halos hindi nasisira. May natagpuang honey sa sinaunang libingan na nakakain pa 🍯",
  "Ang octopus ay may tatlong puso 🐙",
  "Mas marami pang posibleng galaw sa chess kaysa sa bilang ng atoms sa observable universe ♟",
  "Ang saging ay technically berry, pero ang strawberry ay hindi 🍌",
  "Ang mga pating ay mas matagal nang nabubuhay kaysa sa mga puno 🦈",
  "Mas mabilis ang pagdaloy ng kidlat kaysa sa pag-reply ng crush mo ⚡ (joke lang, pero totoo na ang kidlat ay mga 270,000 km/h)",
  "Ang puso ng hipon ay nasa ulo niya 🦐",
  "Ang Pilipinas ay may mahigit 7,600 na isla 🇵🇭",
  "Ang mga otter ay may hawak-kamay habang natutulog para hindi sila magkahiwalay 🦦",
];
const TRUTH = [
  "Ano ang pinakamahabang oras na hindi ka naligo? 🚿",
  "Sino ang huling taong na-stalk mo online? 👀",
  "Ano ang pinaka-nakakahiyang nangyari sa'yo sa school?",
  "Anong kanta ang secret guilty pleasure mo? 🎵",
  "Ano ang huling kasinungalingang sinabi mo?",
  "Sino sa GC na ito ang pinaka-gusto mong katabi sa byahe?",
  "Ano ang pinaka-weird mong ugali kapag mag-isa ka?",
  "Anong pagkain ang kakainin mo araw-araw kahit hindi ka magsawa? 🍜",
  "Ano ang pinakamalaking pangarap mo na hindi mo pa sinasabi kahit kanino?",
  "Ano ang unang naiisip mo paggising mo sa umaga?",
];
const DARE = [
  "I-send mo sa GC ang pinaka-weird mong selfie ngayon 🤳",
  "Magpalit ng nickname sa pinaka-nakakatawang pangalan sa loob ng 10 minuto 😂",
  "Mag-voice message ng kantang pinakagusto mo (kahit sintunado) 🎤",
  "I-text ang huling kausap mo ng 'miss na kita' tapos i-screenshot (kung okay lang sa'yo) 🙈",
  "Mag-post ng 'Good morning' kahit gabi na 🌙",
  "Sumagot ng puro emoji sa susunod na 5 mensahe 😎",
  "Ikuwento ang pinaka-nakakatawang nangyari sa'yo ngayong linggo",
  "Mag-send ng picture ng kasalukuyan mong kinakain 🍽",
];
const WYR = [
  "Mas pipiliin mo ba: libreng pagkain habambuhay o libreng byahe habambuhay? 🍔✈️",
  "Mas pipiliin mo ba: marinig ang iniisip ng iba o makita ang hinaharap? 🔮",
  "Mas pipiliin mo ba: laging late o laging sobrang aga?",
  "Mas pipiliin mo ba: walang internet o walang aircon/pamaypay? 🌐❄️",
  "Mas pipiliin mo ba: lumipad o maging invisible? 🦸",
  "Mas pipiliin mo ba: mabuhay sa beach o sa bundok? 🏖⛰",
  "Mas pipiliin mo ba: palaging maulan o palaging mainit?",
  "Mas pipiliin mo ba: magaling kumanta o magaling sumayaw? 🎤💃",
];

const RPS = { rock: "🪨", paper: "📄", scissors: "✂️" };
const RPS_ALIAS = { bato: "rock", rock: "rock", r: "rock", papel: "paper", paper: "paper", p: "paper", gunting: "scissors", scissors: "scissors", s: "scissors" };

function mentionIds(ev) {
  return ev && ev.mentions && typeof ev.mentions === "object" ? Object.keys(ev.mentions).map(String) : [];
}

const commands = {
  joke: { run: async () => `😂 ${pickOne(JOKES)}` },
  hugot: { run: async () => `💔 ${pickOne(HUGOT)}` },
  pickup: { run: async () => `😏 ${pickOne(PICKUP)}` },
  fact: { run: async () => `🧠 ${pickOne(FACTS)}` },
  truth: { run: async () => `🫣 TRUTH: ${pickOne(TRUTH)}` },
  dare: { run: async () => `😈 DARE: ${pickOne(DARE)}` },
  wyr: { run: async () => `🤔 ${pickOne(WYR)}` },

  rps: {
    run: async ({ args, prefix }) => {
      const mine = RPS_ALIAS[String(args || "").trim().toLowerCase()];
      if (!mine) return `Format: ${prefix}rps bato|papel|gunting`;
      const bot = pickOne(Object.keys(RPS));
      const beats = { rock: "scissors", paper: "rock", scissors: "paper" };
      const res = mine === bot ? "Tabla! 🤝" : beats[mine] === bot ? "Panalo ka! 🎉" : "Talo ka! Ako ang panalo 😎";
      return `${RPS[mine]} vs ${RPS[bot]}\n${res}`;
    },
  },

  ship: {
    run: async ({ ev, S, prefix }) => {
      const ids = mentionIds(ev);
      let a, b;
      if (ids.length >= 2) [a, b] = ids;
      else if (ids.length === 1) [a, b] = [String(ev.senderID), ids[0]];
      else return `Format: ${prefix}ship @tao1 @tao2 (o @tao lang para kayo ng ma-mention)`;
      const names = await economy.getNames(S.api, [a, b]);
      const pct = hash([a, b].sort().join(":")) % 101;
      const bar = "💗".repeat(Math.round(pct / 10)) + "🖤".repeat(10 - Math.round(pct / 10));
      const verdict = pct >= 85 ? "Soulmates na! 💍" : pct >= 60 ? "May pag-asa! 😍" : pct >= 35 ? "Friends muna 😌" : "Hmm... baka next life 😭";
      return `💘 ${names[a] || "User 1"} + ${names[b] || "User 2"}\n${bar} ${pct}%\n${verdict}`;
    },
  },

  rate: {
    run: async ({ ev, args, S, prefix }) => {
      const ids = mentionIds(ev);
      let label = String(args || "").trim();
      if (ids.length) {
        const names = await economy.getNames(S.api, [ids[0]]);
        label = names[ids[0]] || "siya";
      }
      if (!label) return `Format: ${prefix}rate <kahit ano> o ${prefix}rate @tao`;
      const score = hash(label.toLowerCase()) % 11;
      return `⭐ Rating ng "${label.slice(0, 60)}": ${score}/10`;
    },
  },

  mock: {
    run: async ({ args, prefix }) => {
      if (!args) return `Format: ${prefix}mock <text>`;
      let up = false;
      return [...args.slice(0, 200)].map((c) => (/[a-z]/i.test(c) ? ((up = !up) ? c.toUpperCase() : c.toLowerCase()) : c)).join("");
    },
  },
  reverse: {
    run: async ({ args, prefix }) => (args ? [...args.slice(0, 200)].reverse().join("") : `Format: ${prefix}reverse <text>`),
  },
};

module.exports = { commands };
