(function () {
  "use strict";

  var defaults = {
    pressCount: 0,
    theme: "system",
    buttonColor: "#22D3EE",
    buttonText: "GLOW",
    buttonSize: 320,
    borderRadius: 200,
    depth: 10,
    sound: "muted",
    hapticsEnabled: true,
    animationsReduced: false,
    effect: "ripple",
    background: "gradient",
    preset: "neon",
    mode: "classic",
    buttonRatio: 100,
    ringThickness: 0,
    fillMode: "solid",
    gradientColor: "#67E8F9",
    gradientAngle: 180,
    ringColor: "#FFFFFF",
    glowColor: "#22D3EE",
    glowStrength: 100,
    bgColor1: "",
    bgColor2: "",
    labelColorMode: "auto",
    labelColor: "#111111",
    textSize: 100,
    textWeight: 800,
    labelFont: "system",
    travelSpeed: 100,
    springiness: 100,
    effectIntensity: 100,
    particleColor: "#FFFFFF",
    particleCount: 8,
    soundVolume: 100,
    soundPitch: 100,
    hapticStrength: "light",
    shareScene: false
  };

  var FONT_STACKS = {
    system: "inherit",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    rounded: "ui-rounded, 'Hiragino Maru Gothic ProN', sans-serif"
  };
  var HAPTIC_OPTIONS = ["off", "light", "strong"];
  var FONT_OPTIONS = ["system", "serif", "mono", "rounded"];
  var FILL_OPTIONS = ["solid", "gradient"];
  var WEIGHT_OPTIONS = [500, 700, 800];
  var TAB_FIELDS = {
    shape: ["buttonSize", "borderRadius", "depth", "buttonRatio", "ringThickness"],
    color: ["buttonColor", "fillMode", "gradientColor", "gradientAngle", "ringColor", "glowColor", "glowStrength", "bgColor1", "bgColor2"],
    text: ["buttonText", "labelColorMode", "labelColor", "textSize", "textWeight", "labelFont"],
    motion: ["travelSpeed", "springiness", "effectIntensity", "particleColor", "particleCount"],
    sound: ["soundVolume", "soundPitch", "hapticStrength"],
    presets: ["preset"]
  };
  var APPEARANCE_KEYS = [
    "buttonColor", "buttonText", "buttonSize", "borderRadius", "depth", "preset",
    "buttonRatio", "ringThickness", "fillMode", "gradientColor", "gradientAngle",
    "ringColor", "glowColor", "glowStrength", "bgColor1", "bgColor2",
    "labelColorMode", "labelColor", "textSize", "textWeight", "labelFont",
    "travelSpeed", "springiness", "effectIntensity", "particleColor", "particleCount",
    "soundVolume", "soundPitch", "hapticStrength"
  ];

  var SOUND_OPTIONS = ["mechanical", "soft", "arcade", "click", "muted"];
  var EFFECT_OPTIONS = ["none", "ripple", "glow", "particles", "shockwave"];
  var BACKGROUND_OPTIONS = ["solid", "gradient", "glow", "aurora", "minimal"];
  var MODE_OPTIONS = ["classic", "rapid", "zen", "chaos"];
  var PRESET_OPTIONS = ["classic", "arcade", "emergency", "bubble", "minimal", "neon"];

  var PRESETS = {
    classic: { buttonColor: "#E53935", buttonText: "PRESS ME", buttonSize: 320, borderRadius: 200, depth: 6 },
    arcade: { buttonColor: "#7C3AED", buttonText: "PLAY", buttonSize: 300, borderRadius: 20, depth: 12 },
    emergency: { buttonColor: "#E11D48", buttonText: "EMERGENCY", buttonSize: 340, borderRadius: 14, depth: 12 },
    bubble: { buttonColor: "#EC4899", buttonText: "POP", buttonSize: 300, borderRadius: 200, depth: 6 },
    minimal: { buttonColor: "#111111", buttonText: "OK", buttonSize: 240, borderRadius: 10, depth: 4 },
    neon: { buttonColor: "#22D3EE", buttonText: "GLOW", buttonSize: 320, borderRadius: 200, depth: 10 }
  };

  var NAMED_COLORS = {
    cyan: "#22D3EE",
    red: "#E53935",
    blue: "#2563EB",
    purple: "#7C3AED",
    green: "#16A34A",
    orange: "#F97316",
    black: "#111111",
    white: "#FFFFFF",
    pink: "#EC4899",
    yellow: "#FACC15",
    lime: "#84CC16",
    teal: "#14B8A6",
    violet: "#8B5CF6",
    rose: "#E11D48"
  };

  var ACHIEVEMENTS = [
    { id: "first_press", name: "First Press", desc: "Press the button for the very first time." },
    { id: "presses_100", name: "100 Presses", desc: "Press the button 100 times." },
    { id: "presses_1000", name: "1,000 Presses", desc: "Press the button 1,000 times." },
    { id: "presses_10000", name: "10,000 Presses", desc: "Press the button 10,000 times." },
    { id: "presses_100000", name: "100,000 Presses", desc: "Press the button 100,000 times." },
    { id: "button_addict", name: "Button Addict", desc: "Press 1,000 times in a single day." },
    { id: "rapid_fire", name: "Rapid Fire", desc: "Finish a Rapid challenge under 3 seconds." },
    { id: "night_owl", name: "Night Owl", desc: "Press between midnight and 4 AM." },
    { id: "curious", name: "Curious", desc: "Open every panel, including Achievements." }
  ];

  var APP_STORAGE_KEYS = [
    "pressCount",
    "theme",
    "buttonColor",
    "buttonText",
    "buttonSize",
    "borderRadius",
    "depth",
    "sound",
    "soundEnabled",
    "hapticsEnabled",
    "animationsReduced",
    "effect",
    "background",
    "preset",
    "mode",
    "stats",
    "achievements",
    "openedPanels",
    "buttonRatio",
    "ringThickness",
    "fillMode",
    "gradientColor",
    "gradientAngle",
    "ringColor",
    "glowColor",
    "glowStrength",
    "bgColor1",
    "bgColor2",
    "labelColorMode",
    "labelColor",
    "textSize",
    "textWeight",
    "labelFont",
    "travelSpeed",
    "springiness",
    "effectIntensity",
    "particleColor",
    "particleCount",
    "soundVolume",
    "soundPitch",
    "hapticStrength",
    "shareScene",
    "customPresets",
    "sessionGoal"
  ];

  var sessionGoal = 50;
  var goalCelebrated = false;

  var undoStack = [];
  var redoStack = [];
  var customPresets = [];
  var historyLock = false;

  var PANEL_IDS = ["customize-panel", "stats-panel", "achievements-panel", "modes-panel", "settings-panel", "about-panel"];

  var SECRET_LABELS = {
    YOH: "YOH. YOH. YOH.",
    HELLO: "HELLO, HUMAN.",
    OPEN: "OPEN WHAT?",
    SECRET: "NOTHING TO SEE HERE.",
    PLAY: "GAME ON.",
    "?": "WHY INDEED.",
    "???": "THE BUTTON KNOWS."
  };

  var RANDOM_QUESTIONS = [
    "WHAT WOULD YOU PRESS?",
    "IF A BUTTON FALLS...",
    "DO YOU HEAR IT TOO?",
    "ONE MORE, THEN?",
    "IS IT PRESSING BACK?"
  ];

  var state = loadState();
  var stats = loadStats();
  var achievements = loadAchievements();
  var session = {
    count: 0,
    streak: 0,
    lastPressAt: 0,
    pressTimes: [],
    startedAt: Date.now()
  };
  var rapid = { running: false, startTime: 0, count: 0, timerId: null, resetTimer: null };
  var openedPanels = loadOpenedPanels();
  var previewActive = false;
  var savedAppearance = null;

  var activePress = null;
  var activePanel = null;
  var lastFocusedElement = null;
  var panelReturnFocus = null;
  var panelStack = [];
  var closeTimer = null;
  var releaseTimer = null;
  var shareTimer = null;
  var copyFeedbackTimer = null;
  var statusTimer = null;
  var suppressClickUntil = 0;
  var lastChaosAt = 0;
  var lastOverdriveAt = 0;
  var audioContext = null;
  var liveParticleCount = 0;
  var MAX_LIVE_PARTICLES = 24;
  var swipeStartY = 0;
  var swipePanel = null;
  var AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  var supportsPointerEvents = "PointerEvent" in window;
  var supportsHaptics = typeof navigator.vibrate === "function";
  var reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var systemThemeQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  var pressButton = document.getElementById("press-button");
  var buttonHousing = pressButton ? pressButton.closest(".button-housing") : null;
  var fxIn = buttonHousing ? buttonHousing.querySelector(".button-fx-in") : null;
  var fxOut = buttonHousing ? buttonHousing.querySelector(".button-fx-out") : null;
  var buttonLabel = document.getElementById("button-label");
  var pressCount = document.getElementById("press-count");
  var pressCountLive = document.getElementById("press-count-live");
  var countAnnounceTimer = null;
  var themeToggles = document.querySelectorAll("[data-theme-toggle]");
  var themeColorMeta = document.getElementById("theme-color");
  var panelOverlay = document.getElementById("panel-overlay");
  var panelTriggers = document.querySelectorAll("[data-panel]");
  var toastStack = document.getElementById("toast-stack");
  var modeChip = document.querySelector(".mode-chip");
  var modeChipLabel = document.getElementById("mode-chip-label");
  var modeStatus = document.getElementById("mode-status");

  var colorPicker = document.getElementById("color-picker");
  var colorValue = document.getElementById("color-value");
  var labelInput = document.getElementById("label-input");
  var sizeSlider = document.getElementById("size-slider");
  var sizeValue = document.getElementById("size-value");
  var radiusSlider = document.getElementById("radius-slider");
  var radiusValue = document.getElementById("radius-value");
  var depthSlider = document.getElementById("depth-slider");
  var depthValue = document.getElementById("depth-value");
  var soundSetting = document.getElementById("sound-setting");
  var soundSelect = document.getElementById("sound-select");
  var hapticsSetting = document.getElementById("haptics-setting");
  var hapticsToggle = document.getElementById("haptics-toggle");
  var effectSelect = document.getElementById("effect-select");
  var backgroundSelect = document.getElementById("background-select");
  var animationSetting = document.getElementById("animation-setting");
  var copyLinkButton = document.getElementById("copy-link");
  var sharePreview = document.getElementById("share-preview");
  var shareApplyButton = document.getElementById("share-apply");
  var shareKeepButton = document.getElementById("share-keep");
  var shareFallbackWrap = document.getElementById("share-fallback-wrap");
  var shareFallback = document.getElementById("share-fallback");
  var resetEverythingButton = document.getElementById("reset-everything");
  var resetConfirm = document.getElementById("reset-confirm");
  var resetCancelButton = document.getElementById("reset-cancel");
  var resetConfirmButton = document.getElementById("reset-confirm-btn");
  var menuToggle = document.querySelector(".js-menu-toggle");
  var headerMenu = document.getElementById("header-menu");
  var homeButton = document.querySelector(".js-home");

  var statTotal = document.getElementById("stat-total");
  var statToday = document.getElementById("stat-today");
  var statSession = document.getElementById("stat-session");
  var statStreak = document.getElementById("stat-streak");
  var statFastest = document.getElementById("stat-fastest");
  var statRapid = document.getElementById("stat-rapid");
  var achievementList = document.getElementById("achievement-list");

  initialize();

  function initialize() {
    if (!supportsHaptics && hapticsSetting) {
      hapticsSetting.hidden = true;
      state.hapticsEnabled = false;
    }

    if (typeof AudioContextConstructor !== "function" && soundSetting) {
      soundSetting.hidden = true;
      state.sound = "muted";
    }

    sessionGoal = readNumber("sessionGoal", 50, 10, 200);
    beginSharePreviewFromUrl();

    renderAll();
    bindThemeEvents();
    bindCustomizationEvents();
    bindAdvancedCustomization();
    bindSettingsEvents();
    bindPanelEvents();
    bindPressEvents();
    bindShareEvents();
    bindKeyboardEvents();
    bindModeEvents();
    bindMenuEvents();
    bindExtraFeatures();
    registerServiceWorker();

    evaluateAchievements();

    if (state.mode === "rapid") {
      showStatus("Press 10 times — go");
    }
  }

  function getStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  function readStorage(key) {
    var storage = getStorage();
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    var storage = getStorage();
    if (!storage) {
      return;
    }
    try {
      storage.setItem(key, String(value));
    } catch (error) {
      // Private browsing and full storage should not break pressing.
    }
  }

  function clearStorage() {
    var storage = getStorage();
    if (!storage) {
      return;
    }
    try {
      for (var index = 0; index < APP_STORAGE_KEYS.length; index += 1) {
        storage.removeItem(APP_STORAGE_KEYS[index]);
      }
    } catch (error) {
      // Reset still updates the current session if storage is unavailable.
    }
  }

  function readNumber(key, fallback, minimum, maximum) {
    var raw = readStorage(key);
    var value = raw === null ? fallback : Number(raw);
    if (!Number.isFinite(value)) {
      return fallback;
    }
    return Math.round(Math.min(maximum, Math.max(minimum, value)));
  }

  function readBoolean(key, fallback) {
    var raw = readStorage(key);
    return raw === null ? fallback : raw === "true";
  }

  function readOption(key, fallback, options) {
    var raw = readStorage(key);
    return options.indexOf(raw) !== -1 ? raw : fallback;
  }

  function isHexColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  }

  function loadState() {
    var legacySound = readStorage("soundEnabled");
    var sound = readOption("sound", null, SOUND_OPTIONS);
    if (!sound) {
      sound = legacySound === "true" ? "mechanical" : defaults.sound;
    }

    return {
      pressCount: readNumber("pressCount", defaults.pressCount, 0, Number.MAX_SAFE_INTEGER),
      theme: readTheme(),
      buttonColor: readColor(),
      buttonText: readText(),
      buttonSize: readNumber("buttonSize", defaults.buttonSize, 150, 400),
      borderRadius: readNumber("borderRadius", defaults.borderRadius, 0, 200),
      depth: readNumber("depth", defaults.depth, 2, 16),
      sound: sound,
      hapticsEnabled: readBoolean("hapticsEnabled", defaults.hapticsEnabled),
      animationsReduced: readBoolean("animationsReduced", defaults.animationsReduced),
      effect: readOption("effect", defaults.effect, EFFECT_OPTIONS),
      background: readOption("background", defaults.background, BACKGROUND_OPTIONS),
      preset: readOption("preset", defaults.preset, PRESET_OPTIONS.concat(["custom"])),
      mode: readOption("mode", defaults.mode, MODE_OPTIONS),
      buttonRatio: readNumber("buttonRatio", defaults.buttonRatio, 70, 140),
      ringThickness: readNumber("ringThickness", defaults.ringThickness, 0, 16),
      fillMode: readOption("fillMode", defaults.fillMode, FILL_OPTIONS),
      gradientColor: readStoredColor("gradientColor", defaults.gradientColor),
      gradientAngle: readNumber("gradientAngle", defaults.gradientAngle, 0, 360),
      ringColor: readStoredColor("ringColor", defaults.ringColor),
      glowColor: readStoredColor("glowColor", defaults.glowColor),
      glowStrength: readNumber("glowStrength", defaults.glowStrength, 0, 100),
      bgColor1: readOptionalColor("bgColor1"),
      bgColor2: readOptionalColor("bgColor2"),
      labelColorMode: readOption("labelColorMode", defaults.labelColorMode, ["auto", "manual"]),
      labelColor: readStoredColor("labelColor", defaults.labelColor),
      textSize: readNumber("textSize", defaults.textSize, 70, 140),
      textWeight: WEIGHT_OPTIONS.indexOf(readNumber("textWeight", defaults.textWeight, 500, 800)) !== -1 ? readNumber("textWeight", defaults.textWeight, 500, 800) : defaults.textWeight,
      labelFont: readOption("labelFont", defaults.labelFont, FONT_OPTIONS),
      travelSpeed: readNumber("travelSpeed", defaults.travelSpeed, 50, 160),
      springiness: readNumber("springiness", defaults.springiness, 0, 160),
      effectIntensity: readNumber("effectIntensity", defaults.effectIntensity, 0, 160),
      particleColor: readStoredColor("particleColor", defaults.particleColor),
      particleCount: readNumber("particleCount", defaults.particleCount, 0, 16),
      soundVolume: readNumber("soundVolume", defaults.soundVolume, 0, 100),
      soundPitch: readNumber("soundPitch", defaults.soundPitch, 60, 160),
      hapticStrength: readHapticStrength(),
      shareScene: readBoolean("shareScene", defaults.shareScene)
    };
  }

  function readStoredColor(key, fallback) {
    var raw = readStorage(key);
    return isHexColor(raw) ? raw.toUpperCase() : fallback;
  }

  function readOptionalColor(key) {
    var raw = readStorage(key);
    return isHexColor(raw) ? raw.toUpperCase() : "";
  }

  function readHapticStrength() {
    var raw = readStorage("hapticStrength");
    if (HAPTIC_OPTIONS.indexOf(raw) !== -1) {
      return raw;
    }
    return readBoolean("hapticsEnabled", defaults.hapticsEnabled) ? "light" : "off";
  }

  function readTheme() {
    var raw = readStorage("theme");
    return raw === "light" || raw === "dark" || raw === "system" ? raw : defaults.theme;
  }

  function readColor() {
    var raw = readStorage("buttonColor");
    return isHexColor(raw) ? raw.toUpperCase() : defaults.buttonColor;
  }

  function readText() {
    var raw = readStorage("buttonText");
    if (typeof raw !== "string" || raw.trim() === "") {
      return defaults.buttonText;
    }
    return raw.slice(0, 20);
  }

  function todayKey(date) {
    var value = date || new Date();
    var month = String(value.getMonth() + 1).padStart(2, "0");
    var day = String(value.getDate()).padStart(2, "0");
    return value.getFullYear() + "-" + month + "-" + day;
  }

  function loadStats() {
    var raw = readStorage("stats");
    var data = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch (error) {
        data = null;
      }
    }
    if (!data || typeof data !== "object") {
      data = {};
    }

    var loaded = {
      date: typeof data.date === "string" ? data.date : todayKey(),
      today: Number.isFinite(Number(data.today)) ? Math.max(0, Math.round(Number(data.today))) : 0,
      bestStreak: Number.isFinite(Number(data.bestStreak)) ? Math.max(0, Math.round(Number(data.bestStreak))) : 0,
      fastest10: Number.isFinite(Number(data.fastest10)) && Number(data.fastest10) > 0 ? Math.round(Number(data.fastest10)) : null,
      rapidBest: Number.isFinite(Number(data.rapidBest)) && Number(data.rapidBest) > 0 ? Math.round(Number(data.rapidBest)) : null,
      dailyStreak: Number.isFinite(Number(data.dailyStreak)) ? Math.max(0, Math.round(Number(data.dailyStreak))) : 0,
      lastActiveDate: typeof data.lastActiveDate === "string" ? data.lastActiveDate : "",
      history: sanitizeHistory(data.history)
    };

    if (loaded.date !== todayKey()) {
      if (loaded.today > 0) {
        loaded.history[loaded.date] = loaded.today;
      }
      loaded.date = todayKey();
      loaded.today = 0;
    }

    if (loaded.lastActiveDate && loaded.lastActiveDate !== todayKey() && loaded.lastActiveDate !== shiftDateKey(todayKey(), -1)) {
      loaded.dailyStreak = 0;
    }

    return loaded;
  }

  function sanitizeHistory(raw) {
    var history = {};
    if (!raw || typeof raw !== "object") {
      return history;
    }
    for (var key in raw) {
      if (Object.prototype.hasOwnProperty.call(raw, key) && /^\d{4}-\d{2}-\d{2}$/.test(key)) {
        var value = Math.max(0, Math.round(Number(raw[key])));
        if (Number.isFinite(value)) {
          history[key] = value;
        }
      }
    }
    return history;
  }

  function shiftDateKey(key, delta) {
    var parts = key.split("-");
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + delta);
    return todayKey(date);
  }

  function saveStats() {
    writeStorage("stats", JSON.stringify(stats));
  }

  function loadAchievements() {
    var raw = readStorage("achievements");
    var list = null;
    if (raw) {
      try {
        list = JSON.parse(raw);
      } catch (error) {
        list = null;
      }
    }
    var valid = {};
    if (Array.isArray(list)) {
      for (var index = 0; index < list.length; index += 1) {
        for (var def = 0; def < ACHIEVEMENTS.length; def += 1) {
          if (ACHIEVEMENTS[def].id === list[index]) {
            valid[list[index]] = true;
          }
        }
      }
    }
    return valid;
  }

  function saveAchievements() {
    writeStorage("achievements", JSON.stringify(Object.keys(achievements)));
  }

  function loadOpenedPanels() {
    var raw = readStorage("openedPanels");
    var list = null;
    var opened = {};
    if (raw) {
      try {
        list = JSON.parse(raw);
      } catch (error) {
        list = null;
      }
    }
    if (Array.isArray(list)) {
      for (var index = 0; index < list.length; index += 1) {
        if (PANEL_IDS.indexOf(list[index]) !== -1) {
          opened[list[index]] = true;
        }
      }
    }
    return opened;
  }

  function saveOpenedPanels() {
    writeStorage("openedPanels", JSON.stringify(Object.keys(openedPanels)));
  }

  function savePreference(key, value) {
    writeStorage(key, value);
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function copyDefaults() {
    var copy = {};
    for (var key in defaults) {
      if (Object.prototype.hasOwnProperty.call(defaults, key)) {
        copy[key] = defaults[key];
      }
    }
    return copy;
  }

  function renderAll() {
    renderTheme();
    renderButton();
    renderControls();
    renderCount();
    renderMotion();
    renderEnvironment();
    renderModeUI();
    renderStats();
    renderAchievements();
  }

  function renderTheme() {
    var resolvedTheme = getResolvedTheme();
    var preferenceLabel = state.theme.charAt(0).toUpperCase() + state.theme.slice(1);
    var resolvedLabel = resolvedTheme.charAt(0).toUpperCase() + resolvedTheme.slice(1);

    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
    themeColorMeta.setAttribute("content", resolvedTheme === "dark" ? "#05080D" : "#F2F1ED");

    for (var index = 0; index < themeToggles.length; index += 1) {
      var toggle = themeToggles[index];
      var name = toggle.querySelector(".theme-name");
      var icon = toggle.querySelector(".theme-icon");
      if (name) {
        name.textContent = preferenceLabel;
      }
      if (icon) {
        icon.setAttribute("data-mode", state.theme);
      }
      toggle.setAttribute("aria-label", "Theme: " + preferenceLabel + ". Currently " + resolvedLabel + ". Change theme");
      toggle.title = "Theme: " + resolvedLabel + " (" + preferenceLabel + "). Click to change";
    }
  }

  function getResolvedTheme() {
    if (state.theme === "light" || state.theme === "dark") {
      return state.theme;
    }
    return systemThemeQuery && systemThemeQuery.matches ? "dark" : "light";
  }

  function renderButton() {
    var color = hexToRgb(state.buttonColor);
    var shade = mixColor(color, { r: 0, g: 0, b: 0 }, 0.17);
    var deepShadow = mixColor(color, { r: 0, g: 0, b: 0 }, 0.4);
    var highlight = mixColor(color, { r: 255, g: 255, b: 255 }, 0.24);
    var ink = state.labelColorMode === "manual" ? state.labelColor : getContrastingInk(color);
    var glow = hexToRgb(state.glowColor);
    var fill = state.fillMode === "gradient"
      ? "linear-gradient(" + state.gradientAngle + "deg, " + state.buttonColor + ", " + state.gradientColor + ")"
      : state.buttonColor;

    document.documentElement.style.setProperty("--brand-accent", state.buttonColor);
    document.documentElement.style.setProperty("--accent-rgb", color.r + ", " + color.g + ", " + color.b);

    pressButton.style.setProperty("--button-size", state.buttonSize + "px");
    pressButton.style.setProperty("--button-radius", state.borderRadius + "px");
    pressButton.style.setProperty("--button-depth", state.depth + "px");
    pressButton.style.setProperty("--button-color", state.buttonColor);
    pressButton.style.setProperty("--button-highlight", toHex(highlight));
    pressButton.style.setProperty("--button-shade", toHex(shade));
    pressButton.style.setProperty("--button-deep-shadow", toHex(deepShadow));
    pressButton.style.setProperty("--button-ink", ink);
    pressButton.style.setProperty("--button-ratio", String(state.buttonRatio / 100));
    pressButton.style.setProperty("--ring-thickness", state.ringThickness + "px");
    pressButton.style.setProperty("--ring-color", state.ringColor);
    pressButton.style.setProperty("--button-fill", fill);
    pressButton.style.setProperty("--glow-rgb", glow.r + ", " + glow.g + ", " + glow.b);
    pressButton.style.setProperty("--glow-strength", String(state.glowStrength / 100));
    pressButton.style.setProperty("--label-scale", String(state.textSize / 100));
    pressButton.style.setProperty("--label-weight", String(state.textWeight));
    pressButton.style.setProperty("--label-font", FONT_STACKS[state.labelFont] || "inherit");
    pressButton.style.setProperty("--particle-color", state.particleColor);
    document.documentElement.style.setProperty("--press-ms", Math.round(40 * (100 / state.travelSpeed)) + "ms");
    document.documentElement.style.setProperty("--release-ms", Math.round(280 * (100 / state.travelSpeed)) + "ms");
    document.documentElement.style.setProperty("--ease-release", state.springiness >= 100
      ? "cubic-bezier(0.22, " + (1 + state.springiness / 250).toFixed(2) + ", 0.36, 1)"
      : "cubic-bezier(0.22, 1, 0.36, 1)");
    document.documentElement.style.setProperty("--particle-color", state.particleColor);

    if (state.bgColor1) {
      document.body.classList.add("custom-background");
      document.body.style.setProperty("--custom-bg-1", state.bgColor1);
      document.body.style.setProperty("--custom-bg-2", state.bgColor2 || state.bgColor1);
    } else {
      document.body.classList.remove("custom-background");
      document.body.style.removeProperty("--custom-bg-1");
      document.body.style.removeProperty("--custom-bg-2");
    }

    var previewButton = document.getElementById("preview-button");
    var previewLabel = document.getElementById("preview-label");
    if (previewButton) {
      previewButton.style.setProperty("--button-ratio", String(state.buttonRatio / 100));
      previewButton.style.setProperty("--button-radius", state.borderRadius + "px");
      previewButton.style.setProperty("--ring-thickness", state.ringThickness + "px");
      previewButton.style.setProperty("--ring-color", state.ringColor);
      previewButton.style.setProperty("--button-fill", fill);
      previewButton.style.setProperty("--button-color", state.buttonColor);
      previewButton.style.setProperty("--button-ink", ink);
      previewButton.style.setProperty("--label-weight", String(state.textWeight));
    }
    if (previewLabel) {
      previewLabel.textContent = state.buttonText.trim() === "" ? defaults.buttonText : state.buttonText;
    }

    if (buttonHousing) {
      buttonHousing.style.setProperty("--button-radius", state.borderRadius + "px");
      buttonHousing.style.setProperty("--button-depth", state.depth + "px");
      buttonHousing.style.setProperty("--button-shade", toHex(shade));
      buttonHousing.style.setProperty("--button-deep-shadow", toHex(deepShadow));
    }

    buttonLabel.textContent = state.buttonText.trim() === "" ? defaults.buttonText : state.buttonText;
  }

  function renderControls() {
    colorPicker.value = state.buttonColor;
    colorValue.textContent = state.buttonColor;
    labelInput.value = state.buttonText === defaults.buttonText ? "" : state.buttonText;
    sizeSlider.value = String(state.buttonSize);
    sizeValue.textContent = state.buttonSize + "px";
    radiusSlider.value = String(state.borderRadius);
    radiusValue.textContent = getRadiusLabel();
    depthSlider.value = String(state.depth);
    depthValue.textContent = state.depth + "px";
    setControlValue("ratio-slider", state.buttonRatio);
    setOutputText("ratio-value", (state.buttonRatio / 100).toFixed(2));
    setControlValue("ring-slider", state.ringThickness);
    setOutputText("ring-value", state.ringThickness + "px");
    setControlValue("fill-mode", state.fillMode);
    setControlValue("gradient-picker", state.gradientColor);
    setOutputText("gradient-value", state.gradientColor);
    setControlValue("angle-slider", state.gradientAngle);
    setOutputText("angle-value", state.gradientAngle + "°");
    setControlValue("ring-color", state.ringColor);
    setControlValue("glow-color", state.glowColor);
    setControlValue("glow-slider", state.glowStrength);
    setOutputText("glow-value", state.glowStrength + "%");
    if (state.bgColor1) setControlValue("bg-color-1", state.bgColor1);
    if (state.bgColor2) setControlValue("bg-color-2", state.bgColor2);
    setControlValue("label-color-mode", state.labelColorMode);
    setControlValue("label-color", state.labelColor);
    setControlValue("text-size-slider", state.textSize);
    setOutputText("text-size-value", state.textSize + "%");
    setControlValue("text-weight", String(state.textWeight));
    setControlValue("label-font", state.labelFont);
    setControlValue("travel-slider", state.travelSpeed);
    setOutputText("travel-value", state.travelSpeed + "%");
    setControlValue("spring-slider", state.springiness);
    setOutputText("spring-value", state.springiness + "%");
    setControlValue("intensity-slider", state.effectIntensity);
    setOutputText("intensity-value", state.effectIntensity + "%");
    setControlValue("particle-color", state.particleColor);
    setControlValue("particle-count", state.particleCount);
    setOutputText("particle-count-value", String(state.particleCount));
    setControlValue("volume-slider", state.soundVolume);
    setOutputText("volume-value", state.soundVolume + "%");
    setControlValue("pitch-slider", state.soundPitch);
    setOutputText("pitch-value", state.soundPitch + "%");
    setControlValue("haptic-strength", state.hapticStrength);
    var shareScene = document.getElementById("share-scene");
    if (shareScene) shareScene.checked = Boolean(state.shareScene);
    soundSelect.value = state.sound;
    hapticsToggle.checked = state.hapticStrength !== "off";
    effectSelect.value = state.effect;
    backgroundSelect.value = state.background;
    animationSetting.value = state.animationsReduced ? "reduced" : "full";
    updateSelectedControls();
  }

  function renderCount() {
    var text = state.pressCount.toLocaleString();
    var now = Date.now();
    var rapidBurst = pressCount._lastRenderAt && now - pressCount._lastRenderAt < 180;
    pressCount._lastRenderAt = now;
    if (shouldReduceMotion() || rapidBurst) {
      if (pressCount._rollTimer) {
        window.clearTimeout(pressCount._rollTimer);
        pressCount._rollTimer = null;
      }
      pressCount.setAttribute("data-value", text);
      pressCount.textContent = text;
      return;
    }

    var previous = pressCount.getAttribute("data-value") || "";
    pressCount.setAttribute("data-value", text);
    pressCount.textContent = "";
    if (pressCount._rollTimer) {
      window.clearTimeout(pressCount._rollTimer);
    }

    for (var index = 0; index < text.length; index += 1) {
      var character = text.charAt(index);
      if (character < "0" || character > "9") {
        var sep = document.createElement("span");
        sep.className = "counter-sep";
        sep.textContent = character;
        pressCount.appendChild(sep);
        continue;
      }

      var digit = document.createElement("span");
      digit.className = "counter-digit";
      var track = document.createElement("span");
      track.className = "counter-digit-track";
      var from = previous.length === text.length ? previous.charAt(index) : character;
      if (from < "0" || from > "9") {
        from = character;
      }
      var start = Number(from);
      var end = Number(character);
      var steps = start <= end ? end - start : 10 - start + end;
      for (var step = 0; step <= steps; step += 1) {
        var cell = document.createElement("span");
        cell.textContent = String((start + step) % 10);
        track.appendChild(cell);
      }
      digit.appendChild(track);
      pressCount.appendChild(digit);
      if (steps > 0) {
        void track.offsetWidth;
        track.style.transform = "translateY(-" + steps + "em)";
      }
    }

    pressCount._rollTimer = window.setTimeout(function () {
      pressCount.textContent = text;
      pressCount._rollTimer = null;
    }, 180);
  }

  function announceCount() {
    if (!pressCountLive) {
      return;
    }
    if (countAnnounceTimer) {
      window.clearTimeout(countAnnounceTimer);
    }
    countAnnounceTimer = window.setTimeout(function () {
      pressCountLive.textContent = state.pressCount.toLocaleString() + " presses";
      countAnnounceTimer = null;
    }, 800);
  }

  function renderMotion() {
    document.documentElement.classList.toggle("animations-reduced", shouldReduceMotion());
  }

  function renderEnvironment() {
    document.body.dataset.background = state.background;
    document.body.dataset.mode = state.mode;
  }

  function renderModeUI() {
    var modeCards = document.querySelectorAll(".mode-card[data-mode]");
    for (var index = 0; index < modeCards.length; index += 1) {
      modeCards[index].setAttribute("aria-pressed", String(modeCards[index].getAttribute("data-mode") === state.mode));
    }

    if (modeChipLabel) {
      modeChipLabel.textContent = state.mode.charAt(0).toUpperCase() + state.mode.slice(1);
    }

    if (state.mode !== "rapid") {
      stopRapidTimer();
      rapid.running = false;
      rapid.count = 0;
      rapid.startTime = 0;
    }

    if (modeChip) {
      modeChip.setAttribute("aria-label", "Mode: " + state.mode + ". Open modes panel");
    }
  }

  function renderStats() {
    if (stats.date !== todayKey()) {
      stats.date = todayKey();
      stats.today = 0;
      saveStats();
    }

    if (statTotal) statTotal.textContent = state.pressCount.toLocaleString();
    if (statToday) statToday.textContent = stats.today.toLocaleString();
    if (statSession) statSession.textContent = session.count.toLocaleString();
    if (statStreak) statStreak.textContent = stats.bestStreak.toLocaleString();
    if (statFastest) statFastest.textContent = stats.fastest10 ? (stats.fastest10 / 1000).toFixed(2) + "s" : "—";
    if (statRapid) statRapid.textContent = stats.rapidBest ? (stats.rapidBest / 1000).toFixed(2) + "s" : "—";
    var daily = document.getElementById("stat-daily");
    if (daily) daily.textContent = String(stats.dailyStreak || 0);
    renderWeekChart();
    renderGoal();
  }

  function renderWeekChart() {
    var chart = document.getElementById("week-chart");
    if (!chart) return;
    chart.textContent = "";
    var max = 1;
    var days = [];
    for (var offset = 6; offset >= 0; offset -= 1) {
      var key = shiftDateKey(todayKey(), -offset);
      var count = key === stats.date ? stats.today : (stats.history[key] || 0);
      days.push({ key: key, count: count });
      if (count > max) max = count;
    }
    for (var index = 0; index < days.length; index += 1) {
      var bar = document.createElement("div");
      bar.className = "week-bar";
      var fill = document.createElement("span");
      fill.style.height = Math.max(4, Math.round((days[index].count / max) * 64)) + "px";
      fill.title = days[index].count + " presses";
      var label = document.createElement("small");
      label.textContent = days[index].key.slice(8);
      bar.appendChild(fill);
      bar.appendChild(label);
      chart.appendChild(bar);
    }
  }

  function renderGoal() {
    var fill = document.getElementById("goal-bar-fill");
    var status = document.getElementById("goal-status");
    var slider = document.getElementById("session-goal");
    var output = document.getElementById("session-goal-value");
    if (slider) slider.value = String(sessionGoal);
    if (output) output.textContent = String(sessionGoal);
    var ratio = Math.min(1, session.count / sessionGoal);
    if (fill) fill.style.width = Math.round(ratio * 100) + "%";
    if (status) status.textContent = session.count + " / " + sessionGoal + " this session";
  }

  function renderAchievements() {
    if (!achievementList) {
      return;
    }
    if (!achievementList.childElementCount) {
      for (var def = 0; def < ACHIEVEMENTS.length; def += 1) {
        var item = document.createElement("li");
        item.className = "achievement";
        item.setAttribute("data-achievement", ACHIEVEMENTS[def].id);

        var badge = document.createElement("span");
        badge.className = "achievement-badge";
        badge.setAttribute("aria-hidden", "true");
        badge.innerHTML = '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 3.5l2.5 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9l-5.2 2.7 1.1-5.8L3.6 9.7l5.9-.8z"></path></svg>';

        var copy = document.createElement("div");
        copy.className = "achievement-copy";
        var title = document.createElement("h3");
        title.textContent = ACHIEVEMENTS[def].name;
        var desc = document.createElement("p");
        desc.textContent = ACHIEVEMENTS[def].desc;
        var progress = document.createElement("div");
        progress.className = "achievement-progress";
        progress.appendChild(document.createElement("span"));
        copy.appendChild(title);
        copy.appendChild(desc);
        copy.appendChild(progress);
        item.appendChild(badge);
        item.appendChild(copy);
        achievementList.appendChild(item);
      }
    }

    var items = achievementList.querySelectorAll(".achievement");
    for (var index = 0; index < items.length; index += 1) {
      var id = items[index].getAttribute("data-achievement");
      items[index].classList.toggle("is-unlocked", Boolean(achievements[id]));
      var fill = items[index].querySelector(".achievement-progress span");
      if (fill) {
        fill.style.width = Math.round(achievementProgress(id) * 100) + "%";
      }
    }
  }

  function achievementProgress(id) {
    if (achievements[id]) return 1;
    if (id === "first_press") return Math.min(1, state.pressCount / 1);
    if (id === "presses_100") return Math.min(1, state.pressCount / 100);
    if (id === "presses_1000") return Math.min(1, state.pressCount / 1000);
    if (id === "presses_10000") return Math.min(1, state.pressCount / 10000);
    if (id === "presses_100000") return Math.min(1, state.pressCount / 100000);
    if (id === "button_addict") return Math.min(1, stats.today / 1000);
    if (id === "curious") {
      var opened = 0;
      for (var index = 0; index < PANEL_IDS.length; index += 1) {
        if (openedPanels[PANEL_IDS[index]]) opened += 1;
      }
      return opened / PANEL_IDS.length;
    }
    return 0;
  }

  function shouldReduceMotion() {
    return state.animationsReduced || Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function getRadiusLabel() {
    if (state.borderRadius >= state.buttonSize / 2) {
      return "Pill";
    }
    return state.borderRadius + "px";
  }

  function updateSelectedControls() {
    var swatches = document.querySelectorAll("[data-color]");
    var radiusPresets = document.querySelectorAll("[data-radius]");
    var buttonPresets = document.querySelectorAll("[data-preset]");
    var index;

    for (index = 0; index < swatches.length; index += 1) {
      swatches[index].classList.toggle("is-selected", swatches[index].getAttribute("data-color").toUpperCase() === state.buttonColor);
    }

    for (index = 0; index < radiusPresets.length; index += 1) {
      radiusPresets[index].classList.toggle("is-selected", Number(radiusPresets[index].getAttribute("data-radius")) === state.borderRadius);
    }

    for (index = 0; index < buttonPresets.length; index += 1) {
      buttonPresets[index].classList.toggle("is-selected", buttonPresets[index].getAttribute("data-preset") === state.preset);
    }
  }

  function markCustom() {
    pushHistory();
    if (previewActive) {
      commitSharePreview();
    }
    if (state.preset !== "custom") {
      state.preset = "custom";
      savePreference("preset", state.preset);
    }
  }

  function bindThemeEvents() {
    for (var index = 0; index < themeToggles.length; index += 1) {
      themeToggles[index].addEventListener("click", function () {
        var themes = ["system", "light", "dark"];
        var currentIndex = themes.indexOf(state.theme);
        state.theme = themes[(currentIndex + 1) % themes.length];
        savePreference("theme", state.theme);
        renderTheme();
        if (!shouldReduceMotion()) {
          document.documentElement.classList.add("theme-crossfade");
          window.setTimeout(function () {
            document.documentElement.classList.remove("theme-crossfade");
          }, 340);
        }
      });
    }

    if (systemThemeQuery) {
      addMediaListener(systemThemeQuery, function () {
        if (state.theme === "system") {
          renderTheme();
        }
      });
    }

    if (reducedMotionQuery) {
      addMediaListener(reducedMotionQuery, renderMotion);
    }

    document.addEventListener("visibilitychange", function () {
      document.documentElement.classList.toggle("tab-hidden", document.hidden);
    });
    document.documentElement.classList.toggle("tab-hidden", document.hidden);

    var lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4);
    document.documentElement.classList.toggle("low-power", Boolean(lowPower));
  }

  function addMediaListener(query, listener) {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", listener);
    } else if (typeof query.addListener === "function") {
      query.addListener(listener);
    }
  }

  function bindCustomizationEvents() {
    colorPicker.addEventListener("input", function (event) {
      updateColor(event.target.value);
    });

    labelInput.addEventListener("input", function (event) {
      state.buttonText = event.target.value.slice(0, 20);
      if (state.buttonText.trim() === "") {
        state.buttonText = defaults.buttonText;
      }
      markCustom();
      savePreference("buttonText", state.buttonText);
      renderButton();
    });

    sizeSlider.addEventListener("input", function (event) {
      state.buttonSize = clamp(Math.round(Number(event.target.value)), 150, 400);
      markCustom();
      savePreference("buttonSize", state.buttonSize);
      renderButton();
      sizeValue.textContent = state.buttonSize + "px";
      radiusValue.textContent = getRadiusLabel();
      updateSelectedControls();
    });

    radiusSlider.addEventListener("input", function (event) {
      state.borderRadius = clamp(Math.round(Number(event.target.value)), 0, 200);
      markCustom();
      savePreference("borderRadius", state.borderRadius);
      renderButton();
      radiusValue.textContent = getRadiusLabel();
      updateSelectedControls();
    });

    depthSlider.addEventListener("input", function (event) {
      state.depth = clamp(Math.round(Number(event.target.value)), 2, 16);
      markCustom();
      savePreference("depth", state.depth);
      renderButton();
      depthValue.textContent = state.depth + "px";
    });

    document.querySelectorAll("[data-color]").forEach(function (swatch) {
      swatch.addEventListener("click", function () {
        updateColor(swatch.getAttribute("data-color"));
      });
    });

    document.querySelectorAll("[data-radius]").forEach(function (preset) {
      preset.addEventListener("click", function () {
        state.borderRadius = clamp(Number(preset.getAttribute("data-radius")), 0, 200);
        markCustom();
        savePreference("borderRadius", state.borderRadius);
        renderButton();
        renderControls();
      });
    });

    document.querySelectorAll("[data-preset]").forEach(function (presetButton) {
      presetButton.addEventListener("click", function () {
        applyPreset(presetButton.getAttribute("data-preset"));
      });
    });

    document.getElementById("reset-appearance").addEventListener("click", function () {
      pushHistory();
      for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
        state[APPEARANCE_KEYS[index]] = defaults[APPEARANCE_KEYS[index]];
      }
      saveAppearancePreferences();
      renderButton();
      renderControls();
      showStatus("Appearance reset");
    });
  }

  function applyPreset(id) {
    var preset = PRESETS[id];
    if (!preset) {
      return;
    }
    state.buttonColor = preset.buttonColor;
    state.buttonText = preset.buttonText;
    state.buttonSize = preset.buttonSize;
    state.borderRadius = preset.borderRadius;
    state.depth = preset.depth;
    state.buttonRatio = defaults.buttonRatio;
    state.ringThickness = defaults.ringThickness;
    state.fillMode = defaults.fillMode;
    state.gradientColor = defaults.gradientColor;
    state.glowColor = preset.buttonColor;
    state.preset = id;
    pushHistory();
    saveAppearancePreferences();
    savePreference("preset", state.preset);
    renderButton();
    renderControls();
    showStatus(id + " preset applied");
  }

  function updateColor(value) {
    if (!isHexColor(value)) {
      return;
    }
    state.buttonColor = value.toUpperCase();
    markCustom();
    savePreference("buttonColor", state.buttonColor);
    renderButton();
    colorPicker.value = state.buttonColor;
    colorValue.textContent = state.buttonColor;
    updateSelectedControls();
  }

  function snapshotAppearance() {
    var snapshot = {};
    for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
      snapshot[APPEARANCE_KEYS[index]] = state[APPEARANCE_KEYS[index]];
    }
    snapshot.theme = state.theme;
    snapshot.background = state.background;
    snapshot.effect = state.effect;
    snapshot.mode = state.mode;
    return snapshot;
  }

  function restoreAppearance(snapshot) {
    if (!snapshot) {
      return;
    }
    for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
      if (snapshot[APPEARANCE_KEYS[index]] != null) {
        state[APPEARANCE_KEYS[index]] = snapshot[APPEARANCE_KEYS[index]];
      }
    }
    if (snapshot.theme) state.theme = snapshot.theme;
    if (snapshot.background) state.background = snapshot.background;
    if (snapshot.effect) state.effect = snapshot.effect;
    if (snapshot.mode) state.mode = snapshot.mode;
  }

  function appearancesMatch(first, second) {
    for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
      var key = APPEARANCE_KEYS[index];
      if (key === "preset") continue;
      var left = first[key] == null ? defaults[key] : first[key];
      var right = second[key] == null ? defaults[key] : second[key];
      if (String(left) !== String(right)) {
        return false;
      }
    }
    if (first.theme && second.theme && first.theme !== second.theme) return false;
    if (first.background && second.background && first.background !== second.background) return false;
    if (first.effect && second.effect && first.effect !== second.effect) return false;
    if (first.mode && second.mode && first.mode !== second.mode) return false;
    return true;
  }

  function saveAppearancePreferences() {
    if (previewActive) {
      commitSharePreview();
    }
    for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
      savePreference(APPEARANCE_KEYS[index], state[APPEARANCE_KEYS[index]]);
    }
    savePreference("hapticsEnabled", state.hapticStrength !== "off");
    state.hapticsEnabled = state.hapticStrength !== "off";
  }

  function setControlValue(id, value) {
    var element = document.getElementById(id);
    if (element) element.value = String(value);
  }

  function setOutputText(id, value) {
    var element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function pushHistory() {
    if (historyLock) return;
    undoStack.push(snapshotAppearance());
    if (undoStack.length > 40) undoStack.shift();
    redoStack = [];
  }

  function parseSharedColor(value) {
    if (!value) {
      return null;
    }
    var raw = String(value).trim().toLowerCase();
    if (NAMED_COLORS[raw]) {
      return NAMED_COLORS[raw].toUpperCase();
    }
    if (/^[0-9a-f]{6}$/.test(raw)) {
      return ("#" + raw).toUpperCase();
    }
    if (/^[0-9a-f]{3}$/.test(raw)) {
      return ("#" + raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2]).toUpperCase();
    }
    if (raw.charAt(0) === "#" && isHexColor(raw)) {
      return raw.toUpperCase();
    }
    return null;
  }

  function decodeShareValue(value, fromHash) {
    var text = String(value == null ? "" : value);
    if (!fromHash) {
      return text;
    }
    try {
      return decodeURIComponent(text.replace(/\+/g, " "));
    } catch (error) {
      return text;
    }
  }

  function applyParam(target, key, value, fromHash) {
    if (value == null || value === "") {
      return false;
    }

    if (key === "color" || key === "c") {
      var hex = parseSharedColor(decodeShareValue(value, fromHash));
      if (hex) {
        target.buttonColor = hex;
        return true;
      }
      return false;
    }

    if (key === "label" || key === "t") {
      var text = decodeShareValue(value, fromHash).slice(0, 20);
      if (text.trim() !== "") {
        target.buttonText = text;
        return true;
      }
      return false;
    }

    if (key === "size" || key === "s") {
      var size = Math.round(Number(decodeShareValue(value, fromHash)));
      if (Number.isFinite(size)) {
        target.buttonSize = clamp(size, 150, 400);
        return true;
      }
    }

    if (key === "radius" || key === "r") {
      var radius = Math.round(Number(decodeShareValue(value, fromHash)));
      if (Number.isFinite(radius)) {
        target.borderRadius = clamp(radius, 0, 200);
        return true;
      }
    }

    if (key === "depth" || key === "d") {
      var depth = Math.round(Number(decodeShareValue(value, fromHash)));
      if (Number.isFinite(depth)) {
        target.depth = clamp(depth, 2, 16);
        return true;
      }
    }

    var decoded = decodeShareValue(value, fromHash);
    var numeric = Math.round(Number(decoded));
    var extras = {
      ratio: ["buttonRatio", 70, 140],
      ring: ["ringThickness", 0, 16],
      angle: ["gradientAngle", 0, 360],
      glowStrength: ["glowStrength", 0, 100],
      textSize: ["textSize", 70, 140],
      travel: ["travelSpeed", 50, 160],
      spring: ["springiness", 0, 160],
      intensity: ["effectIntensity", 0, 160],
      pcount: ["particleCount", 0, 16],
      volume: ["soundVolume", 0, 100],
      pitch: ["soundPitch", 60, 160]
    };
    if (extras[key] && Number.isFinite(numeric)) {
      target[extras[key][0]] = clamp(numeric, extras[key][1], extras[key][2]);
      return true;
    }

    if ((key === "color2" || key === "ringColor" || key === "glow" || key === "bg1" || key === "bg2" || key === "ink" || key === "pcolor") && parseSharedColor(decoded)) {
      var colorKey = { color2: "gradientColor", ringColor: "ringColor", glow: "glowColor", bg1: "bgColor1", bg2: "bgColor2", ink: "labelColor", pcolor: "particleColor" }[key];
      target[colorKey] = parseSharedColor(decoded);
      return true;
    }
    if (key === "fill" && FILL_OPTIONS.indexOf(decoded) !== -1) {
      target.fillMode = decoded;
      return true;
    }
    if (key === "inkMode" && (decoded === "auto" || decoded === "manual")) {
      target.labelColorMode = decoded;
      return true;
    }
    if (key === "weight" && WEIGHT_OPTIONS.indexOf(numeric) !== -1) {
      target.textWeight = numeric;
      return true;
    }
    if (key === "font" && FONT_OPTIONS.indexOf(decoded) !== -1) {
      target.labelFont = decoded;
      return true;
    }
    if (key === "haptic" && HAPTIC_OPTIONS.indexOf(decoded) !== -1) {
      target.hapticStrength = decoded;
      return true;
    }
    if (key === "theme" && (decoded === "system" || decoded === "light" || decoded === "dark")) {
      target.theme = decoded;
      return true;
    }
    if (key === "background" && BACKGROUND_OPTIONS.indexOf(decoded) !== -1) {
      target.background = decoded;
      return true;
    }
    if (key === "effect" && EFFECT_OPTIONS.indexOf(decoded) !== -1) {
      target.effect = decoded;
      return true;
    }
    if (key === "mode" && MODE_OPTIONS.indexOf(decoded) !== -1) {
      target.mode = decoded;
      return true;
    }

    return false;
  }

  function readShareFields() {
    var fields = {};
    var found = false;
    var hash = window.location.hash;
    var index;
    var separator;
    var key;
    var value;

    if (hash && hash.length > 2) {
      var pairs = hash.slice(1).split("&");
      for (index = 0; index < pairs.length; index += 1) {
        separator = pairs[index].indexOf("=");
        if (separator < 1) {
          continue;
        }
        key = pairs[index].slice(0, separator);
        value = pairs[index].slice(separator + 1);
        if (applyParam(fields, key, value, true)) {
          found = true;
        }
      }
    }

    var search = window.location.search || "";
    if (search.length > 1) {
      try {
        var params = new URLSearchParams(search);
        params.forEach(function (value, paramKey) {
          if (applyParam(fields, paramKey, value, false)) {
            found = true;
          }
        });
      } catch (error) {
        // Ignore malformed query strings.
      }
    }

    return found ? fields : null;
  }

  function appearanceFromShare(fields) {
    var appearance = {};
    for (var index = 0; index < APPEARANCE_KEYS.length; index += 1) {
      var key = APPEARANCE_KEYS[index];
      appearance[key] = fields[key] == null || fields[key] === "" && key !== "bgColor1" && key !== "bgColor2" ? defaults[key] : fields[key];
    }
    if (fields.buttonColor) appearance.buttonColor = fields.buttonColor;
    if (fields.buttonText) appearance.buttonText = fields.buttonText;
    appearance.preset = "custom";
    appearance.theme = fields.theme || null;
    appearance.background = fields.background || null;
    appearance.effect = fields.effect || null;
    appearance.mode = fields.mode || null;
    return appearance;
  }

  function applyAppearanceFields(appearance) {
    restoreAppearance(appearance);
    state.preset = appearance.preset || "custom";
    if (appearance.theme) state.theme = appearance.theme;
    if (appearance.background) state.background = appearance.background;
    if (appearance.effect) state.effect = appearance.effect;
    if (appearance.mode) state.mode = appearance.mode;
  }

  function beginSharePreviewFromUrl() {
    var fields = readShareFields();
    if (!fields) {
      return;
    }

    var incoming = appearanceFromShare(fields);
    var current = snapshotAppearance();
    if (appearancesMatch(incoming, current)) {
      clearShareParams();
      return;
    }

    savedAppearance = current;
    previewActive = true;
    applyAppearanceFields(incoming);
    showSharePreview();
  }

  function showSharePreview() {
    if (sharePreview) {
      sharePreview.hidden = false;
    }
  }

  function hideSharePreview() {
    if (sharePreview) {
      sharePreview.hidden = true;
    }
  }

  function clearShareParams() {
    try {
      var nextUrl = window.location.pathname + (window.location.search ? "" : "");
      if (window.location.protocol === "file:") {
        nextUrl = window.location.href.split("#")[0].split("?")[0];
      } else {
        nextUrl = window.location.pathname;
      }
      if (window.location.search || window.location.hash) {
        window.history.replaceState(null, "", nextUrl);
      }
    } catch (error) {
      // file:// or restricted history access: leave the address as-is.
    }
  }

  function commitSharePreview() {
    if (!previewActive) {
      return;
    }
    previewActive = false;
    savedAppearance = null;
    hideSharePreview();
    clearShareParams();
    savePreference("buttonColor", state.buttonColor);
    savePreference("buttonText", state.buttonText);
    savePreference("buttonSize", state.buttonSize);
    savePreference("borderRadius", state.borderRadius);
    saveAppearancePreferences();
    savePreference("preset", state.preset);
    if (state.theme) savePreference("theme", state.theme);
    if (state.background) savePreference("background", state.background);
    if (state.effect) savePreference("effect", state.effect);
    if (state.mode) savePreference("mode", state.mode);
  }

  function keepSavedAppearance() {
    if (!previewActive) {
      return;
    }
    restoreAppearance(savedAppearance);
    previewActive = false;
    savedAppearance = null;
    hideSharePreview();
    clearShareParams();
    renderAll();
  }

  function buildShareSearch() {
    var parts = [
      "color=" + state.buttonColor.slice(1).toLowerCase(),
      "label=" + encodeURIComponent(state.buttonText),
      "size=" + state.buttonSize,
      "radius=" + state.borderRadius,
      "depth=" + state.depth
    ];
    function add(name, value, fallback) {
      if (String(value) !== String(fallback) && value !== "" && value != null) {
        parts.push(name + "=" + encodeURIComponent(value));
      }
    }
    add("ratio", state.buttonRatio, defaults.buttonRatio);
    add("ring", state.ringThickness, defaults.ringThickness);
    add("fill", state.fillMode, defaults.fillMode);
    add("color2", state.gradientColor.slice(1).toLowerCase(), defaults.gradientColor.slice(1).toLowerCase());
    add("angle", state.gradientAngle, defaults.gradientAngle);
    add("ringColor", state.ringColor.slice(1).toLowerCase(), defaults.ringColor.slice(1).toLowerCase());
    add("glow", state.glowColor.slice(1).toLowerCase(), defaults.glowColor.slice(1).toLowerCase());
    add("glowStrength", state.glowStrength, defaults.glowStrength);
    add("bg1", state.bgColor1 ? state.bgColor1.slice(1).toLowerCase() : "", "");
    add("bg2", state.bgColor2 ? state.bgColor2.slice(1).toLowerCase() : "", "");
    add("inkMode", state.labelColorMode, defaults.labelColorMode);
    add("ink", state.labelColor.slice(1).toLowerCase(), defaults.labelColor.slice(1).toLowerCase());
    add("textSize", state.textSize, defaults.textSize);
    add("weight", state.textWeight, defaults.textWeight);
    add("font", state.labelFont, defaults.labelFont);
    add("travel", state.travelSpeed, defaults.travelSpeed);
    add("spring", state.springiness, defaults.springiness);
    add("intensity", state.effectIntensity, defaults.effectIntensity);
    add("pcolor", state.particleColor.slice(1).toLowerCase(), defaults.particleColor.slice(1).toLowerCase());
    add("pcount", state.particleCount, defaults.particleCount);
    add("volume", state.soundVolume, defaults.soundVolume);
    add("pitch", state.soundPitch, defaults.soundPitch);
    add("haptic", state.hapticStrength, defaults.hapticStrength);
    if (state.shareScene) {
      parts.push("theme=" + state.theme);
      parts.push("background=" + state.background);
      parts.push("effect=" + state.effect);
      parts.push("mode=" + state.mode);
    }
    return "?" + parts.join("&");
  }

  function buildShareUrl() {
    var href = window.location.href.split("#")[0].split("?")[0];
    return href + buildShareSearch();
  }

  function showShareFallback(url) {
    if (!shareFallbackWrap || !shareFallback) {
      return;
    }
    shareFallbackWrap.hidden = false;
    shareFallback.value = url;
    shareFallback.focus();
    shareFallback.select();
  }

  function bindShareEvents() {
    if (shareApplyButton) {
      shareApplyButton.addEventListener("click", function () {
        commitSharePreview();
        showStatus("Shared look applied");
      });
    }

    if (shareKeepButton) {
      shareKeepButton.addEventListener("click", function () {
        keepSavedAppearance();
        showStatus("Kept your button");
      });
    }

    if (copyLinkButton) {
      copyLinkButton.addEventListener("click", function () {
        var url = buildShareUrl();
        var showFeedback = function (message) {
          copyLinkButton.textContent = message;
          copyLinkButton.classList.toggle("is-copied", message === "Link copied");
          if (copyFeedbackTimer) {
            window.clearTimeout(copyFeedbackTimer);
          }
          copyFeedbackTimer = window.setTimeout(function () {
            copyLinkButton.textContent = "Copy link";
            copyLinkButton.classList.remove("is-copied");
            copyFeedbackTimer = null;
          }, 1800);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(url).then(function () {
            if (shareFallbackWrap) {
              shareFallbackWrap.hidden = true;
            }
            showFeedback("Link copied");
          }, function () {
            showShareFallback(url);
            showFeedback("Copy the link below");
          });
        } else {
          showShareFallback(url);
          showFeedback("Copy the link below");
        }
      });
    }

    window.addEventListener("hashchange", function () {
      beginSharePreviewFromUrl();
      renderButton();
      renderControls();
    });
  }

  function bindSettingsEvents() {
    soundSelect.addEventListener("change", function () {
      state.sound = SOUND_OPTIONS.indexOf(soundSelect.value) !== -1 ? soundSelect.value : defaults.sound;
      savePreference("sound", state.sound);
      if (state.sound !== "muted") {
        playPressSound();
      }
    });

    hapticsToggle.addEventListener("change", function () {
      state.hapticsEnabled = hapticsToggle.checked;
      state.hapticStrength = hapticsToggle.checked ? (state.hapticStrength === "strong" ? "strong" : "light") : "off";
      savePreference("hapticsEnabled", state.hapticsEnabled);
      savePreference("hapticStrength", state.hapticStrength);
    });

    effectSelect.addEventListener("change", function () {
      state.effect = EFFECT_OPTIONS.indexOf(effectSelect.value) !== -1 ? effectSelect.value : defaults.effect;
      savePreference("effect", state.effect);
    });

    backgroundSelect.addEventListener("change", function () {
      state.background = BACKGROUND_OPTIONS.indexOf(backgroundSelect.value) !== -1 ? backgroundSelect.value : defaults.background;
      savePreference("background", state.background);
      renderEnvironment();
    });

    animationSetting.addEventListener("change", function () {
      state.animationsReduced = animationSetting.value === "reduced";
      savePreference("animationsReduced", state.animationsReduced);
      renderMotion();
    });

    resetEverythingButton.addEventListener("click", function () {
      resetEverythingButton.hidden = true;
      resetConfirm.hidden = false;
      resetConfirmButton.focus();
    });

    resetCancelButton.addEventListener("click", hideResetConfirm);

    resetConfirmButton.addEventListener("click", function () {
      performFullReset();
      hideResetConfirm();
      resetEverythingButton.focus();
    });
  }

  function hideResetConfirm() {
    resetConfirm.hidden = true;
    resetEverythingButton.hidden = false;
  }

  function performFullReset() {
    clearStorage();
    state = copyDefaults();

    if (!supportsHaptics) {
      state.hapticsEnabled = false;
    }
    if (typeof AudioContextConstructor !== "function") {
      state.sound = "muted";
    }

    stats = {
      date: todayKey(),
      today: 0,
      bestStreak: 0,
      fastest10: null,
      rapidBest: null,
      dailyStreak: 0,
      lastActiveDate: "",
      history: {}
    };
    sessionGoal = 50;
    goalCelebrated = false;
    achievements = {};
    session.count = 0;
    session.streak = 0;
    session.lastPressAt = 0;
    session.pressTimes = [];
    openedPanels = {};
    customPresets = [];
    undoStack = [];
    redoStack = [];
    resetRapid();

    previewActive = false;
    savedAppearance = null;
    hideSharePreview();
    renderAll();
    clearShareParams();
    showStatus("Everything reset");
  }

  function bindPanelEvents() {
    panelTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var panel = document.getElementById(trigger.getAttribute("data-panel"));
        if (panel) {
          openPanel(panel);
        }
      });
    });

    document.querySelectorAll("[data-close-panel]").forEach(function (closeButton) {
      closeButton.addEventListener("click", closePanel);
    });

    panelOverlay.addEventListener("click", closePanel);

    document.querySelectorAll(".panel").forEach(function (panel) {
      panel.addEventListener("touchstart", function (event) {
        if (window.matchMedia && window.matchMedia("(min-width: 640px)").matches) {
          return;
        }
        if (!event.changedTouches.length) {
          return;
        }
        swipePanel = panel;
        swipeStartY = event.changedTouches[0].clientY;
      }, { passive: true });

      panel.addEventListener("touchend", function (event) {
        if (swipePanel !== panel || !event.changedTouches.length) {
          return;
        }
        var delta = event.changedTouches[0].clientY - swipeStartY;
        swipePanel = null;
        if (delta > 72 && panel.scrollTop <= 0) {
          closePanel();
        }
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!activePanel) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        if (!resetConfirm.hidden) {
          hideResetConfirm();
        }
        closePanel();
        return;
      }

      if (event.key === "Tab") {
        trapPanelFocus(event);
      }
    });
  }

  function setBackgroundInert(inert) {
    var regions = [
      document.querySelector(".site-header"),
      document.querySelector(".header-menu"),
      document.querySelector(".bottom-nav"),
      document.querySelector(".stage"),
      document.getElementById("share-preview"),
      document.querySelector(".backdrop")
    ];
    for (var index = 0; index < regions.length; index += 1) {
      if (!regions[index]) {
        continue;
      }
      if (inert) {
        regions[index].setAttribute("inert", "");
      } else {
        regions[index].removeAttribute("inert");
      }
    }
  }

  function openPanel(panel) {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    var opener = document.activeElement;
    if (activePanel && activePanel !== panel) {
      panelStack.push({
        panel: activePanel,
        focus: opener
      });
    } else if (!activePanel) {
      panelStack = [];
      panelReturnFocus = opener;
    }

    document.querySelectorAll(".panel").forEach(function (otherPanel) {
      if (otherPanel !== panel) {
        otherPanel.classList.remove("is-open");
        otherPanel.hidden = true;
        otherPanel.setAttribute("aria-hidden", "true");
      }
    });

    activePanel = panel;
    lastFocusedElement = opener;
    panel.hidden = false;
    panel.setAttribute("aria-hidden", "false");
    panelOverlay.hidden = false;
    document.body.classList.add("panel-open");
    setBackgroundInert(true);
    updateTriggerStates();

    openedPanels[panel.id] = true;
    saveOpenedPanels();
    evaluateAchievements();

    if (panel.id === "stats-panel") {
      renderStats();
    }
    if (panel.id === "achievements-panel") {
      renderAchievements();
    }

    var focusTargets = getFocusableElements(panel);
    if (focusTargets.length) {
      focusTargets[0].focus();
    }

    window.requestAnimationFrame(function () {
      panelOverlay.classList.add("is-open");
      panel.classList.add("is-open");
    });
  }

  function closePanel() {
    if (!activePanel) {
      return;
    }

    var panel = activePanel;
    var previous = panelStack.pop();
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    panel.hidden = true;

    if (previous && previous.panel) {
      activePanel = previous.panel;
      lastFocusedElement = previous.focus;
      previous.panel.hidden = false;
      previous.panel.setAttribute("aria-hidden", "false");
      previous.panel.classList.add("is-open");
      panelOverlay.hidden = false;
      document.body.classList.add("panel-open");
      setBackgroundInert(true);
      updateTriggerStates();
      if (previous.panel.id === "stats-panel") {
        renderStats();
      }
      var restore = previous.focus && previous.panel.contains(previous.focus) ? previous.focus : getFocusableElements(previous.panel)[0];
      if (restore && typeof restore.focus === "function") {
        restore.focus();
      }
      return;
    }

    activePanel = null;
    lastFocusedElement = null;
    panelOverlay.classList.remove("is-open");
    updateTriggerStates();

    closeTimer = window.setTimeout(function () {
      panelOverlay.hidden = true;
      document.body.classList.remove("panel-open");
      setBackgroundInert(false);
      closeTimer = null;
      if (homeButton && !activePanel) {
        homeButton.classList.add("is-active");
        homeButton.setAttribute("aria-current", "page");
      }
    }, 280);

    var focusTarget = panelReturnFocus;
    panelReturnFocus = null;
    if (focusTarget && typeof focusTarget.focus === "function") {
      focusTarget.focus();
    }
  }

  function updateTriggerStates() {
    panelTriggers.forEach(function (trigger) {
      trigger.setAttribute("aria-expanded", String(Boolean(activePanel && trigger.getAttribute("data-panel") === activePanel.id)));
    });
  }

  function getFocusableElements(container) {
    var selector = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])";
    return Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (element) {
      return !element.hidden && !element.closest("[hidden]") && element.getAttribute("aria-hidden") !== "true";
    });
  }

  function trapPanelFocus(event) {
    var focusTargets = getFocusableElements(activePanel);
    if (!focusTargets.length) {
      event.preventDefault();
      return;
    }

    var first = focusTargets[0];
    var last = focusTargets[focusTargets.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function isTextInputElement(element) {
    if (!element || element === document.body) {
      return false;
    }
    var tag = element.tagName;
    if (element.isContentEditable) {
      return true;
    }
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  }

  function isInteractiveElement(element) {
    if (!element || element === document.body || element === document.documentElement) {
      return false;
    }
    var tag = element.tagName;
    return tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || isTextInputElement(element);
  }

  function isActivationKey(key) {
    return key === "Enter" || key === " " || key === "Spacebar" || key === "Space";
  }

  function bindKeyboardEvents() {
    document.addEventListener("keydown", function (event) {
      if (!isActivationKey(event.key)) {
        return;
      }
      if (activePanel || isTextInputElement(document.activeElement)) {
        return;
      }
      if (document.activeElement !== pressButton && isInteractiveElement(document.activeElement)) {
        return;
      }
      if (event.repeat || activePress) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      beginPress("keyboard", event.key);
    });

    document.addEventListener("keyup", function (event) {
      if (!isActivationKey(event.key)) {
        return;
      }
      if (activePress && activePress.source === "keyboard") {
        event.preventDefault();
        finishPress(false);
      }
    });
  }

  function bindPressEvents() {
    if (supportsPointerEvents) {
      pressButton.addEventListener("pointerdown", handlePointerDown);
      pressButton.addEventListener("pointerup", handlePointerUp);
      pressButton.addEventListener("pointercancel", handlePointerCancel);
      pressButton.addEventListener("pointerleave", handlePointerLeave);
    } else {
      pressButton.addEventListener("mousedown", handleMouseDown);
      pressButton.addEventListener("mouseup", handleMouseUp);
      pressButton.addEventListener("mouseleave", handleMouseLeave);
      pressButton.addEventListener("touchstart", handleTouchStart, { passive: false });
      pressButton.addEventListener("touchend", handleTouchEnd, { passive: false });
      pressButton.addEventListener("touchcancel", handleTouchCancel, { passive: false });
    }

    pressButton.addEventListener("keydown", handleButtonKeyDown);
    pressButton.addEventListener("keyup", handleButtonKeyUp);
    pressButton.addEventListener("click", handleClickFallback);
    window.addEventListener("blur", cancelActivePress);
  }

  function handlePointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    if (activePress) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    beginPress("pointer", event.pointerId);
    if (event.pointerType !== "mouse" && typeof pressButton.setPointerCapture === "function") {
      try {
        pressButton.setPointerCapture(event.pointerId);
      } catch (error) {
        // Some older touch implementations do not expose pointer capture.
      }
    }
  }

  function handlePointerUp(event) {
    if (activePress && activePress.source === "pointer" && activePress.id === event.pointerId) {
      event.preventDefault();
      finishPress(false);
    }
  }

  function handlePointerCancel(event) {
    if (activePress && activePress.source === "pointer" && activePress.id === event.pointerId) {
      event.preventDefault();
      finishPress(true);
    }
  }

  function handlePointerLeave(event) {
    if (event.pointerType === "mouse" && activePress && activePress.source === "pointer" && activePress.id === event.pointerId) {
      finishPress(true);
    }
  }

  function handleMouseDown(event) {
    if (event.button !== 0 || activePress) {
      return;
    }
    event.preventDefault();
    beginPress("mouse", "mouse");
  }

  function handleMouseUp(event) {
    if (event.button === 0 && activePress && activePress.source === "mouse") {
      event.preventDefault();
      finishPress(false);
    }
  }

  function handleMouseLeave() {
    if (activePress && activePress.source === "mouse") {
      finishPress(true);
    }
  }

  function handleTouchStart(event) {
    if (activePress || !event.changedTouches.length) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    beginPress("touch", event.changedTouches[0].identifier);
  }

  function handleTouchEnd(event) {
    if (!activePress || activePress.source !== "touch") {
      return;
    }
    for (var index = 0; index < event.changedTouches.length; index += 1) {
      if (event.changedTouches[index].identifier === activePress.id) {
        event.preventDefault();
        finishPress(false);
        return;
      }
    }
  }

  function handleTouchCancel(event) {
    if (!activePress || activePress.source !== "touch") {
      return;
    }
    for (var index = 0; index < event.changedTouches.length; index += 1) {
      if (event.changedTouches[index].identifier === activePress.id) {
        event.preventDefault();
        finishPress(true);
        return;
      }
    }
  }

  function handleButtonKeyDown(event) {
    if (!isActivationKey(event.key)) {
      return;
    }
    event.preventDefault();
    if (event.repeat || activePress) {
      return;
    }
    beginPress("keyboard", event.key);
  }

  function handleButtonKeyUp(event) {
    if (!isActivationKey(event.key)) {
      return;
    }
    event.preventDefault();
    if (activePress && activePress.source === "keyboard") {
      finishPress(false);
    }
  }

  function handleClickFallback(event) {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      return;
    }

    if (activePress) {
      if (activePress.source === "keyboard") {
        return;
      }
      finishPress(false);
      return;
    }

    beginPress("click", "click");
    finishPress(false);
  }

  function beginPress(source, id) {
    if (activePress) {
      return false;
    }

    activePress = { source: source, id: id };
    if (releaseTimer) {
      window.clearTimeout(releaseTimer);
      releaseTimer = null;
    }
    pressButton.classList.remove("is-releasing");
    pressButton.classList.add("is-pressed");
    if (buttonHousing) {
      buttonHousing.classList.add("housing-pressed");
    }
    playPressSound();
    vibrateOnPress();
    return true;
  }

  function finishPress(cancelled) {
    if (!activePress) {
      return;
    }

    activePress = null;
    suppressClickUntil = Date.now() + 450;
    pressButton.classList.remove("is-pressed");
    if (buttonHousing) {
      buttonHousing.classList.remove("housing-pressed");
    }
    pressButton.classList.add("is-releasing");

    if (!cancelled) {
      recordPress();
      triggerPressEffect();
      runChaos();
      runRapidTick();
    }

    releaseTimer = window.setTimeout(function () {
      pressButton.classList.remove("is-releasing");
      releaseTimer = null;
    }, shouldReduceMotion() ? 100 : 340);
  }

  function cancelActivePress() {
    if (activePress) {
      finishPress(true);
    }
  }

  function recordPress() {
    var now = Date.now();

    state.pressCount += 1;
    session.count += 1;

    if (stats.date !== todayKey()) {
      stats.date = todayKey();
      stats.today = 0;
    }
    stats.today += 1;
    if (!stats.history) stats.history = {};
    stats.history[stats.date] = stats.today;
    if (stats.lastActiveDate !== stats.date) {
      stats.dailyStreak = stats.lastActiveDate === shiftDateKey(stats.date, -1) ? (stats.dailyStreak || 0) + 1 : 1;
      stats.lastActiveDate = stats.date;
    } else if (!stats.dailyStreak) {
      stats.dailyStreak = 1;
    }

    if (session.lastPressAt && now - session.lastPressAt <= 2000) {
      session.streak += 1;
    } else {
      session.streak = 1;
    }
    session.lastPressAt = now;
    if (session.streak > stats.bestStreak) {
      stats.bestStreak = session.streak;
    }

    session.pressTimes.push(now);
    if (session.pressTimes.length > 10) {
      session.pressTimes.shift();
    }
    updateFastestWindow();

    savePreference("pressCount", state.pressCount);
    saveStats();
    renderCount();
    announceCount();
    renderStats();

    if (!shouldReduceMotion()) {
      pressCount.classList.remove("tick");
      void pressCount.offsetWidth;
      pressCount.classList.add("tick");
    }

    evaluateAchievements();
    var hour = new Date().getHours();
    tryUnlock("night_owl", hour >= 0 && hour < 4);
    checkEasterEggs(now);
    checkSessionGoal();
  }

  function checkSessionGoal() {
    if (!goalCelebrated && session.count >= sessionGoal) {
      goalCelebrated = true;
      showStatus("Session goal reached.");
      showToast("Session goal", sessionGoal + " presses");
      if (!shouldReduceMotion()) {
        pulseClass(document.body, "is-overdrive", 720);
      }
    }
  }

  function updateFastestWindow() {
    if (session.pressTimes.length < 10) {
      return;
    }

    var valid = true;
    for (var index = 1; index < session.pressTimes.length; index += 1) {
      if (session.pressTimes[index] - session.pressTimes[index - 1] > 2000) {
        valid = false;
        break;
      }
    }
    if (!valid) {
      return;
    }

    var span = session.pressTimes[session.pressTimes.length - 1] - session.pressTimes[0];
    if (span > 0 && (stats.fastest10 === null || span < stats.fastest10)) {
      stats.fastest10 = span;
      saveStats();
      renderStats();
    }
  }

  function triggerPressEffect() {
    if (shouldReduceMotion()) {
      return;
    }

    var kind = state.effect;
    if (kind === "none") {
      return;
    }
    if (state.mode === "zen" && (kind === "particles" || kind === "shockwave")) {
      kind = "ripple";
    }

    if (kind === "ripple" && fxIn) {
      spawnFx(fxIn, "fx-ripple");
    } else if (kind === "glow" && fxOut) {
      spawnFx(fxOut, "fx-glow");
    } else if (kind === "shockwave" && fxOut) {
      spawnFx(fxOut, "fx-shockwave");
    } else if (kind === "particles" && fxOut) {
      spawnParticles(Math.min(state.particleCount, Math.max(0, MAX_LIVE_PARTICLES - liveParticleCount)));
    }
  }

  function spawnFx(container, className) {
    var node = document.createElement("span");
    node.className = className;
    container.appendChild(node);
    window.setTimeout(function () {
      if (node.parentNode) {
        node.parentNode.removeChild(node);
      }
    }, 750);
  }

  function spawnParticles(count) {
    if (!fxOut) {
      return;
    }
    var allowed = Math.min(count, Math.max(0, MAX_LIVE_PARTICLES - liveParticleCount));
    var spawned = [];
    for (var index = 0; index < allowed; index += 1) {
      var node = document.createElement("span");
      node.className = "fx-particle";
      var angle = (Math.PI * 2 * index) / Math.max(allowed, 1) + Math.random() * 0.5;
      var distance = 46 + Math.random() * 42;
      node.style.setProperty("--dx", Math.round(Math.cos(angle) * distance) + "px");
      node.style.setProperty("--dy", Math.round(Math.sin(angle) * distance) + "px");
      fxOut.appendChild(node);
      spawned.push(node);
      liveParticleCount += 1;
    }
    window.setTimeout(function () {
      for (var particle = 0; particle < spawned.length; particle += 1) {
        if (spawned[particle].parentNode) {
          spawned[particle].parentNode.removeChild(spawned[particle]);
        }
        liveParticleCount = Math.max(0, liveParticleCount - 1);
      }
    }, 750);
  }

  function runChaos() {
    if (state.mode !== "chaos" || shouldReduceMotion()) {
      return;
    }
    var now = Date.now();
    if (now - lastChaosAt < 1600 || Math.random() > 0.12) {
      return;
    }
    lastChaosAt = now;

    var pick = Math.floor(Math.random() * 4);
    if (pick === 0) {
      pulseClass(document.body, "chaos-flash", 460);
    } else if (pick === 1 && buttonHousing) {
      var tilt = (Math.random() * 4 + 1.2).toFixed(1) + "deg";
      buttonHousing.style.setProperty("--tilt", Math.random() > 0.5 ? tilt : "-" + tilt);
      pulseClass(buttonHousing, "chaos-tilt", 460);
    } else if (pick === 2) {
      spawnParticles(5);
    } else if (pick === 3) {
      pressCount.classList.remove("tick");
      void pressCount.offsetWidth;
      pressCount.classList.add("tick");
    }
  }

  function pulseClass(element, className, duration) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    window.setTimeout(function () {
      element.classList.remove(className);
    }, duration);
  }

  function checkEasterEggs(now) {
    var count = state.pressCount;

    if (count === 100) {
      showStatus("One hundred.");
      if (!shouldReduceMotion() && fxOut) {
        spawnFx(fxOut, "fx-shockwave");
        spawnFx(fxOut, "fx-glow");
      }
    }

    if (count === 666) {
      pulseClass(document.body, "is-ominous", 950);
      showStatus("...");
    }

    if (count === 1000) {
      showStatus("A thousand. Keep going.");
      if (!shouldReduceMotion() && fxOut) {
        spawnFx(fxOut, "fx-glow");
      }
    }

    if (session.pressTimes.length >= 10 && now - lastOverdriveAt > 25000) {
      var windowStart = session.pressTimes[0];
      if (now - windowStart <= 1400) {
        lastOverdriveAt = now;
        pulseClass(document.body, "is-overdrive", 720);
        showStatus("Overdrive.");
      }
    }

    var label = (state.buttonText || "").trim().toUpperCase();
    if (SECRET_LABELS[label] && Math.random() < 0.5) {
      showStatus(SECRET_LABELS[label]);
      if (!shouldReduceMotion() && fxIn) {
        spawnFx(fxIn, "fx-ripple");
      }
    } else if (label === "?" && Math.random() < 0.35) {
      showStatus(RANDOM_QUESTIONS[Math.floor(Math.random() * RANDOM_QUESTIONS.length)]);
    }
  }

  function showStatus(message) {
    if (!modeStatus) {
      return;
    }
    modeStatus.textContent = message;
    if (statusTimer) {
      window.clearTimeout(statusTimer);
    }
    statusTimer = window.setTimeout(function () {
      modeStatus.textContent = "";
      statusTimer = null;
    }, 2800);
  }

  function bindModeEvents() {
    document.querySelectorAll(".mode-card[data-mode]").forEach(function (modeButton) {
      modeButton.addEventListener("click", function () {
        setMode(modeButton.getAttribute("data-mode"));
      });
    });
  }

  function closeHeaderMenu() {
    if (!headerMenu || !menuToggle) {
      return;
    }
    headerMenu.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  function openHeaderMenu() {
    if (!headerMenu || !menuToggle) {
      return;
    }
    headerMenu.hidden = false;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    var firstItem = headerMenu.querySelector(".header-menu-item");
    if (firstItem) {
      firstItem.focus();
    }
  }

  function trapMenuFocus(event) {
    if (!headerMenu || headerMenu.hidden || event.key !== "Tab") {
      return;
    }
    var items = getFocusableElements(headerMenu);
    if (menuToggle) {
      items.unshift(menuToggle);
    }
    if (!items.length) {
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function bindMenuEvents() {
    if (menuToggle && headerMenu) {
      menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();
        if (headerMenu.hidden) {
          openHeaderMenu();
        } else {
          closeHeaderMenu();
        }
      });

      headerMenu.addEventListener("click", function (event) {
        event.stopPropagation();
      });

      document.addEventListener("click", function (event) {
        if (headerMenu.hidden) {
          return;
        }
        if (!headerMenu.contains(event.target) && !menuToggle.contains(event.target)) {
          closeHeaderMenu();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (!headerMenu.hidden && !activePanel) {
          trapMenuFocus(event);
        }
        if (event.key === "Escape" && !headerMenu.hidden && !activePanel) {
          closeHeaderMenu();
          menuToggle.focus();
        }
      });
    }

    if (homeButton) {
      homeButton.addEventListener("click", function () {
        closeHeaderMenu();
        while (activePanel) {
          panelStack = [];
          closePanel();
        }
        homeButton.classList.add("is-active");
        homeButton.setAttribute("aria-current", "page");
      });
    }

    panelTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        closeHeaderMenu();
        if (homeButton && trigger.closest(".bottom-nav") && !trigger.classList.contains("nav-home")) {
          homeButton.classList.remove("is-active");
          homeButton.removeAttribute("aria-current");
        }
      });
    });
  }

  function setMode(mode) {
    if (MODE_OPTIONS.indexOf(mode) === -1) {
      return;
    }
    resetRapid();
    state.mode = mode;
    savePreference("mode", state.mode);
    renderEnvironment();
    renderModeUI();

    if (mode === "rapid") {
      showStatus("Press 10 times — go");
    } else if (mode === "zen") {
      showStatus("Breathe. Then press.");
    } else if (mode === "chaos") {
      showStatus("Anything can happen.");
    } else {
      showStatus("Classic mode");
    }
  }

  function runRapidTick() {
    if (state.mode !== "rapid") {
      return;
    }

    if (!rapid.running) {
      rapid.running = true;
      rapid.startTime = Date.now();
      rapid.count = 1;
      startRapidTimer();
      showStatus("Keep going — 9 left");
      return;
    }

    rapid.count += 1;

    if (rapid.count >= 10) {
      var elapsed = Date.now() - rapid.startTime;
      stopRapidTimer();
      rapid.running = false;

      if (stats.rapidBest === null || elapsed < stats.rapidBest) {
        stats.rapidBest = elapsed;
        saveStats();
      }
      renderStats();

      if (modeChipLabel) {
        modeChipLabel.textContent = (elapsed / 1000).toFixed(2) + "s";
      }
      if (modeChip) {
        modeChip.classList.remove("is-running");
      }

      showStatus("10 presses — " + (elapsed / 1000).toFixed(2) + "s");

      if (elapsed < 3000) {
        tryUnlock("rapid_fire");
      }

      if (rapid.resetTimer) {
        window.clearTimeout(rapid.resetTimer);
      }
      rapid.resetTimer = window.setTimeout(function () {
        rapid.count = 0;
        rapid.startTime = 0;
        if (modeChipLabel) {
          modeChipLabel.textContent = "Rapid";
        }
        rapid.resetTimer = null;
        showStatus("Press 10 times — go");
      }, 1800);
      return;
    }

    showStatus("Keep going — " + (10 - rapid.count) + " left");
  }

  function startRapidTimer() {
    stopRapidTimer();
    if (modeChip) {
      modeChip.classList.add("is-running");
    }
    rapid.timerId = window.setInterval(function () {
      if (!rapid.running || !modeChipLabel) {
        return;
      }
      var elapsed = (Date.now() - rapid.startTime) / 1000;
      modeChipLabel.textContent = elapsed.toFixed(2) + "s";
    }, 60);
  }

  function stopRapidTimer() {
    if (rapid.timerId) {
      window.clearInterval(rapid.timerId);
      rapid.timerId = null;
    }
    if (modeChip) {
      modeChip.classList.remove("is-running");
    }
  }

  function resetRapid() {
    stopRapidTimer();
    if (rapid.resetTimer) {
      window.clearTimeout(rapid.resetTimer);
      rapid.resetTimer = null;
    }
    rapid.running = false;
    rapid.count = 0;
    rapid.startTime = 0;
  }

  function evaluateAchievements() {
    tryUnlock("first_press", state.pressCount >= 1);
    tryUnlock("presses_100", state.pressCount >= 100);
    tryUnlock("presses_1000", state.pressCount >= 1000);
    tryUnlock("presses_10000", state.pressCount >= 10000);
    tryUnlock("presses_100000", state.pressCount >= 100000);
    tryUnlock("button_addict", stats.today >= 1000);

    var openedCount = 0;
    for (var index = 0; index < PANEL_IDS.length; index += 1) {
      if (openedPanels[PANEL_IDS[index]]) {
        openedCount += 1;
      }
    }
    tryUnlock("curious", openedCount >= PANEL_IDS.length);
  }

  function tryUnlock(id, condition) {
    if (!condition || achievements[id]) {
      return;
    }
    achievements[id] = true;
    saveAchievements();
    renderAchievements();

    var definition = null;
    for (var index = 0; index < ACHIEVEMENTS.length; index += 1) {
      if (ACHIEVEMENTS[index].id === id) {
        definition = ACHIEVEMENTS[index];
      }
    }
    if (!definition) {
      return;
    }

    var item = document.querySelector('.achievement[data-achievement="' + id + '"]');
    if (item) {
      item.classList.add("just-unlocked");
      window.setTimeout(function () {
        item.classList.remove("just-unlocked");
      }, 700);
    }

    showToast("Achievement unlocked", definition.name);
  }

  function showToast(title, subtitle) {
    if (!toastStack) {
      return;
    }
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML =
      '<span class="toast-mark" aria-hidden="true"></span><span><span>' +
      escapeHtml(title) +
      '</span><span class="toast-sub">' +
      escapeHtml(subtitle) +
      "</span></span>";
    toastStack.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add("is-leaving");
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 280);
    }, 2600);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureAudioContext() {
    if (typeof AudioContextConstructor !== "function") {
      return null;
    }
    try {
      if (!audioContext) {
        audioContext = new AudioContextConstructor();
      }
      if (audioContext.state === "suspended") {
        audioContext.resume().catch(function () {});
      }
      return audioContext;
    } catch (error) {
      return null;
    }
  }

  function getAudioOutput(context) {
    if (!audioContext || audioContext !== context) {
      return context.destination;
    }
    if (!context._buttonGain) {
      context._buttonGain = context.createGain();
      context._buttonGain.connect(context.destination);
    }
    context._buttonGain.gain.value = state.soundVolume / 100;
    return context._buttonGain;
  }

  function playPressSound() {
    var profile = state.sound;
    if (!profile || profile === "muted" || typeof AudioContextConstructor !== "function") {
      return;
    }
    if (state.mode === "zen") {
      profile = "soft";
    }

    var context = ensureAudioContext();
    if (!context) {
      return;
    }

    try {
      var now = context.currentTime;

      if (profile === "mechanical") {
        playMechanical(context, now);
      } else if (profile === "soft") {
        playSoft(context, now);
      } else if (profile === "arcade") {
        playArcade(context, now);
      } else if (profile === "click") {
        playClick(context, now);
      }
    } catch (error) {
      state.sound = "muted";
      soundSelect.value = "muted";
      soundSetting.hidden = true;
      savePreference("sound", "muted");
    }
  }

  function playMechanical(context, now) {
    var oscillator = context.createOscillator();
    var body = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(190 * state.soundPitch / 100, now);
    oscillator.frequency.exponentialRampToValueAtTime(82 * state.soundPitch / 100, now + 0.07);
    body.gain.setValueAtTime(0.0001, now);
    body.gain.exponentialRampToValueAtTime(0.14, now + 0.004);
    body.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    oscillator.connect(body);
    body.connect(getAudioOutput(context));
    oscillator.start(now);
    oscillator.stop(now + 0.075);
    playNoise(context, now, 0.028, 2400, 0.8, 0.09);
  }

  function playSoft(context, now) {
    var oscillator = context.createOscillator();
    var body = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(150 * state.soundPitch / 100, now);
    oscillator.frequency.exponentialRampToValueAtTime(88 * state.soundPitch / 100, now + 0.1);
    body.gain.setValueAtTime(0.0001, now);
    body.gain.exponentialRampToValueAtTime(0.07, now + 0.012);
    body.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    oscillator.connect(body);
    body.connect(getAudioOutput(context));
    oscillator.start(now);
    oscillator.stop(now + 0.12);
    playNoise(context, now, 0.05, 1200, 0.6, 0.03);
  }

  function playArcade(context, now) {
    var oscillator = context.createOscillator();
    var body = context.createGain();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(660 * state.soundPitch / 100, now);
    oscillator.frequency.setValueAtTime(880 * state.soundPitch / 100, now + 0.045);
    body.gain.setValueAtTime(0.0001, now);
    body.gain.exponentialRampToValueAtTime(0.05, now + 0.005);
    body.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    oscillator.connect(body);
    body.connect(getAudioOutput(context));
    oscillator.start(now);
    oscillator.stop(now + 0.105);
  }

  function playClick(context, now) {
    playNoise(context, now, 0.014, 3600, 1.1, 0.08);
    var oscillator = context.createOscillator();
    var body = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(1400 * state.soundPitch / 100, now);
    oscillator.frequency.exponentialRampToValueAtTime(700 * state.soundPitch / 100, now + 0.02);
    body.gain.setValueAtTime(0.0001, now);
    body.gain.exponentialRampToValueAtTime(0.04, now + 0.003);
    body.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    oscillator.connect(body);
    body.connect(getAudioOutput(context));
    oscillator.start(now);
    oscillator.stop(now + 0.035);
  }

  function playNoise(context, now, duration, frequency, q, peak) {
    var length = Math.max(1, Math.floor(context.sampleRate * duration));
    var buffer = context.createBuffer(1, length, context.sampleRate);
    var data = buffer.getChannelData(0);
    for (var index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    }
    var noise = context.createBufferSource();
    noise.buffer = buffer;
    var filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = q;
    var snap = context.createGain();
    snap.gain.setValueAtTime(peak, now);
    snap.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    noise.connect(filter);
    filter.connect(snap);
    snap.connect(getAudioOutput(context));
    noise.start(now);
  }

  function vibrateOnPress() {
    if (state.hapticStrength === "off" || !supportsHaptics) {
      return;
    }
    try {
      navigator.vibrate(state.hapticStrength === "strong" ? 24 : 10);
    } catch (error) {
      // Unsupported or blocked vibration is intentionally silent.
    }
  }

  function hexToRgb(hex) {
    return {
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      b: parseInt(hex.slice(5, 7), 16)
    };
  }

  function mixColor(color, target, amount) {
    return {
      r: Math.round(color.r + (target.r - color.r) * amount),
      g: Math.round(color.g + (target.g - color.g) * amount),
      b: Math.round(color.b + (target.b - color.b) * amount)
    };
  }

  function getContrastingInk(color) {
    var whiteContrast = contrastRatio(color, { r: 255, g: 255, b: 255 });
    var darkContrast = contrastRatio(color, { r: 17, g: 17, b: 17 });
    return darkContrast >= whiteContrast ? "#111111" : "#FFFFFF";
  }

  function contrastRatio(first, second) {
    var firstLuminance = relativeLuminance(first);
    var secondLuminance = relativeLuminance(second);
    var lighter = Math.max(firstLuminance, secondLuminance);
    var darker = Math.min(firstLuminance, secondLuminance);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function relativeLuminance(color) {
    return 0.2126 * linearize(color.r / 255) + 0.7152 * linearize(color.g / 255) + 0.0722 * linearize(color.b / 255);
  }

  function linearize(value) {
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  }

  function toHex(color) {
    return "#" + [color.r, color.g, color.b].map(function (value) {
      return value.toString(16).padStart(2, "0");
    }).join("").toUpperCase();
  }

  function loadCustomPresets() {
    var raw = readStorage("customPresets");
    var list = [];
    if (raw) {
      try {
        list = JSON.parse(raw);
      } catch (error) {
        list = [];
      }
    }
    customPresets = [];
    if (!Array.isArray(list)) {
      return;
    }
    for (var index = 0; index < list.length && customPresets.length < 12; index += 1) {
      var item = list[index];
      if (!item || typeof item !== "object" || typeof item.name !== "string" || !item.look || typeof item.look !== "object") {
        continue;
      }
      customPresets.push({
        id: typeof item.id === "string" ? item.id : "preset-" + index,
        name: item.name.slice(0, 20),
        look: item.look
      });
    }
  }

  function saveCustomPresets() {
    writeStorage("customPresets", JSON.stringify(customPresets));
  }

  function renderCustomPresets() {
    var list = document.getElementById("custom-preset-list");
    if (!list) {
      return;
    }
    list.textContent = "";
    for (var index = 0; index < customPresets.length; index += 1) {
      (function (preset) {
        var row = document.createElement("div");
        row.className = "custom-preset-row";
        var apply = document.createElement("button");
        apply.className = "preset-chip";
        apply.type = "button";
        apply.textContent = preset.name;
        apply.addEventListener("click", function () {
          pushHistory();
          restoreAppearance(preset.look);
          state.preset = "custom";
          saveAppearancePreferences();
          renderButton();
          renderControls();
        });
        var rename = document.createElement("button");
        rename.className = "preset-button";
        rename.type = "button";
        rename.textContent = "Rename";
        rename.addEventListener("click", function () {
          var next = window.prompt("Rename preset", preset.name);
          if (!next) return;
          preset.name = String(next).slice(0, 20);
          saveCustomPresets();
          renderCustomPresets();
        });
        var remove = document.createElement("button");
        remove.className = "preset-button";
        remove.type = "button";
        remove.textContent = "Delete";
        remove.addEventListener("click", function () {
          customPresets = customPresets.filter(function (item) { return item.id !== preset.id; });
          saveCustomPresets();
          renderCustomPresets();
        });
        row.appendChild(apply);
        row.appendChild(rename);
        row.appendChild(remove);
        list.appendChild(row);
      }(customPresets[index]));
    }
  }

  function applyHistory(snapshot) {
    historyLock = true;
    restoreAppearance(snapshot);
    saveAppearancePreferences();
    renderAll();
    historyLock = false;
  }

  function bindAdvancedCustomization() {
    loadCustomPresets();
    renderCustomPresets();

    document.querySelectorAll(".customize-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-tab");
        document.querySelectorAll(".customize-tab").forEach(function (other) {
          var selected = other === tab;
          other.classList.toggle("is-selected", selected);
          other.setAttribute("aria-selected", String(selected));
        });
        document.querySelectorAll(".customize-pane").forEach(function (pane) {
          pane.hidden = pane.id !== "pane-" + id;
        });
      });
    });

    function bindRange(id, key, outputId, format, min, max) {
      var input = document.getElementById(id);
      if (!input) return;
      var gestureOpen = false;
      input.addEventListener("input", function () {
        if (!gestureOpen) {
          pushHistory();
          gestureOpen = true;
        }
        if (previewActive) commitSharePreview();
        if (state.preset !== "custom") {
          state.preset = "custom";
          savePreference("preset", state.preset);
        }
        state[key] = clamp(Math.round(Number(input.value)), min, max);
        savePreference(key, state[key]);
        if (outputId) setOutputText(outputId, format(state[key]));
        renderButton();
      });
      input.addEventListener("change", function () {
        gestureOpen = false;
      });
    }

    bindRange("ratio-slider", "buttonRatio", "ratio-value", function (value) { return (value / 100).toFixed(2); }, 70, 140);
    bindRange("ring-slider", "ringThickness", "ring-value", function (value) { return value + "px"; }, 0, 16);
    bindRange("angle-slider", "gradientAngle", "angle-value", function (value) { return value + "°"; }, 0, 360);
    bindRange("glow-slider", "glowStrength", "glow-value", function (value) { return value + "%"; }, 0, 100);
    bindRange("text-size-slider", "textSize", "text-size-value", function (value) { return value + "%"; }, 70, 140);
    bindRange("travel-slider", "travelSpeed", "travel-value", function (value) { return value + "%"; }, 50, 160);
    bindRange("spring-slider", "springiness", "spring-value", function (value) { return value + "%"; }, 0, 160);
    bindRange("intensity-slider", "effectIntensity", "intensity-value", function (value) { return value + "%"; }, 0, 160);
    bindRange("particle-count", "particleCount", "particle-count-value", function (value) { return String(value); }, 0, 16);
    bindRange("volume-slider", "soundVolume", "volume-value", function (value) { return value + "%"; }, 0, 100);
    bindRange("pitch-slider", "soundPitch", "pitch-value", function (value) { return value + "%"; }, 60, 160);

    function bindColor(id, key) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("input", function () {
        if (!isHexColor(input.value)) return;
        markCustom();
        state[key] = input.value.toUpperCase();
        savePreference(key, state[key]);
        renderButton();
        renderControls();
      });
    }
    bindColor("gradient-picker", "gradientColor");
    bindColor("ring-color", "ringColor");
    bindColor("glow-color", "glowColor");
    bindColor("bg-color-1", "bgColor1");
    bindColor("bg-color-2", "bgColor2");
    bindColor("label-color", "labelColor");
    bindColor("particle-color", "particleColor");

    function bindSelect(id, key, allowed) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("change", function () {
        markCustom();
        state[key] = allowed.indexOf(input.value) !== -1 || allowed.indexOf(Number(input.value)) !== -1 ? (key === "textWeight" ? Number(input.value) : input.value) : defaults[key];
        savePreference(key, state[key]);
        if (key === "hapticStrength") {
          state.hapticsEnabled = state.hapticStrength !== "off";
          savePreference("hapticsEnabled", state.hapticsEnabled);
        }
        renderButton();
        renderControls();
      });
    }
    bindSelect("fill-mode", "fillMode", FILL_OPTIONS);
    bindSelect("label-color-mode", "labelColorMode", ["auto", "manual"]);
    bindSelect("text-weight", "textWeight", WEIGHT_OPTIONS);
    bindSelect("label-font", "labelFont", FONT_OPTIONS);
    bindSelect("haptic-strength", "hapticStrength", HAPTIC_OPTIONS);

    document.querySelectorAll("[data-emoji]").forEach(function (button) {
      button.addEventListener("click", function () {
        markCustom();
        state.buttonText = button.getAttribute("data-emoji");
        savePreference("buttonText", state.buttonText);
        renderButton();
        renderControls();
      });
    });

    var clearBg = document.getElementById("clear-bg-colors");
    if (clearBg) {
      clearBg.addEventListener("click", function () {
        markCustom();
        state.bgColor1 = "";
        state.bgColor2 = "";
        savePreference("bgColor1", "");
        savePreference("bgColor2", "");
        renderButton();
      });
    }

    var shareScene = document.getElementById("share-scene");
    if (shareScene) {
      shareScene.addEventListener("change", function () {
        state.shareScene = shareScene.checked;
        savePreference("shareScene", state.shareScene);
      });
    }

    var previewSound = document.getElementById("preview-sound");
    if (previewSound) {
      previewSound.addEventListener("click", function () {
        var previous = state.sound;
        if (state.sound === "muted") state.sound = "mechanical";
        playPressSound();
        state.sound = previous;
      });
    }

    document.querySelectorAll("[data-reset-tab]").forEach(function (button) {
      button.addEventListener("click", function () {
        var tab = button.getAttribute("data-reset-tab");
        pushHistory();
        if (tab === "presets") {
          customPresets = [];
          saveCustomPresets();
          renderCustomPresets();
          return;
        }
        var fields = TAB_FIELDS[tab] || [];
        for (var index = 0; index < fields.length; index += 1) {
          state[fields[index]] = defaults[fields[index]];
        }
        saveAppearancePreferences();
        renderButton();
        renderControls();
      });
    });

    var undoButton = document.getElementById("undo-button");
    var redoButton = document.getElementById("redo-button");
    if (undoButton) {
      undoButton.addEventListener("click", function () {
        if (!undoStack.length) return;
        redoStack.push(snapshotAppearance());
        applyHistory(undoStack.pop());
      });
    }
    if (redoButton) {
      redoButton.addEventListener("click", function () {
        if (!redoStack.length) return;
        undoStack.push(snapshotAppearance());
        applyHistory(redoStack.pop());
      });
    }

    var surprise = document.getElementById("surprise-button");
    if (surprise) {
      surprise.addEventListener("click", function () {
        pushHistory();
        var palette = ["#E53935", "#2563EB", "#7C3AED", "#16A34A", "#F97316", "#22D3EE", "#EC4899", "#111111"];
        state.buttonColor = palette[Math.floor(Math.random() * palette.length)];
        state.buttonText = ["GLOW", "POP", "GO", "YES", "HI"][Math.floor(Math.random() * 5)];
        state.buttonSize = 220 + Math.floor(Math.random() * 140);
        state.borderRadius = [10, 16, 64, 200][Math.floor(Math.random() * 4)];
        state.depth = 4 + Math.floor(Math.random() * 10);
        state.buttonRatio = 90 + Math.floor(Math.random() * 21);
        state.labelColorMode = "auto";
        state.preset = "custom";
        saveAppearancePreferences();
        renderButton();
        renderControls();
      });
    }

    var savePreset = document.getElementById("save-preset");
    if (savePreset) {
      savePreset.addEventListener("click", function () {
        if (customPresets.length >= 12) {
          showStatus("12 preset limit");
          return;
        }
        var nameInput = document.getElementById("preset-name");
        var name = nameInput && nameInput.value.trim() ? nameInput.value.trim().slice(0, 20) : "Preset " + (customPresets.length + 1);
        customPresets.push({ id: "custom-" + Date.now(), name: name, look: snapshotAppearance() });
        saveCustomPresets();
        renderCustomPresets();
        if (nameInput) nameInput.value = "";
      });
    }
  }

  function bindExtraFeatures() {
    var goalSlider = document.getElementById("session-goal");
    if (goalSlider) {
      goalSlider.addEventListener("input", function () {
        sessionGoal = clamp(Math.round(Number(goalSlider.value)), 10, 200);
        savePreference("sessionGoal", sessionGoal);
        goalCelebrated = session.count >= sessionGoal;
        renderGoal();
      });
    }

    var focusEnter = document.getElementById("focus-enter");
    var focusEnterSettings = document.getElementById("focus-enter-settings");
    var focusExit = document.getElementById("focus-exit");
    function enterFocusMode() {
      document.body.classList.add("focus-mode");
      if (focusExit) focusExit.hidden = false;
      if (activePanel) {
        panelStack = [];
        closePanel();
      }
    }
    if (focusEnter) {
      focusEnter.addEventListener("click", enterFocusMode);
    }
    if (focusEnterSettings) {
      focusEnterSettings.addEventListener("click", enterFocusMode);
    }
    if (focusExit) {
      focusExit.addEventListener("click", function () {
        document.body.classList.remove("focus-mode");
        focusExit.hidden = true;
      });
    }

    var exportButton = document.getElementById("export-data");
    if (exportButton) {
      exportButton.addEventListener("click", exportAppData);
    }
    var importInput = document.getElementById("import-data");
    if (importInput) {
      importInput.addEventListener("change", function () {
        if (importInput.files && importInput.files[0]) {
          importAppData(importInput.files[0]);
        }
        importInput.value = "";
      });
    }
  }

  function exportAppData() {
    var payload = { version: 1, exportedAt: new Date().toISOString(), data: {} };
    for (var index = 0; index < APP_STORAGE_KEYS.length; index += 1) {
      var key = APP_STORAGE_KEYS[index];
      var value = readStorage(key);
      if (value !== null) {
        payload.data[key] = value;
      }
    }
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "the-button-data.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || window.location.protocol === "file:") {
      return;
    }
    navigator.serviceWorker.register("./sw.js").catch(function () {
      // Offline caching is optional; pressing still works without it.
    });
  }

  function importAppData(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var parsed = null;
      try {
        parsed = JSON.parse(String(reader.result || ""));
      } catch (error) {
        showStatus("Import file is not valid JSON");
        return;
      }
      if (!parsed || typeof parsed !== "object" || !parsed.data || typeof parsed.data !== "object") {
        showStatus("Import file is missing data");
        return;
      }
      if (!window.confirm("Importing will overwrite this app's saved stats, achievements, settings, and presets. Continue?")) {
        return;
      }
      for (var index = 0; index < APP_STORAGE_KEYS.length; index += 1) {
        var key = APP_STORAGE_KEYS[index];
        if (Object.prototype.hasOwnProperty.call(parsed.data, key) && typeof parsed.data[key] === "string") {
          writeStorage(key, parsed.data[key]);
        }
      }
      window.location.reload();
    };
    reader.readAsText(file);
  }
}());
