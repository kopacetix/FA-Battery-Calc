# Quick Start

Get up and running in 3 minutes.

## 1. Install Dependencies

```bash
npm install
```

## 2. Run Locally

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

You should see four tabs:
- **Battery** — secondary power supply calculation + checks
- **NAC / Voltage Drop** — circuit voltage drop with candela-driven current
- **Learn** — 14 educational sections
- **How-to** — 8 step-by-step usage guide

## 3. Test with Sample Data

Go to **Calculator** tab and try **Sample 1** from SAMPLE_DATA.md:
- Profile: California — NFPA 72 (2022)
- System type: STANDARD
- Panel standby: 180 mA, alarm: 450 mA
- Add devices: 12× Smoke Detector (0.85/0.85), 8× Horn/Strobe (8/450)
- Battery: 26 AH
- Basis: "26 AH @ 20-hr rate, 25°C, per Eaton PL-UPS datasheet"

Result: **NORMAL** with ~25% margin.

## 4. Build for Production

```bash
npm run build
```

Output goes to `dist/` — ready for Vercel or any static host.

## 5. Deploy to Vercel

```bash
vercel
```

Or connect your GitHub repo in the Vercel dashboard → automatic deploys on push.

---

## Project Structure

```
battery-calc-verifier/
├── src/
│   ├── App.jsx           ← Main component (the whole app)
│   └── main.jsx          ← React entry point
├── public/
│   └── vite.svg          ← Favicon placeholder
├── index.html            ← HTML entry
├── package.json          ← Dependencies
├── vite.config.js        ← Build config
├── README.md             ← Full documentation
├── VERCEL_SETUP.md       ← Deployment guide
├── JURISDICTION_SETUP.md ← How to add/verify jurisdictions
├── SAMPLE_DATA.md        ← 6 test scenarios
├── sample-data.json      ← Same data in JSON
└── QUICK_START.md        ← This file
```

## What to Know

- **Single component**: Everything is in `src/App.jsx` (~1900 lines of JSX)
- **No external dependencies**: Just React and React DOM
- **Live calculations**: Recalculates on every keystroke
- **Responsive design**: Works on mobile and desktop
- **No backend needed**: All client-side, no API calls

## Troubleshooting

**Port 5173 in use?**
```bash
npm run dev -- --port 3000
```

**Dependencies won't install?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build fails?**
```bash
npm run build -- --debug
```

**Blank page on Vercel?**
- Check Vercel logs: `vercel logs`
- Verify `package.json` has `"build": "vite build"`
- Try manual redeploy: `vercel --prod --force`

---

## Next Steps

1. ✓ Read README.md for full context
2. ✓ Test the app locally
3. ✓ Deploy to Vercel
4. ✓ Share the link with FPEs
5. → Gather feedback on jurisdiction data accuracy
6. → Verify jurisdiction profiles one state at a time (see JURISDICTION_SETUP.md)
7. → Add NAC voltage-drop calculator as second feature

---

**Need help?** See README.md for comprehensive docs.
