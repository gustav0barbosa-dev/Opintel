/* ==========================================================================
   OpIntel — Shell do protótipo (navegação, perfis, busca e mapa de telas)
   ========================================================================== */
(function () {
  "use strict";

  var OP = window.OpIntel;
  if (!OP) return;

  var shell = document.getElementById("shell");
  var frame = document.getElementById("frame");
  var frameShell = document.getElementById("frameShell");
  var navRoot = document.getElementById("sidebarNav");
  var roleSelect = document.getElementById("roleSelect");
  var breadcrumb = document.getElementById("breadcrumb");
  var searchInput = document.getElementById("globalSearch");
  var searchResults = document.getElementById("searchResults");
  var mapBackdrop = document.getElementById("mapBackdrop");
  var mapBody = document.getElementById("mapBody");
  var userName = document.getElementById("userName");
  var userRole = document.getElementById("userRole");
  var userAvatar = document.getElementById("userAvatar");
  var statusScreen = document.getElementById("statusScreen");
  var statusRole = document.getElementById("statusRole");

  var state = {
    role: localStorage.getItem("opintel.role") || "solicitante",
    screen: null
  };

  if (!OP.ROLES[state.role]) state.role = "solicitante";

  /* ---------------------------------------------------------------------- */
  /* Utilidades                                                              */
  /* ---------------------------------------------------------------------- */
  function screenOf(id) { return OP.SCREENS[id]; }

  function allowed(screenId, role) {
    var s = screenOf(screenId);
    return !!s && s.roles.indexOf(role) !== -1;
  }

  function firstAllowedScreen(screenId) {
    var s = screenOf(screenId);
    if (!s) return "HELP-01";
    return s.roles[0] || "solicitante";
  }

  function navParentOf(screenId) {
    var s = screenOf(screenId);
    return s && s.parent ? s.parent : screenId;
  }

  function buildNav() {
    navRoot.innerHTML = "";
    var role = state.role;
    OP.NAV_GROUPS.forEach(function (group) {
      if (group.roles.indexOf(role) === -1) return;
      var visible = group.items.filter(function (item) { return allowed(item.screen, role); });
      if (!visible.length) return;

      var wrap = document.createElement("div");
      wrap.className = "nav-group";
      var title = document.createElement("div");
      title.className = "nav-group-title";
      title.textContent = group.title;
      wrap.appendChild(title);

      visible.forEach(function (item) {
        var s = screenOf(item.screen);
        var btn = document.createElement("button");
        btn.className = "nav-item";
        btn.type = "button";
        btn.dataset.screen = item.screen;
        btn.innerHTML =
          '<i data-icon="' + s.icon + '"></i>' +
          '<span class="label">' + s.title + "</span>" +
          (item.badge ? '<span class="nav-badge' + (item.badgeSoft ? " soft" : "") + '">' + item.badge + "</span>" : "");
        btn.addEventListener("click", function () {
          navigate(item.screen);
          shell.classList.remove("nav-open");
        });
        wrap.appendChild(btn);
      });
      navRoot.appendChild(wrap);
    });
    window.OpIntelIcons.hydrate(navRoot);
    highlightNav();
  }

  function highlightNav() {
    var target = state.screen ? navParentOf(state.screen) : null;
    navRoot.querySelectorAll(".nav-item").forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.screen === target);
    });
  }

  function updatePersona() {
    var p = OP.ROLES[state.role];
    userName.textContent = p.name;
    userRole.textContent = p.roleLabel;
    userAvatar.textContent = p.initials;
    userAvatar.className = "avatar " + (p.avatar || "");
    roleSelect.value = state.role;
    statusRole.textContent = p.label;
  }

  function updateBreadcrumb(s) {
    var parts = s.crumb || [s.module, s.title];
    var html = "";
    parts.forEach(function (p, i) {
      if (i > 0) html += '<span class="crumb-sep">/</span>';
      if (i === parts.length - 1) {
        html += '<span class="crumb-current">' + p + "</span>";
      } else {
        html += "<span>" + p + "</span>";
      }
    });
    breadcrumb.innerHTML = html;
  }

  function applyAuthMode(s) {
    var isAuth = s.module === "Acesso";
    shell.classList.toggle("is-auth", isAuth);
    document.getElementById("authReturn").style.display = isAuth ? "inline-flex" : "none";
  }

  /* ---------------------------------------------------------------------- */
  /* Navegação                                                               */
  /* ---------------------------------------------------------------------- */
  function navigate(id, opts) {
    opts = opts || {};
    var s = screenOf(id);
    if (!s) {
      id = "AUTH-01";
      s = screenOf(id);
    }

    // Ajusta o perfil quando o usuário abre uma tela fora do perfil atual.
    if (s.roles.indexOf(state.role) === -1) {
      state.role = s.roles[0];
      localStorage.setItem("opintel.role", state.role);
      updatePersona();
      buildNav();
    }

    state.screen = id;
    applyAuthMode(s);
    updateBreadcrumb(s);
    highlightNav();
    closeSearch();
    document.title = s.title + " · OpIntel";

    var target = s.file;
    if (frame.getAttribute("data-current") !== target) {
      frame.classList.add("is-loading");
      frame.setAttribute("data-current", target);
      frame.src = target;
    } else {
      postToFrame();
    }

    statusScreen.innerHTML = '<span class="status-dot"></span><strong>' + id + "</strong> · " + s.title;

    if (opts.push !== false) {
      var hash = "#" + id;
      if (window.location.hash !== hash) {
        if (opts.replace) history.replaceState(null, "", hash);
        else history.pushState(null, "", hash);
      }
    }

    if (opts.fromMap) mapBackdrop.classList.remove("is-open");
  }

  function postToFrame() {
    if (!frame.contentWindow) return;
    frame.contentWindow.postMessage({ type: "opintel:init", role: state.role, screen: state.screen }, "*");
  }

  frame.addEventListener("load", function () {
    frame.classList.remove("is-loading");
    postToFrame();
  });

  /* ---------------------------------------------------------------------- */
  /* Perfil                                                                  */
  /* ---------------------------------------------------------------------- */
  function setRole(role, opts) {
    if (!OP.ROLES[role]) return;
    state.role = role;
    localStorage.setItem("opintel.role", role);
    updatePersona();
    buildNav();

    if (!state.screen || !allowed(state.screen, role)) {
      navigate(OP.ROLES[role].defaultScreen, { replace: true });
    } else {
      postToFrame();
    }
    if (opts && opts.toast) toast("Visão alterada para " + OP.ROLES[role].label + ".", "info");
  }

  roleSelect.addEventListener("change", function () {
    setRole(roleSelect.value, { toast: true });
  });

  /* ---------------------------------------------------------------------- */
  /* Busca global                                                            */
  /* ---------------------------------------------------------------------- */
  var searchIndex = -1;
  var currentResults = [];

  function openSearch() {
    searchResults.classList.add("is-open");
  }
  function closeSearch() {
    searchResults.classList.remove("is-open");
    searchInput.value = "";
    searchIndex = -1;
    currentResults = [];
  }

  function renderSearch(query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) {
      searchResults.classList.remove("is-open");
      return;
    }
    var results = Object.keys(OP.SCREENS).filter(function (id) {
      var s = OP.SCREENS[id];
      return (id + " " + s.title + " " + s.module + " " + s.desc).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);

    currentResults = results;
    searchIndex = results.length ? 0 : -1;
    if (!results.length) {
      searchResults.innerHTML = '<div class="search-empty">Nenhuma tela encontrada para “' + query + '”.</div>';
      openSearch();
      return;
    }
    searchResults.innerHTML = results.map(function (id, i) {
      var s = OP.SCREENS[id];
      return '<button type="button" class="search-result' + (i === 0 ? " is-focus" : "") + '" data-result="' + id + '">' +
        '<i data-icon="' + s.icon + '"></i>' +
        "<span>" + s.title + "</span>" +
        '<span class="code">' + id + "</span>" +
        "</button>";
    }).join("");
    window.OpIntelIcons.hydrate(searchResults);
    searchResults.querySelectorAll("[data-result]").forEach(function (el) {
      el.addEventListener("click", function () { navigate(el.dataset.result); });
    });
    openSearch();
  }

  function moveSearch(delta) {
    if (!currentResults.length) return;
    searchIndex = (searchIndex + delta + currentResults.length) % currentResults.length;
    searchResults.querySelectorAll(".search-result").forEach(function (el, i) {
      el.classList.toggle("is-focus", i === searchIndex);
    });
    var el = searchResults.querySelectorAll(".search-result")[searchIndex];
    if (el) el.scrollIntoView({ block: "nearest" });
  }

  searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
  searchInput.addEventListener("focus", function () {
    if (searchInput.value.trim()) renderSearch(searchInput.value);
  });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); moveSearch(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveSearch(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (currentResults[searchIndex]) navigate(currentResults[searchIndex]);
    } else if (e.key === "Escape") {
      closeSearch();
      searchInput.blur();
    }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".topbar-search")) closeSearch();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== searchInput && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === "Escape") {
      mapBackdrop.classList.remove("is-open");
      shell.classList.remove("nav-open");
    }
  });

  /* ---------------------------------------------------------------------- */
  /* Mapa de telas                                                           */
  /* ---------------------------------------------------------------------- */
  function buildMap() {
    if (mapBody.dataset.built === "1") return;
    mapBody.innerHTML = OP.MAP_GROUPS.map(function (g) {
      var cards = g.screens.map(function (id) {
        var s = OP.SCREENS[id];
        return '<button type="button" class="map-card" data-screen="' + id + '">' +
          '<span class="map-check"><i data-icon="' + s.icon + '"></i></span>' +
          '<span class="map-copy"><b>' + s.title + "</b><span>" + id + "</span></span>" +
          "</button>";
      }).join("");
      return '<div class="map-group"><div class="map-group-head"><h3>' + g.title +
        '</h3><span class="count">' + g.screens.length + " telas</span></div>" +
        '<div class="map-grid">' + cards + "</div></div>";
    }).join("");
    window.OpIntelIcons.hydrate(mapBody);
    mapBody.querySelectorAll("[data-screen]").forEach(function (el) {
      el.addEventListener("click", function () { navigate(el.dataset.screen, { fromMap: true }); });
    });
    mapBody.dataset.built = "1";
  }

  function openMap() {
    buildMap();
    mapBackdrop.classList.add("is-open");
    highlightMap();
  }

  function highlightMap() {
    mapBody.querySelectorAll("[data-screen]").forEach(function (el) {
      el.classList.toggle("is-current", el.dataset.screen === state.screen);
    });
  }

  document.querySelectorAll("[data-open-map]").forEach(function (el) {
    el.addEventListener("click", openMap);
  });
  document.getElementById("mapClose").addEventListener("click", function () {
    mapBackdrop.classList.remove("is-open");
  });
  mapBackdrop.addEventListener("click", function (e) {
    if (e.target === mapBackdrop) mapBackdrop.classList.remove("is-open");
  });

  /* ---------------------------------------------------------------------- */
  /* Ações do shell                                                          */
  /* ---------------------------------------------------------------------- */
  document.querySelectorAll("[data-shell-screen]").forEach(function (el) {
    el.addEventListener("click", function () {
      navigate(el.dataset.shellScreen);
      shell.classList.remove("nav-open");
    });
  });

  document.getElementById("workspaceSwitch").addEventListener("click", function () {
    navigate("AUTH-03");
  });

  document.getElementById("logoutBtn").addEventListener("click", function () {
    navigate("AUTH-01");
    toast("Sessão encerrada no protótipo.", "info");
  });

  document.getElementById("menuToggle").addEventListener("click", function () {
    shell.classList.toggle("nav-open");
  });

  document.getElementById("authReturn").addEventListener("click", function () {
    navigate(OP.ROLES[state.role].defaultScreen);
  });

  /* ---------------------------------------------------------------------- */
  /* Mensagens das telas                                                     */
  /* ---------------------------------------------------------------------- */
  window.addEventListener("message", function (e) {
    var data = e.data || {};
    if (data.type === "opintel:navigate" && data.screen) {
      navigate(data.screen);
    } else if (data.type === "opintel:role" && data.role) {
      setRole(data.role);
    } else if (data.type === "opintel:toast") {
      toast(data.message || "Ação concluída.", data.tone || "success");
    } else if (data.type === "opintel:map") {
      openMap();
    }
  });

  /* ---------------------------------------------------------------------- */
  /* Toast do shell                                                          */
  /* ---------------------------------------------------------------------- */
  var toastWrap = document.createElement("div");
  toastWrap.className = "toast-wrap";
  document.body.appendChild(toastWrap);

  function toast(message, tone) {
    var el = document.createElement("div");
    el.className = "toast" + (tone === "error" ? " is-error" : tone === "warning" ? " is-warning" : "");
    var icon = tone === "error" ? "alert-circle" : tone === "warning" ? "alert" : "check-circle";
    el.innerHTML = "<i data-icon=\"" + icon + "\"></i><span>" + message + "</span>";
    toastWrap.appendChild(el);
    window.OpIntelIcons.hydrate(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(5px)";
      el.style.transition = "all .22s ease";
      setTimeout(function () { el.remove(); }, 240);
    }, 2600);
  }

  /* ---------------------------------------------------------------------- */
  /* Roteamento                                                              */
  /* ---------------------------------------------------------------------- */
  function screenFromHash() {
    var hash = (window.location.hash || "").replace(/^#/, "").trim();
    return OP.SCREENS[hash] ? hash : "AUTH-01";
  }

  window.addEventListener("hashchange", function () {
    var id = screenFromHash();
    if (id !== state.screen) navigate(id, { push: false });
  });

  /* Inicialização */
  updatePersona();
  buildNav();
  navigate(screenFromHash(), { push: false, replace: true });
})();
