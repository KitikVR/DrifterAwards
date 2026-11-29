(function () {
  "use strict";

  var creators = Array.isArray(window.CREATORS) ? window.CREATORS : [];
  var assets = window.SITE_ASSETS || {};
  var config = window.SITE_CONFIG || {};
  var SUPABASE_URL = String(config.supabaseUrl || "").replace(/\/$/, "");
  var SUPABASE_KEY = String(config.supabaseAnonKey || "");
  var TURNSTILE_KEY = String(config.turnstileSiteKey || "");
  var VOTER_KEY = "drifter-awards-voter-id";
  var AUTH_KEY = "drifter-awards-auth";

  var ALL_NAMES = creators.map(function (creator) { return creator.name; });

  var CATEGORIES = [
    {
      id: "funny",
      icon: "😂",
      title: "Funniest Creator",
      desc: "Who makes you laugh out loud?",
      names: ALL_NAMES
    },
    {
      id: "editing",
      icon: "🎬",
      title: "Best Editing",
      desc: "Sharp cuts, smooth transitions, clean edits.",
      names: ALL_NAMES
    },
    {
      id: "animator",
      icon: "🎞️",
      title: "Best Animator",
      desc: "The smoothest Orion Drift animations.",
      names: ["Lun0o", "KitikVR"]
    },
    {
      id: "skilled",
      icon: "🕹️",
      title: "Most Skilled",
      desc: "The best player in the drift.",
      names: ALL_NAMES
    },
    {
      id: "best",
      icon: "👑",
      title: "GOATED",
      desc: "Simply the best creator out there.",
      names: ALL_NAMES
    },
    {
      id: "art",
      icon: "🎨",
      title: "Best 2D Artist",
      desc: "The sharpest drawings and fan art.",
      names: ["Purple_astro", "TwentySeven"]
    },
    {
      id: "news",
      icon: "📰",
      title: "Game News Creator",
      desc: "Who keeps the community up to date?",
      names: ALL_NAMES
    }
  ];

  var VOTE_KEY = "drifter-awards-votes-v2";
  var memoryVotes = {};
  var votes = loadVotes();
  var activeCategory = CATEGORIES[0].id;
  var activeFilter = "all";
  var query = "";

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  var tabLists = all(".js-tabs");
  var nomineeGrids = all(".js-nominees");
  var titleEls = all(".js-title");
  var descEls = all(".js-desc");
  var emojiEls = all(".js-emoji");
  var countEls = all(".js-count");
  var pickEls = all(".js-pick");
  var dotEls = all(".js-dots");
  var progressEls = all(".js-progress");
  var statusEls = all(".js-status");
  var directoryGrid = document.getElementById("directory-grid");
  var searchInput = document.getElementById("search");
  var emptyState = document.getElementById("empty-state");
  var filterButtons = all(".filter");
  var voteMenu = document.getElementById("vote-menu");
  var voteTriggers = all("#vote-trigger, [data-open-vote]");
  var resultCard = document.getElementById("result-card");
  var resultList = document.getElementById("result-list");
  var showResultButton = document.getElementById("show-result");
  var suggestModal = document.getElementById("suggest-modal");
  var suggestForm = document.getElementById("suggest-form");
  var suggestStatus = document.getElementById("suggest-status");
  var suggestSubmit = document.getElementById("suggest-submit");
  var lastSuggestTrigger = null;
  var previouslyComplete = CATEGORIES.every(function (category) { return Boolean(votes[category.id]); });

  var icons = {
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.07-12.07z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>'
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function safeUrl(value) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    var candidate = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
    try {
      var url = new URL(candidate);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  function validSocialUrl(value, platform) {
    var candidate = safeUrl(value);
    if (!candidate) return "";
    var host = "";
    try { host = new URL(candidate).hostname.toLowerCase().replace(/^www\./, ""); } catch (error) { return ""; }
    var isTiktok = host === "tiktok.com" || /\.tiktok\.com$/.test(host);
    var isYoutube = host === "youtube.com" || /\.youtube\.com$/.test(host) ||
      host === "youtu.be" || /\.youtu\.be$/.test(host);
    return platform === "tiktok" ? (isTiktok ? candidate : "") : (isYoutube ? candidate : "");
  }

  function initials(name) {
    var parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  function loadVotes() {
    try {
      var raw = window.localStorage.getItem(VOTE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return memoryVotes;
    }
  }

  function saveVotes() {
    memoryVotes = votes;
    try { window.localStorage.setItem(VOTE_KEY, JSON.stringify(votes)); } catch (error) { /* ignore */ }
  }

  function getCategory(id) {
    for (var i = 0; i < CATEGORIES.length; i += 1) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return CATEGORIES[0];
  }

  function findCreator(name) {
    for (var i = 0; i < creators.length; i += 1) {
      if (creators[i].name === name) return creators[i];
    }
    return null;
  }

  var statusTimer = null;
  function setStatus(message, good) {
    statusEls.forEach(function (el) {
      el.textContent = message;
      el.classList.toggle("is-good", Boolean(good));
    });
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      statusEls.forEach(function (el) {
        el.textContent = "";
        el.classList.remove("is-good");
      });
    }, 3200);
  }

  function avatarMarkup(creator, safeName, className) {
    var cls = className || "avatar";
    var label = '<span class="' + cls + '__initials">' + escapeHtml(initials(creator.name)) + "</span>";
    var source = escapeHtml(creator.avatar || "");
    if (!source) return '<span class="' + cls + '">' + label + "</span>";
    return '<span class="' + cls + '">' + label +
      '<img src="' + source + '" alt="Avatar: ' + safeName + '" loading="lazy" /></span>';
  }

  function socialLink(url, platform, safeName) {
    if (!url) return "";
    var labels = { tiktok: "TikTok", youtube: "YouTube", discord: "Discord" };
    var label = labels[platform] || platform;
    return '<a class="social-link social-link--' + platform + '" href="' + escapeHtml(url) +
      '" target="_blank" rel="noopener noreferrer" aria-label="' + label + ": " + safeName + '">' +
      icons[platform] + "<span>" + label + "</span></a>";
  }

  function socialIconLink(url, platform, safeName) {
    if (!url) return "";
    var labels = { tiktok: "TikTok", youtube: "YouTube", discord: "Discord" };
    var label = labels[platform] || platform;
    return '<a class="nominee__social nominee__social--' + platform + '" href="' + escapeHtml(url) +
      '" target="_blank" rel="noopener noreferrer" aria-label="' + label + ": " + safeName +
      '" title="' + label + '">' + icons[platform] + "</a>";
  }

  /* ---------- Supabase + protected anonymous sessions ---------- */

  function supabaseReady() {
    return Boolean(SUPABASE_URL && SUPABASE_KEY && /^https:\/\//i.test(SUPABASE_URL));
  }

  function protectedMode() {
    return Boolean(TURNSTILE_KEY);
  }

  function decodeJwtPayload(token) {
    try {
      var part = String(token || "").split(".")[1];
      if (!part) return null;
      return JSON.parse(window.atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    } catch (error) {
      return null;
    }
  }

  function loadAuthSession() {
    try {
      var raw = window.localStorage.getItem(AUTH_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || !parsed.access_token || !parsed.refresh_token) return null;
      return parsed;
    } catch (error) {
      return null;
    }
  }

  var authSession = loadAuthSession();
  var authPending = null;

  function saveAuthSession(session) {
    var payload = decodeJwtPayload(session.access_token);
    var expiresAt = Number(session.expires_at) || (payload && Number(payload.exp)) ||
      Math.floor(Date.now() / 1000) + 3600;
    authSession = {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: expiresAt,
      user_id: (session.user && session.user.id) || (payload && payload.sub) || ""
    };
    try { window.localStorage.setItem(AUTH_KEY, JSON.stringify(authSession)); } catch (error) { /* ignore */ }
  }

  function clearAuthSession() {
    authSession = null;
    try { window.localStorage.removeItem(AUTH_KEY); } catch (error) { /* ignore */ }
  }

  function sessionIsFresh() {
    return Boolean(authSession && authSession.access_token &&
      Number(authSession.expires_at) > Math.floor(Date.now() / 1000) + 60);
  }

  function getVoterId() {
    if (protectedMode() && authSession && authSession.user_id) return authSession.user_id;
    var id = "";
    try { id = window.localStorage.getItem(VOTER_KEY) || ""; } catch (error) { /* ignore */ }
    if (!id) {
      id = window.crypto && window.crypto.randomUUID
        ? window.crypto.randomUUID()
        : "v-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
      try { window.localStorage.setItem(VOTER_KEY, id); } catch (error) { /* ignore */ }
    }
    return id;
  }

  /* Turnstile: invisible, one fresh token per anonymous sign-in */
  var turnstileReady = null;
  var turnstileWidget = null;
  var turnstileResolve = null;
  var turnstileReject = null;
  var turnstileTimer = null;

  function loadTurnstile() {
    if (window.turnstile && typeof window.turnstile.render === "function") {
      return Promise.resolve(window.turnstile);
    }
    if (turnstileReady) return turnstileReady;
    turnstileReady = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = function () {
        if (window.turnstile && typeof window.turnstile.render === "function") resolve(window.turnstile);
        else reject(new Error("Turnstile did not initialize"));
      };
      script.onerror = function () { reject(new Error("Turnstile failed to load")); };
      document.head.appendChild(script);
    }).catch(function (error) {
      turnstileReady = null;
      throw error;
    });
    return turnstileReady;
  }

  function finishTurnstile(token, error) {
    var resolve = turnstileResolve;
    var reject = turnstileReject;
    turnstileResolve = null;
    turnstileReject = null;
    if (turnstileTimer) { window.clearTimeout(turnstileTimer); turnstileTimer = null; }
    if (error) { if (reject) reject(error); }
    else if (resolve) resolve(token);
  }

  function getTurnstileToken() {
    if (!protectedMode()) return Promise.resolve("");
    return loadTurnstile().then(function (turnstile) {
      return new Promise(function (resolve, reject) {
        if (turnstileResolve) { reject(new Error("Verification already in progress")); return; }
        turnstileResolve = resolve;
        turnstileReject = reject;
        turnstileTimer = window.setTimeout(function () {
          finishTurnstile(null, new Error("Turnstile timed out"));
        }, 20000);

        var container = document.getElementById("turnstile-container");
        if (!container) {
          container = document.createElement("div");
          container.id = "turnstile-container";
          container.setAttribute("aria-hidden", "true");
          container.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;pointer-events:none;";
          document.body.appendChild(container);
        }
        try {
          if (turnstileWidget == null) {
            turnstileWidget = turnstile.render(container, {
              sitekey: TURNSTILE_KEY,
              size: "invisible",
              execution: "execute",
              callback: function (token) { finishTurnstile(token, null); },
              "error-callback": function () { finishTurnstile(null, new Error("Turnstile challenge failed")); }
            });
          } else {
            turnstile.reset(turnstileWidget);
          }
          turnstile.execute(turnstileWidget);
        } catch (error) {
          finishTurnstile(null, error);
        }
      });
    });
  }

  function parseSession(response) {
    if (!response.ok) {
      return response.text().then(function (text) {
        throw new Error("Auth " + response.status + ": " + text.slice(0, 200));
      });
    }
    return response.json().then(function (data) {
      var session = data && data.session;
      if (!session || !session.access_token || !session.refresh_token) {
        throw new Error("Anonymous session was not returned");
      }
      return session;
    });
  }

  function signInAnonymously() {
    return getTurnstileToken().then(function (token) {
      return fetch(SUPABASE_URL + "/auth/v1/signup", {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + SUPABASE_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          data: {},
          gotrue_meta_security: { captcha_token: token || undefined }
        })
      }).then(parseSession);
    });
  }

  function refreshSession(session) {
    return fetch(SUPABASE_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    }).then(parseSession);
  }

  function ensureAuth() {
    if (!supabaseReady() || !protectedMode()) return Promise.resolve(null);
    if (sessionIsFresh()) return Promise.resolve(authSession.access_token);
    if (authPending) return authPending;
    var attempt = authSession && authSession.refresh_token
      ? refreshSession(authSession).catch(function () {
          clearAuthSession();
          return signInAnonymously();
        })
      : signInAnonymously();
    authPending = attempt.then(function (session) {
      saveAuthSession(session);
      return session.access_token;
    }).then(function (token) {
      authPending = null;
      return token;
    }, function (error) {
      authPending = null;
      throw error;
    });
    return authPending;
  }

  function supabaseRequest(path, options) {
    if (!supabaseReady()) return Promise.resolve(null);
    var settings = options || {};
    function send(token) {
      var headers = {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + (token || SUPABASE_KEY)
      };
      if (settings.body) headers["Content-Type"] = "application/json";
      if (settings.prefer) headers.Prefer = settings.prefer;
      return fetch(SUPABASE_URL + "/rest/v1/" + path, {
        method: settings.method || "GET",
        headers: headers,
        body: settings.body ? JSON.stringify(settings.body) : undefined,
        keepalive: true
      }).then(function (response) {
        if (!response.ok) throw new Error("Supabase " + response.status);
        return settings.parse === false ? true : response.json();
      });
    }
    if (!settings.auth) return send(null);
    return ensureAuth().then(send);
  }

  function syncVote(categoryId, creatorName) {
    if (!supabaseReady()) return;
    ensureAuth().then(function () {
      var voter = getVoterId();
      if (creatorName) {
        return supabaseRequest("votes?on_conflict=voter_id,category", {
          auth: true,
          method: "POST",
          prefer: "resolution=merge-duplicates,return=minimal",
          body: { voter_id: voter, category: categoryId, creator: creatorName, updated_at: new Date().toISOString() },
          parse: false
        });
      }
      return supabaseRequest("votes?voter_id=eq." + encodeURIComponent(voter) + "&category=eq." + encodeURIComponent(categoryId), {
        auth: true,
        method: "DELETE",
        prefer: "return=minimal",
        parse: false
      });
    }).then(loadStats).catch(function () {
      setStatus("Vote could not sync online. Try again.", false);
    });
  }

  function resetRemoteVotes() {
    if (!supabaseReady()) return;
    ensureAuth().then(function () {
      return supabaseRequest("votes?voter_id=eq." + encodeURIComponent(getVoterId()), {
        auth: true,
        method: "DELETE",
        prefer: "return=minimal",
        parse: false
      });
    }).then(loadStats).catch(function () {
      setStatus("Could not clear votes online. Try again.", false);
    });
  }

  /* ---------- Community results ---------- */

  var statsGrid = document.getElementById("stats-grid");
  var statsStatus = document.getElementById("stats-status");
  var statsLoading = false;
  var statsQueued = false;

  function setStatsStatus(message) {
    if (statsStatus) statsStatus.textContent = message;
  }

  function renderStats(rows) {
    if (!statsGrid) return;
    var byCategory = {};
    rows.forEach(function (row) {
      if (!row || !row.category || !row.creator) return;
      if (!byCategory[row.category]) byCategory[row.category] = [];
      byCategory[row.category].push({ creator: row.creator, total: Number(row.total) || 0 });
    });
    statsGrid.innerHTML = CATEGORIES.map(function (category) {
      var entries = (byCategory[category.id] || []).sort(function (a, b) { return b.total - a.total; });
      var total = entries.reduce(function (sum, entry) { return sum + entry.total; }, 0);
      var max = entries.length ? entries[0].total : 0;
      var list = entries.length ? entries.map(function (entry) {
        var width = max ? Math.max(4, Math.round((entry.total / max) * 100)) : 0;
        var creator = findCreator(entry.creator);
        var name = creator ? creator.name : entry.creator;
        return '<div class="stat-row">' +
          '<div class="stat-row__label"><span>' + escapeHtml(name) + "</span><span>" + entry.total + "</span></div>" +
          '<div class="stat-row__track"><div class="stat-row__fill" style="width:' + width + '%"></div></div>' +
        "</div>";
      }).join("") : '<p class="stat-empty">No votes yet.</p>';
      return '<article class="stat-card">' +
        '<div class="stat-card__head"><h3>' + escapeHtml(category.title) + "</h3>" +
        '<span class="stat-card__total">' + total + " votes</span></div>" + list + "</article>";
    }).join("");
  }

  function loadStats() {
    if (!statsGrid) return;
    if (statsLoading) { statsQueued = true; return; }
    if (!supabaseReady()) {
      statsGrid.innerHTML = '<div class="stats-note">Statistics are not connected yet. Open <code>data/config.js</code>, add your Supabase URL and publishable key, then follow the setup in <code>README.md</code>.</div>';
      return;
    }
    statsLoading = true;
    setStatsStatus("Loading…");
    supabaseRequest("vote_counts?select=category,creator,total", { method: "GET" })
      .then(function (rows) {
        renderStats(Array.isArray(rows) ? rows : []);
        setStatsStatus("Updated just now.");
      })
      .catch(function () {
        statsGrid.innerHTML = '<div class="stats-note">Could not load statistics. Check your Supabase URL, publishable key and the SQL setup in <code>README.md</code>.</div>';
        setStatsStatus("");
      })
      .then(function () {
        statsLoading = false;
        if (statsQueued) {
          statsQueued = false;
          loadStats();
        }
      });
  }

  /* ---------- Voting ---------- */

  function renderProgress() {
    var picked = CATEGORIES.filter(function (category) { return Boolean(votes[category.id]); }).length;
    var dots = CATEGORIES.map(function (category) {
      return '<span class="vote-dot' + (votes[category.id] ? " is-filled" : "") + '"></span>';
    }).join("");
    dotEls.forEach(function (container) { container.innerHTML = dots; });
    progressEls.forEach(function (el) { el.textContent = picked + "/" + CATEGORIES.length; });

    var complete = picked === CATEGORIES.length;
    if (showResultButton) showResultButton.hidden = !complete;
    if (resultCard) {
      if (!complete && resultCard.classList.contains("is-open")) hideResult();
      if (complete && !previouslyComplete) showResult();
    }
    previouslyComplete = complete;
  }

  function renderTabs() {
    var markup = CATEGORIES.map(function (category) {
      var isActive = category.id === activeCategory;
      var picked = votes[category.id];
      return '<button class="category-tab' + (isActive ? " is-active" : "") +
        '" type="button" role="tab" aria-selected="' + isActive +
        '" data-cat="' + escapeHtml(category.id) + '">' +
        '<span class="category-tab__icon" aria-hidden="true">' + category.icon + "</span>" +
        '<span class="category-tab__text"><strong>' + escapeHtml(category.title) + "</strong>" +
        '<small><span class="category-tab__count">' + category.names.length + " nominees</span>" +
        '<span class="category-tab__pick">' + (picked ? escapeHtml(picked) : "No pick") + "</span></small></span>" +
        "</button>";
    }).join("");
    tabLists.forEach(function (list) { list.innerHTML = markup; });
    renderProgress();
  }

  function renderCategory() {
    var category = getCategory(activeCategory);
    titleEls.forEach(function (el) { el.textContent = category.title; });
    descEls.forEach(function (el) { el.textContent = category.desc; });
    emojiEls.forEach(function (el) { el.textContent = category.icon; });

    var nominees = category.names.map(findCreator).filter(Boolean);
    countEls.forEach(function (el) { el.textContent = nominees.length + " nominees"; });
    var markup = nominees.map(function (creator, index) {
      var safeName = escapeHtml(creator.name || "Unnamed");
      var selected = votes[category.id] === creator.name;
      return '<div class="nominee' + (selected ? " is-selected" : "") + '" data-name="' + safeName + '">' +
        '<button class="nominee__vote" type="button" data-name="' + safeName +
        '" aria-pressed="' + selected + '" aria-label="Vote for ' + safeName + '">' +
          '<span class="nominee__rank">' + String(index + 1).padStart(2, "0") + "</span>" +
          avatarMarkup(creator, safeName, "nominee__avatar") +
          '<span class="nominee__meta"><strong>' + safeName + "</strong></span>" +
          '<span class="nominee__check" aria-hidden="true">✓</span>' +
        "</button>" +
        '<div class="nominee__socials">' +
          socialIconLink(safeUrl(creator.tiktok), "tiktok", safeName) +
          socialIconLink(safeUrl(creator.youtube), "youtube", safeName) +
          socialIconLink(safeUrl(creator.discord), "discord", safeName) +
        "</div>" +
      "</div>";
    }).join("");
    nomineeGrids.forEach(function (grid) {
      grid.classList.toggle("is-compact", nominees.length <= 2);
      grid.innerHTML = markup;
    });
    pickEls.forEach(function (el) { el.textContent = votes[category.id] || "—"; });
  }

  function voteFor(name) {
    var category = getCategory(activeCategory);
    if (votes[category.id] === name) {
      delete votes[category.id];
      setStatus("Vote removed for " + name + ".");
    } else {
      votes[category.id] = name;
      setStatus("Vote saved: " + name + " — " + category.title, true);
    }
    saveVotes();
    renderCategory();
    renderTabs();
    syncVote(category.id, votes[category.id] || null);
  }

  function copyPicks() {
    var lines = CATEGORIES.map(function (category) {
      return category.title + ": " + (votes[category.id] || "—");
    });
    var text = "My Drifter Awards picks\n" + lines.join("\n");

    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
      area.remove();
      setStatus(ok ? "Picks copied to clipboard." : "Couldn't copy — select the picks manually.", ok);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus("Picks copied to clipboard.", true);
      }, fallback);
    } else {
      fallback();
    }
  }

  function resetVotes() {
    votes = {};
    saveVotes();
    renderCategory();
    renderTabs();
    setStatus("All votes reset.");
    resetRemoteVotes();
  }

  /* ---------- Directory ---------- */

  function matches(creator) {
    if (activeFilter === "tiktok" && !safeUrl(creator.tiktok)) return false;
    if (activeFilter === "youtube" && !safeUrl(creator.youtube)) return false;
    if (!query) return true;
    var haystack = [creator.name, creator.handle, creator.description].join(" ").toLowerCase();
    return haystack.indexOf(query) !== -1;
  }

  function cardMarkup(creator) {
    var safeName = escapeHtml(creator.name || "Unnamed");
    var badge = creator.featured
      ? '<span class="card-badge card-badge--fire" aria-label="Fire badge">' + icons.fire + "</span>"
      : "";
    return '<article class="directory-card" data-name="' + safeName + '">' +
      '<button class="card-close" type="button" aria-label="Close creator view">×</button>' +
      badge +
      '<div class="card-top">' +
        avatarMarkup(creator, safeName) +
        '<div class="card-identity">' +
          '<h3 class="card-name">' + safeName + "</h3>" +
          (creator.handle ? '<span class="card-handle">' + escapeHtml(creator.handle) + "</span>" : "") +
        "</div>" +
      "</div>" +
      '<p class="card-description">' + (escapeHtml(creator.description || "") || "No bio yet.") + "</p>" +
      '<div class="card-links">' +
        socialLink(safeUrl(creator.tiktok), "tiktok", safeName) +
        socialLink(safeUrl(creator.youtube), "youtube", safeName) +
        socialLink(safeUrl(creator.discord), "discord", safeName) +
      "</div>" +
    "</article>";
  }

  function renderDirectory() {
    if (!directoryGrid) return;
    closeSpotlight();
    var visible = creators.filter(matches);
    directoryGrid.innerHTML = visible.map(cardMarkup).join("");
    if (emptyState) emptyState.hidden = visible.length > 0;
    if (!creators.length && emptyState) {
      emptyState.textContent = "The lineup is empty — add creators in data/creators.js.";
      emptyState.hidden = false;
    }
    directoryGrid.querySelectorAll(".avatar img").forEach(function (img) {
      img.addEventListener("error", function () { img.remove(); });
    });
    attachCardInteractions();
    setupReveals();
  }

  /* ---------- Card focus (JS tweens so preview advances) ---------- */

  var backdrop = null;
  var focusedCard = null;

  function ensureBackdrop() {
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "spotlight-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      backdrop.addEventListener("click", closeSpotlight);
      document.body.appendChild(backdrop);
    }
    backdrop.classList.add("is-visible");
  }

  function tween(duration, step, done) {
    var started = Date.now();
    function frame() {
      var t = Math.min(1, (Date.now() - started) / duration);
      step(t);
      if (t >= 1) {
        if (done) done();
      } else {
        window.setTimeout(frame, 16);
      }
    }
    frame();
  }

  function animateCardValue(card, prop, target, duration, suffix) {
    if (!card.cardAnim) card.cardAnim = {};
    var state = card.cardAnim[prop];
    var startValue = state ? state.value : (prop === "--zoom" ? 1 : 0);
    if (state && state.stop) state.stop();
    state = { value: startValue, stop: null };
    card.cardAnim[prop] = state;
    var stopped = false;

    state.stop = function () { stopped = true; };
    tween(duration, function (t) {
      if (stopped) return;
      var eased = 1 - Math.pow(1 - t, 3);
      state.value = startValue + (target - startValue) * eased;
      card.style.setProperty(prop, state.value.toFixed(3) + suffix);
    });
  }

  function animateBadge(card, toClose) {
    var badge = card.querySelector(".card-badge");
    if (!badge) return;
    if (badge.badgeStop) badge.badgeStop();
    var stopped = false;
    badge.badgeStop = function () { stopped = true; };
    var start = toClose ? 0 : 1;
    var end = toClose ? 1 : 0;
    tween(toClose ? 340 : 280, function (t) {
      if (stopped) return;
      var eased = 1 - Math.pow(1 - t, 3);
      var p = start + (end - start) * eased;
      badge.style.transform = "translateX(" + (-40 * p).toFixed(1) + "px) scale(" + (1 + 0.08 * p).toFixed(3) + ")";
    });
  }

  function burstSparkles(card) {
    var colors = ["var(--cyan)", "var(--violet)", "var(--pink)", "var(--gold)"];
    for (var i = 0; i < 14; i += 1) {
      var sparkle = document.createElement("span");
      var angle = (Math.PI * 2 * i) / 14;
      var distance = 80 + Math.random() * 80;
      sparkle.className = "card-sparkle";
      sparkle.style.setProperty("--x", (Math.cos(angle) * distance).toFixed(1) + "px");
      sparkle.style.setProperty("--y", (Math.sin(angle) * distance).toFixed(1) + "px");
      sparkle.style.setProperty("--delay", (Math.random() * 0.1).toFixed(2) + "s");
      sparkle.style.background = colors[i % colors.length];
      card.appendChild(sparkle);
      window.setTimeout(function (node) { return function () { node.remove(); }; }(sparkle), 1300);
    }
  }

  function openSpotlight(card) {
    if (focusedCard === card) { closeSpotlight(); return; }
    closeSpotlight();
    focusedCard = card;
    ensureBackdrop();
    document.body.classList.add("spotlight-open");
    card.classList.add("is-focused");
    animateBadge(card, true);
    animateCardValue(card, "--lift", 0, 260, "px");
    animateCardValue(card, "--zoom", 1.1, 320, "");
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    burstSparkles(card);
    var close = card.querySelector(".card-close");
    if (close) close.focus({ preventScroll: true });
  }

  function closeSpotlight() {
    if (!focusedCard) return;
    animateBadge(focusedCard, false);
    animateCardValue(focusedCard, "--zoom", 1, 300, "");
    animateCardValue(focusedCard, "--lift", focusedCard.matches(":hover") ? -8 : 0, 260, "px");
    focusedCard.classList.remove("is-focused");
    focusedCard = null;
    document.body.classList.remove("spotlight-open");
    if (backdrop) backdrop.classList.remove("is-visible");
  }

  function attachCardInteractions() {
    if (!directoryGrid) return;
    directoryGrid.querySelectorAll(".directory-card").forEach(function (card) {
      card.addEventListener("click", function (event) {
        if (event.target.closest && event.target.closest("a, button")) return;
        openSpotlight(card);
      });

      var close = card.querySelector(".card-close");
      if (close) {
        close.addEventListener("click", function (event) {
          event.stopPropagation();
          closeSpotlight();
        });
      }
      card.querySelectorAll(".social-link").forEach(function (link) {
        link.addEventListener("click", function (event) { event.stopPropagation(); });
      });

      card.addEventListener("mouseenter", function () {
        if (focusedCard !== card) animateCardValue(card, "--lift", -8, 260, "px");
      });
      card.addEventListener("mousemove", function (event) {
        if (focusedCard === card) return;
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        card.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((y + 0.5) * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseleave", function () {
        animateCardValue(card, "--lift", 0, 300, "px");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--mx", "50%");
        card.style.setProperty("--my", "50%");
      });
    });
  }

  /* ---------- Reveal ---------- */
  var revealObserver = null;
  var revealFallbackDone = false;

  function markRevealed(element) {
    if (element.classList.contains("directory-card")) element.classList.add("is-revealed");
    else element.classList.add("is-visible");
  }

  function setupReveals() {
    var targets = Array.prototype.slice.call(
      document.querySelectorAll(".reveal:not(.is-visible), .directory-card:not(.is-revealed)")
    );
    if (!targets.length) return;
    if (revealFallbackDone || !("IntersectionObserver" in window)) {
      document.documentElement.classList.add("reveal-instant");
      targets.forEach(markRevealed);
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        var ready = [];
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          ready.push(entry.target);
          revealObserver.unobserve(entry.target);
        });
        if (!ready.length) return;
        window.requestAnimationFrame(function () { ready.forEach(markRevealed); });
      }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    }
    targets.forEach(function (element) { revealObserver.observe(element); });
  }

  window.setTimeout(function () {
    revealFallbackDone = true;
    document.documentElement.classList.add("reveal-instant");
    document
      .querySelectorAll(".reveal:not(.is-visible), .directory-card:not(.is-revealed)")
      .forEach(markRevealed);
  }, 800);

  /* ---------- Background assets ---------- */
  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve(src); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function setupLogo() {
    var logo = document.getElementById("site-logo");
    var brand = document.querySelector(".brand");
    if (!logo || !brand || !assets.logo) return;
    loadImage(assets.logo).then(function (src) {
      if (!src) return;
      logo.src = src;
      logo.hidden = false;
      brand.classList.add("has-logo");
    });
  }

  function setupBackgrounds() {
    var container = document.getElementById("bg-photos");
    var sources = Array.isArray(assets.backgrounds) ? assets.backgrounds : [];
    if (!container || !sources.length) return;
    Promise.all(sources.map(loadImage)).then(function (loaded) {
      var valid = loaded.filter(Boolean);
      if (!valid.length) return;
      var layers = valid.map(function (src, index) {
        var layer = document.createElement("div");
        layer.className = "bg-photos__layer" + (index === 0 ? " is-active" : "");
        layer.style.backgroundImage = "url(" + JSON.stringify(encodeURI(src)) + ")";
        container.appendChild(layer);
        return layer;
      });
      if (layers.length < 2) return;
      var interval = Number(assets.backgroundInterval) || 30000;
      var current = 0;
      window.setInterval(function () {
        var next = (current + 1) % layers.length;
        layers[next].classList.add("is-active");
        layers[current].classList.remove("is-active");
        current = next;
      }, interval);
    });
  }

  function setupBackgroundScroll() {
    var photos = document.getElementById("bg-photos");
    var space = document.querySelector(".space-bg");
    if (!photos || !space) return;
    function update() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var progress = Math.min(1, Math.max(0, y / max));
      photos.style.setProperty("--bg-shift", (-Math.min(180, y * 0.1)).toFixed(1) + "px");
      space.style.setProperty("--bg-dark", (progress * 0.5).toFixed(3));
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  /* ---------- Cursor: exact dot, click-only sparks ---------- */
  function setupCursor() {
    var dot = document.querySelector(".cursor-dot");
    var sparkLayer = document.getElementById("cursor-sparks");
    var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!dot || !sparkLayer || !finePointer || reduced) return;
    document.body.classList.add("has-custom-cursor");

    var ready = false;
    var colors = ["#65e8ff", "#a98bff", "#ff79b0", "#ffd36a", "#ffffff"];

    function spawnSparks(px, py, amount) {
      for (var i = 0; i < amount; i += 1) {
        if (sparkLayer.childElementCount > 45) break;
        let spark = document.createElement("span");
        var angle = Math.random() * Math.PI * 2;
        var distance = 20 + Math.random() * 48;
        var size = 3 + Math.random() * 4;
        var color = colors[Math.floor(Math.random() * colors.length)];
        var duration = 420 + Math.random() * 360;
        spark.className = "cursor-spark";
        spark.style.width = size + "px";
        spark.style.height = size + "px";
        spark.style.background = color;
        spark.style.color = color;
        sparkLayer.appendChild(spark);

        tween(duration, function (t) {
          var eased = 1 - Math.pow(1 - t, 2);
          var sx = px + Math.cos(angle) * distance * eased;
          var sy = py + Math.sin(angle) * distance * eased;
          spark.style.transform = "translate3d(" + sx.toFixed(1) + "px," + sy.toFixed(1) + "px,0)";
          spark.style.opacity = String(Math.max(0, 0.95 * (1 - t)));
        }, function () { spark.remove(); });
      }
    }

    document.addEventListener("mousemove", function (event) {
      if (!ready) {
        ready = true;
        document.body.classList.add("cursor-ready");
      }
      dot.style.transform = "translate3d(" + event.clientX + "px," + event.clientY + "px,0)";
    });

    document.addEventListener("mousedown", function (event) {
      spawnSparks(event.clientX, event.clientY, 9);
      var shock = document.createElement("span");
      var px = event.clientX;
      var py = event.clientY;
      shock.className = "cursor-shock";
      sparkLayer.appendChild(shock);
      tween(560, function (t) {
        var eased = 1 - Math.pow(1 - t, 3);
        var scale = 0.35 + eased * 2.05;
        shock.style.transform = "translate3d(" + px + "px," + py + "px,0) translate(-50%,-50%) scale(" + scale.toFixed(3) + ")";
        shock.style.opacity = String(Math.max(0, 0.95 * (1 - t)));
      }, function () { shock.remove(); });
    });
  }

  /* ---------- Vote menu ---------- */
  var lastVoteTrigger = null;

  function openVoteMenu(trigger) {
    if (!voteMenu) return;
    closeSpotlight();
    lastVoteTrigger = trigger || lastVoteTrigger;
    voteMenu.classList.add("is-open");
    voteMenu.setAttribute("aria-hidden", "false");
    document.body.classList.add("vote-menu-open");
    voteTriggers.forEach(function (el) { el.setAttribute("aria-expanded", "true"); });
    var close = voteMenu.querySelector(".vote-menu__close");
    if (close) close.focus({ preventScroll: true });
  }

  function closeVoteMenu() {
    if (!voteMenu || !voteMenu.classList.contains("is-open")) return;
    voteMenu.classList.remove("is-open");
    voteMenu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("vote-menu-open");
    voteTriggers.forEach(function (el) { el.setAttribute("aria-expanded", "false"); });
    if (lastVoteTrigger && lastVoteTrigger.focus) lastVoteTrigger.focus({ preventScroll: true });
  }

  /* ---------- Result card ---------- */
  function renderResult() {
    if (!resultList) return;
    resultList.innerHTML = CATEGORIES.map(function (category) {
      var creator = findCreator(votes[category.id]);
      if (!creator) return "";
      var safeName = escapeHtml(creator.name);
      return '<div class="result-row">' +
        avatarMarkup(creator, safeName, "result-card__avatar") +
        '<span class="result-row__meta"><small>' + escapeHtml(category.title) + "</small>" +
        "<strong>" + safeName + "</strong></span>" +
        '<span class="result-row__check" aria-hidden="true">✓</span>' +
      "</div>";
    }).join("");
  }

  function showResult() {
    if (!resultCard) return;
    var complete = CATEGORIES.every(function (category) { return Boolean(votes[category.id]); });
    if (!complete) return;
    renderResult();
    resultCard.classList.add("is-open");
    resultCard.setAttribute("aria-hidden", "false");
    document.body.classList.add("result-open");
    var hide = resultCard.querySelector("[data-hide-result]:not(.result-card__backdrop)");
    if (hide) hide.focus({ preventScroll: true });
  }

  function hideResult() {
    if (!resultCard || !resultCard.classList.contains("is-open")) return;
    resultCard.classList.remove("is-open");
    resultCard.setAttribute("aria-hidden", "true");
    document.body.classList.remove("result-open");
    if (showResultButton && !showResultButton.hidden) showResultButton.focus({ preventScroll: true });
  }

  /* ---------- Suggest a creator ---------- */
  function setSuggestStatus(message, good) {
    if (!suggestStatus) return;
    suggestStatus.textContent = message;
    suggestStatus.classList.toggle("is-good", Boolean(good));
  }

  function openSuggestModal(trigger) {
    if (!suggestModal) return;
    closeSpotlight();
    lastSuggestTrigger = trigger || lastSuggestTrigger;
    suggestModal.classList.add("is-open");
    suggestModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("suggest-open");
    setSuggestStatus("");
    var name = document.getElementById("suggest-name");
    if (name) name.focus({ preventScroll: true });
  }

  function closeSuggestModal() {
    if (!suggestModal || !suggestModal.classList.contains("is-open")) return;
    suggestModal.classList.remove("is-open");
    suggestModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("suggest-open");
    if (lastSuggestTrigger && lastSuggestTrigger.focus) lastSuggestTrigger.focus({ preventScroll: true });
  }

  function submitSuggestion(event) {
    event.preventDefault();
    if (!suggestForm || !suggestSubmit) return;
    var nameInput = document.getElementById("suggest-name");
    var tiktokInput = document.getElementById("suggest-tiktok");
    var youtubeInput = document.getElementById("suggest-youtube");
    var noteInput = document.getElementById("suggest-note");
    var name = nameInput ? nameInput.value.trim() : "";
    var rawTiktok = tiktokInput ? tiktokInput.value.trim() : "";
    var rawYoutube = youtubeInput ? youtubeInput.value.trim() : "";
    var tiktok = rawTiktok ? validSocialUrl(rawTiktok, "tiktok") : "";
    var youtube = rawYoutube ? validSocialUrl(rawYoutube, "youtube") : "";
    var note = noteInput ? noteInput.value.trim() : "";

    if (!name) { setSuggestStatus("Add the creator's name.", false); return; }
    if ((rawTiktok && !tiktok) || (rawYoutube && !youtube)) {
      setSuggestStatus("Use a valid TikTok or YouTube link.", false);
      return;
    }
    if (!tiktok && !youtube) { setSuggestStatus("Add at least one TikTok or YouTube link.", false); return; }
    if (!supabaseReady()) { setSuggestStatus("Suggestions are not connected yet.", false); return; }

    suggestSubmit.disabled = true;
    setSuggestStatus(protectedMode() ? "Verifying…" : "Sending…");
    supabaseRequest("suggestions", {
      auth: true,
      method: "POST",
      prefer: "return=minimal",
      body: { name: name, tiktok: tiktok || null, youtube: youtube || null, note: note || null },
      parse: false
    }).then(function () {
      suggestForm.reset();
      setSuggestStatus("Thanks! Your suggestion was sent.", true);
      window.setTimeout(closeSuggestModal, 900);
    }).catch(function () {
      setSuggestStatus("Could not send. Try again in a moment.", false);
    }).then(function () { suggestSubmit.disabled = false; });
  }

  /* ---------- Events & init ---------- */
  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var suggestTrigger = target.closest("#suggest-trigger, [data-open-suggest]");
    if (suggestTrigger) { event.preventDefault(); openSuggestModal(suggestTrigger); return; }
    if (target.closest("[data-close-suggest]")) { closeSuggestModal(); return; }

    var trigger = target.closest("#vote-trigger, [data-open-vote]");
    if (trigger) { event.preventDefault(); openVoteMenu(trigger); return; }
    if (target.closest("#show-result")) { showResult(); return; }
    if (target.closest("[data-hide-result]")) { hideResult(); return; }
    if (target.closest("[data-close-vote]")) { closeVoteMenu(); return; }

    var tab = target.closest(".category-tab");
    if (tab) {
      activeCategory = tab.getAttribute("data-cat") || CATEGORIES[0].id;
      renderTabs();
      renderCategory();
      return;
    }

    var voteButton = target.closest(".nominee__vote");
    if (voteButton) { voteFor(voteButton.getAttribute("data-name")); return; }
    if (target.closest(".js-copy")) { copyPicks(); return; }
    if (target.closest(".js-reset")) { resetVotes(); }
  });

  if (searchInput) {
    searchInput.addEventListener("input", function (event) {
      query = event.target.value.trim().toLowerCase();
      renderDirectory();
    });
  }

  if (suggestForm) suggestForm.addEventListener("submit", submitSuggestion);

  var refreshStatsButton = document.getElementById("refresh-stats");
  if (refreshStatsButton) {
    refreshStatsButton.addEventListener("click", function () { loadStats(); });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (other) {
        var isActive = other === button;
        other.classList.toggle("is-active", isActive);
        other.setAttribute("aria-pressed", String(isActive));
      });
      renderDirectory();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (suggestModal && suggestModal.classList.contains("is-open")) closeSuggestModal();
      else if (resultCard && resultCard.classList.contains("is-open")) hideResult();
      else if (voteMenu && voteMenu.classList.contains("is-open")) closeVoteMenu();
      else closeSpotlight();
      return;
    }
    var tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
    if (event.key === "/" && tag !== "input" && tag !== "textarea" && !(voteMenu && voteMenu.classList.contains("is-open"))) {
      event.preventDefault();
      if (searchInput) searchInput.focus();
    }
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  renderTabs();
  renderCategory();
  renderDirectory();
  loadStats();
  setupLogo();
  setupBackgrounds();
  setupCursor();
  setupBackgroundScroll();
})();
