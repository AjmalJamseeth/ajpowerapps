// Single source of truth for the calculator catalog: every live calculator's
// name/description/href, organized into logical engineering-domain groups,
// plus a short roadmap list of not-yet-built items. Both the home page and
// the /calculators index import from here, so the two pages can never drift
// out of sync with each other the way the old two-separate-arrays setup did.

import { FEATURES } from "./features";

export type CalcStatus = "live" | "soon";

export interface CalcCard {
  name: string;
  description: string;
  href: string;
  status: CalcStatus;
}

export interface CalcGroup {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
  calculators: CalcCard[];
}

// Not public while FEATURES.studio is false (see features.ts).
const STUDIO_CARD: CalcCard = { name: "Protection & Arc-Flash Studio", description: "One project for the short-circuit network, the arc-flash study and the protection devices (IDMT relays, LSIG/thermal-magnetic breakers, MCB, fuses, motor and custom curves). Set a target PPE category per bus and get TMS, pickup and instantaneous settings that reach it without breaking grading, with time-current chart, damage-curve check and cautions when a target cannot be met.", href: "/calculators/arc-flash-protection-settings", status: "live" };

export const CALCULATOR_GROUPS: CalcGroup[] = [
  {
    id: "short-circuit",
    title: "Short Circuit & Arc Flash",
    description:
      "IEC 60909 fault currents at every bus of a network with an auto-generated single-line diagram, IEEE 1584-2018 arc-flash studies with labels and PPE, plus quick fault-level estimates and switchgear short-circuit rating checks.",
    icon: "CircuitBoard",
    calculators: [
      { name: "IEC 60909 Short-Circuit Calculator", description: "Build a network of buses, utility sources, generators, motors, transformers, cables and ties; get Ik\u2033, peak, breaking, thermal and earth-fault currents at every bus on an auto-generated single-line diagram, with step-by-step working.", href: "/calculators/iec-60909", status: "live" },
      { name: "Arc Flash Study – Full Network (IEEE 1584-2018)", description: "Network arc-flash study: incident energy, boundary and PPE category at every bus on a colour-coded single-line diagram, with boundary and energy graphs, maintenance-mode what-if and printable NFPA 70E style labels.", href: "/calculators/arc-flash-study", status: "live" },
      ...(FEATURES.studio ? [STUDIO_CARD] : []),
      { name: "Arc Flash – Quick Single-Bus Check", description: "Quick single-point incident energy, arc-flash boundary and PPE category — IEEE 1584-2002, the full IEEE 1584-2018 model and Ralph Lee.", href: "/calculators/arc-flash", status: "live" },
      { name: "Fault Current Propagation (Base kVA Method)", description: "Available fault current at successive points down a radial network using the classic Base kVA Method.", href: "/calculators/fault-propagation", status: "live" },
      { name: "Parallel Generator Fault Contribution", description: "Per-generator and total fault current contribution at a common bus, subtransient-reactance method.", href: "/calculators/generator-fault-contribution", status: "live" },
      { name: "Switchgear Short-Circuit Rating", description: "Prospective and peak fault current from transformer kVA/%Z, with OCPD AIC and equipment SCCR adequacy check per NEC 110.9/110.10.", href: "/calculators/switchgear-short-circuit-rating", status: "live" },
      { name: "Busbar & Switchgear Rating", description: "First-principles continuous ampacity and temperature rise for rectangular busbars. Short-time thermal withstand and electrodynamic force check are included.", href: "/calculators/busbar-rating", status: "live" },
    ],
  },
  {
    id: "protection",
    title: "Protection & Relaying",
    description:
      "IDMT relay coordination and grading, differential, distance and earth-fault protection, fault record analysis, breaker wear and breaker/fuse sizing.",
    icon: "ShieldCheck",
    calculators: [
      { name: "Protection Coordination Suite (full workbench)", description: "The complete protection coordination workbench: time-current curves for IDMT, definite-time, LSIG breakers, MCB, fuses and motors, grading checks, damage curves, 87T/87B/87L, distance, 24/32/46/49/51V, 81/27/59, CT/VT sizing and LV board coordination.", href: "/calculators/protection-suite", status: "live" },
      { name: "IDMT Relay Coordination", description: "IEC 60255 & IEEE C37.112 inverse-time curves. Add any number of relays to a chain and check full-range grading margin at every step.", href: "/calculators/idmt", status: "live" },
      { name: "IDMT Earth Fault Relay (50N/51N)", description: "Earth-fault IDMT trip time and optional instantaneous stage, reusing the verified IEC 60255-151 / IEEE C37.112 curve engine.", href: "/calculators/idmt-earth-fault", status: "live" },
      { name: "Transformer Differential Protection (87T)", description: "Percentage-bias dual-slope restraint characteristic trip/no-trip check, IEEE C37.91-consistent.", href: "/calculators/transformer-differential", status: "live" },
      { name: "COMTRADE Viewer & Fault Analyser", description: "Open a COMTRADE disturbance record (1991/1999/2013; ASCII or binary): waveforms, digital channels, phasors, fault type, trip and breaker times, clearance time, apparent impedance and distance to fault.", href: "/calculators/comtrade-fault-analyser", status: "live" },
      { name: "Distance Protection Setting Assistant", description: "Zone 1–3 and reverse-zone reaches and times, k0, resistive reaches limited by load, primary and secondary ohms, with load-encroachment, SIR and short-line checks.", href: "/calculators/distance-protection-settings", status: "live" },
      { name: "Circuit Breaker Wear & Maintenance Analyser", description: "Contact wear per pole from the interrupted-current history against the electrical endurance curve, operations against mechanical endurance, and opening-time trend.", href: "/calculators/breaker-wear-analyser", status: "live" },
      { name: "Circuit Breaker & Fuse Sizer", description: "General continuous/non-continuous load OCPD sizing (NEC 210.19/215.2 + 240.4, or IEC 60364-4-43) and motor starting-current withstand sizing (NEC 430.52).", href: "/calculators/breaker-fuse-sizer", status: "live" },
    ],
  },
  {
    id: "iec-61850",
    title: "IEC 61850 & Substation Automation",
    description:
      "View, check and edit IEC 61850 SCL files (SCD, ICD, CID, IID, SSD) in the browser, design the station network, check GOOSE and sampled-value traffic in Wireshark captures against the standard, and learn IEC 61850 on a live virtual substation.",
    icon: "Network",
    calculators: [
      { name: "IEC 61850 SCL Editor (SCL Studio)", description: "Open, view, validate and edit SCD, ICD, CID, IID and SSD files: substation single-line structure, IED data model, GOOSE and sampled-value publishers and subscribers, report control blocks, communication addressing, file compare and CID export. Files stay on your computer.", href: "/calculators/iec-61850-scl-editor", status: "live" },
      { name: "SCL NetStudio (IEC 61850 network design)", description: "Design the substation network: IP plan with VLSM, VLAN and multicast addressing for GOOSE/SV with switch port membership, bandwidth per port, GOOSE transfer time against TT classes, PRP/HSR sizing, PTP time-error budget, IEC 62443 firewall zones, a switch-port and cable schedule, a network asset register, an architecture drawing with switch-failure analysis and bill of materials, a switch audit (Cisco, Hirschmann HiOS, RUGGEDCOM ROS and GE ML2400 exports; VLAN path per stream, priority queues, LLDP and MAC tables against the plan), a firewall check (Palo Alto, RUGGEDCOM ROX) and a capture analyser to verify on site.", href: "/calculators/scl-netstudio", status: "live" },
      { name: "GOOSE & Sampled Values Capture Analyzer", description: "Check a Wireshark capture (.pcap/.pcapng) against IEC 61850-8-1 and 9-2: addressing, stNum/sqNum, time allowed to live, retransmission, data-set consistency, flags, lost samples, sample rate and synchronisation — 86 checks with clause references, optional comparison with the SCD.", href: "/calculators/goose-sv-analyzer", status: "live" },
      { name: "GOOSE Troubleshooter (why is my GOOSE not working?)", description: "Load the SCD and a capture: every GOOSE stream is checked against its configuration in the order a subscriber applies the checks — present, MAC, APPID, VLAN, priority, gocbRef, goID, data set, confRev, entries, simulation, ndsCom, time allowed to live, sqNum/stNum, quality — with the cause and the fix.", href: "/calculators/goose-troubleshooter", status: "live" },
      { name: "Sampled Values Waveform & Phasor Viewer (9-2LE)", description: "Plot the currents and voltages a merging unit sends, with one-cycle DFT phasors, frequency and sequence components, and checks for lost samples, synchronisation, quality, neutral mismatch and swapped phases.", href: "/calculators/sv-waveform-viewer", status: "live" },
      { name: "Gateway Mapping Builder (IEC 61850 to IEC 104, Modbus, DNP3)", description: "Build the station gateway signal list from the SCD: every reported data-set member and controllable object with an IEC 104 type and IOA, Modbus register and DNP3 point allocated by your rules, checked for conflicts and compared with the point list exported from the gateway tool.", href: "/calculators/gateway-mapping-builder", status: "live" },
      { name: "Interlocking Logic Tester (offline)", description: "Test bay interlocking conditions over every combination of switchgear positions, including intermediate and bad: compare with the specification, check that lost, invalid or test-mode GOOSE inputs block, find '!=' weaknesses and write the FAT/SAT test steps.", href: "/calculators/interlocking-logic-tester", status: "live" },
      { name: "61850 Academy (IEC 61850 training simulator)", description: "Learn IEC 61850 on a live virtual 132/33 kV substation: SCADA control with select-before-operate, interlocking, distance, differential and breaker-failure protection over GOOSE, LGOS supervision, buffered reports, test mode and VLAN faults. Ten guided labs with automatic step checks, a packet sniffer, an incident timeline and quizzes.", href: "/calculators/iec-61850-academy", status: "live" },
    ],
  },
  {
    id: "scada-it",
    title: "SCADA Network & Connectivity",
    description:
      "Why a laptop cannot reach an IED, and whether the station network matches its register: IP addressing and routing checks, address registers, MAC and frame decoding, fibre link budgets, discovery scans against the approved list and certificates.",
    icon: "Router",
    calculators: [
      { name: "SCADA Connectivity Assistant", description: "Can my laptop talk to the IED? Enter both IP addresses, masks and gateways: the assistant checks the addressing from both sides and explains in plain language whether they can talk directly, only through a router or not at all, finds one-way mask mismatches, duplicates and bad gateways, and suggests a working laptop address.", href: "/calculators/scada-connectivity", status: "live" },
      { name: "Fibre-Optic Link Budget", description: "Power budget of 100BASE-FX/LX10 and 1000BASE-SX/LX/LX10/ZX transceivers against fibre, connector and splice loss (TIA-568.3-D) with a safety margin, the IEEE 802.3 reach limit for OS2 and OM1–OM4 fibre, receiver overload and maximum link length.", href: "/calculators/fibre-link-budget", status: "live" },
      { name: "IP Address Register Checker", description: "Paste or open the IP address list of a substation or SCADA network: finds duplicate IPs, MACs and names, network or broadcast addresses, gateways outside their subnet, mixed masks per VLAN and overlapping subnets, with line numbers and CSV export.", href: "/calculators/ip-register-checker", status: "live" },
      { name: "MAC Address & Ethernet Frame Decoder", description: "Paste a MAC address or a frame from Wireshark: GOOSE, SV, PTP, PRP/HSR, MRP, spanning tree or IP multicast recognised; VLAN, priority, EtherType, APPID and the GOOSE/SV fields decoded and checked against IEC 61850; manufacturer from the IEEE OUI file.", href: "/calculators/mac-frame-decoder", status: "live" },
      { name: "Network Discovery Result Checker", description: "Compare an nmap scan, ARP table or IP list with the approved IP / asset register: unknown devices, registered devices not found, IP addresses answered by a different MAC, devices at the wrong address, and open ports that are not on the approved list (Telnet, HTTP, SMB, VNC called out).", href: "/calculators/discovery-result-checker", status: "live" },
      { name: "Certificate Inspector (OPC UA, TLS, IEC 62351)", description: "Open a certificate to see subject, issuer, expiry, key, signature, names and usages, with checks for expiry, weak algorithms, name mismatches, OPC UA ApplicationUri and chain order; SHA-1 thumbprint and SHA-256 fingerprint.", href: "/calculators/certificate-inspector", status: "live" },
    ],
  },
  {
    id: "scada-protocols",
    title: "SCADA Protocols & Capture Analysis",
    description:
      "Telecontrol and station protocols on the wire: IEC 104, Modbus and DNP3 captures, link parameters, serial polling cycles, value conversion, SNMP counters, PRP/HSR/RSTP redundancy, time synchronisation and sequence-of-events timelines.",
    icon: "Activity",
    calculators: [
      { name: "SCADA Protocol Capture Analyser (IEC 104, Modbus TCP, DNP3)", description: "Open a Wireshark capture of a telecontrol link: IEC 104 sequence numbers, k/w/t1–t3, ASDUs with values, quality and time tags, interrogations and commands; Modbus TCP exceptions, response times and the register map; DNP3 CRC, IIN and objects — with findings and frame numbers.", href: "/calculators/scada-protocol-analyser", status: "live" },
      { name: "IEC 60870-5-104 Parameter Checker", description: "Check k, w and the timers t0–t3 of an IEC 104 link against the standard's rules (w ≤ 2/3 k, t2 < t1, ranges) and against the round-trip time and bit rate of slow, radio or satellite links.", href: "/calculators/iec-104-parameter-checker", status: "live" },
      { name: "Serial Line & Polling Cycle Calculator", description: "Character time, Modbus RTU t1.5/t3.5 gaps, request and response times and the polling cycle for N devices on RS-485, radio or WAN links, compared with the required SCADA scan time.", href: "/calculators/serial-polling-calculator", status: "live" },
      { name: "SCADA Value Converter (Modbus, IEC 104, IEC 61850)", description: "Two Modbus registers to float or 32-bit integer in all four byte orders, register notation to protocol address, IEC 104 normalised and short-float values, the CP56Time2a time tag, and IEC 104 / IEC 61850 quality bits.", href: "/calculators/scada-value-converter", status: "live" },
      { name: "SNMP Helper (OID decoder, snmpwalk analyser, SNMPv3)", description: "Decode OIDs of the common MIBs, paste an snmpwalk from a switch for a port table with down links, CRC errors, duplex mismatches and spanning-tree changes, compare two readings for rising errors and port utilisation, and check SNMPv3 security settings.", href: "/calculators/snmp-helper", status: "live" },
      { name: "PRP, HSR & RSTP Capture Analyser", description: "Check network redundancy from a capture: PRP LAN A/B mixing, lost frames, LSDU size, supervision frames and RedBoxes; HSR circulating frames and gaps; RSTP root changes, topology changes and devices running their own spanning tree.", href: "/calculators/network-redundancy-analyser", status: "live" },
      { name: "Time Sync Analyser (PTP, NTP, w32tm)", description: "PTP grandmasters, clock class, UTC offset, domain and delay mechanism against the IEC/IEEE 61850-9-3 power profile; NTP stratum, offset and delay from a capture; w32tm status and stripchart; time sources against IEC 61850-5 classes T0–T5.", href: "/calculators/time-sync-analyser", status: "live" },
      { name: "SOE Checker & Incident Timeline", description: "Merge IED sequence-of-events files, the SCADA event list, syslog, Windows events and captures on one UTC time line; find unsynchronised clocks, local-time sources, duplicates, chattering and effect-before-cause, with suggested corrections.", href: "/calculators/soe-incident-timeline", status: "live" },
    ],
  },
  {
    id: "scada-windows",
    title: "Windows, Servers & Troubleshooting",
    description:
      "Plain-language help for the Windows side of a SCADA system: a guided troubleshooting and escalation assistant, command outputs explained, a read-only health check of servers and HMIs, error and event codes, and performance logs.",
    icon: "ClipboardCheck",
    calculators: [
      { name: "SCADA Troubleshooting & Escalation Assistant", description: "Pick the symptom — no communication, IEC 104 drops, wrong time, slow workstation, logon problems, disk full, GOOSE not received — answer a few questions, and get the likely cause, the actions, the tool to use and a ready escalation ticket with the evidence to attach.", href: "/calculators/scada-troubleshooting-assistant", status: "live" },
      { name: "Command Output Explainer (ipconfig, ping, route, netstat, w32tm)", description: "Paste the output of ipconfig /all, route print, arp -a, ping, tracert, netstat -ano, w32tm or nslookup and get it explained in plain language with the problems flagged: duplicate and link-local addresses, wrong gateways, which route is used, blocked ports, unsynchronised clocks.", href: "/calculators/command-output-explainer", status: "live" },
      { name: "Windows Health Analyser (AJ Collector)", description: "Run the read-only AJ Collector PowerShell script on a SCADA server or HMI — no installation — and open its report: services and crashes, events, boot and logon delays, time, domain, network, listening ports against your approved list, firewall, accounts, security baseline, certificates; baseline comparison and anonymised copy.", href: "/calculators/windows-health-analyser", status: "live" },
      { name: "Windows Error & Event Code Explainer", description: "Meaning, typical causes on SCADA systems and what to check for Windows error codes (10060, 10061, 0x80070005, 1789 …) and event IDs (7031, 1129, 5719, 4625, DCOM 10016 …), covering network, time, domain logon, services, disks, DCOM/OPC DA and TLS.", href: "/calculators/windows-error-event-codes", status: "live" },
      { name: "Performance & Disk Log Analyser", description: "Open a Performance Monitor CSV from a SCADA server or HMI: CPU, memory, disk latency, free space, network and the busiest processes judged against stated thresholds, with memory-leak detection.", href: "/calculators/performance-log-analyser", status: "live" },
    ],
  },
  {
    id: "commissioning",
    title: "Commissioning, Change & Configuration",
    description:
      "Keep substation automation and SCADA systems under control after commissioning: compare versions of registers, tag lists and network designs, log which configuration file is approved and installed in each device, validate SCADA tag databases, and track Windows patches against the vendor's approvals.",
    icon: "ClipboardCheck",
    calculators: [
      { name: "Network & Configuration Change Comparison", description: "Compare the approved and current versions of an IP or asset register, SCADA tag list, port or cable list (CSV/Excel), SCL NetStudio project or AJ Collector report: added, removed and changed items, with the documents to update and tests to repeat for each change.", href: "/calculators/change-comparison", status: "live" },
      { name: "Configuration Version Log (SHA-256)", description: "Record which version of each SCD, CID, switch, RTU, PLC, HMI or firmware file is approved and installed in each device, identified by its SHA-256 fingerprint; read SCL header and history; check any file against the log.", href: "/calculators/configuration-version-log", status: "live" },
      { name: "SCADA Tag Database Validator", description: "Check a SCADA, gateway or RTU tag list: duplicate names and addresses, missing descriptions and units, engineering ranges, alarm limits out of order, Modbus and IEC 104 addressing, naming rules and copied rows.", href: "/calculators/scada-tag-validator", status: "live" },
      { name: "SCADA Patch Compatibility Register", description: "Installed Windows updates from AJ Collector reports against the SCADA vendor's approval list: not approved, under test or withdrawn updates installed, approved updates missing, and redundant servers on different patch levels.", href: "/calculators/patch-compatibility-register", status: "live" },
      { name: "Commissioning Test Manager (FAT / SAT point-to-point)", description: "Turn a signal list into FAT/SAT point-to-point test steps, record results as you test, link evidence from an IEC 104 capture, follow progress and print the report with punch list and sign-off.", href: "/calculators/commissioning-test-manager", status: "live" },
      { name: "Alarm Rationalisation Analyser (EEMUA 191 / ISA-18.2)", description: "Alarm rate per operator, floods, top alarms, chattering and standing alarms, priority distribution and consequential alarms from the SCADA alarm journal.", href: "/calculators/alarm-rationalisation-analyser", status: "live" },
      { name: "Communication Availability Analyser", description: "Availability, MTBF and MTTR per link, outages, flapping links and common-cause outages from a SCADA communication status log, against your target.", href: "/calculators/comm-availability-analyser", status: "live" },
    ],
  },
  {
    id: "cables",
    title: "Cables & Line Engineering",
    description:
      "Cable and conductor sizing, fill and pulling calculations, and overhead/distribution line voltage regulation and losses.",
    icon: "Cable",
    calculators: [
      { name: "Cable Engineering Suite (full workbench)", description: "Complete LV/MV cable design: cable schedule sizing to IEC 60364-5-52 and IEC 60502-2, derating, fault level, earth-fault loop, IEC 60287 rating with mutual heating, sheath bonding, pulling, fill, drums and site test planning.", href: "/calculators/cable-engineering-suite", status: "live" },
      { name: "Cable Sizing & Voltage Drop", description: "IEC 60364-5-52 current-carrying capacity and voltage drop, with derating, short-circuit withstand, CPC sizing and lifecycle cost.", href: "/calculators/cable-sizing", status: "live" },
      { name: "MV Cable Sizing", description: "IEC 60287 first-principles current rating for three single-core MV/HV cables in trefoil, buried direct or in ducts, with sheath losses and dielectric loss.", href: "/calculators/mv-cable", status: "live" },
      { name: "Conduit Fill", description: "NEC Chapter 9 Tables 1, 4 and 5 conduit fill with the smallest compliant trade size, or the IET/BS 7671 space-factor method (about 40% conduit, 45% trunking).", href: "/calculators/conduit-fill", status: "live" },
      { name: "Cable Tray Fill", description: "NEC §392.22 width/area rules by tray type & cable category, or the common 40–50% international area-fill practice.", href: "/calculators/cable-tray-fill", status: "live" },
      { name: "Cable Pulling Tension", description: "IEEE 1185 tension/capstan equations, sidewall bearing pressure & jam ratio.", href: "/calculators/cable-pulling-tension", status: "live" },
      { name: "Control / Instrumentation Cable Sizing", description: "HART/4-20mA capacitance-limited maximum cable length, minimum conductor size guidance, and general EMI separation-distance practice.", href: "/calculators/control-cable-sizing", status: "live" },
      { name: "Overhead Line Voltage Regulation", description: "Voltage drop and regulation from your own conductor R/X per km, current, PF and length.", href: "/calculators/ohl-voltage-regulation", status: "live" },
      { name: "Distribution Line Technical Losses", description: "Annual I²R energy loss estimate from peak load, diversity and load factor, using the loss-factor approximation.", href: "/calculators/line-losses", status: "live" },
      { name: "Wire Size / Ampacity Calculator (NEC)", description: "Full NEC Article 310 four-step derating chain — Table 310.16 base ampacity, ambient correction, bundling adjustment, and 110.14(C) termination cap. Auto-size or check a selected conductor.", href: "/calculators/wire-ampacity-nec", status: "live" },
      { name: "Feeder Tap Rule Calculator (NEC 240.21(B))", description: "10-ft, 25-ft and outside unlimited-length feeder tap compliance checks against length, ampacity ratio, protection and terminal OCPD conditions.", href: "/calculators/feeder-tap-rule", status: "live" },
      { name: "Duct Bank Heat Rise Calculator", description: "Simplified Neher-McGrath / IEC 60287 equal-area equivalent-cylinder external thermal resistance — bank-to-ambient temperature rise or maximum permissible losses.", href: "/calculators/duct-bank-heat-rise", status: "live" },
      { name: "Cable Tray Ventilation Calculator", description: "Open-area (perforation) ratio of a cable tray from width, length and open area, with LOW-HIGH grading.", href: "/calculators/cable-tray-ventilation", status: "live" },
    ],
  },
  {
    id: "earthing",
    title: "Earthing, Lightning & Static Safety",
    description:
      "Earthing grid design, lightning protection and rolling sphere method, touch voltage, and static/ESD hazard checks.",
    icon: "Zap",
    calculators: [
      { name: "Earthing Grid Design", description: "IEEE 80 grid resistance, GPR and tolerable touch/step limits, plus BS 7430 electrode sizing. Mesh/step voltage pass-fail, layered soil and parallel electrodes are included.", href: "/calculators/earthing", status: "live" },
      { name: "Lightning Protection", description: "IEC 62305-1/2 risk assessment and risk management measures — collection area, structure risk and minimum LPS class. Connected-line risk and SPD/LEMP protection sizing are included.", href: "/calculators/lightning-protection", status: "live" },
      { name: "Surge Protection Device (SPD) Rating", description: "SPD Type recommendation by location, minimum MCOV from system voltage/grounding, and SCCR check against available fault current.", href: "/calculators/spd-rating", status: "live" },
      { name: "LPS Rolling Sphere Method", description: "Single air-terminal protection radius against the IEC 62305 rolling sphere for a given LPS class.", href: "/calculators/rolling-sphere", status: "live" },
      { name: "Touch Voltage from Imbalance", description: "Ground potential rise and touch voltage from an unbalanced neutral/earth current, checked against IEC 60364-4-41 limits.", href: "/calculators/touch-voltage", status: "live" },
      { name: "Static Bonding & Grounding Check", description: "Hazardous-area bonding/grounding resistance check against the NFPA 77 static-electricity dissipation threshold.", href: "/calculators/static-bonding", status: "live" },
      { name: "ESD Spark Energy Check", description: "Capacitive discharge spark energy (E=½CV²) vs. atmosphere Minimum Ignition Energy, per IEC 60079-32-1 screening practice.", href: "/calculators/esd-energy", status: "live" },
      { name: "Earth Rod Resistance (single driven rod)", description: "BS 7430 single-rod resistance-to-earth from soil resistivity and rod geometry, graded against the common 25Ω NEC 250.53(A)(2) practical threshold.", href: "/calculators/ground-resistance", status: "live" },
      { name: "Ground Ring Resistance (buried ring electrode)", description: "Single-ring resistance-to-earth (IEEE Std 142 ring-of-wire formula) from soil resistivity, ring diameter, conductor size and burial depth.", href: "/calculators/ground-ring-resistance", status: "live" },
    ],
  },
  {
    id: "transformers",
    title: "Transformers, CT/VT & Condition Testing",
    description:
      "Transformer, CT, VT and busbar sizing/rating, plus insulation resistance and polarization index condition tests.",
    icon: "Waypoints",
    calculators: [
      { name: "CT Sizing & Saturation", description: "IEC 61869-2 CT ratio, itemized burden and ALF/knee-point voltage check. Saturation analysis, metering class, thermal/mechanical withstand and multi-ratio taps are included.", href: "/calculators/ct-sizing", status: "live" },
      { name: "VT Sizing", description: "IEC 61869-3 voltage transformer ratio, voltage factor by earthing system, and burden vs. standard rated outputs. Protection class, thermal limiting output and open-delta residual voltage are included.", href: "/calculators/vt-sizing", status: "live" },
      { name: "Transformer Sizer", description: "Sizes a new transformer (or N-1 redundant group) from connected load, growth/safety margins, ambient and altitude derating, and standard IEC or ANSI/IEEE kVA ratings.", href: "/calculators/transformer-sizer", status: "live" },
      { name: "Generator & Transformer Analysis", description: "Genset sizing for running + motor-starting load, and transformer loss/efficiency/regulation from test data. NGR/NET earthing resistor sizing is included.", href: "/calculators/gen-xfmr", status: "live" },
      { name: "Insulation Resistance Checker", description: "IEEE 43-2013 minimum insulation resistance by winding type (100 MΩ, 5 MΩ or kV + 1 MΩ), with temperature correction to 40 °C.", href: "/calculators/insulation-resistance", status: "live" },
      { name: "Polarization Index (PI)", description: "PI = IR(10min)/IR(1min) with IEEE 43 condition bands and minimum-PI check by insulation class.", href: "/calculators/polarization-index", status: "live" },
      { name: "DGA Analyzer (Transformer Oil)", description: "Dissolved gas analysis for oil-filled transformers: IEC 60599:2022 gas ratios, Duval Triangles 1, 4, 5 and Pentagons, IEEE C57.104-2019 status, gas trends, fleet dashboard, lab PDF import and reports.", href: "/calculators/dga-analyzer", status: "live" },
      { name: "Transformer Thermal Loading & Ageing (IEC 60076-7)", description: "Top-oil and hot-spot temperatures through a load and ambient profile with the IEC 60076-7 dynamic model, relative ageing, loss of life and the maximum continuous load.", href: "/calculators/transformer-thermal-ageing", status: "live" },
    ],
  },
  {
    id: "power-quality",
    title: "Power Quality, Demand & Metering",
    description:
      "Power factor correction, harmonics, demand studies, voltage/load balance, unit conversion and tariff estimation.",
    icon: "Activity",
    calculators: [
      { name: "Power Factor Correction", description: "IEC 60831 capacitor bank sizing with current/kVA reduction. Harmonic resonance, detuning reactor sizing and energy-savings analysis are included.", href: "/calculators/power-factor-correction", status: "live" },
      { name: "Harmonic Analysis", description: "IEEE 519-2014 Table 1 (voltage) & Table 2 (current, TDD-referenced) distortion limit checks. Full per-order breakdown table and K-factor estimate are included.", href: "/calculators/harmonic-analysis", status: "live" },
      { name: "Power Quality & Energy File Analyser", description: "Maximum demand, load factor and profiles from a meter's interval file, and EN 50160 compliance (voltage, THD, flicker, unbalance, frequency) from a week of 10-minute values.", href: "/calculators/power-quality-energy-analyser", status: "live" },
      { name: "Maximum Demand", description: "Load-category demand-factor method with design current and breaker sizing. Multi-board site aggregation & transformer sizing is included.", href: "/calculators/max-demand", status: "live" },
      { name: "Voltage Unbalance & Motor Derating", description: "NEMA-style % voltage unbalance and motor derating factor from the NEMA MG1 / ANSI C84.1 curve.", href: "/calculators/voltage-unbalance", status: "live" },
      { name: "DB Panel Balancer", description: "Per-phase load balance and neutral current from the standard 3-phase phasor formula.", href: "/calculators/panel-balance", status: "live" },
      { name: "kW / kVA / kVAR / Amps Converter", description: "Single-phase and three-phase power-triangle and current conversions from a load profile (voltage, power factor, and any one known quantity).", href: "/calculators/power-converter", status: "live" },
      { name: "Demand Charge / TOU Tariff", description: "Estimates a monthly electricity bill from itemized time-of-use energy, peak demand charge, fixed charge and an optional power-factor penalty.", href: "/calculators/tariff", status: "live" },
      { name: "Diversity Factor — Coincident Demand", description: "Diversity factor and coincident maximum demand for a group of loads on a shared feeder, transformer or panel, with compute and solve-for-unknown modes.", href: "/calculators/diversity-factor", status: "live" },
      { name: "NEC 220 Residential Electrical Load Calculator", description: "Single-family dwelling service load via NEC Art. 220 Standard Method or 220.82 Optional Method, with recommended minimum service size.", href: "/calculators/nec-residential-load", status: "live" },
    ],
  },
  {
    id: "motors",
    title: "Motors & Drives",
    description: "Motor branch-circuit sizing, motor protection, and VFD energy savings.",
    icon: "CircleGauge",
    calculators: [
      { name: "Motor Calculator", description: "NEC Article 430 (FLC tables, branch-circuit/OCPD/overload/disconnect sizing) or IEC general method, plus starting-method voltage-dip check.", href: "/calculators/motor-calculator", status: "live" },
      { name: "Motor Protection Sizer", description: "Overload relay setting & trip class (NEC 430.32 / IEC 60947-4-1), AC-3/AC-4 contactor sizing, and ground-fault pickup guidance by system grounding type.", href: "/calculators/motor-protection-sizer", status: "live" },
      { name: "VFD Energy Savings – Pumps & Fans", description: "Affinity-law (power ∝ speed³) energy and cost savings estimate for switching a centrifugal pump/fan from throttled to VFD control.", href: "/calculators/vfd-savings", status: "live" },
      { name: "Motor Torque Calculator", description: "Steady-state motor or engine shaft torque from output power and operating speed, in N·m or lb-ft.", href: "/calculators/motor-torque", status: "live" },
      { name: "Motor Acceleration Time Calculator", description: "Time to accelerate a motor-load system from standstill to rated speed, from total inertia and average net accelerating torque.", href: "/calculators/motor-acceleration-time", status: "live" },
      { name: "Soft Starter Sizing Calculator", description: "Screens a candidate soft starter's rated current against motor FLA with temperature/altitude/duty derating, plus voltage check.", href: "/calculators/soft-starter-sizing", status: "live" },
      { name: "VFD Parameter Check – Motor Nameplate vs Drive", description: "Motor nameplate vs VFD rating compatibility screen — voltage match, current loading, base V/Hz ratio, synchronous speed, slip.", href: "/calculators/vfd-parameter-selection", status: "live" },
      { name: "VFD Sizing – Drive Rating for a Motor", description: "Recommends the minimum VFD rated output current from motor FLA, Variable/Constant Torque duty type, and ambient/altitude derating — before you shop for a specific drive.", href: "/calculators/vfd-sizing", status: "live" },
    ],
  },
  {
    id: "backup-power",
    title: "Backup Power: Batteries, UPS & Generators",
    description: "Battery sizing, UPS sizing, emergency power sequencing, genset fuel, generator synchronising and transfer switches.",
    icon: "BatteryCharging",
    calculators: [
      { name: "Battery & DC System Sizing", description: "IEEE 485 duty-cycle section method for lead-acid battery capacity. Random loads, cell/voltage window checks and charger sizing are included.", href: "/calculators/battery-sizing", status: "live" },
      { name: "UPS Sizing", description: "Required UPS kVA rating from critical load, margin and redundancy configuration, plus approximate battery energy/Ah for the stated backup time.", href: "/calculators/ups-sizing", status: "live" },
      { name: "Emergency Power (Genset+UPS)", description: "NFPA 110 Type/Class classification, UPS-to-genset bridge timing check, and staged load-step pickup planner.", href: "/calculators/emergency-power", status: "live" },
      { name: "Genset Fuel Consumption & Running Cost", description: "Runtime and hourly cost from tank size and your genset's own fuel consumption rate.", href: "/calculators/genset-fuel", status: "live" },
      { name: "Generator Sync Check", description: "Voltage, frequency and phase-angle synchronization check (ANSI device 25 style) before closing a generator paralleling breaker.", href: "/calculators/generator-sync", status: "live" },
      { name: "Transfer Switch Sizing", description: "NEC Art. 700/701/702 automatic/manual transfer switch ampacity from connected load, 125% continuous-load factor, next standard UL 1008 rating.", href: "/calculators/transfer-switch-sizing", status: "live" },
      { name: "Emergency Lighting Duration", description: "Check emergency lighting battery runtime against the 90-minute NFPA 101 / NEC 700.12 minimum, or size required Wh and Ah capacity with aging, DoD and inverter efficiency.", href: "/calculators/emergency-lighting-duration", status: "live" },
      { name: "Cogeneration (CHP) Sizing", description: "Preliminary CHP electrical capacity from electrical and thermal baseload demand and heat-to-power ratio, sized to the more limiting baseload.", href: "/calculators/chp-sizing", status: "live" },
    ],
  },
  {
    id: "instrumentation",
    title: "Instrumentation & Process Controls",
    description: "4-20mA loop budgets, intrinsic safety, thermocouple/RTD conversion, and fire & gas loop power.",
    icon: "Gauge",
    calculators: [
      { name: "Engineering Sketch Studio (drawing tool)", description: "Single-line diagrams, schematics, loop sheets, P&ID-style sketches and network diagrams in the browser: 620 symbols, terminal-snapping wires, title blocks, BOM, instrument index, terminal and cable schedules, and SVG/DXF/PDF export.", href: "/calculators/engineering-sketch-studio", status: "live" },
      { name: "4-20mA Current Loop", description: "Loop voltage budget for a 2-wire loop-powered transmitter — wire voltage drop, transmitter headroom, and maximum cable length by AWG.", href: "/calculators/current-loop-4-20ma", status: "live" },
      { name: "Intrinsic Safety (IS) Verification", description: "IEC 60079-11 / IEC 60079-14 entity concept — voltage/current/power and capacitance/inductance checks (with the 1% rule) for combining a barrier with IS field apparatus and cable.", href: "/calculators/intrinsic-safety", status: "live" },
      { name: "Thermocouple & RTD", description: "NIST ITS-90 thermocouple mV-to-temperature with cold-junction compensation (K/J/T/E), plus IEC 60751 Callendar-Van Dusen RTD conversion with lead-wire compensation.", href: "/calculators/thermocouple-rtd", status: "live" },
      { name: "Fire & Gas Detection Loop Budget", description: "Standby and alarm-condition voltage budget for a multi-detector fire/gas initiating device circuit with an end-of-line resistor.", href: "/calculators/fg-loop", status: "live" },
    ],
  },
  {
    id: "solar-ev",
    title: "Renewables, EV & Energy Storage",
    description: "Solar PV string and inverter sizing, EV charge points, wind output, battery energy storage (BESS), peak shaving and microgrid screening.",
    icon: "Sun",
    calculators: [
      { name: "Solar PV Sizing", description: "IEC 62548 & IEC 60364-7-712 string voltage window, inverter matching, and DC/AC cable sizing. Multi-string parallel arrays with combiner/feeder sizing are included.", href: "/calculators/solar-pv", status: "live" },
      { name: "EV Charging", description: "IEC 61851-1 / 60364-7-722 / 62955 charge point cable, breaker and RCD sizing. Multi-point site demand with load-management diversity is included.", href: "/calculators/ev-charging", status: "live" },
      { name: "Solar Charge Controller Sizing", description: "Off-grid PWM/MPPT charge controller current rating from array Isc or power/battery voltage, NEC 690.8(A) 125% factor.", href: "/calculators/solar-charge-controller-sizing", status: "live" },
      { name: "Solar Panel Tilt Angle", description: "Recommended fixed-mount PV tilt angle from site latitude — year-round, two-season, summer- or winter-biased.", href: "/calculators/solar-panel-tilt-angle", status: "live" },
      { name: "Inverter Sizing — Solar, Off-Grid & ILR", description: "Grid-tied DC:AC ratio (ILR) sizing/grading, or off-grid continuous + surge inverter capacity from a connected load.", href: "/calculators/inverter-sizing", status: "live" },
      { name: "Wind Turbine Power Output", description: "Electrical power output from rotor diameter, wind speed, air density, power coefficient (Cp) and generator efficiency.", href: "/calculators/wind-turbine-power-output", status: "live" },
      { name: "Energy Storage (BESS)", description: "IEEE 1547 / IEC 62933 usable-energy, nameplate capacity, C-rate and PCS voltage-window sizing with AC cable sizing. Multi-bank site aggregation & cycle-life estimate are included.", href: "/calculators/energy-storage", status: "live" },
      { name: "Smart Grid Peak Shaving (BESS)", description: "BESS power/energy sizing to shave peak demand to a target level, with demand-charge savings and simple payback.", href: "/calculators/smart-grid-peak-shaving", status: "live" },
      { name: "Microgrid Stability Estimator", description: "Simplified 0-100 Stability Index for islanded microgrid screening from generation headroom, inertia and reserve margin.", href: "/calculators/microgrid-stability-estimator", status: "live" },
    ],
  },
  {
    id: "building-services",
    title: "Building Services & Facilities",
    description: "HVAC electrical sizing, lighting design, elevators, data-center PUE, life-cycle cost, and heat management.",
    icon: "Building2",
    calculators: [
      { name: "HVAC Electrical Sizing", description: "Motor-compressor branch-circuit sizing (NEC Art. 440) or IEC general method. Multi-motor combination loads and VFD-fed motors are included.", href: "/calculators/hvac-electrical-sizing", status: "live" },
      { name: "Lighting Design", description: "Lumen method (EN 12464-1 or IES Handbook) for interior rooms. Exterior/area lighting and EN 1838 emergency lighting checks are included.", href: "/calculators/lighting-design", status: "live" },
      { name: "AFCI / GFCI Protection Requirements", description: "Location-based lookup of NEC 210.12(A) AFCI and 210.8(A) GFCI dwelling-unit protection requirements, with citations.", href: "/calculators/afci-gfci-requirements", status: "live" },
      { name: "Elevator Motor Power & Feeder Demand", description: "Traction elevator motor power from load/speed/balance/efficiency, plus NEC Table 620.14 feeder demand factor for a group of elevators.", href: "/calculators/elevator-demand", status: "live" },
      { name: "Elevator Annual Energy Use", description: "Estimates a traction elevator's annual electrical energy use (kWh/year) from running power, duty cycle, regenerative-drive credit and standby power — structured after ISO 25745-2.", href: "/calculators/elevator-energy", status: "live" },
      { name: "Data Center PUE", description: "Power Usage Effectiveness (PUE) & DCiE from facility/IT energy, overhead cost, and a Green Grid efficiency-band classification.", href: "/calculators/pue", status: "live" },
      { name: "Life-Cycle Cost (LCC)", description: "Discounted-cash-flow life-cycle cost comparison of two options (e.g. standard vs. premium efficiency) with present worth, equivalent annual cost and simple payback.", href: "/calculators/life-cycle-cost", status: "live" },
      { name: "Heat Tracing Circuit Sizing", description: "Electrical trace-heating power from pipe insulation heat loss, heater cable selection, and circuit voltage-drop/breaker sizing.", href: "/calculators/heat-tracing", status: "live" },
      { name: "Panel/MCC Enclosure Cooling", description: "Natural-convection heat-dissipation check for panel/MCC enclosures, with IEC 60890-derived forced-air fan sizing if needed.", href: "/calculators/enclosure-cooling", status: "live" },
    ],
  },
];

export const TOTAL_LIVE_COUNT = CALCULATOR_GROUPS.reduce(
  (sum, g) => sum + g.calculators.length,
  0
);

export const ROADMAP_ITEMS: string[] = [
  "Dissolved gas analysis (DGA) — transformer oil condition interpretation",
  "User accounts and project saving",
  "Multi-standard cable sizing (AS/NZS 3008, BS 7671, NEC)",
  "IEEE 1584-2018 enclosure size correction factor (pending discrepancy resolution)",
  "Cathodic protection sizing",
  "Vibration monitoring thresholds",
  "SPD/LEMP surge protection coordination (IEC 62305 Annex D)",
  "Transferred potential & grid design assistant (Earthing)",
];
