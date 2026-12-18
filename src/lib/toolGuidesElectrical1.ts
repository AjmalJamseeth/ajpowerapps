// Tool guides for the electrical calculators (part 1: protection, power
// systems, cables and earthing). Same structure and rules as toolGuides.ts:
// every statement must match what the calculator actually does.

import type { ToolGuide } from "./toolGuides";

const DEVICE = "A current browser. The calculation runs on your own device; nothing you enter is uploaded.";

export const ELECTRICAL_GUIDES_1: Record<string, ToolGuide> = {
  "/calculators/arc-flash-protection-settings": {
    what: "Protection & Arc-Flash Studio: proposes relay setting changes that bring each bus down to a target arc-flash PPE category while keeping the protection graded.",
    can: [
      "Evaluate every bus at maximum fault, minimum fault and the IEEE 1584-2018 reduced arcing current, and compare the incident energy with the target category.",
      "Search for the smallest change: TMS first, then pickup, then an instantaneous element, then (if you allow it) a more inverse curve; downstream relays can be speeded up within their own grading limits.",
      "Re-check grading over the whole current range for every proposal and keep instantaneous elements above downstream maximum fault and inrush.",
      "Show the single-line diagram, time-current chart (before and after), grading, damage-curve and change tables; open and save Protection Coordination Suite project files.",
    ],
    why: [
      "Reducing incident energy usually means faster clearing, and faster clearing can break selectivity. Doing both checks together avoids trading one problem for another.",
      "When settings alone cannot reach the target, the tool says so and states the clearing time still needed, so hardware options (maintenance switch, arc-flash relay) can be justified.",
    ],
    understand: [
      "Incident energy is roughly proportional to arcing current × clearing time; at the reduced arcing current a relay can be much slower, which is why both cases are evaluated.",
      "The grading margin must cover breaker opening time, relay overshoot and errors; the margins are inputs you set, not fixed values.",
      "If the existing settings do not grade, the proposal restores the margin first. That can make an upstream relay slower and raise the energy at its bus; the tool states this at the top of the cautions.",
      "Only three-phase faults at the maximum fault level are graded; currents are referred through transformers by voltage ratio.",
    ],
    need: [
      "The network: buses, sources, transformers, cables and fault levels (maximum and minimum).",
      "Every protective device with its present settings and curve, its load current and inrush.",
      "Bus arc-flash data: equipment class, electrode configuration, working distance and gap.",
      DEVICE,
    ],
    use: [
      "Build the network and enter the protection devices, or open a Protection Coordination Suite project.",
      "Set the target category per bus, the preferred and minimum grading margin, TMS limits and which changes are allowed.",
      "Read the result, the cautions and the before/after time-current chart, then download the report or the project.",
    ],
    output: [
      "Proposed settings per relay with the reason for each change and the resulting incident energy per bus.",
      "Grading table, limiting constraint and hardware recommendations where the target cannot be met.",
    ],
    interpret: [
      "A met target with all grading checks passed is a proposal for a protection engineer to review, not a setting sheet.",
      "Where the limiting constraint is grading, look at the downstream device first; where it is the instantaneous floor, check inrush and downstream fault level data.",
      "A caution that energy rises means the existing settings were faster only because they were not selective.",
    ],
    basis: [
      "IEEE Std 1584-2018 incident energy and arcing-current variation; IEC 60909-0 maximum and minimum fault currents.",
      "IEC 60255-151 and IEEE C37.112 inverse-time curves; NFPA 70E categories as reference values.",
    ],
    limits: [
      "Earth-fault grading, CT saturation and manufacturer-specific curves are not verified.",
      "Relay times exclude tolerance. Re-run the arc-flash study after applying any setting change.",
    ],
  },

  "/calculators/arc-flash-study": {
    what: "A network arc-flash study to IEEE 1584-2018: incident energy, arc-flash boundary and indicative PPE category per bus, with labels and a numbered manual calculation.",
    can: [
      "Apply the full IEEE 1584-2018 model: five electrode configurations, enclosure-size correction, voltage interpolation and the ≤ 600 V equations.",
      "Evaluate maximum and minimum fault currents and the reduced arcing current, and report the worse result.",
      "Model the clearing device as a fixed time or an IDMT relay curve, with a maintenance-mode what-if and the clearing time needed to reach Category 2 or the boundary threshold.",
      "Draw the single-line diagram coloured by category and print warning labels.",
    ],
    why: [
      "Energised work needs a documented incident energy and boundary for each piece of equipment.",
      "Seeing the clearing time needed per bus shows directly where faster protection would change the PPE requirement.",
    ],
    understand: [
      "Incident energy grows with arcing current and with clearing time, and falls with working distance.",
      "A lower fault current can give a higher energy if the protection becomes much slower, which is why the minimum case matters.",
      "When energy is calculated, choose clothing with an arc rating at least equal to it; label with the energy or the category, not both (NFPA 70E 130.5(H)).",
    ],
    need: [
      "Bolted fault currents (maximum and minimum) at each bus, or the network data to calculate them.",
      "Equipment class, electrode configuration, enclosure size, gap and working distance per bus.",
      "Protective device clearing times or relay settings and curves.",
      DEVICE,
    ],
    use: [
      "Enter or build the buses and their protective devices.",
      "Check the electrode configuration and enclosure data for each bus; they change the result considerably.",
      "Review results, the energy-against-time graph and the needed clearing time, then print labels and the report.",
    ],
    output: [
      "Incident energy (cal/cm²), arc-flash boundary, arcing currents and indicative category per bus.",
      "Labels, graphs and a numbered manual calculation that can be checked by hand.",
    ],
    interpret: [
      "Use the worse of maximum and minimum cases; the report states which governs.",
      "Buses above 40 cal/cm² need a design change (faster protection, remote operation) rather than more PPE.",
    ],
    basis: [
      "IEEE Std 1584-2018 equations and correction factors; IEC 60909-0 for bolted fault currents.",
      "NFPA 70E-2018 tables as reference values for categories and approach boundaries.",
    ],
    limits: [
      "Not covered: DC and single-phase systems, systems above 15 kV (Ralph Lee shown as indication only), current-limiting let-through models and multi-stage clearing with several sources.",
      "Results depend on field-verified data and manufacturer time-current curves; use the slow edge of the band.",
    ],
  },

  "/calculators/breaker-fuse-sizer": {
    what: "Sizes a circuit breaker or fuse for a general load (NEC or IEC 60364-4-43) or for a motor's starting current (NEC 430.52), and checks that the device protects the cable.",
    can: [
      "Size general-load protection at 125 % continuous + 100 % non-continuous load and round to the NEC standard size.",
      "Check conductor protection, including the NEC 240.4(B) next-size-up exception.",
      "On the IEC path, apply Ib ≤ In ≤ Iz and I₂ ≤ 1.45 × Iz with the device-specific conventional operating current (fuse 1.6 × In, breaker 1.45 × In).",
      "Size motor branch-circuit protection by NEC device type, with the 430.52(C)(1)(b) exception ceiling shown separately.",
    ],
    why: [
      "The protective device must carry the load without tripping and still protect the cable; both checks fail in practice more often than the arithmetic suggests.",
      "Fuses and breakers are not interchangeable on a tight cable under IEC rules, and this tool shows the difference.",
    ],
    understand: [
      "Continuous load in NEC terms means three hours or more at maximum current.",
      "Iz is the cable's installed current-carrying capacity after derating, not the table value.",
      "The motor percentages of NEC 430.52 protect against short circuits and earth faults; overload protection is separate.",
    ],
    need: [
      "Load currents (continuous and non-continuous) or the motor full-load current.",
      "The cable's installed ampacity Iz and the device type.",
      DEVICE,
    ],
    use: [
      "Choose the standard basis (NEC or IEC) and the load kind (general or motor).",
      "Enter the load currents, cable ampacity and device type.",
      "Read the recommended size and check every condition is green; if not, increase the cable or change the device type.",
    ],
    output: [
      "Minimum and recommended standard device rating.",
      "Conductor protection and IEC I₂ checks, and for motors the exception ceiling.",
    ],
    interpret: [
      "A failing 1.45 × Iz check means the cable is not protected against overload; choose a larger cable or a breaker instead of a fuse.",
      "The 430.52 exception ceiling is only for motors that will not start at the normal setting.",
    ],
    basis: [
      "NEC 210.19(A)(1), 215.2(A)(1), 240.4, 240.4(B), 240.6(A), 430.52(C)(1).",
      "IEC 60364-4-43 overload conditions.",
    ],
    limits: [
      "Does not check short-circuit breaking capacity, selectivity or let-through energy.",
      "Local amendments and the edition in force take precedence.",
    ],
  },

  "/calculators/busbar-rating": {
    what: "Continuous rating and temperature rise of rectangular busbars from a heat balance, with short-time thermal withstand and electrodynamic force checks.",
    can: [
      "Calculate AC resistance (skin and proximity corrected), I²R loss, temperature rise and hot-spot temperature.",
      "Check the design current against your permissible temperature rise and estimate the maximum continuous current.",
      "Check short-time thermal withstand (adiabatic k-factor) and the force and bending stress on supports during a fault.",
    ],
    why: [
      "Busbar ratings from catalogues assume a specific arrangement; a heat balance shows how your bar size, spacing and mounting change it.",
      "Fault forces decide support spacing, which a continuous rating says nothing about.",
    ],
    understand: [
      "Heat leaves by convection and radiation; emissivity (bare versus painted) and orientation matter.",
      "Several bars per phase do not share current equally at AC because of proximity effect.",
      "Peak fault current (not rms) drives the mechanical force.",
    ],
    need: [
      "Bar width, thickness, number per phase, gap, material and mounting/orientation.",
      "Ambient temperature, permissible rise, design current, fault current, peak current and duration.",
      DEVICE,
    ],
    use: [
      "Enter the bar geometry and material.",
      "Set ambient, permissible rise and the convection and emissivity values that match the installation.",
      "Enter fault current, peak and duration, and support spacing for the withstand and force checks.",
    ],
    output: [
      "Temperature rise, hot-spot temperature, maximum continuous current and pass/fail.",
      "Minimum cross-section for the fault, electrodynamic force and support stress.",
    ],
    interpret: [
      "A small margin on temperature rise is sensitive to the convection coefficient; check that value before relying on it.",
      "A failing stress check is solved by shorter support spacing or a stiffer bar orientation.",
    ],
    basis: [
      "First-principles heat balance (convection and radiation) with every coefficient visible.",
      "IEC 60364-5-54-style k-factors for withstand; IEC 60865-1-style method for forces.",
    ],
    limits: [
      "An engineering approximation, not a substitute for IEC 61439 verification or IEC 60890 where formally required.",
      "Enclosure heating from other equipment is not modelled.",
    ],
  },

  "/calculators/fault-propagation": {
    what: "Estimates the available fault current at each point of a radial chain (source → transformer → cable → panel) with the per-unit Base kVA method.",
    can: [
      "Convert the utility fault level to a source impedance on a common base.",
      "Add any number of transformers and cables, each entered as %Z on its own kVA, converted automatically.",
      "Report fault MVA and fault current at each point.",
    ],
    why: [
      "A quick estimate of fault level down the chain is needed to choose breaking capacities before a full study is available.",
    ],
    understand: [
      "Each element's %Z is rescaled to the common base: %Z_base = %Z × base kVA / element kVA.",
      "Impedances add in series, so fault current falls with every element down the chain.",
      "Magnitudes are added arithmetically here, not as R + jX.",
    ],
    need: [
      "Utility fault level (MVA) and system voltage.",
      "kVA rating and %Z of each transformer and cable section.",
      DEVICE,
    ],
    use: [
      "Set base kVA, system voltage and the source fault level.",
      "Add the elements in order from the source.",
      "Read the fault current at each point and compare with device breaking capacities.",
    ],
    output: [
      "Cumulative %Z, fault MVA and kA at each point.",
    ],
    interpret: [
      "Arithmetic addition overstates impedance, so the fault current shown is slightly low; leave margin when choosing breaking capacity.",
    ],
    basis: [
      "Base kVA (per-unit) short-circuit method.",
    ],
    limits: [
      "Not a substitute for an IEC 60909 or IEEE study: no motor contribution, no X/R, no peak current.",
      "Radial chains only.",
    ],
  },

  "/calculators/generator-fault-contribution": {
    what: "Fault current contribution of each paralleled generator at a common bus, from its rating and subtransient reactance Xd″.",
    can: [
      "Calculate each generator's rated current and fault contribution (I_rated / Xd″).",
      "Sum the contributions at the bus.",
    ],
    why: [
      "Switchgear on a generator bus must withstand the combined initial fault current of all running machines.",
    ],
    understand: [
      "Xd″ governs the first cycles of a fault; the current decays towards transient and then steady-state values.",
      "Connection impedance between generator and bus reduces the real contribution.",
    ],
    need: [
      "System voltage and, for each generator, rated kVA and Xd″ (per unit or %).",
      DEVICE,
    ],
    use: [
      "Enter the system voltage.",
      "Add each generator with its kVA and Xd″.",
      "Read the total and compare with the switchgear rating.",
    ],
    output: [
      "Per-generator contribution and total symmetrical fault current at the bus.",
    ],
    interpret: [
      "This is an upper estimate of the initial symmetrical current; peak and breaking currents need X/R data.",
    ],
    basis: [
      "Subtransient-reactance method: I_fault = I_rated / Xd″ (per unit).",
    ],
    limits: [
      "Ignores network impedance, decay with time, grid and motor contribution.",
      "Not a substitute for a full short-circuit study.",
    ],
  },

  "/calculators/generator-sync": {
    what: "Checks whether an incoming generator can be paralleled: voltage, frequency (slip) and phase-angle difference against acceptance windows you set.",
    can: [
      "Calculate voltage difference (%), slip (Hz) and the beat period.",
      "Check phase-angle difference against the threshold.",
      "Give an overall go / no-go verdict.",
    ],
    why: [
      "Closing out of phase causes large torque and current transients that damage the machine and trip protection.",
    ],
    understand: [
      "Slip sets how fast the phase angle changes; the beat period is the time between in-phase points.",
      "Breaker closing time must be allowed for: the angle keeps moving while the breaker closes.",
    ],
    need: [
      "Generator and bus voltage and frequency, measured phase angle, and your acceptance windows.",
      DEVICE,
    ],
    use: [
      "Enter the measured values for generator and bus.",
      "Set the thresholds from your sync-check relay settings or interconnection agreement.",
      "Read each check and the overall verdict.",
    ],
    output: [
      "Voltage, frequency and angle differences with pass/fail, beat period and verdict.",
    ],
    interpret: [
      "Use it to understand and check sync-check settings, not to decide a live closing by hand.",
    ],
    basis: [
      "Quantities monitored by ANSI device 25 (sync-check); default windows are common starting points, not a standard.",
    ],
    limits: [
      "Does not model breaker closing time or advance angle.",
      "Actual windows depend on machine size and the protection engineer's or utility's requirements.",
    ],
  },

  "/calculators/idmt-earth-fault": {
    what: "Earth-fault (50N/51N) relay setting check: IDMT operating time from the IEC or IEEE curve, plus an optional high-set instantaneous stage.",
    can: [
      "Calculate relay current, plug setting multiplier (PSM) and IDMT operating time.",
      "Add a high-set Ie>> stage with its own definite-time delay.",
      "Show a note when PSM is above 20, where curve accuracy is not defined.",
    ],
    why: [
      "Earth-fault settings need their own check: lower pickups, residual CT connections and different grading partners.",
    ],
    understand: [
      "Pickup must sit above standing residual current from unbalance and CT errors.",
      "PSM = fault current referred to the secondary ÷ pickup; the curve is defined from about 2 to 20 × pickup.",
    ],
    need: [
      "Earth-fault current, CT ratio, curve type, pickup and time multiplier; Ie>> setting and delay if used.",
      DEVICE,
    ],
    use: [
      "Select the curve family and type.",
      "Enter CT ratio, pickup, time multiplier and the fault current.",
      "Read PSM and operating time and compare with the downstream device plus margin.",
    ],
    output: [
      "Secondary current, PSM, IDMT time and the instantaneous stage result.",
    ],
    interpret: [
      "Compare times at the same fault current with the downstream earth-fault device; the difference is your grading margin.",
    ],
    basis: [
      "IEC 60255-151 and IEEE C37.112 curve equations, the same as the IDMT calculator.",
    ],
    limits: [
      "One relay at a time; no coordination plot.",
      "Sensitive earth-fault and restricted earth-fault schemes need their own studies.",
    ],
  },

  "/calculators/transformer-differential": {
    what: "Checks one operating point against a dual-slope percentage-bias differential characteristic (87T).",
    can: [
      "Calculate differential (operate) and restraint (bias) current from two compensated currents.",
      "Apply minimum pickup, slope 1, slope 2 and the knee point.",
      "Give a trip / no-trip verdict and the operate threshold at that restraint.",
    ],
    why: [
      "Checking through-fault and tap-changer cases against the characteristic confirms stability before commissioning.",
    ],
    understand: [
      "Slope 1 covers tap-changer range and CT mismatch; slope 2 covers CT saturation on heavy through faults.",
      "Currents must already be compensated for ratio and vector group.",
    ],
    need: [
      "Compensated currents into and out of the transformer, and the relay's characteristic settings.",
      DEVICE,
    ],
    use: [
      "Enter the characteristic: Id0, slope 1, slope 2 and knee.",
      "Enter the two compensated currents for the case to test.",
      "Read Id, Ir, the threshold and the verdict.",
    ],
    output: [
      "Id, Ir, operate threshold and trip / no-trip.",
    ],
    interpret: [
      "For a through-fault case, the margin between Id and the threshold is your stability margin.",
    ],
    basis: [
      "Percentage-bias differential principle consistent with IEEE C37.91.",
    ],
    limits: [
      "Does not perform CT ratio or vector-group compensation, harmonic restraint or relay-specific bias definitions.",
    ],
  },

  "/calculators/switchgear-short-circuit-rating": {
    what: "Prospective fault current at a transformer secondary and a check of the breaker AIC and equipment SCCR against it.",
    can: [
      "Calculate symmetrical fault current from kVA, secondary voltage and %Z.",
      "Estimate peak asymmetrical current with a conservative multiplier.",
      "Check the protective device AIC and the switchgear SCCR.",
    ],
    why: [
      "Equipment applied above its short-circuit rating can fail violently during a fault (NEC 110.9, 110.10).",
    ],
    understand: [
      "Infinite-source assumption: upstream impedance is ignored, so the result is high (conservative).",
      "Cable impedance reduces fault current away from the transformer.",
    ],
    need: [
      "Transformer kVA, secondary voltage, %Z, device AIC and equipment SCCR.",
      DEVICE,
    ],
    use: [
      "Enter the transformer data.",
      "Enter the AIC and SCCR ratings.",
      "Read the fault current and the two checks.",
    ],
    output: [
      "Symmetrical and approximate peak fault current with pass/fail checks.",
    ],
    interpret: [
      "A pass here is conservative; a fail means a detailed study or higher-rated equipment.",
    ],
    basis: [
      "I_fault = I_FLA / (%Z/100); NEC 110.9 and 110.10.",
    ],
    limits: [
      "Single transformer only; no motor contribution or upstream impedance.",
    ],
  },

  "/calculators/vt-sizing": {
    what: "Voltage transformer selection to IEC 61869-3: voltage factor, ratio, burden against standard outputs, lead voltage drop, protection class and thermal limit.",
    can: [
      "Choose the rated voltage factor from connection and system earthing.",
      "Itemise burden and check it lies within 25–100 % of the rated output.",
      "Calculate secondary lead voltage drop to a remote panel.",
      "Check 3P/6P protection class, thermal limiting output and estimate open-delta residual voltage.",
    ],
    why: [
      "A VT loaded outside its accuracy range or with too much lead drop gives wrong metering and protection inputs.",
    ],
    understand: [
      "Accuracy is only guaranteed between 25 % and 100 % of the rated output.",
      "Voltage factor depends on how the system is earthed: an unearthed system sees full line voltage on healthy phases during an earth fault.",
    ],
    need: [
      "System voltage, earthing, connection, secondary voltage, connected burdens and lead length/size.",
      DEVICE,
    ],
    use: [
      "Select connection, earthing system and secondary voltage.",
      "Enter each burden and the lead data.",
      "Read the recommended output, voltage factor and voltage drop; enable open-delta if needed.",
    ],
    output: [
      "Ratio, voltage factor, total burden, recommended rated output, lead drop and class checks.",
    ],
    interpret: [
      "Choose the smallest standard output that keeps burden above 25 % and below 100 %.",
    ],
    basis: [
      "IEC 61869-3 classes, voltage factors and standard outputs.",
    ],
    limits: [
      "Lead drop ignores burden power factor; open-delta residual voltage is theoretical.",
      "Capacitive VTs (IEC 61869-5) are not covered.",
    ],
  },

  "/calculators/mv-cable": {
    what: "Current rating of three single-core MV/HV cables in trefoil from the IEC 60287 thermal circuit.",
    can: [
      "Build conductor AC resistance (temperature, skin, proximity), dielectric loss and sheath loss factor.",
      "Calculate thermal resistances of insulation, sheath, duct and soil.",
      "Solve iteratively for the current that brings the conductor exactly to its maximum temperature.",
      "Compare solid and single-point bonding, with a warning on standing voltage.",
    ],
    why: [
      "Table ratings assume standard conditions; soil resistivity, depth and bonding change the rating considerably.",
    ],
    understand: [
      "Solid bonding causes circulating sheath currents that heat the cable; single-point bonding avoids them but leaves a standing voltage.",
      "Soil thermal resistivity often dominates the result.",
    ],
    need: [
      "Cable construction dimensions, conductor resistance, materials and maximum temperature.",
      "Burial depth, installation (duct or direct), soil resistivity and ground temperature.",
      DEVICE,
    ],
    use: [
      "Enter the cable construction from the datasheet.",
      "Enter installation and soil data and choose the bonding method.",
      "Read the rating and the loss and thermal-resistance breakdown.",
    ],
    output: [
      "Continuous current rating with every intermediate value.",
    ],
    interpret: [
      "Check which thermal resistance dominates; improving that term (backfill, depth) gives the largest gain.",
    ],
    basis: [
      "IEC 60287-1-1, 60287-2-1 and 60287-3-1; example geometry from CIGRE TB 880.",
    ],
    limits: [
      "Single-core, unarmoured, XLPE, buried only: in-air installation and armoured cables are not covered.",
      "No mutual heating from other circuits, no cyclic rating.",
    ],
  },

  "/calculators/cable-pulling-tension": {
    what: "Pulling tension along a cable route with the IEEE 1185 tension and capstan equations, plus sidewall pressure and jam ratio.",
    can: [
      "Build tension segment by segment over up to six straight or bend sections in pull order.",
      "Apply the weight correction factor for three cables in triangular or cradled form.",
      "Check sidewall bearing pressure at each bend and the jam ratio.",
    ],
    why: [
      "Excess tension or sidewall pressure damages insulation during installation without any visible sign.",
    ],
    understand: [
      "Bends multiply tension (capstan effect), so bends near the end of the pull cost the most.",
      "Pulling from the other end can give a much lower tension.",
      "Jam ratios of 2.6–3.2 risk cables wedging in a conduit.",
    ],
    need: [
      "Cable weight, OD, number of cables, conduit ID, friction coefficient and the route geometry.",
      "Manufacturer limits for tension and sidewall pressure.",
      DEVICE,
    ],
    use: [
      "Enter cable and conduit data and the friction coefficient.",
      "Enter route segments in pull order.",
      "Read tension and pressure checks; try the reverse direction if limits are exceeded.",
    ],
    output: [
      "Tension after each segment, sidewall pressure per bend, jam ratio and checks.",
    ],
    interpret: [
      "Compare the final tension with the manufacturer's maximum, not a generic value.",
    ],
    basis: [
      "IEEE 1185 tension, capstan and sidewall-pressure equations.",
    ],
    limits: [
      "Assumes identical round cables and uniform friction.",
    ],
  },

  "/calculators/cable-tray-ventilation": {
    what: "Open-area ratio of a perforated cable tray: a quick screening indicator of ventilation compared with a solid-bottom tray.",
    can: [
      "Calculate the ratio of open area to tray plan area over an assessed length.",
      "Grade the result from LOW to HIGH.",
    ],
    why: [
      "Ventilation affects cable derating; a quick indicator helps decide whether a solid or perforated tray assumption applies.",
    ],
    understand: [
      "The ratio is a plan-area figure, not a heat-transfer calculation.",
    ],
    need: [
      "Tray width, assessed length and total perforated area.",
      DEVICE,
    ],
    use: [
      "Enter tray width and length.",
      "Enter total open area from the tray datasheet.",
      "Read the ratio and grade.",
    ],
    output: [
      "Ventilation ratio and grade.",
    ],
    interpret: [
      "Use it to choose the installation method in the cable ampacity tools, not to replace derating.",
    ],
    basis: [
      "Open-area ratio = open area / (width × length).",
    ],
    limits: [
      "No convective or ampacity calculation.",
    ],
  },

  "/calculators/duct-bank-heat-rise": {
    what: "Temperature rise of a buried duct bank, or the maximum losses it can dissipate, using an equivalent-cylinder simplification of the Neher-McGrath / IEC 60287 external thermal resistance.",
    can: [
      "Calculate the equivalent diameter from bank width and height.",
      "Calculate external thermal resistance from soil resistivity and depth.",
      "Give temperature rise from total losses, or maximum losses for a temperature limit.",
    ],
    why: [
      "A quick check of whether a duct bank layout can carry the planned losses before a detailed rating study.",
    ],
    understand: [
      "Soil thermal resistivity and depth dominate the external thermal resistance.",
      "Dry soil around a loaded bank can have a much higher resistivity than the design value.",
    ],
    need: [
      "Bank dimensions, depth to centre, soil resistivity, ambient soil temperature and losses or temperature limit.",
      DEVICE,
    ],
    use: [
      "Choose the mode: heat rise or maximum losses.",
      "Enter the bank geometry and soil data.",
      "Enter losses or the temperature limit and read the result.",
    ],
    output: [
      "Equivalent diameter, external thermal resistance and temperature rise or maximum losses.",
    ],
    interpret: [
      "A screening value: if the margin is small, run a full rating study.",
    ],
    basis: [
      "Buried-cylinder external thermal resistance (Neher-McGrath / IEC 60287-2-1).",
    ],
    limits: [
      "Omits the internal geometry of ducts and cables, mutual heating and concrete thermal resistance.",
    ],
  },

  "/calculators/control-cable-sizing": {
    what: "Capacitance-limited length for 4–20 mA / HART loops, conductor size guidance by run length and general EMI separation practice.",
    can: [
      "Calculate total cable capacitance and compare it with the host's maximum.",
      "Give the maximum length the host's capacitance budget allows.",
      "Recommend a minimum conductor size by length and show separation-distance guidance near power or VFD cables.",
    ],
    why: [
      "HART communication fails on long runs when cable capacitance exceeds the host budget, even though the 4–20 mA signal still works.",
    ],
    understand: [
      "The capacitance limit belongs to the host or multiplexer, not to a universal standard.",
    ],
    need: [
      "Cable capacitance per length, length and the host's maximum system capacitance.",
      DEVICE,
    ],
    use: [
      "Enter cable capacitance and length.",
      "Enter the host's maximum capacitance from its datasheet.",
      "Read the check, maximum length and conductor and separation guidance.",
    ],
    output: [
      "Total capacitance, pass/fail, maximum length, conductor size and separation guidance.",
    ],
    interpret: [
      "If the run is too long, use lower-capacitance cable or move the multiplexer closer.",
    ],
    basis: [
      "HART capacitance budget practice; separation figures consistent with IEEE 518 guidance.",
    ],
    limits: [
      "Separation distances are general practice, not verified numeric requirements of IEEE 518.",
    ],
  },

  "/calculators/ground-ring-resistance": {
    what: "Resistance to earth of a single buried ring conductor from soil resistivity, ring diameter, conductor size and depth (IEEE Std 142, Dwight).",
    can: [
      "Calculate ring resistance.",
      "Grade it and check it against your target.",
    ],
    why: [
      "A quick check of whether a ring electrode can meet the earthing target before detailed design.",
    ],
    understand: [
      "Resistance is roughly proportional to soil resistivity and falls slowly with ring size.",
      "Soil resistivity changes with moisture and season.",
    ],
    need: [
      "Soil resistivity, ring diameter, conductor diameter, burial depth and target resistance.",
      DEVICE,
    ],
    use: [
      "Enter soil resistivity from a Wenner test.",
      "Enter ring and conductor dimensions and depth.",
      "Read resistance and the target check.",
    ],
    output: [
      "Resistance to earth, grade and target check.",
    ],
    interpret: [
      "If the target is not met, a larger ring or added rods help more than thicker conductor.",
    ],
    basis: [
      "IEEE Std 142 ring-of-wire (Dwight) formula, the same as the Earthing Grid Design ring option.",
    ],
    limits: [
      "Uniform soil; a fall-of-potential measurement takes precedence for acceptance.",
    ],
  },

  "/calculators/touch-voltage": {
    what: "Touch voltage on exposed parts caused by neutral or earth imbalance current through a ground-path impedance, against IEC 60364-4-41 limits.",
    can: [
      "Calculate ground potential rise from current and impedance.",
      "Apply a touch-voltage factor and compare with the limit for the environment.",
      "Estimate body current with the 1000 Ω reference body resistance (context only).",
    ],
    why: [
      "Standing neutral or earth currents can make exposed metalwork live enough to be felt or to be dangerous.",
    ],
    understand: [
      "The touch-voltage factor is the fraction of GPR across the body; 1.0 is the worst case.",
    ],
    need: [
      "Imbalance current, ground-path impedance, environment and touch-voltage factor.",
      DEVICE,
    ],
    use: [
      "Enter current and impedance.",
      "Choose the environment and touch-voltage factor.",
      "Read touch voltage and pass/fail.",
    ],
    output: [
      "GPR, touch voltage, limit and pass/fail, with indicative body current.",
    ],
    interpret: [
      "A fail calls for finding the source of the current and improving bonding, not only lowering earth resistance.",
    ],
    basis: [
      "IEC 60364-4-41 conventional touch-voltage limits; IEC 60479-1 reference body resistance.",
    ],
    limits: [
      "Not a GPR study; site geometry and soil are not modelled.",
    ],
  },

  "/calculators/spd-rating": {
    what: "Recommends the SPD type for the installation point, a minimum MCOV from system voltage and earthing, and checks the SPD's SCCR.",
    can: [
      "Recommend Type 1, 2 or 3 by location.",
      "Calculate minimum MCOV with a 1.15 margin over the worst-case line-to-earth voltage.",
      "Check MCOV and SCCR of a candidate SPD.",
    ],
    why: [
      "An SPD with too low an MCOV fails during temporary overvoltages; one with too low an SCCR is unsafe at the installation point.",
    ],
    understand: [
      "On ungrounded or high-resistance earthed systems, line-to-earth voltage can rise to line-to-line during a fault.",
    ],
    need: [
      "System voltage, earthing configuration, location, available fault current and the candidate SPD's ratings.",
      DEVICE,
    ],
    use: [
      "Enter system voltage and earthing.",
      "Choose the installation location.",
      "Enter candidate MCOV and SCCR and read the checks.",
    ],
    output: [
      "Recommended type, minimum MCOV and candidate checks.",
    ],
    interpret: [
      "Pick the listed MCOV just above the minimum; much higher MCOV raises the protection level.",
    ],
    basis: [
      "NEC 230.67, Article 242, 285.6/285.7; UL 1449 listed ratings.",
    ],
    limits: [
      "No risk assessment or coordination between SPD stages.",
      "The 1.15 margin is common practice, not an NEC multiplier.",
    ],
  },

  "/calculators/feeder-tap-rule": {
    what: "Checks a feeder tap conductor against the 10-ft, 25-ft or outside unlimited-length tap rules of NEC 240.21(B).",
    can: [
      "Check length, ampacity ratio, physical protection and terminating device for the selected rule.",
      "Give an itemised pass/fail and an overall verdict.",
    ],
    why: [
      "Tap rules allow a smaller conductor only under strict conditions; one missed condition makes the installation non-compliant.",
    ],
    understand: [
      "10-ft tap: ampacity ≥ 1/10 of the feeder OCPD; 25-ft tap: ≥ 1/3.",
    ],
    need: [
      "Tap length, tap ampacity, feeder OCPD rating, terminating OCPD rating and installation conditions.",
      DEVICE,
    ],
    use: [
      "Choose the tap rule.",
      "Enter lengths, ratings and conditions.",
      "Read every condition and the verdict.",
    ],
    output: [
      "Itemised conditions with pass/fail and overall verdict.",
    ],
    interpret: [
      "Every condition must pass; fix the failing one or choose another rule.",
    ],
    basis: [
      "NEC 240.21(B)(1), (B)(2), (B)(5).",
    ],
    limits: [
      "Transformer tap rules (B)(3)/(C) and the high-bay rule (B)(4) are not covered.",
    ],
  },

  "/calculators/static-bonding": {
    what: "Checks a measured bonding resistance to ground against the static-dissipation threshold (NFPA 77, 1 MΩ by default).",
    can: [
      "Pass/fail against the adjustable threshold.",
      "Flag readings above 10 Ω on what should be an all-metal bond.",
    ],
    why: [
      "Isolated conductive parts can accumulate charge and ignite flammable atmospheres.",
    ],
    understand: [
      "1 MΩ is a static-dissipation limit, not an equipment earthing (fault-current) requirement.",
    ],
    need: [
      "Measured resistance and the threshold your procedure uses.",
      DEVICE,
    ],
    use: [
      "Enter the measured resistance.",
      "Confirm the threshold.",
      "Read the verdict and the quality flag.",
    ],
    output: [
      "Adequate / not adequate and the all-metal bond quality flag.",
    ],
    interpret: [
      "A metal bond reading in the kΩ range indicates a poor connection even if it passes for static.",
    ],
    basis: [
      "NFPA 77 commonly cited 1 MΩ threshold.",
    ],
    limits: [
      "Not for protective bonding or fault-clearing paths.",
    ],
  },
};
