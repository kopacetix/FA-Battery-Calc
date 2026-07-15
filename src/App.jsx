import { useMemo, useState } from "react";

/* ============================================================
   BATTERY CALC VERIFIER — NFPA 72 secondary power supply check
   ------------------------------------------------------------
   Pure rules engine + annunciator-style UI.
   Jurisdiction rules are STUBBED — replace with sourced data
   per adopted edition + local amendments before relying on them.
   ============================================================ */

/* ----------------------- rules data ----------------------- */
/* This object is the seam where the AHJ database (product #1)
   plugs in. Engine never hardcodes durations or safety factor. */
const JURISDICTION_PROFILES = [
  {
    id: "ca-2022",
    label: "California — NFPA 72 (2022) adopted",
    state: "CA",
    source: "Title 24 / CEC, effective 2023 — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "ny-2020",
    label: "New York State — NFPA 72 (2020) adopted",
    state: "NY",
    source: "State Building Code / NYC FDNY amendments — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 20 },
      minSafetyFactor: 1.25,
      minMarginPct: 12,
    },
  },
  {
    id: "tx-2021",
    label: "Texas — IFC (2021) / NFPA 72 (2019)",
    state: "TX",
    source: "Texas Building Code adoption — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "fl-2022",
    label: "Florida — NFPA 72 (2022) adopted",
    state: "FL",
    source: "Florida Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "chicago-2018",
    label: "Illinois (Chicago) — NFPA 72 (2018) + local amendments",
    state: "IL",
    source: "City of Chicago Fire Code amendments — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "ma-2022",
    label: "Massachusetts — NFPA 72 (2022) adopted",
    state: "MA",
    source: "Massachusetts Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "seattle-2021",
    label: "Washington (Seattle) — NFPA 72 (2019) + local amendments",
    state: "WA",
    source: "Seattle Fire Department amendments — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "denver-2021",
    label: "Colorado (Denver) — IFC (2021) / NFPA 72 (2019)",
    state: "CO",
    source: "Denver Building Code amendments — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "phx-2022",
    label: "Arizona (Phoenix) — NFPA 72 (2019) adopted",
    state: "AZ",
    source: "Phoenix Fire Code amendments — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "nj-2020",
    label: "New Jersey — NFPA 72 (2020) adopted",
    state: "NJ",
    source: "New Jersey Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "ohio-2021",
    label: "Ohio — IFC (2021) / NFPA 72 (2019)",
    state: "OH",
    source: "Ohio Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "ga-2022",
    label: "Georgia — NFPA 72 (2022) adopted",
    state: "GA",
    source: "Georgia Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "nc-2020",
    label: "North Carolina — NFPA 72 (2020) adopted",
    state: "NC",
    source: "North Carolina Building Code — UNVERIFIED STUB",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "model-2022",
    label: "NFPA 72 (2022) — model code baseline",
    state: "—",
    source: "International Code Council model code — baseline reference",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
  {
    id: "custom",
    label: "Custom — enter your own rules",
    state: "—",
    source: "User-defined override",
    verified: false,
    rules: {
      standbyHours: 24,
      alarmMinutesBySystem: { standard: 5, voice: 15 },
      minSafetyFactor: 1.2,
      minMarginPct: 10,
    },
  },
];

const DEVICE_TYPES = [
  "Smoke Detector",
  "Heat Detector",
  "Duct Detector",
  "Pull Station",
  "Monitor Module",
  "Control Relay",
  "Horn/Strobe",
  "Strobe",
  "Speaker/Strobe",
  "Remote Annunciator",
];

/* ----------------------- helpers ----------------------- */
const num = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const fmt = (n, d = 2) =>
  n === null || !Number.isFinite(n)
    ? "—"
    : n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

let uid = 0;
const newDevice = (type = "Smoke Detector") => ({
  id: ++uid,
  type,
  qty: "",
  standby: "",
  alarm: "",
});

/* ----------------------- engine ----------------------- */
/* runBatteryCheck(project, rules) -> { totals, findings, verdict } */
function runBatteryCheck(project, rules) {
  const findings = [];
  const add = (severity, title, detail) => findings.push({ severity, title, detail });

  const requiredAlarmMin =
    project.systemType === "voice"
      ? rules.alarmMinutesBySystem.voice
      : rules.alarmMinutesBySystem.standard;

  const standbyHours = num(project.standbyHours);
  const alarmMinutes = num(project.alarmMinutes);
  const safetyFactor = num(project.safetyFactor);

  /* -- rule-level checks (the redline catchers) -- */
  if (standbyHours === null) {
    add("fail", "Standby duration missing", "Enter the required standby period in hours.");
  } else if (standbyHours < rules.standbyHours) {
    add(
      "fail",
      "Standby duration below requirement",
      `Using ${standbyHours} hr; profile requires ${rules.standbyHours} hr minimum. A common redline.`
    );
  }

  if (alarmMinutes === null) {
    add("fail", "Alarm duration missing", "Enter the alarm period in minutes.");
  } else if (alarmMinutes < requiredAlarmMin) {
    add(
      "fail",
      "Alarm duration below requirement for system type",
      `${project.systemType === "voice" ? "Voice/ECS" : "Standard"} systems require ${requiredAlarmMin} min under this profile; calc uses ${alarmMinutes} min. Copying a horn/strobe template onto a voice job is the classic version of this miss.`
    );
  }

  if (safetyFactor === null) {
    add("fail", "Safety factor missing", "Enter the multiplier applied to the computed amp-hours.");
  } else if (safetyFactor < rules.minSafetyFactor) {
    add(
      "fail",
      "Safety factor below minimum",
      `Using ×${fmt(safetyFactor)}; profile minimum is ×${fmt(rules.minSafetyFactor)}. The single most common battery-calc comment.`
    );
  }

  /* -- load table integrity -- */
  const panelStandby = num(project.panel.standby);
  const panelAlarm = num(project.panel.alarm);
  if (panelStandby === null || panelAlarm === null) {
    add(
      "warn",
      "Panel currents incomplete",
      "FACP standby and alarm currents are blank. Blank rows are treated as unknown, never as zero."
    );
  }

  if (project.devices.length === 0) {
    add("warn", "No devices entered", "A panel-only calc is rarely a complete submittal.");
  }

  let missingRows = 0;
  project.devices.forEach((d) => {
    const q = num(d.qty);
    const s = num(d.standby);
    const a = num(d.alarm);
    if (q === null || q <= 0 || s === null || a === null) missingRows++;
  });
  if (missingRows > 0) {
    add(
      "warn",
      `${missingRows} device row${missingRows > 1 ? "s" : ""} incomplete`,
      "Quantity, standby mA, and alarm mA must all come from the manufacturer datasheet. Silent zeros make calcs optimistic and wrong."
    );
  }

  /* -- math (only over complete rows) -- */
  let standby_mA = panelStandby ?? 0;
  let alarm_mA = panelAlarm ?? 0;
  project.devices.forEach((d) => {
    const q = num(d.qty), s = num(d.standby), a = num(d.alarm);
    if (q !== null && q > 0 && s !== null && a !== null) {
      standby_mA += q * s;
      alarm_mA += q * a;
    }
  });

  const I_standby = standby_mA / 1000;
  const I_alarm = alarm_mA / 1000;
  const AH_standby =
    standbyHours !== null ? I_standby * standbyHours : null;
  const AH_alarm =
    alarmMinutes !== null ? I_alarm * (alarmMinutes / 60) : null;
  const AH_subtotal =
    AH_standby !== null && AH_alarm !== null ? AH_standby + AH_alarm : null;
  const AH_required =
    AH_subtotal !== null && safetyFactor !== null ? AH_subtotal * safetyFactor : null;

  const batteryAH = num(project.battery.ah);
  let marginPct = null;

  if (batteryAH === null) {
    add("fail", "Battery not selected", "Enter the amp-hour rating of the proposed battery set.");
  } else if (AH_required !== null) {
    marginPct = ((batteryAH - AH_required) / AH_required) * 100;
    if (batteryAH < AH_required) {
      add(
        "fail",
        "Battery undersized",
        `Proposed ${fmt(batteryAH)} AH is below the required ${fmt(AH_required)} AH.`
      );
    } else if (marginPct < rules.minMarginPct) {
      add(
        "warn",
        "Margin is thin",
        `${fmt(marginPct, 1)}% headroom. Sealed lead-acid capacity degrades with age and temperature; under ${rules.minMarginPct}% invites a comment.`
      );
    }
  }

  if (!project.battery.basis.trim()) {
    add(
      "warn",
      "Battery basis note missing",
      "State the discharge rate and temperature assumption behind the AH rating — reviewers look for it."
    );
  }

  /* -- verdict -- */
  const hasFail = findings.some((f) => f.severity === "fail");
  const hasWarn = findings.some((f) => f.severity === "warn");
  const verdict = hasFail ? "fail" : hasWarn ? "trouble" : "normal";

  return {
    totals: { I_standby, I_alarm, AH_standby, AH_alarm, AH_subtotal, AH_required, batteryAH, marginPct },
    findings,
    verdict,
    requiredAlarmMin,
  };
}

/* ----------------------- report text ----------------------- */
function buildReport(project, rules, result) {
  const t = result.totals;
  const lines = [
    "SECONDARY POWER SUPPLY (BATTERY) CALCULATION — VERIFICATION SUMMARY",
    "-------------------------------------------------------------------",
    `Rule profile:        ${project.profileLabel}`,
    `System type:         ${project.systemType === "voice" ? "Voice / ECS" : "Standard (horn/strobe)"}`,
    `Standby period:      ${project.standbyHours} hr`,
    `Alarm period:        ${project.alarmMinutes} min`,
    `Safety factor:       x${project.safetyFactor}`,
    "",
    `Standby load:        ${fmt(t.I_standby, 3)} A`,
    `Alarm load:          ${fmt(t.I_alarm, 3)} A`,
    `Standby AH:          ${fmt(t.AH_standby)} AH`,
    `Alarm AH:            ${fmt(t.AH_alarm)} AH`,
    `Subtotal:            ${fmt(t.AH_subtotal)} AH`,
    `Required (w/ SF):    ${fmt(t.AH_required)} AH`,
    `Proposed battery:    ${fmt(t.batteryAH)} AH`,
    `Capacity margin:     ${t.marginPct === null ? "—" : fmt(t.marginPct, 1) + "%"}`,
    "",
    `Result:              ${result.verdict === "normal" ? "PASS" : result.verdict === "trouble" ? "PASS WITH FLAGS" : "FAIL"}`,
  ];
  if (result.findings.length) {
    lines.push("", "Flags:");
    result.findings.forEach((f) =>
      lines.push(`  [${f.severity.toUpperCase()}] ${f.title} — ${f.detail}`)
    );
  }
  lines.push(
    "",
    "Verification aid only. Confirm durations, safety factor, and local",
    "amendments against the adopted code edition for the jurisdiction."
  );
  return lines.join("\n");
}

/* ============================================================
   LEARN + HOW-TO CONTENT
   ============================================================ */
function Section({ tag, title, children }) {
  return (
    <section className="card prose">
      <div className="card-tag">{tag}</div>
      <h2 className="card-h">{title}</h2>
      {children}
    </section>
  );
}

function Formula({ children }) {
  return <pre className="formula">{children}</pre>;
}

function LearnPage() {
  return (
    <div className="page-col">
      <Section tag="Learn · 01" title="Why fire alarm systems need battery calculations">
        <p>
          A fire alarm system has one job it is never allowed to fail at: working during the
          emergency. Emergencies are exactly when normal building power is most likely to be
          gone — the fire itself, a utility outage, or the fire department cutting power on
          arrival. NFPA 72 therefore requires every system to have a <b>secondary power
          supply</b>, and in most protected-premises systems that means a set of sealed
          lead-acid batteries sitting inside or beside the control panel.
        </p>
        <p>
          The battery calculation answers one question: <b>are those batteries big enough to
          carry the entire system through a mandated outage scenario?</b> The scenario has two
          phases, and the calc models both.
        </p>
      </Section>

      <Section tag="Learn · 02" title="The two operating modes: standby and alarm">
        <p>
          <b>Standby (supervisory) mode</b> is the system quietly watching the building — the
          panel supervising its circuits, detectors sipping current, modules idling. Current
          draw is low, but the required duration is long: the system must ride through an
          extended outage (commonly 24 hours) and still be fully functional at the end of it.
        </p>
        <p>
          <b>Alarm mode</b> is the opposite profile: short duration, heavy draw. Every
          notification appliance — horns, strobes, speakers — fires at once, and NAC current
          dwarfs standby current. The requirement is that <i>after</i> the full standby
          period, the batteries still have enough left to run the system in full alarm for
          the mandated alarm period.
        </p>
        <p>
          That sequencing is the part people forget: it is not "24 hours <i>or</i> 5 minutes."
          It is 24 hours of standby <b>followed by</b> the alarm period, on the same charge.
          The amp-hour math adds the two phases together for exactly that reason.
        </p>
      </Section>

      <Section tag="Learn · 03" title="The math, line by line">
        <Formula>{`I_standby = ( panel_standby_mA + Σ( qty × device_standby_mA ) ) / 1000
I_alarm   = ( panel_alarm_mA   + Σ( qty × device_alarm_mA )   ) / 1000

AH_standby = I_standby × standby_hours
AH_alarm   = I_alarm   × ( alarm_minutes / 60 )

AH_required = ( AH_standby + AH_alarm ) × safety_factor

PASS if battery_AH ≥ AH_required`}</Formula>
        <p>
          Every current in the table comes from a <b>manufacturer datasheet</b> — panel,
          detectors, modules, appliances. Quantities come from the device schedule. The math
          itself is simple multiplication and addition; the failure modes are almost never
          arithmetic. They are wrong inputs: a duration copied from the wrong system type, a
          device left out, a "typical" current used instead of the listed one, or a safety
          factor quietly dropped.
        </p>
      </Section>

      <Section tag="Learn · 04" title="Durations depend on the system type">
        <p>
          The standby period is broadly consistent, but the <b>alarm period scales with what
          the system does</b>. A conventional horn/strobe system needs a relatively short
          alarm period. A voice evacuation or emergency communications system (ECS) needs a
          substantially longer one, because those systems are expected to keep delivering
          intelligible instructions throughout an extended event — often specified as a
          longer full-load period or an equivalent duty cycle.
        </p>
        <p>
          This is the classic template error: a designer reuses a battery calc sheet from a
          horn/strobe job on a voice system, keeps the short alarm duration, and submits an
          undersized battery with a confident-looking calc attached. The verifier flags any
          alarm duration below the profile requirement for the selected system type for
          exactly this reason.
        </p>
      </Section>

      <Section tag="Learn · 05" title="The safety factor and why it exists">
        <p>
          The computed amp-hours get multiplied by a safety factor — a 20% adder (×1.20) is
          the widely used convention. It exists because the calc's inputs are idealized and
          real batteries are not:
        </p>
        <ul>
          <li><b>Aging.</b> Sealed lead-acid capacity fades over the battery's service life. A battery sized with zero margin passes on day one and fails quietly in year three.</li>
          <li><b>Temperature.</b> Rated capacity assumes a reference temperature; cold panels deliver less.</li>
          <li><b>Load creep.</b> Buildings change. Devices get added at tenant fit-outs, and nobody reruns the calc.</li>
          <li><b>Rating basis.</b> An "18 AH" battery is 18 AH at a specific discharge rate. Pull current faster and the effective capacity drops.</li>
        </ul>
        <p>
          A missing or sub-minimum safety factor is the single most common battery-calc
          redline, which is why the verifier treats it as a fail-level flag rather than a
          style note.
        </p>
      </Section>

      <Section tag="Learn · 06" title="The battery basis note">
        <p>
          An amp-hour number without context is incomplete. The same physical battery carries
          different effective ratings depending on the discharge rate (20-hour rate vs. 10-hour
          rate, etc.) and the assumed temperature. A one-line basis note — <i>"18 AH @ 20-hr
          rate, 25°C, per manufacturer datasheet"</i> — tells the reviewer the number is a
          sourced rating rather than a label read off the case. Its absence is a soft flag
          here because experienced reviewers ask for it.
        </p>
      </Section>

      <Section tag="Learn · 07" title="Why margin matters even when you pass">
        <p>
          Passing by 0.4% is passing, mathematically. Practically, it means the first
          tenant-improvement smoke detector or the first hot summer in the electrical room
          pushes the system below requirement. The verifier warns below a configurable margin
          threshold (default 10%) because thin-margin calcs draw comments from good reviewers
          and change orders from future you. Batteries come in standard sizes — stepping up to
          the next size is usually cheap insurance.
        </p>
      </Section>

      <Section tag="Learn · 08" title="Jurisdictions are not interchangeable">
        <p>
          The durations, the safety factor, and even which edition of NFPA 72 applies are set
          by the <b>authority having jurisdiction</b> — the state or local body that adopts
          the code, often with amendments. Two projects a county line apart can face different
          requirements. That is why this tool never hardcodes the parameters: they load from a
          rule profile, the profile names its source, and anything below the profile minimum
          gets flagged instead of silently accepted.
        </p>
        <p>
          The bundled profiles are <b>unverified stubs</b>. Before relying on a result for a
          real submittal, confirm the standby period, alarm period, and safety factor against
          the code edition and local amendments actually adopted where the project is built.
        </p>
      </Section>
    </div>
  );
}

function HowToPage() {
  return (
    <div className="page-col">
      <Section tag="How-to · 01" title="Pick the rule profile and system type">
        <p>
          Start at the top of the calculator. The <b>profile</b> sets the ground rules —
          required standby hours, required alarm minutes per system type, and the minimum
          safety factor. The <b>system type</b> toggle matters more than it looks: switching
          to Voice/ECS loads a longer required alarm period, and getting this wrong is the
          most expensive mistake this tool catches.
        </p>
        <p>
          You can edit the duration and factor fields freely (local amendments sometimes
          require more than the model code). If you enter anything <i>below</i> the profile
          minimum, the calc keeps running but raises a fail-level flag — the tool never
          silently accepts a shortcut.
        </p>
      </Section>

      <Section tag="How-to · 02" title="Enter the panel currents">
        <p>
          Find the FACP's <b>standby current</b> and <b>alarm current</b> on the panel's
          datasheet or battery-calculation appendix of its manual. Enter both in milliamps.
          These represent the panel electronics plus anything powered through it. If the
          panel drives amplifiers or power expanders, include their draw per the
          manufacturer's calc method — either in the panel figure or as separate rows.
        </p>
      </Section>

      <Section tag="How-to · 03" title="Build the device table from datasheets">
        <p>
          Add a row per device type using the quick-add pills, set the quantity from your
          device schedule, and enter standby and alarm mA <b>from the manufacturer
          datasheet</b>. The fields start blank on purpose: preloaded "typical" values are how
          wrong calcs get submitted with confidence, so this tool refuses to guess for you.
        </p>
        <p>
          Rows with a missing quantity or current are excluded from the math and raised as a
          flag — an incomplete row is treated as <i>unknown</i>, never as zero. Watch for
          devices with different current in each mode (a horn/strobe draws almost nothing in
          standby and a lot in alarm; a monitor module is the reverse profile).
        </p>
      </Section>

      <Section tag="How-to · 04" title="Enter the proposed battery and its basis">
        <p>
          Enter the amp-hour rating of the battery set you intend to install, then write the
          one-line <b>basis note</b>: the discharge rate and temperature behind that rating,
          and where it came from. Thirty seconds of typing here preempts a standard reviewer
          question.
        </p>
      </Section>

      <Section tag="How-to · 05" title="Read the annunciator">
        <p>The verdict panel behaves like the equipment it's checking:</p>
        <ul>
          <li><b style={{ color: "var(--green)" }}>NORMAL</b> — the battery meets the required capacity and no flags were raised. The big number is the required AH including safety factor; margin shows your headroom.</li>
          <li><b style={{ color: "var(--amber)" }}>TROUBLE</b> — the math may pass, but something needs attention before submittal: incomplete rows, a thin margin, a missing basis note. Each flag says what a reviewer would say about it.</li>
          <li><b style={{ color: "var(--red)" }}>ALARM</b> — a fail-level problem: undersized battery, sub-minimum safety factor, or a duration below the requirement for the system type. Submitting as-is is volunteering for a resubmittal.</li>
        </ul>
        <p>
          Everything recalculates live, so you can watch the margin bar respond as you size
          up or down — useful for choosing between standard battery sizes.
        </p>
      </Section>

      <Section tag="How-to · 06" title="Clear the flags, copy the summary">
        <p>
          Work the findings list top to bottom until the panel reads NORMAL, then hit
          <b> Copy verification summary</b>. You get a plaintext block with the rule
          parameters, load totals, required vs. proposed capacity, margin, and any remaining
          flags — ready to paste into a submittal narrative, an email, or your project notes.
        </p>
      </Section>

      <Section tag="How-to · 07" title="What this tool is — and is not">
        <p>
          This is a <b>verification aid</b>: it checks your inputs against a rule profile and
          catches the patterns that commonly draw plan-review comments. It is not a substitute
          for engineering judgment, a licensed professional's review, or the adopted code
          itself. It cannot know whether your device schedule is complete, whether your
          datasheet values are current, or what your AHJ's local amendments say — those checks
          are still yours. Confirm the rule profile against the jurisdiction's adopted edition
          before relying on any result.
        </p>
      </Section>
    </div>
  );
}

/* ============================================================
   UI
   ============================================================ */
export default function BatteryCalcVerifier() {
  const [page, setPage] = useState("calc"); // "calc" | "learn" | "howto"
  const [profileId, setProfileId] = useState(JURISDICTION_PROFILES[0].id);
  const profile = JURISDICTION_PROFILES.find((p) => p.id === profileId);

  const [systemType, setSystemType] = useState("standard");
  const [standbyHours, setStandbyHours] = useState(String(profile.rules.standbyHours));
  const [alarmMinutes, setAlarmMinutes] = useState(String(profile.rules.alarmMinutesBySystem.standard));
  const [safetyFactor, setSafetyFactor] = useState(String(profile.rules.minSafetyFactor));

  const [panel, setPanel] = useState({ standby: "", alarm: "" });
  const [devices, setDevices] = useState([newDevice("Smoke Detector"), newDevice("Horn/Strobe")]);
  const [battery, setBattery] = useState({ ah: "", basis: "" });
  const [copied, setCopied] = useState(false);

  const applyProfile = (id) => {
    const p = JURISDICTION_PROFILES.find((x) => x.id === id);
    setProfileId(id);
    setStandbyHours(String(p.rules.standbyHours));
    setAlarmMinutes(String(p.rules.alarmMinutesBySystem[systemType]));
    setSafetyFactor(String(p.rules.minSafetyFactor));
  };
  const applySystemType = (t) => {
    setSystemType(t);
    setAlarmMinutes(String(profile.rules.alarmMinutesBySystem[t]));
  };

  const project = {
    profileLabel: profile.label,
    systemType,
    standbyHours,
    alarmMinutes,
    safetyFactor,
    panel,
    devices,
    battery,
  };

  const result = useMemo(
    () => runBatteryCheck(project, profile.rules),
    [profileId, systemType, standbyHours, alarmMinutes, safetyFactor, panel, devices, battery]
  );
  const t = result.totals;

  const setDevice = (id, field, value) =>
    setDevices((ds) => ds.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  const removeDevice = (id) => setDevices((ds) => ds.filter((d) => d.id !== id));

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(buildReport(project, profile.rules, result));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable — no-op */
    }
  };

  const V = result.verdict; // "normal" | "trouble" | "fail"
  const verdictColor = V === "normal" ? "var(--green)" : V === "trouble" ? "var(--amber)" : "var(--red)";
  const verdictLabel = V === "normal" ? "CALC NORMAL" : V === "trouble" ? "TROUBLE — REVIEW FLAGS" : "FAIL — WILL DRAW COMMENTS";
  const marginClamped =
    t.marginPct === null ? 0 : Math.max(0, Math.min(100, t.marginPct));

  return (
    <div className="bcv-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

        .bcv-root {
          --bg: #0a0d13;
          --panel: #11161f;
          --panel-2: #0d1119;
          --line: #222b3a;
          --line-soft: #1a2130;
          --text: #e9edf4;
          --dim: #8b95a7;
          --faint: #5b6577;
          --red: #ff4d4d;
          --amber: #ffb020;
          --green: #35e3a2;
          --blue: #5b8cff;
          --mono: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
          --disp: 'Space Grotesk', system-ui, sans-serif;

          min-height: 100vh;
          background:
            radial-gradient(1200px 500px at 80% -10%, rgba(91,140,255,0.08), transparent 60%),
            radial-gradient(900px 400px at -10% 110%, rgba(53,227,162,0.05), transparent 60%),
            var(--bg);
          color: var(--text);
          font-family: var(--disp);
          padding: 0 20px 64px;
        }
        .bcv-shell { max-width: 1180px; margin: 0 auto; }

        /* ---------- header ---------- */
        .bcv-head {
          display: flex; align-items: flex-end; justify-content: space-between;
          gap: 16px; flex-wrap: wrap;
          padding: 36px 0 22px; border-bottom: 1px solid var(--line);
          margin-bottom: 26px;
        }
        .bcv-eyebrow {
          font-family: var(--mono); font-size: 11px; letter-spacing: 0.22em;
          color: var(--blue); text-transform: uppercase; margin-bottom: 10px;
        }
        .bcv-title { font-size: clamp(26px, 4vw, 38px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; }
        .bcv-title span { color: var(--faint); font-weight: 500; }
        .bcv-sub { color: var(--dim); font-size: 14px; margin-top: 8px; max-width: 560px; line-height: 1.5; }

        /* ---------- layout ---------- */
        .bcv-grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 24px; align-items: start; }
        @media (max-width: 940px) { .bcv-grid { grid-template-columns: 1fr; } .bcv-side { position: static !important; } }
        .bcv-side { position: sticky; top: 20px; display: flex; flex-direction: column; gap: 18px; }

        /* ---------- cards ---------- */
        .card {
          background: linear-gradient(180deg, var(--panel), var(--panel-2));
          border: 1px solid var(--line); border-radius: 14px; padding: 20px;
        }
        .card + .card { margin-top: 18px; }
        .card-tag {
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.2em;
          color: var(--faint); text-transform: uppercase; margin-bottom: 4px;
        }
        .card-h { font-size: 17px; font-weight: 600; margin-bottom: 14px; letter-spacing: -0.01em; }

        /* ---------- inputs ---------- */
        .row { display: flex; gap: 12px; flex-wrap: wrap; }
        .field { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 120px; }
        .field label { font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.14em; color: var(--dim); text-transform: uppercase; }
        .field input, .field select, .field textarea {
          background: #0a0e15; border: 1px solid var(--line); color: var(--text);
          border-radius: 9px; padding: 10px 12px; font-family: var(--mono); font-size: 14px;
          outline: none; transition: border-color 0.15s, box-shadow 0.15s; width: 100%;
        }
        .field input:focus, .field select:focus, .field textarea:focus {
          border-color: var(--blue); box-shadow: 0 0 0 3px rgba(91,140,255,0.15);
        }
        .field input::placeholder, .field textarea::placeholder { color: var(--faint); }
        textarea { resize: vertical; min-height: 54px; font-size: 13px !important; }

        .seg { display: inline-flex; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
        .seg button {
          background: transparent; color: var(--dim); border: none; cursor: pointer;
          padding: 9px 16px; font-family: var(--mono); font-size: 12px; letter-spacing: 0.06em;
          transition: background 0.15s, color 0.15s;
        }
        .seg button.on { background: rgba(91,140,255,0.16); color: var(--text); }
        .seg button:focus-visible { outline: 2px solid var(--blue); outline-offset: -2px; }

        .stub-pill {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.1em;
          color: var(--amber); border: 1px solid rgba(255,176,32,0.35);
          background: rgba(255,176,32,0.07); border-radius: 999px; padding: 4px 10px;
          text-transform: uppercase;
        }

        /* ---------- device table ---------- */
        .dev-head, .dev-row { display: grid; grid-template-columns: minmax(0,1.6fr) 70px 1fr 1fr 34px; gap: 8px; align-items: center; }
        .dev-head { font-family: var(--mono); font-size: 10px; letter-spacing: 0.14em; color: var(--faint); text-transform: uppercase; padding: 0 2px 8px; }
        .dev-row { padding: 6px 0; border-top: 1px solid var(--line-soft); }
        .dev-row select, .dev-row input {
          background: #0a0e15; border: 1px solid var(--line); color: var(--text);
          border-radius: 8px; padding: 8px 10px; font-family: var(--mono); font-size: 13px; width: 100%;
          outline: none;
        }
        .dev-row select:focus, .dev-row input:focus { border-color: var(--blue); }
        .dev-row .x {
          background: none; border: 1px solid var(--line); color: var(--faint);
          border-radius: 8px; height: 34px; cursor: pointer; font-size: 15px; line-height: 1;
        }
        .dev-row .x:hover { color: var(--red); border-color: rgba(255,77,77,0.5); }
        .quick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
        .quick button {
          background: rgba(91,140,255,0.08); border: 1px solid rgba(91,140,255,0.3);
          color: var(--blue); font-family: var(--mono); font-size: 11.5px;
          border-radius: 999px; padding: 6px 12px; cursor: pointer; transition: background 0.15s;
        }
        .quick button:hover { background: rgba(91,140,255,0.18); }
        .hint { color: var(--faint); font-size: 12px; margin-top: 12px; line-height: 1.5; }

        /* ---------- annunciator (signature) ---------- */
        .annun {
          background: linear-gradient(180deg, #10151f, #0b0f16);
          border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
        }
        .annun-top {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 18px; border-bottom: 1px solid var(--line-soft);
          font-family: var(--mono); font-size: 10px; letter-spacing: 0.22em; color: var(--faint);
          text-transform: uppercase;
        }
        .leds { display: flex; gap: 18px; padding: 18px 18px 6px; }
        .led { display: flex; align-items: center; gap: 8px; font-family: var(--mono); font-size: 10px; letter-spacing: 0.16em; color: var(--faint); }
        .led i {
          width: 10px; height: 10px; border-radius: 50%;
          background: #1c2431; border: 1px solid #2a3547; transition: all 0.25s;
        }
        .led.on { color: var(--text); }
        .led.on.g i { background: var(--green); border-color: var(--green); box-shadow: 0 0 12px rgba(53,227,162,0.7); }
        .led.on.a i { background: var(--amber); border-color: var(--amber); box-shadow: 0 0 12px rgba(255,176,32,0.7); animation: bcv-blink 1.1s step-end infinite; }
        .led.on.r i { background: var(--red); border-color: var(--red); box-shadow: 0 0 14px rgba(255,77,77,0.8); animation: bcv-blink 0.7s step-end infinite; }
        @keyframes bcv-blink { 50% { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) { .led i { animation: none !important; } }

        .verdict { padding: 10px 18px 0; font-family: var(--mono); font-size: 13px; letter-spacing: 0.1em; font-weight: 600; }
        .readout { padding: 14px 18px 4px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px 14px; }
        .ro { padding: 8px 0; border-top: 1px solid var(--line-soft); }
        .ro b { display: block; font-family: var(--mono); font-weight: 600; font-size: 20px; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
        .ro span { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.16em; color: var(--faint); text-transform: uppercase; }
        .ro.big { grid-column: span 2; }
        .ro.big b { font-size: 34px; }

        .margin-wrap { padding: 8px 18px 18px; }
        .margin-bar { height: 6px; background: #161d29; border-radius: 999px; overflow: hidden; }
        .margin-fill { height: 100%; border-radius: 999px; transition: width 0.35s, background 0.35s; }
        .margin-lab { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 10px; color: var(--faint); margin-top: 6px; letter-spacing: 0.12em; }

        /* ---------- findings ---------- */
        .finding { display: flex; gap: 10px; padding: 11px 0; border-top: 1px solid var(--line-soft); }
        .finding:first-of-type { border-top: none; padding-top: 2px; }
        .f-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; flex: none; }
        .f-title { font-size: 13.5px; font-weight: 600; }
        .f-detail { font-size: 12.5px; color: var(--dim); line-height: 1.5; margin-top: 2px; }
        .clear { font-family: var(--mono); font-size: 12px; color: var(--green); letter-spacing: 0.08em; }

        .copy-btn {
          width: 100%; background: var(--blue); color: #0a0d13; border: none;
          font-family: var(--disp); font-weight: 600; font-size: 14px;
          border-radius: 10px; padding: 12px; cursor: pointer; transition: filter 0.15s;
        }
        .copy-btn:hover { filter: brightness(1.1); }
        .copy-btn:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }

        .bcv-foot { color: var(--faint); font-size: 11.5px; line-height: 1.6; margin-top: 28px; border-top: 1px solid var(--line); padding-top: 16px; max-width: 760px; }

        /* ---------- nav tabs ---------- */
        .bcv-nav { display: flex; gap: 6px; align-self: flex-end; }
        .bcv-nav button {
          background: transparent; border: 1px solid transparent; color: var(--dim);
          font-family: var(--mono); font-size: 12px; letter-spacing: 0.1em;
          text-transform: uppercase; padding: 9px 16px; border-radius: 10px;
          cursor: pointer; transition: color 0.15s, background 0.15s, border-color 0.15s;
        }
        .bcv-nav button:hover { color: var(--text); }
        .bcv-nav button.on {
          color: var(--text); background: rgba(91,140,255,0.12);
          border-color: rgba(91,140,255,0.35);
        }
        .bcv-nav button:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }

        /* ---------- learn / how-to prose ---------- */
        .page-col { max-width: 780px; display: flex; flex-direction: column; gap: 18px; }
        .page-col .card + .card { margin-top: 0; }
        .prose p { color: var(--dim); font-size: 14.5px; line-height: 1.75; margin: 0 0 12px; }
        .prose p:last-child { margin-bottom: 0; }
        .prose p b, .prose li b { color: var(--text); font-weight: 600; }
        .prose ul { margin: 0 0 12px; padding-left: 20px; display: flex; flex-direction: column; gap: 8px; }
        .prose li { color: var(--dim); font-size: 14px; line-height: 1.65; }
        .formula {
          background: #0a0e15; border: 1px solid var(--line); border-radius: 10px;
          padding: 16px 18px; font-family: var(--mono); font-size: 12.5px;
          line-height: 1.8; color: var(--green); overflow-x: auto; margin: 4px 0 16px;
        }
      `}</style>

      <div className="bcv-shell">
        {/* ------------ header ------------ */}
        <header className="bcv-head">
          <div>
            <div className="bcv-eyebrow">NFPA 72 · Secondary Power · Pre-Submittal Check</div>
            <h1 className="bcv-title">
              Battery Calc Verifier<span> / catch the redline before the reviewer does</span>
            </h1>
            <p className="bcv-sub">
              Enter the loads, pick the rule profile, and get a pass/fail verdict with the
              flags a plan reviewer would raise — before you submit.
            </p>
          </div>
          <nav className="bcv-nav" aria-label="Pages">
            <button className={page === "calc" ? "on" : ""} onClick={() => setPage("calc")}>Calculator</button>
            <button className={page === "learn" ? "on" : ""} onClick={() => setPage("learn")}>Learn</button>
            <button className={page === "howto" ? "on" : ""} onClick={() => setPage("howto")}>How to use</button>
          </nav>
        </header>

        {page === "learn" && <LearnPage />}
        {page === "howto" && <HowToPage />}

        {page === "calc" && (
        <div className="bcv-grid">
          {/* ------------ left: inputs ------------ */}
          <main>
            {/* rules */}
            <section className="card">
              <div className="card-tag">01 · Rule profile</div>
              <h2 className="card-h">Jurisdiction &amp; durations</h2>
              <div className="row" style={{ marginBottom: 14 }}>
                <div className="field" style={{ flex: 2 }}>
                  <label htmlFor="profile">Jurisdiction</label>
                  <select id="profile" value={profileId} onChange={(e) => applyProfile(e.target.value)}>
                    {JURISDICTION_PROFILES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.state !== "—" ? `${p.state} · ` : ""}
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ fontSize: 12, color: "var(--faint)", padding: "8px 0 14px", borderBottom: "1px solid var(--line-soft)" }}>
                <div style={{ fontFamily: "var(--mono)", letterSpacing: "0.06em", marginBottom: 4 }}>
                  {profile.source}
                </div>
              </div>

              {profileId === "custom" && (
                <div style={{ marginBottom: 14, paddingTop: 14, borderTop: "1px solid var(--line-soft)" }}>
                  <div style={{ fontSize: 12, color: "var(--amber)", marginBottom: 12, fontWeight: 500 }}>
                    ⚠ Override jurisdiction parameters — verify these against your AHJ's adopted code edition.
                  </div>
                  <div className="row">
                    <div className="field">
                      <label htmlFor="custom-sb">Standby (hr)</label>
                      <input id="custom-sb" type="number" min="0" value={standbyHours} 
                        onChange={(e) => setStandbyHours(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="custom-al">Alarm (min)</label>
                      <input id="custom-al" type="number" min="0" value={alarmMinutes} 
                        onChange={(e) => setAlarmMinutes(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="custom-sf">Safety factor (×)</label>
                      <input id="custom-sf" type="number" step="0.05" min="1" value={safetyFactor}
                        onChange={(e) => setSafetyFactor(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              <div className="row" style={{ marginBottom: 14 }}>
                <div className="field" style={{ flex: "none" }}>
                  <label>System type</label>
                  <div className="seg" role="group" aria-label="System type">
                    <button className={systemType === "standard" ? "on" : ""} onClick={() => applySystemType("standard")}>
                      STANDARD
                    </button>
                    <button className={systemType === "voice" ? "on" : ""} onClick={() => applySystemType("voice")}>
                      VOICE / ECS
                    </button>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="field">
                  <label htmlFor="sb">Standby (hr)</label>
                  <input id="sb" type="number" min="0" value={standbyHours} onChange={(e) => setStandbyHours(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="al">Alarm (min)</label>
                  <input id="al" type="number" min="0" value={alarmMinutes} onChange={(e) => setAlarmMinutes(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="sf">Safety factor (×)</label>
                  <input id="sf" type="number" step="0.05" min="1" value={safetyFactor} onChange={(e) => setSafetyFactor(e.target.value)} />
                </div>
              </div>
              <p className="hint">
                {profileId === "custom"
                  ? "You're in custom mode. These values override any profile defaults. Confirm them against your AHJ's adopted code edition before submitting."
                  : "These values load from the selected jurisdiction profile. Switch to Custom to override them if your AHJ has local amendments."}
              </p>
            </section>

            {/* loads */}
            <section className="card">
              <div className="card-tag">02 · Connected load</div>
              <h2 className="card-h">Panel &amp; devices</h2>

              <div className="row" style={{ marginBottom: 16 }}>
                <div className="field">
                  <label htmlFor="ps">FACP standby (mA)</label>
                  <input id="ps" type="number" min="0" placeholder="datasheet mA" value={panel.standby}
                    onChange={(e) => setPanel({ ...panel, standby: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="pa">FACP alarm (mA)</label>
                  <input id="pa" type="number" min="0" placeholder="datasheet mA" value={panel.alarm}
                    onChange={(e) => setPanel({ ...panel, alarm: e.target.value })} />
                </div>
              </div>

              <div className="dev-head">
                <span>Device</span><span>Qty</span><span>Standby mA</span><span>Alarm mA</span><span></span>
              </div>
              {devices.map((d) => (
                <div className="dev-row" key={d.id}>
                  <select value={d.type} onChange={(e) => setDevice(d.id, "type", e.target.value)} aria-label="Device type">
                    {DEVICE_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                  <input type="number" min="0" placeholder="0" value={d.qty} aria-label="Quantity"
                    onChange={(e) => setDevice(d.id, "qty", e.target.value)} />
                  <input type="number" min="0" step="0.01" placeholder="datasheet" value={d.standby} aria-label="Standby milliamps"
                    onChange={(e) => setDevice(d.id, "standby", e.target.value)} />
                  <input type="number" min="0" step="0.01" placeholder="datasheet" value={d.alarm} aria-label="Alarm milliamps"
                    onChange={(e) => setDevice(d.id, "alarm", e.target.value)} />
                  <button className="x" onClick={() => removeDevice(d.id)} aria-label="Remove row">×</button>
                </div>
              ))}

              <div className="quick">
                {DEVICE_TYPES.slice(0, 7).map((t) => (
                  <button key={t} onClick={() => setDevices((ds) => [...ds, newDevice(t)])}>+ {t}</button>
                ))}
              </div>
              <p className="hint">
                Currents are intentionally blank — pull them from the manufacturer datasheet.
                Preloaded "typical" values are how wrong calcs get submitted with confidence.
              </p>
            </section>

            {/* battery */}
            <section className="card">
              <div className="card-tag">03 · Proposed battery</div>
              <h2 className="card-h">Battery selection</h2>
              <div className="row">
                <div className="field" style={{ maxWidth: 180 }}>
                  <label htmlFor="bah">Rating (AH)</label>
                  <input id="bah" type="number" min="0" step="0.1" placeholder="e.g. 18" value={battery.ah}
                    onChange={(e) => setBattery({ ...battery, ah: e.target.value })} />
                </div>
                <div className="field" style={{ flex: 3 }}>
                  <label htmlFor="basis">Basis note (discharge rate / temperature)</label>
                  <textarea id="basis" placeholder="e.g. 18 AH @ 20-hr rate, 25°C, per mfr datasheet rev C"
                    value={battery.basis} onChange={(e) => setBattery({ ...battery, basis: e.target.value })} />
                </div>
              </div>
            </section>
          </main>

          {/* ------------ right: annunciator + findings ------------ */}
          <aside className="bcv-side">
            <div className="annun" aria-live="polite">
              <div className="annun-top"><span>Calc Supervision</span><span>LIVE</span></div>
              <div className="leds">
                <div className={`led g ${V === "normal" ? "on" : ""}`}><i /> NORMAL</div>
                <div className={`led a ${V === "trouble" ? "on" : ""}`}><i /> TROUBLE</div>
                <div className={`led r ${V === "fail" ? "on" : ""}`}><i /> ALARM</div>
              </div>
              <div className="verdict" style={{ color: verdictColor }}>{verdictLabel}</div>

              <div className="readout">
                <div className="ro big">
                  <b style={{ color: verdictColor }}>{fmt(t.AH_required)} <span style={{ fontSize: 14, color: "var(--faint)" }}>AH REQ</span></b>
                  <span>Required capacity (incl. safety factor)</span>
                </div>
                <div className="ro"><b>{fmt(t.I_standby, 3)}</b><span>Standby load (A)</span></div>
                <div className="ro"><b>{fmt(t.I_alarm, 3)}</b><span>Alarm load (A)</span></div>
                <div className="ro"><b>{fmt(t.AH_standby)}</b><span>Standby AH</span></div>
                <div className="ro"><b>{fmt(t.AH_alarm)}</b><span>Alarm AH</span></div>
                <div className="ro"><b>{fmt(t.batteryAH)}</b><span>Proposed AH</span></div>
                <div className="ro">
                  <b style={{ color: t.marginPct === null ? "var(--text)" : t.marginPct < 0 ? "var(--red)" : t.marginPct < profile.rules.minMarginPct ? "var(--amber)" : "var(--green)" }}>
                    {t.marginPct === null ? "—" : `${fmt(t.marginPct, 1)}%`}
                  </b>
                  <span>Capacity margin</span>
                </div>
              </div>

              <div className="margin-wrap">
                <div className="margin-bar">
                  <div className="margin-fill" style={{
                    width: `${marginClamped}%`,
                    background: t.marginPct !== null && t.marginPct < 0 ? "var(--red)"
                      : t.marginPct !== null && t.marginPct < profile.rules.minMarginPct ? "var(--amber)"
                      : "var(--green)",
                  }} />
                </div>
                <div className="margin-lab"><span>0%</span><span>MARGIN</span><span>100%+</span></div>
              </div>
            </div>

            <div className="card" style={{ marginTop: 0 }}>
              <div className="card-tag">Findings</div>
              <h2 className="card-h" style={{ marginBottom: 8 }}>
                {result.findings.length === 0 ? "No flags" : `${result.findings.length} flag${result.findings.length > 1 ? "s" : ""}`}
              </h2>
              {result.findings.length === 0 ? (
                <p className="clear">// clean — nothing a reviewer would circle</p>
              ) : (
                result.findings.map((f, i) => (
                  <div className="finding" key={i}>
                    <div className="f-dot" style={{ background: f.severity === "fail" ? "var(--red)" : "var(--amber)" }} />
                    <div>
                      <div className="f-title">{f.title}</div>
                      <div className="f-detail">{f.detail}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button className="copy-btn" onClick={copyReport}>
              {copied ? "Copied to clipboard ✓" : "Copy verification summary"}
            </button>
          </aside>
        </div>
        )}

        <footer className="bcv-foot">
          Verification aid only — not a substitute for engineering judgment or a licensed
          professional's review. Rule profiles ship as unverified stubs: confirm standby/alarm
          durations, safety factor, and local amendments against the code edition actually
          adopted by the authority having jurisdiction before relying on any result.
        </footer>
      </div>
    </div>
  );
}
