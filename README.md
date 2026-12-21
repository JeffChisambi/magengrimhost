# magengrimhost

Client-area dashboard for **Magengrim Host** — an authorized Hostinger reseller.
Static HTML/CSS/JS, styled in a black & white brand theme.

## Pages

- `index.html` — Client Area dashboard:
  - Sidebar navigation (Services with submenu, Domains, Invoices, Support Tickets, Account section)
  - Overview stat cards (Services, Invoices Due, Domains, Support Tickets)
  - My Services table with sorting, row action menus, pagination
  - My Invoices and Support Tickets panels
  - Global search that filters services, invoices and tickets live
  - Notifications dropdown, user menu, mobile responsive sidebar

## Run locally

No build step required — open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Brand

- Primary: black (`#0a0a0a`) on white — no accent colors.
- Packages resold: Premium / Business Web Hosting and Cloud Startup (Hostinger lineup).
