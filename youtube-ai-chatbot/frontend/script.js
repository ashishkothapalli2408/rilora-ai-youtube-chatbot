const WELCOME_MESSAGE =
  "Hello! Welcome to AI YouTube Search Assistant. What would you like to learn today?";

const RECENT_SEARCHES_KEY = "ai_yt_recent_searches_v1";
const THEME_STORAGE_KEY = "ai_yt_theme";
const MAX_RECENT_SEARCHES = 5;

const BEGINNER_PATTERN =
  /\b(beginner|beginners|crash\s*course|basics?|intro|introduction|fundamentals?|101|quick|getting\s*started|overview|for\s+all)\b/i;
const INDEPTH_PATTERN =
  /\b(full\s*course|complete\s*course|complete\s*explanation|deep\s*dive|in-depth|full\s*lecture|masterclass|architecture|step\s+by\s+step|end\s+to\s+end|lab\s+class|playlist)\b/i;

const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");
const clearChatBtn = document.getElementById("clear-chat-btn");
const inputError = document.getElementById("input-error");
const getStartedBtn = document.getElementById("get-started-btn");
const exploreVideosBtn = document.getElementById("explore-videos-btn");
const promptButtons = document.querySelectorAll(".prompt-btn");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileNav = document.getElementById("mobile-nav");
const filterGroup = document.getElementById("channel-filter-group");
const filterAllBtn = document.getElementById("filter-all-btn");
const filterPriorityBtn = document.getElementById("filter-priority-btn");
const filterBeginnerBtn = document.getElementById("filter-beginner-btn");
const filterIndepthBtn = document.getElementById("filter-indepth-btn");
const recentSearchesBar = document.getElementById("recent-searches-bar");
const recentToggleBtn = document.getElementById("recent-toggle-btn");
const recentCountSpan = document.getElementById("recent-count");
const recentClearBtn = document.getElementById("recent-clear-btn");
const recentSearchesList = document.getElementById("recent-searches-list");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeToggleIcon = document.getElementById("theme-toggle-icon");
const themeToggleLabel = document.getElementById("theme-toggle-label");
const feedbackForm = document.getElementById("feedback-form");
const feedbackStatus = document.getElementById("feedback-status");

const SUN_ICON_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
const MOON_ICON_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function syncThemeUI(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  if (themeToggleBtn) {
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }
  if (themeToggleIcon) {
    themeToggleIcon.innerHTML = isDark ? SUN_ICON_SVG : MOON_ICON_SVG;
  }
  if (themeToggleLabel) {
    themeToggleLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  syncThemeUI(isDark);
}

function initTheme() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch (_err) {
    saved = null;
  }
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme =
    saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light";
  applyTheme(initialTheme);
}

let isSearching = false;
let sessionGeneration = 0;
let filterMode = "all";
let lastAnalysis = null;
let historyOpen = true;

function formatDate(isoString) {
  if (!isoString) return "Recent";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function loadRecentSearches() {
  try {
    const raw = window.sessionStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item === "string" && item.trim().length > 0)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch (_err) {
    return [];
  }
}

function saveRecentSearch(query) {
  const clean = query.trim();
  if (!clean) return;
  const current = loadRecentSearches();
  const deduped = [clean, ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(
    0,
    MAX_RECENT_SEARCHES
  );
  try {
    window.sessionStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(deduped));
  } catch (_err) {
    // Ignore storage quota errors
  }
  renderRecentSearches();
}

function clearRecentSearches() {
  try {
    window.sessionStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (_err) {
    // Ignore storage errors
  }
  renderRecentSearches();
}

function renderRecentSearches() {
  if (!recentSearchesBar || !recentSearchesList || !recentCountSpan) return;
  const items = loadRecentSearches();
  recentCountSpan.textContent = String(items.length);

  if (items.length === 0) {
    recentSearchesBar.classList.add("hidden");
    recentSearchesList.innerHTML = "";
    return;
  }

  recentSearchesBar.classList.remove("hidden");
  recentSearchesList.classList.toggle("hidden", !historyOpen);
  if (recentClearBtn) {
    recentClearBtn.classList.toggle("hidden", !historyOpen);
  }
  if (recentToggleBtn) {
    recentToggleBtn.setAttribute("aria-expanded", String(historyOpen));
  }

  recentSearchesList.innerHTML = "";
  items.forEach((query) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recent-chip pill-3d";
    btn.textContent = query;
    btn.addEventListener("click", () => submitSearch(query));
    recentSearchesList.appendChild(btn);
  });
}

function isBeginnerOrCrashCourse(video) {
  const text = `${video.title || ""} ${video.description || ""}`;
  if (BEGINNER_PATTERN.test(text)) return true;
  if (
    typeof video.durationSeconds === "number" &&
    video.durationSeconds > 0 &&
    video.durationSeconds <= 25 * 60 &&
    !/\badvanced\b/i.test(text)
  ) {
    return true;
  }
  return false;
}

function isInDepthOrFullLecture(video) {
  const text = `${video.title || ""} ${video.description || ""}`;
  if (typeof video.durationSeconds === "number" && video.durationSeconds >= 25 * 60) {
    return true;
  }
  return INDEPTH_PATTERN.test(text);
}

function showError(message) {
  inputError.textContent = message;
  inputError.classList.remove("hidden");
}

function clearError() {
  inputError.textContent = "";
  inputError.classList.add("hidden");
}

function appendMessage(role, text, extraNode) {
  const wrapper = document.createElement("div");
  wrapper.className = role === "user" ? "msg-user" : "msg-assistant";

  const p = document.createElement("p");
  p.textContent = text;
  wrapper.appendChild(p);

  if (extraNode) {
    wrapper.appendChild(extraNode);
  }

  chatMessages.appendChild(wrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return wrapper;
}

function setFilterMode(mode) {
  const allowed = ["all", "priority", "beginner", "indepth"];
  filterMode = allowed.includes(mode) ? mode : "all";

  const buttons = [
    [filterAllBtn, "all"],
    [filterPriorityBtn, "priority"],
    [filterBeginnerBtn, "beginner"],
    [filterIndepthBtn, "indepth"],
  ];

  buttons.forEach(([btn, targetMode]) => {
    if (!btn) return;
    const active = filterMode === targetMode;
    btn.classList.toggle("active", active);
    btn.classList.toggle("pill-3d-active", active);
    btn.classList.toggle("pill-3d", !active);
    btn.setAttribute("aria-pressed", String(active));
  });

  document.querySelectorAll(".video-grid").forEach((gridEl) => {
    const raw = gridEl.dataset.videos;
    if (!raw) return;
    try {
      const videos = JSON.parse(raw);
      populateVideoGrid(gridEl, videos);
    } catch (_err) {
      // Ignore malformed dataset
    }
  });
}

function populateVideoGrid(grid, videos) {
  grid.innerHTML = "";
  let visible = videos;
  if (filterMode === "priority") {
    visible = videos.filter((v) => Boolean(v.isPriorityChannel || v.isPriority));
  } else if (filterMode === "beginner") {
    visible = videos.filter(isBeginnerOrCrashCourse);
  } else if (filterMode === "indepth") {
    visible = videos.filter(isInDepthOrFullLecture);
  }

  if (visible.length === 0) {
    const empty = document.createElement("div");
    empty.className = "msg-assistant";
    if (filterMode === "priority") {
      empty.textContent =
        'No CHAITHUTECHS247 matches for this specific query. Switch back to "All Results" to inspect top tutorials across YouTube.';
    } else if (filterMode === "beginner") {
      empty.textContent =
        'No Beginner / Crash Course matches in this result set. Switch back to "All Results" to inspect all returned tutorials.';
    } else if (filterMode === "indepth") {
      empty.textContent =
        'No In-Depth / Full Lecture matches in this result set. Switch back to "All Results" to inspect all returned tutorials.';
    } else {
      empty.textContent = "No relevant videos found for that query.";
    }
    grid.appendChild(empty);
    return;
  }

  visible.forEach((video) => {
    const card = document.createElement("article");
    card.className = "video-card card-3d";

    const thumbnailCandidates = [];
    if (video.thumbnailUrl && String(video.thumbnailUrl).trim()) {
      thumbnailCandidates.push(String(video.thumbnailUrl).trim());
    }
    if (video.videoId) {
      const encodedId = encodeURIComponent(video.videoId);
      const hqUrl = `https://i.ytimg.com/vi/${encodedId}/hqdefault.jpg`;
      const mqUrl = `https://i.ytimg.com/vi/${encodedId}/mqdefault.jpg`;
      if (!thumbnailCandidates.includes(hqUrl)) thumbnailCandidates.push(hqUrl);
      if (!thumbnailCandidates.includes(mqUrl)) thumbnailCandidates.push(mqUrl);
    }

    if (thumbnailCandidates.length > 0 || video.duration) {
      const thumbWrap = document.createElement("div");
      thumbWrap.className = "thumb-wrap";

      if (thumbnailCandidates.length > 0) {
        let candidateIndex = 0;
        const img = document.createElement("img");
        img.className = "video-thumbnail";
        img.src = thumbnailCandidates[candidateIndex];
        img.alt = video.title || "YouTube video thumbnail";
        img.referrerPolicy = "no-referrer";
        img.loading = "lazy";
        img.addEventListener("error", () => {
          candidateIndex += 1;
          if (candidateIndex < thumbnailCandidates.length) {
            img.src = thumbnailCandidates[candidateIndex];
            return;
          }
          const fallback = document.createElement("div");
          fallback.className = "thumb-fallback";
          fallback.textContent = video.title || "YouTube Video";
          img.replaceWith(fallback);
        });
        thumbWrap.appendChild(img);
      } else {
        const fallback = document.createElement("div");
        fallback.className = "thumb-fallback";
        fallback.textContent = video.title || "YouTube Video";
        thumbWrap.appendChild(fallback);
      }

      if (video.duration) {
        const durationBadge = document.createElement("span");
        durationBadge.className = "duration-badge";
        durationBadge.textContent = video.duration;
        thumbWrap.appendChild(durationBadge);
      }

      card.appendChild(thumbWrap);
    }

    const body = document.createElement("div");
    body.className = "video-card-body";

    const isPriority = Boolean(video.isPriorityChannel || video.isPriority);
    const kicker = document.createElement("p");
    kicker.className = isPriority
      ? "priority-kicker is-priority"
      : "priority-kicker";
    kicker.textContent = isPriority
      ? "CHAITHUTECHS247 · Priority"
      : "Relevant Tutorial";
    body.appendChild(kicker);

    const title = document.createElement("h3");
    title.textContent = video.title;
    body.appendChild(title);

    const meta = document.createElement("p");
    meta.className = "video-meta";
    const metaParts = [video.channelTitle, formatDate(video.publishedAt)];
    if (video.formattedViews) {
      metaParts.push(video.formattedViews);
    }
    meta.textContent = metaParts.join(" · ");
    body.appendChild(meta);

    const desc = document.createElement("p");
    desc.className = "video-desc";
    desc.textContent = video.description || "";
    body.appendChild(desc);

    const link = document.createElement("a");
    link.href = video.watchUrl || `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = isPriority
      ? "watch-btn watch-btn-priority btn-3d-primary"
      : "watch-btn btn-3d-secondary";
    link.textContent = "Watch on YouTube \u2197";
    body.appendChild(link);

    card.appendChild(body);
    grid.appendChild(card);
  });
}

function renderVideoGrid(videos) {
  const grid = document.createElement("div");
  grid.className = "video-grid";
  grid.dataset.videos = JSON.stringify(videos);
  populateVideoGrid(grid, videos);
  return grid;
}

function initChat() {
  chatMessages.innerHTML = "";
  if (filterGroup) filterGroup.classList.add("hidden");
  setFilterMode("all");
  appendMessage("assistant", WELCOME_MESSAGE);
}

async function submitSearch(rawQuery) {
  if (isSearching) return;

  const query = rawQuery.trim();
  if (!query || query.length < 2) {
    showError("Please enter a valid topic or question (at least 2 characters).");
    chatInput.focus();
    return;
  }

  if (!/[a-zA-Z0-9]/.test(query)) {
    showError("Please include words or letters describing the tutorial you want to find.");
    chatInput.focus();
    return;
  }

  clearError();
  setFilterMode("all");
  saveRecentSearch(query);
  isSearching = true;
  const activeGeneration = sessionGeneration;
  sendBtn.disabled = true;
  sendBtn.textContent = "Searching...";

  appendMessage("user", query);
  chatInput.value = "";

  const loadingNode = appendMessage("assistant", "Analyzing query and searching YouTube Data API v3...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: query,
        previousContext: lastAnalysis,
      }),
    });

    if (sessionGeneration !== activeGeneration) {
      return;
    }

    const rawText = await response.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch (_parseErr) {
      data = {};
    }

    loadingNode.remove();

    if (!response.ok) {
      appendMessage("assistant", data.error || "Unable to complete search right now. Please try again.");
      return;
    }

    const extra = document.createDocumentFragment();
    if (data.analysis) {
      lastAnalysis = {
        originalQuery: data.analysis.originalQuery,
        subject: data.analysis.subject,
        subtopic: data.analysis.subtopic,
        learningLevel: data.analysis.learningLevel,
        optimizedQuery: data.analysis.optimizedQuery,
        keywords: data.analysis.keywords,
      };
      const meta = document.createElement("div");
      meta.className = "analysis-meta";

      const subjectCell = document.createElement("div");
      subjectCell.className = "analysis-cell";
      const subjectLabel = document.createElement("span");
      subjectLabel.className = "analysis-label";
      subjectLabel.textContent = "Subject";
      const subjectVal = document.createElement("span");
      subjectVal.className = "analysis-value";
      subjectVal.textContent = data.analysis.subtopic
        ? `${data.analysis.subject} · ${data.analysis.subtopic}`
        : data.analysis.subject || "Computer Science";
      subjectCell.append(subjectLabel, subjectVal);

      const levelCell = document.createElement("div");
      levelCell.className = "analysis-cell";
      const levelLabel = document.createElement("span");
      levelLabel.className = "analysis-label";
      levelLabel.textContent = "Level";
      const levelVal = document.createElement("span");
      levelVal.className = "analysis-value";
      levelVal.textContent = data.analysis.learningLevel || "All Levels";
      levelCell.append(levelLabel, levelVal);

      const queryCell = document.createElement("div");
      queryCell.className = "analysis-cell";
      const queryLabel = document.createElement("span");
      queryLabel.className = "analysis-label";
      queryLabel.textContent = "Active Query";
      const queryVal = document.createElement("span");
      queryVal.className = "analysis-query";
      queryVal.textContent = `"${data.analysis.optimizedQuery}"`;
      queryCell.append(queryLabel, queryVal);

      const priorityCount = Array.isArray(data.videos)
        ? data.videos.filter((v) => Boolean(v.isPriorityChannel || v.isPriority)).length
        : 0;
      const priorityPill = document.createElement("span");
      priorityPill.className = "analysis-priority-pill";
      priorityPill.textContent = `${priorityCount} Priority CHAITHUTECHS247`;

      meta.append(subjectCell, levelCell, queryCell, priorityPill);
      extra.appendChild(meta);
    }

    setFilterMode("all");
    appendMessage("assistant", data.reply, extra);

    if (Array.isArray(data.videos) && data.videos.length > 0) {
      if (filterGroup) filterGroup.classList.remove("hidden");
      const gridEl = renderVideoGrid(data.videos);
      chatMessages.appendChild(gridEl);
      window.requestAnimationFrame(() => {
        const firstCard = gridEl.querySelector(".video-card") || gridEl;
        const containerRect = chatMessages.getBoundingClientRect();
        const targetRect = firstCard.getBoundingClientRect();
        const targetTop = Math.max(0, chatMessages.scrollTop + (targetRect.top - containerRect.top) - 12);
        if (typeof chatMessages.scrollTo === "function") {
          chatMessages.scrollTo({ top: targetTop, behavior: "smooth" });
        } else {
          chatMessages.scrollTop = targetTop;
        }
      });
    }
  } catch (_err) {
    if (sessionGeneration !== activeGeneration) {
      return;
    }
    loadingNode.remove();
    appendMessage(
      "assistant",
      "Network error while connecting to the Flask backend. Please verify the server is running."
    );
  } finally {
    if (sessionGeneration === activeGeneration) {
      isSearching = false;
      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
    }
  }
}

chatInput.addEventListener("input", () => {
  if (!inputError.classList.contains("hidden")) {
    clearError();
  }
});

if (mobileMenuBtn && mobileNav) {
  mobileMenuBtn.addEventListener("click", () => {
    const isHidden = mobileNav.classList.toggle("hidden");
    mobileMenuBtn.setAttribute("aria-expanded", String(!isHidden));
  });
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.add("hidden");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitSearch(chatInput.value);
});

clearChatBtn.addEventListener("click", () => {
  sessionGeneration += 1;
  isSearching = false;
  lastAnalysis = null;
  sendBtn.disabled = false;
  sendBtn.textContent = "Send";
  clearError();
  initChat();
  chatInput.focus();
});

promptButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const promptText = btn.getAttribute("data-prompt") || "";
    submitSearch(promptText);
  });
});

getStartedBtn.addEventListener("click", () => {
  document.getElementById("chatbot").scrollIntoView({ behavior: "smooth" });
  chatInput.focus();
});

if (filterAllBtn) {
  filterAllBtn.addEventListener("click", () => setFilterMode("all"));
}
if (filterPriorityBtn) {
  filterPriorityBtn.addEventListener("click", () => setFilterMode("priority"));
}
if (filterBeginnerBtn) {
  filterBeginnerBtn.addEventListener("click", () => setFilterMode("beginner"));
}
if (filterIndepthBtn) {
  filterIndepthBtn.addEventListener("click", () => setFilterMode("indepth"));
}

if (recentToggleBtn) {
  recentToggleBtn.addEventListener("click", () => {
    historyOpen = !historyOpen;
    renderRecentSearches();
  });
}

if (recentClearBtn) {
  recentClearBtn.addEventListener("click", () => {
    clearRecentSearches();
  });
}

exploreVideosBtn.addEventListener("click", () => {
  document.getElementById("chatbot").scrollIntoView({ behavior: "smooth" });
  submitSearch("Python programming tutorials for beginners");
});

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-theme");
    const nextTheme = isDark ? "dark" : "light";
    syncThemeUI(isDark);
    syncHeroVantaTheme(isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (_err) {
      // Ignore storage errors
    }
  });
}

if (feedbackForm && feedbackStatus) {
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("contact-name");
    const sender = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "Student";
    feedbackStatus.textContent = `Thanks, ${sender}! Your topic feedback has been recorded for RILORA DIGITAL SOLUTIONS.`;
    feedbackForm.reset();
  });
}

const GITHUB_REPO_URL = "https://github.com/ashishkothapalli2408/rilora-ai-youtube-chatbot";
document.querySelectorAll(`a[href="${GITHUB_REPO_URL}"]`).forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    window.open(GITHUB_REPO_URL, "_blank", "noopener,noreferrer");
  });
});

const STARFIELD_MARGIN = 48;
const STAR_LAYERS = [
  { name: "far", radiusMin: 0.75, radiusMax: 1.35, driftSpeed: 6, twinkleSpeedMin: 0.65, twinkleSpeedMax: 1.35, parallaxFactor: 10, alphaMin: 0.22, alphaMax: 0.56, countRatio: 0.52, hasGlint: false },
  { name: "mid", radiusMin: 1.25, radiusMax: 2.05, driftSpeed: 12, twinkleSpeedMin: 1.05, twinkleSpeedMax: 2.0, parallaxFactor: 24, alphaMin: 0.36, alphaMax: 0.78, countRatio: 0.32, hasGlint: false },
  { name: "near", radiusMin: 1.85, radiusMax: 2.95, driftSpeed: 21, twinkleSpeedMin: 1.45, twinkleSpeedMax: 2.65, parallaxFactor: 42, alphaMin: 0.52, alphaMax: 0.96, countRatio: 0.16, hasGlint: true },
];
const LIGHT_STAR_COLORS = ["37, 99, 235", "67, 56, 202", "59, 130, 246", "5, 150, 105"];
const DARK_STAR_COLORS = ["248, 250, 252", "219, 234, 254", "147, 197, 253", "110, 231, 183"];

let starfieldDrawFn = null;

function syncHeroVantaTheme(_isDark) {
  if (typeof starfieldDrawFn === "function") {
    starfieldDrawFn();
  }
}

function wrapStarCoord(value, max) {
  const span = Math.max(1, max + STARFIELD_MARGIN * 2);
  let shifted = (value + STARFIELD_MARGIN) % span;
  if (shifted < 0) shifted += span;
  return shifted - STARFIELD_MARGIN;
}

function initGlobalStarfield() {
  const canvas = document.getElementById("starfield-canvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const motionQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  let reducedMotion = motionQuery ? motionQuery.matches : false;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let stars = [];
  let rafId = 0;
  let lastTime = 0;
  const targetParallax = { x: 0, y: 0 };
  let currentParallax = { x: 0, y: 0 };

  function pickLayer(roll) {
    let acc = 0;
    for (let i = 0; i < STAR_LAYERS.length; i += 1) {
      acc += STAR_LAYERS[i].countRatio;
      if (roll <= acc) return STAR_LAYERS[i];
    }
    return STAR_LAYERS[STAR_LAYERS.length - 1];
  }

  function buildStars() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(70, Math.min(185, Math.round((width * height) / 8200)));
    const spanX = width + STARFIELD_MARGIN * 2;
    const spanY = height + STARFIELD_MARGIN * 2;
    stars = [];
    for (let i = 0; i < count; i += 1) {
      const layer = pickLayer(Math.random());
      const colorRoll = Math.random();
      const colorIndex = colorRoll > 0.86 ? 3 : Math.floor(Math.random() * 3);
      stars.push({
        x: Math.random() * spanX - STARFIELD_MARGIN,
        y: Math.random() * spanY - STARFIELD_MARGIN,
        radius: layer.radiusMin + Math.random() * (layer.radiusMax - layer.radiusMin),
        layer: layer.name,
        driftSpeed: layer.driftSpeed * (0.85 + Math.random() * 0.35),
        twinkleSpeed: layer.twinkleSpeedMin + Math.random() * (layer.twinkleSpeedMax - layer.twinkleSpeedMin),
        twinklePhase: Math.random() * Math.PI * 2,
        parallaxFactor: layer.parallaxFactor,
        alphaMin: layer.alphaMin,
        alphaMax: layer.alphaMax,
        colorIndex,
        hasGlint: layer.hasGlint && Math.random() > 0.45,
      });
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.body.classList.contains("dark-theme");
    const palette = isDark ? DARK_STAR_COLORS : LIGHT_STAR_COLORS;
    const ox = reducedMotion ? 0 : currentParallax.x;
    const oy = reducedMotion ? 0 : currentParallax.y;

    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const px = wrapStarCoord(s.x + ox * s.parallaxFactor, width);
      const py = wrapStarCoord(s.y + oy * s.parallaxFactor, height);
      if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

      const alpha = reducedMotion
        ? (s.alphaMin + s.alphaMax) * 0.52
        : (() => {
            const wave = 0.5 + 0.5 * Math.sin(s.twinklePhase);
            const eased = wave * wave * (3 - 2 * wave);
            return s.alphaMin + eased * (s.alphaMax - s.alphaMin);
          })();
      const rgb = palette[s.colorIndex] || palette[0];

      if (s.layer !== "far") {
        ctx.beginPath();
        ctx.arc(px, py, s.radius * (s.layer === "near" ? 2.6 : 1.9), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(alpha * (isDark ? 0.22 : 0.14)).toFixed(3)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(px, py, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.fill();

      if (s.hasGlint && alpha > (isDark ? 0.72 : 0.62)) {
        const arm = s.radius * 3.1;
        ctx.strokeStyle = `rgba(${rgb}, ${(alpha * (isDark ? 0.52 : 0.36)).toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(px - arm, py);
        ctx.lineTo(px + arm, py);
        ctx.moveTo(px, py - arm);
        ctx.lineTo(px, py + arm);
        ctx.stroke();
      }
    }
  }

  starfieldDrawFn = drawFrame;

  function tick(now) {
    if (reducedMotion) {
      currentParallax = { x: 0, y: 0 };
      drawFrame();
      rafId = 0;
      return;
    }
    const dt = Math.min(lastTime ? (now - lastTime) / 1000 : 1 / 60, 0.1);
    lastTime = now;
    const smooth = 1 - Math.exp(-3.8 * dt);
    currentParallax.x += (targetParallax.x - currentParallax.x) * smooth;
    currentParallax.y += (targetParallax.y - currentParallax.y) * smooth;

    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      s.y = wrapStarCoord(s.y - s.driftSpeed * dt, height);
      s.twinklePhase = (s.twinklePhase + s.twinkleSpeed * dt) % (Math.PI * 2);
    }

    drawFrame();
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (reducedMotion) {
      targetParallax.x = 0;
      targetParallax.y = 0;
      currentParallax = { x: 0, y: 0 };
      drawFrame();
      return;
    }
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  window.addEventListener("resize", () => {
    buildStars();
    drawFrame();
  });
  window.addEventListener(
    "pointermove",
    (event) => {
      if (reducedMotion) return;
      targetParallax.x = Math.max(-1, Math.min(1, (event.clientX / width) * 2 - 1));
      targetParallax.y = Math.max(-1, Math.min(1, (event.clientY / height) * 2 - 1));
    },
    { passive: true }
  );
  const resetParallax = () => {
    targetParallax.x = 0;
    targetParallax.y = 0;
  };
  document.addEventListener("mouseleave", resetParallax);
  window.addEventListener("blur", resetParallax);
  window.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget) resetParallax();
  });
  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", (event) => {
      reducedMotion = event.matches;
      startLoop();
    });
  }

  buildStars();
  startLoop();
}

initTheme();
initGlobalStarfield();
renderRecentSearches();
initChat();
