const COUNTRIES = [
  { name: "France", emoji: "🇫🇷" },
  { name: "Brazil", emoji: "🇧🇷" },
  { name: "Japan", emoji: "🇯🇵" },
  { name: "Nigeria", emoji: "🇳🇬" },
  { name: "United States", emoji: "🇺🇸" },
  { name: "Germany", emoji: "🇩🇪" },
  { name: "Mexico", emoji: "🇲🇽" },
  { name: "Canada", emoji: "🇨🇦" },
  { name: "Australia", emoji: "🇦🇺" },
  { name: "India", emoji: "🇮🇳" },
  { name: "Italy", emoji: "🇮🇹" },
  { name: "Spain", emoji: "🇪🇸" },
  { name: "China", emoji: "🇨🇳" },
  { name: "United Kingdom", emoji: "🇬🇧" },
  { name: "Argentina", emoji: "🇦🇷" },
  { name: "South Korea", emoji: "🇰🇷" },
  { name: "Russia", emoji: "🇷🇺" },
  { name: "South Africa", emoji: "🇿🇦" },
  { name: "Egypt", emoji: "🇪🇬" },
  { name: "Turkey", emoji: "🇹🇷" },
  { name: "Sweden", emoji: "🇸🇪" },
  { name: "Norway", emoji: "🇳🇴" },
  { name: "Portugal", emoji: "🇵🇹" },
  { name: "Greece", emoji: "🇬🇷" },
  { name: "Poland", emoji: "🇵🇱" },
  { name: "Netherlands", emoji: "🇳🇱" },
  { name: "Belgium", emoji: "🇧🇪" },
  { name: "Switzerland", emoji: "🇨🇭" },
  { name: "Colombia", emoji: "🇨🇴" },
  { name: "Chile", emoji: "🇨🇱" },
  { name: "Peru", emoji: "🇵🇪" },
  { name: "Indonesia", emoji: "🇮🇩" },
  { name: "Thailand", emoji: "🇹🇭" },
  { name: "Vietnam", emoji: "🇻🇳" },
  { name: "Philippines", emoji: "🇵🇭" },
  { name: "Saudi Arabia", emoji: "🇸🇦" },
  { name: "Iran", emoji: "🇮🇷" },
  { name: "Kenya", emoji: "🇰🇪" },
  { name: "Ghana", emoji: "🇬🇭" },
  { name: "Morocco", emoji: "🇲🇦" },
  { name: "Ukraine", emoji: "🇺🇦" },
  { name: "Romania", emoji: "🇷🇴" },
  { name: "Cuba", emoji: "🇨🇺" },
  { name: "Jamaica", emoji: "🇯🇲" },
  { name: "New Zealand", emoji: "🇳🇿" },
];

const MONSTERS = {
  Slime:       { emoji: "🟢", hp: 1, color: "#4ade80", label: "Slime" },
  Goblin:      { emoji: "👺", hp: 1, color: "#f97316", label: "Goblin" },
  Bat:         { emoji: "🦇", hp: 1, color: "#a78bfa", label: "Bat" },
  Orc:         { emoji: "👹", hp: 1, color: "#ef4444", label: "Orc" },
  Witch:       { emoji: "🧙", hp: 1, color: "#818cf8", label: "Witch" },
  Spider:      { emoji: "🕷️", hp: 1, color: "#374151", label: "Spider" },
  Troll:       { emoji: "🧌", hp: 2, color: "#84cc16", label: "Troll" },
  Dragon:      { emoji: "🐲", hp: 2, color: "#ef4444", label: "Dragon" },
  "DemonLord": { emoji: "😈", hp: 3, color: "#7c3aed", label: "Demon Lord" },
};

const WAVES = [
  { monsters: ["Slime", "Goblin", "Bat"] },
  { monsters: ["Orc", "Witch", "Spider", "Troll"] },
  { monsters: ["Dragon", "DemonLord"] },
];

const state = {
  phase: "TITLE",
  heroHP: 5,
  heroMaxHP: 5,
  monsterHP: 1,
  monsterMaxHP: 1,
  wave: 0,
  monsterIndex: 0,
  currentCountry: null,
  choices: [],
  locked: false,
  usedCountries: new Set(),
};

let audioCtx = null;

function getAudio() {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudio();
    if (type === "victory") {
      [523, 659, 784].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = "square";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.3);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.4);
      });
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === "correct") {
      osc.type = "square";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.value = 160;
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === "defeat") {
      osc.type = "square";
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    }
  } catch (e) { /* ignore audio errors */ }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildChoices(correct) {
  const wrong = COUNTRIES
    .filter(c => c.name !== correct.name)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  return shuffle([correct, ...wrong]);
}

function pickCountry() {
  const available = COUNTRIES.filter(c => !state.usedCountries.has(c.name));
  if (available.length === 0) state.usedCountries.clear();
  const pool = available.length > 0 ? available : COUNTRIES;
  const country = pool[Math.floor(Math.random() * pool.length)];
  state.usedCountries.add(country.name);
  return country;
}

function setPhase(phase) {
  state.phase = phase;
  document.getElementById("arena").dataset.phase = phase;
}

function renderHeroHP() {
  const bar = document.getElementById("hero-hp-fill");
  const pct = Math.max(0, state.heroHP / state.heroMaxHP) * 100;
  bar.style.width = pct + "%";
  document.getElementById("hero-hp-text").textContent = "❤️".repeat(state.heroHP) + "🖤".repeat(state.heroMaxHP - state.heroHP);
}

function renderMonsterHP() {
  const bar = document.getElementById("monster-hp-fill");
  const pct = Math.max(0, state.monsterHP / state.monsterMaxHP) * 100;
  bar.style.width = pct + "%";
  document.getElementById("monster-hp-text").textContent = state.monsterHP + " / " + state.monsterMaxHP;
}

function renderWaveBanner() {
  document.getElementById("wave-banner").textContent = "⚔️ Wave " + (state.wave + 1) + " of " + WAVES.length;
}

function spawnMonster() {
  const waveDef = WAVES[state.wave];
  const mKey = waveDef.monsters[state.monsterIndex];
  const mDef = MONSTERS[mKey];
  state.monsterHP = mDef.hp;
  state.monsterMaxHP = mDef.hp;

  const monsterEl = document.getElementById("monster");
  monsterEl.textContent = mDef.emoji;
  monsterEl.style.filter = "drop-shadow(0 0 12px " + mDef.color + ")";
  document.getElementById("monster-name").textContent = mDef.label;
  document.getElementById("monster-name").style.color = mDef.color;

  renderMonsterHP();
  renderWaveBanner();

  monsterEl.classList.remove("monster-enter");
  void monsterEl.offsetWidth;
  monsterEl.classList.add("monster-enter");

  setTimeout(() => showQuestion(), 600);
}

function showQuestion() {
  state.currentCountry = pickCountry();
  state.choices = buildChoices(state.currentCountry);
  state.locked = false;

  document.getElementById("flag-display").textContent = state.currentCountry.emoji;
  const btns = document.querySelectorAll(".choice-btn");
  btns.forEach((btn, i) => {
    btn.textContent = state.choices[i].name;
    btn.disabled = false;
    btn.className = "choice-btn";
  });

  setPhase("ANSWERING");
}

function handleAnswer(idx) {
  if (state.locked || state.phase !== "ANSWERING") return;
  state.locked = true;

  const chosen = state.choices[idx];
  const btns = document.querySelectorAll(".choice-btn");
  btns.forEach(b => b.disabled = true);

  const correctIdx = state.choices.indexOf(state.currentCountry);
  btns[correctIdx].classList.add("correct");

  if (chosen.name === state.currentCountry.name) {
    playSound("correct");
    btns[idx].classList.add("correct");
    state.monsterHP--;
    renderMonsterHP();

    const heroEl = document.getElementById("hero");
    heroEl.classList.add("hero-attack");
    heroEl.addEventListener("animationend", () => heroEl.classList.remove("hero-attack"), { once: true });

    const monsterEl = document.getElementById("monster");
    monsterEl.classList.add("monster-hit");
    monsterEl.addEventListener("animationend", () => {
      monsterEl.classList.remove("monster-hit");
      if (state.monsterHP <= 0) {
        playSound("defeat");
        monsterEl.classList.add("monster-die");
        monsterEl.addEventListener("animationend", () => {
          monsterEl.classList.remove("monster-die");
          nextMonster();
        }, { once: true });
      } else {
        setTimeout(() => showQuestion(), 300);
      }
    }, { once: true });

  } else {
    playSound("wrong");
    btns[idx].classList.add("wrong");
    state.heroHP--;
    renderHeroHP();

    const arena = document.getElementById("arena");
    arena.classList.add("red-flash");
    arena.addEventListener("animationend", () => arena.classList.remove("red-flash"), { once: true });

    const heroEl = document.getElementById("hero");
    heroEl.classList.add("hero-shake");
    heroEl.addEventListener("animationend", () => heroEl.classList.remove("hero-shake"), { once: true });

    if (state.heroHP <= 0) {
      setTimeout(() => showGameOver(), 800);
    } else {
      setTimeout(() => showQuestion(), 900);
    }
  }
}

function nextMonster() {
  state.monsterIndex++;
  const waveDef = WAVES[state.wave];
  if (state.monsterIndex >= waveDef.monsters.length) {
    state.wave++;
    state.monsterIndex = 0;
    if (state.wave >= WAVES.length) {
      setTimeout(() => showWin(), 400);
    } else {
      showWaveClear();
    }
  } else {
    setTimeout(() => spawnMonster(), 400);
  }
}

function showWaveClear() {
  setPhase("WAVE_CLEAR");
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = `
    <div class="overlay-box wave-clear-box">
      <div class="overlay-icon">🎉</div>
      <h2>Wave ${state.wave} Cleared!</h2>
      <p>Super Dos grows stronger...</p>
      <button onclick="startWave()" class="big-btn">Next Wave ⚔️</button>
    </div>
  `;
  overlay.style.display = "flex";
}

function showWin() {
  playSound("victory");
  setPhase("WIN");
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = `
    <div class="overlay-box win-box">
      <div class="overlay-icon">🏆</div>
      <h2>You Win!</h2>
      <p>Super Dos has defeated all the monsters!</p>
      <p class="sub">You are a Geography Champion!</p>
      <button onclick="restartGame()" class="big-btn">Play Again 🦸</button>
    </div>
  `;
  overlay.style.display = "flex";
}

function showGameOver() {
  setPhase("GAME_OVER");
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = `
    <div class="overlay-box gameover-box">
      <div class="overlay-icon">💀</div>
      <h2>Game Over!</h2>
      <p>Super Dos was defeated...</p>
      <p class="sub">Study your flags and try again!</p>
      <button onclick="restartGame()" class="big-btn">Try Again 🦸</button>
    </div>
  `;
  overlay.style.display = "flex";
}

function startWave() {
  document.getElementById("overlay").style.display = "none";
  spawnMonster();
}

function restartGame() {
  state.phase = "TITLE";
  state.heroHP = 5;
  state.heroMaxHP = 5;
  state.wave = 0;
  state.monsterIndex = 0;
  state.usedCountries.clear();
  state.locked = false;
  renderHeroHP();
  showTitle();
}

function showTitle() {
  setPhase("TITLE");
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = `
    <div class="overlay-box title-box">
      <div class="overlay-icon title-hero">🦸</div>
      <h1 class="title-name">Super Dos</h1>
      <p class="title-sub">Geography Fighter</p>
      <p class="title-desc">Defeat monsters by recognizing<br>flags from around the world!</p>
      <button onclick="beginGame()" class="big-btn">Start Adventure ⚔️</button>
    </div>
  `;
  overlay.style.display = "flex";
}

function beginGame() {
  document.getElementById("overlay").style.display = "none";
  renderHeroHP();
  renderMonsterHP();
  spawnMonster();
}

window.onload = () => {
  renderHeroHP();
  showTitle();
  const btns = document.querySelectorAll(".choice-btn");
  btns.forEach((btn, i) => btn.addEventListener("click", () => handleAnswer(i)));
};
