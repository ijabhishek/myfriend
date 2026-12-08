(() => {
  /* ============ EDIT THESE ============ */
  const CONFIG = {
    name: "",                              // optional, e.g. "Priya". Leave "" to skip.
    birthday: new Date(2026, 11, 28, 0, 0, 0), // 28 Dec 2026, 00:00 (month is 0-based)
    birthYear: 2001,
    musicFile: "",                         // optional: "music.mp3" (put the file beside index.html)
    letter: [
      "Dear you,",
      "Wishing you a beautiful year ahead.",
      "You are truly a lovely person with a kind heart and a wonderful nature. Never lose that goodness.",
      "Stay happy, blessed, and keep smiling! 🌸",
      "Happy birthday."
    ]
  };

  // One quote per day. The number of days left picks the quote.
  const DAILY = [
    "Today the whole sky is yours.",
    "One sleep left. The sun is already practicing its happy dance.",
    "Two days to go, and the birds have stopped singing about anything else.",
    "Three days left. The trees are rehearsing their best sway.",
    "Four days. Somewhere a cake is dreaming about you.",
    "Five days to go. Even the clouds are hurrying.",
    "Six more sunrises, and each one brings your day closer.",
    "One week! The sun counted twice just to be sure.",
    "Eight days. The birds wrote you a song and keep forgetting the ending.",
    "Nine days to go. Good things take time, and you are one of the best.",
    "Ten days left. The whole garden is whispering your name.",
    "Eleven days. The sun asked the moon for a little more patience.",
    "Twelve days to go, and the stars are picking their spots to shine.",
    "Thirteen days. The flowers are opening early, just for you.",
    "Two weeks left. The sun is stretching and the birds are warming up.",
    "Fifteen days to go. The world is warming up to celebrate you.",
    "Sixteen days. Every sunrise says the same thing: soon.",
    "Seventeen days to go, and the birds are already telling everyone.",
    "Eighteen days. The sun smiles a little wider each morning.",
    "Nineteen days left. Some days are worth waiting for, and yours is one.",
    "Twenty days to go. The countdown has begun, and so has the happiness.",
    "Twenty-one days. The sun has circled your date in gold.",
    "Twenty-two days. The trees promise to dance even harder than today.",
    "Twenty-three days. A little patience, a lot of sparkle.",
    "Twenty-four days. The sun woke up early just to start counting."
  ];
  const PARTY_QUOTES = [
    "May this year be as bright as the sun that waited for you.",
    "Another sunrise, another reason the world is lovelier with you in it.",
    "Today the sun, the birds and the trees all say the same thing: happy birthday."
  ];
  const BUBBLE = n => [
    n > 1 ? `Only ${n} more sleeps!` : "Tomorrow!! Tomorrow!!",
    "I can't stop smiling!",
    "I woke up early just to wait!",
    "Trees, are you ready? Dance!",
    "Is it 28 December yet?",
    "Tweet tweet! Almost there!"
  ];
  /* ==================================== */

  const $ = s => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  // Preview helpers: ?party shows the birthday screen, ?now=2026-12-20 pretends it is that date
  const offset = params.get("now") ? new Date(params.get("now")) - new Date() : 0;
  const now = () => new Date(Date.now() + offset);
  const forceParty = params.has("party");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysLeft = () => Math.round((midnight(CONFIG.birthday) - midnight(now())) / 864e5);
  const dateText = CONFIG.birthday.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  /* ---------- cartoon bits ---------- */
  const bird = (a, b) =>
    `<ellipse rx="17" ry="12" fill="${a}"/><circle cx="15" cy="-8" r="9" fill="${a}"/>` +
    `<path d="M23 -9 L33 -6 L23 -3Z" fill="#ffb84d"/><circle cx="18" cy="-10" r="2" fill="#3a2a5c"/>` +
    `<path d="M-16 4 L-32 10 L-16 12Z" fill="${b}"/>` +
    `<path class="wing" d="M-2 -2 Q-14 -30 -34 -16 Q-16 -8 -2 6Z" fill="${b}"/>`;
  document.querySelectorAll("[data-bird]").forEach(g => {
    const [a, b] = g.dataset.c.split(",");
    g.innerHTML = bird(a, b);
  });

  const cols = ["#ff8fb1", "#ffd23c", "#ffffff", "#b69cff", "#ff9d5c"];
  const fl = $("#flowers");
  for (let i = 0; i < 22; i++) {
    const x = 30 + i * 44 + Math.random() * 18, y = 398 + Math.random() * 34;
    fl.insertAdjacentHTML("beforeend",
      `<g transform="translate(${x} ${y})"><g class="sway" style="--d:${-Math.random() * 2}s">` +
      `<line y2="-18" stroke="#4fb06d" stroke-width="3"/><circle cy="-22" r="7" fill="${cols[i % 5]}"/>` +
      `<circle cy="-22" r="3" fill="#ffc93c"/></g></g>`);
  }

  /* ---------- music (soft, synthesized, no file needed) ---------- */
  let ctx, master, audioEl, muted = false, mode = "wait", idx = 0, nextT = 0;
  // Slow lullaby: gentle pad + harp-like arpeggio + a singing melody
  const CH = { C: { b: 48, c: [60, 64, 67] }, G: { b: 43, c: [59, 62, 67] }, Am: { b: 45, c: [60, 64, 69] }, F: { b: 41, c: [60, 65, 69] } };
  const BARS = [
    ["C",  [[76,1.5],[74,.5],[72,1],[74,1]]],
    ["G",  [[71,2],[74,1],[72,1]]],
    ["Am", [[72,1.5],[76,.5],[79,1],[76,1]]],
    ["F",  [[77,2],[76,1],[72,1]]],
    ["C",  [[76,1.5],[79,.5],[84,1],[79,1]]],
    ["G",  [[74,2],[71,1],[74,1]]],
    ["F",  [[72,1.5],[77,.5],[76,1],[72,1]]],
    ["C",  [[74,1],[72,3]]]
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  // "Happy Birthday" in G major: [midi note, beats]
  const PARTY = [
    [62,.75],[62,.25],[64,1],[62,1],[67,1],[66,2],
    [62,.75],[62,.25],[64,1],[62,1],[69,1],[67,2],
    [62,.75],[62,.25],[74,1],[71,1],[67,1],[66,1],[64,2],
    [72,.75],[72,.25],[71,1],[67,1],[69,1],[67,2.5]
  ];
  function tone(m, t, d, v, a) {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    const o = ctx.createOscillator(), o2 = ctx.createOscillator();
    const g = ctx.createGain(), g2 = ctx.createGain();
    o.type = o2.type = "sine";
    o.frequency.value = f; o2.frequency.value = f * 2;
    g2.gain.value = .16; o2.connect(g2); g2.connect(g);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o2.start(t); o.stop(t + d + .1); o2.stop(t + d + .1);
  }
  function schedule() {
    const party = mode === "party", beat = party ? .6 : .66;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + .15;
    while (nextT < ctx.currentTime + 1.2) {
      if (party) {
        if (idx >= PARTY.length) { idx = 0; nextT += 1.2; }
        const [m, b] = PARTY[idx++];
        if (!muted) tone(m, nextT, b * beat + 1.3, .2, .02);
        nextT += b * beat;
      } else {
        const [name, mel] = BARS[idx++ % BARS.length], ch = CH[name], t = nextT;
        if (!muted) {
          tone(ch.b, t, 4 * beat + 1.6, .14, .5);
          ch.c.forEach(n => tone(n - 12, t, 4 * beat + 1.3, .045, .7));
          const pool = [...ch.c, ch.c[0] + 12];
          ARP.forEach((k, i) => tone(pool[k], t + i * beat / 2, 1.5, .06, .03));
          let mt = t;
          mel.forEach(([m, b]) => { tone(m, mt, b * beat + 1.4, .17, .05); mt += b * beat; });
        }
        nextT += 4 * beat;
      }
    }
    setTimeout(schedule, 250);
  }
  function startMusic() {
    if (CONFIG.musicFile) {
      audioEl = new Audio(CONFIG.musicFile);
      audioEl.loop = true; audioEl.volume = .6;
      audioEl.play().catch(() => {});
      return;
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = .6;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
    const delay = ctx.createDelay(), fb = ctx.createGain(), dl = ctx.createBiquadFilter();
    delay.delayTime.value = .45; fb.gain.value = .4; dl.type = "lowpass"; dl.frequency.value = 1500;
    master.connect(lp); lp.connect(ctx.destination); lp.connect(delay);
    delay.connect(dl); dl.connect(fb); fb.connect(delay); dl.connect(ctx.destination);
    schedule();
  }
  $("#muteBtn").addEventListener("click", e => {
    muted = !muted;
    e.currentTarget.classList.toggle("off", muted);
    if (audioEl) audioEl.muted = muted;
  });

  /* ---------- birthday mode ---------- */
  let partyOn = false, timer;
  function party() {
    if (partyOn) return;
    partyOn = true;
    clearInterval(timer);
    document.body.classList.add("party");
    $("#countdown").hidden = true;
    $("#quoteBox").hidden = true;
    $("#party").hidden = false;
    const age = CONFIG.birthday.getFullYear() - CONFIG.birthYear;
    const who = CONFIG.name ? `, ${CONFIG.name}` : "";
    $("#title").textContent = "It's finally here!";
    $("#sub").textContent = dateText;
    $("#partyTitle").textContent = `Happy ${age}th Birthday${who}!`;
    $("#wish").textContent = "The sun waited, the birds sang and the trees danced, all to say one thing: today belongs to you.";
    $("#partyQuote").textContent = PARTY_QUOTES[now().getDate() % PARTY_QUOTES.length];
    $("#letter").innerHTML = CONFIG.letter.map(t => `<p>${t}</p>`).join("");
    $("#bubble").textContent = "HAPPY BIRTHDAY!!";
    mode = "party"; idx = 0; nextT = 0;
    makeBalloons();
    if (!reduced) confetti();
  }
  $("#giftBtn").addEventListener("click", () => { $("#letter").hidden = false; $("#giftBtn").hidden = true; });

  function makeBalloons() {
    const c = ["#ff8fb1", "#ffd23c", "#7bd88f", "#7fb8ff", "#b69cff", "#ff9d5c"], box = $("#balloons");
    for (let i = 0; i < 12; i++) {
      const b = document.createElement("div");
      b.className = "balloon";
      b.style.cssText = `--x:${5 + i * 8}%;--c:${c[i % 6]};--t:${9 + Math.random() * 6}s;--dl:${-Math.random() * 12}s`;
      box.appendChild(b);
    }
  }
  function confetti() {
    const cv = $("#confetti"), x = cv.getContext("2d");
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size(); addEventListener("resize", size);
    const pal = ["#ff8fb1", "#ffd23c", "#7bd88f", "#7fb8ff", "#b69cff", "#ff9d5c"];
    const ps = Array.from({ length: 150 }, () => ({
      x: Math.random() * cv.width, y: -Math.random() * cv.height, r: 5 + Math.random() * 6,
      v: 1 + Math.random() * 2.5, a: Math.random() * 6, c: pal[Math.floor(Math.random() * pal.length)]
    }));
    (function frame() {
      x.clearRect(0, 0, cv.width, cv.height);
      for (const p of ps) {
        p.y += p.v; p.a += .03; p.x += Math.sin(p.a);
        if (p.y > cv.height) { p.y = -10; p.x = Math.random() * cv.width; }
        x.fillStyle = p.c; x.fillRect(p.x, p.y, p.r, p.r * .6);
      }
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- countdown ---------- */
  const pad = n => String(n).padStart(2, "0");
  function tick() {
    const diff = CONFIG.birthday - now();
    if (diff <= 0 || forceParty) return party();
    const s = Math.floor(diff / 1000);
    $("#dd").textContent = Math.floor(s / 86400);
    $("#hh").textContent = pad(Math.floor(s % 86400 / 3600));
    $("#mm").textContent = pad(Math.floor(s % 3600 / 60));
    $("#ss").textContent = pad(s % 60);
  }

  function setup() {
    const n = daysLeft();
    $("#title").textContent = "Your birthday is on its way";
    $("#sub").textContent = dateText;
    $("#quote").textContent = DAILY[Math.max(n, 0) % DAILY.length];
    $("#quoteDate").textContent = "Today's note, " + now().toLocaleDateString("en-GB", { day: "numeric", month: "long" });
    let k = 0;
    const lines = () => BUBBLE(n);
    $("#bubble").textContent = lines()[0];
    setInterval(() => { if (!partyOn) $("#bubble").textContent = lines()[++k % lines().length]; }, 2200);
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ---------- open the page ---------- */
  $("#openBtn").addEventListener("click", () => {
    startMusic();
    $("#app").hidden = false;
    const g = $("#gate");
    g.classList.add("gone");
    setTimeout(() => g.remove(), 900);
  });
  setup();
})();
