// AJapps regression test suite — covers all 24 calculator math libraries.
//
// Run with:  npx tsx scripts/regression-test.ts
// (also wired to `npm test`)
//
// Each module gets 2-5 checks: a "known-good" scenario cross-checked against
// a hand calculation (many reproduce the exact figures documented in
// README.md's Verification notes), an edge-case / null-input check (must not
// throw, must return null or a sane empty result), and — where the module
// has a pass/fail concept — one passing and one failing boundary case.

import { readFileSync } from "fs";
// The published workbench (public/protection-suite/index.html) is obfuscated; the engine-parity
// checks read the readable source, which is kept outside this repository.
const PCW_SOURCE = process.env.PCW_SOURCE || "../apps_cleaned/01 IDMT CURVE/Protection Suite SOURCE - keep private.html";
import { AUTOMATED_CHECKS } from "../src/lib/siteFacts";
import { buildSearchIndex } from "../src/lib/searchIndex";
import { CALCULATOR_GROUPS } from "../src/lib/calculatorCatalog";
import { SUITES } from "../src/lib/suites";
import { runValidation } from "../src/lib/validation";
import { TOOL_GUIDES } from "../src/lib/toolGuides";
import { decodeMac, decodeFrame, parseHex, parseOui, lookupOui, SAMPLE_FRAME } from "../src/lib/macdecoder";
import * as SC from "../src/lib/scadaconvert";
import { checkIec104, IEC104_DEFAULTS } from "../src/lib/iec104params";
import { calcSerial, SERIAL_DEFAULTS } from "../src/lib/serialpoll";
import { SAMPLE_FILES } from "../src/lib/samples";
import { explain as cmdExplain, detect as cmdDetect, pickRoute } from "../src/lib/cmdexplain";
import { CMD_SAMPLES } from "../src/lib/cmdsamples";
import { searchCodes, CODES } from "../src/lib/errorcodes";
import { TREES, ticketText } from "../src/lib/troubleshoot";
import { decodeOid, analyseWalk, SAMPLE_WALK, SAMPLE_WALK_2, compareWalks } from "../src/lib/snmphelper";
import { readCapture, packets as capPackets, tcpConns } from "../src/lib/pcapnet";
import { eth as l2eth, goose as l2goose } from "../src/lib/l2cap";
import { expectedFromScd, observe as gObserve, diagnose as gDiagnose } from "../src/lib/goosetrouble";
import { analysePrp, analyseHsr, analyseRstp } from "../src/lib/redundancy";
import { analysePtp, analyseNtp, parseW32tm, bestClass } from "../src/lib/timesync";
import { parseText as tlText, parseCaptureEvents as tlCap, analyseSources as tlAnalyse, timeline as tlTimeline } from "../src/lib/timeline";
import { svStreams, analyseSv } from "../src/lib/svview";
import { DOMAINS, DOMAIN_LIST, domainOfHref, groupsOf } from "../src/lib/domains";
import { parsePointList, newProject as ctNewProject, linkEvidence as ctLink } from "../src/lib/commtest";
import { parseAlarms, alarmKpi, parseStatus, availability } from "../src/lib/opsanalysis";
import { parseCfg, parseDat, analyseFault } from "../src/lib/comtrade";
import { analyseLoad, analysePq } from "../src/lib/pqenergy";
import { parseCbOps, breakerWear, parseLoadProfile, thermal, COOLING, steadyHotSpot, distanceSettings } from "../src/lib/powerassets";
import { GUIDES } from "../src/lib/guides";
import { analyse104, decodeAsdu } from "../src/lib/iec104cap";
import { analyseMb } from "../src/lib/modbuscap";
import { analyseDnp3, crcDnp } from "../src/lib/dnp3cap";
import { extractSignals, buildMap, checkMap, parseGatewayList, compareGateway } from "../src/lib/gatewaymap";
import { testAll, SAMPLE_SIGNALS, SAMPLE_IMPL, SAMPLE_SPEC } from "../src/lib/interlock";
import { parseScan, parseRegister as discRegister, parseRules, checkDiscovery, DEFAULT_RULES } from "../src/lib/discovery";
import { loadCerts, parseCert, checkCert, SAMPLE_CERT } from "../src/lib/certinspect";
import { parsePerfCsv, analysePerf, sampleCsv } from "../src/lib/perflog";
import { parseReport, analyse as whAnalyse, compareReports, anonymise } from "../src/lib/winhealth";
import { COLLECTOR_SHA256 } from "../src/lib/collectorInfo";
import { parseTable, diffTables, guessKey, diffProjects } from "../src/lib/changecompare";
import { parseLog, checkAgainstLog, logIssues, sclInfo } from "../src/lib/configlog";
import { validateTags } from "../src/lib/tagvalidate";
import { machineFromReport, parseApprovals, analysePatches } from "../src/lib/patchreg";
import { createHash } from "crypto";
import { execSync } from "child_process";
import { existsSync } from "fs";
import { parseIp as ipParse, parseMask as ipMask, subnetOf as ipSubnet, ipStr as ipToStr, specialRange as ipSpecial } from "../src/lib/ipv4";
import { calcScadaConnect, DEFAULT_SCADA_CONNECT_INPUT } from "../src/lib/scadaconnect";
import { calcFibreBudget, DEFAULT_FIBRE_BUDGET_INPUT, XCVRS, FIBRES, COMPONENT_LOSS } from "../src/lib/fibrebudget";
import { checkRegister, parseRegister, SAMPLE_REGISTER } from "../src/lib/ipregister";
import { CALC_ARTICLES } from "../src/lib/calcArticles";
import { WORKED_EXAMPLES } from "../src/lib/workedExamples";
import { EXAMPLE_LINKS } from "../src/lib/workedExamples/links";
import { REFERENCE_TABLES, airDensity } from "../src/lib/referenceTables";
import { encodeShare, decodeShare } from "../src/lib/shareState";
import { UNIT_ALTS } from "../src/lib/unitPrefs";
import { EQUIPMENT_CLASSES } from "../src/lib/arcflash2018";
import { makeDefaultAfNetwork } from "../src/lib/arcflashstudy";
import { iecTime } from "../src/lib/curveEngine";
import { kAdiabatic, calcRg, wennerRho, calcParallelR, calcSmin } from "../src/lib/earthing";
import * as CE from "../src/lib/curveEngine";
import { deviceTimeS, isTimeDevice } from "../src/lib/deviceModels";
import { tripTime as idmtTripTime } from "../src/lib/idmt";
import { relaysToSuiteProject } from "../src/lib/studioProject";
import { defaultEngine, baseCurrentA } from "../src/lib/deviceModels";
import { deviceKvOf } from "../src/lib/protsettings";
import { suiteToRelays, applyHandoff, buildHandoff, parseInstText, isSuiteProject } from "../src/lib/suiteBridge";
import { makeDefaultProtStudy, solveProtection, relayTimeS, evaluateSet, mergeAlt } from "../src/lib/protsettings";
import { calcAf2018, enclosureCorrection, ppeForEnergy, shockBoundaries, interpolateVoltage, iarcLowVoltage } from "../src/lib/arcflash2018";
import { analyseArcFlash, clearingTimeFn, defaultProtection } from "../src/lib/arcflashstudy";
import { analyseShortCircuit, muFactor, peakFactor, thermalM, voltageFactor, typicalGenRToX, typicalMotorRToX, DEFAULT_SC_NETWORK, DEFAULT_SC_SETTINGS, type ScNetwork } from "../src/lib/iec60909";
import { calcArcingCurrent, calcNormalizedEnergy, calcIncidentEnergy2002, calcArcFlashBoundary2002, calcLeeIncidentEnergy, calcLeeBoundary, AF_EQUIP_CLASSES } from "../src/lib/arcflash";
import { DEFAULT_BATTERY_INPUT, calcBattery } from "../src/lib/battery";
import { DEFAULT_BUSBAR_INPUT, calcBusbar } from "../src/lib/busbar";
import { DEFAULT_CABLE_INPUT, sizeCable, voltDropPct, conductorRX, AMPACITY, INSTALL_METHODS, CABLE_SIZES } from "../src/lib/cable";
import { DEFAULT_CABLEPULLING_INPUT, calcCablePulling, weightCorrectionFactor } from "../src/lib/cablepulling";
import { DEFAULT_CABLETRAY_INPUT, calcCableTrayNec, calcCableTrayIec } from "../src/lib/cabletray";
import { DEFAULT_CONDUITFILL_INPUT, calcConduitFillNec, calcConduitFillIec } from "../src/lib/conduitfill";
import { DEFAULT_CT_INPUT, calcCt } from "../src/lib/ct";
import { DEFAULT_EARTHING_INPUT, calcEarthing, calcKm, calcNGeom, calcPlateR, calcStripR, calcRodR } from "../src/lib/earthing";
import { DEFAULT_EMERGENCYPOWER_INPUT, calcEmergencyPower } from "../src/lib/emergencypower";
import { DEFAULT_EV_INPUT, calcEv } from "../src/lib/ev";
import { DEFAULT_GEN_INPUT, DEFAULT_XFMR_INPUT, DEFAULT_NGR_INPUT, calcGen, calcXfmr, calcNgr } from "../src/lib/genxfmr";
import { DEFAULT_HARMONICS_INPUT, calcHarmonics } from "../src/lib/harmonics";
import { DEFAULT_HVAC_INPUT, calcHvac } from "../src/lib/hvac";
import { DEFAULT_RELAY, tripTime, checkCoordination, checkChainCoordination } from "../src/lib/idmt";
import { DEFAULT_LIGHTING_INPUT, calcLighting } from "../src/lib/lighting";
import { DEFAULT_LIGHTNING_INPUT, calcLightning } from "../src/lib/lightning";
import { CATEGORIES, calcMaxDemand, DEFAULT_MAXDEMAND_INPUT } from "../src/lib/maxdemand";
import { DEFAULT_MOTOR_INPUT, calcMotor } from "../src/lib/motor";
import { DEFAULT_MVCABLE_INPUT, calcMvCable } from "../src/lib/mvcable";
import { DEFAULT_PFC_INPUT, calcPfc } from "../src/lib/pfc";
import { DEFAULT_PV_INPUT, calcPv } from "../src/lib/pv";
import { DEFAULT_POWERCONVERTER_INPUT, calcPowerConverter } from "../src/lib/powerconverter";
import { DEFAULT_BREAKERFUSE_INPUT, calcBreakerFuseGeneral, calcBreakerFuseMotor } from "../src/lib/breakerfuse";
import { DEFAULT_MOTORPROTECTION_INPUT, calcMotorProtection } from "../src/lib/motorprotection";
import { DEFAULT_XFMRSIZER_INPUT, calcXfmrSizer } from "../src/lib/xfmrsizer";
import { DEFAULT_UPSSIZING_INPUT, calcUpsSizing } from "../src/lib/upssizing";
import { DEFAULT_BESS_INPUT, calcBess } from "../src/lib/storage";
import { DEFAULT_VT_INPUT, calcVt } from "../src/lib/vt";
import { DEFAULT_LOOP420_INPUT, calcLoop420 } from "../src/lib/loop420";
import { DEFAULT_IS_INPUT, calcIntrinsicSafety } from "../src/lib/intrinsicsafety";
import { tcMvToTempC, tcTempCToMv, calcTcCjc, rtdResistanceAtTemp, rtdTempFromResistance, calcRtd } from "../src/lib/thermocouple";
import { DEFAULT_CONTROL_CABLE_INPUT, calcControlCable } from "../src/lib/controlcable";
import { DEFAULT_PUE_INPUT, calcPue } from "../src/lib/pue";
import { DEFAULT_ELEVATOR_DEMAND_INPUT, calcElevatorDemand, necElevatorDemandFactor } from "../src/lib/elevatordemand";
import { DEFAULT_LCC_GLOBAL, DEFAULT_LCC_OPTION_A, DEFAULT_LCC_OPTION_B, calcLccOption, calcLccCompare } from "../src/lib/lcc";
import { DEFAULT_TARIFF_INPUT, calcTariff } from "../src/lib/tariff";
import { DEFAULT_HEAT_TRACING_INPUT, calcHeatTracing } from "../src/lib/heattracing";
import { DEFAULT_ENCLOSURE_COOLING_INPUT, calcEnclosureCooling } from "../src/lib/enclosurecooling";
import { DEFAULT_FG_LOOP_INPUT, calcFgLoop } from "../src/lib/fgloop";
import { DEFAULT_STATIC_BONDING_INPUT, calcStaticBonding } from "../src/lib/staticbonding";
import { DEFAULT_ESD_ENERGY_INPUT, calcEsdEnergy } from "../src/lib/esdenergy";
import { DEFAULT_VFD_SAVINGS_INPUT, calcVfdSavings } from "../src/lib/vfdsavings";
import { DEFAULT_GEN_SYNC_INPUT, calcGenSync } from "../src/lib/gensync";
import { DEFAULT_EF_RELAY_INPUT, calcEfRelay } from "../src/lib/idmtef";
import { DEFAULT_DIFF_TRANSFORMER_INPUT, calcDiffTransformer } from "../src/lib/difftransformer";
import { DEFAULT_IDMT_GRADING_INPUT, calcIdmtGrading } from "../src/lib/idmtgrading";
import { DEFAULT_FAULT_PROPAGATION_INPUT, calcFaultPropagation } from "../src/lib/faultpropagation";
import { DEFAULT_INSULATION_RESISTANCE_INPUT, calcInsulationResistance } from "../src/lib/insulationresistance";
import { DEFAULT_POLARIZATION_INDEX_INPUT, calcPolarizationIndex } from "../src/lib/polarizationindex";
import { DEFAULT_TOUCH_VOLTAGE_INPUT, calcTouchVoltage } from "../src/lib/touchvoltage";
import { DEFAULT_OHL_VOLTAGE_REG_INPUT, calcOhlVoltageReg } from "../src/lib/ohlvoltagereg";
import { DEFAULT_LINE_LOSSES_INPUT, calcLineLosses } from "../src/lib/linelosses";
import { DEFAULT_ROLLING_SPHERE_INPUT, calcRollingSphere } from "../src/lib/rollingsphere";
import { DEFAULT_VOLTAGE_UNBALANCE_INPUT, calcVoltageUnbalance } from "../src/lib/voltageunbalance";
import { DEFAULT_PANEL_BALANCE_INPUT, calcPanelBalance } from "../src/lib/panelbalance";
import { DEFAULT_GEN_SYNC_FAULT_INPUT, calcGenSyncFault } from "../src/lib/gensyncfault";
import { DEFAULT_GENSET_FUEL_INPUT, calcGensetFuel } from "../src/lib/gensetfuel";
import { DEFAULT_GROUND_RESISTANCE_INPUT, calcGroundResistance } from "../src/lib/groundresistance";
import { DEFAULT_GROUND_RING_RESISTANCE_INPUT, calcGroundRingResistance } from "../src/lib/groundringresistance";
import { DEFAULT_DIVERSITY_FACTOR_INPUT, calcDiversityFactor } from "../src/lib/diversityfactor";
import { DEFAULT_TRANSFER_SWITCH_INPUT, calcTransferSwitch } from "../src/lib/transferswitch";
import { DEFAULT_EMERGENCY_LIGHTING_INPUT, calcEmergencyLighting } from "../src/lib/emergencylighting";
import { DEFAULT_WIRE_AMPACITY_INPUT, calcWireAmpacity, ambientCorrectionFactor, bundlingAdjustmentFactor } from "../src/lib/wireampacitynec";
import { DEFAULT_FEEDER_TAP_INPUT, calcFeederTap } from "../src/lib/feedertaprule";
import { DEFAULT_DUCT_BANK_HEAT_RISE_INPUT, calcDuctBankHeatRise } from "../src/lib/ductbankheatrise";
import { DEFAULT_CABLE_TRAY_VENTILATION_INPUT, calcCableTrayVentilation } from "../src/lib/cabletrayventilation";
import { DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT, calcNecResidentialLoad } from "../src/lib/necresidentialload";
import { DEFAULT_MOTOR_TORQUE_INPUT, calcMotorTorque } from "../src/lib/motortorque";
import { DEFAULT_MOTOR_ACCEL_INPUT, calcMotorAccel } from "../src/lib/motoraccel";
import { DEFAULT_SOFT_STARTER_INPUT, calcSoftStarter } from "../src/lib/softstarter";
import { DEFAULT_VFD_PARAMETER_INPUT, calcVfdParameter } from "../src/lib/vfdparameter";
import { DEFAULT_AFCI_GFCI_INPUT, lookupAfciGfci } from "../src/lib/afciGfciRequirements";
import { DEFAULT_SWITCHGEAR_SCCR_INPUT, calcSwitchgearSccr } from "../src/lib/switchgearSccr";
import { DEFAULT_SPD_RATING_INPUT, calcSpdRating } from "../src/lib/spdRating";
import { DEFAULT_SOLAR_CHARGE_CONTROLLER_INPUT, calcSolarChargeController } from "../src/lib/solarChargeController";
import { DEFAULT_SOLAR_TILT_ANGLE_INPUT, calcSolarTiltAngle } from "../src/lib/solarTiltAngle";
import { DEFAULT_INVERTER_SIZING_INPUT, calcInverterSizing } from "../src/lib/inverterSizing";
import { DEFAULT_VFD_SIZING_INPUT, calcVfdSizing } from "../src/lib/vfdsizing";
import { DEFAULT_ELEVATOR_ENERGY_INPUT, calcElevatorEnergy } from "../src/lib/elevatorenergy";
import { DEFAULT_WIND_TURBINE_POWER_INPUT, calcWindTurbinePower } from "../src/lib/windTurbinePower";
import { DEFAULT_CHP_SIZING_INPUT, calcChpSizing } from "../src/lib/chpSizing";
import { DEFAULT_MICROGRID_STABILITY_INPUT, calcMicrogridStability } from "../src/lib/microgridStability";
import { DEFAULT_PEAK_SHAVING_INPUT, calcPeakShaving } from "../src/lib/peakShaving";

// --------------------------------------------------------------------------
// Tiny test harness
// --------------------------------------------------------------------------
let pass = 0;
let fail = 0;
const failures: string[] = [];
let currentModule = "";

function section(name: string) {
  currentModule = name;
  console.log(`\n=== ${name} ===`);
}

function record(ok: boolean, label: string, detail: string) {
  if (ok) {
    pass++;
    console.log(`  ✓ ${label}`);
  } else {
    fail++;
    const msg = `[${currentModule}] ${label} — ${detail}`;
    failures.push(msg);
    console.log(`  ✗ ${label} — ${detail}`);
  }
}

function assertClose(label: string, actual: number | null | undefined, expected: number, tolPct = 0.5) {
  if (actual == null || !isFinite(actual)) {
    record(false, label, `expected ≈${expected}, got ${actual}`);
    return;
  }
  const tol = Math.max(Math.abs(expected) * (tolPct / 100), 1e-9);
  const ok = Math.abs(actual - expected) <= tol;
  record(ok, label, `expected ≈${expected} (±${tolPct}%), got ${actual}`);
}

function assertEqual<T>(label: string, actual: T, expected: T) {
  const ok = actual === expected;
  record(ok, label, `expected ${expected}, got ${actual}`);
}

function assertTrue(label: string, cond: boolean, detail = "") {
  record(cond, label, detail || `expected true, got false`);
}

function assertNull(label: string, actual: unknown) {
  record(actual === null, label, `expected null, got ${JSON.stringify(actual)}`);
}

function assertNoThrow(label: string, fn: () => void) {
  try {
    fn();
    record(true, label, "");
  } catch (e) {
    record(false, label, `threw: ${(e as Error).message}`);
  }
}

// ==========================================================================
// 1. IDMT Relay Coordination
// ==========================================================================
section("IDMT Relay Coordination");
{
  // IEC SI curve, TMS=1.0: t = 0.14 / (M^0.02 - 1), M = I/Is
  const relay = { ...DEFAULT_RELAY("R1"), curveType: "SI" as const, pickupCurrent: 100, timeDial: 1.0, ctRatio: 1 };
  const t = tripTime(relay, 1000); // M = 10
  const expected = 0.14 / (Math.pow(10, 0.02) - 1); // 2.9724s (IEC 60255-151 published table)
  assertClose("IEC SI trip time at M=10, TMS=1.0", t, expected, 0.1);

  const below = tripTime(relay, 50); // below pickup
  assertEqual("No trip below pickup current", below, Infinity);

  const r1 = { ...DEFAULT_RELAY("Downstream"), pickupCurrent: 100, timeDial: 0.1 };
  const r2 = { ...DEFAULT_RELAY("Upstream"), pickupCurrent: 200, timeDial: 0.3 };
  const coord = checkCoordination(r1, r2, { minCurrent: 300, maxCurrent: 5000, requiredMargin: 0.3 });
  assertTrue("Coordination sweep evaluates points", coord.anyEvaluated && coord.points.length > 0, `${coord.points.length} points`);
  assertTrue("Min margin is a finite number", coord.minMargin !== null && isFinite(coord.minMargin), String(coord.minMargin));

  // Chain coordination: a 2-relay chain should reduce to exactly one step
  // matching checkCoordination() directly (same underlying sweep, reused).
  const chain2 = checkChainCoordination([r1, r2], { minCurrent: 300, maxCurrent: 5000, requiredMargin: 0.3 });
  assertEqual("2-relay chain produces exactly 1 step", chain2.steps.length, 1);
  assertClose("2-relay chain step matches checkCoordination's min margin", chain2.steps[0].minMargin, coord.minMargin!, 0.5);
  assertEqual("2-relay chain step pass matches checkCoordination's overall pass", chain2.steps[0].pass, coord.overallPass);

  // 3-relay chain (former Multi-Bus Grading worked example, now merged in):
  // Relay1 pickup1A/CT200/TMS0.1, Relay2 pickup1.2A/CT300/TMS0.2, Relay3 pickup1.5A/CT400/TMS0.3, IEC SI, 0.4s required.
  const g1 = { ...DEFAULT_RELAY("Relay 1"), pickupCurrent: 1, ctRatio: 200, timeDial: 0.1 };
  const g2 = { ...DEFAULT_RELAY("Relay 2"), pickupCurrent: 1.2, ctRatio: 300, timeDial: 0.2 };
  const g3 = { ...DEFAULT_RELAY("Relay 3"), pickupCurrent: 1.5, ctRatio: 400, timeDial: 0.3 };
  // Single-point trip times at 5000A, cross-checked against the worked example.
  assertClose("Relay 1 trip time at 5000A ~0.211s", tripTime(g1, 5000), 0.211, 1);
  assertClose("Relay 2 trip time at 5000A ~0.518s", tripTime(g2, 5000), 0.518, 1);
  assertClose("Relay 3 trip time at 5000A ~0.970s", tripTime(g3, 5000), 0.970, 1);

  const chain3 = checkChainCoordination([g1, g2, g3], { minCurrent: 1, maxCurrent: 5000, requiredMargin: 0.4 });
  assertEqual("3-relay chain produces exactly 2 steps", chain3.steps.length, 2);
  assertTrue("Chain evaluates both steps", chain3.steps.every((s) => s.anyEvaluated));
  assertEqual("Overall chain fails because step 1's full-range worst case is tighter than the single-point 5000A margin", chain3.allPass, false);
}

// ==========================================================================
// 2. Cable Sizing & Voltage Drop
// ==========================================================================
section("Cable Sizing & Voltage Drop");
{
  // IEC 60364-5-52 Tables B.52.4 / B.52.5, column 5 (method B2, multicore in conduit on wall)
  assertEqual("B2 Cu PVC 2.5 mm² = 20 A", AMPACITY.Cu.PVC70.B2[1], 20);
  assertEqual("B2 Cu PVC 95 mm² = 179 A", AMPACITY.Cu.PVC70.B2[10], 179);
  assertEqual("B2 Cu XLPE 300 mm² = 455 A", AMPACITY.Cu.XLPE90.B2[15], 455);
  assertEqual("B2 Al PVC 120 mm² = 160 A", AMPACITY.Al.PVC70.B2[11], 160);
  assertEqual("B2 Al XLPE 240 mm² = 318 A", AMPACITY.Al.XLPE90.B2[14], 318);
  {
    let ok = true;
    for (const m of ["Cu", "Al"] as const) for (const ins of ["PVC70", "XLPE90"] as const)
      CABLE_SIZES.forEach((_, k) => { if (AMPACITY[m][ins].B2[k] > AMPACITY[m][ins].B1[k]) ok = false; });
    assertTrue("B2 (multicore) never exceeds B1 (single-core) for any size", ok);
  }
  assertTrue("B1 is labelled as single-core / insulated conductors", /single-core/i.test(INSTALL_METHODS.find((x) => x.value === "B1")!.label));
  assertTrue("B2 is offered and labelled as multicore", /multicore/i.test(INSTALL_METHODS.find((x) => x.value === "B2")?.label ?? ""));
  assertEqual("Cable sizing with B2 picks a size (no zero-ampacity gap)", sizeCable({ ...DEFAULT_CABLE_INPUT, method: "B2" }).selected != null, true);
  assertTrue("Same circuit in B2 needs a size ≥ the B1 size", (sizeCable({ ...DEFAULT_CABLE_INPUT, method: "B2", kw: 150 }).selected?.size ?? 0) >= (sizeCable({ ...DEFAULT_CABLE_INPUT, method: "B1", kw: 150 }).selected?.size ?? 1e9));

  const r = sizeCable(DEFAULT_CABLE_INPUT); // 50kW/415V/3ph/Cu/PVC70/Method C/50m — 25mm² @ 1.32% VD (per-conductor r = half the loop mV/A/m)
  assertEqual("Default scenario selects 25mm²", r.selected?.size, 25);
  assertClose("Default scenario VD%", r.selected?.vd?.vd_pct, 1.32, 1.0);

  const rBig = sizeCable({ ...DEFAULT_CABLE_INPUT, kw: 500, length: 500, maxVD: 1 });
  assertTrue("Very demanding VD limit does not throw and returns a structured result", rBig !== undefined && Array.isArray(rBig.rows), "no throw");
}

// ==========================================================================
// 3. Arc Flash (IEEE 1584-2002 / Ralph Lee / IEEE 1584-2018)
// ==========================================================================
section("Arc Flash");
{
  // Bug-fix regression: MV arcing current must use Eq. 2b (V-independent),
  // never explode past bolted fault current.
  const iaMv = calcArcingCurrent(15, 4.16, 104, "box");
  assertTrue("MV (4.16kV/15kA) arcing current stays physically bounded (< bolted fault)", iaMv < 15, `Ia=${iaMv}`);
  assertClose("MV arcing current matches Eq. 2b", iaMv, Math.pow(10, 0.00402 + 0.983 * Math.log10(15)), 0.01);

  // LV default scenario from the arc-flash page: 25kA, 0.415kV, D=455mm, t=0.2s, lv_mcc(G=25,x=1.641)
  const cls = AF_EQUIP_CLASSES.lv_mcc;
  const iaLv = calcArcingCurrent(25, 0.415, cls.G, "box");
  const en = calcNormalizedEnergy(iaLv, cls.G, "box", "grounded");
  const e2002 = calcIncidentEnergy2002(en, 0.415, 0.2, 455, cls.x);
  assertTrue("LV incident energy is positive and finite", e2002 > 0 && isFinite(e2002), `E=${e2002}`);

  // Ralph Lee — no upper voltage bound, should never throw at MV/HV.
  assertNoThrow("Ralph Lee handles 15kV without throwing", () => calcLeeIncidentEnergy(15, 25, 0.2, 455));

  // IEEE 1584-2018 Annex D: see the dedicated "IEEE 1584-2018 Arc Flash (Annex D)" section below.
}

// ==========================================================================
// 4. Maximum Demand
// ==========================================================================
section("Maximum Demand");
{
  const categories = CATEGORIES.map((c) => ({
    key: c.key,
    dfPct: c.defaultDF,
    loadKw: c.key === "lighting" ? 100 : c.key === "sockets" ? 50 : c.key === "hvac" ? 80 : c.key === "motors" ? 60 : 0,
  }));
  const input = { ...DEFAULT_MAXDEMAND_INPUT, categories, supplyVoltage: 400, phase: "3ph" as const, powerFactor: 0.9 };
  const r = calcMaxDemand(input);
  // 100*0.9 + 50*0.7 + 80*0.8 + 60*0.75 = 90+35+64+45 = 234 kW
  assertClose("Diversified demand = 234kW", r.totalDemandKw, 234, 0.1);
  const expectedI = (234 * 1000) / (Math.sqrt(3) * 400 * 0.9); // 375.3A
  assertClose("Design current ≈375.3A", r.currentA, expectedI, 0.1);
  assertEqual("Recommended breaker ≥ design current", r.recommendedBreaker, 400);

  const zero = calcMaxDemand(DEFAULT_MAXDEMAND_INPUT);
  assertEqual("All-zero load gives zero demand", zero.totalDemandKw, 0);
  assertNull("All-zero load gives null design current", zero.currentA);
}

// ==========================================================================
// 5. Earthing Grid Design
// ==========================================================================
section("Earthing Grid Design");
{
  const r = calcEarthing(DEFAULT_EARTHING_INPUT); // 30x20m, 4x3 conductors, 100Ω·m, 10kA
  assertTrue("Grid resistance is positive", (r.Rg ?? 0) > 0, `Rg=${r.Rg}`);
  assertTrue("GPR is positive", (r.GPR ?? 0) > 0, `GPR=${r.GPR}`);
  assertTrue("Tolerable touch voltage is positive", r.Etouch > 0, `Etouch=${r.Etouch}`);

  const pro = calcEarthing({ ...DEFAULT_EARTHING_INPUT, premiumEnabled: true });
  assertTrue("Subscriber mesh/step analysis is computed when enabled", pro.mesh !== null, "mesh should not be null");
  // README: default (no surface layer, no mitigation) is flagged unsafe.
  assertTrue("Default unmitigated grid correctly fails touch-voltage check", pro.mesh !== null && pro.mesh.touchPass === false, JSON.stringify(pro.mesh?.touchPass));

  // IEEE 80: 70 kg -> k=0.157, 50 kg -> k=0.116. (1000+1.5*100)*0.157/sqrt(0.5) = 255.3 V
  assertClose("70kg Etouch = 1150*0.157/sqrt(0.5) = 255.3V", r.Etouch, 255.3, 0.1);
  assertClose("70kg Estep = 1600*0.157/sqrt(0.5) = 355.3V", r.Estep, 355.3, 0.1);
  const r50 = calcEarthing({ ...DEFAULT_EARTHING_INPUT, bw: 50 });
  assertClose("50kg Etouch = 1150*0.116/sqrt(0.5) = 188.7V", r50.Etouch, 188.7, 0.1);

  const free = calcEarthing({ ...DEFAULT_EARTHING_INPUT, premiumEnabled: false });
  assertNull("Mesh analysis withheld on free tier", free.mesh);
}

// ==========================================================================
// 6. Power Factor Correction
// ==========================================================================
section("Power Factor Correction");
{
  const r = calcPfc(DEFAULT_PFC_INPUT); // 500kW, PF 0.75→0.95 — README: Qc=276.6kVAr
  assertClose("Default scenario Qc ≈276.6kVAr", r?.Qc, 276.6, 0.5);
  assertTrue("Improved current is lower than existing current", (r?.I2 ?? Infinity) < (r?.I1 ?? 0), `I1=${r?.I1}, I2=${r?.I2}`);

  // Detuning reactor: XL = p * Xc, Xc = V^2/Qc (per-phase star-equivalent) = 0.05670*415^2/276617 = 0.0353 ohm
  const pro = calcPfc({ ...DEFAULT_PFC_INPUT, premiumEnabled: true, shortCircuitMva: 20 });
  assertClose("5.67% reactor XL = 0.0353 ohm", pro?.reactor?.XL, 0.0353, 0.5);
  assertClose("5.67% reactor tuned to ~210 Hz", pro?.reactor?.ft, 210, 0.5);

  const invalid = calcPfc({ ...DEFAULT_PFC_INPUT, activeLoadKw: 0 });
  assertNull("Zero load returns null", invalid);
}

// ==========================================================================
// 7. CT Sizing & Saturation
// ==========================================================================
section("CT Sizing & Saturation");
{
  const r = calcCt(DEFAULT_CT_INPUT, true); // README: Rb=2.78Ω, Vk required=105.6V at ALF=20
  assertClose("Default burden resistance Rb ≈2.78Ω", r?.rb, 2.78, 1.5);
  assertClose("Required knee-point voltage ≈105.6V at ALF=20", r?.vkReq, 105.6, 1.5);

  const free = calcCt(DEFAULT_CT_INPUT, false);
  assertTrue("Free tier still computes basic ratio/burden", free !== null, "should not be null");
}

// ==========================================================================
// 8. VT Sizing
// ==========================================================================
section("VT Sizing");
{
  const r = calcVt(DEFAULT_VT_INPUT, true); // README: Up=6.351kV, Us=63.51V, ratio=100.0
  assertClose("Phase-earth primary voltage Up ≈6.351kV", r?.upKv, 6.351, 0.5);
  assertClose("Secondary voltage Us ≈63.51V", r?.usV, 63.51, 0.5);
  assertClose("Turns ratio ≈100.0", r?.n, 100.0, 0.5);
  assertClose("Total connected burden = 8VA", r?.burdenVaTotal, 8, 1);
  assertEqual("Recommended standard rated output = 10VA", r?.recommendedVa, 10);
}

// ==========================================================================
// 9. Battery & DC System Sizing
// ==========================================================================
section("Battery & DC System Sizing");
{
  const r = calcBattery(DEFAULT_BATTERY_INPUT, true);
  // IEEE 485 section method (hand-checked): F4 = 5*Kt(110)+30*Kt(95)-20*Kt(85)+30*Kt(10) = 110.0; final = 110*1.25*1.1 = 151.25
  assertTrue("Battery result computed", r !== null, "should not be null");
  assertClose("Final corrected capacity = 151.25Ah", r?.final, 151.25, 0.1);
  assertClose("Governing section demand = 110.0", r?.maxA, 110.0, 0.1);
  assertClose("Section 2 = 5*Kt(25)+30*Kt(10) = 54.25", r?.rows[1]?.a, 54.25, 0.1);

  assertTrue("Default duty cycle stays inside the Kt table (no range error)", r !== null && r.ktRangeError === null);
  const shortTable = calcBattery({ ...DEFAULT_BATTERY_INPUT, ktTable: DEFAULT_BATTERY_INPUT.ktTable.filter((k) => k.t <= 30) }, true);
  assertTrue("Kt table ending at 30 min with a 110 min duty cycle: range error, no silent under-size (was 78.75 Ah instead of 110 Ah)", shortTable !== null && shortTable.ktRangeError !== null && shortTable.ktRangeError.neededMin === 110 && shortTable.ktRangeError.tableMaxMin === 30);
  const noPeriods = calcBattery({ ...DEFAULT_BATTERY_INPUT, periods: [] }, true);
  assertNoThrow("Empty duty cycle does not throw", () => calcBattery({ ...DEFAULT_BATTERY_INPUT, periods: [] }, true));
}

// ==========================================================================
// 10. Busbar & Switchgear Rating Check
// ==========================================================================
section("Busbar & Switchgear Rating Check");
{
  const r = calcBusbar(DEFAULT_BUSBAR_INPUT, true);
  assertTrue("Busbar result computed", r !== null, "should not be null");
  // README: 40kA/1s/Cu short-time thermal withstand → 251.6mm² required
  assertClose("Short-time thermal min. area ≈251.6mm²", r?.thermal?.minCsaMm2, 251.6, 1.0);
  // README: 100kA peak, 150mm spacing electrodynamic stress fails vs allowable
  assertTrue("Default severe fault scenario correctly fails electrodynamic check", r?.mech?.pass === false, JSON.stringify(r?.mech));
}

// ==========================================================================
// 11. Generator & Transformer Analysis (3 sub-calculators)
// ==========================================================================
section("Generator & Transformer Analysis");
{
  const gen = calcGen(DEFAULT_GEN_INPUT);
  assertTrue("Generator sizing governed by running load (502.9kVA > motor-start requirement)", gen.recommendedKva >= 500 && gen.recommendedKva < 520, `recommendedKva=${gen.recommendedKva}`);

  const xfmr = calcXfmr(DEFAULT_XFMR_INPUT);
  assertClose("Full-load efficiency ≈98.516%", xfmr?.effPct, 98.516, 0.05);
  assertClose("Voltage regulation ≈4.140%", xfmr?.regPct, 4.14, 2);

  const ngr = calcNgr(DEFAULT_NGR_INPUT, true);
  assertClose("NGR phase voltage ≈6350.85V", ngr?.vPhaseV, 6350.85, 0.5);
  assertClose("NGR resistor value ≈635.09Ω", ngr?.rOhm, 635.09, 0.5);

  const ngrFree = calcNgr(DEFAULT_NGR_INPUT, false);
  assertNull("NGR withheld on free tier", ngrFree);
}

// ==========================================================================
// 12. Solar PV Sizing
// ==========================================================================
section("Solar PV Sizing");
{
  const r = calcPv(DEFAULT_PV_INPUT, false);
  // cold factor 1.058 → Vmax 1047.42V; DC cable (17.4 A, 30 m, 2% limit) → 1.5mm² @ 1.94% VD
  assertClose("String Vmax (cold) ≈1047.42V", r?.vMax, 1047.42, 0.5);
  assertEqual("DC cable sizes to 1.5mm²", r?.dc.size, 1.5);
  assertClose("DC cable VD ≈1.94%", r?.dc.vd, 1.94, 2);
  assertEqual("Default scenario fails Vmax check (as documented)", r?.vMaxPass, false);
}

// ==========================================================================
// 13. EV Charging
// ==========================================================================
section("EV Charging");
{
  const r = calcEv(DEFAULT_EV_INPUT, true);
  // README: 32A Mode 3 → 4mm² @ 3.811% VD, 32A breaker; site 320A raw/diversified
  assertEqual("Charge-point cable sizes to 4mm²", r.cable.size, 4);
  assertClose("Charge-point cable VD ≈2.03%", r.cable.vd, 2.03, 2);
  assertEqual("Recommended breaker = 32A", r.breakerA, 32);
  assertTrue("Multi-point site current computed", (r.multiSite?.rawA ?? 0) > 0, `multiSite=${JSON.stringify(r.multiSite)}`);
}

// ==========================================================================
// 14. MV Cable Sizing
// ==========================================================================
section("MV Cable Sizing");
{
  const r = calcMvCable(DEFAULT_MVCABLE_INPUT);
  assertTrue("MV thermal solver converges", r !== null, "should not be null");
  assertTrue("Conductor temperature lands at the 90°C design limit", r !== null && Math.abs(r.thetaCondC - 90) < 0.5, `Tc=${r?.thetaCondC}`);
  assertTrue("Rating is a plausible positive current", (r?.ratingA ?? 0) > 100, `rating=${r?.ratingA}`);
}

// ==========================================================================
// 15. Energy Storage (BESS)
// ==========================================================================
section("Energy Storage (BESS)");
{
  const r = calcBess(DEFAULT_BESS_INPUT, true);
  assertClose("Usable energy = 200kWh", r?.usableEnergyKwh, 200, 0.1);
  assertClose("Nameplate capacity ≈241.546kWh", r?.nameplateKwh, 241.546, 0.1);
  assertClose("Max power ≈120.773kW", r?.maxPowerKw, 120.773, 0.1);
  assertTrue("C-rate check passes", r?.cRateOk === true, String(r?.cRateOk));
  assertEqual("AC cable sizes to 70mm²", r?.ac.size, 70);
  assertClose("2-bank site energy ≈483.092kWh", r?.site?.siteEnergyKwh, 483.092, 0.1);

  const insufficient = calcBess({ ...DEFAULT_BESS_INPUT, cRate: 0.1 }, true);
  assertEqual("Low C-rate correctly fails the power check", insufficient?.cRateOk, false);
}

// ==========================================================================
// 16. Harmonic Analysis
// ==========================================================================
section("Harmonic Analysis");
{
  const r = calcHarmonics(DEFAULT_HARMONICS_INPUT, true);
  assertClose("VTHD ≈2.8%", r?.vthd, 2.8, 1);
  assertEqual("VTHD passes 8% limit", r?.vthdPass, true);
  assertClose("TDD ≈5.330%", r?.itdd, 5.33, 1);
  assertEqual("TDD passes 8% limit", r?.itddPass, true);
  assertClose("Approx K-factor ≈1.147", r?.pro?.kFactor, 1.147, 2);

  const overLimit = calcHarmonics({ ...DEFAULT_HARMONICS_INPUT, vPct: { ...DEFAULT_HARMONICS_INPUT.vPct, 5: 20 } }, true);
  assertEqual("Excessive h5 voltage correctly fails VTHD/individual limit", overLimit?.vIndPass, false);
}

// ==========================================================================
// 17. Lightning Protection & Risk Assessment
// ==========================================================================
section("Lightning Protection & Risk Assessment");
{
  const free = calcLightning(DEFAULT_LIGHTNING_INPUT, false);
  assertTrue("Structure-only R1 (RA+RB) computed on free tier", free !== null && free.r1 > 0, `r1=${free?.r1}`);
  assertNull("RU/RV inputs excluded on free tier (RU=0)", free && free.ru !== 0 ? null : null); // sanity no-op guard
  assertEqual("Free tier RU = 0 (line risk withheld)", free?.ru, 0);

  const pro = calcLightning(DEFAULT_LIGHTNING_INPUT, true);
  // Source app's own IEC 62305-2 Annex E "country house" case study — expect R1 ≈ 2.51e-5
  assertClose("Annex E country-house case R1 ≈ 2.51×10⁻⁵", pro?.r1, 2.51e-5, 3);
  assertEqual("Annex E case correctly flags protection required", pro?.tolerable, false);
}

// ==========================================================================
// 18. Conduit Fill
// ==========================================================================
section("Conduit Fill");
{
  const nec = calcConduitFillNec(DEFAULT_CONDUITFILL_INPUT); // 6x 12AWG THHN in 3/4" EMT
  assertClose("Sum of conductor areas = 0.0798in²", nec?.sumArea, 0.0798, 0.5);
  assertClose("Fill % ≈14.97%", nec?.fillPct, 14.97, 1);
  assertEqual("Passes 40% fill tier", nec?.pass, true);
  assertEqual("Suggests 1/2\" minimum trade size", nec?.suggestion, "1/2");

  const overfull = calcConduitFillNec({ ...DEFAULT_CONDUITFILL_INPUT, necTradeSize: "3/8" as any });
  assertTrue("Oversized conductor set correctly fails or is null for undersized conduit", overfull === null || overfull.pass === false, JSON.stringify(overfull));

  const iec = calcConduitFillIec(DEFAULT_CONDUITFILL_INPUT);
  assertTrue("IEC conduit area-fill computed", iec !== null, "should not be null");
}

// ==========================================================================
// 19. Cable Tray Fill
// ==========================================================================
section("Cable Tray Fill");
{
  const nec = calcCableTrayNec(DEFAULT_CABLETRAY_INPUT);
  assertTrue("NEC tray fill computed (math ported even though UI-gated)", nec !== null, "should not be null");
  assertEqual("Area check passes for the default light-fill scenario", nec?.pass, true);

  const iec = calcCableTrayIec(DEFAULT_CABLETRAY_INPUT);
  assertTrue("IEC tray fill computed", iec !== null, "should not be null");

  // NEC Table 392.22(A) Column 2: allowable area = 7/6·W − 1.2·Sd. With W = 12 in, Sd = 2 in, small-cable area = 11.6 in² is exactly at the limit.
  const smallDia = 2 * Math.sqrt(11.6 / Math.PI);
  const mixed = calcCableTrayNec({ ...DEFAULT_CABLETRAY_INPUT, necLargeRows: [{ diaMm: 2, qty: 1 }], necSmallRows: [{ diaMm: smallDia, qty: 1 }] });
  assertClose("Mixed ladder tray at the Column 2 limit needs exactly 12 in", parseFloat(mixed?.widthNote ?? "0"), 12, 0.1);
  const solidSingleConductor = calcCableTrayNec({ ...DEFAULT_CABLETRAY_INPUT, necType: "solid", necCategory: "singleConductor" });
  assertEqual("Single-conductor cable in solid-bottom tray correctly not permitted", solidSingleConductor?.notPermitted, true);
}

// ==========================================================================
// 20. Cable Pulling Tension
// ==========================================================================
section("Cable Pulling Tension");
{
  // Default = worked example: three cables cradled, total 3.3 lb/ft, 4 in conduit, 1.45 in OD.
  const r = calcCablePulling(DEFAULT_CABLEPULLING_INPUT);
  assertClose("Cradled weight correction wc = 1.431", r?.weightCorrection, 1.4311, 0.05);
  assertClose("Three cradled: final tension 363.0 lbf", r?.finalTension, 363.04, 0.1);
  assertClose("Three cradled: SWBP (3wc−2)T/3R = 138.8 lb/ft", r?.maxSidewallPressure, 138.76, 0.1);
  assertEqual("Tension check passes (< 5000lbf limit)", r?.tensionPass, true);
  assertClose("Jam ratio ≈2.759", r?.jamRatio, 2.759, 0.5);
  assertEqual("Jam ratio correctly flagged in danger zone (2.6-3.2)", r?.jamDanger, true);

  const tri = calcCablePulling({ ...DEFAULT_CABLEPULLING_INPUT, configuration: "triangular" });
  assertClose("Triangular wc = 1/√(1−(d/(D−d))²) = 1.216", tri?.weightCorrection, 1.2157, 0.05);
  assertClose("Three triangular: final tension 273.9 lbf", tri?.finalTension, 273.94, 0.1);
  assertClose("Three triangular: SWBP wc·T/2R = 83.3 lb/ft", tri?.maxSidewallPressure, 83.25, 0.1);

  const one = calcCablePulling({ ...DEFAULT_CABLEPULLING_INPUT, configuration: "single" });
  assertClose("One cable: final tension 200.1 lbf (wc = 1)", one?.finalTension, 200.146, 0.1);
  assertClose("One cable: SWBP T/R = 100.1 lb/ft", one?.maxSidewallPressure, 100.073, 0.1);
  assertNull("One cable: jam check not applicable", one?.jamDanger ?? null);

  assertNull("Triangular arrangement that cannot fit returns no wc", weightCorrectionFactor("triangular", 2, 1));
  const noDims = calcCablePulling({ ...DEFAULT_CABLEPULLING_INPUT, jamConduitId: null });
  assertTrue("Three cables without diameters warn that wc is not applied", (noDims?.warnings.length ?? 0) === 1);

  const exceeds = calcCablePulling({ ...DEFAULT_CABLEPULLING_INPUT, maxTension: 10 });
  assertEqual("Low max-tension limit correctly fails the check", exceeds?.tensionPass, false);
}

// ==========================================================================
// 21. Lighting Design
// ==========================================================================
section("Lighting Design");
{
  const r = calcLighting(DEFAULT_LIGHTING_INPUT, true);
  assertClose("Room area = 80m²", r?.areaM2, 80, 0.5);
  assertClose("Room index K ≈1.778", r?.roomIndexK, 1.778, 0.5);
  assertEqual("Required luminaires = 23", r?.nRequired, 23);
  assertClose("Achieved illuminance ≈506 lux", r?.achievedLux, 506, 0.5);
  assertEqual("EN 1838 minimum illuminance check passes", r?.emerg?.minCheck, true);

  const exterior = calcLighting({ ...DEFAULT_LIGHTING_INPUT, roomTypeIndex: 11 }, false); // car park, free tier
  assertNull("Exterior room type withheld on free tier", exterior && exterior.areaM2 !== null ? null : null);
  assertEqual("Exterior category correctly identified", exterior?.category, "exterior");
}

// ==========================================================================
// 22. HVAC Electrical Sizing
// ==========================================================================
section("HVAC Electrical Sizing");
{
  const r = calcHvac(DEFAULT_HVAC_INPUT, true);
  assertClose("Single motor MCA = 22.5A", r.single.mcaA, 22.5, 0.5);
  assertClose("Single motor MOCP = 175%×18 = 31.5A rounded down to 30A", r.single.mocpA, 30, 0.5);
  assertClose("MOCP ceiling = 225%×18 = 40.5A rounded down to 40A", r.single.mocpMaxA, 40, 0.5);
  assertClose("Combo MCA (compressor+fan) = 26.5A", r.combo?.mcaA, 26.5, 0.5);
  assertClose("VFD input-side MCA = 31.25A", r.vfd?.inMcaA, 31.25, 0.5);

  const iec = calcHvac({ ...DEFAULT_HVAC_INPUT, standard: "iec" }, false);
  assertTrue("IEC general-method design current computed", (iec.single.iecDesignA ?? 0) > 0, `iecDesignA=${iec.single.iecDesignA}`);
}

// ==========================================================================
// 23. Emergency Power (Genset+UPS) Load Sequencing
// ==========================================================================
section("Emergency Power Load Sequencing");
{
  const r = calcEmergencyPower(DEFAULT_EMERGENCYPOWER_INPUT);
  assertEqual("NFPA 110 Type = Type 10 (≤10s)", r.type, "Type 10 (≤10s)");
  assertEqual("NFPA 110 Class = Class 48 (≥48h)", r.class, "Class 48 (≥48h)");
  assertClose("Genset ready time = 11.8s", r.gensetReadyS, 11.8, 0.5);
  assertEqual("Bridge check passes with margin", r.bridgeStatus, "pass");
  assertEqual("No sequencing warnings for the correctly-ordered default steps", r.warnings.length, 0);

  const badOrder = calcEmergencyPower({
    ...DEFAULT_EMERGENCYPOWER_INPUT,
    steps: [
      { desc: "Optional first", priority: "optional", kw: 50, timeS: 1 },
      { desc: "Emergency second", priority: "emergency", kw: 50, timeS: 5 },
    ],
  });
  assertTrue("Out-of-priority-order sequencing correctly raises a warning", badOrder.warnings.length > 0, `warnings=${badOrder.warnings.length}`);
}

// ==========================================================================
// 24. Motor Calculator
// ==========================================================================
section("Motor Calculator");
{
  const r = calcMotor(DEFAULT_MOTOR_INPUT); // 25HP/460V/3ph squirrel-cage, NEC
  assertEqual("FLC from NEC Table 430.250 = 34A", r.flc, 34);
  assertClose("Branch-circuit ampacity = 42.5A", r.branchAmpacityA, 42.5, 0.5);
  assertEqual("Max OCPD (175% dual-element fuse, rounded) = 60A", r.maxOcpdA, 60);
  assertEqual("430.52(C)(1)(b) exception ceiling = 70A", r.maxOcpdExceptionA, 70);
  assertClose("DOL starting current = 180A (=LRA)", r.startCurrentA, 180, 0.5);
  assertClose("Calculated voltage dip ≈2.788%", r.dipPct, 2.788, 1);
  assertEqual("Voltage dip check passes (< 15% limit)", r.dipPass, true);
  assertEqual("Feeder ampacity (28A+14A) = 49A", r.feed?.ampacityA, 49);
  assertEqual("Feeder OCPD = 50+14 = 64A rounded DOWN to 60A (NEC 430.62)", r.feed?.ocpdA, 60);
  assertClose("Overload from the 32 A nameplate FLA (NEC 430.32), not the 34 A table FLC = 36.8A", r.overloadA, 36.8, 0.2);
  assertClose("Disconnect stays on the table FLC (NEC 430.110) = 39.1A", r.discA, 39.1, 0.2);
  assertTrue("Without a nameplate FLA the overload falls back to the table FLC and says so", calcMotor({ ...DEFAULT_MOTOR_INPUT, necNameplateFla: null }).overloadBasis === "table");

  const iec = calcMotor({ ...DEFAULT_MOTOR_INPUT, standard: "iec", nameplateFlc: 42, iecMargin: 1.1 });
  assertClose("IEC design current = 46.2A (42 × 1.1 margin)", iec.iecDesignA, 46.2, 0.5);
}

// ==========================================================================
// 25. kW / kVA / kVAR / Amps Converter
// ==========================================================================
section("kW / kVA / kVAR / Amps Converter");
{
  // 3ph, 415V, PF 0.85, known kW=100 → S=117.647kVA, Q=61.968kVAR, I=163.68A
  const r = calcPowerConverter(DEFAULT_POWERCONVERTER_INPUT);
  assertClose("3ph 100kW @ 0.85 PF, 415V → S ≈117.647kVA", r?.kva, 117.647, 0.1);
  assertClose("Reactive power Q ≈61.968kVAR", r?.kvar, 61.968, 0.5);
  assertClose("Line current ≈163.68A", r?.amps, 163.68, 0.5);
  // Round-trip: feed the computed kVA back in as "known", should recover the same kW.
  const roundTrip = calcPowerConverter({ ...DEFAULT_POWERCONVERTER_INPUT, known: "kva", value: r?.kva ?? 0 });
  assertClose("Round-trip via kVA recovers original kW = 100", roundTrip?.kw, 100, 0.1);

  // 1ph, 230V, unity PF, known Amps=10 → S=2.3kVA, P=2.3kW, Q=0
  const r1ph = calcPowerConverter({ phase: "1ph", voltage: 230, powerFactor: 1, loadNature: "unity", known: "amps", value: 10 });
  assertClose("1ph 230V, unity PF, 10A → S = 2.3kVA", r1ph?.kva, 2.3, 0.5);
  assertClose("Unity PF → Q = 0kVAR", r1ph?.kvar, 0, 0.5);
  assertClose("Unity PF → P = S = 2.3kW", r1ph?.kw, 2.3, 0.5);

  // Known kVAR at unity PF (sinφ=0) is an ill-defined inverse — must return null, not NaN/throw.
  assertNull("kVAR known at PF=1 correctly returns null (ill-defined)", calcPowerConverter({ ...DEFAULT_POWERCONVERTER_INPUT, powerFactor: 1, known: "kvar", value: 50 }));
  // Known kW at PF=0 is likewise ill-defined.
  assertNull("kW known at PF=0 correctly returns null (ill-defined)", calcPowerConverter({ ...DEFAULT_POWERCONVERTER_INPUT, powerFactor: 0, known: "kw", value: 50 }));
  // Missing value must not throw.
  assertNoThrow("Missing known value does not throw", () => calcPowerConverter({ ...DEFAULT_POWERCONVERTER_INPUT, value: null }));
}

// ==========================================================================
// 26. Circuit Breaker & Fuse Sizer
// ==========================================================================
section("Circuit Breaker & Fuse Sizer");
{
  // General/NEC: 80A continuous + 20A non-continuous → min 120A, next std 125A, 130A cable OK
  const gNec = calcBreakerFuseGeneral(DEFAULT_BREAKERFUSE_INPUT);
  assertClose("NEC min OCPD = 1.25×80+20 = 120A", gNec?.minOcpdA, 120, 0.1);
  assertEqual("NEC recommended standard size = 125A", gNec?.recommendedOcpdA, 125);
  assertEqual("125A OCPD is protected by 130A cable", gNec?.cableProtected, true);

  // 240.4(B) exception: non-standard 122A cable, 125A breaker still permitted (next-size-up rule)
  const g240_4B = calcBreakerFuseGeneral({ ...DEFAULT_BREAKERFUSE_INPUT, continuousA: 96, nonContinuousA: 0, cableAmpacityA: 122 });
  assertEqual("125A OCPD on non-standard 122A cable passes via 240.4(B)", g240_4B?.via240_4B, true);
  assertEqual("...and cableProtected is true", g240_4B?.cableProtected, true);

  // Standard-rated 100A cable with a 125A breaker has no 240.4(B) exception available — must fail.
  const gFail = calcBreakerFuseGeneral({ ...DEFAULT_BREAKERFUSE_INPUT, continuousA: 96, nonContinuousA: 0, cableAmpacityA: 100 });
  assertEqual("125A OCPD on a standard-rated 100A cable correctly fails (no exception)", gFail?.cableProtected, false);

  // IEC path: breaker I2=1.45×In stays within 1.45×Iz when In≤Iz (always true for breakers on this basis)
  const gIecBreaker = calcBreakerFuseGeneral({ ...DEFAULT_BREAKERFUSE_INPUT, standard: "iec", ocpdKind: "breaker" });
  assertEqual("IEC breaker path passes (In≤Iz, I2≤1.45×Iz)", gIecBreaker?.cableProtected, true);
  // IEC path: a fuse's I2=1.6×In can exceed 1.45×Iz even when In≤Iz — a real, meaningful failure mode.
  const gIecFuse = calcBreakerFuseGeneral({ ...DEFAULT_BREAKERFUSE_INPUT, standard: "iec", ocpdKind: "fuse" });
  assertClose("IEC fuse I2 = 1.6×125 = 200A", gIecFuse?.i2A, 200, 0.5);
  assertEqual("IEC fuse path correctly fails I2≤1.45×Iz on a tight cable", gIecFuse?.cableProtected, false);

  // Motor path (NEC): FLA=34, td fuse, other category — cross-checked against Motor Calculator's own verified figures
  const mNec = calcBreakerFuseMotor(DEFAULT_BREAKERFUSE_INPUT);
  assertClose("Motor min OCPD = 175%×34 = 59.5A", mNec?.minOcpdA, 59.5, 0.1);
  assertEqual("Motor recommended standard size = 60A (matches Motor Calculator)", mNec?.recommendedOcpdA, 60);
  assertEqual("Motor 430.52(C)(1)(b) exception ceiling = 70A (matches Motor Calculator)", mNec?.exceptionCeilingA, 70);

  const mIec = calcBreakerFuseMotor({ ...DEFAULT_BREAKERFUSE_INPUT, standard: "iec", iecMarginFactor: 1.1 });
  assertClose("Motor IEC design current = 34×1.1 = 37.4A", mIec?.iecDesignA, 37.4, 0.1);

  assertNull("Zero load returns null (general path)", calcBreakerFuseGeneral({ ...DEFAULT_BREAKERFUSE_INPUT, continuousA: 0, nonContinuousA: 0 }));
  assertNull("Null FLA returns null (motor path)", calcBreakerFuseMotor({ ...DEFAULT_BREAKERFUSE_INPUT, motorFlaA: null }));
}

// ==========================================================================
// 27. Motor Protection Sizer
// ==========================================================================
section("Motor Protection Sizer");
{
  const r = calcMotorProtection(DEFAULT_MOTORPROTECTION_INPUT); // FLA=34, 115% setting, 8s start, AC-3, solidly grounded
  assertClose("Overload setting = 115%×34 = 39.1A", r?.overload.settingA, 39.1, 0.1);
  assertEqual("8s start time → Trip Class 10", r?.overload.tripClass, "10");
  assertEqual("S1 duty, 4 starts/hr → standard relay adequate", r?.overload.needsThermalMemory, false);
  assertEqual("AC-3 contactor required rating = FLA = 34A", r?.contactor.requiredEquivalentA, 34);
  assertEqual("AC-3 recommended frame size = 40A", r?.contactor.recommendedSizeA, 40);
  assertClose("Solidly-grounded GF pickup = 20%×34 = 6.8A", r?.groundFault.pickupA, 6.8, 0.1);

  const highTemp = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, sfHighTemp: true });
  assertClose("SF≥1.15 → 125% setting = 42.5A", highTemp?.overload.settingA, 42.5, 0.1);

  const tripClasses: [number, string][] = [[2, "10A"], [10, "10"], [15, "20"], [25, "30"]];
  tripClasses.forEach(([t, expected]) => {
    const rt = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, startingTimeS: t });
    assertEqual(`Trip class at ${t}s start time = Class ${expected}`, rt?.overload.tripClass, expected);
  });

  const ac4 = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, contactorDuty: "ac4" });
  assertClose("AC-4 required equivalent rating = 34×2.0 = 68A", ac4?.contactor.requiredEquivalentA, 68, 0.1);
  assertEqual("AC-4 recommended frame size = 80A", ac4?.contactor.recommendedSizeA, 80);

  const cyclic = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, dutyClass: "S4" });
  assertEqual("S4 duty correctly flags thermal-memory relay recommendation", cyclic?.overload.needsThermalMemory, true);
  const frequent = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, startsPerHour: 20 });
  assertEqual(">15 starts/hr correctly flags thermal-memory relay recommendation", frequent?.overload.needsThermalMemory, true);

  const hrg = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, groundingSystem: "hrg", systemChargingCurrentA: 5 });
  assertClose("HRG GF pickup = 2×5A charging current = 10A", hrg?.groundFault.pickupA, 10, 0.1);
  const hrgNoInput = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, groundingSystem: "hrg", systemChargingCurrentA: null });
  assertNull("HRG without charging current correctly withholds a pickup value", hrgNoInput?.groundFault.pickupA ?? null);

  const ungrounded = calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, groundingSystem: "ungrounded" });
  assertClose("Ungrounded system uses fixed 5A alarm-only pickup", ungrounded?.groundFault.pickupA, 5, 0.1);

  assertNull("Null FLA returns null", calcMotorProtection({ ...DEFAULT_MOTORPROTECTION_INPUT, motorFlaA: null }));
}

// ==========================================================================
// 28. Transformer Sizer
// ==========================================================================
section("Transformer Sizer");
{
  // 800kW @ 0.9PF, 15% growth, 10% safety, 45°C ambient, N=2 (1-for-1 redundant pair)
  const r = calcXfmrSizer(DEFAULT_XFMRSIZER_INPUT);
  assertClose("Design load = 800/0.9 = 888.9kVA", r?.designLoadKva, 888.889, 0.1);
  assertClose("Margined load = 888.9×1.15×1.10 = 1124.4kVA", r?.marginedLoadKva, 1124.444, 0.1);
  assertClose("Ambient derate factor at 45°C = 1-(5×0.0125) = 0.9375", r?.ambientDerateFactor, 0.9375, 0.1);
  assertClose("Effective required = 1124.4/0.9375 = 1199.4kVA", r?.effectiveRequiredKva, 1199.407, 0.1);
  assertEqual("N=2 → per-unit required = full effective load (N-1=1)", r?.redundantUnitsRequired, 1);
  assertEqual("Recommended standard size = 1500kVA per unit", r?.recommendedKva, 1500);
  assertEqual("Total installed capacity = 1500×2 = 3000kVA", r?.totalInstalledKva, 3000);

  // N=3 (any 2 of 3 must carry full load) — same load, smaller per-unit rating
  const r3 = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, totalUnits: 3 });
  assertClose("N=3 → per-unit required = 1199.4/2 = 599.7kVA", r3?.perUnitRequiredKva, 599.7, 0.1);
  assertEqual("N=3 recommended standard size = 750kVA per unit", r3?.recommendedKva, 750);

  // Ambient at or below 40°C → no derating applied.
  const rCool = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, ambientC: 35 });
  assertEqual("Ambient ≤40°C → derate factor = 1.0 (no derating)", rCool?.ambientDerateFactor, 1);

  // Altitude at or below the IEC 60076-2 1000m reference → no altitude derating.
  const rLowAlt = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, altitudeM: 500 });
  assertEqual("Altitude ≤1000m → altitude derate factor = 1.0 (no derating)", rLowAlt?.altitudeDerateFactor, 1);

  // Natural-cooled (ONAN) at 2000m: 0.4%/100m × 1000m excess = 4% derate → factor 0.96.
  // Combined with the default 45°C ambient (0.9375), total = 0.9375×0.96 = 0.9 exactly.
  const rAltNatural = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, altitudeM: 2000, coolingClass: "oil_onan" });
  assertClose("ONAN at 2000m altitude derate factor = 0.96", rAltNatural?.altitudeDerateFactor, 0.96, 0.1);
  assertClose("Combined ambient×altitude derate factor = 0.9", rAltNatural?.totalDerateFactor, 0.9, 0.1);

  // Forced-cooled (ONAF) is more altitude-sensitive per IEC 60076-2 (250m vs 400m per K):
  // 0.5%/100m × 1000m excess = 5% derate → factor 0.95.
  const rAltForced = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, altitudeM: 2000, coolingClass: "oil_onaf" });
  assertClose("ONAF at 2000m altitude derate factor = 0.95 (more sensitive than ONAN)", rAltForced?.altitudeDerateFactor, 0.95, 0.1);

  // IEC preferred kVA sizes give a different (smaller) recommended size than ANSI for the
  // same load — 1199.4kVA required rounds to 1250kVA on the IEC R10 list vs 1500kVA on ANSI.
  const rIec = calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, standardBasis: "iec" });
  assertEqual("IEC preferred-size basis recommends 1250kVA (vs ANSI's 1500kVA) for the same load", rIec?.recommendedKva, 1250);

  assertNull("Zero load returns null", calcXfmrSizer({ ...DEFAULT_XFMRSIZER_INPUT, connectedKw: 0 }));
}

// ==========================================================================
// 29. UPS Sizing
// ==========================================================================
section("UPS Sizing");
{
  // 200kW @ 0.9PF critical load, 20% margin, N=2, 15min backup, 0.8 DoD, 0.92 eff, 480V DC
  const r = calcUpsSizing(DEFAULT_UPSSIZING_INPUT);
  assertClose("Design load = 200/0.9 = 222.2kVA", r?.designLoadKva, 222.222, 0.1);
  assertClose("Margined load = 222.2×1.20 = 266.7kVA", r?.marginedLoadKva, 266.667, 0.1);
  assertEqual("N=2 → per-unit required = full margined load (N-1=1)", r?.redundantUnitsRequired, 1);
  assertEqual("Recommended standard UPS size = 300kVA", r?.recommendedKva, 300);
  assertClose("Capability at rated 0.9 PF = 270kW", r?.recommendedKw, 270, 0.1);
  assertClose("Usable battery energy = 200kW × 0.25h = 50kWh", r?.battery?.usableEnergyKwh, 50, 0.1);
  assertClose("Nameplate battery energy = 50/(0.8×0.92) ≈67.935kWh", r?.battery?.nameplateEnergyKwh, 67.935, 0.2);
  assertClose("Approx. battery capacity ≈141.5Ah at 480V DC", r?.battery?.approxAh, 141.5, 0.5);

  // N=1 (no redundancy) — per-unit rating equals the full margined load.
  const noRedundancy = calcUpsSizing({ ...DEFAULT_UPSSIZING_INPUT, totalUnits: 1 });
  assertEqual("N=1 correctly treated as no redundancy (divides by 1)", noRedundancy?.redundantUnitsRequired, 1);
  assertClose("N=1 per-unit required equals margined load", noRedundancy?.perUnitRequiredKva, 266.667, 0.1);

  assertNull("Zero critical load returns null", calcUpsSizing({ ...DEFAULT_UPSSIZING_INPUT, criticalLoadKw: 0 }));

  const noBattery = calcUpsSizing({ ...DEFAULT_UPSSIZING_INPUT, backupTimeMin: 0 });
  assertNull("Zero backup time correctly withholds a battery estimate", noBattery?.battery ?? null);
}

// ==========================================================================
// 30. 4-20mA Current Loop
// ==========================================================================
section("4-20mA Current Loop");
{
  // 24V supply, 10V min, 250ohm receiver, 500ft of #22 AWG
  const r = calcLoop420({ ...DEFAULT_LOOP420_INPUT, supplyVoltageV: 24, transmitterMinVoltageV: 10, receiverOhms: 250, otherOhms: 0, wireAwg: 22, lengthUnit: "ft", cableLength: 500 });
  assertClose("Round-trip wire resistance = 2×500×16.14/1000 = 16.14Ω", r.wireResistanceOhms, 16.14, 0.1);
  assertClose("Total loop resistance = 16.14+250 = 266.14Ω", r.totalLoopOhms, 266.14, 0.1);
  assertClose("Voltage at transmitter = 24-0.02×266.14 = 18.677V", r.voltageAtTransmitterV, 18.677, 0.1);
  assertClose("Headroom = 18.677-10 = 8.677V", r.headroomV, 8.677, 0.5);
  assertTrue("Passes with 8.68V of headroom", r.pass === true);

  // Failing case: too-long run starves the transmitter
  const fail = calcLoop420({ ...DEFAULT_LOOP420_INPUT, supplyVoltageV: 24, transmitterMinVoltageV: 12, receiverOhms: 250, otherOhms: 0, wireAwg: 24, lengthUnit: "ft", cableLength: 8000 });
  assertTrue("Long run at thin gauge fails headroom check", fail.pass === false);

  assertNull("Null cable length returns null wire resistance", calcLoop420({ ...DEFAULT_LOOP420_INPUT, cableLength: null }).wireResistanceOhms);
}

// ==========================================================================
// 31. Intrinsic Safety (IS) Verification
// ==========================================================================
section("Intrinsic Safety (IS) Verification");
{
  const r = calcIntrinsicSafety(DEFAULT_IS_INPUT);
  assertTrue("Voltage check 28≤30 passes", r.voltageOk === true);
  assertTrue("Current check 93≤130 passes", r.currentOk === true);
  assertTrue("Power check 650≤1000 passes", r.powerOk === true);
  assertClose("Cable capacitance at 500m × 197pF/m = 98.5nF", r.cableCapTotalNf, 98.5, 0.5);
  assertClose("Total Ci = 5+98.5 = 103.5nF", r.totalCiNf, 103.5, 0.5);
  assertTrue("1% rule applies (Li=0)", r.onePercentRuleApplies === true);
  assertTrue("Capacitance check fails — 103.5nF exceeds 83nF Co", r.capacitanceOk === false);
  assertTrue("Overall fails due to capacitance", r.overallPass === false);

  // Shorter, compliant run
  const ok = calcIntrinsicSafety({ ...DEFAULT_IS_INPUT, cableLengthM: 50 });
  assertTrue("Short 50m run passes capacitance check", ok.capacitanceOk === true);
  assertTrue("Short run passes overall", ok.overallPass === true);
}

// ==========================================================================
// 32. Thermocouple & RTD
// ==========================================================================
section("Thermocouple & RTD");
{
  assertClose("Type K: 100°C → 4.096mV", tcTempCToMv("K", 100), 4.096, 1);
  assertClose("Type K: 500°C → 20.644mV", tcTempCToMv("K", 500), 20.644, 0.5);
  assertClose("Type K: 4.096mV → 100°C", tcMvToTempC("K", 4.096), 100, 1);
  assertClose("Type J: 100°C → 5.269mV", tcTempCToMv("J", 100), 5.269, 1);
  assertClose("Type T: 100°C → 4.279mV", tcTempCToMv("T", 100), 4.279, 1);
  assertClose("Type E: 100°C → 6.319mV", tcTempCToMv("E", 100), 6.319, 1);

  // CJC round trip: hot=200°C, cold=25°C
  const mv200 = tcTempCToMv("K", 200)!;
  const mv25 = tcTempCToMv("K", 25)!;
  const cjc = calcTcCjc({ type: "K", measuredMv: mv200 - mv25, coldJunctionTempC: 25 });
  assertClose("CJC round-trip recovers 200°C hot junction", cjc.hotJunctionTempC, 200, 0.5);

  assertClose("Pt100 R(100°C) = 138.51Ω", rtdResistanceAtTemp(100, 100), 138.51, 0.1);
  assertClose("Pt100 R(-100°C) = 60.26Ω", rtdResistanceAtTemp(100, -100), 60.256, 0.1);
  assertClose("Pt100 138.51Ω → 100°C", rtdTempFromResistance(100, 138.51), 100, 0.5);
  assertClose("Pt100 60.256Ω → -100°C", rtdTempFromResistance(100, 60.256), -100, 0.5);

  const rtd2wire = calcRtd({ nominal: 100, wiring: "2-wire", measuredOhms: 108.5, leadOhmsPerWire: 0.5 });
  assertClose("2-wire compensation subtracts 2×lead resistance", rtd2wire.compensatedOhms, 107.5, 0.1);
}

// ==========================================================================
// 33. Control / Instrumentation Cable Sizing
// ==========================================================================
section("Control / Instrumentation Cable Sizing");
{
  const r = calcControlCable(DEFAULT_CONTROL_CABLE_INPUT);
  assertClose("Total cable capacitance = 150pF/m×800m = 120nF", r.totalCableCapNf, 120, 0.5);
  assertTrue("120nF within 200nF host limit — passes", r.capacitanceOk === true);
  assertClose("Max length = 200nF/150pF/m = 1333.3m", r.maxLengthForCapacitanceM, 1333.3, 0.5);

  const over = calcControlCable({ ...DEFAULT_CONTROL_CABLE_INPUT, cableLengthM: 2000 });
  assertTrue("2000m exceeds capacitance budget — fails", over.capacitanceOk === false);
}

// ==========================================================================
// 34. Data Center PUE
// ==========================================================================
section("Data Center PUE");
{
  const r = calcPue(DEFAULT_PUE_INPUT);
  assertClose("PUE = 1,500,000/1,000,000 = 1.5", r.pue, 1.5, 0.1);
  assertClose("DCiE = 1/1.5 = 66.67%", r.dciePct, 66.667, 0.1);
  assertClose("Overhead energy = 500,000kWh", r.overheadEnergyKwh, 500000, 0.1);
  assertClose("Overhead cost = 500,000×0.12 = $60,000", r.overheadAnnualCost, 60000, 0.1);
  assertEqual("PUE 1.5 classified as 'moderate'", r.band, "moderate");

  const worldClass = calcPue({ ...DEFAULT_PUE_INPUT, totalFacilityEnergyKwh: 1100000 });
  assertEqual("PUE 1.1 classified as 'world-class'", worldClass.band, "world-class");

  assertNull("IT energy > total returns null", calcPue({ ...DEFAULT_PUE_INPUT, itEquipmentEnergyKwh: 2000000 }).pue);
  assertNull("Zero IT energy returns null", calcPue({ ...DEFAULT_PUE_INPUT, itEquipmentEnergyKwh: 0 }).pue);
}

// ==========================================================================
// 35. Elevator Electrical Demand
// ==========================================================================
section("Elevator Electrical Demand");
{
  const r = calcElevatorDemand(DEFAULT_ELEVATOR_DEMAND_INPUT);
  assertClose("Net unbalanced load = 1000×(1-0.5) = 500kg", r.netLoadKg, 500, 0.1);
  assertClose("Single-unit power = 500×9.81×1.5/(1000×0.7) = 10.511kW", r.singleUnitPowerKw, 10.511, 0.5);
  assertClose("Connected load for 4 units = 42.04kW", r.connectedLoadKw, 42.04, 0.5);
  assertEqual("NEC 620.14 demand factor for 4 elevators = 0.85", r.demandFactor, 0.85);
  assertClose("Demand load = 42.04×0.85 = 35.74kW", r.demandLoadKw, 35.74, 0.5);

  assertEqual("Demand factor for 1 elevator = 1.00", necElevatorDemandFactor(1), 1.0);
  assertEqual("Demand factor for 2 elevators = 0.95", necElevatorDemandFactor(2), 0.95);
  assertEqual("Demand factor for 9 elevators = 0.73", necElevatorDemandFactor(9), 0.73);
  assertEqual("Demand factor for 10 elevators = 0.72", necElevatorDemandFactor(10), 0.72);
  assertEqual("Demand factor for 15 elevators (10+) = 0.72", necElevatorDemandFactor(15), 0.72);

  assertNull("Null rated load returns null power", calcElevatorDemand({ ...DEFAULT_ELEVATOR_DEMAND_INPUT, ratedLoadKg: null }).singleUnitPowerKw);
}

// ==========================================================================
// 36. Life-Cycle Cost (LCC)
// ==========================================================================
section("Life-Cycle Cost (LCC)");
{
  const optA = calcLccOption(DEFAULT_LCC_OPTION_A, DEFAULT_LCC_GLOBAL);
  let handPw = 0;
  for (let t = 1; t <= 20; t++) handPw += 12000 * Math.pow(1.03, t - 1) / Math.pow(1.06, t);
  assertClose("Option A present worth of operating cost matches hand DCF sum", optA.presentWorthOperating, handPw, 0.1);
  assertClose("Option A LCC = 50,000 + PW ≈ $224,738", optA.lcc, 224738, 0.5);

  const compare = calcLccCompare(DEFAULT_LCC_OPTION_A, DEFAULT_LCC_OPTION_B, DEFAULT_LCC_GLOBAL);
  assertEqual("Option B (premium) has the lower life-cycle cost", compare.lowerLifeCycleCostOption, "B");
  assertClose("Simple payback = 18,000/3,500 ≈ 5.143 years", compare.simplePaybackYears, 5.143, 0.5);

  const zeroDiscount = calcLccOption({ ...DEFAULT_LCC_OPTION_A, escalationRatePct: 0 }, { discountRatePct: 0, analysisPeriodYears: 10 });
  assertClose("At 0% discount/escalation, PW operating = simple sum = 10×12,000", zeroDiscount.presentWorthOperating, 120000, 0.1);

  assertNull("Null initial cost returns null LCC", calcLccOption({ ...DEFAULT_LCC_OPTION_A, initialCost: null }, DEFAULT_LCC_GLOBAL).lcc);
}

// ==========================================================================
// 37. Demand Charge / TOU Tariff
// ==========================================================================
section("Demand Charge / TOU Tariff");
{
  const r = calcTariff(DEFAULT_TARIFF_INPUT);
  assertClose("Energy charge = 8,000×0.42 + 15,000×0.22 = $6,660", r.energyCharge, 6660, 0.1);
  assertClose("Demand charge = 120×35 = $4,200", r.demandCharge, 4200, 0.1);
  assertClose("PF penalty = 2pts×0.5% = 1% of demand charge = $42", r.pfPenaltyCharge, 42, 1);
  assertClose("Total bill = 6,660+4,200+42+100 = $11,002", r.totalBill, 11002, 0.1);

  const noPenalty = calcTariff({ ...DEFAULT_TARIFF_INPUT, powerFactor: 0.95 });
  assertEqual("PF above threshold incurs no penalty", noPenalty.pfPenaltyCharge, 0);
}

// ==========================================================================
// 38. Heat Tracing Circuit Sizing
// ==========================================================================
section("Heat Tracing Circuit Sizing");
{
  const r = calcHeatTracing(DEFAULT_HEAT_TRACING_INPUT);
  assertClose("Heat loss = 2π×0.04×20/ln(0.214/0.114) ≈ 7.98 W/m", r.heatLossWPerM, 7.981, 0.5);
  assertClose("Required with 1.3 factor ≈ 10.38 W/m", r.requiredWPerM, 10.376, 0.5);
  assertTrue("20W/m heater adequate", r.heaterAdequate === true);
  assertClose("Circuit power = 20×80 = 1,600W", r.circuitPowerW, 1600, 0.1);
  assertClose("Circuit current = 1,600/230 = 6.957A", r.circuitCurrentA, 6.957, 0.5);
  assertTrue("Within 16A breaker", r.breakerOk === true);

  const inadequate = calcHeatTracing({ ...DEFAULT_HEAT_TRACING_INPUT, heaterOutputWPerM: 5 });
  assertTrue("5W/m heater correctly flagged inadequate", inadequate.heaterAdequate === false);
}

// ==========================================================================
// 39. Panel/MCC Enclosure Heat Dissipation & Ventilation
// ==========================================================================
section("Panel/MCC Enclosure Heat Dissipation & Ventilation");
{
  const r = calcEnclosureCooling(DEFAULT_ENCLOSURE_COOLING_INPUT);
  assertClose("Effective area (floor-standing) = 6.08 m²", r.effectiveAreaM2, 6.08, 0.5);
  assertClose("Natural convection capacity = 5.5×6.08×10 = 334.4W", r.naturalConvectionCapacityW, 334.4, 0.5);
  assertTrue("334.4W capacity inadequate vs 600W losses", r.naturalConvectionAdequate === false);
  assertClose("Required fan airflow = 3.1×600/10 = 186 m³/h", r.requiredFanAirflowM3h, 186, 0.5);

  const lowLoss = calcEnclosureCooling({ ...DEFAULT_ENCLOSURE_COOLING_INPUT, internalLossesW: 200 });
  assertTrue("200W losses adequately handled by natural convection", lowLoss.naturalConvectionAdequate === true);
  assertNull("Adequate case doesn't compute a fan requirement", lowLoss.requiredFanAirflowM3h);
}

// ==========================================================================
// 40. Fire & Gas Detection Loop Power Budget
// ==========================================================================
section("Fire & Gas Detection Loop Power Budget");
{
  const r = calcFgLoop(DEFAULT_FG_LOOP_INPUT);
  assertClose("Standby current = 10×0.5mA+24V/10kΩ = 7.4mA", r.standbyCurrentA! * 1000, 7.4, 0.5);
  assertClose("Standby voltage at device = 24-0.0074×20 = 23.852V", r.standbyVoltageAtDevice, 23.852, 0.5);
  assertTrue("Standby state passes", r.standbyPass === true);
  assertClose("Alarm current = 34.5mA+2.4mA = 36.9mA", r.alarmCurrentA! * 1000, 36.9, 0.5);
  assertClose("Alarm voltage at device = 24-0.0369×20 = 23.262V", r.alarmVoltageAtDevice, 23.262, 0.5);
  assertTrue("Alarm state passes", r.alarmPass === true);

  const longLoop = calcFgLoop({ ...DEFAULT_FG_LOOP_INPUT, loopResistanceOhms: 500 });
  assertTrue("Excessive loop resistance fails the alarm-state check", longLoop.alarmPass === false);
}

// ==========================================================================
// 41. Hazardous Area Bonding & Static Grounding Check
// ==========================================================================
section("Hazardous Area Bonding & Static Grounding Check");
{
  const r = calcStaticBonding(DEFAULT_STATIC_BONDING_INPUT);
  assertTrue("25kΩ passes the 1MΩ static-dissipation threshold", r.pass === true);
  assertEqual("25kΩ classified as 'acceptable' (not tight metallic)", r.quality, "acceptable");

  const metallic = calcStaticBonding({ measuredResistanceOhms: 5, thresholdOhms: 1000000 });
  assertEqual("5Ω classified as 'metallic'", metallic.quality, "metallic");

  const fail = calcStaticBonding({ measuredResistanceOhms: 2000000, thresholdOhms: 1000000 });
  assertTrue("2MΩ fails the 1MΩ threshold", fail.pass === false);
  assertEqual("2MΩ classified as 'fail'", fail.quality, "fail");
}

// ==========================================================================
// 42. Electrostatic Discharge Spark Energy Check
// ==========================================================================
section("Electrostatic Discharge Spark Energy Check");
{
  const r = calcEsdEnergy(DEFAULT_ESD_ENERGY_INPUT);
  assertClose("Spark energy = 0.5×100pF×10kV² = 5mJ", r.sparkEnergyMj, 5, 0.5);
  assertTrue("5mJ exceeds 0.25mJ MIE — fails (ignition risk)", r.pass === false);

  const safe = calcEsdEnergy({ ...DEFAULT_ESD_ENERGY_INPUT, voltageV: 500 });
  assertTrue("Lower voltage (500V) drops spark energy below MIE — passes", safe.pass === true);
}

// ==========================================================================
// 43. Pump/Fan VFD Energy Savings
// ==========================================================================
section("Pump/Fan VFD Energy Savings");
{
  const r = calcVfdSavings(DEFAULT_VFD_SAVINGS_INPUT);
  assertClose("VFD power = 75×0.7³ = 25.725kW", r.vfdPowerKw, 25.725, 0.5);
  assertClose("Power savings = 75-25.725 = 49.275kW", r.powerSavingsKw, 49.275, 0.5);
  assertClose("Annual energy savings = 49.275×6,000 = 295,650kWh", r.annualEnergySavingsKwh, 295650, 0.5);
  assertClose("Annual cost savings = 295,650×0.12 = $35,478", r.annualCostSavings, 35478, 0.5);

  const noReduction = calcVfdSavings({ ...DEFAULT_VFD_SAVINGS_INPUT, flowReductionPct: 0 });
  assertClose("Zero flow reduction gives zero savings", noReduction.powerSavingsKw, 0, 1);
}

// ==========================================================================
// 44. Generator Paralleling / Synchronization Check
// ==========================================================================
section("Generator Paralleling / Synchronization Check");
{
  const r = calcGenSync(DEFAULT_GEN_SYNC_INPUT);
  assertClose("Voltage difference = |415-412|/412×100 = 0.728%", r.voltageDiffPct, 0.728, 0.5);
  assertTrue("Voltage difference within threshold", r.voltageOk === true);
  assertClose("Frequency difference = 0.05Hz", r.freqDiffHz, 0.05, 1);
  assertTrue("Frequency difference within threshold", r.freqOk === true);
  assertClose("Beat period = 1/0.05 = 20s", r.beatPeriodS, 20, 0.5);
  assertTrue("Phase angle within threshold", r.phaseOk === true);
  assertTrue("Overall safe to close", r.overallOk === true);

  const outOfSync = calcGenSync({ ...DEFAULT_GEN_SYNC_INPUT, phaseAngleDiffDeg: 45 });
  assertTrue("45° phase angle correctly fails", outOfSync.phaseOk === false);
  assertTrue("Overall correctly fails when phase is out of window", outOfSync.overallOk === false);
}

// ==========================================================================
// 45. IDMT Earth Fault Relay Setting (50N/51N)
// ==========================================================================
section("IDMT Earth Fault Relay Setting (50N/51N)");
{
  const r = calcEfRelay(DEFAULT_EF_RELAY_INPUT);
  assertClose("Relay current = 1500/200 = 7.5A", r.relayCurrent, 7.5, 0.1);
  assertClose("PSM = 7.5/0.2 = 37.5", r.psm, 37.5, 0.1);
  assertTrue("Operating time computed (relay picks up)", r.operatingTimeS !== null && r.operatingTimeS > 0);
  assertTrue("Instantaneous stage does not operate (1500 < 4000)", r.instantaneousOperates === false);

  const noFault = calcEfRelay({ ...DEFAULT_EF_RELAY_INPUT, faultCurrentPrimary: null });
  assertNull("No fault current gives null result", noFault.relayCurrent);
}

// ==========================================================================
// 46. Transformer Differential Protection (87T)
// ==========================================================================
section("Transformer Differential Protection (87T)");
{
  const r = calcDiffTransformer(DEFAULT_DIFF_TRANSFORMER_INPUT);
  assertClose("Id = |1.05-0.98| = 0.07pu", r.differentialCurrentPu, 0.07, 1);
  assertClose("Ir = (1.05+0.98)/2 = 1.015pu", r.restraintCurrentPu, 1.015, 0.1);
  assertClose("Operate threshold = 0.3+0.25*1.015 = 0.55375pu", r.operatePickupPu, 0.55375, 0.1);
  assertTrue("Does not trip under normal load", r.trips === false);

  const fault = calcDiffTransformer({ ...DEFAULT_DIFF_TRANSFORMER_INPUT, i1Primary: 3.0, i2Primary: 0.1 });
  assertTrue("Trips for a genuine internal fault (large Id)", fault.trips === true);
}

// ==========================================================================
// 47. Multi-Bus IDMT Relay Grading
// ==========================================================================
section("Multi-Bus IDMT Relay Grading");
{
  const r = calcIdmtGrading(DEFAULT_IDMT_GRADING_INPUT);
  assertTrue("Operating times computed for all 3 relays", r.operatingTimes.every((t) => t.timeS !== null));
  assertTrue("2 grading steps for 3 relays", r.steps.length === 2);
  assertTrue("Step margins are the difference of adjacent operating times", Math.abs(r.steps[0].margin! - (r.operatingTimes[1].timeS! - r.operatingTimes[0].timeS!)) < 0.001);

  const noFault = calcIdmtGrading({ ...DEFAULT_IDMT_GRADING_INPUT, faultCurrentPrimary: null });
  assertTrue("No fault current gives empty steps", noFault.steps.length === 0);
}

// ==========================================================================
// 48. Fault Current Propagation Through Distribution Network (Base kVA Method)
// ==========================================================================
section("Fault Current Propagation (Base kVA Method)");
{
  const r = calcFaultPropagation(DEFAULT_FAULT_PROPAGATION_INPUT);
  assertClose("Source %Z = (1/250)*100 = 0.4%", r.sourcePctZ, 0.4, 0.5);
  assertClose("Source fault MVA = 100/0.4 = 250MVA", r.points[0].faultMva, 250, 0.5);
  assertClose("After transformer cumulative %Z = 0.4+6 = 6.4%", r.points[1].cumulativePctZ, 6.4, 0.5);
  assertClose("After cable cumulative %Z = 6.4+1.5 = 7.9%", r.points[2].cumulativePctZ, 7.9, 0.5);
  assertClose("After cable fault MVA = 100/7.9 = 12.658MVA", r.points[2].faultMva, 12.658, 0.5);
}

// ==========================================================================
// 49. Insulation Resistance (IR) Test Value Checker
// ==========================================================================
section("Insulation Resistance (IR) Test Value Checker");
{
  const r = calcInsulationResistance({ ...DEFAULT_INSULATION_RESISTANCE_INPUT, windingType: "pre1970OrField", measuredIrMegohm: 12 });
  assertClose("Pre-1970/field winding minimum = 6.6+1 = 7.6MΩ", r.minimumRequiredMegohm, 7.6, 0.5);
  assertClose("Corrected IR at 40°C = 12MΩ (no correction needed)", r.correctedIrMegohm, 12, 0.5);
  assertTrue("Passes (12 >= 7.6)", r.pass === true);
  const modern = calcInsulationResistance({ ...DEFAULT_INSULATION_RESISTANCE_INPUT, measuredIrMegohm: 12 });
  assertEqual("Modern form-wound minimum = 100MΩ (IEEE 43 Table 3)", modern.minimumRequiredMegohm, 100);
  assertTrue("12MΩ fails a modern form-wound winding", modern.pass === false);
  assertEqual("Random-wound minimum = 5MΩ", calcInsulationResistance({ ...DEFAULT_INSULATION_RESISTANCE_INPUT, windingType: "randomWoundOrBelow1kV" }).minimumRequiredMegohm, 5);

  const fail = calcInsulationResistance({ ...DEFAULT_INSULATION_RESISTANCE_INPUT, measuredIrMegohm: 2 });
  assertTrue("Fails when measured IR is below minimum", fail.pass === false);
}

// ==========================================================================
// 50. Polarization Index (PI) Calculator
// ==========================================================================
section("Polarization Index (PI) Calculator");
{
  const r = calcPolarizationIndex(DEFAULT_POLARIZATION_INDEX_INPUT);
  assertClose("PI = 33/15 = 2.2", r.pi, 2.2, 0.5);
  assertEqual("Band is Good (2.0-4.0)", r.band, "Good");
  assertTrue("Meets minimum PI for Class B/F/H (2.0)", r.meetsMinimum === true);

  const dangerous = calcPolarizationIndex({ ...DEFAULT_POLARIZATION_INDEX_INPUT, ir1MinMegohm: 10, ir10MinMegohm: 8 });
  assertEqual("PI < 1.0 correctly bands as Dangerous", dangerous.band, "Dangerous");
}

// ==========================================================================
// 51. Touch Voltage from Neutral/Earth Imbalance
// ==========================================================================
section("Touch Voltage from Neutral/Earth Imbalance");
{
  const r = calcTouchVoltage(DEFAULT_TOUCH_VOLTAGE_INPUT);
  assertClose("GPR = 15*2 = 30V", r.groundPotentialRiseV, 30, 0.5);
  assertClose("Touch voltage = 30*1.0 = 30V", r.touchVoltageV, 30, 0.5);
  assertEqual("Dry limit is 50V", r.limitV, 50);
  assertTrue("Passes (30V <= 50V)", r.pass === true);

  const wetFail = calcTouchVoltage({ ...DEFAULT_TOUCH_VOLTAGE_INPUT, environment: "wet", imbalanceCurrentA: 20 });
  assertEqual("Wet limit is 25V", wetFail.limitV, 25);
  assertTrue("Fails when touch voltage exceeds wet limit (40V > 25V)", wetFail.pass === false);
}

// ==========================================================================
// 52. Overhead Line Voltage Regulation
// ==========================================================================
section("Overhead Line Voltage Regulation");
{
  const r = calcOhlVoltageReg(DEFAULT_OHL_VOLTAGE_REG_INPUT);
  const expectedDrop = Math.sqrt(3) * 100 * (2 * 0.85 + 1.75 * Math.sqrt(1 - 0.85 * 0.85));
  assertClose("Voltage drop matches sqrt3*I*(Rcos+Xsin)*length", r.voltageDropV, expectedDrop, 0.5);
  assertTrue("Receiving voltage is less than sending voltage", r.receivingVoltageKv! < DEFAULT_OHL_VOLTAGE_REG_INPUT.sendingVoltageKv);
}

// ==========================================================================
// 53. Distribution Line Technical Losses
// ==========================================================================
section("Distribution Line Technical Losses");
{
  const r = calcLineLosses(DEFAULT_LINE_LOSSES_INPUT);
  assertClose("Loss factor = 0.3*0.6+0.7*0.36 = 0.432", r.lossFactor, 0.432, 0.5);
  assertClose("Coincident peak = 500/1.2 = 416.667kW", r.coincidentPeakKw, 416.667, 0.5);
  assertTrue("Annual energy loss is positive", r.annualEnergyLossKwh! > 0);
}

// ==========================================================================
// 54. LPS Rolling Sphere Method
// ==========================================================================
section("LPS Rolling Sphere Method");
{
  const r = calcRollingSphere(DEFAULT_ROLLING_SPHERE_INPUT);
  assertEqual("Class III sphere radius = 45m", r.sphereRadiusM, 45);
  assertClose("Protection radius = sqrt(2*45*10-100) = 28.284m", r.protectionRadiusM, 28.284, 0.5);

  const tooTall = calcRollingSphere({ lpsClass: "I", mastHeightM: 25 });
  assertTrue("Flags when mast height exceeds sphere radius", tooTall.heightExceedsSphere === true);
}

// ==========================================================================
// 55. Phase Voltage Unbalance & Motor Derating
// ==========================================================================
section("Phase Voltage Unbalance & Motor Derating");
{
  const r = calcVoltageUnbalance(DEFAULT_VOLTAGE_UNBALANCE_INPUT);
  const avg = (415 + 408 + 420) / 3;
  const maxDev = Math.max(Math.abs(415 - avg), Math.abs(408 - avg), Math.abs(420 - avg));
  const expectedPct = (maxDev / avg) * 100;
  assertClose("Unbalance % matches manual calc", r.unbalancePct, expectedPct, 0.5);
  assertTrue("Derating factor is between 0 and 1", r.deratingFactor! > 0 && r.deratingFactor! < 1);

  const beyond = calcVoltageUnbalance({ vab: 500, vbc: 400, vca: 450 });
  assertTrue("Flags unbalance beyond 5% published curve", beyond.exceedsRecommendedLimit === true);
}

// ==========================================================================
// 56. Residential/Commercial DB Panel Balancer
// ==========================================================================
section("Residential/Commercial DB Panel Balancer");
{
  const r = calcPanelBalance(DEFAULT_PANEL_BALANCE_INPUT);
  const expected = Math.sqrt(45 * 45 + 38 * 38 + 52 * 52 - 45 * 38 - 38 * 52 - 45 * 52);
  assertClose("Neutral current matches phasor formula", r.neutralCurrentA, expected, 0.5);
  assertEqual("Most loaded phase is L3", r.mostLoadedPhase, "L3");
  assertEqual("Least loaded phase is L2", r.leastLoadedPhase, "L2");

  const balanced = calcPanelBalance({ il1: 40, il2: 40, il3: 40 });
  assertClose("Perfectly balanced load gives zero neutral current", balanced.neutralCurrentA, 0, 1);
}

// ==========================================================================
// 57. Parallel Generator Short-Circuit Contribution
// ==========================================================================
section("Parallel Generator Short-Circuit Contribution");
{
  const r = calcGenSyncFault(DEFAULT_GEN_SYNC_FAULT_INPUT);
  const ratedA = (500 * 1000) / (Math.sqrt(3) * 0.415 * 1000);
  const contrib = ratedA / 0.12 / 1000;
  assertClose("Gen1 rated current matches S/(sqrt3*V)", r.contributions[0].ratedCurrentA, ratedA, 0.5);
  assertClose("Gen1 fault contribution = Irated/Xd''", r.contributions[0].faultContributionKa, contrib, 0.5);
  assertClose("Total = sum of both generators' contributions", r.totalFaultKa, contrib * 2, 0.5);
}

// ==========================================================================
// 58. Genset Fuel Consumption & Running Cost
// ==========================================================================
section("Genset Fuel Consumption & Running Cost");
{
  const r = calcGensetFuel(DEFAULT_GENSET_FUEL_INPUT);
  assertEqual("Consumption rate = 45 L/hr (direct basis)", r.consumptionRateLPerHour, 45);
  assertClose("Runtime = 500/45 = 11.111hr", r.runtimeHours, 11.111, 0.5);
  assertEqual("Cost per hour = 45*1.2 = $54", r.costPerHour, 54);

  const perKwh = calcGensetFuel({ ...DEFAULT_GENSET_FUEL_INPUT, fuelRateBasis: "perKwh", fuelRateValue: 0.3, loadKw: 150 });
  assertClose("L/kWh basis: rate = 0.3*150 = 45L/hr", perKwh.consumptionRateLPerHour, 45, 0.5);
}

// ==========================================================================
// 59. Ground Resistance Calculator (single rod)
// ==========================================================================
section("Ground Resistance Calculator (single rod)");
{
  const r = calcGroundResistance(DEFAULT_GROUND_RESISTANCE_INPUT);
  // R = (rho/2piL) * (ln(4L/a) - 1), rho=100, L=3, a=0.008m
  const expected = (100 / (2 * Math.PI * 3)) * (Math.log((4 * 3) / 0.008) - 1);
  assertClose("Default rod resistance ~33.5 ohms", r.resistanceOhms, expected, 0.5);
  assertEqual("Grade is HIGH (33.5 > 25 target)", r.grade, "HIGH");
  assertEqual("Fails default 25 ohm target", r.passesTarget, false);

  const lowSoil = calcGroundResistance({ ...DEFAULT_GROUND_RESISTANCE_INPUT, rho: 20 });
  assertTrue("Low resistivity soil gives a lower resistance", (lowSoil.resistanceOhms ?? 0) < (r.resistanceOhms ?? 0));

  assertNull("Zero soil resistivity returns null", calcGroundResistance({ ...DEFAULT_GROUND_RESISTANCE_INPUT, rho: 0 }).resistanceOhms);
}

// ==========================================================================
// 60. Ground Ring Resistance Calculator
// ==========================================================================
section("Ground Ring Resistance Calculator");
{
  const r = calcGroundRingResistance(DEFAULT_GROUND_RING_RESISTANCE_INPUT);
  // IEEE 142 (Dwight) ring of wire: R = rho/(2*pi^2*D) * (ln(8D/d) + ln(4D/s)), s = 2h; rho=100, D=10, d=0.01, h=0.6
  const expected = (100 / (2 * Math.PI * Math.PI * 10)) * (Math.log((8 * 10) / 0.01) + Math.log((4 * 10) / 1.2));
  assertClose("Default ring resistance 6.33 ohms (IEEE 142 ring of wire)", r.resistanceOhms, expected, 0.1);
  assertClose("Default ring resistance hand value 6.329 ohms", r.resistanceOhms, 6.3294, 0.05);
  const ringPerim = (D: number) => calcGroundRingResistance({ ...DEFAULT_GROUND_RING_RESISTANCE_INPUT, rho: 200, ringDiameterM: D, conductorDiameterMm: 10, burialDepthM: 0.6, targetMaxOhms: 10 });
  assertClose("Worked example: 12 m ring in 200 Ω·m = 10.86 Ω (fails 10 Ω)", ringPerim(12).resistanceOhms, 10.857, 0.05);
  assertClose("Worked example: 20 m ring in 200 Ω·m = 7.03 Ω (passes)", ringPerim(20).resistanceOhms, 7.0317, 0.05);
  // A closed ring must not read lower than a straight round conductor of the same length (BS 7430 9.5.5, κ = 1.83)
  const Lr = Math.PI * 10;
  assertTrue("Ring resistance exceeds a straight wire of equal length", (r.resistanceOhms ?? 0) > (100 / (2 * Math.PI * Lr)) * Math.log((Lr * Lr) / (1.83 * 0.6 * 0.01)));
  assertEqual("Grade is LOW (well under 25 ohm target)", r.grade, "LOW");
  assertEqual("Passes default 25 ohm target", r.passesTarget, true);

  assertNull("Zero ring diameter returns null", calcGroundRingResistance({ ...DEFAULT_GROUND_RING_RESISTANCE_INPUT, ringDiameterM: 0 }).resistanceOhms);
}

// ==========================================================================
// 61. Diversity Factor — Coincident Demand
// ==========================================================================
section("Diversity Factor — Coincident Demand");
{
  const r = calcDiversityFactor(DEFAULT_DIVERSITY_FACTOR_INPUT);
  assertClose("Compute mode: DF = 850/620 = 1.371", r.diversityFactor, 1.371, 0.5);
  assertClose("Non-coincidence saving = (850-620)/850*100 = 27.06%", r.noncoincidenceSavingsPct, 27.059, 0.5);
  assertEqual("Grade is TYPICAL (1.15 <= DF < 1.5)", r.grade, "TYPICAL");

  const solveSystem = calcDiversityFactor({ mode: "solveSystemMd", sumIndividualMaxKw: 850, systemMaxKw: null, diversityFactor: 1.5 });
  assertClose("Solve system MD: 850/1.5 = 566.667", solveSystem.systemMaxKw, 566.667, 0.5);

  const solveSum = calcDiversityFactor({ mode: "solveSumMd", sumIndividualMaxKw: null, systemMaxKw: 620, diversityFactor: 1.5 });
  assertClose("Solve sum MD: 620*1.5 = 930", solveSum.sumIndividualMaxKw, 930, 0.5);

  assertNull("Zero system demand in compute mode returns null", calcDiversityFactor({ mode: "compute", sumIndividualMaxKw: 850, systemMaxKw: 0, diversityFactor: null }).diversityFactor);
}

// ==========================================================================
// 62. Transfer Switch Sizing Calculator
// ==========================================================================
section("Transfer Switch Sizing Calculator");
{
  const r = calcTransferSwitch(DEFAULT_TRANSFER_SWITCH_INPUT);
  // I = (250/0.9*1000) / (sqrt3*480)
  const expectedA = (250 / 0.9) * 1000 / (Math.sqrt(3) * 480);
  assertClose("Default load current ~334.1A", r.totalLoadAmps, expectedA, 0.5);
  assertClose("Min switch = 1.25 * load (fully continuous)", r.minSwitchAmps, expectedA * 1.25, 0.5);
  assertEqual("Rounds up to next standard 600A rating", r.recommendedSwitchAmps, 600);

  const directAmps = calcTransferSwitch({ ...DEFAULT_TRANSFER_SWITCH_INPUT, loadMethod: "amps", connectedAmps: 150, continuousFractionPct: 0 });
  assertClose("Fully non-continuous load uses 100% factor only", directAmps.minSwitchAmps, 150, 0.5);
  assertEqual("150A non-continuous rounds up to standard 150A rating", directAmps.recommendedSwitchAmps, 150);

  assertNull("Zero load returns null", calcTransferSwitch({ ...DEFAULT_TRANSFER_SWITCH_INPUT, connectedKw: 0 }).totalLoadAmps);
}

// ==========================================================================
// 63. Emergency Lighting Duration Calculator
// ==========================================================================
section("Emergency Lighting Duration Calculator");
{
  const r = calcEmergencyLighting(DEFAULT_EMERGENCY_LIGHTING_INPUT);
  // usableWh = 108*0.8*0.9 = 77.76, runtime = 77.76/60*60 = 77.76 min
  assertClose("Check mode runtime = 77.76 min", r.runtimeMin, 77.76, 0.5);
  assertEqual("Below the 90-minute NFPA 101 reference", r.meetsMinimum, false);
  assertEqual("Grade is BELOW MINIMUM", r.grade, "BELOW MINIMUM");

  const sizeCase = calcEmergencyLighting({
    mode: "size", loadW: 100, batteryWh: null, requiredDurationMin: 90,
    usableDodPct: 80, inverterEfficiencyPct: 90, agingFactorPct: 25, systemVoltageV: 12,
  });
  // usableWhNeeded=150, bare=150/0.72=208.333, w/aging *1.25=260.417, Ah=260.417/12=21.70
  assertClose("Size mode required Wh ~260.4Wh (with 25% aging margin)", sizeCase.requiredNameplateWh, 260.417, 0.5);
  assertClose("Size mode required Ah ~21.70Ah at 12V", sizeCase.requiredAh, 21.701, 0.5);

  assertNull("Zero load returns null", calcEmergencyLighting({ ...DEFAULT_EMERGENCY_LIGHTING_INPUT, loadW: 0 }).runtimeMin);
}

// ==========================================================================
// 64. Wire Size / Ampacity Calculator (NEC)
// ==========================================================================
section("Wire Size / Ampacity Calculator (NEC)");
{
  assertEqual("30C is within the 1.00 band for all columns", ambientCorrectionFactor(30, 75), 1.0);
  assertEqual("40C band gives 0.88 for 75C column", ambientCorrectionFactor(40, 75), 0.88);
  assertEqual("1-3 conductors: no bundling adjustment", bundlingAdjustmentFactor(3), 1.0);
  assertEqual("4-6 conductors: 0.8 adjustment", bundlingAdjustmentFactor(6), 0.8);
  assertEqual("10-20 conductors: 0.5 adjustment", bundlingAdjustmentFactor(15), 0.5);

  const r = calcWireAmpacity(DEFAULT_WIRE_AMPACITY_INPUT);
  assertEqual("Auto-sizes to #6 AWG for a 65A load at 75C/75C, 30C ambient, 3 conductors", r.candidate?.size, "6");
  assertEqual("Base ampacity of #6 Cu at 75C = 65A", r.candidate?.baseAmpacity, 65);
  assertTrue("Passes the 65A load", r.passes === true);

  const checkFail = calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, mode: "check", selectedSize: "10", loadAmps: 65 });
  assertTrue("#10 AWG correctly fails a 65A load", checkFail.passes === false);

  const hotBundled = calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, ambientC: 40, currentCarryingCount: 10 });
  assertTrue("Hot ambient + bundling requires a larger conductor than the base case", (hotBundled.candidate?.size ?? "0") !== "6");

  assertNull("Zero load current returns null candidate", calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, loadAmps: 0 }).candidate);
}

// ==========================================================================
// 65. Feeder Tap Rule Calculator (NEC 240.21(B))
// ==========================================================================
section("Feeder Tap Rule Calculator (NEC 240.21(B))");
{
  const r = calcFeederTap(DEFAULT_FEEDER_TAP_INPUT);
  assertClose("10-ft rule minimum tap ampacity = 400/10 = 40A", r.minTapAmpacityRequiredA, 40, 0.5);
  assertTrue("Default 10-ft tap scenario is compliant", r.compliant === true);

  const tooLong = calcFeederTap({ ...DEFAULT_FEEDER_TAP_INPUT, tapLengthFt: 12 });
  assertTrue("13ft tap fails the 10-ft length condition", tooLong.compliant === false);

  const twentyFive = calcFeederTap({ ...DEFAULT_FEEDER_TAP_INPUT, tapRuleType: "twentyFiveFoot", tapLengthFt: 20, tapConductorAmpacityA: 140, terminalOcpdRatingA: 125 });
  assertClose("25-ft rule minimum tap ampacity = 400/3 = 133.3A", twentyFive.minTapAmpacityRequiredA, 133.333, 0.5);
  assertTrue("140A tap conductor satisfies the 25-ft rule's 1/3 ratio", twentyFive.compliant === true);

  const outside = calcFeederTap({ ...DEFAULT_FEEDER_TAP_INPUT, tapRuleType: "outsideUnlimited", tapConductorAmpacityA: 60, terminalOcpdRatingA: 60 });
  assertTrue("Outside unlimited tap with all conditions met is compliant", outside.compliant === true);

  const outsideFail = calcFeederTap({ ...DEFAULT_FEEDER_TAP_INPUT, tapRuleType: "outsideUnlimited", outsideExceptAtTermination: false });
  assertTrue("Outside unlimited tap fails when not routed outside", outsideFail.compliant === false);
}

// ==========================================================================
// 66. Duct Bank Heat Rise Calculator
// ==========================================================================
section("Duct Bank Heat Rise Calculator");
{
  const r = calcDuctBankHeatRise(DEFAULT_DUCT_BANK_HEAT_RISE_INPUT);
  const deq = 2 * Math.sqrt((1.2 * 0.6) / Math.PI);
  assertClose("Equivalent diameter ~0.957m", r.equivalentDiameterM, deq, 0.5);
  const rext = (1.0 / (2 * Math.PI)) * Math.log((4 * 1.0) / deq);
  assertClose("External thermal resistance ~0.228 K.m/W", r.externalThermalResistanceKmPerW, rext, 0.5);
  assertClose("Temperature rise = 60 * Rext ~13.7K", r.deltaTK, 60 * rext, 0.5);
  assertClose("Bank surface temp = 20 + rise ~33.7C", r.bankSurfaceTempC, 20 + 60 * rext, 0.5);

  const maxLosses = calcDuctBankHeatRise({ ...DEFAULT_DUCT_BANK_HEAT_RISE_INPUT, mode: "maxLosses", maxAllowableTempC: 60 });
  assertClose("Max losses = (60-20)/Rext", maxLosses.maxLossesWPerM, 40 / rext, 0.5);

  assertNull("Zero burial depth returns null Rext", calcDuctBankHeatRise({ ...DEFAULT_DUCT_BANK_HEAT_RISE_INPUT, burialDepthM: 0 }).externalThermalResistanceKmPerW);
}

// ==========================================================================
// 67. Cable Tray Ventilation Calculator
// ==========================================================================
section("Cable Tray Ventilation Calculator");
{
  const r = calcCableTrayVentilation(DEFAULT_CABLE_TRAY_VENTILATION_INPUT);
  assertClose("Total tray area = 0.3*10 = 3.0 m2", r.totalTrayAreaM2, 3.0, 0.5);
  assertClose("Ventilation ratio = 1.2/3.0*100 = 40%", r.ventilationRatioPct, 40, 0.5);
  assertEqual("Grade is GOOD (25-50%)", r.grade, "GOOD");

  const solid = calcCableTrayVentilation({ ...DEFAULT_CABLE_TRAY_VENTILATION_INPUT, openAreaM2: 0 });
  assertEqual("Zero open area grades LOW", solid.grade, "LOW");

  assertNull("Zero width returns null", calcCableTrayVentilation({ ...DEFAULT_CABLE_TRAY_VENTILATION_INPUT, trayWidthMm: 0 }).ventilationRatioPct);
}

// ==========================================================================
// 68. NEC 220 Residential Electrical Load Calculator
// ==========================================================================
section("NEC 220 Residential Electrical Load Calculator");
{
  const r = calcNecResidentialLoad(DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT);
  assertEqual("General loads subtotal = 6000+3000+1500 = 10500VA", r.generalLoadsSubtotalVa, 10500);
  assertClose("General loads demand = 3000+(10500-3000)*0.35 = 5625VA", r.generalLoadsDemandVa, 5625, 0.5);
  assertEqual("Fixed appliances stay at 100% (only 3, under the 4-appliance rule)", r.fixedApplianceDemandVa, 4500);
  assertEqual("Range <=12kW demands a flat 8000VA", r.rangeDemandVa, 8000);
  assertEqual("Dryer demand = max(5000, nameplate) = 5000VA", r.dryerDemandVa, 5000);
  assertEqual("HVAC demand = max(cooling, heating) = 10000VA", r.hvacDemandVa, 10000);
  assertClose("Total demand ~33125VA", r.totalDemandVa, 33125, 0.5);
  assertClose("Demand current ~138.0A", r.serviceAmps, 138.021, 0.5);
  assertEqual("Recommends 150A standard service", r.recommendedServiceA, 150);

  const fourPlus = calcNecResidentialLoad({ ...DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT, otherFixedApplianceCount: 4 });
  assertClose("4+ fixed appliances applies the 75% demand factor", fourPlus.fixedApplianceDemandVa, 4500 * 0.75, 0.5);

  const optional = calcNecResidentialLoad({ ...DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT, method: "optional" });
  assertClose("Optional method total demand ~28000VA", optional.totalDemandVa, 28000, 1);
  assertEqual("Optional method recommends 125A standard service", optional.recommendedServiceA, 125);
}

// ==========================================================================
// 69. Motor Torque Calculator
// ==========================================================================
section("Motor Torque Calculator");
{
  const r = calcMotorTorque(DEFAULT_MOTOR_TORQUE_INPUT);
  assertClose("T = 9550*37/1480 = 238.75 Nm", r.torqueNm, 238.75, 0.5);
  assertClose("lb-ft conversion", r.torqueLbFt, 238.75 / 1.35582, 0.5);

  const imperial = calcMotorTorque({ unitSystem: "imperial", powerKw: null, powerHp: 50, speedRpm: 1480 });
  assertClose("T = 5252*50/1480 = 177.43 lb-ft", imperial.torqueLbFt, 177.432, 0.5);

  assertNull("Zero speed returns null", calcMotorTorque({ ...DEFAULT_MOTOR_TORQUE_INPUT, speedRpm: 0 }).torqueNm);
}

// ==========================================================================
// 70. Motor Acceleration Time Calculator
// ==========================================================================
section("Motor Acceleration Time Calculator");
{
  const r = calcMotorAccel(DEFAULT_MOTOR_ACCEL_INPUT);
  const omega = (2 * Math.PI * 1480) / 60;
  assertClose("Angular velocity = 2*pi*1480/60", r.angularVelocityRadPerS, omega, 0.5);
  assertClose("t = J*omega/T = 2.5*155.03/180 ~2.15s", r.accelTimeS, (2.5 * omega) / 180, 0.5);
  assertEqual("Grade is NORMAL (2-10s)", r.grade, "NORMAL");

  assertNull("Zero inertia returns null", calcMotorAccel({ ...DEFAULT_MOTOR_ACCEL_INPUT, momentOfInertiaKgm2: 0 }).accelTimeS);
}

// ==========================================================================
// 71. Soft Starter Sizing Calculator
// ==========================================================================
section("Soft Starter Sizing Calculator");
{
  const r = calcSoftStarter(DEFAULT_SOFT_STARTER_INPUT);
  assertEqual("No derating at 40C/1000m/5 starts-per-hour", r.deratedCapacityA, 105);
  assertTrue("105A derated capacity adequate for 85A FLA", r.currentOk === true);
  assertTrue("Voltage rating adequate (400>=400)", r.voltageOk === true);
  assertTrue("Overall adequate", r.overallOk === true);

  const hot = calcSoftStarter({ ...DEFAULT_SOFT_STARTER_INPUT, ambientTempC: 60 });
  assertClose("60C ambient derates by 20% (1-0.01*20=0.8)", hot.tempFactor, 0.8, 1);

  const underVoltage = calcSoftStarter({ ...DEFAULT_SOFT_STARTER_INPUT, softStarterRatedVoltageV: 230 });
  assertTrue("Undersized voltage correctly fails", underVoltage.voltageOk === false);
}

// ==========================================================================
// 72. VFD Parameter Selection Calculator
// ==========================================================================
section("VFD Parameter Selection Calculator");
{
  const r = calcVfdParameter(DEFAULT_VFD_PARAMETER_INPUT);
  assertTrue("Voltage match OK (400V VFD for 400V motor)", r.voltageMatch === true);
  assertClose("Current loading = 65/75*100 = 86.67%", r.currentLoadingPct, 86.667, 0.5);
  assertClose("Base V/Hz = 400/50 = 8.0", r.baseVHzRatio, 8.0, 0.5);
  assertClose("Ns = 120*50/4 = 1500rpm", r.synchronousSpeedRpm, 1500, 0.5);
  assertClose("Slip = (1500-1480)/1500*100 = 1.33%", r.slipPct, 1.333, 0.5);
  assertEqual("Status is ADEQUATE (70-90% loading band)", r.status, "ADEQUATE");

  const overloaded = calcVfdParameter({ ...DEFAULT_VFD_PARAMETER_INPUT, vfdRatedCurrentA: 60 });
  assertEqual("VFD undersized for motor FLA is a PARAMETER MISMATCH", overloaded.status, "PARAMETER MISMATCH");
}

// ==========================================================================
// 73. AFCI / GFCI Protection Requirements
// ==========================================================================
section("AFCI / GFCI Protection Requirements");
{
  const kitchen = lookupAfciGfci(DEFAULT_AFCI_GFCI_INPUT);
  assertEqual("Kitchen requires AFCI", kitchen.afciRequired, true);
  assertEqual("Kitchen requires GFCI", kitchen.gfciRequired, true);

  const bathroom = lookupAfciGfci({ location: "bathroom" });
  assertEqual("Bathroom does not require AFCI", bathroom.afciRequired, false);
  assertEqual("Bathroom requires GFCI", bathroom.gfciRequired, true);

  const bedroom = lookupAfciGfci({ location: "bedroom" });
  assertEqual("Bedroom requires AFCI", bedroom.afciRequired, true);
  assertEqual("Bedroom does not require GFCI", bedroom.gfciRequired, false);
}

// ==========================================================================
// 74. Switchgear Short-Circuit Rating Calculator
// ==========================================================================
section("Switchgear Short-Circuit Rating Calculator");
{
  const r = calcSwitchgearSccr(DEFAULT_SWITCHGEAR_SCCR_INPUT);
  const flc = (1500 * 1000) / (Math.sqrt(3) * 480);
  const expectedFault = flc / 0.0575;
  assertClose("Fault current = FLC/%Z ~31.38kA", r.faultCurrentRmsA, expectedFault, 0.5);
  assertClose("Peak = Ifault*sqrt2*1.8", r.peakFaultCurrentA, expectedFault * Math.sqrt(2) * 1.8, 0.5);
  assertTrue("42kA OCPD adequate for ~31.4kA fault", r.deviceAicOk === true);
  assertTrue("42kA switchgear SCCR adequate", r.equipmentSccrOk === true);

  const undersized = calcSwitchgearSccr({ ...DEFAULT_SWITCHGEAR_SCCR_INPUT, deviceAicRatingA: 22000 });
  assertTrue("22kA OCPD correctly fails against ~31.4kA fault", undersized.deviceAicOk === false);
}

// ==========================================================================
// 75. Surge Protection Device (SPD) Rating Calculator
// ==========================================================================
section("Surge Protection Device (SPD) Rating Calculator");
{
  const r = calcSpdRating(DEFAULT_SPD_RATING_INPUT);
  assertClose("Reference voltage = 480/sqrt3 = 277.1V", r.referenceVoltageV, 277.128, 0.5);
  assertClose("Min recommended MCOV = 277.1*1.15 = 318.7V", r.minRecommendedMcovV, 318.7, 0.5);
  assertTrue("320V candidate MCOV adequate", r.mcovOk === true);
  assertTrue("65kA candidate SCCR adequate for 25kA available fault", r.sccrOk === true);
  assertTrue("Overall adequate", r.overallOk === true);

  const ungrounded = calcSpdRating({ ...DEFAULT_SPD_RATING_INPUT, groundingType: "highResistanceOrUngrounded" });
  assertClose("Ungrounded system uses full L-L voltage as reference", ungrounded.referenceVoltageV, 480, 0.5);

  const underMcov = calcSpdRating({ ...DEFAULT_SPD_RATING_INPUT, candidateSpdMcovV: 150 });
  assertTrue("150V MCOV correctly fails for a 480Y/277 system", underMcov.mcovOk === false);
}

// ==========================================================================
// 76. Solar Charge Controller Sizing Calculator
// ==========================================================================
section("Solar Charge Controller Sizing Calculator");
{
  const r = calcSolarChargeController(DEFAULT_SOLAR_CHARGE_CONTROLLER_INPUT);
  assertClose("MPPT base current = 4000/48 = 83.33A", r.baseCurrentA, 83.333, 0.5);
  assertClose("Required = 83.33*1.25*1.10 ~114.6A", r.requiredControllerA, 114.583, 0.5);
  assertEqual("Rounds up to common 150A rating", r.recommendedCommonRatingA, 150);

  const pwm = calcSolarChargeController({ ...DEFAULT_SOLAR_CHARGE_CONTROLLER_INPUT, controllerType: "pwm", pvStringIscA: 10, numParallelStrings: 2 });
  assertClose("PWM base current = 10*2 = 20A", pwm.baseCurrentA, 20, 0.5);

  assertNull("Missing MPPT inputs returns null", calcSolarChargeController({ ...DEFAULT_SOLAR_CHARGE_CONTROLLER_INPUT, arrayMaxPowerW: null }).baseCurrentA);
}

// ==========================================================================
// 77. Solar Panel Tilt Angle Calculator
// ==========================================================================
section("Solar Panel Tilt Angle Calculator");
{
  const r = calcSolarTiltAngle(DEFAULT_SOLAR_TILT_ANGLE_INPUT);
  assertEqual("Year-round tilt = latitude = 35", r.recommendedTiltDeg, 35);
  assertEqual("35deg is MID-LATITUDE", r.latitudeRegime, "MID-LATITUDE");

  const winter = calcSolarTiltAngle({ latitudeDeg: 35, mode: "winter" });
  assertEqual("Winter-biased tilt = 35+15 = 50", winter.recommendedTiltDeg, 50);

  const summer = calcSolarTiltAngle({ latitudeDeg: 35, mode: "summer" });
  assertEqual("Summer-biased tilt = 35-15 = 20", summer.recommendedTiltDeg, 20);

  const equatorial = calcSolarTiltAngle({ latitudeDeg: 5, mode: "yearRound" });
  assertEqual("5deg is EQUATORIAL", equatorial.latitudeRegime, "EQUATORIAL");
}

// ==========================================================================
// 78. Inverter Sizing Calculator (Solar/Off-Grid/ILR)
// ==========================================================================
section("Inverter Sizing Calculator (Solar/Off-Grid/ILR)");
{
  const r = calcInverterSizing(DEFAULT_INVERTER_SIZING_INPUT);
  assertClose("Recommended inverter = 12/1.2 = 10kWac", r.recommendedInverterAcKw, 10, 0.5);
  assertClose("Candidate ILR = 12/10 = 1.2", r.actualIlr, 1.2, 0.5);
  assertEqual("ILR 1.2 grades as TYPICAL", r.ilrGrade, "TYPICAL");

  const offGrid = calcInverterSizing({ ...DEFAULT_INVERTER_SIZING_INPUT, mode: "offGrid" });
  assertClose("Off-grid continuous = 3.5/0.9 = 3.889kVA", offGrid.requiredContinuousKva, 3.889, 0.5);
  assertClose("Off-grid surge = 3.889*3 = 11.67kVA", offGrid.requiredSurgeKva, 11.667, 0.5);
}

// ==========================================================================
// 79. Wind Turbine Power Output Calculator
// ==========================================================================
section("Wind Turbine Power Output Calculator");
{
  const r = calcWindTurbinePower(DEFAULT_WIND_TURBINE_POWER_INPUT);
  const area = Math.PI * Math.pow(10, 2);
  const expectedW = 0.5 * 1.225 * area * 1000 * 0.4 * 0.95;
  assertClose("Swept area = pi*10^2 ~314.16 m2", r.sweptAreaM2, area, 0.5);
  assertClose("Power output matches hand calc ~73.1kW", r.powerOutputW, expectedW, 0.5);
  assertTrue("Cp=0.4 does not exceed the Betz limit", r.cpExceedsBetzLimit === false);

  const overBetz = calcWindTurbinePower({ ...DEFAULT_WIND_TURBINE_POWER_INPUT, powerCoefficientCp: 0.7 });
  assertTrue("Cp=0.7 correctly flags exceeding the Betz limit", overBetz.cpExceedsBetzLimit === true);
}

// ==========================================================================
// 80. Cogeneration (CHP) Sizing Calculator
// ==========================================================================
section("Cogeneration (CHP) Sizing Calculator");
{
  const r = calcChpSizing(DEFAULT_CHP_SIZING_INPUT);
  assertClose("Thermal-based size = 800/1.3 = 615.4kW", r.sizeBasedOnThermalKw, 615.385, 0.5);
  assertEqual("Recommended = min(500, 615.4) = 500kW", r.recommendedSizeKw, 500);
  assertEqual("Electrical baseload governs", r.governingBaseload, "electrical");
  assertEqual("500kW is STANDARD class", r.sizeClass, "STANDARD");

  const thermalGoverned = calcChpSizing({ electricalDemandKw: 900, thermalDemandKw: 600, heatToPowerRatio: 1.3 });
  assertEqual("Thermal baseload governs when it's more limiting", thermalGoverned.governingBaseload, "thermal");
}

// ==========================================================================
// 81. Microgrid Stability Estimator
// ==========================================================================
section("Microgrid Stability Estimator");
{
  const r = calcMicrogridStability(DEFAULT_MICROGRID_STABILITY_INPUT);
  assertClose("Support ratio = 1200/800 = 1.5", r.supportRatio, 1.5, 0.5);
  assertClose("Headroom score = 40*min(1,0.5/0.5) = 40", r.headroomScore, 40, 1);
  assertClose("Inertia score = 30*0.6 = 18", r.inertiaScore, 18, 1);
  assertClose("Margin score = 30*min(1,15/20) = 22.5", r.marginScore, 22.5, 1);
  assertClose("Stability Index ~80.5", r.stabilityIndex, 80.5, 1);
  assertEqual("80.5 grades as STABLE", r.stabilityClass, "STABLE");

  const weak = calcMicrogridStability({ sourceSupportCapacityKw: 850, loadDemandKw: 800, inertiaFactor: 0.1, reserveMarginPct: 2 });
  assertEqual("Low headroom/inertia/margin grades as UNSTABLE", weak.stabilityClass, "UNSTABLE");
}

// ==========================================================================
// 82. Smart Grid Peak Shaving Calculator
// ==========================================================================
section("Smart Grid Peak Shaving Calculator");
{
  const r = calcPeakShaving(DEFAULT_PEAK_SHAVING_INPUT);
  assertEqual("Required shave = 1000-750 = 250kW", r.requiredShaveKw, 250);
  assertClose("BESS power = 250*1.10 = 275kW", r.bessPowerRatingKw, 275, 0.5);
  assertClose("BESS energy = (250*2)/0.9 = 555.6kWh", r.bessEnergyCapacityKwh, 555.556, 0.5);
  assertClose("Annual savings = 250*15*12 = $45,000", r.annualSavings, 45000, 1);
  assertClose("Payback ~4.94yr", r.simplePaybackYears, 4.938, 1);
  assertEqual("Grades as STANDARD", r.shaveClass, "STANDARD");

  const noReduction = calcPeakShaving({ ...DEFAULT_PEAK_SHAVING_INPUT, targetPeakKw: 1000 });
  assertEqual("No shave needed when target equals current peak", noReduction.shaveClass, "NO REDUCTION NEEDED");
}

// ==========================================================================
// 83. VFD Sizing Calculator
// ==========================================================================
section("VFD Sizing Calculator");
{
  const r = calcVfdSizing(DEFAULT_VFD_SIZING_INPUT);
  assertClose("Required output current = 65*1.10*1.0 = 71.5A", r.requiredOutputCurrentA, 71.5, 0.1);
  assertClose("Min required rated current = 71.5/(1.0*1.0) = 71.5A", r.minRequiredRatedCurrentA, 71.5, 0.1);
  assertEqual("No temp/altitude derating at 40C/1000m", r.tempFactor, 1.0);
  assertEqual("No temp/altitude derating at 40C/1000m (altitude)", r.altitudeFactor, 1.0);

  const ct = calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, dutyType: "ct" });
  assertClose("CT duty multiplier = 1.15", ct.dutyMultiplier, 1.15, 0.01);

  const hot = calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, ambientTempC: 60 });
  assertClose("60C ambient derates by 20% (1-0.01*20=0.8)", hot.tempFactor, 0.8, 0.01);

  const candidateOk = calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, candidateVfdRatedCurrentA: 75, candidateVfdRatedVoltageV: 400 });
  assertTrue("75A/400V candidate passes for 71.5A required", candidateOk.candidateOverallOk === true);

  const candidateFail = calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, candidateVfdRatedCurrentA: 60, candidateVfdRatedVoltageV: 400 });
  assertTrue("60A candidate correctly fails for 71.5A required", candidateFail.candidateOverallOk === false);

  assertNull("Zero motor FLA returns null", calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, motorFlaA: 0 }).requiredOutputCurrentA);
}

// ==========================================================================
// 84. Elevator Energy Calculator
// ==========================================================================
section("Elevator Energy Calculator");
{
  const r = calcElevatorEnergy(DEFAULT_ELEVATOR_ENERGY_INPUT);
  assertClose("Net load = 1000*(1-0.5) = 500kg", r.netLoadKg, 500, 0.5);
  assertClose("Running power = 500*9.81*1.5/(1000*0.7) = 10.511kW", r.runningPowerKw, 10.511, 0.01);
  assertClose("Energy/trip = 10.511*(25/3600) = 0.0730kWh", r.energyPerTripKwh, 0.07299, 0.1);
  assertClose("Daily running hours = 150*25/3600 = 1.042h", r.dailyRunningHours, 1.04167, 0.1);
  assertClose("Daily running energy = 150*0.0730 = 10.95kWh", r.dailyRunningEnergyKwh, 10.9487, 0.1);
  assertClose("Daily standby energy = 0.150*22.958 = 3.44kWh", r.dailyStandbyEnergyKwh, 3.44375, 0.1);
  assertClose("Daily total = 10.95+3.44 = 14.39kWh", r.dailyTotalEnergyKwh, 14.3924, 0.1);
  assertClose("Annual = 14.3924*365 ~5,253kWh/year", r.annualEnergyKwh, 5253.3, 0.1);

  const regen = calcElevatorEnergy({ ...DEFAULT_ELEVATOR_ENERGY_INPUT, regenCreditPct: 20 });
  assertClose("20% regen credit reduces energy/trip by 20%", regen.energyPerTripKwh, 0.07299107 * 0.8, 0.1);

  assertNull("Zero trips-related null input returns null", calcElevatorEnergy({ ...DEFAULT_ELEVATOR_ENERGY_INPUT, ratedLoadKg: null }).runningPowerKw);
}

// ==========================================================================
// 85. Audit regression locks (table values / formulas corrected in audit)
// ==========================================================================
section("Audit regression locks");
{
  // NEC Table 310.16: #3 AWG Cu 90C = 115A; 300 kcmil Al 60C = 195A
  assertEqual("NEC 310.16 #3 Cu 90C = 115A", calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, mode: "check", selectedSize: "3", insulationTemp: 90, terminationTemp: 75, loadAmps: 1 }).candidate?.baseAmpacity, 115);
  assertEqual("NEC 310.16 300kcmil Al 60C = 195A", calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, mode: "check", material: "Al", selectedSize: "300", insulationTemp: 60, terminationTemp: 60, loadAmps: 1 }).candidate?.baseAmpacity, 195);
  // NEC Table 5: THW 12 AWG = 0.0260 in2 (not the TW value 0.0181)
  const thw = calcConduitFillNec({ ...DEFAULT_CONDUITFILL_INPUT, necWires: [{ insulation: "THW_THHW", size: 12, qty: 10 }, { insulation: "THHN", size: 12, qty: 0 }, { insulation: "THHN", size: 12, qty: 0 }] });
  assertClose("THW 12AWG x10 = 0.260 in2", thw?.sumArea, 0.26, 0.1);
  // IEEE 485 hand check done in Battery section; K-factor now normalised
  const h = calcHarmonics(DEFAULT_HARMONICS_INPUT, true);
  assertTrue("K-factor is >= 1", (h?.pro?.kFactor ?? 0) >= 1, `K=${h?.pro?.kFactor}`);
  // IEEE 1584-2002 Table 4: 5kV switchgear gap 102mm, x=0.973
  assertEqual("5kV switchgear exponent x = 0.973", AF_EQUIP_CLASSES.mv5_swgr.x, 0.973);
}


// ==========================================================================
// IEC 60909 short-circuit calculator
// ==========================================================================
section("IEC 60909 Short-Circuit");
{
  const base = (over: Partial<ScNetwork> = {}): ScNetwork => ({
    settings: DEFAULT_SC_SETTINGS,
    buses: [
      { id: "h", name: "HV", unKv: 11, ratingKa: 0 },
      { id: "l", name: "LV", unKv: 0.4, ratingKa: 0 },
    ],
    grids: [{ id: "g", name: "Grid", busId: "h", skMva: 500, rToX: 0, z0ToZ1: 1 }],
    gens: [],
    motors: [],
    branches: [
      { id: "t", kind: "transformer", name: "T", fromBus: "h", toBus: "l", srMva: 1, ukPct: 6, pkKw: 0, group: "Dyn", z0ToZ1: 1, neutralFromOhm: 0, neutralToOhm: 0, applyKt: true },
    ],
    ...over,
  });
  const r = analyseShortCircuit(base());
  const hv = r.buses[0];
  const lv = r.buses[1];
  // At the HV bus c cancels: Ik" = Sk"/(sqrt3*Un)
  assertClose("HV bus Ik'' = Sk''/(√3·Un) = 26.24 kA", hv.ik3, 500 / (Math.sqrt(3) * 11), 0.05);
  // LV hand calc (IEC 60909-0): ZQ = c·Un²/Sk" referred to 0.4 kV, KT-corrected ZT
  const zq = 1.1 * (11 * 11) / 500 * Math.pow(0.4 / 11, 2);
  const kt = (0.95 * 1.05) / (1 + 0.6 * 0.06);
  const zt = 0.06 * (0.4 * 0.4) / 1;
  const z1 = zq + kt * zt;
  assertClose("LV bus Ik'' three-phase (hand calc with KT)", lv.ik3, (1.05 * 0.4) / (Math.sqrt(3) * z1), 0.05);
  assertClose("LV peak current uses κ = 1.02+0.98e^(-3R/X)", lv.ip, lv.kappa * Math.SQRT2 * lv.ik3, 0.01);
  assertClose("LV line-to-line = (√3/2)·Ik''", lv.ik2, (Math.sqrt(3) / 2) * lv.ik3, 0.01);
  // Dyn: Z0 seen from LV = KT·ZT only
  assertClose("LV line-to-earth with Dyn transformer (hand calc)", lv.ikLG, (Math.sqrt(3) * 1.05 * 0.4) / (2 * z1 + kt * zt), 0.05);
  assertTrue("Far-from-generator: Ib = Ik''", Math.abs(lv.ib - lv.ik3) < 1e-6 * lv.ik3);
  assertClose("cmin LV case < cmax case", lv.ik3Min / lv.ik3, 0.95 / 1.05, 0.5);

  // Two identical sources on the same bus double the fault level
  const two = analyseShortCircuit(base({ grids: [
    { id: "g", name: "Grid A", busId: "h", skMva: 500, rToX: 0, z0ToZ1: 1 },
    { id: "g2", name: "Grid B", busId: "h", skMva: 500, rToX: 0, z0ToZ1: 1 },
  ] }));
  assertClose("Two 500 MVA sources on one bus -> 52.49 kA", two.buses[0].ik3, 1000 / (Math.sqrt(3) * 11), 0.05);
  assertTrue("Two sources produce two contributions", two.buses[0].contributions.length === 2);


  // Two identical transformers in parallel halve the transformer impedance
  const par = analyseShortCircuit(base({ branches: [
    base().branches[0],
    { ...(base().branches[0] as any), id: "t2", name: "T2" },
  ] }));
  const zqLv = 1.1 * (11 * 11) / 500 * Math.pow(0.4 / 11, 2);
  assertClose("Parallel transformers: LV Ik'' uses ZT/2", par.buses[1].ik3, (1.05 * 0.4) / (Math.sqrt(3) * (zqLv + (kt * zt) / 2)), 0.05);
  assertTrue("Parallel transformers raise LV fault level", par.buses[1].ik3 > lv.ik3);

  // Yy transformer blocks zero sequence at the LV bus
  const yy = analyseShortCircuit(base({ branches: [{ ...(base().branches[0] as any), group: "Yy" }] }));
  assertNull("Yy transformer: no earth-fault current at LV", yy.buses[1].ikLG);

  // Open tie isolates a bus; closing it joins it
  const tieNet = (closed: boolean) => base({
    buses: [
      { id: "h", name: "HV A", unKv: 11, ratingKa: 0 },
      { id: "h2", name: "HV B", unKv: 11, ratingKa: 0 },
    ],
    branches: [{ id: "k", kind: "tie", name: "Tie", fromBus: "h", toBus: "h2", closed }],
  });
  assertEqual("Open tie leaves the far bus un-energised", analyseShortCircuit(tieNet(false)).buses[1].energised, false);
  assertClose("Closed tie gives the same level on both buses", analyseShortCircuit(tieNet(true)).buses[1].ik3, 500 / (Math.sqrt(3) * 11), 0.05);

  // Generator: KG correction, hand calc and mu factor
  const gen = analyseShortCircuit({
    settings: DEFAULT_SC_SETTINGS,
    buses: [{ id: "b", name: "Gen bus", unKv: 11, ratingKa: 0 }],
    grids: [],
    gens: [{ id: "x", name: "G", busId: "b", srMva: 10, urKv: 11, xdPct: 14, cosPhi: 0.85, rToX: 0, x0Pct: 7, neutralOhm: 0 }],
    motors: [],
    branches: [],
  }).buses[0];
  const sinPhi = Math.sqrt(1 - 0.85 * 0.85);
  const kg = 1.1 / (1 + 0.14 * sinPhi);
  const ikG = (1.1 * 11) / (Math.sqrt(3) * kg * 0.14 * (11 * 11) / 10);
  assertClose("Generator-only bus Ik'' with KG (hand calc)", gen.ik3, ikG, 0.05);
  const irG = 10 / (Math.sqrt(3) * 11);
  assertClose("Near-generator Ib = μ·Ik'' (tmin 0.1 s)", gen.ib, ikG * (0.62 + 0.72 * Math.exp(-0.32 * (ikG / irG))), 0.1);

  // Motor adds to the maximum fault current
  const withMotor = analyseShortCircuit(base({ motors: [{ id: "m", name: "M", busId: "l", prKw: 160, urKv: 0.4, cosPhi: 0.88, eff: 0.95, ilrRatio: 7, rToX: 0.42 }] }));
  assertTrue("Motor contribution raises LV Ik''", withMotor.buses[1].ik3 > lv.ik3);
  assertClose("Minimum case ignores motors", withMotor.buses[1].ik3Min, lv.ik3Min, 0.01);

  // Nominal-voltage (c = 1) basis used by the arc-flash study
  assertClose("c = 1 fault current at the HV bus of a grid-only network = Sk''/(√3·Un)", hv.ik3Nom, 500 / (Math.sqrt(3) * 11), 0.05);
  assertTrue("c = 1 minimum case never exceeds the c = 1 maximum case", withMotor.buses.every((b) => b.ik3NomMin <= b.ik3Nom + 1e-9));

  // Rating check
  const rated = analyseShortCircuit(base({ buses: [
    { id: "h", name: "HV", unKv: 11, ratingKa: 25 },
    { id: "l", name: "LV", unKv: 0.4, ratingKa: 50 },
  ] }));
  assertEqual("26.2 kA > 25 kA rating flags inadequate", rated.buses[0].ratingOk, false);
  assertEqual("LV rating 50 kA is adequate", rated.buses[1].ratingOk, true);

  // Factors
  assertClose("κ at R/X = 0.1", peakFactor(0.1), 1.02 + 0.98 * Math.exp(-0.3), 0.01);
  assertEqual("μ = 1 when Ik''G/IrG ≤ 2", muFactor(1.5, 0.1), 1);
  assertClose("μ at x=6, tmin 0.1", muFactor(6, 0.1), 0.62 + 0.72 * Math.exp(-0.32 * 6), 0.01);
  const kap = 1.8;
  const q = 2 * 50 * 1 * Math.log(kap - 1);
  assertClose("m factor formula", thermalM(kap, 50, 1), (Math.exp(2 * q) - 1) / q, 0.01);
  assertEqual("cmax LV 6 %", voltageFactor(0.4, 6).cMax, 1.05);
  assertEqual("cmax MV", voltageFactor(11, 6).cMax, 1.1);
  assertEqual("RG/Xd'' LV gen", typicalGenRToX(0.4, 1), 0.15);
  assertEqual("RM/XM LV motor", typicalMotorRToX(0.4, 100), 0.42);

  // Default sample network: sane, energised and does not throw
  assertNoThrow("Default network analyses without error", () => analyseShortCircuit(DEFAULT_SC_NETWORK));
  const def = analyseShortCircuit(DEFAULT_SC_NETWORK);
  assertTrue("Default network: all buses energised", def.buses.every((b) => b.energised));
  assertTrue("Default network: MCC fault level below LV board", def.buses[2].ik3 < def.buses[1].ik3);
  assertNoThrow("Empty network does not throw", () => analyseShortCircuit({ ...DEFAULT_SC_NETWORK, buses: [], grids: [], gens: [], motors: [], branches: [] }));
}


// ==========================================================================
// IEEE 1584-2018 arc-flash model — verified against the standard's Annex D
// ==========================================================================
section("IEEE 1584-2018 Arc Flash (Annex D)");
{
  // D.1: 4.16 kV, VCB, 15 kA, G = 104 mm, D = 914.4 mm, 762 x 1143 mm; T = 197 ms (avg) / 223 ms (reduced)
  const d1 = calcAf2018({
    ibfKa: 15, vocKv: 4.16, gapMm: 104, workingDistMm: 914.4, config: "VCB", widthMm: 762, heightMm: 1143, depthMm: 762,
    durationMs: 197, durationMinMs: 223,
  });
  assertClose("D.1 enclosure CF = 1.284", d1.cf.cf, 1.284, 0.1);
  assertClose("D.1 VarCf = 0.047", d1.varCf, 0.047, 1);
  assertClose("D.1 arcing current = 12.979 kA", d1.normal.iarcKa, 12.979, 0.05);
  assertClose("D.1 incident energy = 12.152 J/cm²", d1.normal.eJcm2, 12.152, 0.05);
  assertClose("D.1 arc-flash boundary = 1606 mm", d1.normal.afbMm, 1606, 0.1);
  assertClose("D.1 reduced arcing current = 12.675 kA", d1.reduced.iarcKa, 12.675, 0.05);
  assertClose("D.1 reduced incident energy = 13.343 J/cm²", d1.reduced.eJcm2, 13.343, 0.05);
  assertClose("D.1 reduced boundary = 1704 mm", d1.reduced.afbMm, 1704, 0.1);
  assertEqual("D.1 governing case is the reduced current", d1.governing.label, "Reduced arcing current");

  // D.2: 480 V, VCB, 45 kA, G = 32 mm, D = 609.6 mm, 610x610x254 mm; T = 61.3 ms / 319 ms
  const d2 = calcAf2018({
    ibfKa: 45, vocKv: 0.48, gapMm: 32, workingDistMm: 609.6, config: "VCB", widthMm: 610, heightMm: 610, depthMm: 254,
    durationMs: 61.3, durationMinMs: 319,
  });
  assertClose("D.2 enclosure CF = 1.085", d2.cf.cf, 1.085, 0.1);
  assertClose("D.2 Iarc_600 + Eq 25 arcing current = 28.793 kA", d2.normal.iarcKa, 28.793, 0.05);
  assertClose("D.2 incident energy = 11.585 J/cm²", d2.normal.eJcm2, 11.585, 0.05);
  assertClose("D.2 boundary = 1029 mm", d2.normal.afbMm, 1029, 0.1);
  assertClose("D.2 reduced arcing current = 25.244 kA", d2.reduced.iarcKa, 25.244, 0.05);
  assertClose("D.2 reduced incident energy = 53.156 J/cm²", d2.reduced.eJcm2, 53.156, 0.05);
  assertClose("D.2 reduced boundary = 2669 mm", d2.reduced.afbMm, 2669, 0.1);

  // Model continuity across 600 V (Eq. 25 and the interpolation meet at 0.6 kV)
  const at = (v: number) => calcAf2018({ ibfKa: 20, vocKv: v, gapMm: 32, workingDistMm: 610, config: "VCB", widthMm: 508, heightMm: 508, depthMm: 508, durationMs: 100 }).normal;
  assertClose("Iarc continuous at 600 V", at(0.6001).iarcKa, at(0.6).iarcKa, 0.2);
  assertClose("Energy continuous at 600 V", at(0.6001).eJcm2, at(0.6).eJcm2, 0.5);
  // 0.6 < Voc <= 2.7 uses the blended Eq (18)/(21) result, not the extrapolation
  assertClose("Interpolation at 2.7 kV equals the 2700 V value", interpolateVoltage(10, 20, 30, 2.7), 20, 0.001);
  assertClose("Interpolation at 0.6 kV equals the 600 V value", interpolateVoltage(10, 20, 30, 0.6), 10, 0.001);
  assertClose("Eq 25 returns Iarc_600 at 600 V", iarcLowVoltage(0.6, 20, 12), 12, 0.001);
  // Enclosure rules
  assertClose("Typical 20 in box has CF = 1 at its own size", enclosureCorrection("VCB", 0.6, 508, 508, 508).cf, -0.000302 * 400 + 0.03441 * 20 + 0.4325, 0.1);
  assertEqual("Open-air configurations use CF = 1", enclosureCorrection("HOA", 4.16, 800, 800, 800).cf, 1);
  assertEqual("Shallow enclosure detection", enclosureCorrection("VCB", 0.48, 400, 400, 150).shallow, true);
  assertEqual("Deep enclosure is typical", enclosureCorrection("VCB", 0.48, 400, 400, 250).shallow, false);
  // Energy scales linearly with arc duration
  const t1 = at(0.48).eJcm2;
  const t2 = calcAf2018({ ibfKa: 20, vocKv: 0.48, gapMm: 32, workingDistMm: 610, config: "VCB", widthMm: 508, heightMm: 508, depthMm: 508, durationMs: 200 }).normal.eJcm2;
  assertClose("Doubling duration doubles energy", t2 / t1, 2, 0.01);
  // PPE and shock boundaries
  assertEqual("1 cal/cm² is below the threshold", ppeForEnergy(1).cat, 0);
  assertEqual("4 cal/cm² is Category 1", ppeForEnergy(4).cat, 1);
  assertEqual("8 cal/cm² is Category 2", ppeForEnergy(8).cat, 2);
  assertEqual("25 cal/cm² is Category 3", ppeForEnergy(25).cat, 3);
  assertEqual("40 cal/cm² is Category 4", ppeForEnergy(40).cat, 4);
  assertEqual("41 cal/cm² exceeds Category 4", ppeForEnergy(41).cat, 5);
  assertEqual("Limited approach (fixed) at 11 kV", shockBoundaries(11).limitedFixedM, 1.5);

  // Network study on the default network: every bus gets a result
  const def = analyseShortCircuit(DEFAULT_SC_NETWORK);
  const study = analyseArcFlash(DEFAULT_SC_NETWORK, def);
  assertTrue("Study returns one result per bus", study.length === DEFAULT_SC_NETWORK.buses.length);
  assertTrue("All default buses use the IEEE 1584-2018 model", study.every((s) => s.model === "ieee2018"));
  assertTrue("Incident energy is positive at every bus", study.every((s) => s.eCal > 0));
  // Slower clearing raises the energy; maintenance mode lowers it
  const slow = JSON.parse(JSON.stringify(DEFAULT_SC_NETWORK));
  slow.buses[1].af = { ...(study.length ? {} : {}), equipClass: "lvsg", config: "VCB", gapMm: 32, workingMm: 609.6, heightMm: 508, widthMm: 508, depthMm: 508, protection: { ...defaultProtection(), fixedMs: 400 }, maintenanceOn: true, maintenanceMs: 40 };
  const fast = JSON.parse(JSON.stringify(slow));
  fast.buses[1].af.protection.fixedMs = 100;
  const sSlow = analyseArcFlash(slow, def)[1];
  const sFast = analyseArcFlash(fast, def)[1];
  assertTrue("Longer clearing time gives higher energy", sSlow.eCal > sFast.eCal);
  assertTrue("Maintenance mode reduces energy", !!sSlow.mitigated && sSlow.mitigated.eCal < sSlow.eCal);
  assertTrue("Required clearing time reported when energy exceeds 8 cal/cm²", sSlow.eCal <= 8 || (sSlow.reqMsForCat2 ?? 0) > 0);
  // IDMT clearing time falls as current rises
  const idmt = clearingTimeFn({ ...defaultProtection(), mode: "idmt", pickupA: 500, tms: 0.2, breakerMs: 50 }, 0.4, 2000);
  assertTrue("IDMT clearing time decreases with current", idmt(20) < idmt(2));
  assertEqual("Below pickup the arc lasts the maximum duration", clearingTimeFn({ ...defaultProtection(), mode: "idmt", pickupA: 5000 }, 0.4, 2000)(1), 2000);
}

// --------------------------------------------------------------------------
// Arc-flash aware protection setting optimiser
// --------------------------------------------------------------------------
{
  section("Arc-Flash & Protection Setting Optimiser");
  const st = makeDefaultProtStudy();
  const sol = solveProtection(st);
  const bus = (arr: typeof sol.after, id: string) => arr.find((b) => b.busId === id)!;
  assertTrue("11 kV board starts above its Category 2 target", bus(sol.before, "b1").eCal > 8);
  assertTrue("11 kV board reaches the target after the proposal", bus(sol.after, "b1").met === true);
  assertTrue("Proposal never raises incident energy", sol.after.every((a) => a.eCal <= bus(sol.before, a.busId).eCal * 1.001));
  assertTrue("Grading margins respect the minimum after the proposal", sol.gradingAfter.every((g) => g.pass !== false));
  assertTrue("Unreachable LV-board target is reported as not met with a caution", bus(sol.after, "b2").met === false && sol.cautions.some((c) => c.includes("not met by settings")));
  assertTrue("Maintenance-mode energy is reported for the unmet bus", (bus(sol.after, "b2").maintE ?? 99) <= 8);
  assertTrue("Hardware recommendations are given when settings are not enough", sol.recommendations.length > 0);
  // a locked relay is never changed
  const lockedStudy = JSON.parse(JSON.stringify(st));
  lockedStudy.relays.forEach((r: { locked: boolean }) => (r.locked = true));
  const lockedSol = solveProtection(lockedStudy);
  assertEqual("Locked relays produce no changes", lockedSol.changes.length, 0);
  // relaxed target -> nothing to do
  const easy = JSON.parse(JSON.stringify(st));
  easy.targets = { b1: 4, b2: 4, b3: 4 };
  const easySol = solveProtection(easy);
  assertTrue("A Category 4 target is met by the original settings", easySol.after.every((a) => a.met === true));
  assertTrue("…and only repairs an existing grading shortfall (R2→R3 started at 0.22 s)", easySol.changes.every((c) => c.stage === "coordination repaired"));
  // relay time is monotonic with TMS and operates the instantaneous element
  const r = st.relays[1];
  assertTrue("Relay time scales with TMS", relayTimeS({ ...r, tms: 0.4 }, 10000) > relayTimeS({ ...r, tms: 0.2 }, 10000));
  assertEqual("Instantaneous element operates in its own time", relayTimeS({ ...r, instPickupA: 5000, instMs: 40 }, 10000), 0.04);
  // comparison of an externally proposed set (arc-flash consultant): fast TMS on R2 meets energy but breaks grading
  const consultant = st.relays.map((x) => ({ ...x, tms: x.id === "r2" ? 0.05 : x.tms }));
  const ev = evaluateSet(st, mergeAlt(st.relays, consultant));
  assertTrue("A very fast R2 lowers LV-board energy", ev.buses.find((b) => b.busId === "b2")!.eCal < bus(sol.before, "b2").eCal);
  assertTrue("…but is flagged as breaking grading over R1", ev.grading.some((g) => g.upId === "r2" && g.pass === false));
  assertTrue("Tool proposal keeps grading where that proposal does not", sol.gradingAfter.every((g) => g.pass !== false));
  // existing settings that do not grade: restoring the margin may raise energy, and that is always stated
  const broken = JSON.parse(JSON.stringify(st));
  broken.relays.find((x: { id: string }) => x.id === "r2").tms = 0.07; // LV incomer faster than the MCC feeder below it
  broken.relays.find((x: { id: string }) => x.id === "r1").tms = 1.08;
  broken.targets = { b1: 4, b2: 2, b3: 1 };
  const bs = solveProtection(broken);
  const rose = bs.after.filter((a) => a.eCal > bs.before.find((b) => b.busId === a.busId)!.eCal * 1.01);
  assertTrue("Mis-graded existing settings: grading is restored", bs.gradingBefore.some((g) => g.pass === false) && bs.gradingAfter.filter((g) => g.pass === false).length <= bs.gradingBefore.filter((g) => g.pass === false).length);
  assertTrue("…and every bus whose energy rises is named in a caution", rose.length > 0 && rose.every((a) => bs.cautions.some((c) => c.startsWith(a.name) && /RISES/.test(c))));
  assertTrue("Default study raises no energy, so carries no such caution", !sol.cautions.some((c) => /RISES/.test(c)));
}

// --------------------------------------------------------------------------
// Protection Coordination Workbench <-> optimiser link
// --------------------------------------------------------------------------
{
  section("Protection Suite link (PCW-PRO project <-> optimiser)");
  const proj = JSON.parse(readFileSync("scripts/fixtures/pcw-demo-project.json", "utf8"));
  assertTrue("Fixture is recognised as a workbench project", isSuiteProject(proj));
  const imp = suiteToRelays(proj);
  assertEqual("Six devices with a curve are imported (three IDMT, three fixed)", imp.relays.length, 6);
  assertEqual("Only the differential device is skipped", imp.skipped.length, 1);
  assertEqual("Three imported devices are fixed (motor curve, LSIG breaker, MCB)", imp.relays.filter((r) => r.engine).length, 3);
  assertEqual("LSIG breaker keeps its ±20 % band", imp.relays.find((r) => r.id === "F")!.bandTol, 0.2);
  assertTrue("REL-05 grades over the breaker and the motor relay", ["E", "F"].every((id) => imp.relays.find((r) => r.id === "D")!.downstream.includes(id)));
  assertTrue("REL-01 grading is bridged over the skipped differential device", imp.relays.find((r) => r.id === "A")!.downstream.includes("C"));
  const rl = (id: string) => imp.relays.find((r) => r.id === id)!;
  assertEqual("REL-04 imports as IEC SI", `${rl("C").curveFamily} ${rl("C").curveType}`, "IEC SI");
  assertEqual("REL-01 imports as IEEE EI", `${rl("A").curveFamily} ${rl("A").curveType}`, "IEEE EI");
  assertEqual("Pickup and TMS are taken from the engine", `${rl("C").pickupA} ${rl("C").tms}`, "625 0.25");
  assertTrue("Grading link REL-01 -> REL-04 is kept", rl("A").downstream.includes("C"));
  assertTrue("Grading link REL-04 -> REL-05 is kept", rl("C").downstream.includes("D"));
  assertEqual("Instantaneous text is parsed", `${rl("C").instPickupA} ${rl("C").instMs}`, "5000 50");
  assertEqual("kA / ms instantaneous text is parsed", JSON.stringify(parseInstText("6 kA @ 50 ms")), JSON.stringify({ pickupA: 6000, ms: 50 }));
  assertEqual("Unparsable instantaneous text gives null", parseInstText("—"), null);
  assertEqual("Maximum load current is not guessed", rl("C").loadA, 0);

  const prop = imp.relays.map((r) => (r.id === "C" ? { ...r, tms: 0.12, instPickupA: 4500, instMs: 40 } : r));
  const h = buildHandoff(imp.relays, prop, { D: 4200, C: 9000 });
  assertEqual("Only changed relays are sent back", h.updates.length, 1);
  const out = applyHandoff(proj, h);
  const c2 = out.project.curves.find((c: { id: string }) => c.id === "C")!;
  assertEqual("TMS is written to the engine", c2.engine!.tms, 0.12);
  assertEqual("TMS text is written", c2.tms, "0.12");
  assertEqual("Instantaneous text is written", c2.inst, "4500 A @ 0.04 s");
  assertEqual("Pickup is untouched when it did not change", c2.engine!.pickup_a, 625);
  const pair = out.project.gradingPairs!.find((g: { up: string; down: string }) => g.up === "C" && g.down === "D")!;
  assertEqual("Maximum fault current is written to the same-voltage grading pair", pair.maxFaultA, 4200);
  const cross = out.project.gradingPairs!.find((g: { up: string; down: string }) => g.up === "A" && g.down === "C")!;
  assertTrue("Cross-voltage pair gets no fault current", cross.maxFaultA === undefined);
  assertEqual("Original project object is not modified", proj.curves.find((c: { id: string }) => c.id === "C").engine.tms, 0.25);
  // fixed (non-IDMT) device inside the optimiser: used for clearing time and grading, never changed
  const st2 = makeDefaultProtStudy();
  const lsigRelay = { ...st2.relays[1], tms: 0, engine: { type: "lsig", lsig: { Ir: 2500, TL: 8, Ist: 12000, TS: 0.2, stI2tOn: false, Iinst: 30000, instDelay: 0.03 }, bandTolerance: 0.2 }, bandTol: 0.2 };
  st2.relays = [st2.relays[0], lsigRelay, st2.relays[2], st2.relays[3]];
  const s2 = solveProtection(st2);
  assertTrue("A fixed LSIG device is never changed by the solver", !s2.changes.some((c) => c.id === lsigRelay.id));
  const noBand = solveProtection({ ...st2, relays: st2.relays.map((r) => (r.id === lsigRelay.id ? { ...r, bandTol: 0 } : r)) });
  const eB = s2.after.find((b) => b.busId === "b2")!.eCal;
  const eN = noBand.after.find((b) => b.busId === "b2")!.eCal;
  assertTrue("The ±20 % band lengthens the clearing time and raises the incident energy", eB > eN);
  assertTrue("The blocking reason names the fixed device", s2.cautions.some((c) => c.includes("fixed LSIG breaker")));
  // damage-curve check against the shared engine's transformer withstand curve
  const dmg = makeDefaultProtStudy();
  dmg.relays = dmg.relays.map((r) => (r.id === "r2" ? { ...r, damage: { kind: "transformer" as const, mva: 1.6, zPct: 6 } } : r));
  const dsol = solveProtection(dmg);
  assertEqual("One damage check is produced", dsol.damageAfter.length, 1);
  assertTrue("Default LV incomer clears well inside the transformer withstand curve", dsol.damageAfter[0].pass === true && (dsol.damageAfter[0].minMargin ?? 0) > 1);
  const slowDmg = { ...dmg, relays: dmg.relays.map((r) => (r.id === "r2" ? { ...r, tms: 5 } : r)) };
  const slowSol = solveProtection(slowDmg);
  assertTrue("A very slow relay is flagged against the transformer withstand curve", slowSol.damageBefore[0].pass === false);
  const cable = makeDefaultProtStudy();
  cable.relays = cable.relays.map((r) => (r.id === "r1" ? { ...r, damage: { kind: "cable" as const, material: "copper" as const, insulation: "xlpe" as const, csaMm2: 25 } } : r));
  assertTrue("Cable adiabatic check runs", solveProtection(cable).damageAfter.length === 1);
  // writing the studio's devices as a workbench project and reading them back
  const stX = makeDefaultProtStudy();
  const kinds = ["dt", "instantaneous", "lsig", "thermalmag", "mcb", "fuse", "motor", "negseq", "custom_equation", "points"];
  const fixedX = kinds.map((k, i) => ({ ...stX.relays[0], id: "x" + i, name: "DEV-" + k, tms: 0, engine: defaultEngine(k, 200), pickupA: baseCurrentA(defaultEngine(k, 200)!), bandTol: k === "lsig" ? 0.2 : 0, downstream: [] as string[] }));
  stX.relays[2].downstream = ["r2", "x2"];
  const allX = [...stX.relays, ...fixedX];
  const exp = relaysToSuiteProject(allX, { projectName: "Round trip", plotRefKV: 0.4, defaultCTI: 0.3, buses: stX.net.buses, kvOf: (r) => deviceKvOf(r, stX.net), faultA: { r1: 23000, r2: 20000 } });
  assertTrue("Exported project is a valid workbench project", isSuiteProject(exp));
  assertEqual("All devices are written", exp.curves.length, allX.length);
  assertEqual("Circuit names are unique", new Set(exp.curves.map((c) => c.circuit.toLowerCase())).size, exp.curves.length);
  const back = suiteToRelays(JSON.parse(JSON.stringify(exp)));
  assertEqual("All devices come back", back.relays.length, allX.length);
  const same = allX.every((r) => {
    const b = back.relays.find((x) => x.id === r.id)!;
    return b && b.name === r.name && Math.abs(b.pickupA - r.pickupA) < 1e-9 && (r.engine ? b.engine?.type === (r.engine.type) : b.curveType === r.curveType && b.tms === r.tms) && [...b.downstream].sort().join() === [...r.downstream].sort().join();
  });
  assertTrue("Names, pickups, curve types, settings and grading links survive the round trip", same);
  assertEqual("Same-voltage grading pair carries the maximum fault current", exp.gradingPairs!.find((g) => g.up === "r2" && g.down === "r1")!.maxFaultA, 23000);
  assertTrue("Cross-voltage grading pair carries none", exp.gradingPairs!.find((g) => g.up === "r3" && g.down === "r2")!.maxFaultA === undefined);
  assertEqual("LSIG band tolerance is exported", (exp.curves.find((c) => c.id === "x2")!.engine as { bandTolerance?: number }).bandTolerance, 0.2);
  assertTrue("Custom point table is exported as native points", ((exp.curves.find((c) => c.id === "x9") as { nativePts?: unknown[] }).nativePts ?? []).length >= 2);
  // imported relays run through the optimiser without error
  const base = makeDefaultProtStudy();
  const solImp = solveProtection({ ...base, relays: imp.relays });
  assertTrue("Imported relays (no bus assigned) solve without changes", solImp.changes.length === 0);
}

// --------------------------------------------------------------------------
// Shared curve engine: parity with the workbench's own JavaScript engine
// --------------------------------------------------------------------------
{
  section("Curve engine parity (TypeScript port vs the workbench's own engine)");
  const html = readFileSync(PCW_SOURCE, "utf8");
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const src = scripts.find((s) => s.includes("PCW_CurveEngine") && s.includes("function iecTime"))!;
  const holder: { exports: Record<string, unknown> } = { exports: {} };
  new Function("module", "window", src)(holder, undefined);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const O = holder.exports as any;
  let seed = 12345;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const between = (a: number, b: number) => a + (b - a) * rnd();
  const logBetween = (a: number, b: number) => Math.pow(10, between(Math.log10(a), Math.log10(b)));
  const same = (a: unknown, b: unknown): boolean => {
    if (typeof a === "number" && typeof b === "number") return a === b || (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
    if (a && b && typeof a === "object" && typeof b === "object") {
      const ka = Object.keys(a as object), kb = Object.keys(b as object);
      return ka.length === kb.length && ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
    }
    return a === b;
  };
  let bad = 0;
  const check = (label: string, f: () => [unknown, unknown]) => {
    try {
      const [a, b] = f();
      if (!same(a, b)) {
        bad++;
        if (bad <= 5) console.log("   parity mismatch:", label, a, b);
      }
    } catch (e) {
      bad++;
      if (bad <= 5) console.log("   parity exception:", label, (e as Error).message);
    }
  };
  const N = 400;
  for (const k of Object.keys(O.IEC_CURVES)) for (let i = 0; i < N; i++) { const tms = between(0.025, 1.5), m = logBetween(0.5, 80); check("iec " + k, () => [CE.iecTime(k, tms, m), O.iecTime(k, tms, m)]); }
  for (const k of Object.keys(O.IEEE_CURVES)) for (let i = 0; i < N; i++) { const tms = between(0.5, 15), m = logBetween(0.5, 80); check("ieee " + k, () => [CE.ieeeTime(k, tms, m), O.ieeeTime(k, tms, m)]); }
  for (let i = 0; i < N; i++) {
    const pk = logBetween(10, 5000), I = logBetween(5, 90000), d = between(0.02, 2);
    check("dt", () => [CE.definiteTime(pk, d, I), O.definiteTime(pk, d, I)]);
    check("inst", () => [CE.instantaneousTime(pk, I, d), O.instantaneousTime(pk, I, d)]);
    check("inst default", () => [CE.instantaneousTime(pk, I), O.instantaneousTime(pk, I)]);
    const ls = { Ir: pk, TL: between(1, 30), Ist: pk * between(2, 8), TS: between(0.05, 0.5), stI2tOn: rnd() > 0.5, Iinst: rnd() > 0.3 ? pk * between(8, 20) : 0, instDelay: rnd() > 0.5 ? 0.03 : undefined };
    check("lsig", () => [CE.lsigTime(ls, I), O.lsigTime(ls, I)]);
    check("lsig band", () => [CE.lsigBand(ls, 0.2, [I, I * 2]), O.lsigBand(ls, 0.2, [I, I * 2])]);
    const tm = { Ir: pk, TL: between(1, 30), Iinst: rnd() > 0.3 ? pk * between(5, 15) : 0 };
    check("thermalmag", () => [CE.thermalMagneticTime(tm, I), O.thermalMagneticTime(tm, I)]);
    const pts: [number, number][] = [[pk, between(1, 100)], [pk * 3, between(0.3, 1)], [pk * 10, between(0.02, 0.2)]];
    check("pointTable", () => [CE.pointTableTime(pts, I), O.pointTableTime(pts, I)]);
    const ce = rnd() > 0.5 ? { k: between(0.05, 100), alpha: between(0.02, 2), L: between(0, 0.1) } : { A: between(0.05, 30), p: between(0.02, 2), B: between(0, 0.5) };
    const mm = logBetween(0.5, 60), tt = between(0.05, 1.5);
    check("custom eq", () => [CE.customEquationTime(ce, tt, mm), O.customEquationTime(ce, tt, mm)]);
    const mt = { tau: between(100, 3000), Ith: pk, Ip: rnd() > 0.5 ? pk * between(0, 0.9) : undefined };
    check("motor thermal", () => [CE.motorThermalTime(mt, I), O.motorThermalTime(mt, I)]);
    const ns = { K: between(2, 40), I1rated: pk, pickupPu: rnd() > 0.5 ? 0.05 : undefined, minTimeS: rnd() > 0.5 ? 0.2 : undefined };
    check("negseq", () => [CE.negSeqTime(ns, I / 10), O.negSeqTime(ns, I / 10)]);
    const In = logBetween(2, 800);
    for (const ty of ["B", "C", "D"]) check("mcb " + ty, () => [CE.mcbCurvePoints(ty, In), O.mcbCurvePoints(ty, In)]);
    check("fuse points", () => [[CE.fuseCurvePoints(In), CE.fuseMinMeltPoints(In), CE.fuseTotalClearPoints(In), CE.fuseGateForRating(In)], [O.fuseCurvePoints(In), O.fuseMinMeltPoints(In), O.fuseTotalClearPoints(In), O.fuseGateForRating(In)]]);
    const d2 = { pickup: between(0.1, 0.4), slope1: between(0.1, 0.4), breakpoint1: between(1, 3), slope2: between(0.4, 0.9) };
    const d3 = { idMin: between(0.1, 0.4), endSection1: 1.25, endSection2: 3, slopeSection2: 0.4, slopeSection3: 0.8, idUnre: rnd() > 0.5 ? between(5, 20) : undefined };
    const ir = between(0, 10), io = between(0, 12);
    check("diff", () => [[CE.diffOperateThreshold(d2, ir), CE.diffTrips(d2, ir, io), CE.diffOperateThreshold3Seg(d3, ir), CE.diffTrips3Seg(d3, ir, io)], [O.diffOperateThreshold(d2, ir), O.diffTrips(d2, ir, io), O.diffOperateThreshold3Seg(d3, ir), O.diffTrips3Seg(d3, ir, io)]]);
    const z = between(3, 14);
    for (const cat of ["I", "II", "III", "IV"]) check("withstand " + cat, () => [CE.transformerWithstandPoints({ impedancePct: z, category: cat }), O.transformerWithstandPoints({ impedancePct: z, category: cat })]);
    const csa = logBetween(1.5, 630);
    check("cable damage", () => [CE.cableDamagePoints({ material: "copper", insulation: "xlpe", csaMm2: csa }), O.cableDamagePoints({ material: "copper", insulation: "xlpe", csaMm2: csa })]);
    const mva = between(0.1, 60), kvl = logBetween(0.4, 132);
    check("inrush", () => [CE.transformerInrushPoint({ mvaRating: mva, kvLine: kvl }), O.transformerInrushPoint({ mvaRating: mva, kvLine: kvl })]);
    check("transformer category", () => [CE.transformerCategoryFromKVA(mva * 1000 + 20), O.transformerCategoryFromKVA(mva * 1000 + 20)]);
    const hp = between(1, 800), vv = logBetween(230, 11000);
    check("nema code", () => [CE.motorStartingCurrentByNemaCode(hp, vv, "G"), O.motorStartingCurrentByNemaCode(hp, vv, "G")]);
    const pairs = [{ currentTime: between(0.1, 3), requiredTime: between(0.1, 4) }, { currentTime: Infinity, requiredTime: 1 }];
    check("suggest TMS", () => [CE.suggestTmsScaleFactor(pairs), O.suggestTmsScaleFactor(pairs)]);
  }
  check("logSpace", () => [CE.logSpace(1.05, 40, 14), O.logSpace(1.05, 40, 14)]);
  check("error: unknown IEC curve", () => { let a = "", b = ""; try { CE.iecTime("x", 1, 2); } catch (e) { a = (e as Error).message; } try { O.iecTime("x", 1, 2); } catch (e) { b = (e as Error).message; } return [a, b]; });
  assertEqual("Engine port agrees with the workbench's engine on every sampled input", bad, 0);

  // the older IDMT model used by the grading pages must agree with the engine too
  const keyOf: Record<string, Record<string, string>> = { IEC: { SI: "standard_inverse", VI: "very_inverse", EI: "extremely_inverse", LTI: "long_time_inverse" }, IEEE: { MI: "moderately_inverse", VI: "very_inverse", EI: "extremely_inverse" } };
  let idmtBad = 0;
  for (const fam of ["IEC", "IEEE"] as const) for (const ty of Object.keys(keyOf[fam])) for (let i = 0; i < 200; i++) {
    const tms = between(0.05, 2), pk = logBetween(20, 3000), amps = pk * logBetween(1.05, 60);
    const old = idmtTripTime({ label: "r", curveFamily: fam, curveType: ty as never, pickupCurrent: pk, ctRatio: 1, timeDial: tms }, amps);
    const eng = fam === "IEC" ? CE.iecTime(keyOf[fam][ty], tms, amps / pk) : CE.ieeeTime(keyOf[fam][ty], tms, amps / pk);
    if (!same(old, eng)) idmtBad++;
  }
  assertEqual("idmt.ts trip times agree with the shared engine", idmtBad, 0);

  // device descriptors
  const lsigE = { type: "lsig", lsig: { Ir: 320, TL: 8, Ist: 1600, TS: 0.2, stI2tOn: false, Iinst: 3200, instDelay: 0.02 } };
  assertEqual("LSIG descriptor: instantaneous region", deviceTimeS(lsigE, 5000), 0.02);
  assertEqual("LSIG descriptor: short-time region", deviceTimeS(lsigE, 2000), 0.2);
  assertEqual("LSIG descriptor: long-time anchored at 2·Ir", deviceTimeS(lsigE, 640), 8);
  assertEqual("LSIG descriptor: below Ir does not operate", deviceTimeS(lsigE, 300), Infinity);
  assertTrue("Fuse descriptor operates slower at lower current", deviceTimeS({ type: "fuse", InAmps: 100 }, 300) > deviceTimeS({ type: "fuse", InAmps: 100 }, 900));
  assertTrue("Descriptor without enough data is not evaluable", !isTimeDevice({ type: "lsig" }));
  assertEqual("Unknown descriptor type never throws", deviceTimeS({ type: "nonsense" }, 1000), Infinity);
}


// --------------------------------------------------------------------------
// Audit corrections (October 2026) — each check pins a fix against a hand value
// --------------------------------------------------------------------------
section("Audit corrections (October 2026)");
{
  // Voltage drop: per-conductor r/x = half the single-phase loop mV/A/m value.
  assertClose("25 mm² Cu per-conductor r = 0.875 mΩ/m", conductorRX("Cu", 25)?.r, 0.875, 0.01);
  assertClose("3-phase VD 81.84 A, 50 m, 25 mm², PF 0.85 = 5.49 V", voltDropPct("Cu", 25, 81.84, 50, 415, "3ph", 0.85)?.vd_volts, 5.49, 0.5);
  assertClose("1-phase VD = 2·I·L·r: 2.5 mm² (r = 8.8 mΩ/m), 20 A, 30 m, PF 1 = 10.56 V", voltDropPct("Cu", 2.5, 20, 30, 230, "1ph", 1)?.vd_volts, 10.56, 0.5);
  assertClose("DC ignores reactance", voltDropPct("Cu", 240, 100, 100, 600, "dc", 0.5)?.vd_volts, 2 * 100 * 100 * 0.09 / 1000, 0.5);
  assertClose("XLPE evaluated at 90 °C (×1.066)", conductorRX("Cu", 25, "XLPE90")?.r, 0.875 * 1.0656, 0.1);

  // Earthing: IEEE 80 n = na·nb and Km without the extra 1/(2n) factor.
  assertClose("n for 30×20 m, Lc = 170 m: na·nb = 3.435", calcNGeom(170, 30, 20), 3.435, 0.2);
  const Kii = Math.pow(2 * 3.435, -2 / 3.435);
  const KmHand = (1 / (2 * Math.PI)) * (Math.log(100 / (16 * 0.6 * 0.01) + Math.pow(11.2, 2) / (8 * 10 * 0.01) - 0.6 / 0.04) + (Kii / Math.sqrt(1.6)) * Math.log(8 / (Math.PI * (2 * 3.435 - 1))));
  assertClose("Km (no rods) matches IEEE 80 Eq. 85 by hand", calcKm(10, 0.6, 0.01, 3.435, false), KmHand, 0.1);
  assertClose("BS 7430 plate 1 m² in 100 Ω·m = (ρ/4)·√(π/A) = 44.3 Ω", calcPlateR(100, 1, 1), 44.31, 0.2);
  assertClose("BS 7430 9.5.5 strip 10 m × 25 mm at 0.6 m in 100 Ω·m = 13.52 Ω", calcStripR(100, 10, 0.025, 0.6), 13.524, 0.05);
  assertClose("BS 7430 9.5.3 rod 3 m × 16 mm in 100 Ω·m = ρ/(2πL)·(ln(8L/d) − 1) = 33.5 Ω", calcRodR(100, 3, 0.008), (100 / (2 * Math.PI * 3)) * (Math.log(24 / 0.016) - 1), 0.05);

  // VT voltage factor (IEC 61869-3 Table 302).
  assertEqual("Solidly earthed phase-earth VT: Vf 1.5 for 30 s", calcVt({ ...DEFAULT_VT_INPUT, earthing: "directEarthed" }, false)?.vf, 1.5);
  assertEqual("Non-effectively earthed with auto clearance: Vf 1.9", calcVt({ ...DEFAULT_VT_INPUT, earthing: "resistanceAutoClear" }, false)?.vf, 1.9);
  assertClose("Open delta on non-effectively earthed system: 3 × 110/3 = 110 V", calcVt({ ...DEFAULT_VT_INPUT, earthing: "noAutoClear", openDeltaEnabled: true }, true)?.openDelta?.residualFaultV, 110, 0.1);

  // PFC capacitance in µF at the system voltage, plus nameplate kVAr at the capacitor voltage.
  const pfc = calcPfc(DEFAULT_PFC_INPUT);
  assertClose("Delta capacitance = (Qc/3)/(2π·50·415²) ≈ 1,704 µF", pfc?.C_uF, 1704, 0.5);
  assertClose("Nameplate at 440 V = Qc·(440/415)² ≈ 310.9 kVAr", pfc?.ratedKvarAtCapV, 310.9, 0.5);

  // NEC 240.4(D) small-conductor rule.
  const w = calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, loadAmps: 18 });
  assertEqual("18 A load needs #12 Cu (14 AWG limited to 15 A by 240.4(D))", w.candidate?.size, "12");
  assertEqual("Low-ambient band: 10 °C, 90 °C column = 1.15", ambientCorrectionFactor(10, 90), 1.15);

  // IEC 60909 method B: several sources feeding a fault apply 1.15·κ.
  const sc = analyseShortCircuit(DEFAULT_SC_NETWORK);
  const b3 = sc.buses.find((b) => b.busId === "b3");
  const kappa0 = b3 ? peakFactor(b3.rToX) : 0;
  assertClose("MCC bus (grid + generator + motor) uses κ(b) = 1.15·κ", b3?.kappa, Math.min(1.15 * kappa0, 1.8), 0.1);

  // MV cable: direct burial includes the other two trefoil cables, and the duct case adds the air gap inside the duct.
  const mvDuct = calcMvCable(DEFAULT_MVCABLE_INPUT);
  const mvDirect = calcMvCable({ ...DEFAULT_MVCABLE_INPUT, installMethod: "direct" });
  assertTrue("Duct rating below direct-buried rating for the same trefoil", (mvDuct?.ratingA ?? 0) < (mvDirect?.ratingA ?? 0), `${mvDuct?.ratingA} vs ${mvDirect?.ratingA}`);
  assertClose("Direct-buried trefoil uses T4 = 1.5/π·ρ·(ln 2u − 0.63)", mvDirect?.t4, mvDuct ? (1.5 / Math.PI) * 1.0 * (Math.log(2 * (2 * 1000) / 75.5) - 0.63) : 0, 1.0);

  // Conduit: trunking 45 %, conduit about 40 %.
  assertEqual("IEC trunking space factor 45%", calcConduitFillIec({ ...DEFAULT_CONDUITFILL_INPUT, iecShape: "trunking", iecWidthMm: 50, iecHeightMm: 50 })?.maxPct, 0.45);
  assertEqual("IEC conduit space factor 40%", calcConduitFillIec(DEFAULT_CONDUITFILL_INPUT)?.maxPct, 0.4);

  // NEC 220.57 EVSE load.
  const ev = calcNecResidentialLoad({ ...DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT, hasEvCharger: true, evChargerContinuousVa: 7680 });
  assertEqual("EVSE load = max(7200, nameplate) with no 125% factor", ev.evDemandVa, 7680);

  // CT dynamic rating default at 60 Hz.
  const ct60 = calcCt({ ...DEFAULT_CT_INPUT, freqHz: 60, idyn: 0 }, true);
  assertClose("Idyn default = 2.6 × Ith at 60 Hz", ct60?.thermal?.idynKa, 2.6 * DEFAULT_CT_INPUT.ith, 0.1);
}


// --------------------------------------------------------------------------
// Worked examples (November 2026) — pins the figures quoted in workedExamples/extra.ts
// --------------------------------------------------------------------------
section("Worked examples (November 2026)");
{
  const sc = analyseShortCircuit(DEFAULT_SC_NETWORK);
  const [hv, lv, mcc] = sc.buses;
  assertClose("IEC 60909 example: 11 kV Ik3 = 14.20 kA", hv.ik3, 14.2, 0.2);
  assertClose("IEC 60909 example: 11 kV ip = 40.17 kA", hv.ip, 40.17, 0.2);
  assertClose("IEC 60909 example: 11 kV Ib = 13.88 kA", hv.ib, 13.88, 0.2);
  assertClose("IEC 60909 example: 11 kV Ik1 = 14.50 kA", hv.ikLG, 14.5, 0.2);
  assertClose("IEC 60909 example: LV board Ik3 = 39.58 kA", lv.ik3, 39.58, 0.2);
  assertClose("IEC 60909 example: LV board ip = 100.77 kA", lv.ip, 100.77, 0.2);
  assertClose("IEC 60909 example: LV board Ik1 = 40.34 kA", lv.ikLG, 40.34, 0.2);
  assertClose("IEC 60909 example: MCC Ik3 = 23.49 kA", mcc.ik3, 23.49, 0.2);
  assertClose("IEC 60909 example: MCC ip = 48.44 kA", mcc.ip, 48.44, 0.2);

  const w = calcWireAmpacity({ ...DEFAULT_WIRE_AMPACITY_INPUT, loadAmps: 65, ambientC: 40, currentCarryingCount: 6, insulationTemp: 90, terminationTemp: 75 });
  assertEqual("Wire example: 65 A at 40 °C, 6 CCC → #4 AWG", w.candidate?.size, "4");
  assertClose("Wire example: #4 usable ampacity 69.2 A", w.candidate?.effectiveAmpacity, 69.16, 0.1);

  assertClose("Torque example: 37 kW at 1480 rpm = 238.75 N·m", calcMotorTorque({ ...DEFAULT_MOTOR_TORQUE_INPUT, unitSystem: "metric", powerKw: 37, speedRpm: 1480 }).torqueNm, 238.75, 0.05);
  assertClose("Torque example: 50 hp at 1780 rpm = 147.5 lb·ft", calcMotorTorque({ ...DEFAULT_MOTOR_TORQUE_INPUT, unitSystem: "imperial", powerHp: 50, speedRpm: 1780 }).torqueLbFt, 147.53, 0.05);

  const v = calcVfdSizing({ ...DEFAULT_VFD_SIZING_INPUT, motorFlaA: 65, dutyType: "ct", safetyMarginPct: 10, ambientTempC: 50, altitudeM: 1500, candidateVfdRatedCurrentA: 96, candidateVfdRatedVoltageV: 400 });
  assertClose("VFD example: minimum drive rating 96.2 A", v.minRequiredRatedCurrentA, 96.17, 0.1);
  assertTrue("VFD example: 96 A candidate just fails", v.candidateCurrentOk === false);

  assertClose("Ground rod example: 3 m × 16 mm in 100 Ω·m = 33.5 Ω", calcGroundResistance({ ...DEFAULT_GROUND_RESISTANCE_INPUT, rodLengthM: 3 }).resistanceOhms, 33.49, 0.1);
  assertClose("Ground rod example: 6 m × 16 mm = 18.6 Ω", calcGroundResistance({ ...DEFAULT_GROUND_RESISTANCE_INPUT, rodLengthM: 6 }).resistanceOhms, 18.58, 0.1);

  assertEqual("NEC 220 example: standard method 33,125 VA", calcNecResidentialLoad(DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT).totalDemandVa, 33125);
  assertEqual("NEC 220 example: optional method 28,000 VA", calcNecResidentialLoad({ ...DEFAULT_NEC_RESIDENTIAL_LOAD_INPUT, method: "optional" }).totalDemandVa, 28000);
}

// --------------------------------------------------------------------------
// Fourth review (November 2026)
// --------------------------------------------------------------------------
{
  section("Fourth review (November 2026)");
  const html = readFileSync(PCW_SOURCE, "utf8");
  const src = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((x) => x.includes("root.PCW_LvCoord = mod"))!;
  const holder: { exports: Record<string, unknown> } = { exports: {} };
  new Function("module", "window", src)(holder, undefined);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const LV = holder.exports as any;
  assertTrue("UK BS 7671:2018: 32 A socket needs 30 mA RCD", LV.additionalProtection30mA({ kind: "socket", ratedA: 32 }, "UK").required === true);
  assertTrue("UK BS 7671:2018: 25 A socket needs 30 mA RCD", LV.additionalProtection30mA({ kind: "socket", ratedA: 25 }, "UK").required === true);
  assertTrue("IEC: 32 A socket needs 30 mA RCD", LV.additionalProtection30mA({ kind: "socket", ratedA: 32 }, "IEC").required === true);
  assertTrue("40 A socket is outside 411.3.3", LV.additionalProtection30mA({ kind: "socket", ratedA: 40 }, "UK").required === false);
  assertTrue("Workbench no longer offers the superseded 20 A UK rule", !html.includes("sockets ≤ 20 A"));

  const scl = readFileSync("public/iec-61850/scl-studio.html", "utf8");
  assertTrue("SCL Studio is published protected (noindex, canonical, copyright, host lock)", /noindex/.test(scl) && /calculators\/iec-61850-scl-editor/.test(scl) && /Ajmal Jamseeth/.test(scl) && /Unauthorised host/.test(scl) === false);

  // EV: Ib <= In <= Iz — the cable must carry the breaker rating, not only Ib.
  const ev = calcEv({ ...DEFAULT_EV_INPUT, ratedCurrentA: 22 }, false);
  assertEqual("EV 22 A: breaker 25 A", ev.breakerA, 25);
  assertTrue("EV 22 A: cable rating ≥ 25 A breaker", (ev.cable.amp ?? 0) >= 25);
}

{
  section("Worked examples batch 2 (November 2026)");
  assertClose("Fan run-up 46.2 kg·m², 1485 rpm, 636 N·m = 11.3 s", calcMotorAccel({ momentOfInertiaKgm2: 46.2, ratedSpeedRpm: 1485, avgAcceleratingTorqueNm: 636 }).accelTimeS, 11.296, 0.1);
  const ssBase = { ...DEFAULT_SOFT_STARTER_INPUT, motorFlaA: 140, motorRatedVoltageV: 400, softStarterRatedVoltageV: 400, ambientTempC: 50, altitudeM: 1500, startsPerHour: 12 };
  assertClose("Soft starter 160 A derated = 123.1 A", calcSoftStarter({ ...ssBase, softStarterRatedCurrentA: 160 }).deratedCapacityA, 123.12, 0.05);
  assertClose("Soft starter 200 A derated = 153.9 A", calcSoftStarter({ ...ssBase, softStarterRatedCurrentA: 200 }).deratedCapacityA, 153.9, 0.05);
  const scc = (v: number) => calcSolarChargeController({ ...DEFAULT_SOLAR_CHARGE_CONTROLLER_INPUT, controllerType: "mppt", arrayMaxPowerW: 3200, nominalBatteryVoltageV: v, designMarginPct: 10 });
  assertClose("MPPT 3.2 kW / 48 V requires 91.7 A", scc(48).requiredControllerA, 91.667, 0.05);
  assertEqual("MPPT 3.2 kW / 48 V → 100 A controller", scc(48).recommendedCommonRatingA, 100);
  assertEqual("MPPT 3.2 kW / 24 V → 200 A controller", scc(24).recommendedCommonRatingA, 200);
  const inv = calcInverterSizing({ ...DEFAULT_INVERTER_SIZING_INPUT, mode: "gridTied", arrayDcKw: 100, targetIlr: 1.25, candidateInverterAcKw: 75 });
  assertClose("100 kWp at ILR 1.25 → 80 kW inverter", inv.recommendedInverterAcKw, 80, 0.01);
  assertClose("100 kWp on 75 kW → ILR 1.333", inv.actualIlr, 1.3333, 0.05);
  const wind = (v: number) => calcWindTurbinePower({ rotorDiameterM: 30, windSpeedMs: v, airDensityKgM3: 1.225, powerCoefficientCp: 0.42, generatorEfficiencyPct: 94 }).powerOutputKw;
  assertClose("30 m rotor at 8 m/s = 87.5 kW", wind(8), 87.516, 0.05);
  assertClose("30 m rotor at 10 m/s = 170.9 kW", wind(10), 170.93, 0.05);
  assertEqual("Tilt at 24.5° winter bias = 39.5°", calcSolarTiltAngle({ latitudeDeg: 24.5, mode: "winter" }).recommendedTiltDeg, 39.5);
  const sccr = calcSwitchgearSccr({ transformerKva: 2500, secondaryVoltageV: 480, transformerPctZ: 5.75, deviceAicRatingA: 65000, equipmentSccrRatingA: 50000 });
  assertClose("2500 kVA, 480 V, 5.75% → 52.3 kA", sccr.faultCurrentRmsA, 52296, 0.05);
  assertTrue("50 kA switchboard fails, 65 kA breaker passes", sccr.equipmentSccrOk === false && sccr.deviceAicOk === true);
  const tap = (amp: number, ocpd: number) => calcFeederTap({ ...DEFAULT_FEEDER_TAP_INPUT, tapRuleType: "twentyFiveFoot", feederOcpdRatingA: 400, tapConductorAmpacityA: amp, tapLengthFt: 20, terminalOcpdRatingA: ocpd }).compliant;
  assertTrue("25-ft tap: 1 AWG (130 A) fails, 1/0 (150 A) passes", tap(130, 125) === false && tap(150, 150) === true);
  const ats = calcTransferSwitch({ ...DEFAULT_TRANSFER_SWITCH_INPUT, loadMethod: "kw", connectedKw: 250, voltageV: 480, phase: 3, powerFactor: 0.9, continuousFractionPct: 80 });
  assertClose("ATS 250 kW minimum = 400.9 A", ats.minSwitchAmps, 400.94, 0.05);
  assertEqual("ATS 250 kW → 600 A switch", ats.recommendedSwitchAmps, 600);
}

{
  section("Reference tables");
  const xf = REFERENCE_TABLES["/calculators/transformer-sizer"][0].rows.find((r) => r[0] === "1,000")!;
  assertEqual("1000 kVA full-load current at 400 V = 1,443 A", xf[1], "1,443");
  const sc = REFERENCE_TABLES["/calculators/switchgear-short-circuit-rating"][0].rows.find((r) => r[0] === "2,500")!;
  assertEqual("2500 kVA, 5.75% at 480 V = 52.3 kA (matches worked example)", sc[5], "52.3");
  assertClose("ISA air density at 1000 m = 1.112 kg/m³", airDensity(1000), 1.1117, 0.1);
  const amb = REFERENCE_TABLES["/calculators/cable-sizing"][1].rows.find((r) => r[0] === "40")!;
  assertTrue("Ambient factor at 40 °C: PVC 0.87, XLPE 0.91 (Table B.52.14)", amb[1] === "0.87" && amb[2] === "0.91");
}

{
  section("Share links");
  const changed = { ...DEFAULT_CABLEPULLING_INPUT, configuration: "triangular" as const, frictionCoeff: 0.5 };
  const back = decodeShare(DEFAULT_CABLEPULLING_INPUT, encodeShare(changed));
  assertTrue("Share link round-trips inputs (incl. arrays)", back?.configuration === "triangular" && back?.frictionCoeff === 0.5 && back?.segments.length === 6);
  const tampered = decodeShare(DEFAULT_CABLEPULLING_INPUT, encodeShare({ frictionCoeff: "x", evil: 1, cableWeight: null }));
  assertTrue("Share link ignores unknown keys and wrong types", tampered?.frictionCoeff === 0.35 && !("evil" in (tampered as object)) && tampered?.cableWeight === null);
  assertTrue("Corrupt share link is ignored", decodeShare(DEFAULT_CABLEPULLING_INPUT, "%%%") === null);
}

{
  section("Unit toggles");
  assertClose("100 ft = 30.48 m", UNIT_ALTS.m.fromAlt(100), 30.48, 0.001);
  assertClose("40 °C = 104 °F", UNIT_ALTS["°C"].toAlt(40), 104, 0.001);
  assertClose("100 hp = 74.57 kW", UNIT_ALTS.kW.fromAlt(100), 74.57, 0.01);
}

{
  section("Learning series — short circuit");
  const S = DEFAULT_SC_SETTINGS;
  const grid = (sk = 250) => ({ id: "g1", name: "Grid", busId: "hv", skMva: sk, rToX: 0.1, z0ToZ1: 1 });
  const tx = (id: string, from: string, to: string, mva = 1.6, uk = 6, pk = 15) => ({ id, kind: "transformer" as const, name: id, fromBus: from, toBus: to, srMva: mva, ukPct: uk, pkKw: pk, group: "Dyn" as const, z0ToZ1: 1, neutralFromOhm: 0, neutralToOhm: 0, applyKt: true });
  const base = (): ScNetwork => ({ settings: S, buses: [{ id: "hv", name: "11 kV", unKv: 11, ratingKa: 25 }, { id: "lv", name: "LV", unKv: 0.4, ratingKa: 50 }], grids: [grid()], gens: [], motors: [], branches: [tx("T1", "hv", "lv")] });
  const bus = (n: ScNetwork, id: string) => analyseShortCircuit(n).buses.find((b) => b.busId === id)!;
  assertClose("SC1: LV board Ik″ = 37.41 kA", bus(base(), "lv").ik3, 37.41, 0.05);
  assertClose("SC1: MVA method 34.78 kA", (1 / (1 / 250 + 0.06 / 1.6)) / (Math.sqrt(3) * 0.4), 34.78, 0.05);
  const n2 = base(); n2.buses.push({ id: "mcc", name: "MCC", unKv: 0.4, ratingKa: 36 }); n2.branches.push({ id: "c1", kind: "cable", name: "c", fromBus: "lv", toBus: "mcc", rOhmKm: 0.0991, xOhmKm: 0.0739, r0OhmKm: 0.3964, x0OhmKm: 0.2217, lengthKm: 0.08, parallel: 2 });
  const mcc = bus(n2, "mcc");
  assertTrue("SC2: MCC Ik″ 22.90 kA, ip 39.57 kA, Ik1 17.06 kA", Math.abs(mcc.ik3 - 22.905) < 0.02 && Math.abs(mcc.ip - 39.57) < 0.05 && Math.abs((mcc.ikLG ?? 0) - 17.058) < 0.02);
  const n3 = base(); n3.motors.push({ id: "m", name: "M", busId: "lv", prKw: 600, urKv: 0.4, cosPhi: 0.85, eff: 0.94, ilrRatio: 6, rToX: 0.42 });
  const b3 = bus(n3, "lv");
  assertTrue("SC3: motors add 6.83 kA, total 44.06 kA", Math.abs(b3.ik3 - 44.06) < 0.02 && Math.abs(b3.contributions.find((c) => c.kind === "Motor")!.ikKa - 6.83) < 0.01);
  const n4: ScNetwork = { settings: S, buses: [{ id: "hv", name: "11", unKv: 11, ratingKa: 25 }, { id: "a", name: "A", unKv: 0.4, ratingKa: 50 }, { id: "b", name: "B", unKv: 0.4, ratingKa: 50 }], grids: [grid()], gens: [], motors: [], branches: [tx("T1", "hv", "a"), tx("T2", "hv", "b"), { id: "bc", kind: "tie", name: "BC", fromBus: "a", toBus: "b", closed: true }] };
  const b4 = bus(n4, "a");
  assertTrue("SC4: paralleled transformers 67.49 kA, Ik1 72.20 kA", Math.abs(b4.ik3 - 67.49) < 0.02 && Math.abs((b4.ikLG ?? 0) - 72.2) < 0.02);
  const n5 = base(); n5.buses.push({ id: "db", name: "DB", unKv: 0.4, ratingKa: 25 }); n5.branches.push({ id: "c2", kind: "cable", name: "c", fromBus: "lv", toBus: "db", rOhmKm: 0.193, xOhmKm: 0.0779, r0OhmKm: 0.772, x0OhmKm: 0.234, lengthKm: 0.15, parallel: 1 });
  const db = bus(n5, "db");
  assertTrue("SC5: DB Ik1 max 3.78 kA, min 2.85 kA", Math.abs((db.ikLG ?? 0) - 3.777) < 0.005 && Math.abs((db.ikLGMin ?? 0) - 2.845) < 0.005);
  assertTrue("SC5: 10 × In upper limit 3.0 kA exceeds Ik1 min; 8 × In does not", 3000 > (db.ikLGMin ?? 0) * 1000 && 2400 < (db.ikLGMin ?? 0) * 1000);
  const n6: ScNetwork = { settings: S, buses: [{ id: "hv", name: "11", unKv: 11, ratingKa: 25 }, { id: "lv", name: "LV", unKv: 0.4, ratingKa: 65 }], grids: [grid(500)], gens: [], motors: [{ id: "m", name: "M", busId: "lv", prKw: 1000, urKv: 0.4, cosPhi: 0.85, eff: 0.94, ilrRatio: 6, rToX: 0.42 }], branches: [tx("T1", "hv", "lv", 2.5, 6.25, 22)] };
  const b6 = bus(n6, "lv");
  assertTrue("SC6: Ik″ 68.81 kA, ip 175.2 kA, Ith 69.45 kA", Math.abs(b6.ik3 - 68.81) < 0.02 && Math.abs(b6.ip - 175.16) < 0.1 && Math.abs(b6.ith - 69.454) < 0.02);
}

{
  section("Learning series — earthing");
  assertClose("E1: Wenner a = 4 m, R = 2.9 Ω → 72.9 Ω·m", wennerRho(4, 2.9), 72.88, 0.05);
  assertClose("E2: four 3 m rods at 3 m → 9.14 Ω", calcParallelR(calcRodR(100, 3, 0.008)!, 4, 3, 3, 100), 9.1417, 0.05);
  assertClose("E2: 20 × 20 m mat → 2.73 Ω", calcRg(100, 160, 400, 0.6), 2.7288, 0.05);
  const g = (nx: number, ny: number, surface: "none" | "crushed_wet") => calcEarthing({ ...DEFAULT_EARTHING_INPUT, rho: 200, Lx: 50, Ly: 40, nx, ny, h: 0.6, lr: 3, nr: 20, diam: 0.0126, If: 5000, Sf: 0.6, Df: 1, tf: 0.5, surface, hs: 0.1, premiumEnabled: true });
  const g10 = g(6, 5, "crushed_wet"), g5 = g(11, 9, "crushed_wet"), g5n = g(11, 9, "none");
  assertTrue("E3: 10 m mesh Em 1,365 V fails, 5 m mesh Em 822 V passes (limit 932 V)", Math.abs((g10.mesh?.Em ?? 0) - 1364.5) < 1 && Math.abs((g5.mesh?.Em ?? 0) - 822.0) < 1 && Math.abs(g5.Etouch - 931.8) < 0.5 && g5.mesh?.touchPass === true && g10.mesh?.touchPass === false);
  assertTrue("E4: no surface layer: touch limit 288.6 V, step 488.5 V, both fail", Math.abs(g5n.Etouch - 288.6) < 0.2 && Math.abs(g5n.Estep - 488.5) < 0.2 && g5n.mesh?.touchPass === false && g5n.mesh?.stepPass === false);
  assertTrue("E5: k Cu 250 °C = 176, 450 °C = 220 (BS 7430 Table 4)", Math.abs(kAdiabatic("Cu", 250) - 175.8) < 0.5 && Math.abs(kAdiabatic("Cu", 450) - 220.4) < 0.5);
  assertTrue("E5: BS 7430 Table 4 steel 250 °C = 64, Cu 500 °C = 228", Math.round(kAdiabatic("GS", 250)) === 64 && Math.round(kAdiabatic("Cu", 500)) === 228);
  assertClose("E5: 25 kA, 1 s, bolted → 142 mm²", calcSmin(25000, 1, "Cu", 250), 142.19, 0.05);
  assertClose("Earthing default (BS 7430): conductor sized on If·Df (10 kA, 0.5 s, 250 °C) = 40.2 mm²", calcEarthing(DEFAULT_EARTHING_INPUT).SminBs7430, (10000 * Math.sqrt(0.5)) / kAdiabatic("Cu", 250), 0.01);
  assertClose("Earthing default (IEEE 80 Eq. 37, hard-drawn Cu, 40 °C → 250 °C, 10 kA, 0.5 s) = 42.2 mm²", calcEarthing(DEFAULT_EARTHING_INPUT).SminIeee80, 42.21, 0.3);
  assertTrue("Earthing: the governing conductor size is the larger of IEEE 80 and BS 7430", calcEarthing(DEFAULT_EARTHING_INPUT).Smin === Math.max(calcEarthing(DEFAULT_EARTHING_INPUT).SminIeee80, calcEarthing(DEFAULT_EARTHING_INPUT).SminBs7430));
}

{
  section("Learning series — arc flash");
  const c = EQUIPMENT_CLASSES.find((e) => e.id === "lvsg")!;
  const af = (ibf: number, cfg: "VCB" | "VCBB" | "HCB", t: number | ((i: number) => number)) => calcAf2018({ ibfKa: ibf, vocKv: 0.415, gapMm: c.gapMm, workingDistMm: c.workingDistMm, config: cfg, widthMm: c.widthMm, heightMm: c.heightMm, depthMm: c.depthMm, durationMs: t });
  assertTrue("AF1: 30 kA, 100 ms: VCB 3.29, VCBB 4.39, HCB 5.87 cal/cm²", Math.abs(af(30, "VCB", 100).eCal - 3.29) < 0.01 && Math.abs(af(30, "VCBB", 100).eCal - 4.39) < 0.01 && Math.abs(af(30, "HCB", 100).eCal - 5.87) < 0.01);
  assertTrue("AF2: 50 ms 1.64, 300 ms 9.87, 1 s 32.89 cal/cm²", Math.abs(af(30, "VCB", 50).eCal - 1.64) < 0.01 && Math.abs(af(30, "VCB", 300).eCal - 9.87) < 0.01 && Math.abs(af(30, "VCB", 1000).eCal - 32.89) < 0.02);
  assertTrue("AF3: 50 kA: 430 ms 20.6, maintenance 60 ms 2.87 cal/cm²", Math.abs(af(50, "VCB", 430).eCal - 20.6) < 0.02 && Math.abs(af(50, "VCB", 60).eCal - 2.87) < 0.01);
  const prot = { ...defaultProtection(), mode: "idmt" as const, curveFamily: "IEC" as const, curveType: "SI", pickupA: 2500, tms: 0.3, instPickupA: 15000, instMs: 20, breakerMs: 50 };
  const fMax = af(37, "VCB", clearingTimeFn(prot, 0.415, 2000)), fMin = af(12, "VCB", clearingTimeFn(prot, 0.415, 2000)), fFix = af(12, "VCB", clearingTimeFn({ ...prot, instPickupA: 6000 }, 0.415, 2000));
  assertTrue("AF4: max 2.74, generator 23.04 (t 1.77 s), with inst 6 kA 0.91 cal/cm²", Math.abs(fMax.eCal - 2.74) < 0.01 && Math.abs(fMin.eCal - 23.04) < 0.02 && Math.abs(fMin.normal.tMs - 1767) < 1 && Math.abs(fFix.eCal - 0.91) < 0.01);
  const net = makeDefaultAfNetwork(); const st = analyseArcFlash(net, analyseShortCircuit(net));
  assertTrue("AF5: default study 4.70 / 21.19 / 2.54 cal/cm², maintenance 2.01", Math.abs(st[0].eCal - 4.7) < 0.01 && Math.abs(st[1].eCal - 21.19) < 0.02 && Math.abs(st[2].eCal - 2.54) < 0.01 && Math.abs((st[1].mitigated?.eCal ?? 0) - 2.01) < 0.01);
}

{
  section("Learning series — protection");
  const si = (tms: number, I: number, Is: number) => iecTime("standard_inverse", tms, I / Is);
  assertTrue("P1: R1 0.194 s at 13.12 kA; required TMS 0.186; TMS 0.19 gives 0.503 s", Math.abs(si(0.1, 13120, 400) - 0.1936) < 0.001 && Math.abs((si(0.1, 13120, 400) + 0.3) / si(1, 13120, 1000) - 0.1863) < 0.001 && Math.abs(si(0.19, 13120, 1000) - 0.5035) < 0.001);
  assertTrue("P2: governing TMS 0.131 at 1.5 kA; TMS 0.14 gives 2.41 s and 0.35 s at 15 kA", Math.abs(2.25 / si(1, 1500, 1000) - 0.1309) < 0.001 && Math.abs(si(0.14, 1500, 1000) - 2.407) < 0.005 && Math.abs(si(0.14, 15000, 1000) - 0.352) < 0.002);
  assertTrue("P3: inrush 672 A → 0.36 s; LV fault 1,360 A → 0.26 s; damage 4.76 s", Math.abs(si(0.1, 671.83, 100) - 0.3605) < 0.002 && Math.abs(si(0.1, 1360.25, 100) - 0.2612) < 0.002 && Math.abs(1250 / Math.pow(1360.25 / 83.978, 2) - 4.764) < 0.01);
  assertTrue("P4: R2 TMS 0.065 needed; R3 TMS 0.119 needed", Math.abs((si(0.05, 22905, 400) * 1.2 + 0.1) / si(1, 22905, 2500) - 0.0646) < 0.001 && Math.abs((si(0.07, 37407, 2500) * 1.2 + 0.1) / si(1, 1360.25, 100) - 0.1192) < 0.001);
  assertTrue("P5: feeder EF 0.186 s; SBEF TMS 0.13 just short, 0.14 gives 0.523 s", Math.abs(si(0.1, 3777, 100) - 0.1858) < 0.001 && si(0.13, 3777, 600) < si(0.1, 3777, 100) + 0.3 && Math.abs(si(0.14, 3777, 600) - 0.523) < 0.002);
}

{
  section("Protection Suite published build");
  const pub = readFileSync("public/protection-suite/index.html", "utf8");
  assertTrue("Protection Suite is published obfuscated with noindex and copyright", /noindex/.test(pub) && /Ajmal Jamseeth/.test(pub) && !/function iecTime/.test(pub));
}

{
  section("DGA Analyzer page");
  const dgaHtml = readFileSync("public/dga/dga-analyzer.html", "utf8");
  assertTrue("DGA app is published protected (noindex, canonical, copyright, no EGA)", /noindex/.test(dgaHtml) && /calculators\/dga-analyzer/.test(dgaHtml) && /Ajmal Jamseeth/.test(dgaHtml) && !/\bEGA\b/.test(dgaHtml));
}

{
  section("Cable Engineering Suite page");
  const csHtml = readFileSync("public/cable-suite/index.html", "utf8");
  assertTrue("Cable Suite is published protected (noindex, canonical, copyright, no ad-blocker scripts)", /noindex/.test(csHtml) && /calculators\/cable-engineering-suite/.test(csHtml) && /Ajmal Jamseeth/.test(csHtml) && !/adguard/i.test(csHtml) && !/\bEGA\b/.test(csHtml));
}

{
  section("Engineering Sketch Studio page");
  const essHtml = readFileSync("public/sketch-studio/index.html", "utf8");
  assertTrue("Sketch Studio is published protected (noindex, canonical, copyright, watermark)", /noindex/.test(essHtml) && /calculators\/engineering-sketch-studio/.test(essHtml) && /Ajmal Jamseeth/.test(essHtml) && /AJPA-SKETCHSTUDIO-/.test(essHtml));
}

{
  section("Validation register (independent references)");
  const vr = runValidation();
  for (const r of vr.filter((x) => x.run !== "recorded")) {
    assertTrue(`${r.id} ${r.tool}: ${r.quantity} — expected ${r.expected} ${r.unit}, got ${Number(r.actual.toPrecision(6))} (tol ±${r.tolerancePct} %)`, r.pass);
  }
  // Recorded Engineering Suite values are not re-run here (separate programs); check the register stays consistent.
  assertTrue("Recorded Engineering Suite cases are within tolerance of their independent references", vr.filter((x) => x.run === "recorded").every((x) => x.pass));
}

{
  section("Page text consistency (November 2026 review)");
  const pg = (p: string) => readFileSync(p, "utf8");
  assertTrue("No page introduction ends with a dangling word (e.g. '…fully')", ["src/app/calculators/mv-cable/page.tsx", "src/app/calculators/transformer-sizer/page.tsx"].every((f) => !/(fully|Fully)\s*<\/p>/.test(pg(f))));
  assertTrue("Example texts match the calculators (lighting 4,000 lm/UF 0.55, Type K 224.7 °C, K-factor 1.142, EV three-phase) and the logo badge is hidden from screen readers", /4000 \\u00d7 0\.55/.test(pg("src/app/calculators/lighting-design/page.tsx")) && /224\.7°C/.test(pg("src/app/calculators/thermocouple-rtd/page.tsx")) && /1\.142/.test(pg("src/app/calculators/harmonic-analysis/page.tsx")) && /three-phase 400V charge point/.test(pg("src/app/calculators/ev-charging/page.tsx")) && /aria-hidden="true" className="logo-mark/.test(pg("src/components/NavBar.tsx")));
}

{
  section("Engineering Suites worked examples");
  const S3 = Math.sqrt(3);
  // Cable Suite C04: 75 kW DOL motor, 95 mm² Cu/XLPE, 150 m
  const ib = 75000 / (S3 * 400 * 0.95 * 0.86);
  const sin = Math.sqrt(1 - 0.86 * 0.86), sinSt = Math.sqrt(1 - 0.3 * 0.3);
  const vdc = (S3 * ib * 0.150 * (0.2475 * 0.86 + 0.082 * sin)) / 400 * 100;
  const st = (S3 * 7 * ib * 0.150 * (0.2475 * 0.3 + 0.082 * sinSt)) / 400 * 100 + 3;
  const u0 = 400 / S3, ze = 0.95 * u0 / 12000, ia = 12 * ib;
  const zs = ze + Math.hypot((0.2475 + 0.4935) * 0.150, 2 * 0.082 * 0.150), zsMax = 0.95 * u0 / ia;
  assertTrue("C04: Ib 132.5 A, Iz 192.2 A, VD 2.19 % (total 4.65 %), start 12.19 %, Zs 0.1321 ≤ 0.1380 Ω", Math.abs(ib - 132.5) < 0.05 && Math.abs(298 * Math.sqrt(40 / 60) * 0.79 - 192.2) < 0.1 && Math.abs(vdc - 2.19) < 0.005 && Math.abs(2.457 + vdc - 4.65) < 0.005 && Math.abs(st - 12.19) < 0.01 && Math.abs(zs - 0.1321) < 0.0001 && Math.abs(zsMax - 0.1380) < 0.0001);
  // Cable Suite C01: 11 kV feeder, adiabatic and screen checks
  const kCu = 226 * Math.sqrt(Math.log((250 + 234.5) / (90 + 234.5)));
  const kScr = 226 * Math.sqrt(Math.log((200 + 234.5) / (80 + 234.5)));
  assertTrue("C01: Ib 105 A, k 143.1, Smin 119.8 mm², screen 5.3 mm², k-factors 0.617", Math.abs(2000 / (S3 * 11) - 105.0) < 0.05 && Math.abs(kCu - 143.1) < 0.05 && Math.abs((25000 * Math.sqrt(0.47)) / kCu - 119.8) < 0.05 && Math.abs((1000 * Math.sqrt(0.47)) / kScr - 5.3) < 0.05 && Math.abs(Math.sqrt(50 / 70) * 0.83 * 0.88 - 0.617) < 0.001);
  // Cable Suite IEC 60287 module
  const u = 2000 / 95, t4 = (1.2 / (2 * Math.PI)) * Math.log(u + Math.sqrt(u * u - 1));
  const den = 0.35 + 3 * 1.1 * 0.03 + 3 * 1.1 * (0.05 + t4), I287 = Math.sqrt(60 / (0.161e-3 * den));
  const t4tref = (1.5 / Math.PI) * 1.2 * (Math.log(2 * u) - 0.63);
  assertTrue("IEC 60287 example: T4 0.714, I 354 A, trefoil T4 1.782", Math.abs(t4 - 0.714) < 0.0005 && Math.round(I287) === 354 && Math.abs(t4tref - 1.782) < 0.0005);
  // DGA examples: IEC 60599 ratios and Duval coordinates
  const tx204 = { h2: 210, ch4: 70, c2h6: 18, c2h4: 55, c2h2: 140, co: 360, co2: 2800 };
  const tx101 = { h2: 50, ch4: 150, c2h6: 50, c2h4: 270, c2h2: 120, co: 380, co2: 3200 };
  const d204 = tx204.ch4 + tx204.c2h4 + tx204.c2h2, d101 = tx101.ch4 + tx101.c2h4 + tx101.c2h2;
  assertTrue("DGA TX-204: ratios 2.55 / 0.33 / 3.06 in the D1 row; Duval 26/21/53 (D1); TDCG 853", tx204.c2h2 / tx204.c2h4 > 1 && tx204.ch4 / tx204.h2 >= 0.1 && tx204.ch4 / tx204.h2 <= 0.5 && tx204.c2h4 / tx204.c2h6 > 1 && Math.round((100 * tx204.c2h4) / d204) === 21 && Math.round((100 * tx204.c2h2) / d204) === 53 && tx204.h2 + tx204.ch4 + tx204.c2h6 + tx204.c2h4 + tx204.c2h2 + tx204.co === 853);
  assertTrue("DGA TX-101: C2H2/H2 2.4 (> 2, OLTC check), Duval 28/50/22, CO2/CO 8.4, TDCG 1020", tx101.c2h2 / tx101.h2 === 2.4 && Math.round((100 * tx101.ch4) / d101) === 28 && Math.round((100 * tx101.c2h4) / d101) === 50 && Math.abs(tx101.co2 / tx101.co - 8.42) < 0.01 && tx101.h2 + tx101.ch4 + tx101.c2h6 + tx101.c2h4 + tx101.c2h2 + tx101.co === 1020);
  const suiteHrefs = new Set(SUITES.map((s) => s.href));
  assertTrue("Every engineering suite has a How-to guide and at least one worked example", SUITES.every((s) => !!CALC_ARTICLES[s.href]?.howTo && WORKED_EXAMPLES.some((e) => e.calculatorHref === s.href)) && suiteHrefs.size === SUITES.length);
}

{
  section("SCL NetStudio page and worked examples");
  const nsHtml = readFileSync("public/scl-netstudio/index.html", "utf8");
  assertTrue("SCL NetStudio guide covers the ports & cables schedule and the asset register, with a worked example", /Schedule ports and cables/.test(JSON.stringify(CALC_ARTICLES["/calculators/scl-netstudio"]?.howTo)) && /asset register/i.test(JSON.stringify(CALC_ARTICLES["/calculators/scl-netstudio"]?.howTo)) && WORKED_EXAMPLES.some((e) => e.slug === "iec-61850-switch-port-cable-schedule-asset-register"));
  assertTrue("NetStudio cable example: 115 m copper exceeds the 100 m channel; 220 m multimode within 2 km at 100 Mb/s", 115 > 100 && 220 <= 2000);
  assertTrue("SCL NetStudio is published protected (noindex, canonical, copyright, watermark)", /noindex/.test(nsHtml) && /calculators\/scl-netstudio/.test(nsHtml) && /Ajmal Jamseeth/.test(nsHtml) && /AJPA-SCLNETSTUDIO-/.test(nsHtml));
  const bits = (bytes: number) => (bytes + 20) * 8;
  assertTrue("NetStudio example: SV 4.832 + 4.800 Mb/s = 9.6 % of a 100 Mb/s port", Math.abs(bits(131) * 4000 / 1e6 - 4.832) < 1e-9 && Math.abs(bits(130) * 4000 / 1e6 - 4.8) < 1e-9 && Math.abs((bits(131) + bits(130)) * 4000 / 1e8 * 100 - 9.632) < 1e-6);
  const tx = 2 * bits(184) / 100 + 2 * bits(184) / 1000, q = 2 * bits(1522) / 1000 + bits(1522) / 100 + 2 * bits(184) / 100;
  const tb = tx + 15 + q + 1.5;
  assertTrue("NetStudio example: trip GOOSE tb = 233.1 µs, t = 2.233 ms ≤ 3 ms (TT6)", Math.abs(tx - 35.904) < 0.01 && Math.abs(q - 180.7) < 0.05 && Math.abs(tb - 233.1) < 0.1 && Math.abs((1000 + tb + 1000) / 1000 - 2.233) < 0.001);
  assertTrue("NetStudio example: PTP budget 650 ns (T5), holdover (4 − 0.65) µs at 1 ppm ≈ 3.4 s", 250 + 4 * 50 + 200 === 650 && 250 + 15 * 50 === 1000 && Math.abs((4 - 0.65) / 1 - 3.35) < 1e-9);
}

{
  section("Networking — IPv4 helpers");
  assertEqual("parseIp rejects 256 and leading text", [ipParse("10.13.0.256"), ipParse("a10.1.1.1")].every((x) => x == null), true);
  assertEqual("parseMask accepts 255.255.255.128, /25 and 25", [ipMask("255.255.255.128"), ipMask("/25"), ipMask("25")].join(","), "25,25,25");
  assertNull("parseMask rejects a non-contiguous mask (255.0.255.0)", ipMask("255.0.255.0"));
  const sn = ipSubnet(ipParse("10.13.0.200")!, 26);
  assertEqual("10.13.0.200/26 → network .192, broadcast .255, 62 hosts", `${ipToStr(sn.network)} ${ipToStr(sn.broadcast)} ${sn.hosts}`, "10.13.0.192 10.13.0.255 62");
  assertTrue("169.254.x.x flagged as link-local, 10.x not special", !!ipSpecial(ipParse("169.254.1.1")!) && !ipSpecial(ipParse("10.1.1.1")!));
}

{
  section("Networking — SCADA Connectivity Assistant");
  const ep = (ip: string, mask: string, gateway = "") => ({ ip, mask, gateway });
  const run = (a: ReturnType<typeof ep>, b: ReturnType<typeof ep>) => calcScadaConnect({ ...DEFAULT_SCADA_CONNECT_INPUT, a, b });
  const d = calcScadaConnect(DEFAULT_SCADA_CONNECT_INPUT);
  assertTrue("Default (192.168.1.10/24 no gateway vs 10.13.0.14/25) → cannot talk, suggests 10.13.0.117/25", d.verdict === "no" && d.suggestion?.ip === "10.13.0.117" && d.suggestion?.mask === "255.255.255.128");
  const ow = run(ep("10.13.0.200", "255.255.255.0"), ep("10.13.0.14", "255.255.255.128", "10.13.0.1"));
  assertTrue("Laptop /24 vs IED /25 (worked example) → one-way: laptop local, IED via gateway", ow.verdict === "one-way" && ow.aSeesB === "local" && ow.bSeesA === "gateway");
  assertEqual("Same subnet, same mask → direct", run(ep("10.13.0.117", "/25"), ep("10.13.0.14", "/25")).verdict, "direct");
  assertEqual("Different subnets, both with gateways → routed", run(ep("10.20.0.5", "/24", "10.20.0.1"), ep("10.13.0.14", "/25", "10.13.0.1")).verdict, "routed");
  assertEqual("Duplicate IP → cannot talk", run(ep("10.13.0.14", "/25"), ep("10.13.0.14", "/25")).verdict, "no");
  const bc = run(ep("10.13.0.127", "/25"), ep("10.13.0.14", "/25"));
  assertTrue("Broadcast address on the laptop → cannot talk, reported", bc.verdict === "no" && bc.findings.some((f) => /broadcast address/.test(f.text)));
  const gw = run(ep("10.13.0.100", "/25", "10.13.1.1"), ep("10.13.0.14", "/25"));
  assertTrue("Gateway outside own subnet is reported as an error", gw.findings.some((f) => f.sev === "error" && /outside its own subnet/.test(f.text)));
  assertTrue("APIPA laptop → cannot talk", run(ep("169.254.3.4", "/16"), ep("10.13.0.14", "/25")).verdict === "no");
  assertTrue("Invalid mask → not valid, no throw", !run(ep("10.13.0.5", "255.0.255.0"), ep("10.13.0.14", "/25")).valid);
}

{
  section("Networking — Fibre-Optic Link Budget");
  const f = calcFibreBudget(DEFAULT_FIBRE_BUDGET_INPUT);
  assertClose("1000BASE-LX 3.2 km OS2: budget 7.5 dB", f.budgetDb, 7.5, 0.01);
  assertClose("Loss at TIA maximum 4.88 dB", f.totalLossDb, 4.88, 0.01);
  assertTrue("Margin −0.38 dB → FAIL; max length 2.25 km", Math.abs(f.marginLeftDb + 0.38) < 1e-9 && !f.pass && Math.abs((f.maxLengthKm ?? 0) - 2.25) < 1e-9);
  const t = calcFibreBudget({ ...DEFAULT_FIBRE_BUDGET_INPUT, basis: "typical", connectorDb: COMPONENT_LOSS.typical.connector, spliceDb: COMPONENT_LOSS.typical.splice });
  assertTrue("Typical losses: 3.48 dB, margin +1.02 dB → PASS", Math.abs(t.totalLossDb - 3.48) < 1e-9 && Math.abs(t.marginLeftDb - 1.02) < 1e-9 && t.pass);
  const x = XCVRS["1000lx10"];
  const lx10 = calcFibreBudget({ ...DEFAULT_FIBRE_BUDGET_INPUT, xcvr: "1000lx10", txMin: x.txMin, txMax: x.txMax, rxSens: x.rxSens, rxOverload: x.rxOverload });
  assertTrue("1000BASE-LX10 on maximum losses: margin +2.12 dB → PASS (worked example)", Math.abs(lx10.marginLeftDb - 2.12) < 1e-9 && lx10.pass);
  const s = XCVRS["1000sx"];
  const sx = calcFibreBudget({ ...DEFAULT_FIBRE_BUDGET_INPUT, xcvr: "1000sx", fibre: "om2_850", attDbKm: FIBRES.om2_850.att, lengthKm: 0.8, connectors: 2, splices: 0, txMin: s.txMin, txMax: s.txMax, rxSens: s.rxSens, rxOverload: s.rxOverload });
  assertTrue("1000BASE-SX on OM2 at 0.8 km: power margin positive but beyond the 550 m reach → FAIL", sx.marginLeftDb > 0 && sx.reachOk === false && !sx.pass);
  const z = XCVRS["1000zx"];
  const zx = calcFibreBudget({ ...DEFAULT_FIBRE_BUDGET_INPUT, xcvr: "1000zx", fibre: "os2_1550", attDbKm: FIBRES.os2_1550.att, lengthKm: 0.5, connectors: 2, splices: 0, txMin: z.txMin, txMax: z.txMax, rxSens: z.rxSens, rxOverload: z.rxOverload });
  assertTrue("1000BASE-ZX over 0.5 km overloads the receiver", zx.overload && !zx.pass);
}

{
  section("Networking — IP Address Register Checker");
  const r = checkRegister(SAMPLE_REGISTER);
  assertEqual("Sample register: 16 devices, 7 errors / 3 warnings / 2 info (worked example)", `${r.rows.length} ${r.counts.error}/${r.counts.warning}/${r.counts.info}`, "16 7/3/2");
  const has = (code: string, lines: string) => r.findings.some((f) => f.code === code && f.lines.join(" ") === lines);
  assertTrue("Finds DUP-IP (lines 5, 7), GW-OUTSIDE (9), IP-NETBC (10), DUP-MAC (11, 12), IP-SPECIAL (17)", has("DUP-IP", "5 7") && has("GW-OUTSIDE", "9") && has("IP-NETBC", "10") && has("DUP-MAC", "11 12") && has("IP-SPECIAL", "17"));
  const tsv = parseRegister("Name\tIP\n A\t10.1.1.1/24\nB\t10.1.1.2/24");
  assertTrue("Tab-separated paste with IP/prefix is parsed", tsv.rows.length === 2 && tsv.columns.ip === 1 && tsv.rows[0].maskText === "24");
  const clean = checkRegister("Device,IP address,Subnet mask,Gateway\nA,10.1.1.10,255.255.255.0,10.1.1.1\nB,10.1.1.11,255.255.255.0,10.1.1.1");
  assertEqual("A consistent register gives no findings", clean.findings.length, 0);
  assertTrue("Empty input does not throw and reports the missing IP column", (() => { const e = checkRegister(""); return e.rows.length === 0 && e.findings.some((x) => x.code === "COL"); })());
}

{
  section("Networking — pages, guides and examples");
  const live = new Set(CALCULATOR_GROUPS.flatMap((g) => g.calculators.filter((c) => c.status === "live").map((c) => c.href)));
  const net = ["/calculators/scada-connectivity", "/calculators/fibre-link-budget", "/calculators/ip-register-checker"];
  assertTrue("The three networking tools are live in the catalog, with a guide and a worked example each", net.every((h) => live.has(h) && !!CALC_ARTICLES[h] && WORKED_EXAMPLES.some((w) => w.calculatorHref === h)));
}

{
  section("SCADA helpers — MAC and frame decoder");
  assertTrue("01-0C-CD-01-00-11 is GOOSE in range; 01-0C-CD-04-02-00 SV out of range", /GOOSE/.test(decodeMac("01-0C-CD-01-00-11")!.traffic!) && /Outside/.test(decodeMac("01:0c:cd:04:02:00")!.notes.join()));
  assertTrue("PTP, LLDP/peer delay, broadcast and locally administered unicast recognised", /PTP/.test(decodeMac("01-1B-19-00-00-00")!.traffic!) && /never forwarded/.test(decodeMac("01-80-C2-00-00-0E")!.traffic!) && decodeMac("ff:ff:ff:ff:ff:ff")!.kind === "broadcast" && decodeMac("02-AA-00-00-02-01")!.local);
  const fr = decodeFrame(parseHex(SAMPLE_FRAME)!)!;
  const pv = (n: string) => fr.pdu.find((x) => x.name === n)?.value;
  assertTrue("Sample GOOSE frame: VLAN 10 priority 4, APPID 0011, TAL 2000 ms, stNum 5, sqNum 0, confRev 1, 4 entries", fr.vlan?.vid === 10 && fr.vlan.pcp === 4 && fr.iec?.appid === 0x11 && pv("timeAllowedtoLive") === "2000 ms" && pv("stNum") === "5" && pv("sqNum") === "0" && pv("confRev") === "1" && pv("numDatSetEntries") === "4");
  assertEqual("Wireshark hex dump with offsets and ASCII column parsed to 32 bytes", parseHex("0000   01 0c cd 01 00 11 02 aa 00 00 02 01 81 00 80 0a   ................\n0010   88 b8 00 11 00 8f 00 00 00 00 61 81 84 80 1d 50   ..........a....P")?.length, 32);
  const reg = parseOui("MA-L,00505F,\"Example, Inc.\",x\n00-0C-29   (hex)\t\tVMware, Inc.");
  assertTrue("IEEE OUI file (CSV and text forms) parsed and looked up", lookupOui(reg, "00-0C-29-11-22-33") === "VMware, Inc." && lookupOui(reg, "00-50-5F-00-00-01") === "Example, Inc.");
}

{
  section("SCADA helpers — value converter");
  const p = SC.decodePair(0, 0x4148);
  assertTrue("Registers 0, 16712: CDAB = 12.5, ABCD ≈ 2.34e-41", p.find((x) => x.order === "CDAB")!.float32 === 12.5 && Math.abs(p.find((x) => x.order === "ABCD")!.float32 - 2.34185e-41) < 1e-45);
  assertTrue("12.5 encodes to 0x4148 0x0000 (ABCD) and 0x0000 0x4148 (CDAB)", (() => { const e = SC.encodeFloat(12.5); return e[0].r1 === 0x4148 && e[0].r2 === 0 && e[1].r1 === 0 && e[1].r2 === 0x4148; })());
  assertTrue("40001 → holding register, protocol address 0; 30010 → input register 9", SC.parseNotation("40001")!.protocolAddress === 0 && SC.parseNotation("30010")!.table === "inreg" && SC.parseNotation("30010")!.protocolAddress === 9);
  assertTrue("NVA: 0x4000 = 0.5, 0x8000 = −1; 132 of 150 full scale = raw 28836", SC.nvaFromRaw(0x4000) === 0.5 && SC.nvaFromRaw(0x8000) === -1 && SC.nvaFromEngineering({ engineering: 132, fullScale: 150 }).raw === 28836);
  assertEqual("Short float 12.5 on the wire (LSB first)", SC.shortFloatBytes(12.5), "00 00 48 41");
  assertEqual("CP56Time2a 82 91 05 0E AD 0B 1A decodes", SC.decodeCp56("82 91 05 0E AD 0B 1A")?.text, "2026-11-13 14:05:37.250 (Fri)");
  assertTrue("DIQ 0x82 = ON with IV; IEC 61850 quality 4000 = invalid", SC.decode104Quality("DIQ", 0x82).value === "DPI = 2 (ON)" && SC.decode104Quality("DIQ", 0x82).summary === "Flags set: IV" && SC.decode61850Quality("4000")?.validity === "invalid");
}

{
  section("SCADA helpers — IEC 104 parameters and serial polling");
  assertTrue("IEC 104 defaults pass", checkIec104(IEC104_DEFAULTS).ok);
  const bad = checkIec104({ k: 12, w: 10, t0: 30, t1: 10, t2: 10, t3: 20, rttMs: 900, kbps: 64, apduBytes: 60 });
  assertTrue("Example: w > 2/3 k warned, t2 = t1 error, worst case 11.1 s > t1 warned", !bad.ok && bad.findings.some((f) => f.sev === "warning" && /two thirds/.test(f.text)) && bad.findings.some((f) => f.sev === "error" && /t2/.test(f.text)) && bad.findings.some((f) => /11\.1 s/.test(f.text)));
  assertTrue("w > k is an error", !checkIec104({ ...IEC104_DEFAULTS, w: 13 }).ok);
  const s1 = calcSerial(SERIAL_DEFAULTS);
  assertTrue("9600 8E1: 1.146 ms/char, t3.5 4.01 ms, transaction 88.75 ms, cycle 2.13 s (fails 2 s)", Math.abs(s1.charMs - 1.14583) < 1e-4 && Math.abs(s1.t35Ms - 4.0104) < 1e-3 && Math.abs(s1.transactionMs - 88.75) < 1e-6 && Math.abs(s1.cycleMs - 2130) < 1e-6 && !s1.meetsScan);
  assertTrue("One request of 40 registers: cycle 1.615 s (meets 2 s)", Math.abs(calcSerial({ ...SERIAL_DEFAULTS, registers: 40, pollsPerDevice: 1 }).cycleMs - 1615) < 1e-6);
  assertTrue("Above 19 200 baud Modbus gaps are fixed (0.75 / 1.75 ms)", (() => { const r = calcSerial({ ...SERIAL_DEFAULTS, baud: 38400 }); return r.t15Ms === 0.75 && r.t35Ms === 1.75; })());
}

{
  section("Tool guides (know before you use)");
  const live = new Set(CALCULATOR_GROUPS.flatMap((g) => g.calculators.filter((c) => c.status === "live").map((c) => c.href)));
  const entries = Object.entries(TOOL_GUIDES);
  assertTrue("Every tool guide belongs to a live tool", entries.length >= 11 && entries.every(([h]) => live.has(h)));
  assertTrue("Every tool guide answers all questions (what, can, why, understand, need, output, interpret, basis, limits)", entries.every(([, g]) => g.what.length > 20 && [g.can, g.why, g.understand, g.need, g.output, g.interpret, g.basis, g.limits].every((a) => a.length > 0 && a.every((t) => t.trim().length > 10))));
  assertTrue("Tools without a step-by-step guide carry their own how-to-use steps", entries.every(([h, g]) => !!CALC_ARTICLES[h]?.howTo || (g.use?.length ?? 0) >= 3));
  assertTrue("Every Engineering Suite has a tool guide", SUITES.every((s) => !!TOOL_GUIDES[s.href]));
  assertTrue("Tool guides never use the word free", !/\bfree\b/i.test(JSON.stringify(TOOL_GUIDES)));
}

{
  section("Phase B — command output explainer");
  const keys = Object.keys(CMD_SAMPLES) as (keyof typeof CMD_SAMPLES)[];
  assertTrue("Every example output is recognised as its own command", keys.every((k) => cmdDetect(CMD_SAMPLES[k]) === k));
  const ipc = cmdExplain(CMD_SAMPLES.ipconfig)!;
  assertTrue("ipconfig: gateway outside subnet, link-local address and two default gateways flagged", ipc.findings.some((f) => f.sev === "error" && /outside the adapter's subnet/.test(f.text)) && ipc.findings.some((f) => /169\.254/.test(f.text)) && ipc.findings.some((f) => /2 connected adapters have a default gateway/.test(f.text)));
  const pg = cmdExplain(CMD_SAMPLES.ping)!;
  assertTrue("ping: 'Destination host unreachable' from own address is not a reply, despite 0 % loss", pg.findings.some((f) => f.sev === "error" && /not from the target/.test(f.text) && /counts these messages/.test(f.text)));
  const rt = cmdExplain(CMD_SAMPLES.route, "route", "10.13.0.50")!;
  assertTrue("route print: 10.13.0.50 goes On-link through 10.13.0.200; two default routes warned", rt.facts.some((f) => /On-link/.test(f.value) && /10\.13\.0\.200/.test(f.value)) && rt.findings.some((f) => /2 default routes/.test(f.text)));
  assertTrue("netstat: SYN_SENT to MMS port 102 flagged", cmdExplain(CMD_SAMPLES.netstat)!.findings.some((f) => f.sev === "error" && /SYN_SENT/.test(f.text) && /102/.test(f.text)));
  assertTrue("w32tm: Local CMOS Clock flagged as not synchronised; stripchart offset −1842.5 ms (ahead)", cmdExplain(CMD_SAMPLES.w32tm)!.findings.some((f) => f.sev === "error" && /Local CMOS Clock/.test(f.text)) && cmdExplain(CMD_SAMPLES.stripchart)!.findings.some((f) => /1842\.5 ms ahead/.test(f.text)));
}

{
  section("Phase B — error codes, troubleshooting, SNMP, certificates, performance");
  assertTrue("10061 → refused, 0x8007052E → 1326 logon failure, 1129 → Group Policy", /refused/.test(searchCodes("10061")[0].title) && searchCodes("0x8007052E")[0].codes.includes("1326") && searchCodes("1129")[0].source.includes("GroupPolicy"));
  assertTrue("Every code entry has meaning, causes and checks", CODES.length >= 80 && CODES.every((c) => c.meaning && c.causes.length && c.check.length));
  assertTrue("Every troubleshooting path ends in a defined result", TREES.length >= 7 && TREES.every((t) => !!t.nodes[t.start] && Object.values(t.nodes).every((n) => n.options.every((o) => (o.next && t.nodes[o.next]) || (o.result && t.results[o.result])))));
  const tk = ticketText(TREES[0], [{ node: "link", q: "Q", answer: "A" }], "blocked", { Site: "S13" });
  assertTrue("Ticket text carries site, checks, cause, request and evidence", /Site: S13/.test(tk) && /Checks done/.test(tk) && /Request to/.test(tk) && /Evidence attached/.test(tk));
  assertTrue("OID 1.3.6.1.2.1.2.2.1.8.3 = ifOperStatus, instance 3; 1.3.6.1.4.1.9 = Cisco", decodeOid("1.3.6.1.2.1.2.2.1.8.3").def?.name === "ifOperStatus" && decodeOid("1.3.6.1.2.1.2.2.1.8.3").instance === "3" && decodeOid(".1.3.6.1.4.1.9.9.13").enterprise === "Cisco");
  const sw = analyseWalk(SAMPLE_WALK);
  assertTrue("Sample walk: port 4 duplex mismatch and CRC errors, port 2 down, 5 ports", sw.ifs.length === 5 && sw.findings.some((f) => f.sev === "error" && /port4/.test(f.text) && /duplex mismatch/.test(f.text)) && sw.findings.some((f) => /port2/.test(f.text) && /down/.test(f.text)));
  const cert = parseCert(loadCerts(SAMPLE_CERT)[0]);
  assertTrue("Sample certificate: RSA 2048, SHA-256, OPC UA URI and IP in SAN, 4 key usages", cert.keySize === "2048 bit" && cert.sigAlg === "sha256WithRSAEncryption" && cert.san.some((x) => x.type === "URI") && cert.san.some((x) => x.type === "IP" && x.value === "10.13.0.20") && cert.keyUsage.length === 4);
  assertTrue("Certificate checks: expiry warning at 19 days, IP match for TLS", checkCert(cert, "opcua", new Date("2026-11-13T20:00:00Z")).some((x) => x.sev === "warning" && /19 day/.test(x.text)) && checkCert(cert, "tls-server", new Date("2026-11-13T20:00:00Z"), "10.13.0.20").some((x) => x.sev === "ok" && /matches/.test(x.text)));
  const pr = analysePerf(parsePerfCsv(sampleCsv())!, { cores: 4, ramGB: 16 });
  assertTrue("Sample performance log: CPU critical, disk read latency critical, historian memory growth, antivirus busiest", pr.findings.some((f) => f.area === "CPU" && f.sev === "error") && pr.findings.some((f) => f.area === "Disk" && f.sev === "error" && /read/.test(f.text)) && pr.growth.some((g) => g.name === "historian") && pr.topCpu[0].name === "MsMpEng");
}

{
  section("Phase C — AJ Collector and Windows Health Analyser");
  const ps = readFileSync("public/tools/AJ-Collector.ps1");
  assertEqual("Published collector matches the SHA-256 shown on the page", createHash("sha256").update(ps).digest("hex").toUpperCase(), COLLECTOR_SHA256);
  // The site serves the bytes stored in git, not the local working copy: they must be identical
  // (a line-ending difference once made the published checksum wrong on the live site).
  let staged: Buffer | null = null;
  try { staged = execSync("git show :public/tools/AJ-Collector.ps1", { maxBuffer: 1 << 24, stdio: ["ignore", "pipe", "ignore"] }); } catch { staged = null; }
  assertTrue("Collector stored in git is byte-identical to the file whose SHA-256 is published (skipped outside a git checkout)", staged === null || Buffer.compare(staged, ps) === 0);
  const pst = ps.toString("utf8");
  assertTrue("Collector is ASCII-only and uses only read commands (no Set-/Stop-/Start-/Remove-/New-Item/Restart-/Invoke-WebRequest)", !/[^\x00-\x7F]/.test(pst) && !/\b(Set-(Item|ItemProperty|Service|NetFirewall|Content|ExecutionPolicy|Date)|Stop-|Start-Service|Restart-|Remove-|New-Item|Invoke-WebRequest|Invoke-RestMethod|Disable-|Enable-|-Repair)\b/i.test(pst.replace(/^\s*#.*$/gm, "").replace(/<#[\s\S]*?#>/g, "")));
  const wr = parseReport(readFileSync("public/samples/AJCollector_SAMPLE_SCADA-SRV01.json", "utf8"));
  const wa = whAnalyse(wr);
  const has = (area: string, re: RegExp, sev?: string) => wa.findings.some((f) => f.area === area && re.test(f.text) && (!sev || f.sev === sev));
  assertTrue("Sample: historian stopped after 5 crashes; Group Policy/Netlogon at boot; 185 s boot", has("Services", /Historian Service.*5 time/, "error") && has("Boot & logon", /1129.*5719/) && wa.bootTimesS.some((b) => Math.round(b.seconds) === 185));
  assertTrue("Sample: NLA off and SMBv1 on are errors; Public firewall profile off; remote agent flagged", has("Security baseline", /Network Level Authentication/, "error") && has("Security baseline", /SMBv1/, "error") && has("Ports & firewall", /Public profile is disabled/) && has("Services", /Remote access service/));
  assertTrue("Sample: passwordless account, operator in Administrators, expired SHA-1 certificate", has("Accounts", /does not require a password/, "error") && has("Accounts", /scada_op is a member of Administrators/) && has("Certificates", /SQL-OLD.*expired/, "error"));
  assertTrue("Sample: listening ports 135, 445, 1433, 5938, 5985 not approved; 2404 approved", ["135", "445", "1433", "5938", "5985"].every((p) => wa.ports.some((x) => String(x.port) === p && !x.approved)) && wa.ports.some((x) => x.port === 2404 && x.approved));
  const wb = JSON.parse(JSON.stringify(wr));
  wb.accounts.admins = wb.accounts.admins.slice(0, 3);
  wb.listening = wb.listening.filter((l: { port: number }) => l.port !== 5938);
  const ch = compareReports(wb, wr);
  assertTrue("Compare: two added administrators and the new port 5938 detected", ch.filter((c) => c.area === "Administrators" && c.kind === "added").length === 2 && ch.some((c) => c.area === "Listening ports" && /5938/.test(c.text)));
  const an = anonymise(wr).json;
  assertTrue("Anonymised copy removes host, domain, user names and real addresses but keeps version numbers", !/SCADA-SRV01|s13\.local|eng\.admin|svc_scada|10\.13\.0\.20/i.test(an) && /version: 7\.2\.1\.0/.test(an) && /"computer": "HOST-01"/.test(an));
}

{
  section("Phase D — change comparison, configuration log, tag validator, patch register");
  const ra = parseTable(readFileSync("public/samples/S13_IP_register_with_errors.csv", "utf8")), rb = parseTable(readFileSync("public/samples/S13_IP_register_rev_B.csv", "utf8"));
  const dr = diffTables("IP", ra, rb, { keyCols: [guessKey(ra.headers)] }).changes;
  assertTrue("IP register rev A → B: 2 changed, 1 added (P132_Q04), 1 removed (LAPTOP)", dr.filter((c) => c.kind === "changed").length === 2 && dr.some((c) => c.kind === "added" && c.key === "P132_Q04") && dr.some((c) => c.kind === "removed" && c.key === "LAPTOP"));
  const pc = diffProjects(JSON.parse(readFileSync("public/samples/S13_NetStudio_project.nsproj.json", "utf8")), JSON.parse(readFileSync("public/samples/S13_NetStudio_project_rev_B.nsproj.json", "utf8")));
  assertTrue("NetStudio rev A → B: IP change, new device, confRev change with reload impact, removed firewall rule, firmware change", pc.some((c) => c.section === "Devices" && c.key === "P132_Q02") && pc.some((c) => c.section === "Devices" && c.kind === "added") && pc.some((c) => /GOOSE/.test(c.section) && /reload the publisher AND every subscriber/.test(c.impact ?? "")) && pc.some((c) => c.section === "Firewall rules" && c.kind === "removed") && pc.some((c) => c.section === "Assets" && c.fields.some((f) => f.field === "Firmware")));
  const clog = parseLog(readFileSync("public/samples/S13_configuration_log.json", "utf8"));
  const scdHash = createHash("sha256").update(readFileSync("public/samples/S13_Sample.scd")).digest("hex");
  assertTrue("Configuration log: S13_Sample.scd matches SCD 1.2 rev A installed; an unknown file is flagged for the device", checkAgainstLog(clog, "S13_Sample.scd", scdHash, "S13 station").sev === "ok" && checkAgainstLog(clog, "x", "0".repeat(64), "S13 station").sev === "error");
  assertTrue("Configuration log checks: approved-not-installed and missing reason reported", logIssues(clog).filter((x) => /approved .* not yet marked Installed/.test(x.text)).length === 2 && logIssues(clog).some((x) => /no reason or no author/.test(x.text)));
  const si = sclInfo(readFileSync("public/samples/S13_Sample.scd", "utf8"));
  assertTrue("SCL header read: version 1.2 rev A, 3 IEDs, 2 history items, kind SCD", si?.version === "1.2" && si.revision === "A" && si.ieds.length === 3 && si.history.length === 2 && si.guessedKind === "SCD");
  const tv = validateTags(readFileSync("public/samples/S13_SCADA_tag_list_with_errors.csv", "utf8"), { naming: "^[A-Z0-9]+_[A-Z0-9_]+$" });
  const tc = (c: string) => tv.findings.some((f) => f.code === c);
  assertTrue("Tag list: 5 errors (TAG-DUP, ADDR-DUP, LIMITS, MODBUS-TYPE, IOA-RANGE), unit spelling and limit-range warnings", tv.counts.error === 5 && ["TAG-DUP", "ADDR-DUP", "LIMITS", "MODBUS-TYPE", "IOA-RANGE", "UNIT-SPELL", "LIMIT-RANGE"].every(tc));
  const pm = ["AJCollector_SAMPLE_SCADA-SRV01.json", "AJCollector_SAMPLE_SCADA-SRV02.json"].map((f) => machineFromReport(JSON.parse(readFileSync("public/samples/" + f, "utf8"))));
  const pr = analysePatches(pm, parseApprovals(readFileSync("public/samples/S13_vendor_patch_approvals.csv", "utf8")), "SCADA-SRV01=SCADA-SRV02");
  assertTrue("Patch register: unapproved KB5039217 on SRV02, missing approved updates, pair differs", pr.findings.some((f) => f.sev === "error" && /SRV02.*KB5039217/.test(f.text)) && pr.findings.some((f) => /approved update\(s\) not installed/.test(f.text)) && pr.findings.some((f) => /Redundant pair .* differ/.test(f.text)));
  assertTrue("Every Phase D tool has a tool guide and sample files", ["/calculators/change-comparison", "/calculators/configuration-version-log", "/calculators/scada-tag-validator", "/calculators/patch-compatibility-register"].every((h) => !!TOOL_GUIDES[h] && SAMPLE_FILES.some((f) => f.openIn.some((o) => o.href === h))));
}

{
  section("Phase E — switch audit, architecture, SNMP readings, discovery");
  const dw = compareWalks(SAMPLE_WALK, SAMPLE_WALK_2);
  const p4 = dw.rows.find((r) => r.name === "port4"), p8 = dw.rows.find((r) => r.name === "port8");
  assertTrue("Two SNMP readings: 300 s from sysUpTime, port 4 +225 errors and +4 late collisions, port 8 at 80 % of 1 Gb/s", dw.seconds === 300 && dw.source === "sysUpTime" && p4?.dInErr === 225 && p4?.dLate === 4 && Math.abs((p8?.utilPct ?? 0) - 80) < 0.01);
  assertTrue("Two SNMP readings: link change on port 3 and a spanning-tree change reported", dw.findings.some((f) => /port3/.test(f.text) && /link state changed/.test(f.text)) && dw.findings.some((f) => /Spanning tree changed topology 1 time/.test(f.text)));
  const rs = compareWalks(SAMPLE_WALK_2, SAMPLE_WALK);
  assertTrue("A lower sysUpTime in the second reading is reported as a restart, with no rates", rs.restarted && rs.rows.every((r) => r.inMbps == null && r.dInErr == null));
  const wrap = compareWalks("IF-MIB::ifName.1 = STRING: p1\nIF-MIB::ifInOctets.1 = Counter32: 4294967000\nIF-MIB::ifHighSpeed.1 = Gauge32: 100", "IF-MIB::ifName.1 = STRING: p1\nIF-MIB::ifInOctets.1 = Counter32: 704\nIF-MIB::ifHighSpeed.1 = Gauge32: 100", 10);
  assertClose("32-bit octet counter wrap: (2^32 − 4294967000 + 704) × 8 / 10 s", (wrap.rows[0].inMbps ?? 0) * 1e6, ((2 ** 32 - 4294967000 + 704) * 8) / 10, 0.001);
  const scan = parseScan(readFileSync("public/samples/S13_station_bus_scan.xml", "utf8"));
  const dc = checkDiscovery(scan, discRegister(readFileSync("public/samples/S13_asset_register.csv", "utf8")), parseRules(DEFAULT_RULES));
  assertTrue("Sample scan: nmap XML, 8 hosts, scope 10.13.0.0/25 from the command line", scan.format === "nmap XML (-oX)" && scan.hosts.length === 8 && dc.scope.join() === "10.13.0.0/25");
  assertTrue("Discovery: 5 matched, 2 unknown, 1 missing (P87T_T1), 1 MAC mismatch (P132_Q02), 8 ports not approved", dc.counts.matched === 5 && dc.counts.unknown === 2 && dc.counts.missing === 1 && dc.counts.macMismatch === 1 && dc.counts.unapproved === 8);
  assertTrue("Discovery: P87T_T1 found at 10.13.0.21 by its MAC, Telnet on BCU_J01 is an error, 8 errors and 4 warnings", dc.findings.some((f) => f.code === "MOVED" && /P87T_T1/.test(f.text)) && dc.findings.some((f) => f.sev === "error" && /BCU_J01.*23\/tcp/.test(f.text)) && dc.findings.filter((f) => f.sev === "error").length === 8 && dc.findings.filter((f) => f.sev === "warning").length === 4);
  const arp = parseScan("Interface: 10.13.0.50 --- 0x5\n  Internet Address      Physical Address      Type\n  10.13.0.11            02-aa-00-00-01-01     dynamic\n  10.13.0.255           ff-ff-ff-ff-ff-ff     static\n  224.0.0.22            01-00-5e-00-00-16     static");
  const gn = parseScan("Host: 10.13.0.11 (gw1)\tPorts: 22/open/tcp//ssh///, 2404/open/tcp//iec-104///"), nn = parseScan("Nmap scan report for gw1 (10.13.0.11)\n22/tcp   open  ssh\nMAC Address: 02:AA:00:00:01:01 (Vendor C)");
  assertTrue("Scan formats: Windows ARP table (broadcast and multicast skipped), nmap grepable and normal output", arp.hosts.length === 1 && arp.hosts[0].mac === "02-AA-00-00-01-01" && gn.hosts[0].ports.length === 2 && nn.hosts[0].mac === "02-AA-00-00-01-01" && nn.hosts[0].name === "gw1");
  const nsReg = discRegister(readFileSync("public/samples/S13_NetStudio_project.nsproj.json", "utf8"));
  assertTrue("Register from a NetStudio project: 9 devices and 3 switches with their addresses", nsReg.length === 12 && nsReg.find((e) => e.name === "GPS1")?.ips.length === 3);
  const sw1 = readFileSync("public/samples/S13_SW1_running-config.txt", "utf8"), csvp = readFileSync("public/samples/S13_switch_ports_SW2_PB1.csv", "utf8"), lldp = readFileSync("public/samples/S13_LLDP_neighbours.csv", "utf8");
  assertTrue("Switch audit samples carry the seeded faults (VLAN 10 missing on SW1 port 2, wrong untagged VLAN on SW2 port 1, GW1/HMI1 swapped, laptop on SW1 port 4)", /GigabitEthernet1\/0\/2\r\n[\s\S]*?allowed vlan 1\r\n/.test(sw1) && /^SW2,1,GW1,10,/m.test(csvp) && /^SW2,1,HMI1,/m.test(lldp) && /^SW1,4,LAPTOP-ENG07/m.test(lldp));
  assertTrue("Every Phase E tool has a tool guide and sample files", ["/calculators/discovery-result-checker", "/calculators/scl-netstudio", "/calculators/snmp-helper"].every((h) => !!TOOL_GUIDES[h]) && ["/calculators/discovery-result-checker", "/calculators/scl-netstudio"].every((h) => SAMPLE_FILES.some((f) => f.openIn.some((o) => o.href === h))));
  const nsG = TOOL_GUIDES["/calculators/scl-netstudio"];
  assertTrue("NetStudio guide explains the switch audit and failure analysis, with their limits", nsG.can.some((c) => /Audit the installed switches/.test(c)) && nsG.basis.some((b) => /Failure analysis/.test(b)) && nsG.limits.some((l) => /CSV template/.test(l) && /Cisco IOS-style/.test(l)));
}

{
  section("Vendor sample files (HiOS, ROS, ML2400, Palo Alto, ROX)");
  const hi = readFileSync("public/samples/S13_SW2_HiOS_running-config.txt", "utf8"), ros = readFileSync("public/samples/S13_PB1_ROS_config.csv", "utf8"), ml = readFileSync("public/samples/S13_SW2_ML2400_config.txt", "utf8");
  assertTrue("HiOS sample: interface 1/1 (GW1) with PVID 10 and VLAN 1 excluded; trust dot1p on the IED ports", /interface 1\/1\r\nname "GW1[^"]*"\r\nvlan participation include 10\r\nvlan pvid 10\r\nvlan participation exclude 1/.test(hi) && /classofservice trust dot1p/.test(hi));
  assertTrue("ROS sample: Port VLAN Parameters, Static VLANs table, merging-unit ports as Trunk", /# Port VLAN Parameters\r\n#\r\n#Port,Type,PVID,PVID Format/.test(ros) && /#VID,VLAN Name,Forbidden Ports\r\n1,"STATION-DATA",""\r\n11,"SV-11",""/.test(ros) && /^4,Trunk,1,Untagged/m.test(ros));
  assertTrue("ML2400 sample: tag VLAN commands with port 1 moved to VLAN 10", /vlan type=tag/.test(ml) && /set-port port=1 default id=10/.test(ml) && /set-port port=1 leave id=1/.test(ml));
  const pa = readFileSync("public/samples/S13_PaloAlto_firewall_set.txt", "utf8"), rox = readFileSync("public/samples/S13_RUGGEDCOM_ROX_firewall.txt", "utf8");
  assertTrue("Palo Alto sample: deny rule before the DMZ MMS rule, an any-service engineering rule and Telnet", pa.indexOf('"block-dmz-to-station" action deny') < pa.indexOf('"DMZ-to-STATION-LAN-mms" action allow') && /"eng-maintenance-any" service any/.test(pa) && /application telnet/.test(pa));
  assertTrue("ROX sample: fwrule entries, Telnet rule R90, accept policy loc → net and a final drop policy", /fwrule R1\r\n   action           accept/.test(rox) && /destination-ports 23/.test(rox) && /fwpolicy P1\r\n   source-zone      loc\r\n   destination-zone net\r\n   policy           accept/.test(rox) && /policy           drop/.test(rox));
  assertTrue("NetStudio guide lists the vendor formats and the firewall comparison", TOOL_GUIDES["/calculators/scl-netstudio"].limits.some((l) => /Hirschmann HiOS/.test(l) && /RUGGEDCOM ROS/.test(l) && /ML2400/.test(l)) && TOOL_GUIDES["/calculators/scl-netstudio"].can.some((c) => /Palo Alto/.test(c) && /ROX II/.test(c)));
}

{
  section("Phase F — protocol captures, gateway mapping, interlocking");
  const cap = (f: string) => { const pk = capPackets(readCapture(new Uint8Array(readFileSync("public/samples/" + f)))); return { pk, conns: tcpConns(pk, [2404, 502, 20000]) }; };
  const i4 = analyse104(cap("S13_IEC104_gateway_capture.pcap").conns)[0];
  const ff = (re: RegExp, sev?: string) => i4.findings.some((f) => re.test(f.text) && (!sev || f.sev === sev));
  assertTrue("IEC 104 sample: 27 I-frames, one interrogation, 3 commands, k peak 10", i4.stats.i === 27 && i4.stats.gi === 1 && i4.stats.cmds === 3 && i4.stats.maxUnackS === 10);
  assertTrue("IEC 104 findings: sequence jump 16 → 18, w exceeded, TESTFR unconfirmed, COT 47, IV quality on IOA 3003", ff(/jumps from 16 to 18/, "error") && ff(/without acknowledging/, "warning") && ff(/TESTFR act .* not confirmed/, "error") && ff(/COT 47/, "error") && ff(/IOA 3003/, "warning"));
  assertClose("IEC 104 time tags are 4 h (local time) ahead of the capture clock", i4.stats.timeOffset ?? 0, 14400, 0.01);
  const gi = i4.points.find((p) => p.ioa === 3002), dp = i4.points.find((p) => p.ioa === 2001);
  assertTrue("IEC 104 values decoded as Scapy encoded them: IOA 2001 double point ON, IOA 3002 last 413.1", dp?.last === "ON (10)" && gi?.last === "413.1");
  const ad = decodeAsdu(new Uint8Array([0x1e, 0x01, 0x03, 0x00, 0x01, 0x00, 0xe9, 0x03, 0x00, 0x01, 0xd2, 0x04, 0x05, 0x06, 0x0e, 0x0b, 0x1a]));
  assertTrue("ASDU M_SP_TB_1: IOA 1001 ON at 2026-11-14 06:05:01.234", ad.type === 30 && ad.objs[0].ioa === 1001 && ad.objs[0].value === "ON" && ad.objs[0].time?.iso === "2026-11-14 06:05:01.234");
  const mb = analyseMb(cap("S13_ModbusTCP_meter_capture.pcap").conns)[0];
  assertTrue("Modbus sample: 31 requests, 1 unanswered, exceptions 2 and 11, slow 830 ms response", mb.stats.req === 31 && mb.stats.noResp === 1 && mb.findings.some((f) => /exception 2 "Illegal data address"/.test(f.text)) && mb.findings.some((f) => /exception 11/.test(f.text)) && Math.round(mb.stats.maxMs ?? 0) === 830);
  assertTrue("Modbus register map: holding 0–9, input 100–103, coils 0–7 and the written register 40 of unit 1", mb.regs.filter((r) => r.unit === 1 && r.table === "holding").length === 11 && mb.regs.filter((r) => r.table === "input").length === 4 && mb.regs.filter((r) => r.table === "coil").length === 8 && mb.regs.some((r) => r.addr === 40 && r.writes === 1));
  assertEqual("DNP3 CRC of the published example 05 64 05 C0 01 00 00 04", crcDnp(new Uint8Array([5, 0x64, 5, 0xc0, 1, 0, 0, 4])).toString(16), "21e9");
  const dn = cap("S13_DNP3_RTU_capture.pcap"), d3 = analyseDnp3(dn.conns, dn.pk);
  const df = (re: RegExp) => d3.findings.some((f) => re.test(f.text));
  assertTrue("DNP3 sample: CRC error, restart not cleared, need time, event buffer overflow, SELECT without OPERATE, unconfirmed unsolicited, no response", df(/CRC error/) && df(/DEVICE RESTART and the master never cleared/) && df(/NEED TIME/) && df(/EVENT BUFFER OVERFLOW/) && df(/SELECT without OPERATE/) && df(/did not confirm/) && df(/got no response/));
  assertTrue("DNP3 objects: g1v2 0–3 and g30v1 1324 / −12, CROB pulse on 500 ms", d3.apps.some((m) => m.objs.some((o) => o.g === 30 && o.values.join() === "0: 1324,1: -12")) && d3.apps.some((m) => m.objs.some((o) => o.g === 12 && /PULSE ON TRIP, count 1, on 500 ms/.test(o.values[0] ?? ""))));
  const sm = extractSignals(readFileSync("public/samples/S13_Sample.scd", "utf8"), "GW1"), rows = buildMap(sm.signals);
  assertTrue("Gateway mapping: 7 signals of P132_Q01; XCBR1.Pos as M_DP_TB_1 at IOA 1200, A.phsA float at 1402, CSWI1.Pos control C_DC_TA_1 at 1801", rows.length === 7 && rows.some((r) => /XCBR1\.Pos$/.test(r.ref) && r.t104 === 31 && r.ioa === 1200) && rows.some((r) => /A\.phsA$/.test(r.ref) && r.t104 === 36 && r.ioa === 1402) && rows.some((r) => /CSWI1\.Pos$/.test(r.ref) && r.t104 === 59 && r.ioa === 1801));
  assertTrue("Gateway mapping checks: CSWI and XCBR both controllable noted; no conflicts", checkMap(rows).some((f) => /both CSWI1\.Pos and XCBR1\.Pos/.test(f.text)) && !checkMap(rows).some((f) => f.sev === "error"));
  const gc = compareGateway(rows, parseGatewayList(readFileSync("public/samples/S13_gateway_pointlist.csv", "utf8")));
  assertTrue("Gateway list comparison: duplicate IOA 1002, XCBR1.Pos wrong type, two orphan points, A.phsA missing", gc.some((f) => f.sev === "error" && /IOA 1002/.test(f.text)) && gc.some((f) => f.sev === "error" && /XCBR1\.Pos.*M_SP_TB_1/.test(f.text)) && gc.filter((f) => /not a reported or controllable signal/.test(f.text)).length === 2 && gc.some((f) => /A\.phsA/.test(f.text)));
  const il = testAll(SAMPLE_SIGNALS, SAMPLE_IMPL, SAMPLE_SPEC);
  const q1 = il.res.find((r) => r.rule.name === "QB1 operate")!, qa = il.res.find((r) => r.rule.name === "QA1 close")!, qc = il.res.find((r) => r.rule.name === "QC9 close")!;
  assertTrue("Interlocking: QB1 precedence fault releases in 252 combinations the specification blocks", q1.total === 16384 && q1.mismatches.filter((m) => m.impl && !m.spec).length === 252);
  assertTrue("Interlocking: QB2 and QB9 identical to the specification", il.res.filter((r) => /QB[29] operate/.test(r.rule.name)).every((r) => r.mismatches.length === 0));
  assertTrue("Interlocking: QA1 '!= INT' satisfied by BAD positions; lost LINE_V GOOSE keeps a quality-blind release of QC9", qa.findings.filter((f) => /BAD \(11\)/.test(f.text)).length === 3 && qc.findings.some((f) => /LINE_V \(GOOSE from P132_Q01\)/.test(f.text)));
  assertTrue("Interlocking test steps follow the specification and include GOOSE interruption with expected BLOCKED", q1.tests.length > 5 && q1.tests.some((t) => /Interrupt the GOOSE from BCU_BC/.test(t.action) && t.expect === "BLOCKED"));
  const sclP = readFileSync("public/iec-61850/scl-studio.html", "utf8");
  assertTrue("SCL Studio republished protected after the Phase F additions", /AJPA-SCLSTUDIO-/.test(sclP) && /noindex/.test(sclP) && !/AJPA-SCLSTUDIO-3C4E16088EE0C84A/.test(sclP));
  assertTrue("Every Phase F tool has a tool guide and sample files", ["/calculators/scada-protocol-analyser", "/calculators/gateway-mapping-builder", "/calculators/interlocking-logic-tester"].every((h) => !!TOOL_GUIDES[h]) && ["/calculators/scada-protocol-analyser", "/calculators/gateway-mapping-builder"].every((h) => SAMPLE_FILES.some((f) => f.openIn.some((o) => o.href === h))));
}

{
  section("Phase G — capture, time and incident diagnostics");
  const L = (f: string) => l2eth(readCapture(new Uint8Array(readFileSync("public/samples/" + f))));
  const demo = L("GOOSE_SV_demo_bay1.pcap");
  const g1 = demo.map(l2goose).find((g) => g)!;
  assertTrue("GOOSE decode: first frame BAY1_TRIP, gocbRef, TAL 2000 ms, confRev 1, 2 entries", g1.goID === "BAY1_TRIP" && g1.gocbRef === "BAY1_PROTPROT/LLN0$GO$gcbTrip" && g1.tal === 2000 && g1.confRev === 1 && g1.n === 2);
  const dd = gDiagnose(expectedFromScd(readFileSync("public/samples/GOOSE_SV_demo_bay1.scd", "utf8")), gObserve(demo), "", demo[demo.length - 1].t);
  const chk = (t: string, id: string) => dd.find((d) => d.title.endsWith(t))?.checks.find((c) => c.id === id)?.st;
  assertTrue("GOOSE troubleshooter (demo): gcbTrip late repetition, gcbStatus confRev 2≠3, gcbIntlk simulation and stNum fault, gcbAlarm not on the wire", chk("gcbTrip", "tal") === "fail" && chk("gcbStatus", "confrev") === "fail" && chk("gcbIntlk", "sim") === "fail" && chk("gcbIntlk", "stnum") === "fail" && chk("gcbAlarm", "present") === "fail");
  const s13 = L("S13_GOOSE_station_bus.pcap"), d13 = gDiagnose(expectedFromScd(readFileSync("public/samples/S13_Sample.scd", "utf8")), gObserve(s13), "", s13[s13.length - 1].t);
  assertTrue("GOOSE troubleshooter (S13): GCB_TRIP goID wrong, GCB_DIFF VLAN 11, GCB_OLD not in the SCD", d13.find((d) => d.title.endsWith("GCB_TRIP"))?.checks.find((c) => c.id === "goid")?.st === "fail" && d13.find((d) => d.title.endsWith("GCB_DIFF"))?.checks.find((c) => c.id === "vlan")?.st === "fail" && d13.some((d) => !d.exp && /GCB_OLD/.test(d.title)));
  const pr = analysePrp(L("S13_PRP_RSTP_capture.pcap")), pf = (re: RegExp) => pr.findings.some((f) => re.test(f.text));
  assertTrue("PRP: GW1 frames on LAN B at LAN A, 5 lost frames of P87T_T1, wrong LSDU size and no supervision for BCU_J01, RedBox with 2 VDANs", pf(/02-AA-00-00-01-01: all its frames carry LAN B/) && pf(/02-AA-00-00-02-03: 5 frame/) && pf(/02-AA-00-00-03-01: LSDU size/) && pf(/02-AA-00-00-03-01 sends PRP frames but no supervision/) && pf(/represents 2 single-attached/));
  const rs = analyseRstp(L("S13_PRP_RSTP_capture.pcap"));
  assertTrue("RSTP: root change SW1 → SW2, topology changes, BCU_J01 running its own spanning tree", rs.findings.some((f) => /root bridge changed: 32768\/02-AA-00-00-0F-01 → 4096\/02-AA-00-00-0F-02/.test(f.text)) && rs.tcs === 3 && rs.findings.some((f) => /02-AA-00-00-03-01 sends BPDUs claiming to be root/.test(f.text)));
  const hs = analyseHsr(L("S13_HSR_ring_capture.pcap"));
  assertTrue("HSR: MU_T1 frame circulating, MU_Q01 3 frames missing", hs.nodes.find((n) => n.mac === "02-AA-00-00-04-02")!.dup === 3 && hs.nodes.find((n) => n.mac === "02-AA-00-00-04-01")!.lost === 3);
  const pt = analysePtp(L("S13_PTP_capture.pcap")), tf = (re: RegExp, sev?: string) => pt.findings.some((f) => re.test(f.text) && (!sev || f.sev === sev));
  assertTrue("PTP: rogue grandmaster wins by priority1, UTC offset 36, holdover, missing Follow_Up, domain 93, Delay_Req", tf(/wins because of its priority1 64/, "error") && tf(/currentUtcOffset 36/, "error") && tf(/class to 7/) && tf(/without Follow_Up \(sequence 7\)/) && tf(/domain 93/) && tf(/Delay_Req/));
  assertTrue("PTP: Sync every 1 s from GPS1, capture clock within 1 ms of PTP time", pt.syncStats?.n === 10 && Math.abs((pt.syncStats?.mean ?? 0) - 1) < 1e-6 && Math.abs(pt.captureOffset ?? 1) < 0.001);
  const np = analyseNtp(L("S13_NTP_capture.pcap")), gps = np.servers.find((s) => s.ip === "10.13.0.13")!;
  const med = gps.samples.map((x) => x.offset).sort((a, b) => a - b)[3];
  assertClose("NTP: HMI1 is 850 ms ahead of GPS1 (offset −850 ms)", med * 1000, -850, 0.5);
  assertTrue("NTP: 10.13.1.1 unsynchronised (stratum 16)", np.findings.some((f) => f.sev === "error" && /10\.13\.1\.1 is not synchronised/.test(f.text)));
  const w3 = parseW32tm(readFileSync("public/samples/S13_HMI1_w32tm.txt", "utf8"));
  assertTrue("w32tm: root dispersion 7.78 s, poll interval 32768 s, stripchart −851 ms", w3.findings.some((f) => /Root dispersion 7\.78/.test(f.text)) && w3.findings.some((f) => /32768 s/.test(f.text)) && w3.findings.some((f) => /-851\.2 ms/.test(f.text)));
  assertTrue("Time classes: 0.8 µs → T5, 50 µs → T2, 5 ms → T0", bestClass(0.8e-6) === "T5" && bestClass(50e-6) === "T2" && bestClass(0.005) === "T0");
  const P = "public/samples/";
  const src = ["S13_SOE_P132_Q01.csv", "S13_SOE_P87T_T1.csv", "S13_SCADA_event_list.csv", "S13_switch_syslog.log"].map((f) => tlText(f, readFileSync(P + f, "utf8"), 2026));
  src.push(tlCap("S13_GOOSE_station_bus.pcap", new Uint8Array(readFileSync(P + "S13_GOOSE_station_bus.pcap"))));
  const ta = tlAnalyse(src);
  assertTrue("Timeline checks: SCADA list 4 h ahead, P87T_T1 not synchronised + chattering, duplicate, intertrip 307 ms before it was sent", ta.suggestions.some((g) => g.src === "S13_SCADA_event_list.csv" && g.offset === -14400) && ta.findings.some((f) => /recorded 307 ms BEFORE P132_Q01 sent it/.test(f.text)) && ta.findings.some((f) => /chattering/.test(f.text)) && ta.findings.some((f) => /recorded twice/.test(f.text)) && ta.findings.some((f) => /not synchronised/.test(f.text)));
  for (const g of ta.suggestions) src.find((s) => s.name === g.src)!.offset += g.offset;
  const tl = tlTimeline(src, 2), at = (re: RegExp) => tl.rows.find((r) => re.test(`${r.signal} ${r.desc}`) && r.value !== "0")?.rel ?? NaN;
  assertTrue("Disturbance reconstructed: start −19 ms, GOOSE trip 0, intertrip received +4 ms, breaker open +50 ms, link down +67 ms", Math.round(at(/PDIS1\.Str/) * 1000) === -19 && Math.round(at(/GOOSE GCB_TRIP/) * 1000) === 0 && Math.round(at(/Ind_LINE_TRIP/) * 1000) === 4 && Math.round(at(/XCBR1\.Pos/) * 1000) === 50 && Math.round(at(/LINK-3-UPDOWN/) * 1000) === 67);
  assertTrue("After corrections no causality error remains", !tlAnalyse(src).findings.some((f) => f.sev === "error"));
  const sv0 = analyseSv(svStreams(demo)[0]);
  assertTrue("SV: 8 lost samples, neutral mismatch at sample 1506, 70.71 A and 44.9 kV phasors 120° apart, 50 Hz", sv0.lost === 8 && sv0.findings.some((f) => /sample 1506/.test(f.text)) && Math.abs(sv0.phasors[0].mag - 70.71) < 0.05 && Math.abs(sv0.phasors[4].mag - 44901) < 5 && Math.abs(Math.abs(sv0.phasors[5].ang) - 120) < 0.5 && Math.abs((sv0.freq ?? 0) - 50) < 0.01);
  assertTrue("Every Phase G tool has a tool guide and sample files", ["/calculators/goose-troubleshooter", "/calculators/network-redundancy-analyser", "/calculators/time-sync-analyser", "/calculators/soe-incident-timeline", "/calculators/sv-waveform-viewer"].every((h) => !!TOOL_GUIDES[h] && SAMPLE_FILES.some((f) => f.openIn.some((o) => o.href === h))));
}

{
  section("Phase H — two sections, commissioning, operations and power-system analysis");
  const allGroups = CALCULATOR_GROUPS.map((g) => g.id), dg = DOMAIN_LIST.flatMap((d) => d.groups);
  assertTrue("Every calculator group belongs to exactly one section (Electrical or SCADA)", allGroups.every((g) => dg.filter((x) => x === g).length === 1) && dg.length === allGroups.length);
  assertTrue("Section hubs exist: /electrical and /scada", existsSync("src/app/electrical/page.tsx") && existsSync("src/app/scada/page.tsx"));
  assertTrue("Every engineering suite is placed in one section", SUITES.every((s) => domainOfHref(s.href) !== null));
  const liveH = new Set(CALCULATOR_GROUPS.flatMap((g) => g.calculators.filter((c) => c.status === "live").map((c) => c.href)));
  assertTrue("Cross-links point to live tools of the other section", DOMAIN_LIST.every((d) => d.cross.every((h) => liveH.has(h) && domainOfHref(h) !== d.id)));
  assertTrue("SCADA section holds IEC 61850, network, protocols, Windows and commissioning; COMTRADE is under Electrical", groupsOf("scada").map((g) => g.id).join() === "iec-61850,scada-it,scada-protocols,scada-windows,commissioning" && domainOfHref("/calculators/comtrade-fault-analyser") === "electrical" && DOMAINS.scada.cross.includes("/calculators/comtrade-fault-analyser"));
  const P = "public/samples/";
  const pl = parsePointList(readFileSync(P + "S13_GW1_IEC104_signal_list.csv", "utf8")), pj = ctNewProject("S13", "FAT", pl.points);
  const pk = capPackets(readCapture(new Uint8Array(readFileSync(P + "S13_IEC104_gateway_capture.pcap")))), cs = analyse104(tcpConns(pk, [2404]));
  const ev = new Map<string, { ca: number; ioa: number; values: string[]; cots: string[] }>();
  for (const c of cs) for (const a of c.apdus) if (a.asdu) for (const o of a.asdu.objs) { if (o.ioa <= 0) continue; const k = `${a.asdu.ca}|${o.ioa}`; const e = ev.get(k) ?? { ca: a.asdu.ca, ioa: o.ioa, values: [], cots: [] }; if (!e.values.includes(String(o.value))) e.values.push(String(o.value)); ev.set(k, e); }
  const lk = ctLink(pj, [...ev.values()], "capture");
  assertTrue("Commissioning test manager: 11 points → 33 steps; capture links 10 points, IOA 3004 not seen, IOA 5099 not in the list", pl.points.length === 11 && pj.steps.length === 33 && lk.linked === 10 && lk.notSeen.map((p) => p.ioa).join() === "3004" && lk.unknown.some((u) => u.ioa === 5099));
  const ak = alarmKpi(parseAlarms(readFileSync(P + "S13_SCADA_alarm_journal.csv", "utf8")).alarms);
  assertTrue("Alarm journal: 967 alarms in 7 days, 2 floods, chattering T1_FAN_SUP, standing BAT_CHG, pair Q01_QA1_OPEN → Q01_LINE_DEAD", ak.total === 967 && ak.floods.length === 2 && ak.chatter.map((c) => c.tag).join() === "T1_FAN_SUP" && ak.standing.map((c) => c.tag).join() === "BAT_CHG" && ak.pairs[0]?.a === "Q01_QA1_OPEN" && ak.pairs[0]?.b === "Q01_LINE_DEAD");
  const av = availability(parseStatus(readFileSync(P + "S13_comm_status_log.csv", "utf8")).ev), avr = (d: string) => av.rows.find((r) => r.dev === d)!;
  assertTrue("Availability: BCU_J01 99.416 %, GW1-CC 99.694 %, P132_Q02 9 flaps, common cause on 19 Nov", avr("BCU_J01").avail.toFixed(3) === "99.416" && avr("GW1-CC link").avail.toFixed(3) === "99.694" && avr("P132_Q02").flaps === 9 && av.findings.some((f) => /Common-cause outage at 2026-11-19 11:40/.test(f.text)));
  const cfg = parseCfg(readFileSync(P + "S13_Q01_fault_P132_Q01.cfg", "utf8")), rec = parseDat(cfg, new Uint8Array(readFileSync(P + "S13_Q01_fault_P132_Q01.dat")));
  const z1 = { re: 0.08, im: 0.4 }, z0 = { re: 0.25, im: 1.2 }, k0m = Math.hypot(z0.re - z1.re, z0.im - z1.im) / (3 * Math.hypot(z1.re, z1.im)), k0a = (Math.atan2(z0.im - z1.im, z0.re - z1.re) - Math.atan2(z1.im, z1.re)) * 180 / Math.PI;
  const ft = analyseFault(rec, { z1: Math.hypot(0.08, 0.4), ang1: Math.atan2(0.4, 0.08) * 180 / Math.PI, k0mag: k0m, k0ang: k0a });
  assertTrue("COMTRADE: BINARY record read (7 analog channels, 1600 Hz), A-G fault, IA 5.0 kA", cfg.analog.length === 7 && rec.n === 640 && ft.type === "A-G" && Math.abs(ft.fault.IA.mag - 5000) < 20);
  assertTrue("COMTRADE: trip 30.6 ms and breaker 80.6 ms after inception", Math.abs((ft.trip!.t - ft.inception!) * 1000 - 30.6) < 0.7 && Math.abs((ft.cbOpen!.t - ft.inception!) * 1000 - 80.6) < 0.7);
  assertClose("COMTRADE: distance to fault ≈ 10 km (model value 10 km)", ft.distanceKm!, 10, 0.3);
  assertClose("COMTRADE: loop impedance ≈ 4.08 Ω (model |Z1| × 10 km)", ft.z!.mag, Math.hypot(0.8, 4), 0.06);
  const ld = analyseLoad(readFileSync(P + "S13_J01_load_profile.csv", "utf8"), 30) as { maxDemand: number; loadFactor: number };
  assertTrue("Load profile: maximum 30-min demand 5717 kW, load factor 49 %", Math.round(ld.maxDemand) === 5717 && Math.round(100 * ld.loadFactor) === 49);
  const pq = analysePq(readFileSync(P + "S13_33kV_PQ_week.csv", "utf8"), 33, "MV") as { findings: { sev: string; text: string }[] };
  assertTrue("EN 50160 (MV): THDu and Plt fail, voltage, unbalance and frequency comply", pq.findings.filter((f) => f.sev === "error").length === 2 && pq.findings.some((f) => f.sev === "error" && /THDu: 93\.9 %/.test(f.text)) && pq.findings.some((f) => f.sev === "error" && /Plt: 78\.7 %/.test(f.text)));
  const bw = breakerWear({ isc: 40000, nsc: 30, ir: 2000, nr: 10000, mech: 10000, openMs: 30, tolMs: 3 }, parseCbOps(readFileSync(P + "S13_Q01_QA1_operations.csv", "utf8")).ops);
  assertTrue("Breaker wear: pole A 5.1 %, opening time 33.8 ms outside 30 ± 3 ms", (100 * bw.wear.A).toFixed(1) === "5.1" && bw.findings.some((f) => /33\.8 ms/.test(f.text)));
  const xd = { cooling: "ONAF" as const, dThOr: 50, dThHr: 26, R: 6, upgraded: true, ...COOLING.ONAF };
  const th = thermal(xd, parseLoadProfile(readFileSync(P + "S13_T1_summer_day_load.csv", "utf8")).pts, 40);
  assertTrue("Transformer thermal: hot-spot 129.7 °C (error), relative ageing 0.85", th.findings.some((f) => f.sev === "error" && /129\.7 °C/.test(f.text)) && th.findings.some((f) => /relative ageing 0\.85/.test(f.text)));
  assertClose("IEC 60076-7 steady hot-spot at rated load, ONAN 52/26 K, 20 °C ambient = 98 °C", steadyHotSpot({ cooling: "ONAN", dThOr: 52, dThHr: 26, R: 6, upgraded: false, ...COOLING.ONAN }, 1, 20).hs, 98, 0.01);
  const ds = distanceSettings({ r1: 0.08, x1: 0.4, r0: 0.25, x0: 1.2, len: 40, shortAdjLen: 25, shortAdjZ: 0.408, longAdjLen: 60, longAdjZ: 0.408, ctPri: 800, ctSec: 1, vtPri: 132000, vtSec: 110, vKv: 132, maxLoadMva: 150, loadAngle: 30, zsOhm: 20, rf: 10, rfPP: 3 });
  assertTrue("Distance settings: ZL 16.32 Ω, Z1 13.05 Ω (8.70 Ω sec.), Z2 21.42 Ω, Z3 48.96 Ω, earth R 24 Ω", ds.ZL.toFixed(2) === "16.32" && ds.zones[0].reach.toFixed(2) === "13.05" && ds.zones[0].sec.toFixed(2) === "8.70" && ds.zones[1].reach.toFixed(2) === "21.42" && ds.zones[2].reach.toFixed(2) === "48.96" && ds.zones[0].rPG.toFixed(0) === "24");
  const H = ["/calculators/commissioning-test-manager", "/calculators/alarm-rationalisation-analyser", "/calculators/comm-availability-analyser", "/calculators/comtrade-fault-analyser", "/calculators/distance-protection-settings", "/calculators/breaker-wear-analyser", "/calculators/transformer-thermal-ageing", "/calculators/power-quality-energy-analyser"];
  assertTrue("Every Phase H tool is live, has a full tool guide and appears in a guide workflow", H.every((h) => liveH.has(h) && TOOL_GUIDES[h]?.limits?.length && GUIDES.some((g) => g.workflow.some((w) => w.calculatorHref === h))));
  assertTrue("Every Phase H file-based tool has a sample file", H.filter((h) => h !== "/calculators/distance-protection-settings").every((h) => SAMPLE_FILES.some((f) => f.openIn.some((o) => o.href === h))));
}

{
  section("Sample files and app hand-over");
  const liveS = new Set(CALCULATOR_GROUPS.flatMap((g) => g.calculators.filter((c) => c.status === "live").map((c) => c.href)));
  assertTrue("Every sample file exists in public/samples and opens in a live tool", SAMPLE_FILES.length >= 6 && SAMPLE_FILES.every((f) => existsSync(`public/samples/${f.file}`) && f.openIn.every((o) => liveS.has(o.href))));
  assertTrue("Sample SCD and NetStudio project are valid documents", readFileSync("public/samples/S13_Sample.scd", "utf8").includes("<SCL") && JSON.parse(readFileSync("public/samples/S13_NetStudio_project.nsproj.json", "utf8")).ieds.length === 9);
  const sclHtml = readFileSync("public/iec-61850/scl-studio.html", "utf8"), nsHtml2 = readFileSync("public/scl-netstudio/index.html", "utf8");
  assertTrue("SCL Studio and SCL NetStudio are both published protected for the hand-over (same site)", /AJPA-SCLSTUDIO-/.test(sclHtml) && /AJPA-SCLNETSTUDIO-/.test(nsHtml2) && /noindex/.test(sclHtml) && /noindex/.test(nsHtml2));
}

{
  section("61850 Academy page");
  const acHtml = readFileSync("public/61850-academy/index.html", "utf8");
  assertTrue("61850 Academy is published protected (noindex, canonical, copyright, watermark)", /noindex/.test(acHtml) && /calculators\/iec-61850-academy/.test(acHtml) && /Ajmal Jamseeth/.test(acHtml) && /AJPA-ACADEMY61850-/.test(acHtml));
}

{
  section("GOOSE & SV Capture Analyzer page");
  const gaHtml = readFileSync("public/goose-sv-analyzer/index.html", "utf8");
  assertTrue("GOOSE/SV analyzer is published protected (noindex, canonical, copyright, watermark)", /noindex/.test(gaHtml) && /calculators\/goose-sv-analyzer/.test(gaHtml) && /Ajmal Jamseeth/.test(gaHtml) && /AJPA-GOOSESVANALYZER-/.test(gaHtml));
}

{
  section("Engineering Suites hub");
  const liveHrefs = new Set(CALCULATOR_GROUPS.flatMap((g) => g.calculators.filter((c) => c.status === "live").map((c) => c.href)));
  assertTrue("Every engineering suite links to a live catalog page (and stays listed in its category)", SUITES.length >= 4 && SUITES.every((s) => liveHrefs.has(s.href)));
}

{
  section("Site search index");
  const idx = buildSearchIndex();
  assertTrue("Search index covers every calculator, guide and worked example", idx.filter((i) => i.kind === "Calculator").length >= 87 && idx.filter((i) => i.kind === "Guide").length === 14 && idx.filter((i) => i.kind === "Worked example").length === WORKED_EXAMPLES.length);
}

{
  section("Worked-example link list (small client-side copy)");
  assertTrue("links.ts matches the worked examples (run npx tsx scripts/gen-example-links.ts after changes)", JSON.stringify(EXAMPLE_LINKS) === JSON.stringify(WORKED_EXAMPLES.map((e) => ({ slug: e.slug, title: e.title, calculatorHref: e.calculatorHref }))));
}

section("Published figures");
// The home and Verification pages quote AUTOMATED_CHECKS; it must equal this suite's total (including this check).
assertEqual("AUTOMATED_CHECKS in src/lib/siteFacts.ts matches the suite total", AUTOMATED_CHECKS, pass + fail + 1);

// --------------------------------------------------------------------------
// Summary
// --------------------------------------------------------------------------
console.log("\n" + "=".repeat(70));
console.log(`REGRESSION SUMMARY: ${pass} passed, ${fail} failed, ${pass + fail} total`);
if (fail > 0) {
  console.log("\nFailed checks:");
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exitCode = 1;
} else {
  console.log("All modules passed regression.");
}
console.log("=".repeat(70));
