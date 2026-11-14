// Tool guides for the electrical calculators (part 3: instrumentation,
// hazardous areas, testing, building services, distribution and economics).

import type { ToolGuide } from "./toolGuides";

const DEVICE = "A current browser. The calculation runs on your own device; nothing you enter is uploaded.";

export const ELECTRICAL_GUIDES_3: Record<string, ToolGuide> = {
  "/calculators/current-loop-4-20ma": {
    what: "Voltage budget of a two-wire loop-powered 4–20 mA transmitter: wire drop at 20 mA, voltage left at the transmitter and maximum cable length.",
    can: [
      "Calculate round-trip wire resistance from AWG and one-way length.",
      "Calculate loop resistance, wire drop and voltage at the transmitter at 20 mA.",
      "Check against the transmitter minimum and give the maximum resistance and cable length.",
    ],
    why: [
      "A transmitter that runs short of voltage at high readings clips at the top of the range, which looks like a process problem.",
    ],
    understand: [
      "The worst case is at 20 mA, when every series drop is largest.",
      "Receiver resistance (e.g. 250 Ω for HART) and barriers are part of the loop.",
    ],
    need: [
      "Supply voltage, transmitter minimum voltage, receiver and other series resistance, wire gauge and length.",
      DEVICE,
    ],
    use: [
      "Enter supply and transmitter minimum voltage.",
      "Enter receiver resistance, any barriers and the cable.",
      "Read voltage headroom and maximum length.",
    ],
    output: [
      "Wire and loop resistance, voltage at transmitter, headroom, maximum resistance and length.",
    ],
    interpret: [
      "Keep at least 1–2 V headroom for supply tolerance and ageing.",
    ],
    basis: [
      "Ohm's law; annealed-copper AWG resistance at 20 °C.",
    ],
    limits: [
      "No temperature correction for wire resistance; HART capacitance is checked in the Control Cable tool.",
    ],
  },

  "/calculators/fg-loop": {
    what: "Standby and alarm voltage budget of a two-wire fire and gas detection loop with an end-of-line resistor.",
    can: [
      "Calculate standby current from device quiescent current plus the EOL resistor.",
      "Calculate alarm current with a worst-case number of devices in alarm.",
      "Check the voltage at the farthest device in both states.",
    ],
    why: [
      "A loop that works in standby can fail to signal when several detectors alarm at once.",
    ],
    understand: [
      "Alarm current is much larger than standby current, so the alarm case usually governs.",
    ],
    need: [
      "Supply voltage, loop resistance, device count, standby and alarm currents, EOL value and minimum device voltage.",
      DEVICE,
    ],
    use: [
      "Enter supply and loop data.",
      "Enter device currents and how many alarm together.",
      "Read voltage at the farthest device.",
    ],
    output: [
      "Standby and alarm currents and the end-of-loop voltage with pass/fail.",
    ],
    interpret: [
      "Reduce loop length, use a larger conductor or split the loop if the alarm case fails.",
    ],
    basis: [
      "Generic Ohm's-law loop model.",
    ],
    limits: [
      "Panels with special supervision logic or addressable loops need the manufacturer's loop tables.",
    ],
  },

  "/calculators/thermocouple-rtd": {
    what: "Thermocouple mV to temperature (types K, J, T, E) with cold-junction compensation, and RTD resistance to temperature with lead compensation.",
    can: [
      "Convert thermocouple mV using the NIST ITS-90 inverse polynomials.",
      "Add cold-junction compensation by the law of intermediate temperatures.",
      "Convert Pt100/Pt500/Pt1000 resistance with Callendar-Van Dusen above and below 0 °C.",
      "Compensate lead resistance for 2-, 3- and 4-wire connections.",
    ],
    why: [
      "Checking a transmitter or reading during commissioning needs a trusted conversion and correct compensation.",
    ],
    understand: [
      "A thermocouple measures the difference between hot and cold junctions; the cold-junction voltage must be added.",
      "A 2-wire RTD reads high by the lead resistance; 3-wire cancels it if the leads are equal.",
    ],
    need: [
      "Thermocouple type, measured mV and cold-junction temperature; or RTD type, measured resistance, wiring and lead resistance.",
      DEVICE,
    ],
    use: [
      "Choose thermocouple or RTD.",
      "Enter the measured value and compensation data.",
      "Read the temperature.",
    ],
    output: [
      "Compensated voltage or resistance and temperature.",
    ],
    interpret: [
      "Compare with the transmitter reading; a constant offset often points to the cold-junction or lead setting.",
    ],
    basis: [
      "NIST ITS-90 (Monograph 175); IEC 60751 (α = 0.00385).",
    ],
    limits: [
      "Types N, R, S and B are not implemented.",
    ],
  },

  "/calculators/intrinsic-safety": {
    what: "Entity-concept check (IEC 60079-14) of an associated apparatus with intrinsically safe field apparatus and cable: voltage, current, power, capacitance and inductance.",
    can: [
      "Check Uo ≤ Ui, Io ≤ Ii and Po ≤ Pi.",
      "Calculate cable capacitance and inductance from length and per-length data or common defaults.",
      "Check capacitance and inductance against Co and Lo with the 1 % rule.",
    ],
    why: [
      "An IS loop is only safe if the combined stored energy stays below what the barrier is certified for.",
    ],
    understand: [
      "When both Ci and Li exceed 1 % of Co and Lo, half the Co and Lo values are used.",
      "Cable capacitance often uses most of the budget on long runs.",
    ],
    need: [
      "Barrier Uo, Io, Po, Co, Lo; field device Ui, Ii, Pi, Ci, Li; cable length and data; gas group.",
      DEVICE,
    ],
    use: [
      "Enter barrier and field apparatus parameters.",
      "Enter cable data.",
      "Read the five checks and the summary.",
    ],
    output: [
      "Pass/fail per entity parameter and the effective Co and Lo.",
    ],
    interpret: [
      "Any failure means a different barrier, device or a shorter or lower-capacitance cable.",
    ],
    basis: [
      "IEC 60079-11 and IEC 60079-14.",
    ],
    limits: [
      "Does not replace the descriptive system document or certification review.",
    ],
  },

  "/calculators/esd-energy": {
    what: "Spark energy of an isolated conductive part (E = ½ C V²) compared with the minimum ignition energy of the atmosphere.",
    can: [
      "Calculate discharge energy from capacitance and voltage.",
      "Compare with the MIE and give the margin.",
      "Show gas-group guidance for typical MIE ranges.",
    ],
    why: [
      "An ungrounded metal part can store enough charge to ignite flammable vapour.",
    ],
    understand: [
      "MIE is substance-specific; hydrogen ignites at a small fraction of the energy needed for propane.",
    ],
    need: [
      "Part capacitance to earth, charged voltage and the substance's MIE.",
      DEVICE,
    ],
    use: [
      "Enter capacitance and voltage.",
      "Enter the MIE from material data.",
      "Read spark energy and margin.",
    ],
    output: [
      "Spark energy, pass/fail and margin.",
    ],
    interpret: [
      "The remedy for a fail is bonding the part, not lowering the estimate.",
    ],
    basis: [
      "IEC 60079-32-1; MIE data per IEC 60079-20-1.",
    ],
    limits: [
      "Isolated conductors only; brush and propagating brush discharges are not covered.",
    ],
  },

  "/calculators/insulation-resistance": {
    what: "Checks a 1-minute insulation resistance reading against the IEEE 43-2013 minimum for the winding type, corrected to 40 °C.",
    can: [
      "Give the minimum IR: 100 MΩ, 5 MΩ or kV + 1 MΩ by winding type.",
      "Correct the reading to 40 °C (halving per 10 °C rule of thumb).",
      "Give a pass/fail verdict.",
    ],
    why: [
      "Energising a motor with low insulation resistance risks winding failure.",
    ],
    understand: [
      "IR falls sharply with temperature and moisture; trend corrected values over time.",
    ],
    need: [
      "Measured 1-minute IR, test temperature, winding type and rated voltage.",
      DEVICE,
    ],
    use: [
      "Choose the winding type.",
      "Enter IR, temperature and rated voltage.",
      "Read corrected IR and verdict.",
    ],
    output: [
      "Corrected IR, minimum required and pass/fail.",
    ],
    interpret: [
      "Compare with previous tests; a falling trend matters more than a single value.",
    ],
    basis: [
      "IEEE 43-2013 Table 3.",
    ],
    limits: [
      "Temperature correction is an approximation; use the PI test as well.",
    ],
  },

  "/calculators/polarization-index": {
    what: "Polarization index (IR at 10 min ÷ IR at 1 min) with a condition band and the IEEE 43 minimum for the insulation class.",
    can: [
      "Calculate PI.",
      "Show the condition band and check the class minimum (1.5 Class A, 2.0 Class B/F/H).",
    ],
    why: [
      "PI is largely independent of temperature, so it gives a fairer condition indication than a single IR value.",
    ],
    understand: [
      "Dry, clean insulation shows IR rising over time; wet or contaminated insulation shows little rise.",
    ],
    need: [
      "IR at 1 and 10 minutes and the insulation class.",
      DEVICE,
    ],
    use: [
      "Enter the two readings.",
      "Choose the insulation class.",
      "Read PI and band.",
    ],
    output: [
      "PI, condition band and minimum check.",
    ],
    interpret: [
      "A low PI can be caused by surface contamination; clean and retest before concluding.",
    ],
    basis: [
      "IEEE 43-2013.",
    ],
    limits: [
      "IEEE 43 notes PI may not be meaningful when 1-minute IR is above 5000 MΩ.",
    ],
  },

  "/calculators/lighting-design": {
    what: "Lumen-method lighting design (EN 12464-1 or IES) for interiors and exterior areas, with an EN 1838 emergency lighting check.",
    can: [
      "Use room-type presets with representative illuminance targets.",
      "Calculate room index, required luminaire count and achieved illuminance.",
      "Check EN 1838 escape route, open area and high-risk task minimums and uniformity.",
    ],
    why: [
      "A quick, documented luminaire count for a room before detailed software layout.",
    ],
    understand: [
      "Utilisation factor depends on room index and reflectances; maintenance factor allows for depreciation.",
    ],
    need: [
      "Room dimensions, mounting height, luminaire flux, UF and MF, and the target or room type.",
      DEVICE,
    ],
    use: [
      "Choose the standard and room type.",
      "Enter room and luminaire data.",
      "Read the count and achieved lux; run the emergency check if needed.",
    ],
    output: [
      "Room index, luminaire count, achieved illuminance and emergency pass/fail.",
    ],
    interpret: [
      "The lumen method gives an average; uniformity needs a point-by-point layout.",
    ],
    basis: [
      "EN 12464-1, IES Lighting Handbook, EN 1838.",
    ],
    limits: [
      "No glare, uniformity layout or daylight calculation.",
    ],
  },

  "/calculators/emergency-lighting-duration": {
    what: "Runtime of an emergency lighting battery against the 90-minute reference, or the battery capacity needed for a target duration.",
    can: [
      "Check mode: battery Wh and load W to runtime.",
      "Size mode: required Wh and Ah with DoD, efficiency and ageing allowances.",
      "Grade the result relative to 90 minutes.",
    ],
    why: [
      "Emergency lighting must last the required duration at the end of battery life, not just when new.",
    ],
    understand: [
      "Usable energy = nameplate × DoD × efficiency, reduced further by ageing.",
    ],
    need: [
      "Load, system voltage, battery capacity or target duration, DoD, efficiency and ageing margin.",
      DEVICE,
    ],
    use: [
      "Choose check or size mode.",
      "Enter load and battery data.",
      "Read runtime or required capacity.",
    ],
    output: [
      "Runtime or required capacity and grade.",
    ],
    interpret: [
      "Confirm the required duration with the code and authority in force; some occupancies need longer.",
    ],
    basis: [
      "NFPA 101 §7.9.2.1; NEC 700.12; UL 924.",
    ],
    limits: [
      "Simple energy model; battery temperature effects are not modelled.",
    ],
  },

  "/calculators/enclosure-cooling": {
    what: "Checks whether an enclosure's natural convection keeps internal temperature rise within limits, and sizes a fan if not.",
    can: [
      "Calculate effective surface area by mounting (floor-standing includes the rear face).",
      "Calculate natural convection capacity at the permitted rise.",
      "Size fan airflow when natural convection is not enough.",
    ],
    why: [
      "Electronic equipment life falls quickly above its rated internal temperature.",
    ],
    understand: [
      "Capacity = h × area × ΔT; h is about 5.5 W/(m²·K) for bare steel.",
    ],
    need: [
      "Enclosure dimensions, mounting, internal losses, ambient and maximum internal temperature.",
      DEVICE,
    ],
    use: [
      "Enter dimensions and mounting.",
      "Enter losses and temperatures.",
      "Read capacity and required airflow.",
    ],
    output: [
      "Effective area, natural capacity, pass/fail and fan airflow.",
    ],
    interpret: [
      "Add margin for filter pressure drop when choosing the fan.",
    ],
    basis: [
      "IEC 60890-derived method as published by enclosure manufacturers.",
    ],
    limits: [
      "No solar gain, altitude derating or internal hot spots.",
    ],
  },

  "/calculators/heat-tracing": {
    what: "Trace-heating power from pipe heat loss, heater cable selection and circuit current and breaker check.",
    can: [
      "Calculate heat loss per metre through the insulation.",
      "Apply a design factor and check the heater's rated W/m.",
      "Calculate circuit power and current, check the breaker and optional voltage drop.",
    ],
    why: [
      "An undersized heater lets pipes freeze or process fluids solidify.",
    ],
    understand: [
      "Heat loss depends on the temperature difference and the insulation's thickness and conductivity.",
    ],
    need: [
      "Pipe diameter, insulation, maintain and minimum ambient temperature, heater rating, circuit length and voltage.",
      DEVICE,
    ],
    use: [
      "Enter pipe and insulation data.",
      "Enter temperatures and heater data.",
      "Read heat loss, adequacy and circuit checks.",
    ],
    output: [
      "Heat loss, required output, adequacy, circuit current and breaker check.",
    ],
    interpret: [
      "Valves, flanges and supports need extra cable; add allowances per manufacturer guidance.",
    ],
    basis: [
      "Cylindrical conduction heat loss; IEC 60079-30 for hazardous areas.",
    ],
    limits: [
      "No heat-up time or start-up current for self-regulating cables.",
    ],
  },

  "/calculators/elevator-energy": {
    what: "Annual energy of a traction elevator from running power, duty cycle, regenerative credit and standby power.",
    can: [
      "Calculate running power from load, speed, balance factor and efficiency.",
      "Calculate energy per trip, daily running and standby energy, and annual energy.",
    ],
    why: [
      "Energy estimates support drive and regeneration decisions and building energy reports.",
    ],
    understand: [
      "Standby energy is often a large share for lightly used lifts.",
    ],
    need: [
      "Rated load, speed, balance factor, efficiency, trip time, trips per day, standby power and days per year.",
      DEVICE,
    ],
    use: [
      "Enter lift data.",
      "Enter usage and standby data.",
      "Read annual energy.",
    ],
    output: [
      "Running power, energy per trip, daily and annual energy.",
    ],
    interpret: [
      "Compare options with and without regeneration on the same usage.",
    ],
    basis: [
      "ISO 25745-2 structure; standard lift motor power formula.",
    ],
    limits: [
      "Regeneration is a flat percentage; not an ISO 25745-2 classification.",
    ],
  },

  "/calculators/nec-residential-load": {
    what: "Single-family dwelling service load by the NEC Article 220 standard or optional method, with a minimum service size.",
    can: [
      "Standard method: lighting, small-appliance, laundry, fixed appliances, range, dryer and HVAC with demand factors.",
      "Optional method (220.82) with the selected HVAC demand factor.",
      "Include an EV charger and recommend a service size.",
    ],
    why: [
      "Service size must be justified by a recognised load calculation.",
    ],
    understand: [
      "The optional method often gives a smaller service than the standard method for the same house.",
    ],
    need: [
      "Floor area, appliances and ratings, HVAC loads and EV charger.",
      DEVICE,
    ],
    use: [
      "Choose the method.",
      "Enter area and loads.",
      "Read demand current and service size.",
    ],
    output: [
      "Loads before and after demand, demand current and service size.",
    ],
    interpret: [
      "Use the method accepted by your authority; record which one was used.",
    ],
    basis: [
      "NEC 220.12, 220.52, Table 220.42, 220.53, 220.54, Table 220.55, 220.57, 220.82.",
    ],
    limits: [
      "Single-family only; one range and one dryer.",
    ],
  },

  "/calculators/afci-gfci-requirements": {
    what: "Looks up whether a dwelling branch circuit typically needs AFCI and/or GFCI protection, with the NEC citation.",
    can: [
      "Give AFCI and GFCI requirement per room or area with its citation.",
      "Mark locations that depend on extra context as \"verify locally\".",
    ],
    why: [
      "A quick reminder of the enumerated locations during design and inspection.",
    ],
    understand: [
      "The lists change between NEC editions and local amendments.",
    ],
    need: [
      "The room or area served.",
      DEVICE,
    ],
    use: [
      "Choose the room or area.",
      "Read AFCI and GFCI requirements.",
      "Check the citation against the edition in force.",
    ],
    output: [
      "AFCI and GFCI requirement with citation.",
    ],
    interpret: [
      "\"Verify locally\" means the answer depends on details the tool cannot know.",
    ],
    basis: [
      "NEC 210.12(A) and 210.8(A).",
    ],
    limits: [
      "Dwelling units only; edition and amendments must be confirmed.",
    ],
  },

  "/calculators/panel-balance": {
    what: "Phase balance of a three-phase board and the resulting neutral current from the phasor formula.",
    can: [
      "Calculate average current and maximum deviation.",
      "Identify the most and least loaded phase.",
      "Calculate neutral current with the phasor formula.",
    ],
    why: [
      "Unbalanced boards overload one phase and the neutral.",
    ],
    understand: [
      "In = √(IL1² + IL2² + IL3² − IL1·IL2 − IL2·IL3 − IL3·IL1) for linear loads.",
    ],
    need: [
      "The three phase currents.",
      DEVICE,
    ],
    use: [
      "Enter IL1, IL2 and IL3.",
      "Read deviation and neutral current.",
      "Move circuits from the most to the least loaded phase.",
    ],
    output: [
      "Average, deviation, most/least loaded phase and neutral current.",
    ],
    interpret: [
      "Aim for deviation below about 10 %.",
    ],
    basis: [
      "Unbalanced phasor sum at 120° spacing.",
    ],
    limits: [
      "Triplen harmonics can make neutral current much higher than this formula shows.",
    ],
  },

  "/calculators/diversity-factor": {
    what: "Diversity factor and coincident demand of a group of loads, solving for whichever value is unknown.",
    can: [
      "Calculate DF from sum of peaks and coincident peak.",
      "Estimate coincident demand from an assumed DF, or the sum of peaks from coincident demand.",
      "Grade the DF.",
    ],
    why: [
      "Feeders and transformers are sized for coincident demand, not the sum of individual peaks.",
    ],
    understand: [
      "DF = sum of individual maximum demands ÷ coincident maximum demand (≥ 1).",
    ],
    need: [
      "Two of: sum of peaks, coincident peak, diversity factor.",
      DEVICE,
    ],
    use: [
      "Choose what to solve for.",
      "Enter the two known values.",
      "Read the result and grade.",
    ],
    output: [
      "DF, coincident demand or sum of peaks, saving and grade.",
    ],
    interpret: [
      "Assumed DF values should come from metering or planning data for the load type.",
    ],
    basis: [
      "Standard distribution-planning relation.",
    ],
    limits: [
      "Grade bands are a sanity check, not design data.",
    ],
  },

  "/calculators/line-losses": {
    what: "Annual I²R energy loss on a distribution line from peak load, diversity factor and load factor using the loss-factor approximation.",
    can: [
      "Calculate coincident peak, peak current and peak loss.",
      "Calculate annual loss and cost from the loss factor.",
    ],
    why: [
      "Technical losses justify reconductoring, voltage upgrades or power factor correction.",
    ],
    understand: [
      "Loss factor is lower than load factor because losses depend on current squared.",
    ],
    need: [
      "Peak load, diversity factor, load factor, line resistance, voltage, PF and energy cost.",
      DEVICE,
    ],
    use: [
      "Enter load and line data.",
      "Enter load factor and cost.",
      "Read annual loss and cost.",
    ],
    output: [
      "Peak current, peak loss, loss factor, annual loss and cost.",
    ],
    interpret: [
      "Compare annual loss cost with the cost of the improvement.",
    ],
    basis: [
      "Empirical load-factor-to-loss-factor approximation.",
    ],
    limits: [
      "Use interval data for a rigorous loss factor.",
    ],
  },

  "/calculators/ohl-voltage-regulation": {
    what: "Voltage drop and regulation of a short overhead or underground line from your conductor's R and X per km.",
    can: [
      "Calculate voltage drop (as % of sending voltage), regulation (as % of receiving voltage) and receiving-end voltage.",
    ],
    why: [
      "A quick check that the receiving end stays within the permitted voltage band.",
    ],
    understand: [
      "Drop ≈ √3 I L (R cos φ + X sin φ) for short lines.",
      "Drop and regulation use different bases, so their percentages differ slightly.",
    ],
    need: [
      "Sending voltage, current, PF, length and conductor R and X per km.",
      DEVICE,
    ],
    use: [
      "Enter voltage, current and PF.",
      "Enter length and R and X from the conductor data.",
      "Read drop, regulation and receiving voltage.",
    ],
    output: [
      "Voltage drop, regulation and receiving-end voltage.",
    ],
    interpret: [
      "If the drop is too large, check a larger conductor or a higher voltage.",
    ],
    basis: [
      "Short-line approximate voltage-drop formula.",
    ],
    limits: [
      "No shunt capacitance; not for long or high-voltage lines. No conductor table is built in.",
    ],
  },

  "/calculators/microgrid-stability-estimator": {
    what: "A simple 0–100 stability index for screening islanded microgrids from generation headroom, inertia and reserve margin.",
    can: [
      "Score headroom, inertia and reserve.",
      "Combine them into an index with a class from unstable to robust.",
    ],
    why: [
      "Early concept options can be ranked before detailed dynamic studies.",
    ],
    understand: [
      "The index is a heuristic, not a physical quantity.",
    ],
    need: [
      "Load, dispatchable capacity, inertia factor (0–1) and reserve margin.",
      DEVICE,
    ],
    use: [
      "Enter load and generation.",
      "Enter inertia factor and reserve.",
      "Read scores and index.",
    ],
    output: [
      "Support ratio, three scores, index and class.",
    ],
    interpret: [
      "Use only to compare options; a high index does not prove stability.",
    ],
    basis: [
      "Weighted composite heuristic shown on the page.",
    ],
    limits: [
      "No frequency or voltage transient analysis, protection or inverter control interaction.",
    ],
  },

  "/calculators/pue": {
    what: "Data centre PUE and DCiE from facility and IT energy, with overhead energy and cost.",
    can: [
      "Calculate PUE and DCiE.",
      "Calculate non-IT overhead energy and cost.",
      "Classify against the commonly cited Green Grid scale.",
    ],
    why: [
      "PUE is the standard metric for data centre infrastructure efficiency.",
    ],
    understand: [
      "Both energies must cover the same period and be measured at the defined points.",
    ],
    need: [
      "Total facility energy, IT energy and electricity rate.",
      DEVICE,
    ],
    use: [
      "Enter the two energies.",
      "Enter the rate.",
      "Read PUE, DCiE and overhead cost.",
    ],
    output: [
      "PUE, DCiE, overhead energy and cost and efficiency band.",
    ],
    interpret: [
      "Track PUE over a year; single readings vary with weather and load.",
    ],
    basis: [
      "ISO/IEC 30134-2; The Green Grid PUE definition.",
    ],
    limits: [
      "Bands are informal, not ISO/IEC classes.",
    ],
  },

  "/calculators/tariff": {
    what: "Monthly electricity bill from time-of-use energy, peak demand charge, fixed charge and an optional power factor penalty.",
    can: [
      "Add any number of TOU periods.",
      "Calculate demand charge and PF penalty.",
      "Give total bill and blended rate.",
    ],
    why: [
      "Understanding which part of the bill dominates shows where savings are possible.",
    ],
    understand: [
      "Every rate comes from your utility's tariff; none are built in.",
    ],
    need: [
      "Energy per TOU period, rates, peak demand, demand rate, fixed charge and PF data.",
      DEVICE,
    ],
    use: [
      "Enter TOU periods and rates.",
      "Enter demand, fixed charge and PF data.",
      "Read the bill breakdown.",
    ],
    output: [
      "Energy, demand, PF penalty, fixed charge, total and blended rate.",
    ],
    interpret: [
      "A large demand share suggests peak shaving; a PF penalty suggests correction.",
    ],
    basis: [
      "Your utility's tariff structure.",
    ],
    limits: [
      "PF penalty formula is a common form; utilities differ.",
    ],
  },

  "/calculators/life-cycle-cost": {
    what: "Discounted life-cycle cost comparison of two options with present worth, equivalent annual cost and simple payback.",
    can: [
      "Calculate LCC = initial cost + present worth of operating cost − present worth of salvage.",
      "Calculate equivalent annual cost and simple payback.",
      "Identify the lower-cost option.",
    ],
    why: [
      "The cheapest equipment to buy is often not the cheapest to own.",
    ],
    understand: [
      "Use a nominal discount rate with escalating costs, or a real rate with constant costs, not a mix.",
    ],
    need: [
      "Initial and annual costs, escalation, salvage, discount rate and analysis period for both options.",
      DEVICE,
    ],
    use: [
      "Enter both options.",
      "Enter discount rate and period.",
      "Read LCC, EAC, payback and the lower-cost option.",
    ],
    output: [
      "LCC and EAC per option, savings and payback.",
    ],
    interpret: [
      "Test the sensitivity to discount rate and energy cost before deciding.",
    ],
    basis: [
      "Discounted cash flow; capital recovery factor.",
    ],
    limits: [
      "No periodic overhauls or taxes.",
    ],
  },

  "/calculators/ev-charging": {
    what: "EV charge point circuit design: charging mode, cable, breaker, RCD and earthing guidance, and multi-point site demand with load management.",
    can: [
      "Give mode-specific guidance (Mode 1–4).",
      "Size the cable and breaker for a charge point.",
      "Give RCD type guidance (Type B or Type A/F + RDC-DD) and PEN-conductor warnings.",
      "Calculate raw and diversified site demand with or without load management.",
    ],
    why: [
      "EV circuits are long-duration full loads with DC fault-current risk, which changes cable and RCD choices.",
    ],
    understand: [
      "A DC fault current above 6 mA can blind a Type A RCD; IEC 62955 RDC-DD devices address this.",
    ],
    need: [
      "EVSE rating, phases, earthing arrangement, installation and route data, number of points and diversity.",
      DEVICE,
    ],
    use: [
      "Choose charging mode and earthing.",
      "Enter EVSE and cable data.",
      "Read cable, breaker and RCD guidance; add points for site demand.",
    ],
    output: [
      "Cable size, breaker, RCD type, earthing notes and site design current.",
    ],
    interpret: [
      "Diversity below 1 needs a load management system or local justification.",
    ],
    basis: [
      "IEC 61851-1, IEC 60364-7-722, IEC 62955.",
    ],
    limits: [
      "National rules (e.g. on PME supplies) may add requirements.",
    ],
  },
};
