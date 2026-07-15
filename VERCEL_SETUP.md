# Deploying Battery Calc Verifier to Vercel

## Project Structure

```
battery-calc-verifier/
├── package.json
├── vite.config.js
├── index.html
├── src/
│   └── App.jsx              (→ battery-calc-verifier.jsx)
├── public/
└── .gitignore
```

## Step 1: Create the Vite Project

```bash
npm create vite@latest battery-calc-verifier -- --template react
cd battery-calc-verifier
npm install
```

## Step 2: Replace App.jsx

Copy `battery-calc-verifier.jsx` to `src/App.jsx`:

```bash
cp battery-calc-verifier.jsx src/App.jsx
```

## Step 3: Verify Locally

```bash
npm run dev
```

Open http://localhost:5173 — you should see the calculator, Learn, and How-to tabs.

## Step 4: Deploy to Vercel

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts. Vercel will auto-detect the Vite setup and build correctly.

### Option B: GitHub + Vercel Dashboard

1. Push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Battery Calc Verifier"
   git remote add origin https://github.com/YOUR_USERNAME/battery-calc-verifier.git
   git push -u origin main
   ```

2. Go to https://vercel.com/new
3. Import your GitHub repo
4. Accept defaults (Vite detection works automatically)
5. Deploy

## Build Configuration

Vite automatically handles:
- Code splitting (calculator, Learn, How-to load as one bundle initially)
- Font optimization (Google Fonts are inline in the CSS)
- Modern JS target (ES 2020+)

No special Vercel config needed. `vercel.json` is optional unless you want custom cache headers.

## Environment Variables

Currently none. If you later add API calls (for jurisdiction data, user accounts, etc.):

1. Create a `.env.local` file locally (git-ignored)
2. Add secrets in Vercel dashboard → Project Settings → Environment Variables
3. Reference with `import.meta.env.VITE_YOUR_VAR`

## Post-Deploy

1. **Custom domain**: Vercel dashboard → Domains → Add custom domain
2. **Favicon**: Replace `public/vite.svg` with your own, reference in `index.html`
3. **Meta tags**: Update `index.html` `<title>` and `<meta>` for SEO
4. **Analytics**: Vercel has built-in analytics; no setup needed

## File Sizes

- Production bundle: ~50KB gzipped (single JSX component + React + React DOM)
- Zero additional CDN calls except Google Fonts
- Cold start: ~50ms on Vercel edge

## Continuous Deployment

Every push to `main` auto-deploys. To prevent deployments:

1. Use a `develop` branch for work-in-progress
2. Merge to `main` only when ready to ship
3. Or use Vercel Dashboard → Git → Deployment Skipping to ignore certain commits

## Common Customizations

### Change the app title and description
Edit `index.html`:
```html
<title>Battery Calc Verifier — NFPA 72 Compliance Check</title>
<meta name="description" content="Pre-submittal battery calculation verification for fire alarm systems...">
```

### Add a favicon
Replace `public/vite.svg` with your logo (or add `public/favicon.ico`):
```html
<link rel="icon" href="/favicon.ico" />
```

### Add Google Analytics
In `src/App.jsx`, add before the return statement:
```javascript
useEffect(() => {
  window.gtag?.('config', 'G_YOUR_ID');
}, []);
```

### Change port when running locally
```bash
npm run dev -- --port 3000
```

## Troubleshooting

**"Module not found" or "React is not defined"**
- Make sure React is imported at the top of `src/App.jsx`
- Should already be there since we copied `battery-calc-verifier.jsx`

**Styles not loading**
- Vite bundles the `<style>` tag inline automatically
- No separate CSS file needed

**Build fails on Vercel**
- Check that `package.json` has `"build": "vite build"`
- Vercel needs to run this command to generate the production bundle

**Deploy successful but page is blank**
- Check browser console (F12) for errors
- Verify React is loading (should see no errors related to React)
- Check that `src/App.jsx` has a default export

## Next Steps

1. Deploy this first version
2. Share the link and gather feedback
3. Seed additional jurisdiction profiles (use `JURISDICTION_SETUP.md`)
4. Add NAC voltage-drop calculator as a second tab
5. Eventually expose the jurisdiction data as its own product
