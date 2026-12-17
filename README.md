# Public API Health Dashboard

A full-stack web application that monitors public API availability, HTTPS adoption, authentication requirements, and CORS support. Users can view summary statistics and visual analytics on the dashboard, browse and filter the API directory, and submit new API entries persisted in Supabase.

## Live Deployment
- **Vercel App:** https://inst377-13s9thj87-simi-5cca.vercel.app
- **GitHub Repository:** https://github.com/sshergil/INST377

## Target Browsers
- **Desktop:** Chrome, Safari, Edge, Firefox (latest versions)
- **Mobile:** iOS Safari, Android Chrome (responsive layout adapts at `768px` breakpoint)

## Application Pages
1. **Dashboard (`index.html`)** — Displays 4 live summary stat cards (Total APIs, HTTPS Supported, Auth Required, CORS Supported) and two interactive Chart.js visualizations (API Distribution by Category & Accessibility Statistics).
2. **API Directory (`directory.html`)** — Searchable and category-filterable directory of public APIs, plus an **Add a New API** form that submits new entries to Supabase via `POST /api/entries`.
3. **About (`about.html`)** — Project overview, tech stack, and data sources.

---

## Developer Manual

### Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js
- **Backend:** Node.js, Express
- **Database:** Supabase (PostgreSQL)
- **External API:** Frankfurter Currency API (`https://api.frankfurter.dev/v1/currencies`)
- **Hosting / Deployment:** Vercel (`@vercel/node`)

### Local Setup & Installation
1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sshergil/INST377.git](https://github.com/sshergil/INST377.git)
   cd INST377

   