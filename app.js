import { CONCEPTS, PRE_SHAPES, EN_CHARS, JA_CHARS, ZH_CHARS } from '/data/curriculum.js';
import { ENCYCLOPEDIA } from '/data/encyclopedia.js';
import { UI_TEXT } from '/data/i18n.js';
import { SONGS } from '/data/songs.js';
import { mountLivingWorld3D } from '/world3d.js';

let activeWorld3D = null;
function unmountWorld3D() {
  if (activeWorld3D) {
    activeWorld3D.destroy();
    activeWorld3D = null;
  }
}

// --- State Management ---
const STORAGE_KEY = 'meia_trilingual_v5';
const defaultState = {
  uiLang: 'ja', // 'ja' | 'en' | 'zh'
  lang: 'mix', // 'en' | 'ja' | 'zh' | 'mix'
  mode: 'home', // 'home' | 'trace' | 'match' | 'book' | 'garden' | 'songs'
  traceTab: 'en',
  traceIndex: 0,
  gardenTab: 'forest',
  gardenCat: 'all',
  songIndex: 0,
  eggCount: 0,
  totalWins: 0,
  unlockedIds: ['red_bird', 'bear', 'panda', 'rabbit', 'clownfish', 'dolphin', 'turtle'],
  doneChars: [],
  counts: { en: 0, ja: 0, zh: 0 },
  settings: {
    auto3Lang: true,
    snapAssist: true,
    soundFx: true,
    speechRate: 0.95
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      settings: { ...defaultState.settings, ...(parsed.settings || {}) },
      counts: { ...defaultState.counts, ...(parsed.counts || {}) }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function t(key) {
  return (UI_TEXT[state.uiLang] && UI_TEXT[state.uiLang][key]) || UI_TEXT.ja[key] || key;
}

function pickRandomConcept(item) {
  if (!item || !item.conceptIds || item.conceptIds.length === 0) return null;
  const id = item.conceptIds[Math.floor(Math.random() * item.conceptIds.length)];
  return CONCEPTS.find((c) => c.id === id) || null;
}

// --- Accurate 200-Species Image & Icon Resolver (No Shark-as-Dolphin or Seahorse-as-Fish!) ---
const GEMINI_MAP = {
  bear: '/assets/images/bear.png',
  panda: '/assets/images/panda.png',
  rabbit: '/assets/images/rabbit.png',
  cat: '/assets/images/cat.png',
  dog: '/assets/images/dog.png',
  elephant: '/assets/images/elephant.png',
  lion: '/assets/images/lion.png',
  tiger: '/assets/images/tiger.png',
  giraffe: '/assets/images/giraffe.png',
  monkey: '/assets/images/monkey.png',
  koala: '/assets/images/koala.png',
  owl: '/assets/images/owl.png',
  frog: '/assets/images/frog.png',
  clownfish: '/assets/images/fish.png',
  dolphin: '/assets/images/dolphin.png',
  blue_whale: '/assets/images/whale.png',
  penguin: '/assets/images/penguin.png',
  turtle: '/assets/images/turtle.png',
  octopus: '/assets/images/octopus.png',
  crab: '/assets/images/crab.png',
  shark: '/assets/images/shark.png'
};

const SPECIES_EMOJI = {
  shark: '🦈', whale_shark: '🦈', hammerhead: '🦈',
  seahorse: '🐡', // distinct non-clownfish ocean creature; overridden below for seahorse variants
  orca: '🐋', humpback: '🐋', beluga: '🐋', sperm_whale: '🐋', narwhal: '🐋',
  seal: '🦭', sea_lion: '🦭', walrus: '🦭', manatee: '🦭', sea_otter: '🦦', otter_river: '🦦',
  polar_bear: '🐻‍❄️', emperor_penguin: '🐧',
  jellyfish: '🪼', squid: '🦑', kraken: '🦑', lobster: '🦞', shrimp: '🦐',
  hermit_crab: '🐚', clam: '🐚', scallop: '🐚', pearl_oyster: '🦪', nautilus: '🐚',
  coral: '🪸', starfish: '⭐', mermaid_star: '🌟',
  eagle: '🦅', hawk: '🦅', crow: '🐦‍⬛', swan: '🦢', duck: '🦆', goose: '🪿',
  chicken: '🐔', chick: '🐥', peacock: '🦚', flamingo: '🦩', parrot: '🦜',
  pelican: '🦤', seagull: '🕊️', albatross: '🕊️', puffin: '🐧',
  fox: '🦊', wolf: '🐺', raccoon: '🦝', squirrel: '🐿️', chipmunk: '🐿️',
  hedgehog: '🦔', mouse: '🐭', hamster: '🐹', deer: '🦌', moose: '🫎', boar: '🐗',
  gorilla: '🦍', chimpanzee: '🐒', leopard: '🐆', cheetah: '🐆',
  zebra: '🦓', hippo: '🦛', rhino: '🦏', kangaroo: '🦘', camel: '🐪',
  horse: '🐴', cow: '🐄', pig: '🐷', sheep: '🐑', goat: '🐐',
  sloth: '🦥', bat: '🦇', beaver: '🦫', llama: '🦙', alpaca: '🦙',
  trex: '🦖', triceratops: '🦕', brachiosaurus: '🦕',
  unicorn: '🦄', phoenix: '🔥', dragon_sea: '🐉',
  crocodile: '🐊', snake: '🐍', lizard: '🦎', chameleon: '🦎', gecko: '🦎', land_turtle: '🐢',
  ant: '🐜', ladybug: '🐞', butterfly: '🦋', monarch: '🦋', bee: '🐝',
  beetle: '🪲', stag_beetle: '🪲', caterpillar: '🐛', snail: '🐌', cricket: '🦗'
};

const CAT_EMOJI = {
  bird: '🐦', mammal: '🐾', reptile: '🦎', bug: '🦋', dino: '🦕',
  fish: '🐠', marine: '🐬', shell: '🐚', secret: '✨'
};

function getSpeciesEmoji(entry) {
  const baseId = entry.id.replace(/_(green|pink|purple|white|golden)(_\d+)?$/, '');
  if (baseId === 'seahorse') return '🦄'; // seahorse-like crest; wait, use custom seahorse SVG!
  if (SPECIES_EMOJI[baseId]) return SPECIES_EMOJI[baseId];
  return CAT_EMOJI[entry.category] || '🐾';
}

function getCreatureImage(entry) {
  if (GEMINI_MAP[entry.id]) return GEMINI_MAP[entry.id];
  const baseId = entry.id.replace(/_(green|pink|purple|white|golden)(_\d+)?$/, '');
  const bg = entry.biome === 'ocean' ? '#E0F4FF' : '#F3FCEB';

  // Dedicated recognizable Seahorse SVG so Pink Seahorse NEVER looks like a fish!
  if (baseId === 'seahorse') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <rect width="160" height="160" rx="30" fill="${bg}"/>
      <path d="M84 34 C102 34 110 48 102 62 C96 72 90 78 96 92 C104 108 92 128 76 128 C64 128 58 118 66 112 C72 108 76 114 78 116 C86 116 88 102 80 92 C72 80 72 64 78 56 L62 56 C56 56 56 48 64 46 L76 44 C78 38 80 34 84 34 Z" fill="${entry.color}" stroke="#fff" stroke-width="4"/>
      <circle cx="88" cy="46" r="3.5" fill="#2B2D42"/>
      <path d="M74 68 L62 64 L64 78 Z" fill="${entry.color}" opacity="0.8"/>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const emoji = getSpeciesEmoji(entry);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <rect width="160" height="160" rx="30" fill="${bg}"/>
    <circle cx="80" cy="80" r="54" fill="${entry.color}" opacity="0.22"/>
    <circle cx="80" cy="80" r="42" fill="${entry.color}" stroke="#fff" stroke-width="5"/>
    <text x="80" y="96" font-size="46" text-anchor="middle">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// --- iOS Safari-Safe Audio & Sound Effects Engine ---
// Reuse a SINGLE HTMLAudioElement so iOS/iPadOS Safari never blocks async/chained playback!
const sharedAudio = new Audio();
sharedAudio.playsInline = true;
let audioQueueTimer = null;
let audioCtx = null;
let speechSessionId = 0;
let songTimer = null;

function getAudioCtx() {
  if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.25, type = 'triangle', vol = 0.14) {
  const ctx = getAudioCtx();
  if (!ctx || !freq) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playFx(type) {
  if (!state.settings.soundFx) return;
  if (type === 'pop') {
    playTone(640, 0.1, 'sine', 0.15);
  } else if (type === 'sparkle' || type === 'hatch') {
    const notes = type === 'hatch' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 739.99, 880, 1174.66];
    notes.forEach((f, i) => setTimeout(() => playTone(f, 0.3, 'triangle', 0.14), i * 90));
  }
}

function stopSong() {
  if (songTimer) {
    clearInterval(songTimer);
    songTimer = null;
  }
}

function stopAudio() {
  speechSessionId += 1;
  stopSong();
  if (audioQueueTimer) {
    clearTimeout(audioQueueTimer);
    audioQueueTimer = null;
  }
  sharedAudio.pause();
  sharedAudio.currentTime = 0;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function speakNativeFallback(text, langCode) {
  return new Promise((resolve) => {
    if (!window.speechSynthesis || !text) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode === 'en' ? 'en-US' : langCode === 'ja' ? 'ja-JP' : 'zh-TW';
    u.rate = state.settings.speechRate ?? 0.95;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

function playAudioFile(src, rateOverride = null, fallbackText = '', fallbackLang = 'en') {
  return new Promise((resolve) => {
    if (!src) return resolve();
    sharedAudio.pause();
    sharedAudio.onended = () => resolve();
    sharedAudio.onerror = () => {
      speakNativeFallback(fallbackText, fallbackLang).then(resolve);
    };
    sharedAudio.src = src;
    sharedAudio.playbackRate = rateOverride ?? state.settings.speechRate ?? 0.95;
    const p = sharedAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => speakNativeFallback(fallbackText, fallbackLang).then(resolve));
    }
  });
}

async function playConcept3Lang(concept) {
  stopAudio();
  const mySession = speechSessionId;
  const order = state.lang === 'mix'
    ? (state.settings.auto3Lang ? ['en', 'ja', 'zh'] : ['en'])
    : [state.lang];

  const pauseMs = state.settings.speechRate <= 0.8 ? 650 : state.settings.speechRate >= 1.1 ? 320 : 480;

  for (const lg of order) {
    if (mySession !== speechSessionId) return;
    await playAudioFile(concept[lg].audioWord, null, concept[lg].word, lg);
    if (mySession !== speechSessionId) return;
    await new Promise((r) => { audioQueueTimer = setTimeout(r, pauseMs); });
  }
}

async function playTraceCompletion(item, linkedConcept, conceptLang) {
  stopAudio();
  const mySession = speechSessionId;
  if (item.audio) {
    await playAudioFile(item.audio, null, item.char, conceptLang);
  }
  if (mySession !== speechSessionId) return;
  if (linkedConcept) {
    await new Promise((r) => { audioQueueTimer = setTimeout(r, 350); });
    if (mySession !== speechSessionId) return;
    await playAudioFile(linkedConcept[conceptLang].audioWord, null, linkedConcept[conceptLang].word, conceptLang);
  }
}

// --- Reward & Egg System (200 Species) ---
function recordWin(langKey, isHardWin = false) {
  if (langKey === 'en' || langKey === 'ja' || langKey === 'zh') {
    state.counts[langKey] = (state.counts[langKey] || 0) + 1;
  }
  state.totalWins += 1;
  state.eggCount += 1;
  if (state.eggCount >= 3) {
    state.eggCount = 0;
    hatchEgg(isHardWin);
  } else {
    playFx('sparkle');
  }
  saveState();
  renderTopBar();
}

async function playEntry3Lang(entry) {
  stopAudio();
  const mySession = speechSessionId;
  const order = state.lang === 'mix'
    ? (state.settings.auto3Lang ? ['en', 'ja', 'zh'] : ['en'])
    : [state.lang];
  const pauseMs = state.settings.speechRate <= 0.8 ? 650 : state.settings.speechRate >= 1.1 ? 320 : 480;

  for (const lg of order) {
    if (mySession !== speechSessionId) return;
    const word = lg === 'en' ? entry.en : lg === 'ja' ? entry.ja : entry.zh;
    await playAudioFile(`/assets/audio/encyclopedia/${lg}/${entry.id}.mp3`, null, word, lg);
    if (mySession !== speechSessionId) return;
    await new Promise((r) => { audioQueueTimer = setTimeout(r, pauseMs); });
  }
}

function bindEntrySpeakers(container, entry) {
  container.querySelectorAll('[data-speak-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lg = btn.dataset.speakLang;
      if (lg === 'all3') {
        playEntry3Lang(entry);
        return;
      }
      const word = lg === 'en' ? entry.en : lg === 'ja' ? entry.ja : entry.zh;
      stopAudio();
      playAudioFile(`/assets/audio/encyclopedia/${lg}/${entry.id}.mp3`, null, word, lg);
    });
  });
}

function hatchEgg(isHardWin) {
  playFx('hatch');
  const all3Played = state.counts.en > 0 && state.counts.ja > 0 && state.counts.zh > 0;
  const maxRarity = (isHardWin || !state.settings.snapAssist || state.totalWins >= 5 || state.lang === 'mix') ? 3 : 2;

  const locked = ENCYCLOPEDIA.filter((c) => {
    if (state.unlockedIds.includes(c.id)) return false;
    if (c.secret && !all3Played) return false;
    return c.rarity <= maxRarity;
  });

  const pool = locked.length > 0 ? locked : ENCYCLOPEDIA.filter((c) => c.rarity <= maxRarity);
  const prize = pool[Math.floor(Math.random() * pool.length)];

  if (!state.unlockedIds.includes(prize.id)) {
    state.unlockedIds.push(prize.id);
    saveState();
  }

  const dlg = document.getElementById('reward-dialog');
  const img = document.getElementById('reward-img');
  const words = document.getElementById('reward-words');
  const title = document.getElementById('reward-title');
  title.textContent = prize.rarity === 3
    ? `${t('eggRareTitle')} (${prize.biome === 'ocean' ? t('gardenOcean') : t('gardenForest')})`
    : t('eggTitle');
  img.src = getCreatureImage(prize);
  img.alt = prize.en;
  words.innerHTML = `
    <button type="button" class="word-pill en" data-speak-lang="en">🔊 🐻 ${prize.en}</button>
    <button type="button" class="word-pill ja" data-speak-lang="ja">🔊 🐰 ${prize.ja}</button>
    <button type="button" class="word-pill zh" data-speak-lang="zh">🔊 🐼 ${prize.zh} (${prize.zhuyin})</button>
    <button type="button" class="pill-btn" data-speak-lang="all3" style="margin-top:4px;">${t('listenAll3')}</button>
  `;
  bindEntrySpeakers(words, prize);
  dlg.showModal();
  playEntry3Lang(prize);
}

function openAnimalDetail(entry) {
  playFx('pop');
  const dlg = document.getElementById('animal-dialog');
  document.getElementById('animal-badges').innerHTML = `
    <span class="rarity-badge ${entry.rarity === 3 ? 'r3' : ''}">${entry.secret ? '✨SECRET' : `★${entry.rarity}`}</span>
    <span class="rarity-badge">${entry.biome === 'ocean' ? t('gardenOcean') : t('gardenForest')}</span>
  `;
  document.getElementById('animal-title').textContent = `${entry.ja} / ${entry.en}`;
  const img = document.getElementById('animal-img');
  img.src = getCreatureImage(entry);
  img.alt = entry.en;
  const wordsEl = document.getElementById('animal-words');
  wordsEl.innerHTML = `
    <button type="button" class="word-pill en" data-speak-lang="en">🔊 🐻 ${entry.en}</button>
    <button type="button" class="word-pill ja" data-speak-lang="ja">🔊 🐰 ${entry.ja}</button>
    <button type="button" class="word-pill zh" data-speak-lang="zh">🔊 🐼 ${entry.zh} (${entry.zhuyin})</button>
    <button type="button" class="pill-btn" data-speak-lang="all3" style="margin-top:4px;">${t('listenAll3')}</button>
  `;
  bindEntrySpeakers(wordsEl, entry);
  document.getElementById('animal-fact').textContent = entry.factJa;
  dlg.showModal();
  playEntry3Lang(entry);
}

// --- Top Bar & Navigation ---
const mainStage = document.getElementById('main-stage');
const btnHome = document.getElementById('btn-home');

function renderTopBar() {
  btnHome.hidden = state.mode === 'home';

  document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
    const active = btn.dataset.lang === state.lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  document.querySelectorAll('.ui-lang-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.uilang === state.uiLang);
  });

  const dots = document.querySelectorAll('#egg-dots .dot');
  dots.forEach((d, idx) => {
    d.classList.toggle('filled', idx < state.eggCount);
  });

  const eggIcon = document.getElementById('egg-icon');
  eggIcon.classList.remove('wiggle');
  void eggIcon.offsetWidth;
  if (state.eggCount > 0) eggIcon.classList.add('wiggle');
}

document.querySelectorAll('.ui-lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playFx('pop');
    state.uiLang = btn.dataset.uilang;
    saveState();
    renderTopBar();
    renderView();
  });
});

document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playFx('pop');
    state.lang = btn.dataset.lang;
    if (state.lang !== 'mix' && state.mode === 'trace' && state.traceTab !== 'shapes') {
      state.traceTab = state.lang;
      state.traceIndex = 0;
    }
    saveState();
    renderTopBar();
    renderView();
  });
});

btnHome.addEventListener('click', () => {
  playFx('pop');
  stopAudio();
  state.mode = 'home';
  saveState();
  renderTopBar();
  renderView();
});

// --- Parent Gate ---
const btnParentGate = document.getElementById('btn-parent-gate');
const parentDialog = document.getElementById('parent-dialog');
let gateTimer = null;

function openParentDialog() {
  renderParentStats();
  parentDialog.showModal();
}

btnParentGate.addEventListener('pointerdown', () => {
  gateTimer = setTimeout(() => {
    gateTimer = null;
    openParentDialog();
  }, 800);
});
btnParentGate.addEventListener('pointerup', () => {
  if (gateTimer) {
    clearTimeout(gateTimer);
    gateTimer = null;
    if (btnParentGate.dataset.tapped === '1') {
      btnParentGate.dataset.tapped = '0';
      openParentDialog();
    } else {
      btnParentGate.dataset.tapped = '1';
      setTimeout(() => { btnParentGate.dataset.tapped = '0'; }, 500);
    }
  }
});
btnParentGate.addEventListener('pointerleave', () => {
  if (gateTimer) { clearTimeout(gateTimer); gateTimer = null; }
});

for (const dlg of document.querySelectorAll('dialog')) {
  let pressedOutside = false;
  dlg.addEventListener('pointerdown', (e) => {
    const r = dlg.getBoundingClientRect();
    pressedOutside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  });
  dlg.addEventListener('pointerup', (e) => {
    const r = dlg.getBoundingClientRect();
    const out = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (pressedOutside && out) dlg.close();
  });
}

function renderParentStats() {
  const total = Math.max(1, state.counts.en + state.counts.ja + state.counts.zh);
  const bars = document.getElementById('rainbow-bars');
  bars.innerHTML = [
    { label: '🐻 English', count: state.counts.en, color: 'var(--en-color)' },
    { label: '🐰 日本語', count: state.counts.ja, color: 'var(--ja-color)' },
    { label: '🐼 注音', count: state.counts.zh, color: 'var(--zh-color)' }
  ].map((item) => `
    <div class="rb-row">
      <span style="width:92px">${item.label}</span>
      <div class="rb-track"><div class="rb-fill" style="width:${Math.min(100, Math.round((item.count / total) * 100))}%;background:${item.color}"></div></div>
      <span>${item.count}</span>
    </div>
  `).join('');

  document.getElementById('opt-auto-3lang').checked = state.settings.auto3Lang;
  document.getElementById('opt-snap-assist').checked = state.settings.snapAssist;
  document.getElementById('opt-sound-fx').checked = state.settings.soundFx;
}

document.getElementById('opt-auto-3lang').addEventListener('change', (e) => {
  state.settings.auto3Lang = e.target.checked;
  saveState();
});
document.getElementById('opt-snap-assist').addEventListener('change', (e) => {
  state.settings.snapAssist = e.target.checked;
  saveState();
});
document.getElementById('opt-sound-fx').addEventListener('change', (e) => {
  state.settings.soundFx = e.target.checked;
  saveState();
});
document.getElementById('btn-reset-progress').addEventListener('click', () => {
  state.unlockedIds = ['red_bird', 'bear', 'panda', 'clownfish'];
  state.doneChars = [];
  state.eggCount = 0;
  state.totalWins = 0;
  state.counts = { en: 0, ja: 0, zh: 0 };
  saveState();
  renderParentStats();
  renderTopBar();
});

// --- Views ---
function renderView() {
  stopAudio();
  unmountWorld3D();
  if (state.mode === 'home') renderHome();
  else if (state.mode === 'trace') renderTrace();
  else if (state.mode === 'match') renderMatch();
  else if (state.mode === 'book') renderBook();
  else if (state.mode === 'garden') renderGarden();
  else if (state.mode === 'songs') renderSongs();
}

function renderHome() {
  mainStage.innerHTML = `
    <section class="home-hero">
      <div class="home-hero-text">
        <h1>${t('heroTitle')}</h1>
        <p>${t('heroSub')} (${state.unlockedIds.length}/${ENCYCLOPEDIA.length})</p>
      </div>
      <img class="home-hero-mascot" src="/assets/images/icon.png" alt="Meia Mascot" />
    </section>

    <section class="mode-grid">
      <button class="mode-card trace" data-go="trace" type="button">
        <span class="mode-emoji" aria-hidden="true">✏️</span>
        <span class="mode-title">${t('modeTrace')}</span>
        <span class="mode-sub">${t('modeTraceSub')}</span>
      </button>

      <button class="mode-card match" data-go="match" type="button">
        <span class="mode-emoji" aria-hidden="true">🧩</span>
        <span class="mode-title">${t('modeMatch')}</span>
        <span class="mode-sub">${t('modeMatchSub')}</span>
      </button>

      <button class="mode-card book" data-go="book" type="button">
        <span class="mode-emoji" aria-hidden="true">🔊</span>
        <span class="mode-title">${t('modeBook')}</span>
        <span class="mode-sub">${t('modeBookSub')} (${CONCEPTS.length})</span>
      </button>

      <button class="mode-card garden" data-go="garden" type="button">
        <span class="mode-emoji" aria-hidden="true">🌳🌊</span>
        <span class="mode-title">${t('modeGarden')}</span>
        <span class="mode-sub">${t('modeGardenSub')} (${state.unlockedIds.length}/${ENCYCLOPEDIA.length})</span>
      </button>

      <button class="mode-card songs" data-go="songs" type="button" style="grid-column:1/-1;min-height:140px;">
        <span class="mode-emoji" aria-hidden="true">🎵</span>
        <span class="mode-title">${t('modeSongs')}</span>
        <span class="mode-sub">${t('modeSongsSub')}</span>
      </button>
    </section>
  `;

  mainStage.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playFx('pop');
      state.mode = btn.dataset.go;
      if (state.mode === 'trace' && state.lang !== 'mix') {
        state.traceTab = state.lang;
      }
      saveState();
      renderTopBar();
      renderView();
    });
  });
}

// --- Mode 1: Crisp Font-Mask Tracing + Letter-then-Word Completion Audio ---
function getTraceSet(tab) {
  if (tab === 'shapes') return PRE_SHAPES;
  if (tab === 'en') return EN_CHARS;
  if (tab === 'ja') return JA_CHARS;
  return ZH_CHARS;
}

function renderTrace() {
  const list = getTraceSet(state.traceTab);
  if (state.traceIndex >= list.length) state.traceIndex = 0;
  const item = list[state.traceIndex];
  const linkedConcept = pickRandomConcept(item);
  const conceptLang = state.traceTab === 'shapes' ? 'en' : state.traceTab;

  mainStage.innerHTML = `
    <div class="trace-layout">
      <div class="trace-board-card">
        <div class="trace-header-row">
          <div class="char-badge">
            <span>${item.char}</span>
            <span style="font-size:14px;color:var(--muted)">${item.label || `${item.strokes.length}`}</span>
          </div>
          <button id="btn-hear-char" class="pill-btn" type="button">${t('hearSound')}</button>
        </div>

        <div class="canvas-wrap">
          <canvas id="trace-canvas" class="trace-canvas" width="420" height="420"></canvas>
        </div>

        <div class="trace-controls">
          <button id="btn-clear-trace" class="pill-btn" type="button">${t('retry')}</button>
          <button id="btn-next-trace" class="pill-btn primary" type="button">${t('next')}</button>
        </div>
      </div>

      <aside class="trace-sidebar">
        <div class="lang-switcher" style="box-shadow:none;background:var(--bg);padding:4px;">
          <button class="lang-btn ${state.traceTab === 'shapes' ? 'is-active' : ''}" data-ttab="shapes" type="button" style="font-size:14px;padding:6px 10px;background:${state.traceTab==='shapes'?'var(--mix-color)':''};color:${state.traceTab==='shapes'?'#fff':''}">○△</button>
          <button class="lang-btn ${state.traceTab === 'en' ? 'is-active' : ''}" data-ttab="en" type="button" style="font-size:14px;padding:6px 10px;">ABC</button>
          <button class="lang-btn ${state.traceTab === 'ja' ? 'is-active' : ''}" data-ttab="ja" type="button" style="font-size:14px;padding:6px 10px;">あいう</button>
          <button class="lang-btn ${state.traceTab === 'zh' ? 'is-active' : ''}" data-ttab="zh" type="button" style="font-size:14px;padding:6px 10px;">ㄅㄆㄇ</button>
        </div>

        ${linkedConcept ? `
          <div class="concept-preview" id="trace-concept-preview" style="cursor:pointer;">
            <img src="${linkedConcept.image}" alt="${linkedConcept.en.word}" />
            <div>
              <div style="font-weight:900;font-size:18px;">${linkedConcept[conceptLang].word}</div>
              <div style="color:var(--muted);font-size:13px;">${linkedConcept[conceptLang].sub}</div>
            </div>
          </div>
        ` : ''}

        <div class="char-picker">
          ${list.map((c, idx) => {
            const done = state.doneChars.includes(`${state.traceTab}:${c.id}`);
            return `<button class="char-chip ${idx === state.traceIndex ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-cidx="${idx}" type="button">${c.char}</button>`;
          }).join('')}
        </div>
      </aside>
    </div>
  `;

  if (item.audio) playAudioFile(item.audio, null, item.char, conceptLang);

  document.getElementById('btn-hear-char').addEventListener('click', () => {
    if (item.audio) playAudioFile(item.audio, null, item.char, conceptLang);
    else playFx('pop');
  });

  const previewEl = document.getElementById('trace-concept-preview');
  if (previewEl && linkedConcept) {
    previewEl.addEventListener('click', () => playTraceCompletion(item, linkedConcept, conceptLang));
  }

  mainStage.querySelectorAll('[data-ttab]').forEach((b) => {
    b.addEventListener('click', () => {
      playFx('pop');
      state.traceTab = b.dataset.ttab;
      state.traceIndex = 0;
      saveState();
      renderTrace();
    });
  });

  mainStage.querySelectorAll('[data-cidx]').forEach((b) => {
    b.addEventListener('click', () => {
      playFx('pop');
      state.traceIndex = Number(b.dataset.cidx);
      saveState();
      renderTrace();
    });
  });

  document.getElementById('btn-next-trace').addEventListener('click', () => {
    playFx('pop');
    state.traceIndex = (state.traceIndex + 1) % list.length;
    saveState();
    renderTrace();
  });

  setupTracingCanvas(item, linkedConcept, conceptLang);
}

function setupTracingCanvas(item, linkedConcept, conceptLang) {
  const canvas = document.getElementById('trace-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const scale = (pt) => [pt[0] * W / 100, pt[1] * H / 100];

  const charCanvas = document.createElement('canvas');
  charCanvas.width = W;
  charCanvas.height = H;
  const charCtx = charCanvas.getContext('2d');
  const fontSize = Math.round(W * 0.68);
  charCtx.font = `900 ${fontSize}px "Hiragino Maru Gothic ProN", "PingFang TC", "SF Pro Rounded", sans-serif`;
  charCtx.textAlign = 'center';
  charCtx.textBaseline = 'middle';
  charCtx.fillStyle = '#E2E8F0';
  charCtx.fillText(item.char, W / 2, H / 2 + 6);

  const charImgData = charCtx.getImageData(0, 0, W, H).data;
  const sampleIndices = [];
  for (let y = 0; y < H; y += 6) {
    for (let x = 0; x < W; x += 6) {
      const a = charImgData[(y * W + x) * 4 + 3];
      if (a > 80) sampleIndices.push((y * W + x) * 4 + 3);
    }
  }

  const strokeCheckpoints = item.strokes.map((stroke) => {
    const pts = [];
    for (let i = 0; i < stroke.length - 1; i++) {
      const [x1, y1] = scale(stroke[i]);
      const [x2, y2] = scale(stroke[i + 1]);
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(4, Math.floor(dist / 18));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, hit: false });
      }
    }
    return pts;
  });

  const paintCanvas = document.createElement('canvas');
  paintCanvas.width = W;
  paintCanvas.height = H;
  const paintCtx = paintCanvas.getContext('2d');

  const maskedCanvas = document.createElement('canvas');
  maskedCanvas.width = W;
  maskedCanvas.height = H;
  const maskedCtx = maskedCanvas.getContext('2d');

  let isDrawing = false;
  let lastPt = null;
  let currentStrokeIdx = 0;
  let completed = false;
  let strokeColorIdx = 0;
  const rainbowColors = ['#4F9CF9', '#FF6B8B', '#2EC4B6', '#FF9F1C', '#9B5DE5'];

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(charCanvas, 0, 0);

    maskedCtx.clearRect(0, 0, W, H);
    maskedCtx.globalCompositeOperation = 'source-over';
    maskedCtx.drawImage(paintCanvas, 0, 0);
    maskedCtx.globalCompositeOperation = 'destination-in';
    maskedCtx.drawImage(charCanvas, 0, 0);
    ctx.drawImage(maskedCanvas, 0, 0);

    if (!completed && currentStrokeIdx < item.strokes.length) {
      const stroke = item.strokes[currentStrokeIdx];
      const [sx, sy] = scale(stroke[0]);
      const [nx, ny] = scale(stroke[Math.min(1, stroke.length - 1)]);
      const angle = Math.atan2(ny - sy, nx - sx);
      const ax = sx + Math.cos(angle) * 28;
      const ay = sy + Math.sin(angle) * 28;

      ctx.save();
      if (Math.hypot(nx - sx, ny - sy) > 4) {
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(angle) * 16, sy + Math.sin(angle) * 16);
        ctx.lineTo(ax, ay);
        ctx.strokeStyle = '#FF9F1C';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FF9F1C';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, 17, 0, Math.PI * 2);
      ctx.fillStyle = '#FF9F1C';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(currentStrokeIdx + 1), sx, sy + 1);
      ctx.restore();
    } else if (completed) {
      ctx.save();
      ctx.font = '46px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨🎉✨', W / 2, 50);
      ctx.restore();
    }
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  function markStrokeHits(pt) {
    const cps = strokeCheckpoints[currentStrokeIdx] || [];
    const hitRadius = state.settings.snapAssist ? 42 : 28;
    for (const cp of cps) {
      if (!cp.hit && Math.hypot(cp.x - pt.x, cp.y - pt.y) <= hitRadius) {
        cp.hit = true;
      }
    }
  }

  // Cleaner, narrower brush width so strokes don't bleed awkwardly into neighboring strokes!
  function paintSegment(p1, p2) {
    paintCtx.save();
    paintCtx.strokeStyle = rainbowColors[strokeColorIdx % rainbowColors.length];
    paintCtx.lineWidth = state.settings.snapAssist ? 30 : 22;
    paintCtx.lineCap = 'round';
    paintCtx.lineJoin = 'round';
    paintCtx.beginPath();
    paintCtx.moveTo(p1.x, p1.y);
    paintCtx.lineTo(p2.x, p2.y);
    paintCtx.stroke();
    paintCtx.restore();
  }

  function checkCompletionOnLift() {
    if (completed) return;
    const cps = strokeCheckpoints[currentStrokeIdx] || [];
    const hitCount = cps.filter((c) => c.hit).length;
    const strokeRatio = cps.length > 0 ? hitCount / cps.length : 1;

    if (strokeRatio >= 0.58 && currentStrokeIdx < item.strokes.length - 1) {
      currentStrokeIdx += 1;
      playFx('pop');
      render();
      return;
    }

    if (sampleIndices.length === 0) return;
    const maskedData = maskedCtx.getImageData(0, 0, W, H).data;
    let filled = 0;
    for (const idx of sampleIndices) {
      if (maskedData[idx] > 80) filled += 1;
    }
    const coverage = filled / sampleIndices.length;
    if (coverage >= 0.55 && (currentStrokeIdx >= item.strokes.length - 1 || strokeRatio >= 0.58)) {
      completed = true;
      const key = `${state.traceTab}:${item.id}`;
      if (!state.doneChars.includes(key)) state.doneChars.push(key);
      const isHard = !state.settings.snapAssist;
      recordWin(state.traceTab === 'shapes' ? 'en' : state.traceTab, isHard);
      // Speak the letter AND the picture word (e.g., "A ... Airplane")!
      playTraceCompletion(item, linkedConcept, conceptLang);
      render();
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (completed || (e.button !== 0 && e.pointerType === 'mouse')) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawing = true;
    lastPt = getPos(e);
    paintSegment(lastPt, lastPt);
    markStrokeHits(lastPt);
    render();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing || !canvas.hasPointerCapture(e.pointerId) || completed) return;
    const pt = getPos(e);
    paintSegment(lastPt, pt);
    markStrokeHits(pt);
    lastPt = pt;
    render();
  });

  function onLift() {
    if (!isDrawing) return;
    isDrawing = false;
    lastPt = null;
    strokeColorIdx += 1;
    render();
    checkCompletionOnLift();
  }

  canvas.addEventListener('pointerup', onLift);
  canvas.addEventListener('lostpointercapture', onLift);

  document.getElementById('btn-clear-trace').addEventListener('click', () => {
    playFx('pop');
    paintCtx.clearRect(0, 0, W, H);
    currentStrokeIdx = 0;
    completed = false;
    strokeColorIdx = 0;
    strokeCheckpoints.forEach((arr) => arr.forEach((c) => { c.hit = false; }));
    render();
  });

  render();
}

// --- Mode 2: Shape & Sound Matching Puzzle ---
function renderMatch() {
  const activeLang = state.lang === 'mix'
    ? ['en', 'ja', 'zh'][Math.floor(Math.random() * 3)]
    : state.lang;

  const target = CONCEPTS[Math.floor(Math.random() * CONCEPTS.length)];
  const targetSymbol = target[activeLang].symbol;

  const others = CONCEPTS.filter((c) => c[activeLang].symbol !== targetSymbol);
  const shuffledOthers = others.sort(() => Math.random() - 0.5).slice(0, 2);
  const choices = [target, ...shuffledOthers].sort(() => Math.random() - 0.5);

  mainStage.innerHTML = `
    <div class="match-stage">
      <h2 style="font-size:22px;">${t('matchPrompt')}</h2>

      <div class="match-prompt-row">
        <img class="match-concept-img" src="${target.image}" alt="${target.en.word}" />
        <div id="match-dropzone" class="match-target-box">${targetSymbol}</div>
      </div>

      <button id="btn-match-sound" class="pill-btn" type="button">🔊 ${target[activeLang].word} (${targetSymbol})</button>

      <div class="match-choices" id="match-choices">
        ${choices.map((c) => `
          <button class="match-piece" data-sym="${c[activeLang].symbol}" type="button">
            ${c[activeLang].symbol}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  playAudioFile(target[activeLang].audioSymbol, null, targetSymbol, activeLang);

  document.getElementById('btn-match-sound').addEventListener('click', () => {
    playAudioFile(target[activeLang].audioWord, null, target[activeLang].word, activeLang);
  });

  const dropzone = document.getElementById('match-dropzone');
  let solved = false;

  function solveMatch() {
    if (solved) return;
    solved = true;
    dropzone.classList.remove('is-hovered');
    dropzone.classList.add('is-solved');
    recordWin(activeLang, state.lang === 'mix');
    playAudioFile(target[activeLang].audioWord, null, target[activeLang].word, activeLang);
    setTimeout(() => {
      if (state.mode === 'match') renderMatch();
    }, 1400);
  }

  mainStage.querySelectorAll('.match-piece').forEach((piece) => {
    let startX = 0, startY = 0, moved = false;

    piece.addEventListener('pointerdown', (e) => {
      if (solved || (e.button !== 0 && e.pointerType === 'mouse')) return;
      piece.setPointerCapture(e.pointerId);
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      piece.style.position = 'relative';
      piece.style.zIndex = '50';
    });

    piece.addEventListener('pointermove', (e) => {
      if (!piece.hasPointerCapture(e.pointerId) || solved) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 6) moved = true;
      piece.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;

      const dz = dropzone.getBoundingClientRect();
      const over = e.clientX >= dz.left && e.clientX <= dz.right && e.clientY >= dz.top && e.clientY <= dz.bottom;
      dropzone.classList.toggle('is-hovered', over);
    });

    piece.addEventListener('pointerup', (e) => {
      if (solved) return;
      const dz = dropzone.getBoundingClientRect();
      const over = e.clientX >= dz.left && e.clientX <= dz.right && e.clientY >= dz.top && e.clientY <= dz.bottom;
      const isMatch = piece.dataset.sym === targetSymbol;

      if ((over || !moved) && isMatch) {
        piece.style.visibility = 'hidden';
        solveMatch();
      } else {
        piece.style.transform = '';
        piece.style.zIndex = '';
        dropzone.classList.remove('is-hovered');
        if (!isMatch && (over || !moved)) {
          const correctBtn = mainStage.querySelector(`.match-piece[data-sym="${targetSymbol}"]`);
          if (correctBtn) correctBtn.classList.add('gentle-hint');
        }
      }
    });
  });
}

// --- Mode 3: Interactive 3-Language Picture Book (Fixed iOS Audio!) ---
let bookCat = 'all';

function renderBook() {
  const rate = state.settings.speechRate;
  const cats = [
    { id: 'all', label: `${t('catAll')} (${CONCEPTS.length})` },
    { id: 'animal', label: t('catAnimal') },
    { id: 'ocean', label: t('catOcean') },
    { id: 'vehicle', label: t('catVehicle') },
    { id: 'food', label: t('catFood') }
  ];
  const filtered = bookCat === 'all' ? CONCEPTS : CONCEPTS.filter((c) => c.category === bookCat);

  mainStage.innerHTML = `
    <div class="speed-bar">
      <span style="font-weight:900;font-size:16px;">${t('speedLabel')}</span>
      <div class="speed-pills" role="group" aria-label="Speed">
        <button class="speed-btn ${rate <= 0.8 ? 'is-active' : ''}" data-rate="0.75" type="button">${t('speedSlow')}</button>
        <button class="speed-btn ${rate > 0.8 && rate < 1.05 ? 'is-active' : ''}" data-rate="0.95" type="button">${t('speedNormal')}</button>
        <button class="speed-btn ${rate >= 1.05 ? 'is-active' : ''}" data-rate="1.15" type="button">${t('speedFast')}</button>
      </div>
    </div>

    <div class="speed-pills" style="justify-content:center;flex-wrap:wrap;">
      ${cats.map((ct) => `
        <button class="speed-btn ${bookCat === ct.id ? 'is-active' : ''}" data-bcat="${ct.id}" type="button">${ct.label}</button>
      `).join('')}
    </div>

    <div class="book-grid">
      ${filtered.map((c) => `
        <article class="book-card" data-cid="${c.id}">
          <img class="book-img" src="${c.image}" alt="${c.en.word}" loading="lazy" style="cursor:pointer;" />
          <div class="trilingual-pills">
            <button class="word-pill en" data-lg="en" type="button">
              <span>🔊 🐻 ${c.en.word}</span><span>${c.en.sub}</span>
            </button>
            <button class="word-pill ja" data-lg="ja" type="button">
              <span>🔊 🐰 ${c.ja.word}</span><span>${c.ja.sub}</span>
            </button>
            <button class="word-pill zh" data-lg="zh" type="button">
              <span>🔊 🐼 ${c.zh.word}</span><span>${c.zh.sub}</span>
            </button>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  mainStage.querySelectorAll('[data-bcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playFx('pop');
      bookCat = btn.dataset.bcat;
      renderBook();
    });
  });

  mainStage.querySelectorAll('.speed-btn[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playFx('pop');
      state.settings.speechRate = Number(btn.dataset.rate);
      saveState();
      renderBook();
    });
  });

  mainStage.querySelectorAll('.book-card').forEach((card) => {
    const concept = CONCEPTS.find((c) => c.id === card.dataset.cid);
    card.querySelector('.book-img').addEventListener('click', async () => {
      card.classList.add('is-speaking');
      await playConcept3Lang(concept);
      card.classList.remove('is-speaking');
    });
    card.querySelectorAll('[data-lg]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const lg = btn.dataset.lg;
        stopAudio();
        playAudioFile(concept[lg].audioWord, null, concept[lg].word, lg);
      });
    });
  });
}

// --- Mode 4: 200-Species Forest & Ocean Encyclopedia ---
function renderGarden() {
  const tab = state.gardenTab;
  const unlockedForest = ENCYCLOPEDIA.filter((c) => c.biome === 'forest' && state.unlockedIds.includes(c.id));
  const unlockedOcean = ENCYCLOPEDIA.filter((c) => c.biome === 'ocean' && state.unlockedIds.includes(c.id));

  const tabBar = `
    <div class="biome-tabs">
      <button class="pill-btn ${tab === 'forest' ? 'primary' : ''}" data-gtab="forest" type="button">${t('gardenForest')} (${unlockedForest.length}/100)</button>
      <button class="pill-btn ${tab === 'ocean' ? 'primary' : ''}" data-gtab="ocean" type="button">${t('gardenOcean')} (${unlockedOcean.length}/100)</button>
      <button class="pill-btn ${tab === 'guide' ? 'primary' : ''}" data-gtab="guide" type="button">${t('gardenGuide')}</button>
    </div>
  `;

  if (tab === 'guide') {
    const cats = [
      { id: 'all', label: `${t('catAll')} (200)` },
      { id: 'bird', label: '🐦' },
      { id: 'mammal', label: '🦁' },
      { id: 'fish', label: '🐠' },
      { id: 'marine', label: '🐬' },
      { id: 'shell', label: '🐙' },
      { id: 'bug', label: '🦋' },
      { id: 'dino', label: '🦕' }
    ];
    const filtered = state.gardenCat === 'all'
      ? ENCYCLOPEDIA
      : ENCYCLOPEDIA.filter((c) => c.category === state.gardenCat);

    mainStage.innerHTML = `
      ${tabBar}
      <div class="speed-pills" style="justify-content:center;flex-wrap:wrap;">
        ${cats.map((ct) => `
          <button class="speed-btn ${state.gardenCat === ct.id ? 'is-active' : ''}" data-gcat="${ct.id}" type="button">${ct.label}</button>
        `).join('')}
      </div>
      <div class="guide-grid">
        ${filtered.map((c) => {
          const isUnlocked = state.unlockedIds.includes(c.id);
          return `
            <button class="guide-card ${isUnlocked ? '' : 'is-locked'}" data-detail="${c.id}" type="button" style="text-align:left;width:100%;">
              <img src="${getCreatureImage(c)}" alt="${isUnlocked ? c.en : '?'}" style="width:68px;height:68px;border-radius:16px;object-fit:cover;" loading="lazy" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
                  <span style="font-weight:900;font-size:15px;">${isUnlocked ? `${c.ja} / ${c.en}` : '？？？'}</span>
                  <span class="rarity-badge ${c.rarity === 3 ? 'r3' : ''}">${c.secret ? '✨SECRET' : `★${c.rarity}`}</span>
                </div>
                <div style="font-size:12px;color:var(--muted);line-height:1.4;">
                  ${isUnlocked ? c.factJa : (c.rarity === 3 ? '★3 Rare' : '★1-2 Egg')}
                </div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    mainStage.querySelectorAll('[data-gcat]').forEach((b) => {
      b.addEventListener('click', () => {
        playFx('pop');
        state.gardenCat = b.dataset.gcat;
        renderGarden();
      });
    });

    mainStage.querySelectorAll('[data-detail]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.detail;
        if (!state.unlockedIds.includes(id)) {
          playFx('pop');
          return;
        }
        const entry = ENCYCLOPEDIA.find((c) => c.id === id);
        if (entry) openAnimalDetail(entry);
      });
    });
  } else {
    unmountWorld3D();
    const list = tab === 'ocean' ? unlockedOcean : unlockedForest;
    const hintText = state.uiLang === 'en'
      ? '👆 Drag to spin 3D world · Tap any animal!'
      : state.uiLang === 'zh'
      ? '👆 拖曳旋轉 3D 世界 · 點擊動物聽聲音！'
      : '👆 指でぐるぐる回せるよ！どうぶつをタップしてね！';

    mainStage.innerHTML = `
      ${tabBar}
      <section class="world3d-wrapper">
        <div class="world3d-hud-top">
          <div class="world3d-hud-pill">${tab === 'ocean' ? t('gardenOcean') : t('gardenForest')} 3D (${list.length}/100)</div>
          <div class="world3d-hud-pill">${hintText}</div>
        </div>
        <div id="world3d-host" class="world3d-canvas-host"></div>
        <div class="world3d-hud-bottom">
          <div style="display:flex;gap:8px;">
            <button id="btn-3d-zoom-in" class="icon-pill" type="button" aria-label="Zoom In" style="width:46px;height:46px;font-size:20px;">➕</button>
            <button id="btn-3d-zoom-out" class="icon-pill" type="button" aria-label="Zoom Out" style="width:46px;height:46px;font-size:20px;">➖</button>
          </div>
          <button id="btn-garden-play" class="big-cta-btn" type="button" style="padding:10px 22px;font-size:16px;">${t('gardenAddEgg')}</button>
        </div>
      </section>

      <div class="speed-pills" style="justify-content:center;flex-wrap:wrap;">
        ${list.map((c) => `
          <button class="pill-btn" data-gid="${c.id}" type="button" style="padding:8px 14px;font-size:15px;">
            <img src="${getCreatureImage(c)}" alt="${c.en}" style="width:32px;height:32px;border-radius:10px;object-fit:cover;" />
            <span>${c.ja}</span>
          </button>
        `).join('')}
      </div>
    `;

    const host = document.getElementById('world3d-host');
    try {
      activeWorld3D = mountLivingWorld3D(host, {
        biome: tab === 'ocean' ? 'ocean' : 'forest',
        creatures: list,
        getImage: getCreatureImage,
        onSelectCreature: (entry) => openAnimalDetail(entry)
      });
    } catch (err) {
      console.error('3D fallback:', err);
      host.innerHTML = `<div style="padding:24px;text-align:center;font-weight:800;">3D表示を初期化できませんでした</div>`;
    }

    document.getElementById('btn-3d-zoom-in').addEventListener('click', () => {
      playFx('pop');
      if (activeWorld3D) activeWorld3D.zoom(-2.5);
    });
    document.getElementById('btn-3d-zoom-out').addEventListener('click', () => {
      playFx('pop');
      if (activeWorld3D) activeWorld3D.zoom(2.5);
    });

    mainStage.querySelectorAll('[data-gid]').forEach((btn) => {
      const entry = ENCYCLOPEDIA.find((c) => c.id === btn.dataset.gid);
      btn.addEventListener('click', () => {
        if (entry) openAnimalDetail(entry);
      });
    });

    document.getElementById('btn-garden-play').addEventListener('click', () => {
      playFx('pop');
      state.mode = 'trace';
      saveState();
      renderTopBar();
      renderView();
    });
  }

  mainStage.querySelectorAll('[data-gtab]').forEach((b) => {
    b.addEventListener('click', () => {
      playFx('pop');
      unmountWorld3D();
      state.gardenTab = b.dataset.gtab;
      saveState();
      renderGarden();
    });
  });
}

// --- Mode 5: Official Trilingual Kids Songs (21 Official YouTube Videos) ---
let songLangFilter = 'all';

function renderSongs() {
  const filtered = songLangFilter === 'all' ? SONGS : SONGS.filter((s) => s.lang === songLangFilter);
  const song = filtered[state.songIndex] || filtered[0] || SONGS[0];

  mainStage.innerHTML = `
    <div class="speed-pills" style="justify-content:center;flex-wrap:wrap;">
      <button class="speed-btn ${songLangFilter === 'all' ? 'is-active' : ''}" data-slang="all" type="button">🌈 ${t('catAll')} (${SONGS.length})</button>
      <button class="speed-btn ${songLangFilter === 'en' ? 'is-active' : ''}" data-slang="en" type="button">🐻 English (7)</button>
      <button class="speed-btn ${songLangFilter === 'ja' ? 'is-active' : ''}" data-slang="ja" type="button">🐰 日本語 (7)</button>
      <button class="speed-btn ${songLangFilter === 'zh' ? 'is-active' : ''}" data-slang="zh" type="button">🐼 中文 (7)</button>
    </div>

    <div class="speed-pills" style="justify-content:center;flex-wrap:wrap;">
      ${filtered.map((s, idx) => `
        <button class="speed-btn ${s.id === song.id ? 'is-active' : ''}" data-sidx="${idx}" type="button">${s.emoji} ${s.title}</button>
      `).join('')}
    </div>

    <section class="song-stage">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <h2 style="font-size:20px;">${song.emoji} ${song.title}</h2>
        <span class="rarity-badge">${song.channel} (Official)</span>
      </div>

      <div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:20px;overflow:hidden;background:#0F172A;">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${song.youtubeId}?rel=0&playsinline=1"
          title="${song.title}"
          style="position:absolute;inset:0;width:100%;height:100%;border:0;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>

      <div style="text-align:center;">
        <a href="https://www.youtube.com/watch?v=${song.youtubeId}" target="_blank" rel="noopener noreferrer" class="pill-btn" style="text-decoration:none;">
          ▶️ YouTube
        </a>
      </div>
    </section>
  `;

  mainStage.querySelectorAll('[data-slang]').forEach((b) => {
    b.addEventListener('click', () => {
      playFx('pop');
      songLangFilter = b.dataset.slang;
      state.songIndex = 0;
      renderSongs();
    });
  });

  mainStage.querySelectorAll('[data-sidx]').forEach((b) => {
    b.addEventListener('click', () => {
      stopAudio();
      playFx('pop');
      state.songIndex = Number(b.dataset.sidx);
      renderSongs();
    });
  });
}

// --- Offline Service Worker & Web Install ---
const cacheStatusEl = document.getElementById('offline-cache-status');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      cacheStatusEl.textContent = reg.active
        ? '✅ オフライン保存済み（いつでも遊べます）'
        : '⏳ オフライン用データを準備中...';
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data && e.data.type === 'CACHE_READY') {
          cacheStatusEl.textContent = '✅ オフライン保存完了！';
        }
      });
    } catch {
      cacheStatusEl.textContent = 'オフライン機能はこの環境では利用できません';
    }
  });
}

document.getElementById('btn-precache').addEventListener('click', () => {
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    cacheStatusEl.textContent = '⏳ 画像・音声を保存中...';
    navigator.serviceWorker.controller.postMessage({ type: 'PRECACHE_ALL' });
  }
});

const installBtn = document.getElementById('install-app');
const supportsWebInstall = typeof Navigator.prototype.install === 'function';
let deferredPrompt;
if (supportsWebInstall) installBtn.hidden = false;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  if (!supportsWebInstall) installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (supportsWebInstall) {
    await navigator.install().catch(() => {});
    installBtn.hidden = true;
  } else if (deferredPrompt) {
    const p = deferredPrompt;
    deferredPrompt = undefined;
    await p.prompt();
    installBtn.hidden = true;
  }
});

// Boot
renderTopBar();
renderView();
