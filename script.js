/* ============================================================
   FLUX — Node Dashboard interactions
   ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;

  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastEl.style.animation = "none";
    void toastEl.offsetWidth;
    toastEl.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  /* ---------- View switching (sidebar nav) ---------- */
  const VIEW_TITLES = {
    home: "Home",
    nodes: "Your Nodes",
    network: "Flux Network",
    apps: "Apps",
    marketplace: "Marketplace",
    xdao: "XDAO",
  };

  function switchView(name, pushHash) {
    if (!VIEW_TITLES[name]) name = "home";

    $$(".view").forEach((v) => {
      v.hidden = v.id !== "view-" + name;
    });
    $$(".side-link").forEach((l) => {
      l.classList.toggle("is-active", l.dataset.view === name);
    });

    document.title = "FLUX — " + VIEW_TITLES[name];
    if (pushHash !== false) {
      try { history.replaceState(null, "", "#" + name); } catch (e) { /* ignore */ }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$(".side-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(link.dataset.view);
    });
  });

  window.addEventListener("hashchange", () => {
    switchView(location.hash.replace("#", ""), false);
  });

  /* ---------- Generic toast actions ---------- */
  $$("[data-toast]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      toast(el.dataset.toast);
    });
  });

  /* ---------- Sidebar tiles ---------- */
  $$(".tile").forEach((tile) => {
    tile.addEventListener("click", (e) => {
      e.preventDefault();
      if (tile.hasAttribute("data-open-deploy")) return; // handled below
      const label = tile.querySelector("span");
      if (label) toast(`${label.textContent} — demo action`);
    });
  });

  /* ---------- Deploy modal ---------- */
  const modal = $("#deployModal");
  let selectedTier = "Cumulus";

  function openModal() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  $$("[data-open-deploy]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  });

  $$("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  $$(".tier").forEach((tier) => {
    tier.addEventListener("click", () => {
      $$(".tier").forEach((t) => t.classList.remove("is-sel"));
      tier.classList.add("is-sel");
      selectedTier = tier.dataset.tier;
    });
  });

  $(".modal-confirm").addEventListener("click", () => {
    closeModal();
    toast(`${selectedTier} node deployment queued — demo`);
  });

  /* ---------- Rewards tabs (home) ---------- */
  const REWARDS = {
    cumulus: {
      "day-flux": "0.37 Flux", "day-token": "+ 0.26 Flux Tokens",
      "week-flux": "0.37 Flux", "week-token": "+ 0.26 Flux Tokens",
      "month-flux": "11.34 Flux", "month-token": "+ 7.94 Flux Tokens",
    },
    nimbus: {
      "day-flux": "0.55 Flux", "day-token": "+ 0.38 Flux Tokens",
      "week-flux": "3.85 Flux", "week-token": "+ 2.66 Flux Tokens",
      "month-flux": "16.50 Flux", "month-token": "+ 11.40 Flux Tokens",
    },
    stratus: {
      "day-flux": "0.92 Flux", "day-token": "+ 0.64 Flux Tokens",
      "week-flux": "6.44 Flux", "week-token": "+ 4.48 Flux Tokens",
      "month-flux": "27.60 Flux", "month-token": "+ 19.20 Flux Tokens",
    },
  };

  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      const data = REWARDS[tab.dataset.tier];
      if (!data) return;
      Object.keys(data).forEach((k) => {
        const el = document.querySelector(`[data-k="${k}"]`);
        if (el) el.textContent = data[k];
      });
    });
  });

  /* ---------- Apps category filter ---------- */
  $$(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$(".filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const cat = chip.dataset.cat;
      $$("#appGrid .app-card").forEach((card) => {
        card.hidden = !(cat === "all" || card.dataset.cat === cat);
      });
    });
  });

  /* ---------- Count-up numbers ---------- */
  function countUp(el, target, prefix, decimals, duration) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = (prefix || "") + val.toFixed(decimals);
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = (prefix || "") + target.toFixed(decimals);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Animated progress (rings, gauge, bars) ---------- */
  function animateProgress() {
    $$(".ring-prog").forEach((c) => {
      const p = parseFloat(c.dataset.p || "0");
      const C = 2 * Math.PI * 19;
      c.style.strokeDashoffset = String(C * (1 - p));
    });

    $$(".gauge-prog").forEach((c) => {
      const p = parseFloat(c.dataset.p || "0");
      const C = 2 * Math.PI * 62;
      c.style.strokeDashoffset = String(C * (1 - p));
    });

    $$(".core-bar i, .region-bar i").forEach((bar) => {
      bar.style.width = (bar.dataset.w || "0") + "%";
    });

    $$("[data-count]").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || "";
      const decimals = target % 1 !== 0 ? 1 : 0;
      el.textContent = prefix + (0).toFixed(decimals);
      countUp(el, target, prefix, decimals, 1100);
    });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateProgress();
            io.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    const layout = $(".layout");
    if (layout) io.observe(layout);
    else animateProgress();
  } else {
    animateProgress();
  }

  /* ---------- Chart day click (home) ---------- */
  $$(".days span").forEach((day) => {
    day.style.cursor = "pointer";
    day.addEventListener("click", () => {
      $$(".days span").forEach((d) => d.classList.remove("is-active"));
      day.classList.add("is-active");
      toast(`Node count for ${day.textContent} — demo`);
    });
  });

  /* ---------- Deep link on load ---------- */
  const initial = location.hash.replace("#", "");
  if (initial && VIEW_TITLES[initial]) switchView(initial, false);
})();
