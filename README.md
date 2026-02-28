# Finance Compass

A lightweight web app to help a 27-year-old plan monthly cash flow with a practical baseline:

- 50% needs
- 30% wants
- 20% savings/debt

It also includes:

- Monthly spending items list (name + amount for each expense)
- Emergency fund target calculator
- Retirement contribution tracker
- Debt payoff focus indicator
- Local save/load in browser via `localStorage`

## Run locally

Open `index.html` directly in your browser, or run a simple static server:

```bash
python3 -m http.server 8080
```

Then visit http://localhost:8080.

## Deploy on GitHub Pages (automatic)

This repo now includes a GitHub Actions workflow that deploys the site on every push to `main`.

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. In **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` (or run the workflow manually in **Actions**).

The app will be published at:

`https://<your-username>.github.io/<repo-name>/`

Workflow file:

- `.github/workflows/deploy-pages.yml`
