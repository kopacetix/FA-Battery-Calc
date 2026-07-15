# Jurisdiction Profiles Setup Guide

## Current State

The Battery Calc Verifier ships with **15 pre-seeded jurisdiction profiles** covering:

- **Major metros**: CA (statewide), NY State + NYC, TX, FL, IL (Chicago), MA, WA (Seattle), CO (Denver), AZ (Phoenix)
- **Additional states**: NJ, OH, GA, NC
- **References**: NFPA 72 (2022) model code baseline + Custom override

All profiles are marked `verified: false` and carry an `UNVERIFIED STUB` tag in their source note, with the exception of the model code baseline.

## Why All Profiles Are Currently Stubbed

Life-safety compliance rules must be accurate. Rather than ship potentially wrong jurisdiction data that could affect real projects, every profile currently:

1. Carries a clear **source note** (e.g., "California Building Code adoption — UNVERIFIED STUB")
2. Shows an **⚠ warning** in the UI linking to the source
3. Defaults to conservative baseline values (24 hr standby, 5 min standard alarm, 15 min voice/ECS, 1.2× safety factor)

This approach ensures the tool is useful for learning/estimation while making clear that real submittals must confirm against the actual adopted code.

## How to Verify a Jurisdiction

When you verify a jurisdiction profile, you need to source:

1. **Adopted NFPA 72 edition** — from the state or local building code
   - Example: `CA → NFPA 72 (2022) adopted per Title 24 CEC effective 2023`
   - Example: `NY → NFPA 72 (2020) adopted per State Building Code, plus NYC FDNY amendments`

2. **Standby duration** (hours) — from the code text or AHJ guidance
   - Most jurisdictions require 24 hours
   - Occasionally modified by local rule

3. **Alarm duration by system type** (minutes)
   - **Standard systems** (horn/strobe): typically 5 minutes
   - **Voice/ECS systems**: typically 15–20 minutes depending on jurisdiction
   - Example: NY requires 20 min for voice systems; most others use 15 min

4. **Minimum safety factor** (multiplier) — from the code or AHJ interpretation
   - Model code: 1.20 (20% adder)
   - Some jurisdictions (e.g., NYC): 1.25 (25% adder)

5. **Source documentation** — a link or reference you can cite
   - Official building code adoption doc
   - AHJ guidance memo or FAQ
   - Verified technical interpretation memo

## Updating a Profile

Edit the profile object in the `JURISDICTION_PROFILES` array:

```javascript
{
  id: "ny-2020",
  label: "New York State — NFPA 72 (2020) adopted",
  state: "NY",
  source: "State Building Code adoption + NYC FDNY amendments — see [link]",
  verified: true,  // ← Set to true once sourced
  rules: {
    standbyHours: 24,
    alarmMinutesBySystem: { standard: 5, voice: 20 },
    minSafetyFactor: 1.25,
    minMarginPct: 12,
  },
}
```

When you change `verified: true`, the ⚠ stub warning will be removed from the UI.

## Expanding the Jurisdiction List

To add a new jurisdiction:

1. Add a new object to the `JURISDICTION_PROFILES` array
2. Follow the same structure (id, label, state, source, verified, rules)
3. Keep it `verified: false` unless you've actually sourced the data
4. Provide a clear source note so someone can verify it later

Example for a new jurisdiction:

```javascript
{
  id: "virginia-2021",
  label: "Virginia — NFPA 72 (2019) adopted",
  state: "VA",
  source: "Virginia Building Code 2021 edition — UNVERIFIED STUB",
  verified: false,
  rules: {
    standbyHours: 24,
    alarmMinutesBySystem: { standard: 5, voice: 15 },
    minSafetyFactor: 1.2,
    minMarginPct: 10,
  },
}
```

## The "Custom" Profile

Users can select "Custom" to override any jurisdiction's rules on the fly. This is intentionally placed last in the dropdown and shows a warning when activated:

> ⚠ Override jurisdiction parameters — verify these against your AHJ's adopted code edition.

This protects against accidental submission of non-standard rules while enabling edge cases and local amendments.

## Feedback Loop (Future)

As users submit jobs, you can gather feedback on inaccuracies:

- "NY requires 15 min voice alarm, not 20" → update profile
- "Our city has a local amendment that requires 1.3× safety factor" → escalate to Custom or create new profile

This feedback becomes the source material for the verified AHJ database (product #1).

## Why This Matters

The jurisdiction profile is the seam where the pre-submittal checker (product #2) becomes defensible as a business:

- **Freemium model**: Baseline profiles + Custom form are free
- **Paid tier**: Verified, auto-sourced jurisdiction data (product #1) + bulk tools
- **Moat**: The only person who has this data is the person who methodically sources it from 50+ jurisdictions

Every verified profile is a competitive advantage. Every unverified one is honest.
