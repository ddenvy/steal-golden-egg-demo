// 萌宠夺金蛋 — WeChat Mini-Game (Pure IAA, zero server, zero DOM)
const SAVE_KEY = 'steal_golden_egg_wx_v1';
const REWARDED_AD_UNIT_ID = ''; // Paste real WeChat Traffic Master adUnitId later

const WORLD_W = 540;
const WORLD_H = 880;
const SAFE_ZONE_Y = 710;
const SAFE_BOX = { x: 56, y: SAFE_ZONE_Y - 12, w: WORLD_W - 112, h: 68 };
function isInSafeZone(x, y) {
  return (y + 22) >= SAFE_BOX.y;
}
const WALL_PAD = 26;
const EGGS_PER_LEVEL = 5;
const SPRITE_FACES_LEFT = { dachshund: true };

const EGG_META = {
  golden: { baseValue: 10, weight: 1.0, grabTime: 0.36, color1: '#FFE066', color2: '#D97706', glow: 'rgba(255,212,59,0.52)', label: '金蛋', tag: '轻 +10', desc: '温润流光', minLevel: 1 },
  jade: { baseValue: 28, weight: 0.84, grabTime: 0.62, color1: '#6EE7B7', color2: '#059669', glow: 'rgba(52,211,153,0.55)', label: '玉蛋', tag: '重 +28', desc: '宫廷翠玉', minLevel: 1 },
  dragon: { baseValue: 65, weight: 0.74, grabTime: 0.82, color1: '#FCA5A5', color2: '#B91C1C', glow: 'rgba(248,113,113,0.62)', label: '龙蛋', tag: '极重 +65', desc: '赤焰龙鳞', minLevel: 4 },
  phoenix: { baseValue: 120, weight: 0.68, grabTime: 0.98, color1: '#E9D5FF', color2: '#9333EA', glow: 'rgba(216,180,254,0.68)', label: '凤蛋', tag: '神重 +120', desc: '至尊凤纹', minLevel: 7 },
};

const LEVEL_ROSTER = [
  { level: 1, name: '小巴哥', sprite: 'pug', sizePx: 58, radius: 16, speed: 44, chaseSpeed: 112, visionRange: 110, visionAngleDeg: 50, sleepSec: 5.0, extraPugs: 0, coinMult: 1.0 },
  { level: 2, name: '小柯基', sprite: 'corgi', sizePx: 66, radius: 18, speed: 62, chaseSpeed: 188, visionRange: 122, visionAngleDeg: 54, sleepSec: 4.0, extraPugs: 0, coinMult: 1.1 },
  { level: 3, name: '柴犬守卫', sprite: 'shiba', sizePx: 72, radius: 20, speed: 74, chaseSpeed: 208, visionRange: 130, visionAngleDeg: 56, sleepSec: 3.5, extraPugs: 0, coinMult: 1.2 },
  { level: 4, name: '比熊护卫', sprite: 'bichon', sizePx: 78, radius: 21, speed: 84, chaseSpeed: 224, visionRange: 136, visionAngleDeg: 58, sleepSec: 3.0, extraPugs: 0, coinMult: 1.35 },
  { level: 5, name: '腊肠队长', sprite: 'dachshund', sizePx: 82, radius: 22, speed: 78, chaseSpeed: 210, visionRange: 132, visionAngleDeg: 56, sleepSec: 3.2, extraPugs: 1, coinMult: 1.5 },
  { level: 6, name: '二哈校尉', sprite: 'husky', sizePx: 88, radius: 24, speed: 100, chaseSpeed: 252, visionRange: 148, visionAngleDeg: 62, sleepSec: 2.3, extraPugs: 1, coinMult: 1.65 },
  { level: 7, name: '沙皮护法', sprite: 'sharpei', sizePx: 92, radius: 25, speed: 108, chaseSpeed: 266, visionRange: 152, visionAngleDeg: 64, sleepSec: 2.0, extraPugs: 1, coinMult: 1.85 },
  { level: 8, name: '松狮都统', sprite: 'chow', sizePx: 98, radius: 27, speed: 116, chaseSpeed: 280, visionRange: 158, visionAngleDeg: 66, sleepSec: 1.8, extraPugs: 1, coinMult: 2.05 },
  { level: 9, name: '藏獒将军', sprite: 'mastiff', sizePx: 106, radius: 29, speed: 124, chaseSpeed: 294, visionRange: 164, visionAngleDeg: 68, sleepSec: 1.6, extraPugs: 2, coinMult: 2.3 },
  { level: 10, name: '熊猫大将军', sprite: 'panda', sizePx: 120, radius: 32, speed: 132, chaseSpeed: 310, visionRange: 172, visionAngleDeg: 72, sleepSec: 1.4, extraPugs: 2, coinMult: 2.6 },
];

const ZONES = [
  { eggs: [{ tier: 'golden', x: 168, y: 245 }, { tier: 'golden', x: 372, y: 245 }, { tier: 'jade', x: 270, y: 285 }], waypoints: [{ x: 165, y: 405 }, { x: 375, y: 405 }, { x: 375, y: 275 }, { x: 165, y: 275 }], sleepSpot: { x: 270, y: 345 } },
  { eggs: [{ tier: 'golden', x: 145, y: 225 }, { tier: 'jade', x: 270, y: 220 }, { tier: 'jade', x: 395, y: 225 }, { tier: 'dragon', x: 270, y: 300 }], waypoints: [{ x: 150, y: 430 }, { x: 390, y: 430 }, { x: 390, y: 280 }, { x: 150, y: 280 }], sleepSpot: { x: 270, y: 345 } },
  { eggs: [{ tier: 'jade', x: 145, y: 220 }, { tier: 'jade', x: 395, y: 220 }, { tier: 'dragon', x: 270, y: 215 }, { tier: 'phoenix', x: 270, y: 305 }], waypoints: [{ x: 150, y: 440 }, { x: 390, y: 440 }, { x: 390, y: 265 }, { x: 150, y: 265 }], sleepSpot: { x: 270, y: 330 } },
];

const MAP_THEMES = [
  { name: '春日桃花庭', shortName: '桃花庭', src: 'assets/bg_courtyard.jpg', minLevel: 1, particle: 'petal' },
  { name: '夏夜竹影庭', shortName: '竹影庭', src: 'assets/bg_bamboo_night.jpg', minLevel: 4, particle: 'firefly' },
  { name: '皇宫金殿', shortName: '金殿', src: 'assets/bg_palace_gold.jpg', minLevel: 7, particle: 'ginkgo' },
];

const LEVEL_SCENES = [
  { level: 1, name: '清晨桃花庭', base: 0, src: 'assets/bg_courtyard.jpg', weather: 'petal' },
  { level: 2, name: '正午杏花院', base: 0, src: 'maps/bg_lv2.jpg', weather: 'pollen' },
  { level: 3, name: '黄昏落霞庭', base: 0, src: 'maps/bg_lv3.jpg', weather: 'maple' },
  { level: 4, name: '暮色竹影庭', base: 1, src: 'assets/bg_bamboo_night.jpg', weather: 'firefly' },
  { level: 5, name: '月夜萤火院', base: 1, src: 'maps/bg_lv5.jpg', weather: 'firefly_bright' },
  { level: 6, name: '幽蓝雨夜院', base: 1, src: 'maps/bg_lv6.jpg', weather: 'rain' },
  { level: 7, name: '金秋银杏殿', base: 2, src: 'assets/bg_palace_gold.jpg', weather: 'ginkgo' },
  { level: 8, name: '霜雪玉阶殿', base: 2, src: 'maps/bg_lv8.jpg', weather: 'snow' },
  { level: 9, name: '绯红灯笼殿', base: 2, src: 'maps/bg_lv9.jpg', weather: 'ember' },
  { level: 10, name: '至尊龙辉阁', base: 2, src: 'maps/bg_lv10.jpg', weather: 'sparkle' },
];

function getScene(level) {
  return LEVEL_SCENES[Math.max(0, Math.min(LEVEL_SCENES.length - 1, (level || 1) - 1))];
}

function getThemeIndex(level) {
  return getScene(level).base;
}

const VOICE_MAP = {
  help: { text: '救命啊！快松手啊！', src: 'assets/catch_help.mp3' },
  ouch: { text: '哎哟！哎哟好痛！别打啦！', src: 'assets/catch_ouch.mp3' },
  return: { text: '可恶！我一定会回来的！', src: 'assets/catch_return.mp3' },
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

function upgradeCost(base, level) {
  return Math.round(base * Math.pow(1.85, level));
}

function getLevelDef(level) {
  return LEVEL_ROSTER[Math.max(0, Math.min(LEVEL_ROSTER.length - 1, level - 1))];
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// WeChat canvas & viewport
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
const sys = wx.getSystemInfoSync();
const dpr = Math.min(sys.pixelRatio || 1, 2);
const vw = sys.windowWidth;
const vh = sys.windowHeight;
canvas.width = Math.floor(vw * dpr);
canvas.height = Math.floor(vh * dpr);
ctx.scale(dpr, dpr);

const scale = Math.min(vw / WORLD_W, vh / WORLD_H);
const offsetX = (vw - WORLD_W * scale) / 2;
const offsetY = (vh - WORLD_H * scale) / 2;
const safeBottomPx = (sys.safeArea && sys.safeArea.bottom) ? Math.max(0, vh - sys.safeArea.bottom) : 0;
const dockShiftY = Math.max(0, (vh - safeBottomPx - 12 - (offsetY + 866 * scale)) / scale);
const FIXED_JOY = { x: WORLD_W - 76, y: 760 + dockShiftY - 62 };

function toWorld(sx, sy) {
  return { x: (sx - offsetX) / scale, y: (sy - offsetY) / scale };
}

// Daily Retention Constants (100% pure IAA, zero server!)
const LOGIN_REWARDS = [50, 80, 120, 160, 220, 300, 500];
const DAILY_QUEST_DEFS = [
  { id: 'steal5', label: '夺取 5 枚蛋', target: 5, reward: 80 },
  { id: 'heavy2', label: '夺取 2 枚重蛋（玉/龙/凤）', target: 2, reward: 120 },
  { id: 'upg1', label: '升级 1 次属性', target: 1, reward: 90 },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getOfflineRatePerMin() {
  const ec = save.eggCounts || {};
  const rate = (ec.golden || 0) * 0.5 + (ec.jade || 0) * 1.2 + (ec.dragon || 0) * 2.8 + (ec.phoenix || 0) * 5.0;
  return rate > 0 ? Math.max(1, rate) : 0;
}

// Persistence
function loadSave() {
  const defaults = {
    coins: 0, level: 1, levelEggs: 0, maxLevel: 1,
    totalEggs: 0, eggCounts: { golden: 0, jade: 0, dragon: 0, phoenix: 0 },
    speedLvl: 0, stealthLvl: 0, valueLvl: 0,
    soundOn: true, joystickMode: 'fixed',
    loginDay: 0, lastLoginDate: '',
    dailyDate: '', dailyProg: { steal5: 0, heavy2: 0, upg1: 0 }, dailyClaimed: {},
    lastActiveAt: Date.now(),
  };
  try {
    const raw = wx.getStorageSync(SAVE_KEY);
    if (raw && typeof raw === 'object') {
      const merged = Object.assign(defaults, raw);
      merged.eggCounts = Object.assign({ golden: 0, jade: 0, dragon: 0, phoenix: 0 }, raw.eggCounts || {});
      merged.dailyProg = Object.assign({ steal5: 0, heavy2: 0, upg1: 0 }, raw.dailyProg || {});
      merged.dailyClaimed = Object.assign({}, raw.dailyClaimed || {});
      merged.maxLevel = Math.max(merged.maxLevel || 1, merged.level || 1);
      return merged;
    }
  } catch (e) {}
  return defaults;
}

let save = loadSave();
function syncDailyState() {
  const tk = todayKey();
  if (save.dailyDate !== tk) {
    save.dailyDate = tk;
    save.dailyProg = { steal5: 0, heavy2: 0, upg1: 0 };
    save.dailyClaimed = {};
  }
}
syncDailyState();

function hasDailyBadge() {
  syncDailyState();
  if (save.lastLoginDate !== todayKey()) return true;
  for (let i = 0; i < DAILY_QUEST_DEFS.length; i++) {
    const q = DAILY_QUEST_DEFS[i];
    if ((save.dailyProg[q.id] || 0) >= q.target && !save.dailyClaimed[q.id]) return true;
  }
  return false;
}

function persist() {
  save.lastActiveAt = Date.now();
  try { wx.setStorageSync(SAVE_KEY, save); } catch (e) {}
}

// Check offline nest earnings earned since last session (capped at 6 hours)
const _offlineElapsedMin = save.lastActiveAt ? Math.min(360, Math.max(0, (Date.now() - save.lastActiveAt) / 60000)) : 0;
let pendingOfflineCoins = (_offlineElapsedMin >= 5 && getOfflineRatePerMin() > 0) ? Math.floor(_offlineElapsedMin * getOfflineRatePerMin()) : 0;
let pendingOfflineMin = Math.floor(_offlineElapsedMin);
if (pendingOfflineCoins < 5) pendingOfflineCoins = 0;
let dailyQuestTargetId = '';

// Assets
function loadImg(src) {
  const img = wx.createImage();
  img.src = src;
  return img;
}

const bgImgs = MAP_THEMES.map((t) => loadImg(t.src));
const bgImg = bgImgs[0];
const levelBgImgs = new Array(LEVEL_SCENES.length).fill(null);
function initSubpackageMaps() {
  LEVEL_SCENES.forEach((sc, i) => {
    if (sc.src.indexOf('assets/') === 0) levelBgImgs[i] = loadImg(sc.src);
  });
  if (typeof wx !== 'undefined' && wx.loadSubpackage) {
    try {
      wx.loadSubpackage({
        name: 'maps',
        success: () => {
          LEVEL_SCENES.forEach((sc, i) => {
            if (sc.src.indexOf('maps/') === 0) levelBgImgs[i] = loadImg(sc.src);
          });
        },
        fail: () => {
          LEVEL_SCENES.forEach((sc, i) => {
            if (sc.src.indexOf('maps/') === 0) levelBgImgs[i] = loadImg(sc.src);
          });
        },
      });
    } catch (e) {
      LEVEL_SCENES.forEach((sc, i) => {
        if (sc.src.indexOf('maps/') === 0) levelBgImgs[i] = loadImg(sc.src);
      });
    }
  } else {
    LEVEL_SCENES.forEach((sc, i) => {
      if (sc.src.indexOf('maps/') === 0) levelBgImgs[i] = loadImg(sc.src);
    });
  }
}
initSubpackageMaps();
const splashBg = loadImg('assets/splash_bg.jpg');
const foxImg = loadImg('assets/sprite_fox.png');
const foxScaredImg = loadImg('assets/sprite_fox_scared.png');
const chestImg = loadImg('assets/sprite_chest.png');
const guardImgs = {};
LEVEL_ROSTER.forEach((d) => {
  guardImgs[d.sprite] = loadImg(`assets/sprite_${d.sprite}.png`);
});

// Audio (WeChat InnerAudioContext)
const bgm = wx.createInnerAudioContext();
bgm.src = 'assets/bgm.mp3';
bgm.loop = true;
bgm.volume = 0.14;
const hitSfx = wx.createInnerAudioContext();
hitSfx.src = 'assets/hit_whack.mp3';
hitSfx.volume = 0.85;
function playHitSfx() {
  if (!save.soundOn) return;
  try {
    hitSfx.stop();
    hitSfx.seek(0);
    hitSfx.play();
  } catch (e) {}
}
let bgmStarted = false;
let lastVoiceAt = 0;
let activeVoice = null;
let activeVoiceTimer = null;

function ensureBgm() {
  if (!save.soundOn) return;
  if (!bgmStarted) {
    bgmStarted = true;
    try { bgm.play(); } catch (e) {}
  } else {
    try { bgm.play(); } catch (e) {}
  }
}

function stopActiveVoice() {
  if (activeVoiceTimer) { clearTimeout(activeVoiceTimer); activeVoiceTimer = null; }
  if (activeVoice) {
    try { activeVoice.stop(); } catch (e) {}
    try { activeVoice.destroy(); } catch (e) {}
    activeVoice = null;
  }
}

function playVoice(kind, cooldownMs) {
  const info = VOICE_MAP[kind];
  const now = Date.now();
  if (cooldownMs && now - lastVoiceAt < cooldownMs) return info.text;
  lastVoiceAt = now;
  if (save.soundOn) {
    stopActiveVoice();
    try {
      bgm.volume = 0.07;
      const v = wx.createInnerAudioContext();
      activeVoice = v;
      v.src = info.src;
      v.volume = 0.58;
      const restore = () => {
        if (activeVoice === v) {
          activeVoice = null;
          if (activeVoiceTimer) { clearTimeout(activeVoiceTimer); activeVoiceTimer = null; }
          bgm.volume = 0.14;
        }
        try { v.destroy(); } catch (e) {}
      };
      v.onEnded(restore);
      v.onError(restore);
      v.play();
      activeVoiceTimer = setTimeout(restore, 6500);
    } catch (e) {
      bgm.volume = 0.14;
    }
  }
  return info.text;
}

// Game State
let phase = 'splash'; // splash | title | playing | brawl | caught | levelup | hoard | settings | ad
let splashProgress = 0;
let px = WORLD_W / 2;
let py = SAFE_ZONE_Y + 52;
let pFacing = 1;
let walkAnim = 0;
let stepDist = 0;
let stepSide = 1;
let carrying = null;
let eggs = [];
let guards = [];
let particles = [];
let shockwaves = [];
let footsteps = [];
let texts = [];
let petals = [];
let shake = 0;
let time = 0;
let speedBoostLeft = 0;
let coinBoostLeft = 0;
let invulnLeft = 0;
let reviveUsed = false;
let deliveredFlash = 0;
let alertFlash = 0;
let brawlTimer = 0;
let brawlX = 0;
let brawlY = 0;
let brawlGuardId = 0;
let brawlLine = '';
let catchVoiceToggle = 0;
let foxVx = 0;
let foxVy = 0;
let foxZ = 0;
let foxVz = 0;
let foxRot = 0;
let foxSpin = 0;
let foxBounces = 0;
let levelHearts = 3;
const LEVEL_GOALS = [
  { golden: 3, jade: 2 },                  // Zone 1 (Lv.1-3): 3 yellow + 2 green
  { golden: 2, jade: 2, dragon: 1 },       // Zone 2 (Lv.4-6): 2 yellow + 2 green + 1 red
  { jade: 2, dragon: 2, phoenix: 1 },      // Zone 3 (Lv.7-10): 2 green + 2 red + 1 purple
];

function getLevelGoal(level) {
  const zIdx = Math.min(LEVEL_GOALS.length - 1, Math.floor((Math.max(1, level) - 1) / 3));
  return LEVEL_GOALS[zIdx];
}

function isLevelGoalMet(level, prog) {
  const goal = getLevelGoal(level);
  const keys = Object.keys(goal);
  for (let i = 0; i < keys.length; i++) {
    if ((prog[keys[i]] || 0) < goal[keys[i]]) return false;
  }
  return true;
}

let levelEggProg = { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
let foxInWater = false;
let hitstopTimer = 0;
let adKind = '';
let adLeft = 0;
let adTimer = null;
let levelClearInfo = null; // { clearedLevel, bonus, doubled, unlockedMap, nextLevel }
let posterMode = 'hoard';
let posterReturnPhase = 'hoard';
let showAgeModal = false;
let fireworks = [];
let confetti = [];
let fwCooldown = 0;

// Joystick
function isInWater(level, x, y) {
  if (level === 2) {
    // Only actual blue water at the far left/right edges (NOT the dry grass/stone bank!)
    if (y >= 350 && y <= 465 && x < 92) return true;
    if (y >= 495 && y <= 610 && x > 448) return true;
    return false;
  }
  if (level === 5 && y >= 315 && y <= 645) return x < 164 || x > 376;
  return false;
}

function getWalkBounds(level, y, allowWater) {
  // Visual-matched walkable horizontal [minX, maxX] per level & Y band
  if (y >= 668) {
    if (level === 2) return { minX: 74, maxX: 466 };
    if (level === 5 || level === 10) return { minX: 78, maxX: 462 };
    return { minX: 66, maxX: 474 };
  }
  // Allow the fox to cross the bank and dive into the ACTUAL water ponds on Lv.2 & Lv.5!
  if (allowWater && level === 2) {
    const minX = (y >= 350 && y <= 465) ? 24 : (y < 310 ? 132 : 158);
    const maxX = (y >= 495 && y <= 610) ? 516 : (y < 310 ? 408 : 382);
    return { minX, maxX };
  }
  if (allowWater && level === 5 && y >= 315 && y <= 645) return { minX: 54, maxX: 486 };
  switch (level) {
    case 1: return y < 325 ? { minX: 98, maxX: 442 } : { minX: 112, maxX: 428 };
    case 2: return y < 310 ? { minX: 132, maxX: 408 } : { minX: 158, maxX: 382 }; // strictly between fence & koi ponds!
    case 3: return y < 310 ? { minX: 116, maxX: 424 } : { minX: 128, maxX: 412 };
    case 4: return y < 320 ? { minX: 108, maxX: 432 } : { minX: 122, maxX: 418 };
    case 5: return y < 305 ? { minX: 122, maxX: 418 } : { minX: 170, maxX: 370 }; // strictly inside lotus pond bridge railings!
    case 6: return { minX: 128, maxX: 412 };
    case 7: return y < 315 ? { minX: 116, maxX: 424 } : { minX: 132, maxX: 408 };
    case 8: return y < 315 ? { minX: 112, maxX: 428 } : { minX: 126, maxX: 414 };
    case 9: return y < 315 ? { minX: 118, maxX: 422 } : { minX: 132, maxX: 408 };
    case 10: return y < 310 ? { minX: 120, maxX: 420 } : { minX: 162, maxX: 378 }; // strictly inside dragon marble bridge!
    default: return { minX: 112, maxX: 428 };
  }
}

let joyActive = false;
let joyId = null;
let joyOrigin = { x: FIXED_JOY.x, y: FIXED_JOY.y };
let joyVec = { x: 0, y: 0 };
let joyUseFixedPad = false;
let touchTargetPt = null; // when tapping outside fixed pad, steer straight toward tapped finger!

// Button hitboxes (world coordinates)
const BTNS = {
  play: { x: 115, y: 500, w: 310, h: 66 },
  levelPill: { x: 136, y: 20, w: 256, h: 34 },
  dailyBtn: { x: 14, y: 66, w: 72, h: 30 },
  dailyLoginClaim: { x: 74, y: 346, w: 186, h: 46 },
  dailyLoginDouble: { x: 274, y: 346, w: 192, h: 46 },
  dailyClose: { x: 140, y: 656, w: 260, h: 46 },
  offClaim: { x: 96, y: 474, w: 162, h: 52 },
  offDouble: { x: 272, y: 474, w: 172, h: 52 },
  hoard: { x: 402, y: 20, w: 38, h: 34 },
  langSet: { x: 446, y: 20, w: 38, h: 34 },
  sound: { x: 490, y: 20, w: 38, h: 34 },
  adSpeed: { x: 22, y: 758 + dockShiftY, w: 240, h: 34 },
  adCoin: { x: 278, y: 758 + dockShiftY, w: 240, h: 34 },
  upgSpeed: { x: 18, y: 798 + dockShiftY, w: 162, h: 68 },
  upgStealth: { x: 189, y: 798 + dockShiftY, w: 162, h: 68 },
  upgValue: { x: 360, y: 798 + dockShiftY, w: 162, h: 68 },
  revive: { x: 115, y: 440, w: 310, h: 58 },
  retry: { x: 115, y: 512, w: 310, h: 48 },
  lvlDouble: { x: 110, y: 505, w: 320, h: 56 },
  lvlPoster: { x: 110, y: 572, w: 154, h: 48 },
  lvlNext: { x: 274, y: 572, w: 156, h: 48 },
  hoardShare: { x: 82, y: 632, w: 184, h: 48 },
  hoardClose: { x: 280, y: 632, w: 178, h: 48 },
  posterSave: { x: 54, y: 760, w: 168, h: 48 },
  posterShare: { x: 232, y: 760, w: 138, h: 48 },
  posterClose: { x: 380, y: 760, w: 106, h: 48 },
  setFixed: { x: 105, y: 430, w: 158, h: 52 },
  setFloat: { x: 277, y: 430, w: 158, h: 52 },
  setClose: { x: 115, y: 502, w: 310, h: 52 },
};

function hitBtn(wxPt, wyPt, b) {
  return wxPt >= b.x && wxPt <= b.x + b.w && wyPt >= b.y && wyPt <= b.y + b.h;
}

for (let i = 0; i < 16; i++) {
  petals.push({ x: Math.random() * WORLD_W, y: Math.random() * WORLD_H, vx: -14 - Math.random() * 14, vy: 18 + Math.random() * 18, rot: Math.random() * Math.PI * 2, size: 3.5 + Math.random() * 3 });
}

function loadLevel() {
  const zIdx = Math.min(ZONES.length - 1, Math.floor((save.level - 1) / 3));
  const z = ZONES[zIdx];
  const ldef = getLevelDef(save.level);
  px = WORLD_W / 2;
  py = SAFE_ZONE_Y + 52;
  carrying = null;
  reviveUsed = false;
  levelHearts = 3;
  levelEggProg = { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
  foxInWater = false;
  foxVx = 0; foxVy = 0; foxZ = 0; foxVz = 0; foxRot = 0; foxSpin = 0; foxBounces = 0; hitstopTimer = 0;
  particles = [];
  footsteps = [];
  texts = [];

  eggs = z.eggs.map((e, i) => ({
    id: i,
    tier: e.tier,
    x: e.x,
    y: e.y,
    homeX: e.x,
    homeY: e.y,
    value: EGG_META[e.tier].baseValue,
    weight: EGG_META[e.tier].weight,
    grabProgress: 0,
    respawnTimer: 0,
    bobOffset: i * 1.7,
  }));

  guards = [{
    id: 0,
    x: z.sleepSpot.x,
    y: z.sleepSpot.y,
    angle: Math.PI / 2,
    radius: ldef.radius,
    speed: ldef.speed,
    chaseSpeed: ldef.chaseSpeed,
    visionRange: ldef.visionRange,
    visionAngle: (ldef.visionAngleDeg * Math.PI) / 180,
    state: save.level <= 7 ? 'sleep' : 'patrol',
    stateTimer: ldef.sleepSec,
    waypoints: z.waypoints,
    wpIndex: 0,
    sprite: ldef.sprite,
    sizePx: ldef.sizePx,
  }];

  if (ldef.extraPugs >= 1) {
    guards.push({
      id: 1, x: 270, y: 540, angle: 0, radius: 16,
      speed: Math.max(42, ldef.speed * 0.68), chaseSpeed: Math.max(88, ldef.chaseSpeed * 0.7),
      visionRange: ldef.visionRange * 0.76, visionAngle: (48 * Math.PI) / 180,
      state: 'patrol', stateTimer: 0,
      waypoints: [{ x: 180, y: 540 }, { x: 360, y: 540 }], wpIndex: 1, sprite: 'pug', sizePx: 52,
    });
  }
  if (ldef.extraPugs >= 2) {
    guards.push({
      id: 2, x: 350, y: 420, angle: Math.PI, radius: 17,
      speed: Math.max(48, ldef.speed * 0.72), chaseSpeed: Math.max(96, ldef.chaseSpeed * 0.74),
      visionRange: ldef.visionRange * 0.78, visionAngle: (50 * Math.PI) / 180,
      state: 'patrol', stateTimer: 0,
      waypoints: [{ x: 355, y: 420 }, { x: 185, y: 420 }], wpIndex: 1, sprite: 'pug', sizePx: 52,
    });
  }
}

loadLevel();

function spawnBurst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const spd = 60 + Math.random() * 140;
    particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45 + Math.random() * 0.3, maxLife: 0.75, size: 4 + Math.random() * 4, color });
  }
}

function spawnShockwave(x, y, color, maxR, life) {
  shockwaves.push({ x, y, r: 10, maxR, color, life, maxLife: life });
}

function addText(x, y, text, color, sc) {
  texts.push({ x, y, vy: -42, text, color, life: 1.0, maxLife: 1.0, scale: sc || 1 });
}

function triggerRewardedAd(kind) {
  adKind = kind;
  if (REWARDED_AD_UNIT_ID && wx.createRewardedVideoAd) {
    const videoAd = wx.createRewardedVideoAd({ adUnitId: REWARDED_AD_UNIT_ID });
    videoAd.onClose((res) => {
      if (res && res.isEnded) applyAdReward(kind);
    });
    videoAd.load().then(() => videoAd.show()).catch(() => applyAdReward(kind));
    return;
  }
  // Demo 2s preview until Traffic Master adUnitId is added
  phase = 'ad';
  adLeft = 2;
  bgm.pause();
  if (adTimer) clearInterval(adTimer);
  adTimer = setInterval(() => {
    adLeft -= 1;
    if (adLeft <= 0) {
      clearInterval(adTimer);
      adTimer = null;
      if (save.soundOn) bgm.play();
      applyAdReward(adKind);
    }
  }, 1000);
}

function applyAdReward(kind) {
  if (kind === 'speed') {
    phase = 'playing';
    speedBoostLeft = 30;
    addText(px, py - 40, '2× 速度!', '#38BDF8', 1.3);
  } else if (kind === 'coins') {
    phase = 'playing';
    coinBoostLeft = 45;
    addText(px, py - 40, '2× 金币!', '#FACC15', 1.3);
  } else if (kind === 'levelBonus') {
    phase = 'levelup';
    if (levelClearInfo && !levelClearInfo.doubled) {
      levelClearInfo.doubled = true;
      save.coins += levelClearInfo.bonus;
      persist();
      spawnBurst(WORLD_W / 2, 340, '#FACC15', 30);
      spawnShockwave(WORLD_W / 2, 340, '#FACC15', 160, 0.65);
      addText(WORLD_W / 2, 260, `+${levelClearInfo.bonus} 双倍奖励!`, '#FACC15', 1.45);
    }
  } else if (kind === 'dailyLogin') {
    phase = 'daily';
    syncDailyState();
    if (save.lastLoginDate !== todayKey()) {
      const idx = save.loginDay % LOGIN_REWARDS.length;
      const amt = LOGIN_REWARDS[idx] * 2;
      save.coins += amt;
      save.lastLoginDate = todayKey();
      save.loginDay = (idx + 1) % LOGIN_REWARDS.length;
      persist();
      addText(WORLD_W / 2, 260, `双倍签到 +${amt}!`, '#FACC15', 1.4);
    }
  } else if (kind === 'dailyQuest') {
    phase = 'daily';
    syncDailyState();
    const q = DAILY_QUEST_DEFS.find((d) => d.id === dailyQuestTargetId);
    if (q && (save.dailyProg[q.id] || 0) >= q.target && !save.dailyClaimed[q.id]) {
      save.dailyClaimed[q.id] = true;
      save.coins += q.reward * 2;
      persist();
      addText(WORLD_W / 2, 260, `双倍任务 +${q.reward * 2}!`, '#FACC15', 1.35);
    }
    dailyQuestTargetId = '';
  } else if (kind === 'offline') {
    phase = 'playing';
    if (pendingOfflineCoins > 0) {
      const amt = pendingOfflineCoins * 2;
      save.coins += amt;
      pendingOfflineCoins = 0;
      persist();
      spawnShockwave(px, py, '#FACC15', 130, 0.55);
      addText(px, py - 50, `双倍离线收益 +${amt}!`, '#FACC15', 1.35);
    }
  } else if (kind === 'revive') {
    phase = 'playing';
    invulnLeft = 5.5;
    speedBoostLeft = Math.max(speedBoostLeft, 5.5);
    reviveUsed = true;
    foxVx = 0; foxVy = 0; foxZ = 0; foxVz = 0; foxRot = 0; foxSpin = 0; foxBounces = 0; hitstopTimer = 0;
    guards.forEach((g) => {
      g.y = Math.min(g.y, 330);
      g.state = 'suspicious';
      g.stateTimer = 3.0;
    });
    spawnShockwave(px, py, '#38BDF8', 110, 0.5);
  }
}

// Touch handling
wx.onTouchStart((e) => {
  ensureBgm();
  const touch = e.touches[0];
  if (!touch) return;
  const pt = toWorld(touch.clientX, touch.clientY);

  if (phase === 'splash') {
    if (splashProgress > 0.35) phase = 'title';
    return;
  }
  if (phase === 'title') {
    if (showAgeModal) {
      showAgeModal = false;
      return;
    }
    // Tap the CADPA 8+ badge to open official 适龄提示说明
    const playY = 674 + dockShiftY * 0.45;
    if (hitBtn(pt.x, pt.y, { x: WORLD_W / 2 + 174, y: playY + 86, w: 72, h: 82 })) {
      showAgeModal = true;
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.play)) {
      loadLevel();
      if (pendingOfflineCoins > 0) phase = 'offline';
      else phase = 'playing';
    }
    return;
  }
  if (phase === 'poster') {
    if (hitBtn(pt.x, pt.y, BTNS.posterSave)) {
      exportMainCanvasPoster();
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.posterShare)) {
      if (typeof wx !== 'undefined' && wx.shareAppMessage) {
        try { wx.shareAppMessage(getSharePayload()); } catch (e) {}
      } else {
        exportMainCanvasPoster();
      }
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.posterClose)) {
      phase = posterReturnPhase || 'playing';
      return;
    }
    return;
  }
  if (phase === 'offline') {
    if (hitBtn(pt.x, pt.y, BTNS.offClaim)) {
      save.coins += pendingOfflineCoins;
      addText(px, py - 46, `+${pendingOfflineCoins} 离线收益!`, '#FACC15', 1.3);
      pendingOfflineCoins = 0;
      persist();
      phase = 'playing';
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.offDouble)) {
      triggerRewardedAd('offline');
      return;
    }
    return;
  }
  if (phase === 'daily') {
    syncDailyState();
    const canLogin = save.lastLoginDate !== todayKey();
    if (canLogin && hitBtn(pt.x, pt.y, BTNS.dailyLoginClaim)) {
      const idx = save.loginDay % LOGIN_REWARDS.length;
      const amt = LOGIN_REWARDS[idx];
      save.coins += amt;
      save.lastLoginDate = todayKey();
      save.loginDay = (idx + 1) % LOGIN_REWARDS.length;
      persist();
      addText(WORLD_W / 2, 260, `签到 +${amt}!`, '#FACC15', 1.35);
      return;
    }
    if (canLogin && hitBtn(pt.x, pt.y, BTNS.dailyLoginDouble)) {
      triggerRewardedAd('dailyLogin');
      return;
    }
    for (let i = 0; i < DAILY_QUEST_DEFS.length; i++) {
      const q = DAILY_QUEST_DEFS[i];
      const qy = 442 + i * 66;
      const prog = save.dailyProg[q.id] || 0;
      const done = prog >= q.target && !save.dailyClaimed[q.id];
      if (!done) continue;
      if (hitBtn(pt.x, pt.y, { x: 296, y: qy + 10, w: 78, h: 36 })) {
        save.dailyClaimed[q.id] = true;
        save.coins += q.reward;
        persist();
        addText(WORLD_W / 2, 260, `任务 +${q.reward}!`, '#34D399', 1.3);
        return;
      }
      if (hitBtn(pt.x, pt.y, { x: 382, y: qy + 10, w: 84, h: 36 })) {
        dailyQuestTargetId = q.id;
        triggerRewardedAd('dailyQuest');
        return;
      }
    }
    if (hitBtn(pt.x, pt.y, BTNS.dailyClose)) {
      phase = 'playing';
      return;
    }
    return;
  }
  if (phase === 'levelup') {
    if (levelClearInfo && !levelClearInfo.doubled && hitBtn(pt.x, pt.y, BTNS.lvlDouble)) {
      triggerRewardedAd('levelBonus');
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.lvlPoster)) {
      sharePoster('levelup');
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.lvlNext)) {
      phase = 'playing';
      loadLevel();
      const nd = getLevelDef(save.level);
      spawnShockwave(WORLD_W / 2, WORLD_H / 2 - 40, '#FACC15', 160, 0.65);
      spawnBurst(WORLD_W / 2, WORLD_H / 2 - 40, '#FDE047', 26);
      addText(WORLD_W / 2, WORLD_H / 2 - 40, `第${save.level}关 · ${nd.name}`, '#10B981', 1.45);
      levelClearInfo = null;
      fireworks = [];
      confetti = [];
    }
    return;
  }
  if (phase === 'hoard') {
    if (hitBtn(pt.x, pt.y, BTNS.hoardShare)) {
      sharePoster('hoard');
      return;
    }
    if (hitBtn(pt.x, pt.y, BTNS.hoardClose)) {
      phase = 'playing';
      return;
    }
    // Tap any unlocked guard/level portrait to replay that level (already cleared = 0.5x coins!)
    for (let idx = 0; idx < LEVEL_ROSTER.length; idx++) {
      const def = LEVEL_ROSTER[idx];
      if ((save.maxLevel || 1) < def.level) continue;
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const card = { x: 68 + col * 82, y: 448 + row * 86, w: 74, h: 76 };
      if (hitBtn(pt.x, pt.y, card)) {
        save.level = def.level;
        save.levelEggs = 0;
        persist();
        phase = 'playing';
        loadLevel();
        const isRep = def.level < (save.maxLevel || 1);
        addText(WORLD_W / 2, WORLD_H / 2 - 40, isRep ? `重玩第${def.level}关 (奖励½)` : `第${def.level}关 · ${def.name}`, isRep ? '#F59E0B' : '#10B981', 1.35);
        return;
      }
    }
    return;
  }
  if (phase === 'settings') {
    if (hitBtn(pt.x, pt.y, BTNS.setFixed)) { save.joystickMode = 'fixed'; persist(); }
    else if (hitBtn(pt.x, pt.y, BTNS.setFloat)) { save.joystickMode = 'floating'; persist(); }
    else if (hitBtn(pt.x, pt.y, BTNS.setClose)) { phase = 'playing'; }
    return;
  }
  if (phase === 'caught') {
    if (!reviveUsed && hitBtn(pt.x, pt.y, BTNS.revive)) { triggerRewardedAd('revive'); return; }
    if (hitBtn(pt.x, pt.y, BTNS.retry)) {
      phase = 'playing';
      loadLevel();
    }
    return;
  }
  if (phase !== 'playing') return;

  if (hitBtn(pt.x, pt.y, BTNS.dailyBtn)) { syncDailyState(); phase = 'daily'; return; }
  if (hitBtn(pt.x, pt.y, BTNS.hoard) || hitBtn(pt.x, pt.y, BTNS.levelPill)) { phase = 'hoard'; return; }
  if (hitBtn(pt.x, pt.y, BTNS.langSet)) { phase = 'settings'; return; }
  if (hitBtn(pt.x, pt.y, BTNS.sound)) {
    save.soundOn = !save.soundOn;
    persist();
    if (save.soundOn) bgm.play(); else bgm.pause();
    return;
  }
  if (hitBtn(pt.x, pt.y, BTNS.adSpeed) && speedBoostLeft <= 0) { triggerRewardedAd('speed'); return; }
  if (hitBtn(pt.x, pt.y, BTNS.adCoin) && coinBoostLeft <= 0) { triggerRewardedAd('coins'); return; }
  if (hitBtn(pt.x, pt.y, BTNS.upgSpeed)) {
    const c = upgradeCost(50, save.speedLvl);
    if (save.coins >= c) {
      save.coins -= c; save.speedLvl++;
      syncDailyState(); save.dailyProg.upg1 = (save.dailyProg.upg1 || 0) + 1;
      persist();
      spawnBurst(px, py, '#38BDF8', 14);
      addText(px, py - 46, '移速 +18!', '#38BDF8', 1.2);
    }
    return;
  }
  if (hitBtn(pt.x, pt.y, BTNS.upgStealth)) {
    const c = upgradeCost(55, save.stealthLvl);
    if (save.coins >= c) {
      save.coins -= c; save.stealthLvl++;
      syncDailyState(); save.dailyProg.upg1 = (save.dailyProg.upg1 || 0) + 1;
      persist();
      spawnShockwave(px, py, '#60A5FA', 95, 0.5);
      spawnBurst(px, py, '#93C5FD', 16);
      const pct = Math.min(45, Math.round(save.stealthLvl * 7.5));
      addText(px, py - 48, `视野-${pct}% · 夺蛋更快!`, '#93C5FD', 1.15);
    }
    return;
  }
  if (hitBtn(pt.x, pt.y, BTNS.upgValue)) {
    const c = upgradeCost(70, save.valueLvl);
    if (save.coins >= c) {
      save.coins -= c; save.valueLvl++;
      syncDailyState(); save.dailyProg.upg1 = (save.dailyProg.upg1 || 0) + 1;
      persist();
      spawnBurst(px, py, '#FACC15', 14);
      addText(px, py - 46, `蛋价 +35%!`, '#FACC15', 1.2);
    }
    return;
  }

  joyActive = true;
  joyId = touch.identifier;
  const nearFixed = save.joystickMode === 'fixed' && dist(pt.x, pt.y, FIXED_JOY.x, FIXED_JOY.y) <= 95;
  joyUseFixedPad = nearFixed;
  if (nearFixed) {
    touchTargetPt = null;
    joyOrigin = { x: FIXED_JOY.x, y: FIXED_JOY.y };
    updateJoy(pt.x, pt.y, false);
  } else {
    // Anywhere else on screen: run straight toward the tapped finger first,
    // and switch cleanly to directional joystick steering the moment the player drags!
    joyOrigin = { x: pt.x, y: pt.y };
    touchTargetPt = { x: pt.x, y: pt.y };
    joyVec = { x: 0, y: 0 };
  }
});

wx.onTouchMove((e) => {
  if (!joyActive || phase !== 'playing') return;
  for (let i = 0; i < e.touches.length; i++) {
    const t = e.touches[i];
    if (t.identifier === joyId) {
      const pt = toWorld(t.clientX, t.clientY);
      if (joyUseFixedPad) {
        updateJoy(pt.x, pt.y, false);
      } else {
        const dragD = dist(pt.x, pt.y, joyOrigin.x, joyOrigin.y);
        if (dragD > 12) {
          touchTargetPt = null;
          updateJoy(pt.x, pt.y, true);
        } else if (touchTargetPt) {
          touchTargetPt.x = pt.x;
          touchTargetPt.y = pt.y;
        }
      }
      break;
    }
  }
});

wx.onTouchEnd(() => {
  joyActive = false;
  joyId = null;
  joyUseFixedPad = false;
  touchTargetPt = null;
  joyVec = { x: 0, y: 0 };
});

function updateJoy(tx, ty, follow) {
  const dx = tx - joyOrigin.x;
  const dy = ty - joyOrigin.y;
  const maxR = save.joystickMode === 'fixed' ? 36 : 28;
  const d = Math.hypot(dx, dy);
  if (d < 2) {
    joyVec = { x: 0, y: 0 };
  } else {
    const nx = dx / d;
    const ny = dy / d;
    const len = Math.pow(Math.min(1, d / maxR), 0.72);
    joyVec = { x: nx * len, y: ny * len };
    if (follow && d > maxR) {
      joyOrigin.x = tx - nx * maxR;
      joyOrigin.y = ty - ny * maxR;
    }
  }
}

// Game Loop
let lastTime = Date.now();
function loop() {
  const now = Date.now();
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  time += dt;

  update(dt);
  render();
  requestAnimationFrame(loop);
}

function update(dt) {
  shake = Math.max(0, shake - dt * 28);
  deliveredFlash = Math.max(0, deliveredFlash - dt * 1.8);
  alertFlash = Math.max(0, alertFlash - dt * 2.2);
  if (speedBoostLeft > 0) speedBoostLeft = Math.max(0, speedBoostLeft - dt);
  if (coinBoostLeft > 0) coinBoostLeft = Math.max(0, coinBoostLeft - dt);
  if (invulnLeft > 0) invulnLeft = Math.max(0, invulnLeft - dt);

  petals.forEach((pt) => {
    pt.x += (pt.vx + Math.sin(time * 1.6 + pt.rot) * 8) * dt;
    pt.y += pt.vy * dt;
    pt.rot += dt * 1.5;
    if (pt.y > WORLD_H + 12 || pt.x < -16) { pt.x = Math.random() * (WORLD_W + 60); pt.y = -12; }
  });

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.life -= dt;
    sw.r = 10 + (sw.maxR - 10) * Math.pow(clamp(1 - sw.life / sw.maxLife, 0, 1), 0.65);
    if (sw.life <= 0) shockwaves.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = footsteps.length - 1; i >= 0; i--) {
    footsteps[i].life -= dt;
    if (footsteps[i].life <= 0) footsteps.splice(i, 1);
  }
  for (let i = texts.length - 1; i >= 0; i--) {
    texts[i].life -= dt; texts[i].y += texts[i].vy * dt;
    if (texts[i].life <= 0) texts.splice(i, 1);
  }

  if (phase === 'splash') {
    splashProgress = Math.min(1, splashProgress + dt / 2.1);
    if (splashProgress >= 1) phase = 'title';
    return;
  }
  if (phase === 'brawl') {
    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      shake = Math.max(shake, 14);
      return;
    }
    brawlTimer -= dt;
    // Parabolic ragdoll knockback flight + wall boing + ground bounces
    px += foxVx * dt;
    py += foxVy * dt;
    foxVz -= 1080 * dt;
    foxZ += foxVz * dt;
    foxRot += foxSpin * dt;

    // Wall rebounds (BOING!)
    if (px < 72) {
      px = 72; foxVx = Math.abs(foxVx) * 0.72; foxSpin = -foxSpin * 0.85;
      shake = Math.max(shake, 10);
      spawnBurst(px, py - foxZ * 0.6, '#FEF08A', 10);
      addText(px + 28, py - foxZ * 0.6 - 24, '咣!', '#FDE047', 1.3);
    } else if (px > WORLD_W - 72) {
      px = WORLD_W - 72; foxVx = -Math.abs(foxVx) * 0.72; foxSpin = -foxSpin * 0.85;
      shake = Math.max(shake, 10);
      spawnBurst(px, py - foxZ * 0.6, '#FEF08A', 10);
      addText(px - 28, py - foxZ * 0.6 - 24, '咣!', '#FDE047', 1.3);
    }
    if (py < 185) {
      py = 185; foxVy = Math.abs(foxVy) * 0.7; shake = Math.max(shake, 8);
    } else if (py > WORLD_H - 135) {
      py = WORLD_H - 135; foxVy = -Math.abs(foxVy) * 0.7; shake = Math.max(shake, 8);
    }

    // Comic flight dust trail while airborne
    if (foxZ > 10 && Math.random() < 0.65) {
      particles.push({ x: px, y: py - foxZ * 0.65, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.36, maxLife: 0.36, size: 7 + Math.random() * 6, color: 'rgba(255,251,235,0.82)' });
    }

    // Ground bounce
    if (foxZ <= 0) {
      foxZ = 0;
      if (foxBounces < 2 && Math.abs(foxVz) > 120) {
        foxBounces += 1;
        foxVz = Math.abs(foxVz) * 0.48;
        foxVx *= 0.62;
        foxVy *= 0.62;
        foxSpin *= 0.52;
        shake = Math.max(shake, 9);
        spawnShockwave(px, py + 8, '#FDE68A', 70, 0.35);
        spawnBurst(px, py + 8, '#FFFBEB', 10);
      } else {
        foxVz = 0;
        foxVx *= 0.85;
        foxVy *= 0.85;
        foxSpin *= 0.8;
      }
    }

    if (brawlTimer <= 0) {
      phase = 'playing';
      foxVx = 0; foxVy = 0; foxZ = 0; foxVz = 0; foxRot = 0; foxSpin = 0; foxBounces = 0;
      invulnLeft = 1.6;
      foxInWater = false;
      px = WORLD_W / 2;
      py = SAFE_ZONE_Y + 48;
      guards.forEach((g) => {
        g.state = 'patrol';
        g.y = Math.min(g.y, 440);
      });
      playVoice('return', 0);
      spawnShockwave(px, py, '#38BDF8', 95, 0.45);
      addText(px, py - 46, '再来！', '#38BDF8', 1.3);
    }
    return;
  }
  if (phase === 'levelup') {
    fwCooldown -= dt;
    if (fwCooldown <= 0) {
      fwCooldown = 0.58 + Math.random() * 0.25;
      const fx = 65 + Math.random() * (WORLD_W - 130);
      const fy = 78 + Math.random() * 185;
      const palette = ['#FEF08A', '#FACC15', '#FB7185', '#34D399', '#38BDF8', '#C084FC'];
      const col = palette[Math.floor(Math.random() * palette.length)];
      const count = 20;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const spd = 65 + Math.random() * 115;
        fireworks.push({ x: fx, y: fy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.95 + Math.random() * 0.35, maxLife: 1.3, size: 2.6 + Math.random() * 2.4, color: col });
      }
      // Subtle ring burst
      fireworks.push({ x: fx, y: fy, vx: 0, vy: 0, life: 0.45, maxLife: 0.45, size: 22, color: col, ring: true });
    }
    if (confetti.length < 48) {
      const palette = ['#FACC15', '#FB7185', '#34D399', '#38BDF8', '#FDE047', '#E879F9', '#FB923C'];
      for (let i = 0; i < 3; i++) {
        confetti.push({
          x: Math.random() * WORLD_W, y: -14 - Math.random() * 40,
          vx: (Math.random() - 0.5) * 55, vy: 95 + Math.random() * 90,
          w: 6 + Math.random() * 5, h: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 9,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.life -= dt;
      if (f.ring) { f.size += dt * 110; }
      else { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 120 * dt; f.vx *= 0.97; }
      if (f.life <= 0) fireworks.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += (c.vx + Math.sin(time * 4 + c.rot) * 18) * dt;
      c.y += c.vy * dt;
      c.rot += c.spin * dt;
      if (c.y > WORLD_H + 20) confetti.splice(i, 1);
    }
    return;
  }
  if (phase !== 'playing') return;

  // Move player (supports both joystick drag AND tap-to-run-toward-finger!)
  const ldef = getLevelDef(save.level);
  const pSpeed = (215 + save.speedLvl * 18) * (carrying ? Math.min(1, carrying.weight + save.speedLvl * 0.015) : 1) * (speedBoostLeft > 0 ? 1.55 : 1);
  let moveX = joyVec.x;
  let moveY = joyVec.y;
  if (joyActive && touchTargetPt && Math.hypot(moveX, moveY) <= 0.02) {
    const tx = touchTargetPt.x - px;
    const ty = touchTargetPt.y - py;
    const td = Math.hypot(tx, ty);
    if (td > 8) {
      moveX = tx / td;
      moveY = ty / td;
    }
  }
  const mag = Math.hypot(moveX, moveY);
  if (mag > 0.02) {
    const dx = moveX * pSpeed * dt;
    const dy = moveY * pSpeed * dt;
    py = clamp(py + dy, 175, WORLD_H - 135);
    const wb = getWalkBounds(save.level, py, true);
    px = clamp(px + dx, wb.minX, wb.maxX);
    const nowWater = isInWater(save.level, px, py);
    if (nowWater !== foxInWater) {
      foxInWater = nowWater;
      if (nowWater && !save.seenWaterTip) {
        save.seenWaterTip = true;
        persist();
      }
      spawnShockwave(px, py + 4, '#38BDF8', 68, 0.45);
      spawnBurst(px, py + 4, '#E0F2FE', 14);
      addText(px, py - 38, nowWater ? '扑通！潜水隐藏' : '哗啦！上岸', '#7DD3FC', 1.1);
    }
    if (Math.abs(moveX) > 0.02) pFacing = moveX > 0 ? 1 : -1;
    walkAnim += dt * 14;
    stepDist += Math.hypot(dx, dy);
    if (stepDist >= 26) {
      stepDist = 0; stepSide *= -1;
      footsteps.push({ x: px + stepSide * 5, y: py + 12, life: 1.4, maxLife: 1.4 });
    }
  }

  // Eggs
  const grabFactor = 1 + save.stealthLvl * 0.25;
  const valMult = (1 + save.valueLvl * 0.35) * ldef.coinMult * (coinBoostLeft > 0 ? 2 : 1);
  eggs.forEach((egg) => {
    if (egg.respawnTimer > 0) { egg.respawnTimer = Math.max(0, egg.respawnTimer - dt); return; }
    if (carrying === egg) { egg.x = px + pFacing * 27; egg.y = py + 12; return; }
    if (!carrying && dist(px, py, egg.x, egg.y) < 48) {
      egg.grabProgress = Math.min(1, egg.grabProgress + (dt * grabFactor) / EGG_META[egg.tier].grabTime);
      if (egg.grabProgress >= 1) {
        carrying = egg;
        egg.grabProgress = 0;
        spawnShockwave(egg.x, egg.y, EGG_META[egg.tier].color1, 95, 0.45);
        spawnBurst(egg.x, egg.y, EGG_META[egg.tier].color1, 18);
        addText(px, py - 58, '得手啦！快跑！', '#FEF08A', 1.2);
        // Sweet-spot stealth alert: golden = quiet, jade = wakes main guard, dragon/phoenix = big alarm!
        const noiseBase = egg.tier === 'golden' ? 170 : egg.tier === 'jade' ? 285 : 340;
        const vFac = Math.max(0.55, 1 - save.stealthLvl * 0.075);
        const alertRadius = noiseBase * vFac;
        let alertedAny = false;
        guards.forEach((g) => {
          const isMainTrigger = egg.tier !== 'golden' && g.id === 0;
          if (isMainTrigger || dist(g.x, g.y, px, py) <= alertRadius) {
            g.state = 'chase';
            g.stateTimer = 3.6;
            alertedAny = true;
            addText(g.x, g.y - 42, '!', '#DC2626', 1.45);
          } else if (g.state === 'sleep' && dist(g.x, g.y, px, py) <= alertRadius * 1.25) {
            g.state = 'suspicious';
            g.stateTimer = 1.6;
            addText(g.x, g.y - 42, '?', '#F59E0B', 1.3);
          }
        });
        if (alertedAny) alertFlash = 0.55;
      }
    } else {
      egg.grabProgress = Math.max(0, egg.grabProgress - dt * 2.2);
    }
  });

  // Deliver egg (instant trigger the moment the fox's feet enter the green 安全区!)
  if (carrying && isInSafeZone(px, py)) {
    const tier = carrying.tier;
    const isReplay = save.level < (save.maxLevel || 1);
    const gained = Math.max(1, Math.round(carrying.value * valMult * (isReplay ? 0.5 : 1)));
    save.coins += gained;
    levelEggProg[tier] = (levelEggProg[tier] || 0) + 1;
    save.levelEggs = Object.values(levelEggProg).reduce((a, b) => a + b, 0);
    save.totalEggs = (save.totalEggs || 0) + 1;
    syncDailyState();
    save.dailyProg.steal5 = (save.dailyProg.steal5 || 0) + 1;
    if (tier !== 'golden') save.dailyProg.heavy2 = (save.dailyProg.heavy2 || 0) + 1;
    if (!save.eggCounts) save.eggCounts = { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
    const wasNewEgg = !save.eggCounts[tier];
    save.eggCounts[tier] = (save.eggCounts[tier] || 0) + 1;
    if (wasNewEgg) {
      spawnShockwave(px, py - 24, '#FEF08A', 175, 0.85);
      spawnShockwave(px, py - 24, '#F59E0B', 130, 0.65);
      spawnBurst(px, py - 24, '#FDE047', 32);
      addText(WORLD_W / 2, py - 76, `✨ 图鉴解锁：${EGG_META[tier].label}（${EGG_META[tier].desc}）！`, '#FEF08A', 1.25);
    }
    carrying.respawnTimer = 3.8;
    carrying.x = carrying.homeX;
    carrying.y = carrying.homeY;
    carrying = null;
    deliveredFlash = 1;
    spawnShockwave(px, py, '#FACC15', 130, 0.55);
    spawnBurst(px, py, '#FBBF24', 24);
    addText(px, py - 42, isReplay ? `+${gained} (½)` : `+${gained} 🪙`, '#FACC15', 1.4);
    if (isLevelGoalMet(save.level, levelEggProg)) {
      const clearedLevel = save.level;
      const prevTheme = getThemeIndex(clearedLevel);
      const nextLevel = Math.min(10, clearedLevel + 1);
      const nextTheme = getThemeIndex(nextLevel);
      const wasReplay = clearedLevel < (save.maxLevel || 1);
      const bonus = Math.max(1, Math.round((40 + clearedLevel * 20) * (wasReplay ? 0.5 : 1)));
      save.coins += bonus;
      save.levelEggs = 0;
      levelEggProg = { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
      save.level = nextLevel;
      save.maxLevel = Math.max(save.maxLevel || 1, nextLevel);
      persist();
      joyActive = false; joyVec = { x: 0, y: 0 };
      levelClearInfo = {
        clearedLevel,
        nextLevel,
        bonus,
        wasReplay,
        doubled: false,
        unlockedMap: nextLevel > clearedLevel && nextLevel >= save.maxLevel ? getScene(nextLevel).name : null,
      };
      phase = 'levelup';
      spawnShockwave(WORLD_W / 2, 340, '#FACC15', 165, 0.7);
      spawnBurst(WORLD_W / 2, 340, '#FDE047', 28);
      spawnBurst(WORLD_W / 2 - 90, 260, '#FB7185', 18);
      spawnBurst(WORLD_W / 2 + 90, 260, '#34D399', 18);
    } else {
      persist();
      guards.forEach((g) => { g.state = 'patrol'; });
    }
  }

  // Guards AI (with gentle adaptive scaling on Lv.2+)
  const inSafe = isInSafeZone(px, py);
  const gScale = save.level <= 1 ? 1 : 1 + Math.min(0.35, save.speedLvl * 0.035);
  const vFactor = Math.max(0.55, 1 - save.stealthLvl * 0.075);

  for (let i = 0; i < guards.length; i++) {
    const g = guards[i];
    const d = dist(g.x, g.y, px, py);
    const angP = Math.atan2(py - g.y, px - g.x);
    let diff = angP - g.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const waterStealth = foxInWater ? 0.88 : 1.0;
    const sees = !inSafe && d < g.visionRange * vFactor * waterStealth * (carrying ? 1.18 : 1) && Math.abs(diff) < g.visionAngle * 0.5;

    if (sees) {
      if (g.state !== 'chase') {
        g.state = 'chase';
        addText(g.x, g.y - 40, foxInWater ? '发现潜水狐! !' : '!', '#DC2626', foxInWater ? 1.25 : 1.45);
        if (foxInWater) {
          spawnShockwave(g.x, g.y, '#38BDF8', 70, 0.4);
        }
      }
      g.stateTimer = 2.8;
    } else if (g.state === 'sleep' && !inSafe && d < 68 * vFactor * waterStealth) {
      g.state = 'suspicious'; g.stateTimer = 1.2; g.angle = angP;
    }

    if (g.state === 'sleep') {
      g.stateTimer -= dt;
      if (g.stateTimer <= 0) g.state = 'patrol';
    } else if (g.state === 'suspicious') {
      g.stateTimer -= dt;
      if (g.stateTimer <= 0) g.state = 'patrol';
    } else if (g.state === 'scan') {
      // Unpredictable look-around sweep across the courtyard!
      g.stateTimer -= dt;
      g.angle = g.scanBaseAngle + Math.sin(time * 3.4 + g.id * 1.7) * 1.15;
      if (g.stateTimer <= 0) g.state = 'patrol';
    } else if (g.state === 'chase') {
      if (inSafe) g.state = 'patrol';
      else {
        g.angle = angP;
        g.x += Math.cos(angP) * g.chaseSpeed * gScale * dt;
        g.y += Math.sin(angP) * g.chaseSpeed * gScale * dt;
      }
    } else {
      const wp = g.waypoints[g.wpIndex];
      if (dist(g.x, g.y, wp.x, wp.y) < 10) {
        if (Math.random() < 0.45) {
          // Randomly pause & scan left/right so guard paths feel alive!
          g.state = 'scan';
          g.stateTimer = 1.1 + Math.random() * 0.7;
          g.scanBaseAngle = g.angle;
        }
        g.wpIndex = Math.random() < 0.25
          ? Math.floor(Math.random() * g.waypoints.length)
          : (g.wpIndex + 1) % g.waypoints.length;
      } else {
        const a = Math.atan2(wp.y - g.y, wp.x - g.x);
        g.angle = a;
        g.x += Math.cos(a) * g.speed * gScale * 1.12 * dt;
        g.y += Math.sin(a) * g.speed * gScale * 1.12 * dt;
      }
    }

    g.y = clamp(g.y, 190, SAFE_ZONE_Y - g.radius - 10);
    // Allow chasing guards to LEAP right into the water after a spotted fox!
    const gb = getWalkBounds(save.level, g.y, g.state === 'chase' && foxInWater);
    g.x = clamp(g.x, gb.minX, gb.maxX);

    if (!inSafe && invulnLeft <= 0 && g.state !== 'sleep' && dist(g.x, g.y, px, py) < g.radius + 13) {
      phase = 'brawl';
      brawlTimer = 2.95;
      hitstopTimer = 0.09;
      brawlX = (px + g.x) * 0.5;
      brawlY = (py + g.y) * 0.5;
      brawlGuardId = g.id;
      if (carrying) {
        carrying.x = carrying.homeX;
        carrying.y = carrying.homeY;
        carrying.grabProgress = 0;
        carrying = null;
      }
      const launchAng = Math.atan2(py - g.y, px - g.x);
      // Fair & tense death penalty: drop a small coin stack + lose 1 heart (3 hearts = reset level eggs)
      const coinLoss = save.coins > 0 ? Math.min(45, Math.max(5, Math.round(save.coins * 0.12))) : 0;
      if (coinLoss > 0) {
        save.coins = Math.max(0, save.coins - coinLoss);
        addText(brawlX, brawlY - 56, `-${coinLoss} 金币`, '#EF4444', 1.35);
      }
      levelHearts = Math.max(0, levelHearts - 1);
      if (levelHearts <= 0) {
        save.levelEggs = 0;
        levelEggProg = { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
        levelHearts = 3;
        foxInWater = false;
        addText(WORLD_W / 2, brawlY - 88, '体力耗尽！本关重置 0/5', '#F87171', 1.28);
      }
      persist();
      foxVx = Math.cos(launchAng) * 470;
      foxVy = Math.sin(launchAng) * 320 + 40;
      foxZ = 8;
      foxVz = 430;
      foxRot = 0;
      foxSpin = (foxVx >= 0 ? 1 : -1) * 14.5;
      foxBounces = 0;
      const caughtVoice = catchVoiceToggle % 2 === 0 ? 'help' : 'ouch';
      catchVoiceToggle += 1;
      brawlLine = playVoice(caughtVoice, 0);
      playHitSfx();
      shake = 18;
      alertFlash = 0.9;
      spawnShockwave(brawlX, brawlY, '#FEF08A', 135, 0.5);
      spawnShockwave(brawlX, brawlY, '#EF4444', 95, 0.4);
      spawnBurst(brawlX, brawlY, '#FDE047', 26);
      addText(brawlX, brawlY - 26, '砰！飞走啦！', '#FEF08A', 1.65);
      break;
    }
  }
}

function render() {
  // Base fallback fill
  ctx.fillStyle = '#3B281E';
  ctx.fillRect(0, 0, vw, vh);

  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;

  const scene = getScene(save.level);
  const themeIdx = scene.base;
  const lvImg = levelBgImgs[scene.level - 1];
  const activeBg = (lvImg && lvImg.width > 0) ? lvImg : ((bgImgs[themeIdx] && bgImgs[themeIdx].width > 0) ? bgImgs[themeIdx] : bgImg);

  // Full-bleed stretched unique courtyard illustration for every single level (no fake filters!)
  if (activeBg.width > 0) {
    ctx.drawImage(activeBg, 0, 0, vw, vh);
  }

  ctx.save();
  ctx.translate(offsetX + sx * scale, offsetY + sy * scale);
  ctx.scale(scale, scale);

  // Safe zone (subtle fill + crisp readable label matching exact hitbox!)
  ctx.fillStyle = deliveredFlash > 0 ? 'rgba(254,240,138,0.28)' : 'rgba(52,211,153,0.12)';
  rr(ctx, SAFE_BOX.x, SAFE_BOX.y, SAFE_BOX.w, SAFE_BOX.h, 14);
  ctx.fill();
  ctx.strokeStyle = deliveredFlash > 0 ? '#FEF08A' : 'rgba(52,211,153,0.92)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([12, 8]);
  rr(ctx, SAFE_BOX.x, SAFE_BOX.y, SAFE_BOX.w, SAFE_BOX.h, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(20,83,45,0.75)';
  ctx.strokeText('安全区', WORLD_W / 2, SAFE_BOX.y + 34);
  ctx.fillStyle = '#ECFDF5';
  ctx.fillText('安全区', WORLD_W / 2, SAFE_BOX.y + 34);

  // Footsteps
  footsteps.forEach((f) => {
    ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1) * 0.7;
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, 4.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Chest
  if (chestImg.width > 0) {
    const chH = (chestImg.height / chestImg.width) * 108;
    ctx.drawImage(chestImg, WORLD_W / 2 - 46, 178, 108, chH);
  }

  // Vision cones
  const vFactor = Math.max(0.55, 1 - save.stealthLvl * 0.075);
  guards.forEach((g) => {
    if (g.state === 'sleep') return;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.arc(g.x, g.y, g.visionRange * vFactor, g.angle - g.visionAngle * 0.5, g.angle + g.visionAngle * 0.5);
    ctx.closePath();
    ctx.fillStyle = g.state === 'chase' ? 'rgba(239,68,68,0.28)' : 'rgba(253,224,71,0.22)';
    ctx.fill();
  });

  // Eggs
  eggs.forEach((egg) => {
    if (egg.respawnTimer > 0 || carrying === egg) return;
    const m = EGG_META[egg.tier];
    const bob = Math.sin(time * 4 + egg.bobOffset) * 3.5;
    ctx.fillStyle = m.glow;
    ctx.beginPath(); ctx.arc(egg.x, egg.y + bob, egg.tier === 'phoenix' ? 31 : 26, 0, Math.PI * 2); ctx.fill();
    drawFancyEgg(ctx, egg.tier, egg.x, egg.y + bob, 15.5, 19.5, time, false);
    // Weight & value badge under egg
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(43,27,20,0.9)';
    ctx.strokeText(m.tag, egg.x, egg.y + bob + 32);
    ctx.fillStyle = egg.tier === 'golden' ? '#FEF08A' : egg.tier === 'jade' ? '#6EE7B7' : egg.tier === 'dragon' ? '#FCA5A5' : '#E9D5FF';
    ctx.fillText(m.tag, egg.x, egg.y + bob + 32);
    if (egg.grabProgress > 0) {
      ctx.strokeStyle = '#10B981'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(egg.x, egg.y, 32, -Math.PI / 2, -Math.PI / 2 + egg.grabProgress * Math.PI * 2); ctx.stroke();
    }
  });

  // Guards (scary rage mode when chasing!)
  const anyChasing = guards.some((g) => g.state === 'chase');
  guards.forEach((g) => {
    const img = guardImgs[g.sprite] || guardImgs.pug;
    const dir = Math.cos(g.angle) >= 0 ? 1 : -1;
    const facing = SPRITE_FACES_LEFT[g.sprite] ? -dir : dir;
    const isB = phase === 'brawl' && g.id === brawlGuardId;
    const isAngry = g.state === 'chase' || isB;

    if (isAngry) {
      // Menacing crimson rage aura pulsing around the chasing guard
      const pulse = 1 + 0.14 * Math.sin(time * 16);
      const auraR = g.sizePx * 0.56 * pulse;
      const rg = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, auraR);
      rg.addColorStop(0, 'rgba(220,38,38,0.48)');
      rg.addColorStop(1, 'rgba(220,38,38,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(g.x, g.y, auraR, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(g.x + (isB ? Math.cos(time * 44) * 10 : 0), g.y - (isB ? Math.sin(time * 46) * 9 : (isAngry ? Math.abs(Math.sin(time * 18)) * 5 : 0)));
    if (isAngry) {
      const rageScale = 1.13 + 0.04 * Math.sin(time * 18);
      ctx.rotate(dir * 0.1);
      ctx.scale(rageScale, rageScale);
    }
    if (g.sprite !== 'panda') ctx.scale(facing, 1);
    if (img && img.width > 0) {
      const tw = (img.width / img.height) * g.sizePx;
      ctx.drawImage(img, -tw / 2, -g.sizePx / 2 - 4, tw, g.sizePx);
    }
    // Glowing fiery red eyes + furious V-brows overlay when angry/chasing
    if (isAngry) {
      const eyeY = -g.sizePx * 0.19;
      const eyeSep = g.sizePx * 0.11;
      const eyeXOff = g.sprite === 'panda' ? 0 : g.sizePx * 0.07;
      ctx.fillStyle = '#EF4444';
      ctx.beginPath(); ctx.arc(eyeXOff - eyeSep, eyeY, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(eyeXOff + eyeSep, eyeY, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(eyeXOff - eyeSep, eyeY, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(eyeXOff + eyeSep, eyeY, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(eyeXOff - eyeSep - 5, eyeY - 6); ctx.lineTo(eyeXOff - eyeSep + 4, eyeY - 2);
      ctx.moveTo(eyeXOff + eyeSep + 5, eyeY - 6); ctx.lineTo(eyeXOff + eyeSep - 4, eyeY - 2);
      ctx.stroke();
    }
    ctx.restore();
    if (isAngry) {
      const pop = 1 + 0.18 * Math.sin(time * 20);
      ctx.save();
      ctx.translate(g.x + dir * (g.sizePx * 0.34), g.y - g.sizePx * 0.56);
      ctx.scale(pop, pop);
      ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💢', 0, 0);
      ctx.restore();
    } else if (g.state === 'sleep') {
      ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#DBEAFE'; ctx.fillText('Zzz', g.x + 14, g.y - 34);
    }
  });

  // Fox Hero (with flying ragdoll shadow, spin, dizzy stars, OR submerged pond-dive eyes!)
  const isFlying = phase === 'brawl' || phase === 'caught';
  const airOffset = isFlying ? foxZ * 0.65 : 0;

  if (foxInWater && !isFlying) {
    // Hilarious submerged stealth animation: expanding teal ripples + ONLY peeking eyes & ear tips!
    const bob = Math.sin(time * 5.2) * 2;
    for (let i = 0; i < 2; i++) {
      const rPhase = (time * 1.1 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(186,230,253,${(1 - rPhase) * 0.78})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 16 + rPhase * 22, 7 + rPhase * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(14,116,144,0.48)';
    ctx.beginPath(); ctx.ellipse(px, py + 8, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    // Ear tips peeking above water
    ctx.fillStyle = '#EA580C'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(px - 15, py + bob); ctx.lineTo(px - 19, py - 14 + bob); ctx.lineTo(px - 6, py - 3 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 15, py + bob); ctx.lineTo(px + 19, py - 14 + bob); ctx.lineTo(px + 6, py - 3 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wide sneaky peeking eyes!
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#3B1F0F'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(px - 7, py + 1 + bob, 5.5, 6.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(px + 7, py + 1 + bob, 5.5, 6.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const lookX = Math.sin(time * 2.2) * 1.8;
    ctx.fillStyle = '#1C1917';
    ctx.beginPath(); ctx.arc(px - 7 + lookX, py + 1 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 7 + lookX, py + 1 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#BAE6FD';
    ctx.fillText('潜水中', px, py - 19 + bob);
  } else {
    // Ground shadow shrinks slightly when launched high
    ctx.fillStyle = 'rgba(43,27,20,0.28)';
    ctx.beginPath();
    ctx.ellipse(px, py + 24, clamp(26 - airOffset * 0.08, 10, 26), clamp(9 - airOffset * 0.03, 4, 9), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (invulnLeft > 0 || speedBoostLeft > 0) {
      ctx.strokeStyle = invulnLeft > 0 ? '#38BDF8' : '#FACC15';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(px, py - airOffset, 30, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.translate(px, py - airOffset - (isFlying ? 0 : Math.abs(Math.sin(walkAnim)) * 4));
    if (isFlying) {
      ctx.rotate(foxRot);
      const stretch = 1 + clamp(Math.abs(foxVz) / 1400, 0, 0.22);
      ctx.scale(pFacing * stretch, 1 / Math.sqrt(stretch));
    } else {
      ctx.scale(pFacing, 1);
    }
    // Fox visual evolution tier (grows from BOTH level progression & stat upgrades!)
    const evoTier = Math.max(save.level || 1, 1 + Math.floor(((save.speedLvl || 0) + (save.stealthLvl || 0) + (save.valueLvl || 0)) / 2));
    const isScared = (isFlying || anyChasing) && foxScaredImg.width > 0;
    const activeFox = isScared ? foxScaredImg : foxImg;
    const fH = isScared ? (90 + Math.sin(time * 24) * 5) : 74;

    // Back-layer evolution cosmetics (aura, cape, scarf, orbiting orbs)
    drawFoxEvolutionBack(ctx, evoTier, time, isScared, !isFlying && Math.hypot(joyVec.x, joyVec.y) > 0.08);

    if (activeFox.width > 0) {
      const fw = (activeFox.width / activeFox.height) * fH;
      ctx.drawImage(activeFox, -fw / 2, isScared ? -fH * 0.58 : -41, fw, fH);
    }

    // Front-layer evolution cosmetics (crown, gem, orbiting golden orbs)
    drawFoxEvolutionFront(ctx, evoTier, time, isScared);
    ctx.restore();
  }

  // Heavy egg sweat indicator when carrying jade/dragon
  if (carrying && !isFlying && carrying.tier !== 'golden') {
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#3B1F0F';
    const heavyTxt = carrying.tier === 'dragon' ? '💦 极重!' : '💦 重!';
    ctx.strokeText(heavyTxt, px, py - 50);
    ctx.fillStyle = carrying.tier === 'dragon' ? '#FCA5A5' : '#6EE7B7';
    ctx.fillText(heavyTxt, px, py - 50);
  }

  // Dizzy spinning stars above the fox after getting whacked
  if (isFlying) {
    for (let i = 0; i < 3; i++) {
      const a = time * 6.5 + (i * Math.PI * 2) / 3;
      const sx = px + Math.cos(a) * 26;
      const sy = py - airOffset - 42 + Math.sin(a) * 9;
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FACC15';
      ctx.fillText('★', sx, sy);
    }
  }

  if (carrying && !isFlying) {
    drawFancyEgg(ctx, carrying.tier, carrying.x, carrying.y, 11, 14, time, false);
  }

  // Speech bubble following the flying fox!
  if (phase === 'brawl') {
    const bx = clamp(px, 105, WORLD_W - 105);
    const by = Math.max(78, py - airOffset - 72);
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#7C2D12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(bx, by, 96, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#DC2626';
    ctx.fillText(brawlLine, bx, by + 5);
  }

  // Shockwaves, particles, petals, text
  shockwaves.forEach((sw) => {
    ctx.strokeStyle = sw.color; ctx.lineWidth = 5 * (sw.life / sw.maxLife);
    ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
  });
  particles.forEach((p) => {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
  const weather = scene.weather;
  petals.forEach((pt) => {
    if (weather === 'firefly' || weather === 'firefly_bright') {
      const bright = weather === 'firefly_bright';
      ctx.globalAlpha = (bright ? 0.6 : 0.4) + 0.45 * Math.sin(time * 4.5 + pt.rot);
      ctx.fillStyle = bright ? '#A7F3D0' : '#BEF264';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * (bright ? 0.95 : 0.72), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(186,230,253,0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - 6, pt.y + 18); ctx.stroke();
    } else if (weather === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * 0.72, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'ember') {
      ctx.fillStyle = 'rgba(251,146,60,0.85)';
      const ey = WORLD_H - pt.y;
      ctx.beginPath(); ctx.arc(pt.x, ey, pt.size * 0.68, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'sparkle') {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 6 + pt.rot);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * 0.85, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (weather === 'pollen') {
      ctx.fillStyle = 'rgba(254,243,199,0.72)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * 0.65, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'maple') {
      ctx.fillStyle = 'rgba(239,68,68,0.8)';
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.size * 1.15, pt.size * 0.62, pt.rot, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'ginkgo') {
      ctx.fillStyle = 'rgba(250,204,21,0.84)';
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.size * 1.15, pt.size * 0.65, pt.rot, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(251,207,232,0.78)';
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.55, pt.rot, 0, Math.PI * 2); ctx.fill();
    }
  });
  texts.forEach((t) => {
    ctx.globalAlpha = clamp(t.life / t.maxLife, 0, 1);
    ctx.font = `bold ${Math.round(20 * t.scale)}px sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = '#3B1F0F'; ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
  });
  ctx.globalAlpha = 1;

  // Top HUD (with custom crisp vector game icons!)
  const ldef = getLevelDef(save.level);
  ctx.fillStyle = 'rgba(75,43,24,0.92)'; ctx.strokeStyle = '#E7B56B'; ctx.lineWidth = 2;
  rr(ctx, 14, 20, 114, 34, 17); ctx.fill(); ctx.stroke();
  rr(ctx, 136, 20, 256, 34, 17); ctx.fill(); ctx.stroke();
  rr(ctx, BTNS.hoard.x, BTNS.hoard.y, BTNS.hoard.w, BTNS.hoard.h, 17); ctx.fill(); ctx.stroke();
  rr(ctx, BTNS.langSet.x, BTNS.langSet.y, BTNS.langSet.w, BTNS.langSet.h, 17); ctx.fill(); ctx.stroke();
  rr(ctx, BTNS.sound.x, BTNS.sound.y, BTNS.sound.w, BTNS.sound.h, 17); ctx.fill(); ctx.stroke();

  drawGameIcon('coin', 34, 37, 9.5);
  ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#FFF7DC'; ctx.textAlign = 'center';
  ctx.fillText(`${save.coins}`, 79, 42);

  const isReplayHud = save.level < (save.maxLevel || 1);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`第${save.level}关 · ${ldef.name}${isReplayHud ? '(½)' : ''} ▾`, 264, 42);

  drawGameIcon('egg', BTNS.hoard.x + 19, BTNS.hoard.y + 17, 9.5);
  drawGameIcon('gear', BTNS.langSet.x + 19, BTNS.langSet.y + 17, 9.5);
  drawGameIcon(save.soundOn ? 'sound' : 'mute', BTNS.sound.x + 19, BTNS.sound.y + 17, 9.5);

  // Compact Daily Retention button + 3 Hearts indicator
  if (phase === 'playing') {
    ctx.fillStyle = 'rgba(75,43,24,0.92)'; ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    rr(ctx, BTNS.dailyBtn.x, BTNS.dailyBtn.y, BTNS.dailyBtn.w, BTNS.dailyBtn.h, 15); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#FEF08A'; ctx.textAlign = 'center';
    ctx.fillText('每日福利', BTNS.dailyBtn.x + BTNS.dailyBtn.w / 2, BTNS.dailyBtn.y + 20);
    if (hasDailyBadge()) {
      const rp = 5 + Math.sin(time * 8) * 1.2;
      ctx.fillStyle = '#EF4444'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(BTNS.dailyBtn.x + BTNS.dailyBtn.w - 4, BTNS.dailyBtn.y + 4, rp, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Hearts + crisp per-tier egg goal pill right below the level pill!
    const hStr = '♥'.repeat(levelHearts) + '♡'.repeat(Math.max(0, 3 - levelHearts));
    const goal = getLevelGoal(save.level);
    const goalKeys = Object.keys(goal);
    const pillW = 62 + goalKeys.length * 56;
    const pillX = WORLD_W / 2 - pillW / 2;
    ctx.fillStyle = 'rgba(43,27,20,0.82)'; ctx.strokeStyle = 'rgba(231,181,107,0.85)'; ctx.lineWidth = 1.6;
    rr(ctx, pillX, 60, pillW, 24, 12); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = levelHearts === 1 ? '#EF4444' : '#FB7185';
    ctx.fillText(hStr, pillX + 10, 76);
    goalKeys.forEach((k, idx) => {
      const gx = pillX + 64 + idx * 56;
      const done = (levelEggProg[k] || 0) >= goal[k];
      const dotCol = k === 'golden' ? '#FACC15' : k === 'jade' ? '#34D399' : k === 'dragon' ? '#F87171' : '#C084FC';
      ctx.fillStyle = dotCol; ctx.strokeStyle = '#3B1F0F'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(gx, 72, 5.2, 6.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = done ? '#4ADE80' : '#FFFBEB';
      ctx.fillText(`${Math.min(levelEggProg[k] || 0, goal[k])}/${goal[k]}${done ? '✓' : ''}`, gx + 9, 76);
    });
    ctx.textAlign = 'center';
  }

  // Joystick (playing)
  if (phase === 'playing') {
    const fixed = FIXED_JOY;
    const bx = save.joystickMode === 'fixed' ? fixed.x : joyActive ? joyOrigin.x : fixed.x;
    const by = save.joystickMode === 'fixed' ? fixed.y : joyActive ? joyOrigin.y : fixed.y;
    ctx.globalAlpha = joyActive ? 0.92 : 0.65;
    ctx.fillStyle = 'rgba(59,31,15,0.32)'; ctx.strokeStyle = '#FFF8DC'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(bx, by, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath(); ctx.arc(bx + joyVec.x * 26, by + joyVec.y * 26, 15, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Contextual non-blocking onboarding tutorial on Lv.1 & Lv.2
    if (save.level === 1 || (save.level === 2 && !save.seenWaterTip)) {
      drawContextualTutorial();
    }

    // Bottom Dock (chunkier hero upgrades + sleeker softer ad boost pills!)
    drawBtnWithIcon(BTNS.adSpeed, speedBoostLeft > 0 ? 'bolt' : 'video', speedBoostLeft > 0 ? `${Math.ceil(speedBoostLeft)}s` : '2× 速度', 'rgba(2,132,199,0.9)', '#E0F2FE', '#FFF');
    drawBtnWithIcon(BTNS.adCoin, coinBoostLeft > 0 ? 'coin' : 'video', coinBoostLeft > 0 ? `${Math.ceil(coinBoostLeft)}s` : '2× 金币', 'rgba(217,119,6,0.9)', '#FEF08A', '#FFFBEB');
    drawUpg(BTNS.upgSpeed, 'bolt', '速度', save.speedLvl, upgradeCost(50, save.speedLvl), `+${save.speedLvl * 18}`);
    const vCut = Math.min(45, Math.round(save.stealthLvl * 7.5));
    drawUpg(BTNS.upgStealth, 'paw', '潜行', save.stealthLvl, upgradeCost(55, save.stealthLvl), `视野-${vCut}%`);
    drawUpg(BTNS.upgValue, 'ingot', '价值', save.valueLvl, upgradeCost(70, save.valueLvl), `+${save.valueLvl * 35}%`);
  }

  // Animated Loading Splash Screen (full-bleed key art + Ken Burns + golden bar!)
  if (phase === 'splash' || phase === 'title') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (splashBg.width > 0) {
      const z = phase === 'splash' ? (1.0 + splashProgress * 0.06) : (1.06 + Math.sin(time * 0.6) * 0.015);
      const cs = Math.max(vw / splashBg.width, vh / splashBg.height) * z;
      const dw = splashBg.width * cs;
      const dh = splashBg.height * cs;
      ctx.drawImage(splashBg, (vw - dw) / 2, (vh - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(0, 0, vw, vh);
    }
    // Gentle soft top/bottom readability vignette without covering the characters
    const tg = ctx.createLinearGradient(0, 0, 0, vh * 0.3);
    tg.addColorStop(0, 'rgba(69,26,3,0.42)'); tg.addColorStop(1, 'rgba(69,26,3,0)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, vw, vh * 0.3);
    const bgV = ctx.createLinearGradient(0, vh * 0.72, 0, vh);
    bgV.addColorStop(0, 'rgba(43,27,20,0)'); bgV.addColorStop(1, 'rgba(43,27,20,0.62)');
    ctx.fillStyle = bgV; ctx.fillRect(0, vh * 0.72, vw, vh * 0.28);
    ctx.restore();

    // Floating petals across key art
    petals.forEach((pt) => {
      ctx.fillStyle = 'rgba(251,207,232,0.82)';
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.size, pt.size * 0.55, pt.rot, 0, Math.PI * 2); ctx.fill();
    });

    // Stylized game title sitting cleanly in the golden sunset sky
    const titlePop = 1 + Math.sin(time * 2.6) * 0.025;
    ctx.save();
    ctx.translate(WORLD_W / 2, 165);
    ctx.scale(titlePop, titlePop);
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = '#451A03';
    ctx.strokeText('萌宠夺金蛋', 0, 0);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('萌宠夺金蛋', 0, 0);
    ctx.font = 'bold 17px sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = '#451A03';
    ctx.strokeText('潜行抢蛋 · 躲开守卫 · 升级逃跑', 0, 34);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillText('潜行抢蛋 · 躲开守卫 · 升级逃跑', 0, 34);
    ctx.restore();

    // Official CADPA 8+ badge + complete mandatory 《健康游戏忠告》 footer (WeChat compliance)
    if (phase === 'splash') {
      const barX = 72, barY = 722 + dockShiftY * 0.45, barW = 396, barH = 22;
      ctx.fillStyle = 'rgba(43,27,20,0.86)'; ctx.strokeStyle = '#E7B56B'; ctx.lineWidth = 3;
      rr(ctx, barX, barY, barW, barH, 11); ctx.fill(); ctx.stroke();
      const fillW = Math.max(22, (barW - 6) * splashProgress);
      const barG = ctx.createLinearGradient(barX, barY, barX + barW, barY);
      barG.addColorStop(0, '#F59E0B'); barG.addColorStop(1, '#FEF08A');
      ctx.fillStyle = barG;
      rr(ctx, barX + 3, barY + 3, fillW, barH - 6, 8); ctx.fill();

      const tip = splashProgress < 0.35 ? '正在打开宝库...' : splashProgress < 0.72 ? '唤醒狗狗守卫...' : '准备夺金蛋啦！';
      ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = '#3B1F0F';
      ctx.strokeText(`${tip} ${Math.round(splashProgress * 100)}%`, WORLD_W / 2, barY - 12);
      ctx.fillStyle = '#FFFBEB';
      ctx.fillText(`${tip} ${Math.round(splashProgress * 100)}%`, WORLD_W / 2, barY - 12);
      drawComplianceFooter(WORLD_W / 2, barY + 38);
    } else {
      const playY = 674 + dockShiftY * 0.45;
      BTNS.play.y = playY;
      const pScale = 1 + Math.sin(time * 4.5) * 0.025;
      ctx.save();
      ctx.translate(BTNS.play.x + BTNS.play.w / 2, BTNS.play.y + BTNS.play.h / 2);
      ctx.scale(pScale, pScale);
      ctx.translate(-(BTNS.play.x + BTNS.play.w / 2), -(BTNS.play.y + BTNS.play.h / 2));
      drawBtn(BTNS.play, '开始夺蛋', '#DC2626', '#FEF08A', '#FFFBEB');
      ctx.restore();

      drawComplianceFooter(WORLD_W / 2, playY + 78);
      if (showAgeModal) {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, vw, vh);
        ctx.restore();
        ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#6CC24A'; ctx.lineWidth = 4;
        rr(ctx, 56, 230, 428, 390, 24); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#166534';
        ctx.fillText('适龄提示说明（8+）', WORLD_W / 2, 278);
        ctx.textAlign = 'left';
        ctx.font = '13px sans-serif'; ctx.fillStyle = '#374151';
        const ageLines = [
          '1. 本游戏是一款休闲潜行躲避类小游戏，适用于年满',
          '   8 周岁及以上的用户，建议未成年人在家长监护下',
          '   使用游戏产品。',
          '2. 本游戏采用可爱国风手绘卡通风格，不含血腥、暴力、',
          '   恐怖、赌博或不良内容。',
          '3. 本游戏为单机休闲模式，无陌生人文字/语音社交',
          '   系统，无应用内付费充值功能。',
          '4. 游戏有助于锻炼反应速度、观察力与手眼协调能力，',
          '   请合理安排时间，享受健康生活。',
        ];
        ageLines.forEach((ln, idx) => ctx.fillText(ln, 82, 322 + idx * 25));
        drawBtn({ x: 165, y: 552, w: 210, h: 46 }, '我知道了', '#16A34A', '#14532D', '#FFF');
      }
    }
  }

  if (phase === 'levelup' && levelClearInfo) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.64)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 4;
    rr(ctx, 64, 222, 412, 420, 28); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = '#B45309';
    ctx.fillText(levelClearInfo.clearedLevel >= 10 ? '🏆 终极通关！' : `🎉 第${levelClearInfo.clearedLevel}关 通关！`, WORLD_W / 2, 268);

    // Bonus pill
    ctx.fillStyle = '#FEF3C7'; ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    rr(ctx, 118, 286, 304, 46, 16); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#92400E';
    ctx.fillText(`通关奖励: +${levelClearInfo.doubled ? levelClearInfo.bonus * 2 : levelClearInfo.bonus} 金币`, WORLD_W / 2, 315);

    ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText(`宝库已收藏 ${save.totalEggs || 0} 枚蛋`, WORLD_W / 2, 354);

    if (levelClearInfo.unlockedMap) {
      ctx.fillStyle = '#ECFDF5'; ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2;
      rr(ctx, 110, 368, 320, 32, 12); ctx.fill(); ctx.stroke();
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#047857';
      ctx.fillText(`🗺 解锁新地图：${levelClearInfo.unlockedMap}`, WORLD_W / 2, 389);
    }

    // Next guard preview
    const nextDef = getLevelDef(levelClearInfo.nextLevel);
    const nImg = guardImgs[nextDef.sprite];
    const previewY = levelClearInfo.unlockedMap ? 412 : 386;
    if (nImg && nImg.width > 0) {
      const tw = Math.min(72, (nImg.width / nImg.height) * 72);
      ctx.drawImage(nImg, WORLD_W / 2 - tw / 2, previewY, tw, 72);
    }
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#991B1B';
    ctx.fillText(`下一关守卫：${nextDef.name}`, WORLD_W / 2, previewY + 86);

    if (!levelClearInfo.doubled) {
      drawBtn(BTNS.lvlDouble, `📺 双倍领取 (+${levelClearInfo.bonus})`, '#F59E0B', '#92400E', '#451A03');
    } else {
      drawBtn(BTNS.lvlDouble, '已领取双倍奖励 ✓', '#A7F3D0', '#059669', '#065F46');
    }
    drawBtn(BTNS.lvlPoster, '生成海报', '#0284C7', '#FEF08A', '#FFFBEB');
    drawBtn(BTNS.lvlNext, '继续闯关', '#DC2626', '#7F1D1D', '#FFFBEB');

    // Continuous celebratory fireworks & confetti shower!
    fireworks.forEach((f) => {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = a;
      if (f.ring) {
        ctx.strokeStyle = f.color; ctx.lineWidth = 3 * a;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
      }
    });
    confetti.forEach((c) => {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }

  if (phase === 'poster') {
    drawMainPosterView();
    return;
  }
  if (phase === 'offline') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.68)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 4;
    rr(ctx, 64, 300, 412, 260, 26); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = '#991B1B';
    ctx.fillText('离线金蛋窝收益', WORLD_W / 2, 348);
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText(`离开 ${pendingOfflineMin} 分钟 · 宝库蛋产金`, WORLD_W / 2, 382);
    ctx.fillStyle = '#FEF3C7'; ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2;
    rr(ctx, 130, 400, 280, 52, 16); ctx.fill(); ctx.stroke();
    drawGameIcon('coin', 202, 426, 12);
    ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = '#B45309';
    ctx.fillText(`+${pendingOfflineCoins}`, WORLD_W / 2 + 16, 435);
    drawBtn(BTNS.offClaim, '直接领取', '#FDE68A', '#784824', '#451A03');
    drawBtn(BTNS.offDouble, '📺 双倍领取', '#F59E0B', '#92400E', '#451A03');
  }

  if (phase === 'daily') {
    syncDailyState();
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.68)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 4;
    rr(ctx, 44, 166, 452, 558, 28); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#991B1B';
    ctx.fillText('每日福利 · 签到与任务', WORLD_W / 2, 206);
    const rate = getOfflineRatePerMin();
    ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#047857';
    ctx.fillText(rate > 0 ? `金蛋窝离线产金：${rate.toFixed(1)} 金币/分钟（最多存6小时）` : '收集蛋后开启「离线金蛋窝」自动产金', WORLD_W / 2, 228);

    // 7-Day Login Streak Cards
    const canLogin = save.lastLoginDate !== todayKey();
    const activeIdx = save.loginDay % LOGIN_REWARDS.length;
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText('七日签到', WORLD_W / 2, 254);
    LOGIN_REWARDS.forEach((amt, idx) => {
      const col = idx < 4 ? idx : idx - 4;
      const row = idx < 4 ? 0 : 1;
      const bx = row === 0 ? 64 + col * 105 : 116 + col * 105;
      const by = 264 + row * 38;
      const claimed = idx < activeIdx || (!canLogin && idx === activeIdx - 1);
      const isToday = canLogin && idx === activeIdx;
      ctx.fillStyle = isToday ? '#FEF08A' : (claimed ? '#DCFCE7' : '#F3F4F6');
      ctx.strokeStyle = isToday ? '#DC2626' : (claimed ? '#16A34A' : '#D1D5DB');
      ctx.lineWidth = isToday ? 2.4 : 1.5;
      rr(ctx, bx, by, 98, 32, 9); ctx.fill(); ctx.stroke();
      ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = isToday ? '#991B1B' : (claimed ? '#166534' : '#6B7280');
      ctx.fillText(`D${idx + 1} +${amt}${claimed ? '✓' : ''}`, bx + 49, by + 20);
    });
    if (canLogin) {
      drawBtn(BTNS.dailyLoginClaim, `签到领取 +${LOGIN_REWARDS[activeIdx]}`, '#FDE68A', '#784824', '#451A03');
      drawBtn(BTNS.dailyLoginDouble, `📺 双倍 +${LOGIN_REWARDS[activeIdx] * 2}`, '#F59E0B', '#92400E', '#451A03');
    } else {
      drawBtn({ x: 110, y: 346, w: 320, h: 44 }, '今日已签到 ✓ 明天继续领大奖', '#DCFCE7', '#16A34A', '#166534');
    }

    // 3 Daily Quests
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText('每日任务', WORLD_W / 2, 424);
    DAILY_QUEST_DEFS.forEach((q, i) => {
      const qy = 442 + i * 66;
      const prog = Math.min(q.target, save.dailyProg[q.id] || 0);
      const claimed = !!save.dailyClaimed[q.id];
      const done = prog >= q.target && !claimed;
      ctx.fillStyle = '#FEF3C7'; ctx.strokeStyle = '#E7B56B'; ctx.lineWidth = 2;
      rr(ctx, 64, qy, 412, 56, 12); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#78350F';
      ctx.fillText(q.label, 80, qy + 23);
      ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#B45309';
      ctx.fillText(`进度 ${prog}/${q.target} · 奖励 +${q.reward} 金币`, 80, qy + 43);
      if (claimed) {
        drawBtn({ x: 356, y: qy + 10, w: 108, h: 36 }, '已领取 ✓', '#DCFCE7', '#16A34A', '#166534');
      } else if (done) {
        drawBtn({ x: 296, y: qy + 10, w: 78, h: 36 }, '领取', '#FDE68A', '#784824', '#451A03');
        drawBtn({ x: 382, y: qy + 10, w: 84, h: 36 }, '📺 ×2', '#F59E0B', '#92400E', '#451A03');
      } else {
        drawBtn({ x: 356, y: qy + 10, w: 108, h: 36 }, '进行中', '#E5E7EB', '#9CA3AF', '#6B7280');
      }
      ctx.textAlign = 'center';
    });

    drawBtn(BTNS.dailyClose, '关闭', '#DC2626', '#7F1D1D', '#FFFBEB');
  }

  if (phase === 'hoard') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.66)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#784824'; ctx.lineWidth = 4;
    rr(ctx, 46, 178, 448, 524, 28); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#991B1B';
    ctx.fillText('🥚 我的宝库 · 图鉴', WORLD_W / 2, 218);
    ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText(`累计夺蛋：${save.totalEggs || 0} 枚  |  最高第 ${save.maxLevel || 1} 关`, WORLD_W / 2, 242);

    // 4 Egg Tier Cards (live jewel eggs or dark silhouettes + lore tags!)
    const tiers = ['golden', 'jade', 'dragon', 'phoenix'];
    tiers.forEach((key, i) => {
      const cx = 64 + i * 104;
      const m = EGG_META[key];
      const count = (save.eggCounts && save.eggCounts[key]) || 0;
      const unlocked = count > 0;
      ctx.fillStyle = unlocked ? (key === 'phoenix' ? '#F3E8FF' : '#FEF3C7') : '#E5E7EB';
      ctx.strokeStyle = unlocked ? (key === 'phoenix' ? '#9333EA' : key === 'dragon' ? '#DC2626' : '#E7B56B') : '#9CA3AF';
      ctx.lineWidth = 2;
      rr(ctx, cx, 256, 98, 86, 13); ctx.fill(); ctx.stroke();
      drawFancyEgg(ctx, key, cx + 49, 286, 13.5, 17, time, !unlocked);
      ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = unlocked ? '#78350F' : '#6B7280';
      ctx.fillText(unlocked ? `${m.label} ×${count}` : `Lv.${m.minLevel}解锁`, cx + 49, 319);
      ctx.font = '10px sans-serif'; ctx.fillStyle = unlocked ? '#B45309' : '#9CA3AF';
      ctx.fillText(unlocked ? m.desc : '未收集剪影', cx + 49, 334);
    });

    // 3 Map Theme Badges
    ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText('已解锁地图场景', WORLD_W / 2, 358);
    MAP_THEMES.forEach((mt, i) => {
      const mx = 74 + i * 136;
      const unlocked = (save.maxLevel || 1) >= mt.minLevel;
      ctx.fillStyle = unlocked ? '#DCFCE7' : '#E5E7EB';
      ctx.strokeStyle = unlocked ? '#16A34A' : '#9CA3AF';
      ctx.lineWidth = 2;
      rr(ctx, mx, 368, 120, 38, 10); ctx.fill(); ctx.stroke();
      ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = unlocked ? '#166534' : '#6B7280';
      ctx.fillText(unlocked ? `✓ ${mt.shortName}` : `🔒 Lv.${mt.minLevel}`, mx + 60, 391);
    });

    // 10 Guard Portraits Grid (5x2 — tap unlocked card to replay!)
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText('选择关卡（点已解锁重玩，旧关奖励×½）', WORLD_W / 2, 434);
    LEVEL_ROSTER.forEach((def, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const gx = 68 + col * 82;
      const gy = 448 + row * 86;
      const unlocked = (save.maxLevel || 1) >= def.level;
      const isCurrent = save.level === def.level;
      const isCleared = def.level < (save.maxLevel || 1);
      ctx.fillStyle = unlocked ? (isCurrent ? '#FEE2E2' : '#FEF9C3') : '#E5E7EB';
      ctx.strokeStyle = isCurrent ? '#DC2626' : (unlocked ? '#D97706' : '#9CA3AF');
      ctx.lineWidth = isCurrent ? 2.6 : 1.8;
      rr(ctx, gx, gy, 74, 76, 12); ctx.fill(); ctx.stroke();
      const gImg = guardImgs[def.sprite];
      if (unlocked && gImg && gImg.width > 0) {
        const gw = Math.min(46, (gImg.width / gImg.height) * 46);
        ctx.drawImage(gImg, gx + 37 - gw / 2, gy + 8, gw, 46);
      } else {
        ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = '#9CA3AF';
        ctx.fillText('?', gx + 37, gy + 40);
      }
      ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = unlocked ? '#78350F' : '#6B7280';
      ctx.fillText(unlocked ? def.name : `Lv.${def.level}`, gx + 37, gy + 66);
      if (isCurrent) {
        ctx.fillStyle = '#DC2626'; rr(ctx, gx + 4, gy + 3, 28, 13, 4); ctx.fill();
        ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = '#FFF'; ctx.fillText('当前', gx + 18, gy + 12.5);
      } else if (isCleared) {
        ctx.fillStyle = '#0284C7'; rr(ctx, gx + 4, gy + 3, 26, 13, 4); ctx.fill();
        ctx.font = 'bold 9px sans-serif'; ctx.fillStyle = '#FFF'; ctx.fillText('½币', gx + 17, gy + 12.5);
      }
    });

    drawBtn(BTNS.hoardShare, '生成战绩海报', '#0284C7', '#FEF08A', '#FFFBEB');
    drawBtn(BTNS.hoardClose, '关闭', '#DC2626', '#7F1D1D', '#FFFBEB');
  }

  if (phase === 'caught') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.56)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#784824'; ctx.lineWidth = 4;
    rr(ctx, 75, 320, 390, 270, 26); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 26px sans-serif'; ctx.fillStyle = '#991B1B'; ctx.textAlign = 'center';
    ctx.fillText('被抓住了！', WORLD_W / 2, 378);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#78350F';
    ctx.fillText('看广告立即带蛋复活并无敌 5.5 秒', WORLD_W / 2, 412);
    if (!reviveUsed) drawBtn(BTNS.revive, '📺 看广告复活', '#F59E0B', '#92400E', '#451A03');
    drawBtn(BTNS.retry, '重新开始', '#FDE68A', '#784824', '#451A03');
  }

  if (phase === 'settings') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.56)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#784824'; ctx.lineWidth = 4;
    rr(ctx, 75, 330, 390, 250, 26); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#991B1B'; ctx.textAlign = 'center';
    ctx.fillText('设置 · 摇杆模式', WORLD_W / 2, 392);
    drawBtn(BTNS.setFixed, '固定摇杆', save.joystickMode === 'fixed' ? '#FCA5A5' : '#FDE68A', '#784824', '#451A03');
    drawBtn(BTNS.setFloat, '跟随摇杆', save.joystickMode === 'floating' ? '#FCA5A5' : '#FDE68A', '#784824', '#451A03');
    drawBtn(BTNS.setClose, '确定', '#DC2626', '#7F1D1D', '#FFF');
  }

  if (phase === 'ad') {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(43,27,20,0.68)'; ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#784824'; ctx.lineWidth = 4;
    rr(ctx, 85, 340, 370, 200, 24); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#991B1B'; ctx.textAlign = 'center';
    ctx.fillText('激励视频演示 (IAA)', WORLD_W / 2, 412);
    ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#B45309';
    ctx.fillText(`${adLeft} 秒后发放奖励`, WORLD_W / 2, 464);
  }

  ctx.restore();

  if (alertFlash > 0) {
    ctx.strokeStyle = `rgba(220,38,38,${alertFlash * 0.65})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(0, 0, vw, vh);
  }
}

function drawGameIcon(kind, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'coin') {
    ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath(); ctx.arc(-r * 0.25, -r * 0.25, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#B45309';
    ctx.fillRect(-r * 0.26, -r * 0.26, r * 0.52, r * 0.52);
  } else if (kind === 'video') {
    ctx.fillStyle = '#FFFBEB'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.8;
    rr(ctx, -r * 1.15, -r * 0.85, r * 2.3, r * 1.7, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.42); ctx.lineTo(r * 0.5, 0); ctx.lineTo(-r * 0.35, r * 0.42);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'bolt') {
    ctx.fillStyle = '#FDE047'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 1.05); ctx.lineTo(-r * 0.65, r * 0.08); ctx.lineTo(0, r * 0.08);
    ctx.lineTo(-r * 0.25, r * 1.05); ctx.lineTo(r * 0.65, -r * 0.12); ctx.lineTo(r * 0.05, -r * 0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === 'paw') {
    ctx.fillStyle = '#93C5FD'; ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, r * 0.25, r * 0.52, r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    [[-0.55, -0.35], [-0.2, -0.68], [0.2, -0.68], [0.55, -0.35]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  } else if (kind === 'ingot') {
    ctx.fillStyle = '#FBBF24'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, 0); ctx.quadraticCurveTo(0, -r * 0.85, r * 0.95, 0);
    ctx.lineTo(r * 0.6, r * 0.62); ctx.quadraticCurveTo(0, r * 0.85, -r * 0.6, r * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.15, r * 0.42, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'egg') {
    ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.28, r * 0.2, r * 0.32, -0.3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'gear') {
    ctx.fillStyle = '#FDE68A'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.save(); ctx.rotate(a);
      ctx.fillRect(-r * 0.24, -r * 0.95, r * 0.48, r * 0.42);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4B2B18';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'sound' || kind === 'mute') {
    ctx.fillStyle = '#FDE68A'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, -r * 0.35); ctx.lineTo(-r * 0.32, -r * 0.35);
    ctx.lineTo(r * 0.18, -r * 0.75); ctx.lineTo(r * 0.18, r * 0.75);
    ctx.lineTo(-r * 0.32, r * 0.35); ctx.lineTo(-r * 0.75, r * 0.35);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (kind === 'sound') {
      ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r * 0.22, 0, r * 0.42, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.22, 0, r * 0.7, -0.7, 0.7); ctx.stroke();
    } else {
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(r * 0.35, -r * 0.45); ctx.lineTo(r * 0.9, r * 0.45); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.9, -r * 0.45); ctx.lineTo(r * 0.35, r * 0.45); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFoxEvolutionBack(c, tier, t, isScared, isMoving) {
  // Tier 5+: radiant golden/jade aura ring behind fox
  if (tier >= 5) {
    const r = (isScared ? 44 : 38) + Math.sin(t * 6) * 3.5;
    const g = c.createRadialGradient(0, -4, 6, 0, -4, r);
    if (tier >= 10) {
      g.addColorStop(0, 'rgba(254,240,138,0.62)');
      g.addColorStop(0.65, 'rgba(239,68,68,0.28)');
      g.addColorStop(1, 'rgba(239,68,68,0)');
    } else if (tier >= 8) {
      g.addColorStop(0, 'rgba(110,231,183,0.52)');
      g.addColorStop(1, 'rgba(16,185,129,0)');
    } else {
      g.addColorStop(0, 'rgba(254,240,138,0.48)');
      g.addColorStop(1, 'rgba(250,204,21,0)');
    }
    c.fillStyle = g;
    c.beginPath(); c.arc(0, -4, r, 0, Math.PI * 2); c.fill();
  }

  // Tier 4+: fluttering hero cape (royal crimson at Lv.7+, golden-red at Lv.10+)
  if (tier >= 4) {
    const wave = Math.sin(t * (isMoving ? 15 : 6)) * (isMoving ? 9 : 4);
    c.fillStyle = tier >= 10 ? '#991B1B' : (tier >= 7 ? '#B91C1C' : '#D97706');
    c.strokeStyle = '#FEF08A';
    c.lineWidth = tier >= 7 ? 2.2 : 1.5;
    c.beginPath();
    c.moveTo(-6, -12);
    c.quadraticCurveTo(-28, -2 + wave * 0.5, -36 - (isMoving ? 8 : 0), 18 + wave);
    c.lineTo(-12, 20 + wave * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
  } else if (tier >= 2) {
    // Tier 2-3: fluttering golden headband scarf ribbon
    const wave = Math.sin(t * (isMoving ? 16 : 6)) * 6;
    c.fillStyle = '#FACC15';
    c.strokeStyle = '#78350F';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-8, -20);
    c.quadraticCurveTo(-24, -18 + wave, -32, -10 + wave * 1.1);
    c.lineTo(-28, -4 + wave);
    c.quadraticCurveTo(-18, -12 + wave * 0.5, -8, -15);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Tier 3+: golden speed sparkles near feet while running
  if (tier >= 3 && isMoving) {
    for (let i = 0; i < 2; i++) {
      const sp = (t * 8 + i * 1.6) % 1;
      c.globalAlpha = (1 - sp) * 0.85;
      c.fillStyle = '#FEF08A';
      c.beginPath(); c.arc(-14 - sp * 22, 18 - i * 8 + Math.sin(t * 20 + i) * 3, 3.2 * (1 - sp * 0.5), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }
}

function drawFoxEvolutionFront(c, tier, t, isScared) {
  const crownY = isScared ? -48 : -40;
  // Tier 6+: gleaming royal golden crown!
  if (tier >= 6) {
    c.save();
    c.translate(0, crownY);
    c.fillStyle = '#FACC15';
    c.strokeStyle = '#78350F';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-11, 5);
    c.lineTo(-13, -6);
    c.lineTo(-5, 0);
    c.lineTo(0, -10);
    c.lineTo(5, 0);
    c.lineTo(13, -6);
    c.lineTo(11, 5);
    c.closePath();
    c.fill();
    c.stroke();
    // Ruby/jade center gem
    c.fillStyle = tier >= 10 ? '#EF4444' : '#10B981';
    c.beginPath(); c.arc(0, 1, 2.8, 0, Math.PI * 2); c.fill();
    c.restore();
  } else if (tier >= 3) {
    // Tier 3-5: cute glowing golden headband gem
    c.fillStyle = tier >= 5 ? '#34D399' : '#38BDF8';
    c.strokeStyle = '#FFFBEB';
    c.lineWidth = 1.3;
    c.beginPath(); c.arc(3, crownY + 13, 3.4, 0, Math.PI * 2); c.fill(); c.stroke();
  }

  // Tier 8+: orbiting emerald spirit orbs (twin golden mini-eggs at Tier 10!)
  if (tier >= 8) {
    const count = tier >= 10 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const a = t * 3.6 + (i * Math.PI * 2) / count;
      const ox = Math.cos(a) * 33;
      const oy = -6 + Math.sin(a) * 14;
      if (tier >= 10) {
        c.fillStyle = '#FACC15'; c.strokeStyle = '#78350F'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(ox, oy, 4.5, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      } else {
        c.fillStyle = '#6EE7B7'; c.strokeStyle = '#047857'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(ox, oy, 4.2, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    }
  }
}

function drawFancyEgg(c, tier, x, y, rx, ry, t, locked) {
  c.save();
  c.translate(x, y);
  if (locked) {
    c.fillStyle = '#4B5563'; c.strokeStyle = '#1F2937'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.font = `bold ${Math.round(rx * 1.1)}px sans-serif`; c.textAlign = 'center'; c.fillStyle = '#D1D5DB';
    c.fillText('?', 0, rx * 0.42);
    c.restore();
    return;
  }
  const g = c.createRadialGradient(-rx * 0.35, -ry * 0.35, rx * 0.12, 0, 0, ry * 1.18);
  if (tier === 'golden') {
    g.addColorStop(0, '#FFFBEB'); g.addColorStop(0.32, '#FDE047'); g.addColorStop(0.75, '#F59E0B'); g.addColorStop(1, '#92400E');
  } else if (tier === 'jade') {
    g.addColorStop(0, '#ECFDF5'); g.addColorStop(0.35, '#6EE7B7'); g.addColorStop(0.75, '#10B981'); g.addColorStop(1, '#065F46');
  } else if (tier === 'dragon') {
    g.addColorStop(0, '#FEF08A'); g.addColorStop(0.28, '#F97316'); g.addColorStop(0.68, '#DC2626'); g.addColorStop(1, '#7F1D1D');
  } else {
    g.addColorStop(0, '#FFFBEB'); g.addColorStop(0.28, '#F0ABFC'); g.addColorStop(0.66, '#9333EA'); g.addColorStop(1, '#3B0764');
  }
  c.fillStyle = g;
  c.strokeStyle = tier === 'phoenix' ? '#FDE047' : tier === 'dragon' ? '#450A0A' : '#5C2D12';
  c.lineWidth = tier === 'phoenix' ? 2.6 : 2.2;
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();

  // Tier-specific decorative craftsmanship
  if (tier === 'jade') {
    c.strokeStyle = 'rgba(254,240,138,0.8)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(0, 1, rx * 0.88, ry * 0.24, 0, 0, Math.PI * 2); c.stroke();
  } else if (tier === 'dragon') {
    c.strokeStyle = 'rgba(254,240,138,0.78)'; c.lineWidth = 1.4;
    for (let r = -1; r <= 1; r++) {
      c.beginPath(); c.arc(r * rx * 0.38, -2, rx * 0.26, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(r * rx * 0.34, 6, rx * 0.24, 0.2, Math.PI - 0.2); c.stroke();
    }
  } else if (tier === 'phoenix') {
    c.strokeStyle = 'rgba(254,240,138,0.9)'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(0, 2, rx * 0.65, -Math.PI * 0.75, Math.PI * 0.35); c.stroke();
    c.beginPath(); c.arc(0, -1, rx * 0.42, Math.PI * 0.25, Math.PI * 1.3); c.stroke();
    // Orbiting mythic sparkles
    for (let i = 0; i < 2; i++) {
      const a = t * 4 + i * Math.PI;
      c.fillStyle = '#FEF08A';
      c.beginPath(); c.arc(Math.cos(a) * (rx + 5), Math.sin(a) * (ry * 0.55), 2.5, 0, Math.PI * 2); c.fill();
    }
  }

  // Glossy specular oval highlight
  c.fillStyle = 'rgba(255,255,255,0.68)';
  c.beginPath(); c.ellipse(-rx * 0.34, -ry * 0.38, rx * 0.24, ry * 0.16, -0.5, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawContextualTutorial() {
  const pulse = Math.sin(time * 7) * 5;
  let tip = '';
  let tx = 0, ty = 0, dir = 1; // dir 1 = arrow points down, -1 = points up

  if (save.level === 1) {
    if (!carrying && (save.levelEggs || 0) === 0) {
      const targetEgg = eggs.find((e) => e.respawnTimer <= 0 && e.tier === 'golden') || eggs[0];
      if (!targetEgg) return;
      tip = '按住屏幕或拖动摇杆，靠近夺蛋！';
      tx = targetEgg.x;
      ty = targetEgg.y - 42 + pulse;
      dir = 1;
      // Glowing target ring around egg
      ctx.strokeStyle = 'rgba(254,240,138,0.92)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(targetEgg.x, targetEgg.y, 34 + Math.abs(pulse) * 0.8, 0, Math.PI * 2); ctx.stroke();
    } else if (carrying && (save.levelEggs || 0) === 0) {
      tip = '快回绿色「安全区」交蛋！';
      tx = WORLD_W / 2;
      ty = SAFE_BOX.y - 26 + pulse;
      dir = 1;
    } else if ((save.levelEggs || 0) >= 1 && save.coins >= 50 && (save.speedLvl + save.stealthLvl + save.valueLvl) === 0) {
      tip = '点下方升级速度 / 潜行，更容易过关！';
      tx = BTNS.upgSpeed.x + BTNS.upgSpeed.w / 2;
      ty = BTNS.upgSpeed.y - 28 + pulse;
      dir = 1;
    } else {
      return;
    }
  } else if (save.level === 2 && !save.seenWaterTip) {
    tip = '跳进旁边池塘可以「潜水隐藏」躲视野！';
    tx = 52;
    ty = 372 + pulse;
    dir = 1;
    ctx.strokeStyle = 'rgba(56,189,248,0.88)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(52, 410, 34, 38, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    return;
  }

  // Animated bouncing triangle arrow
  ctx.save();
  ctx.fillStyle = '#FEF08A'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (dir === 1) {
    ctx.moveTo(tx, ty + 14); ctx.lineTo(tx - 11, ty); ctx.lineTo(tx + 11, ty);
  } else {
    ctx.moveTo(tx, ty - 14); ctx.lineTo(tx - 11, ty); ctx.lineTo(tx + 11, ty);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Crisp non-blocking floating instruction banner
  const bw = 340, bh = 32;
  const bx = WORLD_W / 2 - bw / 2;
  const by = 96;
  ctx.fillStyle = 'rgba(43,27,20,0.88)'; ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2;
  rr(ctx, bx, by, bw, bh, 16); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FEF08A';
  ctx.fillText(tip, WORLD_W / 2, by + 21);
}

// Official WeChat Mini-Game CADPA 8+ badge + complete 《健康游戏忠告》 text
function drawComplianceFooter(cx, topY) {
  const boxW = 508;
  const boxH = 98;
  const bx = cx - boxW / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(120,72,36,0.45)';
  ctx.lineWidth = 1.5;
  rr(ctx, bx, topY, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();

  // Official full 《健康游戏忠告》 text (left column)
  const lines = [
    '健康游戏忠告：抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。',
    '适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。本公司积极履行',
    '《网络游戏行业防沉迷自律公约》。根据国家新闻出版署《关于防止未成年人',
    '沉迷网络游戏的通知》《关于进一步严格管理 切实防止未成年人沉迷网络游戏',
    '的通知》，所有网络游戏用户均需使用有效身份信息完成账号实名注册后方可',
    '进入游戏，认证为未成年人的玩家将受到防沉迷功能限制。',
  ];
  ctx.textAlign = 'left';
  ctx.font = '10.5px sans-serif';
  ctx.fillStyle = '#374151';
  lines.forEach((ln, i) => {
    ctx.fillText(ln, bx + 12, topY + 18 + i * 14);
  });

  // Official CADPA 8+ 适龄提示 badge (right column)
  const ix = bx + boxW - 76;
  const iy = topY + 12;
  const iw = 64;
  const ih = 74;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2.2;
  rr(ctx, ix, iy, iw, ih, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6CC24A';
  rr(ctx, ix + 4, iy + 4, iw - 8, 46, 5);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('8+', ix + iw / 2, iy + 32);
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('CADPA', ix + iw / 2, iy + 46);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('适龄提示', ix + iw / 2, iy + 67);
}

function drawBtn(b, text, fill, stroke, textCol) {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.5;
  rr(ctx, b.x, b.y, b.w, b.h, Math.min(18, b.h / 2)); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = textCol; ctx.textAlign = 'center';
  ctx.fillText(text, b.x + b.w / 2, b.y + b.h / 2 + 5);
}

function drawBtnWithIcon(b, iconKind, text, fill, stroke, textCol) {
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2.5;
  rr(ctx, b.x, b.y, b.w, b.h, Math.min(18, b.h / 2)); ctx.fill(); ctx.stroke();
  drawGameIcon(iconKind, b.x + b.w / 2 - 44, b.y + b.h / 2, 10);
  ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = textCol; ctx.textAlign = 'center';
  ctx.fillText(text, b.x + b.w / 2 + 10, b.y + b.h / 2 + 5);
}

function drawUpg(b, iconKind, label, lvl, cost, statText) {
  ctx.globalAlpha = save.coins >= cost ? 1 : 0.62;
  ctx.fillStyle = 'rgba(75,43,24,0.95)'; ctx.strokeStyle = '#E7B56B'; ctx.lineWidth = 2.4;
  rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.stroke();
  drawGameIcon(iconKind, b.x + b.w / 2 - 26, b.y + 18, 9);
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#FFFBEB'; ctx.fillText(label, b.x + b.w / 2 - 12, b.y + 23);
  ctx.textAlign = 'center';
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#FDE68A'; ctx.fillText(`Lv.${lvl + 1}${statText ? ' · ' + statText : ''}`, b.x + b.w / 2, b.y + 40);
  drawGameIcon('coin', b.x + b.w / 2 - 20, b.y + 54, 7.2);
  ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#4ADE80'; ctx.textAlign = 'left';
  ctx.fillText(`${cost}`, b.x + b.w / 2 - 8, b.y + 59);
  ctx.globalAlpha = 1;
}

// WeChat Mini-Game Share Card (Moments + Friends!)
function getSharePayload() {
  const eggsCount = save.totalEggs || 0;
  const maxLv = save.maxLevel || 1;
  const dragons = (save.eggCounts && save.eggCounts.dragon) || 0;
  const dragonPart = dragons > 0 ? `，还抢到 ${dragons} 枚龙蛋` : '';
  return {
    title: `我在《萌宠夺金蛋》闯到第${maxLv}关，已夺 ${eggsCount} 枚蛋${dragonPart}！敢来挑战吗？`,
    imageUrl: 'assets/splash_bg.jpg',
  };
}

function shareAchievement() {
  sharePoster('hoard');
}

// Generate crisp shareable poster (540x860) for WeChat Moments & Friends!
function sharePoster(mode) {
  posterMode = mode || 'hoard';
  posterReturnPhase = phase === 'levelup' ? 'levelup' : (phase === 'hoard' ? 'hoard' : 'playing');
  phase = 'poster';
}

function drawPosterContent(pc, PW, PH, mode) {
  // Background art
  const bg = (splashBg && splashBg.width > 0) ? splashBg : bgImg;
  if (bg && bg.width > 0) {
    const cs = Math.max(PW / bg.width, PH / bg.height);
    const dw = bg.width * cs, dh = bg.height * cs;
    pc.drawImage(bg, (PW - dw) / 2, (PH - dh) / 2, dw, dh);
  } else {
    pc.fillStyle = '#3B281E'; pc.fillRect(0, 0, PW, PH);
  }
  pc.fillStyle = 'rgba(43,27,20,0.52)';
  pc.fillRect(0, 0, PW, PH);

  // Cream & gold fairytale card
  pc.fillStyle = '#FFFBEB'; pc.strokeStyle = '#D97706'; pc.lineWidth = 7;
  rr(pc, 34, 42, PW - 68, PH - 84, 30); pc.fill(); pc.stroke();
  pc.strokeStyle = '#784824'; pc.lineWidth = 2.5;
  rr(pc, 46, 54, PW - 92, PH - 108, 22); pc.stroke();

  const isFunny = mode === 'funny';
  pc.textAlign = 'center';
  pc.font = 'bold 38px sans-serif';
  pc.lineWidth = 6; pc.strokeStyle = '#451A03';
  pc.strokeText('萌宠夺金蛋', PW / 2, 114);
  pc.fillStyle = '#FEF08A'; pc.fillText('萌宠夺金蛋', PW / 2, 114);

  pc.fillStyle = isFunny ? '#DC2626' : '#0284C7';
  rr(pc, PW / 2 - 90, 130, 180, 32, 16); pc.fill();
  pc.font = 'bold 15px sans-serif'; pc.fillStyle = '#FFFBEB';
  pc.fillText(isFunny ? '搞笑翻车瞬间' : (mode === 'levelup' ? '最新通关战绩' : '我的宝库战绩'), PW / 2, 151);

  // Hero illustration + glowing circle
  pc.fillStyle = isFunny ? '#FEE2E2' : '#FEF3C7';
  pc.strokeStyle = isFunny ? '#EF4444' : '#F59E0B';
  pc.lineWidth = 4;
  pc.beginPath(); pc.arc(PW / 2, 278, 98, 0, Math.PI * 2); pc.fill(); pc.stroke();
  const hero = (isFunny && foxScaredImg && foxScaredImg.width > 0) ? foxScaredImg : foxImg;
  if (hero && hero.width > 0) {
    const hH = 160;
    const hW = (hero.width / hero.height) * hH;
    pc.drawImage(hero, PW / 2 - hW / 2, 278 - hH / 2 + 4, hW, hH);
  }
  const guardDef = getLevelDef(save.maxLevel || 1);
  const gImg = guardImgs[guardDef.sprite];
  if (gImg && gImg.width > 0) {
    const gw = Math.min(72, (gImg.width / gImg.height) * 72);
    pc.drawImage(gImg, PW / 2 + 78, 294, gw, 72);
  }

  // Stats row (3 clean cards)
  const ec = save.eggCounts || { golden: 0, jade: 0, dragon: 0, phoenix: 0 };
  const stats = [
    ['最高关卡', `第 ${save.maxLevel || 1} 关`],
    ['累计夺蛋', `${save.totalEggs || 0} 枚`],
    ['凤蛋收藏', `${ec.phoenix || 0} 枚`],
  ];
  stats.forEach(([label, val], i) => {
    const sx = 64 + i * 142;
    pc.fillStyle = '#FEF3C7'; pc.strokeStyle = '#E7B56B'; pc.lineWidth = 2.5;
    rr(pc, sx, 404, 128, 86, 15); pc.fill(); pc.stroke();
    pc.font = 'bold 13px sans-serif'; pc.fillStyle = '#78350F';
    pc.fillText(label, sx + 64, 434);
    pc.font = 'bold 22px sans-serif'; pc.fillStyle = '#B45309';
    pc.fillText(val, sx + 64, 469);
  });

  // Catchy quote + all 4 egg counts
  pc.font = 'bold 20px sans-serif'; pc.fillStyle = '#991B1B';
  pc.fillText(isFunny ? '“刚被守卫一巴掌撞飞啦！”' : `“已横扫 ${save.maxLevel || 1} 个庭院！”`, PW / 2, 536);
  pc.font = 'bold 15px sans-serif'; pc.fillStyle = '#78350F';
  pc.fillText(`金${ec.golden || 0} · 玉${ec.jade || 0} · 龙${ec.dragon || 0} · 凤${ec.phoenix || 0}`, PW / 2, 568);

  // Footer CTA bar (clean direct-share wording)
  pc.fillStyle = '#4B2B18';
  rr(pc, 64, 602, PW - 128, 76, 18); pc.fill();
  pc.font = 'bold 19px sans-serif'; pc.fillStyle = '#FEF08A';
  pc.fillText('萌宠夺金蛋 · 你敢来挑战吗？', PW / 2, 634);
  pc.font = '14px sans-serif'; pc.fillStyle = '#FFFBEB';
  pc.fillText('长按保存图片 · 直接分享好友 / 朋友圈', PW / 2, 660);
}

function drawMainPosterView() {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#2B1B14';
  ctx.fillRect(0, 0, vw, vh);
  ctx.restore();

  drawPosterContent(ctx, WORLD_W, 728, posterMode);
  drawBtn(BTNS.posterSave, '保存/预览海报', '#F59E0B', '#92400E', '#451A03');
  drawBtn(BTNS.posterShare, '转发好友', '#0284C7', '#FEF08A', '#FFFBEB');
  drawBtn(BTNS.posterClose, '返回', '#DC2626', '#7F1D1D', '#FFFBEB');
  ctx.restore();
}

function exportMainCanvasPoster() {
  // Capture directly from the MAIN canvas (100% supported on every WeChat iOS/Android phone!)
  if (typeof wx !== 'undefined' && wx.canvasToTempFilePath) {
    const capX = Math.max(0, Math.floor((offsetX + 20 * scale) * dpr));
    const capY = Math.max(0, Math.floor((offsetY + 24 * scale) * dpr));
    const capW = Math.min(canvas.width - capX, Math.floor((WORLD_W - 40) * scale * dpr));
    const capH = Math.min(canvas.height - capY, Math.floor(688 * scale * dpr));
    try {
      if (wx.showLoading) wx.showLoading({ title: '生成中...' });
      wx.canvasToTempFilePath({
        x: capX,
        y: capY,
        width: capW,
        height: capH,
        destWidth: 540,
        destHeight: 740,
        fileType: 'png',
        canvas: canvas,
        success: (res) => {
          if (wx.hideLoading) wx.hideLoading();
          if (wx.previewImage) {
            wx.previewImage({ urls: [res.tempFilePath] });
          } else if (wx.showToast) {
            wx.showToast({ title: '海报已生成', icon: 'success' });
          }
        },
        fail: () => {
          if (wx.hideLoading) wx.hideLoading();
          if (wx.showToast) wx.showToast({ title: '请直接截图或转发好友', icon: 'none' });
        },
      });
      return;
    } catch (e) {
      if (wx.hideLoading) wx.hideLoading();
    }
  }
  // Web browser demo fallback
  try {
    const tmp = document.createElement('canvas');
    tmp.width = 540; tmp.height = 720;
    drawPosterContent(tmp.getContext('2d'), 540, 720, posterMode);
    const a = document.createElement('a');
    a.href = tmp.toDataURL('image/png');
    a.download = `steal-golden-egg-${posterMode}.png`;
    a.click();
  } catch (e) {}
}

if (typeof wx !== 'undefined') {
  if (wx.showShareMenu) {
    try { wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] }); } catch (e) {}
  }
  if (wx.onShareAppMessage) {
    try { wx.onShareAppMessage(() => getSharePayload()); } catch (e) {}
  }
  if (wx.onShareTimeline) {
    try { wx.onShareTimeline(() => getSharePayload()); } catch (e) {}
  }
}

ensureBgm();
loop();
