/* ============================================================
   Magengrim Host — Client Area interactions
   ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Mobile sidebar ---------- */
  const sidebar = $("#sidebar");
  const overlay = $("#sidebarOverlay");
  const hamburger = $("#hamburger");
  const sidebarClose = $("#sidebarClose");

  function openSidebar() {
    sidebar.classList.add("is-open");
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  hamburger.addEventListener("click", openSidebar);
  sidebarClose.addEventListener("click", closeSidebar);
  overlay.addEventListener("click", closeSidebar);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSidebar();
  });

  /* ---------- Collapsible icon rail ---------- */
  const railToggle = $("#railToggle");
  const mobileMQ = window.matchMedia("(max-width: 960px)");
  const RAIL_KEY = "magengrim-rail";

  function applyRail(on, persist) {
    document.body.classList.toggle("rail-mode", on);
    if (persist) {
      try { localStorage.setItem(RAIL_KEY, on ? "1" : "0"); } catch (err) { /* ignore */ }
    }
  }

  function syncRailForViewport() {
    let stored = "0";
    try { stored = localStorage.getItem(RAIL_KEY) || "0"; } catch (err) { /* ignore */ }
    applyRail(!mobileMQ.matches && stored === "1", false);
  }

  railToggle.addEventListener("click", () => {
    if (mobileMQ.matches) {
      closeSidebar(); // in drawer mode the header button acts as close
      return;
    }
    applyRail(!document.body.classList.contains("rail-mode"), true);
  });

  if (typeof mobileMQ.addEventListener === "function") {
    mobileMQ.addEventListener("change", syncRailForViewport);
  } else if (typeof mobileMQ.addListener === "function") {
    mobileMQ.addListener(syncRailForViewport);
  }
  syncRailForViewport();

  /* ---------- Services submenu ---------- */
  const servicesToggle = $("#servicesToggle");
  const servicesSub = $("#servicesSub");

  servicesToggle.addEventListener("click", () => {
    // clicking Services while collapsed expands the rail first
    if (document.body.classList.contains("rail-mode")) {
      applyRail(false, true);
    }
    const open = servicesSub.classList.toggle("is-open");
    servicesToggle.classList.toggle("is-open", open);
    servicesToggle.setAttribute("aria-expanded", String(open));
  });

  /* ---------- Dropdown helper (bell / user menu) ---------- */
  const dropdowns = [
    { btn: $("#bellBtn"), menu: $("#notifDropdown") },
    { btn: $("#userMenuBtn"), menu: $("#userDropdown") },
  ];

  function closeAllDropdowns(except) {
    dropdowns.forEach(({ btn, menu }) => {
      if (menu !== except) {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  dropdowns.forEach(({ btn, menu }) => {
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      closeAllDropdowns(menu);
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    menu.addEventListener("click", (e) => e.stopPropagation());
  });

  document.addEventListener("click", () => closeAllDropdowns(null));

  // Clear the bell badge once notifications are read
  $("#bellBtn").addEventListener("click", () => {
    const badge = $("#bellBadge");
    if (badge && !badge.dataset.cleared) {
      badge.dataset.cleared = "1";
      setTimeout(() => {
        badge.style.display = "none";
      }, 2500);
    }
  });

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;

  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    // restart animation
    toastEl.style.animation = "none";
    void toastEl.offsetWidth;
    toastEl.style.animation = "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ---------- Global search (filters services + tickets) ---------- */
  const searchInput = $("#globalSearch");
  const servicesCount = $("#servicesCount");

  function rowText(row) {
    return row.textContent.toLowerCase().replace(/\s+/g, " ");
  }

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();

    let visible = 0;
    $$("#servicesTable tbody tr").forEach((row) => {
      const match = !q || rowText(row).includes(q);
      row.hidden = !match;
      if (match) visible++;
    });

    if (servicesCount) {
      servicesCount.textContent = q
        ? `Showing ${visible} of 3 services matching "${searchInput.value.trim()}"`
        : "Showing 1 to 3 of 3 services";
    }

    $$("#ticketList .item-row").forEach((row) => {
      row.hidden = !( !q || rowText(row).includes(q) );
    });
    $$("#invoiceList .item-row").forEach((row) => {
      row.hidden = !( !q || rowText(row).includes(q) );
    });
  });

  /* ---------- Table sorting ---------- */
  const table = $("#servicesTable");
  const dirs = {}; // col -> 'asc' | 'desc'

  function parseDate(str) {
    // dd/mm/yyyy
    const m = str.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return 0;
    return new Date(+m[3], +m[2] - 1, +m[1]).getTime();
  }

  $$("#servicesTable th.sortable").forEach((th) => {
    th.addEventListener("click", () => {
      const col = +th.dataset.col;
      const type = th.dataset.type;
      const next = dirs[col] === "asc" ? "desc" : "asc";
      dirs[col] = next;

      $$("#servicesTable th").forEach((h) => h.classList.remove("sorted"));
      th.classList.add("sorted");
      th.querySelector(".sort-ico").textContent = next === "asc" ? "↑" : "↓";

      const tbody = table.tBodies[0];
      const rows = Array.from(tbody.rows);

      rows.sort((a, b) => {
        const cellA = a.cells[col].textContent.trim();
        const cellB = b.cells[col].textContent.trim();
        let cmp;
        if (type === "date") {
          cmp = parseDate(cellA) - parseDate(cellB);
        } else {
          cmp = cellA.localeCompare(cellB, undefined, { sensitivity: "base" });
        }
        return next === "asc" ? cmp : -cmp;
      });

      rows.forEach((r) => tbody.appendChild(r));
    });
  });

  /* ---------- Row action menus ---------- */
  let openRowPop = null;

  function closeRowPop() {
    if (openRowPop) {
      openRowPop.remove();
      openRowPop = null;
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".row-menu-btn");
    if (!btn) {
      if (openRowPop && !e.target.closest(".row-pop")) closeRowPop();
      return;
    }
    e.stopPropagation();
    const alreadyForThis = openRowPop && openRowPop._btn === btn;
    closeRowPop();
    if (alreadyForThis) return;

    const rect = btn.getBoundingClientRect();
    const pop = document.createElement("div");
    pop.className = "row-pop";
    pop._btn = btn;
    pop.innerHTML = `
      <a href="#">Manage Service</a>
      <a href="#">Upgrade Plan</a>
      <a href="#">Open Ticket</a>
      <button type="button">Renew Now</button>
    `;
    document.body.appendChild(pop);

    const popW = pop.offsetWidth;
    let left = rect.right - popW;
    left = Math.max(10, Math.min(left, window.innerWidth - popW - 10));
    let top = rect.bottom + 8;
    if (top + pop.offsetHeight > window.innerHeight - 10) {
      top = rect.top - pop.offsetHeight - 8;
    }
    pop.style.left = left + "px";
    pop.style.top = top + "px";

    pop.addEventListener("click", (ev) => {
      ev.preventDefault();
      const label = ev.target.textContent.trim();
      closeRowPop();
      toast(`${label} — demo action`);
    });

    openRowPop = pop;
  });

  window.addEventListener("resize", closeRowPop);
  window.addEventListener("scroll", closeRowPop, true);

  /* ---------- Misc demo actions ---------- */
  $("#submitTicketBtn").addEventListener("click", () => {
    toast("Ticket form would open here — demo only");
  });

  $$('a[href="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const label = a.textContent.trim().replace(/\s+/g, " ");
      if (label) toast(`${label} — demo link`);
    });
  });

  /* ---------- Subnav active state ---------- */
  $$(".subnav-link").forEach((link) => {
    link.addEventListener("click", () => {
      $$(".subnav-link").forEach((l) => l.classList.remove("is-active"));
      link.classList.add("is-active");
    });
  });
})();
