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

  $$("[data-toast]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      toast(el.dataset.toast);
    });
  });

  /* ---------- Sidebar nav active state ---------- */
  $$(".side-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      $$(".side-link").forEach((l) => l.classList.remove("is-active"));
      link.classList.add("is-active");
      const label = link.querySelector("span");
      if (label) toast(`${label.textContent} — demo view`);
    });
  });

  $$(".tile").forEach((tile) => {
    tile.addEventListener("click", (e) => {
      e.preventDefault();
      const label = tile.querySelector("span");
      if (label) toast(`${label.textContent} — demo action`);
    });
  });

  /* ---------- Rewards tabs ---------- */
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

  /* ---------- Count-up numbers ---------- */
  function countUp(el, target, prefix, decimals, duration) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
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

    $$(".core-bar i").forEach((bar) => {
      bar.style.width = (bar.dataset.w || "0") + "%";
    });

    $$("[data-count]").forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || "";
      const decimals = target % 1 !== 0 ? 1 : 0;
      // start from 0 for the animation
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

  /* ---------- Chart day hover (subtle) ---------- */
  $$(".days span").forEach((day) => {
    day.style.cursor = "pointer";
    day.addEventListener("click", () => {
      $$(".days span").forEach((d) => d.classList.remove("is-active"));
      day.classList.add("is-active");
      toast(`Node count for ${day.textContent} — demo`);
    });
  });
})();
