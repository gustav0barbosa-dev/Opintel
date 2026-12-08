/* ==========================================================================
   OpIntel — Helpers das telas (iframe)
   ========================================================================== */
(function () {
  "use strict";

  var OP = {};

  OP.navigate = function (screen) {
    if (!screen) return;
    parent.postMessage({ type: "opintel:navigate", screen: screen }, "*");
  };
  OP.nav = OP.navigate;

  OP.setRole = function (role) {
    parent.postMessage({ type: "opintel:role", role: role }, "*");
  };

  OP.openMap = function () {
    parent.postMessage({ type: "opintel:map" }, "*");
  };

  OP.toast = function (message, tone) {
    var wrap = document.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "toast" + (tone === "error" ? " is-error" : tone === "warning" ? " is-warning" : "");
    var icon = tone === "error" ? "alert-circle" : tone === "warning" ? "alert" : "check-circle";
    el.innerHTML = '<i data-icon="' + icon + '"></i><span>' + message + "</span>";
    wrap.appendChild(el);
    window.OpIntelIcons.hydrate(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transform = "translateY(5px)";
      el.style.transition = "all .22s ease";
      setTimeout(function () { el.remove(); }, 240);
    }, 2800);
  };

  OP.modal = function (opts) {
    opts = opts || {};
    var backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop is-open";
    backdrop.innerHTML =
      '<div class="modal' + (opts.size === "lg" ? " modal-lg" : "") + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><div><h2>' + (opts.title || "Confirmar ação") + "</h2>" +
          (opts.subtitle ? "<p>" + opts.subtitle + "</p>" : "") + "</div>" +
          '<button type="button" class="modal-close" data-modal-close aria-label="Fechar">×</button></div>' +
        '<div class="modal-body">' + (opts.body || "") + "</div>" +
        '<div class="modal-foot">' +
          (opts.cancelText === null ? "" : '<button type="button" class="btn btn-secondary" data-modal-close>' + (opts.cancelText || "Cancelar") + "</button>") +
          '<button type="button" class="btn ' + (opts.tone === "danger" ? "btn-danger" : "btn-primary") + '" data-modal-confirm>' + (opts.confirmText || "Confirmar") + "</button>" +
        "</div>" +
      "</div>";
    document.body.appendChild(backdrop);
    window.OpIntelIcons.hydrate(backdrop);

    function close() { backdrop.remove(); }
    backdrop.querySelectorAll("[data-modal-close]").forEach(function (b) { b.addEventListener("click", close); });
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
    var confirm = backdrop.querySelector("[data-modal-confirm]");
    if (confirm) {
      confirm.addEventListener("click", function () {
        if (typeof opts.onConfirm === "function") {
          var keep = opts.onConfirm(backdrop);
          if (keep === false) return;
        }
        close();
      });
    }
    return { close: close, el: backdrop };
  };

  OP.confirm = function (message, onConfirm, opts) {
    opts = opts || {};
    return OP.modal({
      title: opts.title || "Confirmar ação",
      subtitle: opts.subtitle,
      body: '<div class="notice ' + (opts.tone === "danger" ? "danger" : "info") + '"><i data-icon="' + (opts.tone === "danger" ? "alert" : "info") + '"></i><div>' + message + "</div></div>" +
        (opts.reason ? '<div class="field mt-12"><label>Justificativa <span class="req">*</span></label><textarea class="textarea" data-confirm-reason placeholder="' + (opts.placeholder || "Descreva a justificativa desta ação") + '"></textarea></div>' : ""),
      confirmText: opts.confirmText || "Confirmar",
      tone: opts.tone,
      onConfirm: function (modal) {
        var reason = modal.querySelector("[data-confirm-reason]");
        if (reason && !reason.value.trim()) {
          reason.classList.add("is-invalid");
          reason.focus();
          return false;
        }
        if (typeof onConfirm === "function") onConfirm(reason ? reason.value.trim() : null);
      }
    });
  };

  /* Delegação de eventos */
  document.addEventListener("click", function (e) {
    var confirmEl = e.target.closest("[data-confirm]");
    if (confirmEl) {
      e.preventDefault();
      var goTarget = confirmEl.getAttribute("data-go");
      var successToast = confirmEl.getAttribute("data-toast-ok");
      OP.confirm(confirmEl.getAttribute("data-confirm"), function (reason) {
        if (successToast) OP.toast(successToast);
        if (goTarget) OP.navigate(goTarget);
      }, {
        title: confirmEl.getAttribute("data-confirm-title") || "Confirmar ação",
        tone: confirmEl.getAttribute("data-confirm-tone") || "",
        confirmText: confirmEl.getAttribute("data-confirm-ok") || "Confirmar",
        reason: confirmEl.hasAttribute("data-confirm-reason"),
        placeholder: confirmEl.getAttribute("data-confirm-placeholder")
      });
      return;
    }

    var go = e.target.closest("[data-go]");
    if (go) {
      e.preventDefault();
      OP.navigate(go.getAttribute("data-go"));
      return;
    }

    var roleEl = e.target.closest("[data-role]");
    if (roleEl) {
      e.preventDefault();
      OP.setRole(roleEl.getAttribute("data-role"));
      return;
    }

    var toastEl = e.target.closest("[data-toast]");
    if (toastEl) {
      e.preventDefault();
      OP.toast(toastEl.getAttribute("data-toast"), toastEl.getAttribute("data-toast-tone") || "success");
      return;
    }

    var mapEl = e.target.closest("[data-open-map]");
    if (mapEl) {
      e.preventDefault();
      OP.openMap();
      return;
    }

    var copyEl = e.target.closest("[data-copy]");
    if (copyEl) {
      e.preventDefault();
      var text = copyEl.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { OP.toast("Copiado: " + text); });
      } else {
        OP.toast("Copiado: " + text);
      }
      return;
    }

    var pw = e.target.closest("[data-toggle-password]");
    if (pw) {
      e.preventDefault();
      var input = document.getElementById(pw.getAttribute("data-toggle-password"));
      if (input) {
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        pw.innerHTML = '<i data-icon="' + (show ? "eye" : "eye") + '"></i>';
        window.OpIntelIcons.hydrate(pw);
        pw.setAttribute("aria-label", show ? "Ocultar senha" : "Mostrar senha");
      }
      return;
    }

    var toggle = e.target.closest("[data-toggle]");
    if (toggle) {
      var sel = toggle.getAttribute("data-toggle");
      var target = document.querySelector(sel);
      if (target) target.classList.toggle("hidden");
      return;
    }

    var modifier = e.target.closest("[data-exclusive]");
    if (modifier) {
      var group = modifier.getAttribute("data-exclusive");
      document.querySelectorAll('[data-exclusive="' + group + '"]').forEach(function (el) {
        el.classList.toggle("is-active", el === modifier);
      });
    }
  });

  /* Tabs */
  function initTabs(root) {
    (root || document).querySelectorAll("[data-tabs-wrap]").forEach(function (wrap) {
      var buttons = wrap.querySelectorAll("[data-tab]");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var name = btn.getAttribute("data-tab");
          buttons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
          wrap.querySelectorAll("[data-panel]").forEach(function (panel) {
            panel.classList.toggle("is-active", panel.getAttribute("data-panel") === name);
          });
        });
      });
    });
  }

  /* Switches visuais */
  function initSwitches(root) {
    (root || document).querySelectorAll(".switch[data-switch]").forEach(function (sw) {
      sw.addEventListener("click", function () {
        sw.classList.toggle("on");
        sw.setAttribute("aria-checked", sw.classList.contains("on") ? "true" : "false");
      });
    });
  }

  /* Filtro de tabela */
  function applyFilter(input) {
    var targetSel = input.getAttribute("data-filter");
    var table = document.querySelector(targetSel);
    if (!table) return;
    var q = input.value.toLowerCase().trim();
    var rows = table.querySelectorAll("tbody tr");
    var visible = 0;
    rows.forEach(function (row) {
      var match = row.textContent.toLowerCase().indexOf(q) !== -1;
      row.style.display = match ? "" : "none";
      if (match) visible++;
    });
    var emptySel = input.getAttribute("data-filter-empty");
    var empty = emptySel ? document.querySelector(emptySel) : null;
    if (empty) empty.classList.toggle("hidden", visible > 0);
    var countSel = input.getAttribute("data-filter-count");
    var count = countSel ? document.querySelector(countSel) : null;
    if (count) count.textContent = visible;
  }

  function initFilters(root) {
    (root || document).querySelectorAll("[data-filter]").forEach(function (input) {
      if (input.dataset.filterReady === "1") return;
      input.dataset.filterReady = "1";
      input.addEventListener("input", function () { applyFilter(input); });
      input.addEventListener("change", function () { applyFilter(input); });
    });
    (root || document).querySelectorAll("[data-filter-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var targetSel = chip.getAttribute("data-filter-chip");
        var input = document.querySelector(targetSel);
        if (!input) return;
        var group = chip.getAttribute("data-chip-group");
        if (group) {
          document.querySelectorAll('[data-chip-group="' + group + '"]').forEach(function (c) { c.classList.remove("is-active"); });
        }
        chip.classList.add("is-active");
        input.value = chip.getAttribute("data-chip-value") || "";
        applyFilter(input);
      });
    });
  }

  /* Seleção em tabela */
  function initSelection(root) {
    (root || document).querySelectorAll("[data-select-all]").forEach(function (master) {
      master.addEventListener("change", function () {
        var table = master.closest("table");
        if (!table) return;
        table.querySelectorAll("[data-row-check]").forEach(function (cb) { cb.checked = master.checked; });
        updateBulk(table);
      });
    });
    (root || document).querySelectorAll("[data-row-check]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var table = cb.closest("table");
        if (table) {
          var all = table.querySelectorAll("[data-row-check]");
          var checked = table.querySelectorAll("[data-row-check]:checked");
          var master = table.querySelector("[data-select-all]");
          if (master) {
            master.checked = all.length === checked.length;
            master.indeterminate = checked.length > 0 && checked.length < all.length;
          }
          updateBulk(table);
        }
      });
    });
  }

  function updateBulk(table) {
    var bulk = document.querySelector("[data-bulkbar]");
    if (!bulk) return;
    var n = table.querySelectorAll("[data-row-check]:checked").length;
    bulk.classList.toggle("hidden", n === 0);
    var label = bulk.querySelector("[data-bulk-count]");
    if (label) label.textContent = n;
  }

  /* Formulários simples */
  function initForms(root) {
    (root || document).querySelectorAll("form[data-validate]").forEach(function (form) {
      if (form.dataset.ready === "1") return;
      form.dataset.ready = "1";
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = true;
        form.querySelectorAll("[required]").forEach(function (field) {
          var ok = field.type === "checkbox" ? field.checked : field.value.trim() !== "";
          if (ok && field.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
          field.classList.toggle("is-invalid", !ok);
          if (!ok && valid) { field.focus(); valid = false; }
        });
        if (!valid) return;
        var msg = form.getAttribute("data-success") || "Informações enviadas com sucesso.";
        OP.toast(msg);
        var go = form.getAttribute("data-success-go");
        if (go) setTimeout(function () { OP.navigate(go); }, 450);
      });
    });
  }

  function initAll(root) {
    initTabs(root);
    initSwitches(root);
    initFilters(root);
    initSelection(root);
    initForms(root);
    window.OpIntelIcons.hydrate(root);
  }

  window.addEventListener("message", function (e) {
    var data = e.data || {};
    if (data.type === "opintel:init") {
      document.documentElement.setAttribute("data-opintel-role", data.role || "");
    }
  });

  document.addEventListener("DOMContentLoaded", function () { initAll(document); });
  if (document.readyState !== "loading") initAll(document);

  window.OP = OP;
})();
