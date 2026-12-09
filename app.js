// buckme - a pretend bank app. Everything is fake and lives in localStorage.
const KEY = "buckme_v1";
const $ = (s) => document.querySelector(s);
const fmt = (n) => "£" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = (n) => "£" + Math.round(n).toLocaleString("en-US");
// random digit string, used for the fake card numbers
function rnd(n) {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
  return s;
}
// fake card: starts with 9 so it can never be a real card number
function newCard() {
  const y = ((new Date()).getFullYear() + 3) % 100;
  return { num: "9" + rnd(3) + rnd(4) + rnd(4) + rnd(4), exp: ("0" + (1 + Math.floor(Math.random() * 12))).slice(-2) + "/" + y, cvv: rnd(3), name: "YOUR NAME" };
}
let S = load();
// saved state, falls back to the starting balances on first run
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return s;
  } catch (e) {
  }
  return { pin: null, dark: false, checking: 4590, savings: 150, card: newCard(), people: [{ id: 1, name: "Lucia", pic: "" }, { id: 2, name: "Jason", pic: "" }], tx: [] };
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
  }
}
// tiny pin hash so the pin is not sitting in storage as plain text
function hash(p) {
  let h = 7;
  for (const c of p) h = (h * 31 + c.charCodeAt(0)) % 1000003;
  return "h" + h;
}
// little pop-up message at the bottom of the screen
function toast(t) {
  const e = document.createElement("div");
  e.className = "toast";
  e.textContent = t;
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 2e3);
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
// add an entry to the activity list (newest first)
function addTx(t, amt, note) {
  S.tx.unshift({ t, amt, note, d: Date.now() });
  S.tx = S.tx.slice(0, 100);
}
const ic = (d, w) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// inline svg icons
const ICON = {
  cog: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 1.8),
  home: ic('<path d="M3.5 11 12 3.5 20.5 11"/><path d="M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/>'),
  send: ic('<path d="M21 3 3 10.2l6.6 2.6L12 20z"/><path d="m9.6 12.8L21 3"/>'),
  act: ic('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8h5M9.5 12h5"/>'),
  card: ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>'),
  piggy: ic('<path d="M4 12.6C4 9.6 7 7.6 11 7.6h2.4c1.4 0 2.6.4 3.6 1.1L19.6 7v3.3c.9.8 1.4 1.9 1.4 3.1V16h-2.2l-.9 2.5h-2.5V17h-5v1.5H7.8L6.9 16C5.2 15.2 4 14 4 12.6z"/><circle cx="15.6" cy="11.6" r=".7" fill="currentColor"/><path d="M10 5.6c.8-.8 2.2-.8 3 0"/>'),
  atm: ic('<rect x="4" y="3" width="16" height="18" rx="2.5"/><rect x="7" y="6" width="10" height="5.5" rx="1"/><path d="M9.5 15h5M8 18h8"/><path d="M12 7.2v3.1M13.4 8.1c-.4-.5-2.2-.5-2.2.4 0 1 2.2.5 2.2 1.4 0 .9-1.8.9-2.3.3" stroke-width="1.2"/>', 1.8),
  pin: ic('<path d="M12 21s-6.5-5.6-6.5-10.6a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.4"/>'),
  cam: ic('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  x: ic('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
  lock: ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 2.8),
  back: ic('<path d="M21 5H9l-6 7 6 7h12z"/><path d="m13 9.5 5 5M18 9.5l-5 5"/>', 1.9)
};
const fmtB = (n) => Number.isInteger(+n) ? "£" + Math.round(n).toLocaleString("en-US") : fmt(n);
// round avatar: uploaded picture if there is one, otherwise initials
function avatar(p) {
  let h = 0;
  const n = (p.name || "?") + (p.id || "");
  for (const c of n) h = h * 31 + c.charCodeAt(0) >>> 0;
  const skin = ["#f3cdb0", "#e0a87c", "#b9774f", "#7e4f33"][h % 4], hair = ["#2b1d16", "#5a3825", "#c28a3a", "#1d1233", "#a5301f"][(h >>> 2) % 5], bg = ["#e6dcff", "#ffd9ea", "#d6efff", "#fff0c4"][(h >>> 4) % 4], shirt = ["#6d28f0", "#e5484d", "#1d9a5a", "#1d1233"][(h >>> 6) % 4], style = (h >>> 8) % 3;
  const back = style === 1 ? `<path d="M9 46V23a15 15 0 0 1 30 0v23z" fill="${hair}"/>` : "";
  const top = style === 2 ? `<circle cx="17" cy="14" r="5" fill="${hair}"/><circle cx="24" cy="11.5" r="5.5" fill="${hair}"/><circle cx="31" cy="14" r="5" fill="${hair}"/>` : `<path d="M14 22c0-8 5-12.500 10-12.500S34 14 34 22c-3-4-6.500-5.500-10-5.500S17 18 14 22z" fill="${hair}"/>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/>${back}<path d="M7 48c2-9.500 9-13 17-13s15 3.500 17 13z" fill="${shirt}"/><circle cx="24" cy="23" r="10" fill="${skin}"/>${top}<circle cx="20.300" cy="24" r="1.300" fill="#2b1d16"/><circle cx="27.700" cy="24" r="1.300" fill="#2b1d16"/><path d="M20.500 28q3.500 3 7 0" stroke="#2b1d16" stroke-width="1.400" fill="none" stroke-linecap="round"/></svg>`;
}
function pic(p, cls) {
  return p.pic ? `<img class="${cls}" src="${p.pic}">` : `<div class="${cls}">${avatar(p)}</div>`;
}
// pin pad modal, resolves with the entered pin or null if cancelled
function askPin(title, sub) {
  return new Promise((res) => {
    let v = "";
    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = `<div class="sheet center"><div class="big" style="font-size:20px">${title}</div><div class="sub">${sub || ""}</div><div class="dots"></div><div class="pad"></div><button class="btn ghost" id="pc">Cancel</button></div>`;
    document.body.appendChild(m);
    const dots = m.querySelector(".dots"), pad = m.querySelector(".pad");
    const draw = () => dots.innerHTML = [0, 1, 2, 3].map((i) => `<i class="${i < v.length ? "f" : ""}"></i>`).join("");
    draw();
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].forEach((k) => {
      const b = document.createElement("button");
      if (k === "⌫") b.innerHTML = ICON.back;
      else b.textContent = k;
      if (!k) b.style.visibility = "hidden";
      b.onclick = () => {
        if (k === "⌫") v = v.slice(0, -1);
        else if (v.length < 4) v += k;
        draw();
        if (v.length === 4) {
          setTimeout(() => {
            m.remove();
            res(v);
          }, 120);
        }
      };
      pad.appendChild(b);
    });
    m.querySelector("#pc").onclick = () => {
      m.remove();
      res(null);
    };
  });
}
// ask for the pin before showing anything private
async function verifyPin(why) {
  for (let i = 0; i < 3; i++) {
    const p = await askPin("Enter your PIN", why);
    if (p === null) return false;
    if (hash(p) === S.pin) return true;
    toast("Wrong PIN");
  }
  return false;
}
// first launch: make the user choose a 4 digit pin
async function setupPin() {
  for (; ; ) {
    const a = await askPinNoCancel("Create a PIN", "Choose 4 digits. You'll use it for settings, your card and sending money.");
    const b = await askPinNoCancel("Confirm your PIN", "Enter it again");
    if (a === b) {
      S.pin = hash(a);
      save();
      return;
    }
    toast("PINs didn't match");
  }
}
function askPinNoCancel(t, s) {
  return askPin(t, s).then((v) => {
    if (v === null) return askPinNoCancel(t, s);
    document.querySelectorAll(".modal .btn.ghost").forEach(() => {
    });
    return v;
  });
}
let tab = "home", view = null, logoTaps = 0, logoTimer;
// redraw the whole screen from the current state
function render() {
  document.body.classList.toggle("dark", !!S.dark);
  let body = "";
  if (view === "settings") body = settingsView();
  else if (tab === "home") body = homeView();
  else if (tab === "send") body = sendView();
  else body = activityView();
  $("#app").innerHTML = `<header><div style="display:flex;align-items:center"><div class="logo" id="lg"></div></div><div class="hr"><div class="avs">${S.people.slice(0, 3).map((p) => pic(p, "av")).join("")}</div>${view === "settings" ? "" : `<button class="cog" id="cog" aria-label="Settings">${ICON.cog}</button>`}</div></header>
 <main id="main">${body}</main>
 ${view === "settings" ? "" : `<nav><button data-t="home" class="${tab === "home" ? "on" : ""}"><span class="ic">${ICON.home}</span>Home</button><button data-t="send" class="${tab === "send" ? "on" : ""}"><span class="ic">${ICON.send}</span>Send</button><button data-t="act" class="${tab === "act" ? "on" : ""}"><span class="ic">${ICON.act}</span>Activity</button></nav>`}`;
  $("#lg").onclick = () => {
    if (view === "settings") return;
    logoTaps++;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => logoTaps = 0, 1500);
    if (logoTaps >= 5) {
      logoTaps = 0;
      openSettings();
    }
  };
  {
    const cg = $("#cog");
    if (cg) cg.onclick = openSettings;
  }
  document.querySelectorAll("nav button").forEach((b) => b.onclick = () => {
    tab = b.dataset.t;
    render();
  });
  bind();
}
// settings are behind the pin
async function openSettings() {
  if (await verifyPin("Unlock settings")) {
    view = "settings";
    render();
  }
}
window.goBack = function() {
  if (view === "settings") {
    view = null;
    render();
    return true;
  }
  if (tab !== "home") {
    tab = "home";
    render();
    return true;
  }
  return false;
};
// the sad guy shown while savings are low; pupils and flies are animated in css/svg
const MASCOT_SRC = "mascot.webp";
function mascotSad() {
  const fly = (path, dur, begin) => `<g><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/><g class="buzz"><ellipse class="wg" cx="-11" cy="-11" rx="15" ry="7" fill="#fff" opacity=".75" transform="rotate(-25 -11 -11)"/><ellipse class="wg w2" cx="11" cy="-11" rx="15" ry="7" fill="#fff" opacity=".75" transform="rotate(25 11 -11)"/><ellipse cx="0" cy="0" rx="14" ry="12" fill="#201a36"/><circle cx="4" cy="-4" r="3.500" fill="#fff" opacity=".85"/></g></g>`;
  return `<svg class="mascot img" viewBox="0 0 960 960" aria-hidden="true"><defs>
 <clipPath id="eyeL"><ellipse cx="460" cy="522" rx="92" ry="50"/></clipPath>
 <clipPath id="eyeR"><ellipse cx="658" cy="535" rx="70" ry="58"/></clipPath></defs>
 <image href="${MASCOT_SRC}" x="0" y="0" width="960" height="960"/>
 <g clip-path="url(#eyeL)"><circle class="pp" cx="444" cy="530" r="28" fill="#4f1f8a"/></g>
 <g clip-path="url(#eyeR)"><circle class="pp" cx="649" cy="545" r="28" fill="#4f1f8a"/></g>
 ${fly("M690 130C800 60 900 160 860 250C820 330 700 300 640 230C590 170 620 150 690 130Z", 6.5, -1)}
 ${fly("M90 520C40 420 110 300 190 330C260 360 230 470 170 560C130 620 60 600 90 520Z", 8, -3)}
 ${fly("M420 90C500 20 620 60 600 140C580 210 450 200 380 160C340 130 370 110 420 90Z", 5.2, -2)}
 </svg>`;
}
// mascot drawing for each savings tier
function mascot(tier) {
  if (tier === 0) return mascotSad();
  const sad = tier === 0;
  const c1 = sad ? "#d4cde0" : "#ffffff", c2 = sad ? "#b2aac4" : "#e6d9ff";
  const stub = [[48, 88], [53, 92], [58, 96], [63, 99], [68, 101], [73, 102], [45, 93], [50, 97], [56, 101], [62, 104], [68, 105], [43, 84], [52, 85], [57, 90], [73, 98], [78, 99], [80, 94], [47, 81]].map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="1" fill="#8b82a2" opacity=".75"/>`).join("");
  const flyDot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#1f1a33"/><circle cx="${x + 1}" cy="${y - 1.6}" r="1" fill="#fff" opacity=".85"/>`;
  const flies = sad ? `<g class="fl">${flyDot(60, 13)}</g><g class="fl b">${flyDot(27, 36)}</g><g class="fl c">${flyDot(104, 24)}</g>` : `<path d="M22 28l2-6 2 6-6-2 6-2z" fill="#fff" opacity=".9"/><path d="M104 22l1.8-5 1.8 5-5-1.8 5-1.8z" fill="#fff" opacity=".9"/>`;
  const face = sad ? `<path d="M56 51h26M61.5 46.5v9M69 46.500v9M76.500 46.500v9" stroke="#6b5a9a" stroke-width="1.7" stroke-linecap="round"/>
   <ellipse cx="57" cy="69" rx="8" ry="6.500" fill="#fff"/><ellipse cx="80" cy="71" rx="8" ry="6.800" fill="#fff"/>
   <path d="M49 69a8 6.500 0 0 1 16 0z" fill="#c3b4e0"/><path d="M72 71a8 6.800 0 0 1 16 0z" fill="#c3b4e0"/>
   <circle cx="56" cy="71.500" r="2.900" fill="#4b4170"/><circle cx="80" cy="74" r="2.900" fill="#4b4170"/>
   <path d="M47 64Q66 57 91 73" stroke="#4a3a78" stroke-width="2.600" fill="none" stroke-linecap="round"/>
   <path d="M50 76q7 4 14 0M73 78q7 4 14 0" stroke="#9d92bd" stroke-width="1.300" fill="none" stroke-linecap="round"/>
   <path d="M84 79q4 5 0 9q-4-4 0-9z" fill="#f7f4fd" stroke="#cfc6e6" stroke-width=".6"/>
   ${stub}
   <path d="M66 80q2.500-4.500 5.500-1l-1 5h-3.500z" fill="#4f2a6e"/>
   <ellipse cx="69" cy="90" rx="8" ry="3.200" fill="#b0207a"/><ellipse cx="69" cy="89.400" rx="5.500" ry="1.700" fill="#ee6fb4"/>` : `<g transform="translate(4,5)"><ellipse cx="58" cy="58" rx="7" ry="8" fill="#fff"/><ellipse cx="77" cy="58" rx="7" ry="8" fill="#fff"/><circle cx="59" cy="59" r="4" fill="#2b1060"/><circle cx="78" cy="59" r="4" fill="#2b1060"/><circle cx="60.500" cy="57" r="1.300" fill="#fff"/><circle cx="79.500" cy="57" r="1.300" fill="#fff"/>
   ${tier >= 2 ? `<rect x="48" y="50" width="20" height="14" rx="6" fill="#1d1233"/><rect x="68" y="50" width="20" height="14" rx="6" fill="#1d1233"/><path d="M68 55h0" stroke="#1d1233" stroke-width="3"/><path d="M51 53l5 0" stroke="#7a6ac0" stroke-width="2" stroke-linecap="round"/><path d="M71 53l5 0" stroke="#7a6ac0" stroke-width="2" stroke-linecap="round"/>` : ""}
   <circle cx="50" cy="73" r="4.500" fill="#ff9ec4" opacity=".7"/><circle cx="87" cy="73" r="4.500" fill="#ff9ec4" opacity=".7"/>
   <path d="M57 76q11 12 23 0z" fill="#2b1060"/><path d="M62 82q6 4 12 0" stroke="#e8749f" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const crown = tier >= 3 ? `<path d="M56 28l3-14 9 8 8-11 8 11 9-8 3 14z" fill="#ffcf3f" stroke="#c98f00" stroke-width="2" stroke-linejoin="round"/>` : "";
  return `<svg class="mascot" viewBox="0 0 124 124" aria-hidden="true"><defs><linearGradient id="mb" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="100" y2="110"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
 <ellipse cx="68" cy="113" rx="30" ry="5" fill="#000" opacity=".18"/>
 <path d="M62 12C40 12 22 34 22 64s14 44 36 46C40 100 32 82 32 64s6-32 22-42c-3-4-2-7 8-10z" fill="#6d28f0"/>
 <ellipse cx="70" cy="72" rx="34" ry="36" fill="url(#mb)"/>
 <ellipse cx="63" cy="35" rx="19" ry="14" transform="rotate(-14 63 35)" fill="url(#mb)"/>
 ${face}${crown}${flies}</svg>`;
}
// savings goals: [amount needed, tier name]
const TIERS = [[0, "Bucked Dry"], [5e3, "Stacking Bucks"], [25e3, "Buck Wild"], [1e5, "Big Bucks"]];
function tierInfo(s) {
  let i = 0;
  TIERS.forEach((t, k) => {
    if (s >= t[0] && (k > 0 || true)) i = k;
  });
  const cur = TIERS[i], nxt = TIERS[i + 1];
  return { i, name: cur[1], goal: nxt ? nxt[0] : null, pct: nxt ? Math.min(100, (s - cur[0]) / (nxt[0] - cur[0]) * 100) : 100 };
}
// ---- screens ----
function homeView() {
  const t = tierInfo(S.savings);
  return `<div class="bal2"><div class="wm"></div><div class="wmk">buckme</div><div class="amt2">${fmtB(S.checking)}</div>
  <button class="pill2" id="showCard">${ICON.card}<span>Checking Account</span></button></div>
 <div class="sav"><div class="panel ${t.i === 0 ? "sad" : "ok"}">${mascot(t.i)}</div>
  <div class="samt">${fmtB(S.savings)}</div>
  <div class="bar"><i style="width:${t.pct}%"></i></div>
  <div class="goal">${t.goal ? fmt0(t.goal - S.savings) + " to next goal" : "All goals reached!"}</div>
  <div class="pill3">${ICON.piggy}<span>Family Savings</span></div>
  <div class="tag" style="margin:10px 0 4px">${t.name}</div>
  <div class="tiers">${TIERS.map((x, k) => `<div class="tier ${k <= t.i ? "on" : ""}">${k <= t.i ? ICON.check : ICON.lock}</div>`).join("")}</div>
  <button class="btn" id="tr">Buck Yourself</button><button class="btn ghost" id="vt">View Transactions</button></div>
 <div class="card atm"><div class="atmrow">${ICON.atm}<div style="text-align:left"><div class="big" style="font-size:22px">ATM Finder</div><div class="sub">Find cash near you</div></div></div>
  <button class="pill" id="atm" style="margin-top:14px">${ICON.pin}<span>Find nearest ATM</span></button></div>`;
}
function sendView() {
  const sel = window._sel || S.people[0] && S.people[0].id;
  if (!S.people.length) return `<div class="card center"><div class="big">No contacts yet</div><p class="sub">Add people in the hidden settings (tap the buckme logo 5 times).</p></div>`;
  return `<div class="card"><div class="big" style="font-size:20px">Send money</div><div class="sub">From checking · ${fmt(S.checking)}</div>
 <div class="ppl">${S.people.map((p) => `<div class="pp ${p.id == sel ? "sel" : ""}" data-p="${p.id}">${pic(p, "pic")}${esc(p.name)}</div>`).join("")}</div>
 <label>Amount</label><input id="amt" type="number" inputmode="decimal" placeholder="0.00"><label>Note (optional)</label><input id="note" placeholder="What's it for?">
 <button class="btn" id="sendBtn">Send</button></div>`;
}
function activityView() {
  if (!S.tx.length) return `<div class="card center sub">No activity yet</div>`;
  return `<div class="card">${S.tx.map((x) => `<div class="row"><div class="grow"><b>${esc(x.t)}</b><div class="sub">${esc(x.note || "")} ${new Date(x.d).toLocaleDateString()}</div></div><b class="${x.amt < 0 ? "out" : "in"}">${x.amt < 0 ? "-" : "+"}${fmt(Math.abs(x.amt))}</b></div>`).join("")}</div>`;
}
function settingsView() {
  return `<div class="card"><div class="big" style="font-size:20px">Settings</div>
 <div class="sw" style="margin-top:12px"><b>Dark mode</b><input type="checkbox" id="dk" ${S.dark ? "checked" : ""}></div></div>
 <div class="card"><b>Balances</b><label>Checking</label><input id="ec" type="number" step="0.01" value="${S.checking}"><label>Savings</label><input id="es" type="number" step="0.01" value="${S.savings}"><button class="btn" id="sb">Save balances</button></div>
 <div class="card"><b>People</b>${S.people.map((p) => `<div class="row" data-id="${p.id}">${pic(p, "pic")}<input class="pn" value="${esc(p.name)}" style="margin:0"><button class="btn ghost pk" style="width:auto;margin:0;padding:10px">${ICON.cam}</button><button class="btn danger pd" style="width:auto;margin:0;padding:10px">${ICON.x}</button></div>`).join("")}<button class="btn ghost" id="addP">+ Add person</button></div>
 <div class="card"><b>Card</b><label>Name on card</label><input id="cn" value="${esc(S.card.name)}"><button class="btn" id="cs">Save name</button><button class="btn ghost" id="cr">Generate new card numbers</button></div>
 <div class="card"><button class="btn ghost" id="cp">Change PIN</button><button class="btn danger" id="rs">Reset everything</button><p class="sub center">buckme is a pretend bank for fun. No real money, no real accounts.</p></div>
 <button class="btn" id="done">Done</button>`;
}
// click handlers for the main screens
function bind() {
  const g = (id) => document.getElementById(id);
  if (g("showCard")) g("showCard").onclick = async () => {
    if (await verifyPin("Show card")) {
      const c = S.card;
      const m = document.createElement("div");
      m.className = "modal";
      m.innerHTML = `<div class="sheet"><div class="bank"><div class="mini"></div><div class="chip"></div><div class="num">${c.num.replace(/(.{4})/g, "$1 ").trim()}</div><div style="display:flex;justify-content:space-between"><div><div style="font-size:10px;opacity:.7">CARDHOLDER</div>${esc(c.name)}</div><div><div style="font-size:10px;opacity:.7">EXPIRES</div>${c.exp}</div><div><div style="font-size:10px;opacity:.7">CVV</div>${c.cvv}</div></div></div><button class="btn" id="cc">Close</button></div>`;
      document.body.appendChild(m);
      m.querySelector("#cc").onclick = () => m.remove();
    }
  };
  if (g("atm")) g("atm").onclick = () => {
    if (window.Android) Android.findAtm();
    else window.open("https://www.google.com/maps/search/ATM+near+me");
  };
  if (g("vt")) g("vt").onclick = () => {
    tab = "act";
    render();
  };
  if (g("tr")) g("tr").onclick = transferModal;
  document.querySelectorAll(".pp").forEach((e) => e.onclick = () => {
    window._sel = +e.dataset.p;
    render();
  });
  if (g("sendBtn")) g("sendBtn").onclick = async () => {
    const a = parseFloat(g("amt").value);
    const p = S.people.find((x) => x.id == (window._sel || S.people[0].id));
    if (!(a > 0)) return toast("Enter an amount");
    if (a > S.checking) return toast("Not enough in checking");
    if (!await verifyPin("Send " + fmt(a) + " to " + p.name)) return;
    S.checking = +(S.checking - a).toFixed(2);
    addTx("Sent to " + p.name, -a, g("note").value);
    save();
    toast("Sent " + fmt(a) + " to " + p.name);
    tab = "home";
    render();
  };
  if (view === "settings") bindSettings();
}
// move money between checking and savings
function transferModal() {
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="sheet"><div class="big" style="font-size:20px">Buck Yourself</div><div class="sub">Checking ${fmt(S.checking)} · Savings ${fmt(S.savings)}</div>
 <label>Direction</label><select id="dir"><option value="in">Checking → Savings</option><option value="out">Savings → Checking</option></select><label>Amount</label><input id="ta" type="number" inputmode="decimal" placeholder="0.00">
 <button class="btn" id="go">Transfer</button><button class="btn ghost" id="x">Cancel</button></div>`;
  document.body.appendChild(m);
  m.querySelector("#x").onclick = () => m.remove();
  m.querySelector("#go").onclick = () => {
    const a = parseFloat(m.querySelector("#ta").value), d = m.querySelector("#dir").value;
    if (!(a > 0)) return toast("Enter an amount");
    if (d === "in") {
      if (a > S.checking) return toast("Not enough in checking");
      S.checking = +(S.checking - a).toFixed(2);
      S.savings = +(S.savings + a).toFixed(2);
      addTx("To savings", -a, "Family Savings");
    } else {
      if (a > S.savings) return toast("Not enough in savings");
      S.savings = +(S.savings - a).toFixed(2);
      S.checking = +(S.checking + a).toFixed(2);
      addTx("From savings", a, "Family Savings");
    }
    save();
    m.remove();
    toast("Done");
    render();
  };
}
// click handlers for the settings screen
function bindSettings() {
  const g = (id) => document.getElementById(id);
  g("dk").onchange = (e) => {
    S.dark = e.target.checked;
    save();
    render();
  };
  g("sb").onclick = () => {
    S.checking = +parseFloat(g("ec").value || 0).toFixed(2);
    S.savings = +parseFloat(g("es").value || 0).toFixed(2);
    save();
    toast("Saved");
  };
  document.querySelectorAll(".row[data-id]").forEach((r) => {
    const p = S.people.find((x) => x.id == r.dataset.id);
    r.querySelector(".pn").onchange = (e) => {
      p.name = e.target.value || "Friend";
      save();
    };
    r.querySelector(".pd").onclick = () => {
      S.people = S.people.filter((x) => x !== p);
      save();
      render();
    };
    r.querySelector(".pk").onclick = () => {
      const f = document.createElement("input");
      f.type = "file";
      f.accept = "image/*";
      f.onchange = () => {
        const file = f.files[0];
        if (!file) return;
        const rd = new FileReader();
        rd.onload = () => {
          const im = new Image();
          im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 128;
            const x = c.getContext("2d");
            const s = Math.min(im.width, im.height);
            x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 128, 128);
            p.pic = c.toDataURL("image/jpeg", 0.8);
            save();
            render();
          };
          im.src = rd.result;
        };
        rd.readAsDataURL(file);
      };
      f.click();
    };
  });
  g("addP").onclick = () => {
    S.people.push({ id: Date.now(), name: "New person", pic: "" });
    save();
    render();
  };
  g("cs").onclick = () => {
    S.card.name = (g("cn").value || "YOUR NAME").toUpperCase();
    save();
    toast("Saved");
  };
  g("cr").onclick = () => {
    const n = S.card.name;
    S.card = newCard();
    S.card.name = n;
    save();
    toast("New card made");
  };
  g("cp").onclick = async () => {
    const a = await askPin("New PIN", "Enter 4 digits");
    if (a === null) return;
    const b = await askPin("Confirm new PIN", "");
    if (a === b) {
      S.pin = hash(a);
      save();
      toast("PIN changed");
    } else toast("PINs didn't match");
  };
  g("rs").onclick = () => {
    if (confirm("Reset everything?")) {
      localStorage.removeItem(KEY);
      location.reload();
    }
  };
  g("done").onclick = () => {
    view = null;
    render();
  };
}
// splash screen for 3 seconds, then ask for a pin if none is set
async function start() {
  const sp = document.createElement("div");
  sp.className = "splash";
  sp.innerHTML = '<div class="pat"></div><img src="logo-white.png"><h1>buckme</h1><div class="ld"><i></i></div>';
  document.body.appendChild(sp);
  render();
  setTimeout(async () => {
    sp.remove();
    if (!S.pin) {
      await setupPin();
    }
  }, 3e3);
}
start();
