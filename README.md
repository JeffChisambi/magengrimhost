# magengrimhost

**FLUX — Node Dashboard.** A pixel-faithful recreation of the dark FLUX node
management dashboard: static HTML/CSS/JS, no build step, no dependencies.

## What's on the page

Six switchable views (sidebar nav + deep-linkable via `#home`, `#nodes`,
`#network`, `#apps`, `#marketplace`, `#xdao`):

- **Home** — the main dashboard (see below)
- **Your Nodes** — mini-stats plus a dark data table (tier, IP, ping, uptime,
  rewards, status, manage actions)
- **Flux Network** — global stats, 12-month growth area chart, top-regions
  bars, and network health cards
- **Apps** — deployable FluxOS app catalog with category filtering
- **Marketplace** — ecosystem templates with pricing and ratings
- **XDAO** — governance proposals with For/Against vote bars and voting

A **Deploy Node modal** (tier picker: Cumulus / Nimbus / Stratus) opens from
every Deploy button, the sidebar Deploy tile, and the rewards CTA.

### Sidebar

- FLUX logo, primary nav (Home, Your Nodes, Network), Ecosystem
  section (Apps, Marketplace, XDAO), and quick-action tiles (Deploy, WordPress,
  Flux Drive)
- **Your Nodes** — rewards/collateral summary with stacked-node emblem, plus
  node rows (Stratus, Nimbus) with live-style IP status chips and ping/reward
  meta
- **Right rail**
  - *Flux Node Count* — line chart with `14.3K` tooltip, weekday axis (Wed active)
  - *Resources* — circular gauge (`41%`) with curved `STRATUS` label
  - *Total Cores* — `109.310` total with per-tier progress bars
- **Node Utilization** — big-circle marker at `%13.5`, ring stats for
  CPU / Ram / HDD
- **Rewards** — Cumulus / Nimbus / Stratus tabs that swap the
  day / week / month reward figures, plus the Deploy Node CTA

## Design tokens

Monochrome dark theme: near-black page (`#0a0a0b`), dark cards (`#141416`),
lighter panels (`#1a1a1e`), white accents/progress, green (`#34d399`) used only
for node status chips.

## Run locally

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Or open `index.html` directly in a browser.
