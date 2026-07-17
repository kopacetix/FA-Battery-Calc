# Battery Calc Verifier — Sample Test Data

Use these sample projects to test the calculator and explore different scenarios. Each one is realistic and designed to trigger different verification paths (PASS, TROUBLE, FAIL).

---

## Sample 1: Small Office Building — Standard System (PASS)

**Scenario**: 8,000 sq ft office with horn/strobe notification, typical for a mid-size commercial space.

**Profile**: California — NFPA 72 (2022)  
**System Type**: STANDARD

### Panel
- **Standby (mA)**: 180
- **Alarm (mA)**: 450

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 12 | 0.85 | 0.85 |
| Heat Detector | 4 | 0.65 | 0.65 |
| Pull Station | 6 | 0 | 0 |
| Monitor Module | 3 | 15 | 15 |
| Horn/Strobe | 8 | 8 | 450 |

### Proposed Battery
- **Rating**: 26 AH
- **Basis Note**: 26 AH @ 20-hr rate, 25°C, per Eaton PL-UPS datasheet rev 2022

### Expected Result
✓ **NORMAL** — Clean calc with good margin (~25%). All flagged checks pass.

---

## Sample 2: Mid-Rise Office — Voice/ECS System (PASS WITH FLAGS)

**Scenario**: 120,000 sq ft multi-floor office with addressable fire alarm and voice evac. Longer standby demand + voice load = margin gets thin if not sized carefully.

**Profile**: New York State — NFPA 72 (2020)  
**System Type**: VOICE / ECS

### Panel
- **Standby (mA)**: 380
- **Alarm (mA)**: 1200

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 45 | 0.75 | 0.75 |
| Heat Detector | 12 | 0.65 | 0.65 |
| Duct Detector | 8 | 2.5 | 2.5 |
| Pull Station | 24 | 0 | 0 |
| Monitor Module | 12 | 18 | 18 |
| Remote Annunciator | 3 | 50 | 50 |
| Speaker/Strobe | 18 | 45 | 850 |

### Proposed Battery
- **Rating**: 52 AH
- **Basis Note**: 52 AH @ 20-hr rate, 25°C per GS Yuasa datasheet

### Expected Result
⚠ **TROUBLE** — Math passes but triggers margin warning (7.5% — below 12% NY threshold). Also missing basis note detail (discharge rate not specified). This is a "technically passes but a reviewer would comment" scenario.

**How to fix it**: Bump battery to 65 AH, or be more explicit on basis note.

---

## Sample 3: Small Hotel — Standard System (FAIL — UNDERSIZED)

**Scenario**: 50-room hotel with standard 24hr/5min calc but designer chose battery that's too small to hit the safety factor requirement.

**Profile**: Florida — NFPA 72 (2022)  
**System Type**: STANDARD

### Panel
- **Standby (mA)**: 220
- **Alarm (mA)**: 680

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 60 | 0.9 | 0.9 |
| Heat Detector | 8 | 0.7 | 0.7 |
| Pull Station | 15 | 0 | 0 |
| Monitor Module | 8 | 16 | 16 |
| Horn/Strobe | 12 | 10 | 500 |

### Proposed Battery
- **Rating**: 18 AH
- **Basis Note**: 18 AH sealed lead-acid (generic)

### Expected Result
🔴 **FAIL** — Battery undersized. Required AH (w/ safety factor) is ~22 AH; proposed is 18 AH. This will draw a red-line comment. Also missing basis note (no discharge rate or temperature), which gets flagged separately.

**How to fix it**: Use 26 AH or 32 AH battery, and add basis note detail.

---

## Sample 4: Small Retail — Voice System (FAIL — LOW SAFETY FACTOR)

**Scenario**: Retail space with voice evac. Designer entered 1.10 safety factor instead of the required 1.20, thinking they could shave cost.

**Profile**: California — NFPA 72 (2022)  
**System Type**: VOICE / ECS

### Panel
- **Standby (mA)**: 150
- **Alarm (mA)**: 580

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 18 | 0.8 | 0.8 |
| Heat Detector | 6 | 0.65 | 0.65 |
| Pull Station | 8 | 0 | 0 |
| Control Relay | 2 | 20 | 20 |
| Speaker/Strobe | 6 | 40 | 800 |

### Proposed Battery
- **Rating**: 24 AH
- **Basis Note**: 24 AH @ 20-hr rate, 25°C per datasheet

### Rules (Override to Custom)
- **Standby**: 24 hr
- **Alarm**: 15 min
- **Safety Factor**: 1.10 ← (Set this lower than profile minimum of 1.20)

### Expected Result
🔴 **FAIL** — Safety factor below minimum (1.10 < 1.20). This is the single most common redline. The comment flags it as a fail-level issue.

**How to fix it**: Change safety factor back to 1.2 (or higher per project requirements).

---

## Sample 5: School Gymnasium — Standard System (TROUBLE — INCOMPLETE ROWS)

**Scenario**: A real-world messy data entry situation: designer filled in some devices but forgot to look up a few datasheets.

**Profile**: Illinois (Chicago) — NFPA 72 (2018)  
**System Type**: STANDARD

### Panel
- **Standby (mA)**: 200
- **Alarm (mA)**: 520

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 22 | 0.85 | 0.85 |
| Heat Detector | 8 | 0.65 | 0.65 |
| Pull Station | 12 | — | — |
| Monitor Module | 4 | 16 | 16 |
| Horn/Strobe | 10 | 9 | 480 |

### Proposed Battery
- **Rating**: 28 AH
- **Basis Note**: 28 AH @ 20-hr rate per Eaton

### Expected Result
⚠ **TROUBLE** — The Pull Station row is incomplete (Qty present but standby/alarm currents missing). The engine flags this as an incomplete row and excludes it from the math. The calc still runs, but the warning says "1 device row incomplete — pull from manufacturer datasheet."

**How to fix it**: Look up Pull Station currents (typically ~0 mA standby, ~0 mA alarm for standard supervised models) and fill in.

---

## Sample 6: High-Rise Office Tower — Voice/ECS (PASS with tight margin)

**Scenario**: 40-story office. Massive load. Designer did the math correctly but the margin is very thin — it's technically PASS but reviewers often flag thin margins for future safety.

**Profile**: New York State — NFPA 72 (2020)  
**System Type**: VOICE / ECS

### Panel
- **Standby (mA)**: 750
- **Alarm (mA)**: 2800

### Devices

| Device Type | Qty | Standby (mA) | Alarm (mA) |
|---|---|---|---|
| Smoke Detector | 180 | 0.8 | 0.8 |
| Heat Detector | 40 | 0.7 | 0.7 |
| Duct Detector | 16 | 2.8 | 2.8 |
| Pull Station | 80 | 0 | 0 |
| Monitor Module | 28 | 20 | 20 |
| Remote Annunciator | 8 | 55 | 55 |
| Speaker/Strobe (main) | 40 | 60 | 920 |
| Speaker/Strobe (stairwell) | 12 | 45 | 800 |

### Proposed Battery
- **Rating**: 130 AH
- **Basis Note**: 130 AH @ 20-hr rate, 25°C per Calsonic datasheet, verified 2024

### Expected Result
⚠ **TROUBLE** — Battery passes (130 AH > required ~128 AH), but margin is only ~1.5%, which is below NY's 12% threshold. Flag: "Margin is thin — under 12% invites a comment."

**How to fix it**: Bump to 150 AH or 160 AH. With a large system like this, stepping up a battery size often has minimal cost impact but gives you breathing room for future load growth.

---

## How to Use These Samples

### Quick Test Flow

1. Open the calculator in your browser
2. Pick the **Profile** that matches the sample
3. Select **System Type** (Standard or Voice)
4. Enter **Panel currents** (standby and alarm mA)
5. **Add devices** using the quick-add buttons, enter qty and currents
6. Enter **Proposed Battery** AH rating and basis note
7. Hit **Copy verification summary** to see the text output

### What to Watch For

Each sample is designed to trigger a different verification path:

| Sample | Outcome | Teaching Point |
|---|---|---|
| 1 | ✓ PASS | Clean calc — what a good submittal looks like |
| 2 | ⚠ TROUBLE | Margin warning — thin headroom is a soft flag |
| 3 | 🔴 FAIL | Undersized battery — the most common real-world fail |
| 4 | 🔴 FAIL | Low safety factor — the most common redline |
| 5 | ⚠ TROUBLE | Incomplete rows — datasheet due diligence |
| 6 | ⚠ TROUBLE | Thin margin on large system — cost vs. safety trade-off |

### Datasheet Sources (Real Numbers)

If you want to modify these or add your own:

- **Notifier FACP**: ~180–220 mA standby, ~400–600 mA alarm (depending on module config)
- **Smoke detectors** (ionization/optical): 0.75–1.0 mA standby/alarm
- **Heat detectors**: 0.6–0.75 mA
- **Pull stations**: 0 mA (normally open, no current in alarm)
- **Monitor modules**: 15–25 mA
- **Horn/strobe**: 8–12 mA standby, 400–550 mA alarm (standby is very low; alarm is the load driver)
- **Speaker/strobe**: 40–80 mA standby, 800–1200 mA alarm
- **Remote annunciator**: 50–100 mA (passive display, draws power)

These are conservative/typical values. Always confirm with the **actual manufacturer datasheet** for any real project.

---

## Testing Checkpoints

### Profile Switching
Test that changing the profile updates the duration/factor fields automatically:
- Switch to "New York State" → notice alarm changes to 20 min for voice
- Switch to "Custom" → see editable override fields appear

### System Type Toggle
Test that toggling between Standard and Voice changes the required alarm duration:
- Select Voice → alarm duration jumps to 15+ min depending on profile
- The engine flags if you manually set alarm *below* the profile minimum for that type

### Real-Time Recalc
Watch the annunciator panel respond as you edit:
- Increase battery AH → margin bar fills green
- Decrease safety factor → verdict changes to FAIL
- Remove a device row → total load drops, required AH shrinks

### Copy & Paste
Hit "Copy verification summary" on each sample and paste into a text editor. The report should be clean, structured, and include all the math + flags.

---

## Next Steps After Testing

1. **Verify actual jurisdiction data** — pick one state (NY, CA, TX) and source the real adopted code edition + amendments. Update one profile to `verified: true`.
2. **Add NAC voltage-drop calculator** — same structure, different rule set
3. **Seed 5–10 more jurisdictions** as you source them
4. **Gather user feedback** — "our AHJ requires X instead of Y" becomes your data improvement queue

Good luck with the launch!

---

# NAC / Voltage Drop — Sample Circuits

Switch to the **NAC / Voltage Drop** tab for these.

---

## NAC Sample 1: Small Corridor Run (PASS)

**Circuit**: NAC 1  
**Source voltage**: 20.4 V  
**Conductor**: #14 AWG copper  
**Resistance basis**: 25°C  
**Appliance min**: 16 V  
**NAC rating**: 3 A, derate target 80%

| # | Appliance | Candela | Current mA | Leg (ft) |
|---|---|---|---|---|
| 1 | Horn/Strobe | 75 cd | *(leave blank — ref)* | 50 |
| 2 | Horn/Strobe | 75 cd | *(leave blank — ref)* | 40 |
| 3 | Strobe | 75 cd | *(leave blank — ref)* | 40 |

**Expected**: ⚠ TROUBLE — the math passes easily (EOL ~20.27 V, only 0.13 V of drop), but all
three appliances are flagged as using reference current. That flag is the point: it's a clean
circuit that still isn't submittal-ready until you enter datasheet values.

**Try this**: type real currents into the mA fields and watch the badges flip from amber
"reference current" to green "datasheet," and the flag disappear.

---

## NAC Sample 2: Long Run on Undersized Wire (FAIL)

**Circuit**: NAC 2 — West Wing  
**Source voltage**: 20.4 V  
**Conductor**: #18 AWG copper  
**Resistance basis**: 25°C  
**Appliance min**: 16 V  
**NAC rating**: 3 A, derate target 80%

| # | Appliance | Candela | Current mA | Leg (ft) |
|---|---|---|---|---|
| 1–8 | Horn/Strobe | 177 cd | *(leave blank — ref)* | 75 each |

(Add eight Horn/Strobe rows, all 177 cd, all 75 ft legs.)

**Expected**: 🔴 FAIL — roughly 6.3 V of drop across 600 ft of #18, putting the last device
near 14 V against a 16 V minimum. Total load ~1.47 A also runs close to the 80% derate line
on a 3 A output.

**The teaching moment**: this is what a real failure looks like, and it shows all four levers.
Fix it by any of:
- Change conductor to #12 → drop falls by ~60%
- Cut legs to 40 ft → shorter run, less drop
- Drop candela to 75 cd → less current, less drop, smaller battery too
- Split into two circuits → half the load per run

Try each one and watch the annunciator flip to NORMAL.

---

## NAC Sample 3: The Resistance Basis Trap

Take **NAC Sample 1** and toggle **Resistance basis** between 25°C and 75°C.

**Expected**: the drop number moves by roughly 20%. On a comfortable circuit this changes
nothing. On a marginal one it's the difference between PASS and FAIL.

**The teaching moment**: neither basis is wrong. Not stating which one you used is. The copied
summary prints the basis for exactly this reason.

---

## NAC Sample 4: Candela Cascade (cross-calc)

Build **NAC Sample 1**, note the "ALARM CURRENT FOR BATTERY CALC" figure at the bottom of the
annunciator. Now change all three appliances from 75 cd to 177 cd.

**Watch three things move at once**:
1. Voltage drop increases (more current through the same copper)
2. Circuit load percentage climbs toward the derate target
3. The alarm current figure jumps — feed that into the Battery tab and your required AH goes up

**The teaching moment**: this is why the two tabs are one problem. A candela change made for
coverage reasons silently rewrites your battery calc. Run one calculator and you find one of
the three problems.

---

## Reference vs. Datasheet Currents

The candela dropdown pre-fills a **reference** current. These are typical order-of-magnitude
values so you can sketch a circuit before you have datasheets open. They are:

- **Not** from any specific listed product
- **Not** valid for a submittal
- Flagged by the engine on every appliance that uses one

Real appliance current varies by manufacturer, series, wall vs. ceiling mount, horn tone, and
volume setting. Always replace with the listed value from the actual product datasheet before
the calc goes anywhere.
