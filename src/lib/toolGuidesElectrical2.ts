// Tool guides for the electrical calculators (part 2: motors, drives,
// generators, batteries, UPS and renewables).

import type { ToolGuide } from "./toolGuides";

const DEVICE = "A current browser. The calculation runs on your own device; nothing you enter is uploaded.";

export const ELECTRICAL_GUIDES_2: Record<string, ToolGuide> = {
  "/calculators/motor-calculator": {
    what: "Motor circuit sizing to NEC Article 430 (FLC tables, conductor, short-circuit protection, overload, disconnect) or the IEC general method, with a starting voltage-dip check and multi-motor feeder sizing.",
    can: [
      "Look up NEC full-load current from Tables 430.248/430.250, or calculate the IEC design current.",
      "Size branch-circuit conductor (125 % FLC), maximum short-circuit protection (430.52) and disconnect.",
      "Set overload protection at 115 % or 125 % of the nameplate FLA, which you enter separately from the table FLC.",
      "Check starting voltage dip for DOL, star-delta, soft starter or VFD against the source fault level, and size a multi-motor feeder (430 Part V).",
    ],
    why: [
      "NEC sizes conductors and short-circuit protection from table FLC, but overloads from the nameplate; mixing them up is a common error.",
      "A large motor starting on a weak source can dip the voltage enough to stall other equipment.",
    ],
    understand: [
      "Table FLC is used for conductors and short-circuit protection; nameplate FLA is used for overload settings.",
      "Overload is 125 % for service factor ≥ 1.15 or temperature rise ≤ 40 °C, otherwise 115 %.",
      "Starting current depends on the method: DOL takes the full locked-rotor current, a soft starter or VFD a current-limit multiple.",
    ],
    need: [
      "Motor power, voltage, phases and nameplate FLA; service factor or temperature rise.",
      "Starting method, locked-rotor current and source short-circuit capacity for the dip check.",
      DEVICE,
    ],
    use: [
      "Choose NEC or IEC and enter the motor data.",
      "Enter nameplate FLA for the overload setting and the starting data for the dip check.",
      "Read conductor, protection, overload and dip results; add motors for feeder sizing.",
    ],
    output: [
      "FLC, conductor ampacity, maximum OCPD, overload setting, disconnect rating and voltage dip.",
      "Feeder ampacity and OCPD for several motors.",
    ],
    interpret: [
      "A dip above the limit means a stronger source, a different starting method or starting the largest motor first.",
      "The overload setting is a maximum; set the relay at or below it.",
    ],
    basis: [
      "NEC Article 430, Tables 430.248/430.250, 430.22, 430.32, 430.52(C)(1), 430.110 and Part V.",
      "Voltage dip ≈ starting kVA / (starting kVA + source short-circuit kVA).",
    ],
    limits: [
      "Dip estimate ignores motor power factor during starting and source recovery.",
      "Local amendments and the edition in force take precedence.",
    ],
  },

  "/calculators/motor-protection-sizer": {
    what: "Overload relay setting and trip class, contactor size by AC-3/AC-4 category, and earth-fault pickup guidance by system earthing.",
    can: [
      "Set overload at 115 % or 125 % of FLA (NEC 430.32) from service factor or temperature rise.",
      "Choose the IEC 60947-4-1 trip class (10A/10/20/30) from the accelerating time.",
      "Size the contactor for AC-3 or AC-4 duty and flag frequent starting that needs thermal memory.",
      "Give earth-fault pickup guidance for solidly earthed, high-resistance earthed and unearthed systems.",
    ],
    why: [
      "A trip class too fast for the run-up trips on every start; too slow fails to protect a stalled motor.",
      "Inching and plugging (AC-4) wear contactors far faster than normal switching.",
    ],
    understand: [
      "Trip class = maximum trip time in seconds at 7.2 × setting from cold.",
      "AC-4 roughly doubles the needed contactor rating compared with AC-3 (rule of thumb).",
    ],
    need: [
      "Motor FLA, service factor or temperature rise, accelerating time, duty, starts per hour and system earthing.",
      DEVICE,
    ],
    use: [
      "Enter motor and duty data.",
      "Enter starting time and starts per hour.",
      "Read the overload setting, trip class, contactor frame and earth-fault guidance.",
    ],
    output: [
      "Overload setting, trip class, contactor size, thermal-memory flag and earth-fault pickup range.",
    ],
    interpret: [
      "If the accelerating time exceeds class 30, the motor needs a different start method or protection.",
    ],
    basis: [
      "NEC 430.32(A)(1); IEC 60947-4-1 trip classes and utilisation categories; IEC 60034-1 duty classes.",
    ],
    limits: [
      "Earth-fault guidance is typical practice, not a coordination study.",
      "Check the chosen contactor against the manufacturer's AC-3/AC-4 tables.",
    ],
  },

  "/calculators/motor-acceleration-time": {
    what: "Run-up time of a motor and load from total inertia, rated speed and average net accelerating torque.",
    can: [
      "Calculate acceleration time t = J × ω / T_avg.",
      "Grade the result from very fast to very slow.",
    ],
    why: [
      "Run-up time decides the overload trip class and whether the motor overheats during starting.",
    ],
    understand: [
      "Net accelerating torque = motor torque − load torque, averaged over the whole run-up, not the starting torque.",
      "Reduced-voltage starting lowers motor torque roughly with voltage squared.",
    ],
    need: [
      "Total inertia of motor and load (referred to motor shaft), rated speed and average net torque.",
      DEVICE,
    ],
    use: [
      "Enter inertia and speed.",
      "Enter the average net accelerating torque from torque-speed curves.",
      "Read time and compare with the motor's permitted locked-rotor time.",
    ],
    output: [
      "Acceleration time, angular velocity and grade.",
    ],
    interpret: [
      "Time close to the safe stall time needs a detailed study and a suitable trip class.",
    ],
    basis: [
      "Newton's second law for rotation: t = J ω / T, ω = 2πN/60.",
    ],
    limits: [
      "Average torque is an approximation; integrate the torque-speed curves for accuracy.",
    ],
  },

  "/calculators/soft-starter-sizing": {
    what: "Screens a soft starter's rated current against the motor FLA after temperature, altitude and starts-per-hour derating, plus a voltage check.",
    can: [
      "Apply derating for ambient above 40 °C, altitude above 1000 m and frequent starts.",
      "Check derated current against motor FLA and voltage rating against motor voltage.",
    ],
    why: [
      "A soft starter sized on nameplate current alone can overheat in hot or high locations or with frequent starts.",
    ],
    understand: [
      "Soft starter ratings are tied to an AC-53a duty code (start current, start time, starts per hour).",
    ],
    need: [
      "Motor FLA and voltage, soft starter rating, ambient, altitude and starts per hour.",
      DEVICE,
    ],
    use: [
      "Enter motor data.",
      "Enter candidate soft starter rating and site conditions.",
      "Read the derating factors and pass/fail.",
    ],
    output: [
      "Temperature, altitude and duty factors, derated capacity and checks.",
    ],
    interpret: [
      "A pass is a screening result; confirm against the manufacturer's AC-53a table.",
    ],
    basis: [
      "Generic manufacturer-typical derating rates (about 1 %/°C, 1 %/100 m).",
    ],
    limits: [
      "Not a substitute for the selected model's datasheet.",
    ],
  },

  "/calculators/vfd-parameter-selection": {
    what: "Checks motor nameplate data against a candidate VFD: voltage match, current loading, base V/Hz, synchronous speed and slip.",
    can: [
      "Check VFD voltage against motor voltage.",
      "Calculate current loading and grade the match.",
      "Calculate base V/Hz, synchronous speed and slip for commissioning parameters.",
    ],
    why: [
      "Wrong nameplate parameters in the drive cause poor speed control, nuisance trips or motor overheating.",
    ],
    understand: [
      "Ns = 120 f / P; slip = (Ns − N) / Ns.",
      "Variable-torque and constant-torque duty ratings of a drive differ.",
    ],
    need: [
      "Motor voltage, FLA, frequency, poles and rated speed; VFD output voltage and current.",
      DEVICE,
    ],
    use: [
      "Enter motor nameplate data.",
      "Enter VFD ratings.",
      "Read the checks and the parameters to enter in the drive.",
    ],
    output: [
      "Voltage match, current loading, V/Hz, synchronous speed and slip.",
    ],
    interpret: [
      "Loading close to 100 % leaves no margin for overload duty; consider the next drive size.",
    ],
    basis: [
      "Standard motor relations for speed, slip and V/Hz.",
    ],
    limits: [
      "Does not check cable length, dV/dt filtering or carrier-frequency derating.",
    ],
  },

  "/calculators/vfd-savings": {
    what: "Energy and cost saving from replacing throttled flow control of a pump or fan with VFD speed control, using the cubic affinity law.",
    can: [
      "Calculate VFD power at reduced flow: rated power × (flow fraction)³.",
      "Compare with a throttled baseline and give annual energy and cost savings.",
    ],
    why: [
      "A quick estimate supports the business case for a drive retrofit.",
    ],
    understand: [
      "Power varies with the cube of speed only for systems without static head.",
      "Throttled power at reduced flow is usually somewhat below rated power.",
    ],
    need: [
      "Motor power, flow fraction, throttled baseline power, operating hours and energy rate.",
      DEVICE,
    ],
    use: [
      "Enter motor power and the flow fraction.",
      "Enter the baseline power, hours and rate.",
      "Read the power and annual savings.",
    ],
    output: [
      "VFD power, power saving and annual energy and cost savings.",
    ],
    interpret: [
      "With a 100 % baseline the result is an upper bound; use trended power if available.",
    ],
    basis: [
      "Centrifugal affinity laws.",
    ],
    limits: [
      "Ignores static head, drive losses and motor efficiency at part load.",
    ],
  },

  "/calculators/voltage-unbalance": {
    what: "Percentage voltage unbalance from three line voltages and the motor derating factor from the NEMA MG1 curve.",
    can: [
      "Calculate unbalance = maximum deviation from average ÷ average × 100.",
      "Interpolate the derating factor between published points up to 5 %.",
      "Flag unbalance above 5 %.",
    ],
    why: [
      "A small voltage unbalance causes a much larger current unbalance and motor heating.",
    ],
    understand: [
      "Above 5 % unbalance NEMA MG1 advises not to run the motor without consulting the manufacturer.",
    ],
    need: [
      "The three line-to-line voltages.",
      DEVICE,
    ],
    use: [
      "Enter Vab, Vbc and Vca.",
      "Read unbalance and the derating factor.",
      "Apply the factor to the motor rating.",
    ],
    output: [
      "Average voltage, unbalance and derating factor.",
    ],
    interpret: [
      "Find and correct the source of unbalance; derating is a temporary measure.",
    ],
    basis: [
      "NEMA MG1 / ANSI C84.1 voltage unbalance derating curve.",
    ],
    limits: [
      "No extrapolation above 5 %; the NEMA definition differs from the IEC negative-sequence definition.",
    ],
  },

  "/calculators/hvac-electrical-sizing": {
    what: "Branch-circuit sizing for motor-compressors (NEC Article 440) or the IEC general method, including combination loads and VFD-fed motors.",
    can: [
      "Calculate MCA, MOCP and disconnect size from RLA (and LRA).",
      "Size multi-motor combination equipment: largest motor at 125 % + sum of the others.",
      "Size VFD input and output circuits separately.",
    ],
    why: [
      "HVAC equipment uses RLA rather than motor tables, and nameplate MCA/MOCP must be checked against the installation.",
    ],
    understand: [
      "MCA sizes the conductor; MOCP is the maximum protective device.",
    ],
    need: [
      "RLA (and LRA), number of motors, VFD input current if used.",
      DEVICE,
    ],
    use: [
      "Choose NEC or IEC.",
      "Enter compressor and other motor currents.",
      "Read MCA, MOCP and disconnect sizes.",
    ],
    output: [
      "MCA, MOCP, disconnect ampacity and VFD circuit values.",
    ],
    interpret: [
      "Where the nameplate gives MCA/MOCP, it governs; use the tool to check it.",
    ],
    basis: [
      "NEC Article 440; IEC 60364-5-52 / IEC 60947-4-1 general method.",
    ],
    limits: [
      "Single unit; does not size feeders for several units.",
    ],
  },

  "/calculators/gen-xfmr": {
    what: "Generator sizing for running and motor-starting load, transformer losses, efficiency and regulation from test data, and neutral earthing resistor sizing.",
    can: [
      "Size a genset from linear and derated non-linear running load and the motor-starting voltage dip.",
      "Calculate transformer loss and efficiency at any loading, the point of maximum efficiency and Kapp regulation.",
      "Size an NGR/NET with HRG/LRG classification, dissipated power and charging-current check.",
    ],
    why: [
      "Generator size is often decided by the largest motor start, not the running load.",
      "Transformer efficiency at the real average loading drives running cost.",
    ],
    understand: [
      "Dip ≈ starting kVA × Xd / generator kVA (conservative linear approximation).",
      "Maximum efficiency occurs where core loss equals copper loss.",
      "A high-resistance earthing resistor must pass more than the system charging current.",
    ],
    need: [
      "Running loads and power factors, largest motor starting kVA, Xd and permitted dip.",
      "Transformer no-load and load losses, %Z and loading; system voltage and target earth-fault current.",
      DEVICE,
    ],
    use: [
      "Pick the tab: generator, transformer or NGR/NET.",
      "Enter the data for that tab.",
      "Read the governing requirement or loss figures.",
    ],
    output: [
      "Recommended genset kVA and governing case; losses, efficiency and regulation; resistor value and rating.",
    ],
    interpret: [
      "If the dip governs, consider a soft start or larger alternator rather than a larger engine.",
    ],
    basis: [
      "ISO 8528 conventions; IEEE 142 for NGR sizing; Kapp regulation formula.",
    ],
    limits: [
      "Confirm large-motor starting with the generator manufacturer's transient data.",
    ],
  },

  "/calculators/genset-fuel": {
    what: "Runtime on a full tank and fuel cost per hour from your genset's datasheet consumption.",
    can: [
      "Use consumption in L/h directly, or L/kWh applied to the load.",
      "Calculate runtime and cost per hour.",
    ],
    why: [
      "Tank size and refuelling plans for standby or prime power need realistic runtime figures.",
    ],
    understand: [
      "Consumption is not linear with load; use the datasheet value at the operating load.",
    ],
    need: [
      "Tank size, consumption rate (or L/kWh and load) and fuel price.",
      DEVICE,
    ],
    use: [
      "Choose the consumption basis.",
      "Enter tank, rate and price.",
      "Read runtime and cost.",
    ],
    output: [
      "Consumption rate, runtime and cost per hour.",
    ],
    interpret: [
      "Allow for unusable tank volume and fuel reserve when planning.",
    ],
    basis: [
      "Manufacturer datasheet figures; no consumption values are built in.",
    ],
    limits: [
      "No allowance for temperature, altitude or engine condition.",
    ],
  },

  "/calculators/battery-sizing": {
    what: "Stationary lead-acid battery sizing with the IEEE 485 duty-cycle section method, using your manufacturer's Kt table, plus random loads, cell count and charger sizing.",
    can: [
      "Calculate required capacity section by section, each load step weighted by its own Kt.",
      "Apply temperature, ageing and design-margin factors.",
      "Add random loads, check cell count against the equipment voltage window and size the charger.",
      "Stop with a clear message when the duty cycle is longer than the Kt table covers.",
    ],
    why: [
      "Sizing on the worst single period alone can undersize a battery whose duty cycle has several steps.",
    ],
    understand: [
      "Kt is capacity per ampere for a given discharge time and end voltage; it is product-specific.",
      "The ageing factor 1.25 keeps the battery adequate until 80 % capacity.",
    ],
    need: [
      "The duty cycle (loads and durations), the manufacturer's Kt table, end voltage, temperature and voltage window.",
      DEVICE,
    ],
    use: [
      "Enter the system voltage, cell data and voltage window.",
      "Enter the duty cycle and the Kt table.",
      "Read the governing section, required capacity and charger size.",
    ],
    output: [
      "Required capacity per section, governing section, corrected capacity, cell count and charger rating.",
    ],
    interpret: [
      "Choose the next standard cell size above the corrected capacity.",
    ],
    basis: [
      "IEEE 485 section method; IEEE 1188 ageing; IEEE 946 charger sizing.",
    ],
    limits: [
      "Lead-acid only; nickel-cadmium (IEEE 1115) and lithium need their own methods.",
    ],
  },

  "/calculators/ups-sizing": {
    what: "UPS kVA rating from critical load, margin and redundancy, with an approximate battery energy and Ah for the backup time.",
    can: [
      "Size from kW and PF or direct kVA with a design margin.",
      "Size N+1 redundant frames so that any N−1 frames carry the load.",
      "Report kW capability at the UPS output power factor and estimate battery energy and Ah.",
    ],
    why: [
      "UPS ratings are limited by both kVA and kW; a load can exceed the kW rating before the kVA.",
    ],
    understand: [
      "Redundancy means one frame can fail without dropping the load.",
    ],
    need: [
      "Critical load, power factor, margin, number of frames, backup time, DC bus voltage and DoD.",
      DEVICE,
    ],
    use: [
      "Enter the load and margin.",
      "Choose redundancy and enter battery data.",
      "Read the recommended size and battery estimate.",
    ],
    output: [
      "Recommended standard size, kW capability, battery energy and Ah.",
    ],
    interpret: [
      "Use the Battery & DC System Sizing calculator for the final battery design.",
    ],
    basis: [
      "N+1 redundancy convention; battery energy = load × time / (efficiency × DoD).",
    ],
    limits: [
      "Battery figure is an estimate only, not an IEEE 485 design.",
    ],
  },

  "/calculators/energy-storage": {
    what: "BESS sizing: usable and nameplate energy, C-rate, PCS voltage window and power checks, AC cable sizing, multi-bank aggregation and a cycle-life estimate.",
    can: [
      "Convert a power and duration requirement into usable and nameplate energy allowing for DoD and round-trip efficiency.",
      "Check that the C-rate can deliver the required power and that the battery voltage fits the PCS DC range.",
      "Size the AC cable with the same engine as the Cable Sizing calculator.",
      "Aggregate several banks and estimate cycle life against DoD.",
    ],
    why: [
      "Energy, power and voltage limits must all be met; meeting energy alone is not enough.",
    ],
    understand: [
      "Nameplate energy = usable energy / (DoD × efficiency).",
      "C-rate = power / energy; higher C-rates need power-rated cells.",
    ],
    need: [
      "Load power, duration, DoD, efficiency, chemistry, C-rate, PCS DC window and cable route data.",
      DEVICE,
    ],
    use: [
      "Enter the power and duration requirement.",
      "Enter battery and PCS data.",
      "Read energy, checks and cable size; add banks if needed.",
    ],
    output: [
      "Usable and nameplate energy, maximum power, checks, cable size and cycle-life estimate.",
    ],
    interpret: [
      "Allow for capacity fade over life when choosing nameplate energy.",
    ],
    basis: [
      "IEEE 1547, IEC 62933, IEC 61427-2; IEC 60364-5-52 for the cable.",
    ],
    limits: [
      "Cycle-life curve is an approximate Li-ion reference; use cell manufacturer data.",
    ],
  },

  "/calculators/smart-grid-peak-shaving": {
    what: "BESS sizing to shave peak demand to a target, with demand-charge savings and simple payback.",
    can: [
      "Calculate required shave, BESS power with inverter margin and energy with efficiency.",
      "Calculate monthly and annual demand-charge savings and payback from capital cost.",
      "Classify the case from no reduction needed to low benefit.",
    ],
    why: [
      "Demand charges can be a large part of a bill; a quick sizing shows whether peak shaving pays.",
    ],
    understand: [
      "Savings depend on shaving every billing-period peak, not just one.",
    ],
    need: [
      "Current and target peak, peak duration, demand rate, efficiency and capital cost.",
      DEVICE,
    ],
    use: [
      "Enter current and target peak and the peak duration.",
      "Enter tariff and efficiency data.",
      "Read size, savings and payback.",
    ],
    output: [
      "Required shave, power and energy rating, savings, payback and class.",
    ],
    interpret: [
      "Use interval load data to confirm peak duration before purchase.",
    ],
    basis: [
      "Power = shave × margin; energy = shave × duration / efficiency.",
    ],
    limits: [
      "Single peak per billing period; no degradation or multiple tariff windows.",
    ],
  },

  "/calculators/solar-pv": {
    what: "PV string and inverter design: temperature-corrected voltage window, string current, DC/AC cables, DC:AC ratio and multi-string arrays.",
    can: [
      "Calculate cold maximum Voc and hot minimum Vmpp and check them against the inverter MPPT range and maximum DC voltage.",
      "Check string current (Isc × 1.25) against the inverter input.",
      "Size DC and AC cables with the Cable Sizing engine and report the DC:AC ratio.",
      "Combine parallel strings and size string overcurrent protection.",
    ],
    why: [
      "Exceeding the inverter's maximum DC voltage on a cold morning can destroy it.",
    ],
    understand: [
      "Module voltage rises as temperature falls; use the coldest expected site temperature.",
    ],
    need: [
      "Module datasheet (Voc, Vmp, Isc, Imp, temperature coefficients), inverter limits, site temperatures and cable data.",
      DEVICE,
    ],
    use: [
      "Enter module and inverter data.",
      "Set modules per string, strings in parallel and site temperatures.",
      "Read the voltage window, current checks and cable sizes.",
    ],
    output: [
      "Voltage window, current checks, cable sizes, DC:AC ratio and string protection.",
    ],
    interpret: [
      "Choose the number of modules per string that keeps both voltage limits with margin.",
    ],
    basis: [
      "IEC 62548 and IEC 60364-7-712.",
    ],
    limits: [
      "No energy yield simulation or shading analysis.",
    ],
  },

  "/calculators/inverter-sizing": {
    what: "Inverter sizing from a target DC:AC ratio (grid-tied) or from continuous and surge load (off-grid).",
    can: [
      "Recommend inverter AC rating from array DC kW and target ILR, or evaluate a candidate's ILR.",
      "Calculate off-grid continuous and surge kVA from load, PF and surge multiple.",
    ],
    why: [
      "A moderate DC:AC ratio lowers cost per kWh; off-grid inverters must start motors.",
    ],
    understand: [
      "Higher ILR clips some peak energy but raises output at low light.",
    ],
    need: [
      "Array DC rating and target ILR, or continuous load, PF and surge multiple.",
      DEVICE,
    ],
    use: [
      "Choose grid-tied or off-grid.",
      "Enter the array or load data.",
      "Read the recommended rating and grade.",
    ],
    output: [
      "Recommended AC rating, actual ILR and grade, or continuous and surge kVA.",
    ],
    interpret: [
      "Typical grid-tied ILR is 1.1–1.35; higher values need a clipping assessment.",
    ],
    basis: [
      "DC:AC ratio design practice.",
    ],
    limits: [
      "No clipping loss calculation; surge is a simple multiple.",
    ],
  },

  "/calculators/solar-charge-controller-sizing": {
    what: "Required current rating of an off-grid PV charge controller (PWM or MPPT) with the NEC 690.8(A) 125 % factor.",
    can: [
      "PWM: current from string Isc × parallel strings.",
      "MPPT: current from array power ÷ battery voltage.",
      "Apply 125 % and a design margin and round up to a common rating.",
    ],
    why: [
      "An undersized controller limits charging or fails in high irradiance.",
    ],
    understand: [
      "MPPT controllers also have a maximum PV input voltage that must be checked separately.",
    ],
    need: [
      "Controller type, Isc and number of strings, or array power and battery voltage.",
      DEVICE,
    ],
    use: [
      "Choose PWM or MPPT.",
      "Enter array and battery data and the margin.",
      "Read the required and recommended rating.",
    ],
    output: [
      "Base current, required rating and common rating.",
    ],
    interpret: [
      "Check the chosen controller's PV voltage and power limits as well.",
    ],
    basis: [
      "NEC 690.8(A) 125 % continuous-current factor.",
    ],
    limits: [
      "No I-V curve simulation; common ratings are practical, not a standard series.",
    ],
  },

  "/calculators/solar-panel-tilt-angle": {
    what: "Recommended fixed tilt angle from site latitude for year-round, summer or winter production.",
    can: [
      "Give year-round, two-season, summer-biased and winter-biased tilt.",
      "Classify the latitude regime.",
    ],
    why: [
      "A good first tilt choice for preliminary layouts.",
    ],
    understand: [
      "Rule of thumb: tilt ≈ latitude for year-round output, steeper for winter, flatter for summer.",
    ],
    need: [
      "Site latitude and the optimisation target.",
      DEVICE,
    ],
    use: [
      "Enter latitude.",
      "Choose the target.",
      "Read the recommended tilt.",
    ],
    output: [
      "Recommended tilt and latitude regime.",
    ],
    interpret: [
      "Small deviations from the optimum cost little energy; structure and wind may decide.",
    ],
    basis: [
      "Widely published latitude-based tilt rules.",
    ],
    limits: [
      "Not an irradiance simulation; snow, soiling and local climate are not modelled.",
    ],
  },

  "/calculators/wind-turbine-power-output": {
    what: "Electrical output of a wind turbine from rotor diameter, wind speed, air density, power coefficient and generator efficiency.",
    can: [
      "Calculate swept area and power P = ½ ρ A v³ Cp η.",
      "Flag a Cp above the Betz limit (0.593).",
    ],
    why: [
      "A quick estimate of scale for preliminary studies.",
    ],
    understand: [
      "Power grows with the cube of wind speed, so the speed input dominates accuracy.",
    ],
    need: [
      "Rotor diameter, wind speed, air density, Cp and generator efficiency.",
      DEVICE,
    ],
    use: [
      "Enter rotor and air data.",
      "Enter wind speed and Cp.",
      "Read power output.",
    ],
    output: [
      "Swept area, power in W and kW, grade and warnings.",
    ],
    interpret: [
      "Use the manufacturer's power curve for energy estimates.",
    ],
    basis: [
      "Actuator-disc power equation with the Betz limit.",
    ],
    limits: [
      "No cut-in, rated or cut-out speeds; no wind distribution.",
    ],
  },

  "/calculators/emergency-power": {
    what: "NFPA 110 Type/Class classification, UPS-to-generator bridge timing check and staged load pickup planner.",
    can: [
      "Classify Type from maximum interruption time and Class from minimum runtime.",
      "Check genset ready time (start delay + crank-to-rated + transfer) against UPS autonomy with margin.",
      "Plan load steps against single-step acceptance, cumulative loading and priority order.",
    ],
    why: [
      "The UPS must bridge until the generator is ready, and the generator must accept each load step.",
    ],
    understand: [
      "Type 10 = power restored within 10 s; Class = runtime in hours.",
    ],
    need: [
      "Required interruption and runtime, ATS and genset timings, UPS autonomy, generator rating and load steps.",
      DEVICE,
    ],
    use: [
      "Enter the required Type/Class inputs.",
      "Enter timings and UPS autonomy.",
      "Add load steps and check each step.",
    ],
    output: [
      "NFPA 110 Type and Class, bridge check and step-by-step loading.",
    ],
    interpret: [
      "A step above the acceptance limit needs splitting or a sequenced transfer.",
    ],
    basis: [
      "NFPA 110; ISO 8528 load acceptance conventions.",
    ],
    limits: [
      "No transient frequency/voltage simulation.",
    ],
  },

  "/calculators/transfer-switch-sizing": {
    what: "Transfer switch ampere rating from the standby load with the 125 % continuous factor, rounded to a standard UL 1008 rating.",
    can: [
      "Enter load in amps or as kW/kVA with voltage, phases and PF.",
      "Apply 125 % to the continuous part and 100 % to the rest.",
      "Round up to the next standard rating.",
    ],
    why: [
      "The switch must carry the full transferred load continuously.",
    ],
    understand: [
      "The withstand and closing rating (WCR) against fault current is a separate check.",
    ],
    need: [
      "Connected load, continuous fraction, voltage, phases and PF.",
      DEVICE,
    ],
    use: [
      "Choose the load entry method.",
      "Enter the load and continuous fraction.",
      "Read the minimum and recommended rating.",
    ],
    output: [
      "Load current, minimum rating and recommended standard rating.",
    ],
    interpret: [
      "Confirm WCR, poles and transition type before selecting a product.",
    ],
    basis: [
      "NEC 700/701/702, 125 % continuous-load convention, UL 1008 ratings.",
    ],
    limits: [
      "Continuous rating only.",
    ],
  },

  "/calculators/chp-sizing": {
    what: "Preliminary CHP electrical capacity matched to the smaller of the electrical and thermal baseloads.",
    can: [
      "Calculate candidate sizes from electrical and thermal baseload.",
      "Recommend the smaller one and classify the size.",
    ],
    why: [
      "A CHP sized above either baseload wastes heat or exports electricity at low value.",
    ],
    understand: [
      "Heat-to-power ratio converts thermal baseload into an equivalent electrical size.",
    ],
    need: [
      "Electrical baseload, usable thermal baseload and the unit's heat-to-power ratio.",
      DEVICE,
    ],
    use: [
      "Enter the two baseloads.",
      "Enter the heat-to-power ratio.",
      "Read the recommended size and governing baseload.",
    ],
    output: [
      "Candidate sizes, recommended size, governing baseload and size class.",
    ],
    interpret: [
      "Treat as a screening value before an hourly load-duration analysis.",
    ],
    basis: [
      "Baseload-matching practice: size = min(electrical, thermal / HPR).",
    ],
    limits: [
      "No 8760-hour analysis, tariffs or export rules.",
    ],
  },
};
