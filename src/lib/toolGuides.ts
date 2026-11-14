// Tool guides: the "know before you use" section shown at the top of the
// written content under a tool. Every tool guide answers the same questions in
// the same order, so an engineer understands what the tool does, what it needs,
// how it works inside and how far its answer can be trusted — instead of using
// it blindly. Statements here must match what the tool actually does; the
// regression suite checks every guide is complete.

import { ELECTRICAL_GUIDES_1 } from "./toolGuidesElectrical1";
import { ELECTRICAL_GUIDES_2 } from "./toolGuidesElectrical2";
import { ELECTRICAL_GUIDES_3 } from "./toolGuidesElectrical3";

export interface ToolGuide {
  /** One or two sentences: what the tool is. */
  what: string;
  /** What it can do. */
  can: string[];
  /** Why an engineer needs it: the problem it solves. */
  why: string[];
  /** The concepts to understand first, so the result is not used blindly. */
  understand: string[];
  /** What you need before you start: data, files, access. */
  need: string[];
  /** How to use it — only for tools without a step-by-step how-to guide. */
  use?: string[];
  /** What the tool gives you. */
  output: string[];
  /** How to read and act on the results. */
  interpret: string[];
  /** Technical basis: methods, formulas, standards, assumptions — nothing hidden. */
  basis: string[];
  /** What it does not do, and when not to rely on it. */
  limits: string[];
}

const BROWSER = "A current browser (Chrome, Edge, Firefox or Safari). Nothing is installed and your data is never uploaded; it is processed on your own computer.";

export const TOOL_GUIDES: Record<string, ToolGuide> = {
  "/calculators/scada-connectivity": {
    what: "A two-device IPv4 checker. It tells you whether a laptop or SCADA server and an IED, RTU or gateway can communicate at the IP level, and if not, exactly why and what to change.",
    can: [
      "Validate both IP addresses, subnet masks (dotted or /prefix) and default gateways.",
      "Repeat the routing decision each device makes, from both sides, and show how each one sends to the other: directly, through its gateway, or not at all.",
      "Find one-way mask mismatches, duplicate addresses, network or broadcast addresses given to a device, 169.254.x.x link-local addresses and gateways outside their own subnet.",
      "Suggest a laptop address inside the IED's subnet and name the service port to test next (IEC 61850 MMS, IEC 60870-5-104, DNP3, Modbus, HTTP/HTTPS, SSH).",
    ],
    why: [
      "Most \"no communication\" problems during commissioning are addressing errors, not faulty devices.",
      "A mask mismatch makes traffic one-way: requests arrive, replies go to the router and are lost. Ping simply times out and gives no reason, so the problem is usually escalated and waits for the network team.",
      "With this check the SCADA engineer can fix the common cases on the spot, and escalate the rest with evidence instead of a guess.",
    ],
    understand: [
      "An IP address and its subnet mask define a subnet: the range of addresses the device treats as local.",
      "A device sends directly (after an ARP request) to addresses inside its own subnet, and to its default gateway for everything else. With no gateway it cannot reach other subnets at all.",
      "Each device decides with its OWN mask. Two devices only talk directly when both see the other as local.",
      "IP reachability is only the first layer. A working ping does not prove the service works (MMS on TCP 102, IEC 104 on TCP 2404), and it says nothing about GOOSE or sampled values, which are Layer 2 multicast and never routed.",
    ],
    need: [
      "IP address, subnet mask and default gateway of the laptop or server: on Windows, run ipconfig /all.",
      "The same three values for the IED: from its front panel, its configuration tool, or the Communication section of the SCD (SCL Studio shows them).",
      "Which protocol you want to use, so the right port can be suggested.",
      BROWSER,
    ],
    output: [
      "A verdict: can talk directly, only through a router, mask mismatch (one-way), or cannot talk.",
      "How each device sends to the other, the subnet and usable address range of each.",
      "A list of findings marked Problem, Check or Next step, and a list of changes to make.",
      "A suggested laptop address and mask when the devices are not on the same subnet.",
    ],
    interpret: [
      "Can talk directly: the addressing is right. If it still fails, check the cable or fibre, the switch port and its VLAN, the Windows firewall, and whether the IED answers ping at all (some do not).",
      "Only through a router: both have gateways but are on different subnets. This works only if a router or layer-3 switch connects them and the firewalls allow the traffic — that is a question for the network team, and the result gives you the exact subnets to quote.",
      "Mask mismatch: correct the masks so both devices use the IED's subnet and mask. Never change a protection IED's addressing to suit a laptop.",
      "Cannot talk: follow the changes listed. Before using the suggested address, check it is unused in the IP address register.",
    ],
    basis: [
      "IPv4 subnet arithmetic (RFC 791, RFC 950): network = IP AND mask; broadcast = network OR (NOT mask); usable hosts = network + 1 to broadcast − 1.",
      "Private ranges (RFC 1918) and link-local 169.254.0.0/16 (RFC 3927) are recognised; loopback, multicast and reserved ranges are flagged.",
      "Routing decision per device: destination inside own subnet → local; otherwise gateway if one is set and valid; otherwise no route. A gateway outside the device's own subnet is treated as unusable, as Windows does.",
      "Suggested address = the last usable address of the IED's subnet minus 9, skipping the IED and its gateway — near the top of the range, away from the IEDs that usually sit at the bottom.",
    ],
    use: [
      "Enter the laptop's IP address, mask and gateway (leave the gateway empty if there is none), then the IED's.",
      "Choose the protocol you want to test next.",
      "Read the verdict and the two lines under it that show how each device sends to the other.",
      "Work through Why and What to change. Apply the change, then ping the IED and test the service port.",
    ],
    limits: [
      "Checks addressing only. It does not send anything on a network and cannot test the cable, the switch, VLANs, firewalls or the IED's services.",
      "It cannot know about a third device already using an address; check the register or ask before using the suggested address.",
      "IPv4 only; NAT, VPN and policy routing are not modelled.",
    ],
  },

  "/calculators/fibre-link-budget": {
    what: "A power-budget and reach calculator for Ethernet fibre links between switches, IEDs and merging units.",
    can: [
      "Calculate the optical power budget from the transmitter's minimum launch power and the receiver's sensitivity.",
      "Add fibre attenuation, connector and splice loss on the TIA-568.3-D maximum basis or on typical installed values, and subtract a safety margin.",
      "Check the distance limit of the Ethernet standard for the chosen fibre (often the real limit on multimode fibre) and receiver overload on short links.",
      "Give the maximum usable length, the smaller of the loss limit and the reach limit.",
    ],
    why: [
      "A link with too little margin works on the day of commissioning and fails later as connectors get dirty, a repair splice is added or the transmitter ages.",
      "On multimode fibre a link can have power to spare and still fail because it is longer than the standard allows; a power meter alone will not show that.",
      "High-power optics on short single-mode links can saturate the receiver, which looks like a faulty transceiver.",
    ],
    understand: [
      "dBm is absolute power (0 dBm = 1 mW); dB is a ratio. Losses in dB simply add.",
      "Budget = transmit power minimum − receiver sensitivity. Everything between them — fibre, connectors, splices — uses up that budget, and what is left must cover the safety margin.",
      "Multimode reach is limited by modal bandwidth, single-mode reach mostly by loss.",
      "Each mated connector pair counts, including the patch panels and the equipment connections included in the budget.",
    ],
    need: [
      "The transceiver type and, ideally, its datasheet values: minimum transmit power, receiver sensitivity, maximum transmit power and receiver overload.",
      "Fibre type (OS2 single-mode or OM1–OM4 multimode) and the wavelength used.",
      "Route length, number of mated connector pairs and splices (from the cable schedule or drawings), and your required safety margin.",
      BROWSER,
    ],
    output: [
      "Power budget, fibre, connector and splice losses, total link loss and the margin left after the safety margin.",
      "Worst-case received power, the overload check, maximum length by loss, the standard's reach and the maximum usable length.",
      "Notes on mismatched fibre and wavelength, the mode-conditioning cord needed for 1000BASE-LX on multimode, and the vendor-specific nature of 1000BASE-ZX.",
    ],
    interpret: [
      "Margin left ≥ 0 dB with the reach respected: the design works on paper. Measure the installed loss at commissioning and record it.",
      "Negative margin on the maximum basis but positive on typical values: the link depends on good workmanship. Measure it, clean the connectors, or choose optics with a bigger budget.",
      "Beyond the standard's reach: choose better fibre (OM3/OM4 or single-mode) or different optics; extra power does not help.",
      "Overload: fit an in-line attenuator of the size needed to bring the received power below the overload level.",
    ],
    basis: [
      "PB = Ptx,min − Prx,sens; L = α·ℓ + Nc·Lc + Ns·Ls; margin left = PB − L − safety margin; ℓmax = (PB − margin − Nc·Lc − Ns·Ls) / α.",
      "Component loss on the TIA-568.3-D maximum basis: 0.75 dB per mated connector pair, 0.3 dB per splice. Typical basis: 0.5 dB and 0.1 dB.",
      "Fibre attenuation defaults: 0.4 dB/km at 1310 nm and 0.3 dB/km at 1550 nm (single-mode, typical ITU-T G.652); 3.0 dB/km at 850 nm and 1.5 dB/km at 1300 nm (multimode, TIA-568.3-D maximum).",
      "Reach: IEEE 802.3 values for 100BASE-FX, 100BASE-LX10, 1000BASE-SX, -LX and -LX10; 1000BASE-ZX is a manufacturer value.",
      "Overload check: maximum transmit power minus a low estimate of the link loss (85 % of the fibre loss, 0.25 dB per connector pair, 0.05 dB per splice).",
      "Transceiver presets are representative datasheet values, labelled as such.",
    ],
    use: [
      "Choose the transceiver; its typical power values fill in. Replace them with the datasheet values of the actual module.",
      "Choose the fibre type and wavelength, enter the route length, connector pairs and splices.",
      "Choose the loss basis (TIA maximum for design, typical for an estimate) and the safety margin.",
      "Read the result, the margin left and the distance check; read every note.",
    ],
    limits: [
      "Uses the values you enter; a real module's datasheet overrides the presets.",
      "Does not model bend loss, chromatic dispersion beyond the standard's reach, or ageing beyond your safety margin.",
      "A calculation is not a test: confirm every installed link with a light source and power meter or an OTDR.",
    ],
  },

  "/calculators/ip-register-checker": {
    what: "A consistency checker for the IP address list (register) of a substation or SCADA network.",
    can: [
      "Read comma, semicolon or tab separated text, including a direct copy from Excel, and find the columns from their headings.",
      "Check each device: IP, mask and MAC format, network or broadcast address used, special addresses, gateway outside its subnet.",
      "Check the whole register: duplicate IPs, MACs and names, mixed masks or gateways in one VLAN, overlapping subnets, a subnet spread over several VLANs.",
      "List every finding with its line number and export the findings to CSV.",
    ],
    why: [
      "The register is the reference for configuring IEDs, switches, gateways and SCADA. One wrong line becomes a fault that takes hours to find on site.",
      "Registers are copied and edited by several people; duplicated lines and unchanged addresses are common.",
      "Checking before issue costs seconds; finding a duplicate IP during commissioning costs a day.",
    ],
    understand: [
      "Devices on one LAN must share the same mask and gateway, or some will not reach others.",
      "Two subnets that overlap mean devices disagree about which addresses are local — usually one mask is wrong.",
      "A device's own MAC address is unique; a repeated MAC in a register is almost always a copying error.",
    ],
    need: [
      "The register as CSV, or the table copied from Excel. The first line must hold the column headings.",
      "At least an IP address column. A mask column (or IP/prefix notation) enables the subnet checks; gateway, MAC, VLAN and network columns enable the rest.",
      BROWSER,
    ],
    output: [
      "A result line with the number of devices, errors, warnings and notes.",
      "A table of the subnets found, with the number of devices, VLANs, gateways and networks in each.",
      "The findings list with code, severity, line numbers and explanation, filterable and exportable to CSV.",
    ],
    interpret: [
      "Errors must be corrected before the register is issued: duplicates, unusable addresses, gateways outside the subnet, overlapping subnets.",
      "Warnings point to the odd one out in a VLAN; the majority value is assumed to be the intended one, so check it really is.",
      "Notes are information, for example a VLAN that carries several subnets because of a wrong mask; they usually disappear when the errors are fixed.",
    ],
    basis: [
      "The same IPv4 arithmetic as the SCADA Connectivity Assistant (RFC 791, RFC 950, RFC 1918, RFC 3927).",
      "MAC addresses are accepted in the common formats (hyphen, colon, dot) and compared after normalisation (IEEE EUI-48).",
      "Mask and gateway consistency is judged per VLAN, or per network name when there is no VLAN column.",
      "Overlaps are grouped so that each wider subnet is reported once.",
    ],
    limits: [
      "It checks the register against itself. It cannot tell whether an entry matches the device actually installed — confirm on site or against the SCL file.",
      "IPv4 only; IPv6 addresses are not checked.",
    ],
    use: [
      "Click Load sample register to see the kind of errors it finds, or paste your own table (copy from Excel) or open a CSV file.",
      "Read the result line, then the subnet table: it shows at a glance which subnets and VLANs exist.",
      "Work through the findings, starting with errors. Filter by severity and export the list to send back to whoever owns the register.",
      "Correct the register and paste it again until no errors remain.",
    ],
  },

  "/calculators/change-comparison": {
    what: "A comparison tool for two versions of an engineering record: tables (registers, tag and point lists, port and cable lists), SCL NetStudio network projects and AJ Collector reports.",
    can: [
      "Match table rows by a key column (or two) and columns by name, and list added, removed and changed rows with old and new values.",
      "Compare NetStudio projects section by section — devices, switches, IP segments, GOOSE/SV streams, firewall rules, assets, cable overrides — and state the impact of each change.",
      "Compare two AJ Collector reports of the same computer.",
      "Report duplicate keys and columns present in only one version; export all changes to CSV.",
    ],
    why: [
      "Faults introduced by modifications usually come from a difference nobody noticed.",
      "A complete list of differences is the basis of the change request, the test plan and the updated documentation.",
    ],
    understand: [
      "The key identifies the same item in both versions (tag name, device name, cable ID). A wrong key makes everything look added and removed.",
      "A change is only as safe as the tests that follow it; the impact notes say which tests and documents each kind of change touches.",
    ],
    need: ["Both versions: CSV or text copied from Excel with headings in the first row, or two NetStudio project files, or two collector reports.", BROWSER],
    use: [
      "Open or paste version A (approved) and version B (current or proposed), or load an example.",
      "For tables, check the key column (and add a second one if names repeat per device); list columns to ignore, such as comments or dates.",
      "Read the counts, then each section's changes and impacts; export the list for the change record.",
    ],
    output: ["Added, removed and changed items with field-level differences, impact notes for network designs, warnings about duplicate keys and columns, and a CSV export."],
    interpret: [
      "Every difference should correspond to an approved change; anything else needs an explanation before the revision is accepted.",
      "Impact notes are minimum actions: GOOSE data set or confRev changes always mean reloading the publisher and every subscriber and retesting.",
    ],
    basis: ["Keyed comparison of rows with case-insensitive values (case-sensitive for network projects); columns matched by heading; impact rules from IEC 61850-6 engineering practice and IEC 62443 change management."],
    limits: ["Does not understand SCL files themselves — use SCL Studio's Compare for SCD/ICD/CID.", "Cannot judge whether a change is correct, only that it exists."],
  },

  "/calculators/configuration-version-log": {
    what: "A configuration version log that identifies every SCD, CID, switch, RTU, PLC, HMI and firmware file by its SHA-256 fingerprint, with device, version, status, author and reason.",
    can: [
      "Fingerprint files in the browser and fill version, revision, date, author and reason from the SCL Header and History.",
      "Check any file (for example a CID read back from a relay) against the log: approved or installed, superseded, draft, recorded for another device, or unknown.",
      "Flag several Installed versions for one device, approved versions not yet installed, missing reasons and one file under two versions.",
      "Export the log as JSON (to reopen) and CSV.",
    ],
    why: [
      "Years after commissioning nobody is sure which file is the approved one; a fingerprint gives a definite answer.",
      "Configuration control is required by IEC 62443 and is the basis of fault investigation after an incident.",
    ],
    understand: [
      "Any change to a file — even a space — changes its SHA-256. Two files with the same fingerprint are identical.",
      "The same configuration exported twice by a tool may differ (for example a time stamp in the file); record the file that was actually loaded into the device.",
      "The log in the browser is a convenience; the downloaded JSON file is the record.",
    ],
    need: ["The configuration files (from the engineering tools, or read back from the devices).", "Device names, versions and the change request or reason.", BROWSER],
    use: [
      "Load the sample log, or start a new one with the site name.",
      "Add a version: choose the file, complete device, type, version, status and reason, and add it.",
      "When a version is loaded into the device, set its status to Installed and the previous one to Superseded.",
      "Check files read back from devices; download the log after every change.",
    ],
    output: ["The log grouped by device, log checks, file check results, JSON and CSV exports."],
    interpret: [
      "OK: the file is the recorded approved or installed version.",
      "Not a recorded version: find out what changed before using the file.",
      "Superseded or draft: an old or unapproved version is in use.",
    ],
    basis: ["SHA-256 (FIPS 180-4) computed with the browser's Web Crypto API; SCL Header and Hitem attributes per IEC 61850-6."],
    limits: ["It cannot read files from devices itself; use the manufacturer's tool to read back the configuration.", "It does not judge the content of the configuration."],
  },

  "/calculators/scada-tag-validator": {
    what: "A validator for SCADA, gateway and RTU tag or point lists exported as CSV or copied from Excel.",
    can: [
      "Find duplicate tag names and duplicate addresses per device, common address, protocol and data table.",
      "Flag missing descriptions, copied descriptions, missing or inconsistently written units, spaces in names and names that break your naming rule.",
      "Check engineering ranges, alarm limits (LoLo ≤ Lo < Hi ≤ HiHi), limits outside the range, large deadbands, and trip or alarm signals without a normal state.",
      "Check Modbus addressing (analog values in coil or discrete-input tables) and IEC 104 information object addresses.",
    ],
    why: ["Copy errors in large point lists load without complaint and surface only in testing or operation.", "Checking before loading is much cheaper than finding the error point by point."],
    understand: [
      "Columns are recognised from their headings; rename them (Tag, Description, Device, Protocol, Address, Type, Unit, EU Low/High, LoLo/Lo/Hi/HiHi, Normal State) if they are not found.",
      "Analog and digital points are recognised from the Type column; checks that depend on it need that column.",
    ],
    need: ["The tag list with headings in the first row.", "Optionally your naming rule as a regular expression.", BROWSER],
    use: ["Open the CSV, paste the table or load the sample.", "Enter the naming rule if you have one.", "Work through errors, then warnings; export the findings."],
    output: ["Counts, recognised columns, and findings with line numbers, exportable to CSV."],
    interpret: ["Errors cause wrong or lost values and must be fixed before loading.", "Warnings are probable mistakes or poor practice; notes help find copied rows."],
    basis: ["Modbus Application Protocol V1.1b3 data tables; IEC 60870-5-101/104 3-octet information object address (1–16 777 215); alarm management principles of ISA-18.2 / EEMUA 191."],
    limits: ["Checks consistency, not correctness against the device's real register map — confirm in point-to-point testing.", "Vendor-specific address formats may not be interpreted."],
  },

  "/calculators/patch-compatibility-register": {
    what: "A register of the Windows updates installed on each SCADA computer (from AJ Collector reports) against the SCADA vendor's approval list, with checks between redundant servers.",
    can: [
      "Show a matrix of updates × computers with the vendor's status.",
      "Flag updates installed but not approved, withdrawn or still under test; approved updates not installed; updates the vendor has not assessed; old patch levels.",
      "Compare redundant pairs and their operating systems.",
      "Export the matrix to CSV.",
    ],
    why: ["Untested updates can break SCADA drivers, OPC DA or redundancy; missing approved updates leave vulnerabilities open.", "Redundant servers on different patch levels may not fail over as tested."],
    understand: ["The vendor's approval list is the authority for which updates may be installed.", "Windows' installed-update list (Get-HotFix) covers most but not all update types."],
    need: ["AJ Collector reports of the computers.", "The vendor's approval list as CSV (KB, status, date, note).", "The names of redundant pairs.", BROWSER],
    use: ["Add the collector reports (or load the sample).", "Open or paste the vendor list.", "Enter redundant pairs such as SCADA-SRV01=SCADA-SRV02.", "Read the findings and the matrix; export it for the maintenance plan."],
    output: ["Findings per computer and per pair, and the update matrix with vendor status."],
    interpret: ["Not approved or withdrawn updates: ask the vendor and plan removal if required.", "Missing approved updates: plan installation on both servers of a pair in the same window."],
    basis: ["IEC 62443-2-3 patch management practice; KB numbers normalised from the collector reports and the approval list."],
    limits: ["Does not download or install updates.", "Depends on the completeness of the vendor list and the collector reports."],
  },

  "/calculators/windows-health-analyser": {
    what: "A two-part health check for Windows SCADA computers: the AJ Collector, a readable PowerShell script that only reads settings and logs and writes one file, and this analyser, which explains that file in your browser.",
    can: [
      "Report system, patch and disk state; automatic services that are not running, with their crash history and dependency chain; named service accounts and remote access agents.",
      "Group and explain the event log; measure boot duration and find Group Policy and Netlogon delays; judge the time service and clock steps; verify the domain secure channel.",
      "Read ipconfig, route and netstat; compare listening ports with your approved protocol matrix; flag disabled firewall profiles and rules open to any address.",
      "Check local accounts, administrators, password policy and a security baseline (NLA, SMBv1, UAC, USB, AutoRun, LLMNR, antivirus, audit policy); list expiring or weak certificates.",
      "Compare a report with a baseline report of the same computer, and create an anonymised copy for vendors and support teams.",
    ],
    why: [
      "Diagnostic software usually cannot be installed on a SCADA server without vendor approval; a short read-only script that can be read before it runs is much easier to approve.",
      "One report collects in a minute what a support engineer would otherwise ask for piece by piece over days.",
      "A report taken after commissioning becomes the approved baseline; comparing later reports shows unapproved changes immediately.",
    ],
    understand: [
      "The collector reads only; it does not repair anything. Fixes are made by people, through the site's change process and within the SCADA vendor's approved configuration.",
      "Run as administrator for a complete report; without it, Security events, audit policy and the secure channel test are skipped and listed as such.",
      "Findings are judged at the time the report was taken. Thresholds and baseline checks are common practice; the site's own standard and the vendor's requirements take precedence.",
      "A report contains names, addresses and accounts: anonymise it before it leaves the site.",
    ],
    need: [
      "The AJ-Collector.ps1 script (download on this page; check its SHA-256), copied to the computer through the approved transfer process.",
      "Windows PowerShell 5.1 (included in Windows 10/11 and Windows Server 2016 onwards); administrator rights for the complete report.",
      "Optionally an earlier report of the same computer as baseline, and your list of approved listening ports.",
      BROWSER,
    ],
    use: [
      "Download the script, read it, and check the SHA-256 on the target computer (Get-FileHash).",
      "Run it in PowerShell as administrator: powershell.exe -ExecutionPolicy Bypass -File .\\AJ-Collector.ps1 (Bypass applies to that run only).",
      "Open the AJCollector_<computer>_<date>.json file here; enter your approved ports.",
      "Work through Findings (filter by area), then Services, Events, Ports & firewall and Baseline; open a baseline report to see changes.",
      "Use Download anonymised copy before sending the report to anyone.",
    ],
    output: ["Counts by severity, a system summary, findings by area, service and event tables, a listening-port table against the approved list, the security baseline table, a change list against a baseline, and an anonymised JSON copy."],
    interpret: [
      "Problems first: stopped critical services, crashing applications, disk errors, broken secure channel, insecure settings.",
      "Checks are risks or deviations from common practice; decide each one against the site's standard and record the decision.",
      "Notes are context (time hierarchy, administrators list, dynamic ports); they explain rather than accuse.",
      "In the comparison, every added administrator, listening port, service or firewall rule should match an approved change.",
    ],
    basis: [
      "Data as reported by Windows: CIM/WMI classes, Get-Service, Get-WinEvent, Get-NetTCPConnection, Get-NetFirewall*, Get-LocalUser/Group, registry values, w32tm, nltest, net accounts, auditpol.",
      "Event explanations from the Windows Error & Event Code Explainer; network explanations from the Command Output Explainer.",
      "Rules stated in each finding: available disk space below 15 / 5 %, available memory below 10 %, last update older than 90 days, boot longer than 2 minutes, dormant account older than 90 days, password length below 8, antivirus signatures older than 7 days, certificate expiry within 30 / 90 days, keys below 2048 bits, SHA-1 or MD5 signatures.",
      "End-of-support dates: Windows 7 / Server 2008 R2 2020-01-14, Server 2012 / 2012 R2 2023-10-10, Windows 10 2025-10-14, Server 2016 2027-01-12, Server 2019 2029-01-09.",
      "Anonymisation: host, domain and user names replaced; IPv4 addresses mapped keeping the last octet and /24 relationships; MAC addresses keep the manufacturer prefix.",
    ],
    limits: [
      "A snapshot: it does not monitor. Problems that come and go may not appear in a single report; collect during the problem.",
      "Non-English Windows output may reduce what the time, network and event explanations recognise.",
      "It reports configuration, not effectiveness: an enabled antivirus or firewall rule is not proof of protection.",
      "Not a substitute for a security assessment or the vendor's health check.",
    ],
  },

  "/calculators/scada-troubleshooting-assistant": {
    what: "A guided troubleshooting assistant: it asks the questions an experienced engineer would ask, in the right order, and ends with the likely cause, what to do, the tool to use and — when another team must act — a ready escalation ticket.",
    can: [
      "Guide seven common symptoms: no communication with a device, IEC 104 drops, wrong time, slow workstation, logon and domain problems, disk full, GOOSE not received.",
      "Explain why each question matters and what each answer means.",
      "Give the likely cause with the actions and links to the right tool.",
      "Write an escalation ticket with site details, the checks made, the likely cause, a precise request and an evidence checklist.",
    ],
    why: [
      "Support requests from site often wait because they arrive without basic checks or evidence and go back and forth.",
      "Following a fixed order of checks avoids skipping the simple causes (cable, address, VLAN) that cause most problems.",
    ],
    understand: [
      "The assistant cannot see your network; it relies on your answers. Make each check before answering.",
      "Work from the bottom up: physical link, addressing, Ethernet (ARP), IP (ping), then the service port and the application.",
      "A conclusion is the most likely cause given your answers, not a certainty; confirm it with the evidence it lists.",
    ],
    need: [
      "Access to the device, the laptop or server, and the ability to run basic commands (ipconfig, ping, arp, netstat, w32tm).",
      "The device's expected IP address, VLAN and switch port from the IP register or SCD.",
      BROWSER,
    ],
    use: [
      "Choose the symptom card that matches the problem.",
      "Answer each question after making the check it describes; use Back to change an answer.",
      "Read the likely cause, do the actions you can, and use the linked tools.",
      "If escalation is needed, fill in the site fields, replace the <placeholders>, and copy or download the ticket with the evidence attached.",
    ],
    output: ["The path of questions and answers, the likely cause and actions, the tools to use, and an escalation ticket as text."],
    interpret: [
      "Red results are faults to fix; amber results are probable causes to confirm; green means the area checked is healthy and the problem lies elsewhere.",
      "If the actions do not fix it, go back one question and check your answer again before escalating.",
    ],
    basis: [
      "Layered troubleshooting order (physical, link, network, transport, application) and the behaviour of ARP, ICMP and TCP (RFC 826, 792, 9293).",
      "IEC 60870-5-104 link timers, IEC 61850-8-1 GOOSE subscription and supervision, Windows Time, Group Policy and Netlogon behaviour.",
    ],
    limits: [
      "Covers the common causes, not every possible fault; rare or vendor-specific faults need the vendor.",
      "It does not test anything itself.",
    ],
  },

  "/calculators/command-output-explainer": {
    what: "An explainer for the output of the Windows network and time commands that support teams ask for: it reads the text you paste and explains it in plain language, with the problems it shows.",
    can: [
      "Recognise ipconfig /all, route print, arp -a, ping, tracert, netstat -ano, w32tm /query /status, w32tm /stripchart and nslookup automatically.",
      "Flag duplicate and link-local addresses, gateways outside the subnet, several default gateways, VPN and Wi-Fi conflicts and overlapping adapters.",
      "Show which route Windows uses for an address, what 'Destination host unreachable' and time-outs really mean, blocked ports (SYN_SENT), connection leaks and exposed services.",
      "Judge the Windows time service: unsynchronised, local clock, host time provider, dispersion and measured offset.",
    ],
    why: [
      "These outputs contain the answer to most site communication problems, but they are hard to read without network experience.",
      "Understanding them yourself turns 'please help' into 'the laptop has two default gateways' — fixed in minutes, or escalated precisely.",
    ],
    understand: [
      "Each command shows one layer: ipconfig the adapter settings, route print the routing decision, arp the Ethernet neighbours, ping and tracert IP reachability, netstat the connections, w32tm the clock.",
      "A message 'Reply from' your own address is not a reply from the target.",
      "Command outputs are snapshots; repeat them while the problem is happening.",
    ],
    need: [
      "The output of the command, copied from Command Prompt (select and press Enter, or add | clip to the command). English-language Windows output is recognised.",
      "For route print: the address you want to reach.",
      BROWSER,
    ],
    use: [
      "Run the command (the list on the page shows each one and what it is for) and paste the output.",
      "Leave 'Detect automatically' or choose the command if it is not recognised.",
      "Read 'What it says' first, then the values and the table read from the output.",
      "Follow the next steps; paste the next command's output to continue.",
    ],
    output: ["A summary, findings marked Problem, Check, Note or OK, the key values and a table of what was read, and suggested next steps."],
    interpret: [
      "Problems explain a failure on their own (a duplicate address, a gateway outside the subnet, an unsynchronised clock); fix them first.",
      "Checks are conditions that often cause problems (two default gateways, VPN connected); confirm whether they apply to your case.",
    ],
    basis: [
      "IPv4 addressing and routing (RFC 791, 950, 1122): longest-prefix match, then lowest metric.",
      "ICMP messages (RFC 792), ARP (RFC 826), link-local addresses (RFC 3927), TCP states (RFC 9293), NTP as used by the Windows Time service (RFC 5905).",
      "TTL interpretation (64 / 128 / 255 starting values) is labelled as a rule of thumb.",
    ],
    limits: [
      "Reads only the text pasted; it cannot see the network or the time of the test.",
      "Non-English Windows output may not be recognised.",
      "IPv6 lines are ignored.",
    ],
  },

  "/calculators/windows-error-event-codes": {
    what: "A reference of the Windows error codes and event IDs most often met on SCADA servers, historians and engineering workstations, each explained with typical causes and what to check.",
    can: [
      "Find an entry by decimal or hex number, symbolic name or word; a Win32 code entered as 0x8007xxxx is found too.",
      "Filter by area: network, time, domain logon, services and crashes, disk, DCOM/OPC DA, TLS, security, hardware.",
      "Explain logon failure sub-status codes and Kerberos errors.",
    ],
    why: [
      "Problems first appear as an error number or an event ID; knowing what it means points straight at the cause.",
      "Many codes look alike but mean opposite things (10060 timed out versus 10061 refused).",
    ],
    understand: [
      "Event IDs are only unique together with their source: event 47 from Time-Service and event 47 from WHEA-Logger are different.",
      "Some events are normal or harmless on their own (7036 service state change, many DCOM 10016); look at the time and the surrounding events.",
    ],
    need: ["The error number or the event ID and source from Event Viewer (System, Application or Security log).", BROWSER],
    use: [
      "Type the number exactly as shown, or a word from the message.",
      "Check that the source of the entry matches the event's source in Event Viewer.",
      "Read the causes and checks, and compare with the events logged at the same time.",
    ],
    output: ["Matching entries with meaning, typical causes on a SCADA system and what to check."],
    interpret: [
      "Use the 'what to check' list in order; the first items are the most common causes.",
      "Correlate by time: a 7031 crash is explained by the Application Error 1000 logged a moment earlier.",
    ],
    basis: [
      "Microsoft-documented Win32, HRESULT and Windows Sockets error codes; Windows event IDs of Service Control Manager, Kernel-Power, disk, Ntfs, Time-Service, GroupPolicy, NETLOGON, DistributedCOM, Schannel and Security auditing; Kerberos errors (RFC 4120).",
    ],
    limits: [
      "A selection, not the complete Microsoft list. The event text and Microsoft's documentation remain the reference.",
      "Vendor-specific SCADA application codes are not included.",
    ],
  },

  "/calculators/goose-troubleshooter": {
    what: "A troubleshooter that finds why a GOOSE message is not accepted, by comparing a capture with the SCD for every GOOSE stream.",
    can: [
      "Read the GOOSE control blocks, their addresses, data sets and subscribers from the SCD, and every GOOSE frame from a capture.",
      "Check per stream, in the order a subscriber applies them: present on the wire, destination MAC, APPID, VLAN, priority, gocbRef, goID, data set reference, confRev, number of entries, simulation / test, ndsCom, each frame within the previous frame's time allowed to live, publisher stopped, sqNum continuity, stNum changing with the data, value quality, time-stamp synchronisation.",
      "List streams on the wire that are not in the SCD, filter to one subscriber's streams, and give guidance for the symptom observed.",
    ],
    why: ["The subscriber's indication ('missing', 'config mismatch') does not say which of a dozen fields is wrong; comparing a capture with the SCD by hand is slow and error-prone.", "Most GOOSE problems at commissioning are configuration differences between publisher, subscriber and switches — all visible in a capture."],
    understand: [
      "A subscriber accepts a GOOSE only when MAC, APPID, gocbRef/goID, data set, confRev and the number of entries match its configuration, and the message is not simulated (unless the subscriber is in simulation).",
      "Every GOOSE carries a time allowed to live: if the next message does not arrive within it, the subscriber declares the stream lost.",
      "After a change of state the publisher repeats quickly (MinTime), then slows down to the heartbeat (MaxTime); stNum counts changes, sqNum counts repetitions.",
      "GOOSE is layer 2: the VLAN must be carried by every switch port on the path.",
    ],
    need: ["The SCD (the one the IEDs were configured from).", "A capture (.pcap / .pcapng) taken at the subscriber's switch port, covering at least a few heartbeats.", BROWSER],
    use: ["Open the SCD and the capture (or load a sample set).", "Optionally choose the subscriber and tick the symptoms you see.", "Read each stream's checks: the first failed check is usually the cause; its note says what to change."],
    output: ["Per stream: a verdict, the SCD values and a table of checks with results, details and fixes; streams not in the SCD."],
    interpret: [
      "confRev, data set or entries differ: publisher and subscriber were configured from different SCD revisions — export and load both CIDs from one SCD.",
      "Not on the wire: the publisher does not send (control block disabled, IED not configured) or the VLAN does not reach the capture point.",
      "Late frames against the time allowed to live: frames lost or delayed, or a TAL set without margin.",
      "Simulation / test: take the publisher or test set out of simulation, or put the subscriber in simulation for the test.",
    ],
    basis: ["IEC 61850-8-1 GOOSE frame and acceptance rules; IEC 61850-6 GSE addresses and GSEControl; IEC 61850-7-4 Ed2 LPHD.Sim.", "gocbRef is built as IED+LD/LLN0$GO$name; goID is the SCL appID (or gocbRef when absent); expected entries = FCDA count of the data set."],
    limits: ["The capture shows the publisher side at one point; the subscriber's own configuration and input mapping cannot be seen.", "GOOSE with IEC 62351-6 security or R-GOOSE over UDP are not decoded."],
  },
  "/calculators/sv-waveform-viewer": {
    what: "A viewer for IEC 61850-9-2 / 9-2LE sampled values in a capture: waveforms, phasors and plausibility checks.",
    can: ["Decode sampled-value streams (svID, smpCnt, confRev, smpSynch, eight values and qualities).", "Plot two cycles of currents and voltages from any sample; compute RMS phasors (one-cycle DFT), frequency and sequence components.", "Check lost samples, synchronisation, simulation, quality, neutral against the phase sum, phase sequence, unbalance and frequency."],
    why: ["With a process bus, CT/VT wiring errors become channel-mapping and configuration errors that are invisible until the samples are inspected.", "Lost or unsynchronised samples block or degrade differential and distance protection."],
    understand: ["9-2LE sends 80 samples per cycle (4000/s at 50 Hz) of Ia, Ib, Ic, In, Va, Vb, Vc, Vn with 1 mA and 10 mV resolution; smpCnt counts 0…3999 and wraps every second.", "smpSynch 2 means globally synchronised (GPS/PTP); only synchronised streams from different merging units can be combined.", "For a measured neutral, In equals Ia + Ib + Ic at every instant."],
    need: ["A process-bus capture (.pcap / .pcapng) at the relay's port.", "The nominal frequency and samples per cycle (defaults 50 Hz, 80).", BROWSER],
    use: ["Open the capture or load the sample; choose the stream.", "Move the window to inspect waveforms; use 'Go to the lost samples' when samples are missing.", "Read the phasors and the checks."],
    output: ["Stream data, findings, waveform plots, phasor diagrams with a table, frequency and sequence components."],
    interpret: ["Lost samples: network load, merging unit or capture problem — check before testing protection.", "Neutral mismatch: neutral CT ratio or polarity, or the In channel mapping.", "A-C-B sequence: two phases swapped in wiring or mapping."],
    basis: ["UCA 9-2LE guideline and IEC 61869-9; phasor X = (√2/N) Σ x[n] e^(−j2πn/N) over one cycle; frequency from the phase advance between consecutive cycles; symmetrical components with a = 1∠120°."],
    limits: ["Scaling follows 9-2LE; other IEC 61869-9 streams show proportional values.", "One-cycle DFT phasors include harmonics leakage when the frequency deviates from nominal."],
  },
  "/calculators/network-redundancy-analyser": {
    what: "An analyser for PRP and HSR redundancy (IEC 62439-3) and RSTP spanning tree, from a capture.",
    can: ["PRP: per node, LAN identifiers, sequence gaps on this LAN, LSDU size, supervision frames and their interval, RedBoxes and their VDANs; LANs joined and A/B swapped.", "HSR: frames seen twice at one port (circulating), sequence gaps, LSDU size.", "RSTP: root bridge and changes, topology changes, legacy STP, devices running their own spanning tree, BPDUs from unknown devices."],
    why: ["Redundancy hides faults: a broken LAN, a cross-patched cable or a duplicate-handling error stays invisible until the second path fails.", "Root changes and topology changes flush MAC tables and disturb GOOSE and SV."],
    understand: ["PRP appends a 6-octet trailer (sequence number, LAN id A/B, LSDU size, suffix 0x88FB) and sends every frame on both LANs; the receiver keeps the first copy.", "HSR inserts a tag (path, size, sequence) and sends each frame both ways round the ring; each node removes duplicates and its own frames.", "Supervision frames (every LifeCheckInterval, 2 s by default) announce each node and its RedBox."],
    need: ["A capture on one LAN (A or B) or one HSR port, at a mirror port.", "Optionally the switch MAC addresses for the RSTP check.", BROWSER],
    use: ["Open the capture or load a sample.", "Select the LAN the capture was taken on (or let the tool detect it).", "Read the PRP, HSR and RSTP findings and node tables."],
    output: ["Findings and per-node tables for PRP and HSR, and a BPDU table for RSTP."],
    interpret: ["Frames with both LAN ids at one point: the LANs are connected — find the bridge.", "A node's frames all with the other LAN id: its ports are swapped.", "Frames passing an HSR port twice: a node is not removing frames — risk of a broadcast storm.", "Root changes: correct the bridge priorities."],
    basis: ["IEC 62439-3 frame formats (RCT, HSR tag, supervision TLVs 20/21/30/31); LSDU size checked against the frame length after the EtherType (and VLAN tag); IEEE 802.1Q BPDU format."],
    limits: ["A capture point sees only the traffic forwarded to it.", "PRP over VLAN-tagged frames and HSR quadboxes are decoded but not separately analysed."],
  },
  "/calculators/time-sync-analyser": {
    what: "An analyser of substation time synchronisation: PTP and NTP from captures, Windows w32tm output, and a comparison of time sources with the IEC 61850-5 classes.",
    can: ["PTP: grandmaster candidates and selection, clock class changes, priority1 misconfiguration, UTC offset, timeTraceable, domains, UDP transport, Delay_Req in a peer-delay network, Sync interval and gaps, missing Follow_Up, unanswered Pdelay, capture clock offset.", "NTP: per server stratum, reference, leap indicator, root dispersion, Kiss-o'-Death, unanswered requests, offset and delay.", "w32tm: source, stratum, root dispersion, poll interval, stripchart offsets.", "Comparison of all measured and entered offsets with classes T0–T5."],
    why: ["Events from devices with different time cannot be ordered; protection based on sampled values needs microsecond accuracy.", "Time problems are silent: a grandmaster in holdover or an NTP server that lost its reference keep serving time."],
    understand: ["PTP slaves follow the grandmaster chosen by the best master clock algorithm: priority1 first, then clock class, accuracy, variance, priority2, identity.", "Clock class 6 = locked to GPS, 7 = holdover, 248 = never synchronised.", "PTP time is TAI; UTC = TAI − currentUtcOffset (37 s since 2017).", "NTP offset θ = ((T2 − T1) + (T3 − T4)) / 2: negative means the client is ahead."],
    need: ["A capture with PTP (at a PTP-aware switch port) and/or NTP (on the client).", "Optionally w32tm output and other measured offsets.", BROWSER],
    use: ["Open a capture or load a sample; set the PTP domain and TAI−UTC offset if they differ.", "Paste w32tm /query /status and /stripchart output.", "Read the findings and the time source comparison."],
    output: ["PTP findings, grandmaster table, message list; NTP findings and server table; w32tm findings and status; time source table with the best class met."],
    interpret: ["A device that would win the selection with a poor clock class: set its priority1 to 255 or slave-only.", "Wrong currentUtcOffset: correct the grandmaster's leap-second setting.", "Stratum 16 server: remove it from the client configuration or fix its reference.", "Long Windows poll interval with high root dispersion: shorten MaxPollInterval."],
    basis: ["IEC/IEEE 61850-9-3 power profile; IEEE 1588-2019 message formats and BMCA; RFC 5905 NTPv4; IEC 61850-5 time performance classes (T0 10 ms, T1 1 ms, T2 100 µs, T3 25 µs, T4 4 µs, T5 1 µs)."],
    limits: ["A capture gives the offset of the capture computer, not of each IED; IED offsets need their own measurement (enter them as readings).", "NTP offsets assume the capture is on the client."],
  },
  "/calculators/soe-incident-timeline": {
    what: "A tool that merges event records of an incident from several sources on one UTC time line and checks their time stamps.",
    can: ["Read CSV event lists, syslog, Windows event exports and captures (GOOSE state changes, IEC 104 time-tagged events).", "Check time quality, resolution, duplicates, chattering and receive-before-event per source.", "Find sources in local time and clocks that record an effect before its cause; suggest corrections and apply them in one click.", "Show the merged time line relative to the first protection trip, filtered to a window; export CSV."],
    why: ["Incident analysis depends on the order of events across devices; one wrong clock or time zone reverses cause and effect.", "Collecting and aligning event lists by hand takes hours."],
    understand: ["Each IEC 61850 time stamp carries a time quality: ClockNotSynchronized means the time cannot be trusted.", "A GOOSE receipt cannot happen before the GOOSE was sent; a breaker cannot open before the trip — such reversals measure clock offsets.", "Sources whole hours apart are using local time instead of UTC."],
    need: ["The event files of the incident (IED SOE or disturbance-recorder event lists, SCADA event list, syslog, Windows events) and optionally captures.", BROWSER],
    use: ["Add the files (or load the sample disturbance).", "Set time zones for local-time files, or apply the suggested corrections.", "Read the checks, then the time line; export it for the incident report."],
    output: ["Source table with corrections, findings with suggested corrections, merged time line (CSV)."],
    interpret: ["Not-synchronised devices and effect-before-cause: fix the device's time synchronisation; until then use the corrected time line with care.", "Chattering signals: repair the contact or set a chatter filter.", "Duplicates: check the gateway's event handling."],
    basis: ["Correction for effect-before-cause = measured reversal + 4 ms assumed GOOSE transfer time; local-time detection when a source's median time is within 2 min of a whole number of hours from the others; chattering = 6 changes within 10 s."],
    limits: ["Matching of 'received from X' events relies on the description naming the sending device.", "Corrections are estimates; they do not replace synchronised clocks."],
  },
  "/calculators/scada-protocol-analyser": {
    what: "An analyser for captures of SCADA telecontrol links: it decodes IEC 60870-5-104, Modbus TCP and DNP3 from a Wireshark file and checks them against the protocol rules.",
    can: [
      "Read pcap and pcapng files and reassemble each TCP connection in both directions (retransmissions dropped, missing data reported).",
      "IEC 104: decode I, S and U frames and 40 ASDU types with value, quality and CP56Time2a time tag; check STARTDT, sequence numbers, k and w, unconfirmed TESTFR/STARTDT within t1, idle time t3, general interrogation and command sequences, causes 44–47, time-tag offset; build a point list.",
      "Modbus TCP: match requests and responses, explain exceptions, find unanswered requests, measure response times, list polling blocks and their cycle, and build a register map of every address read or written.",
      "DNP3: check the CRC of every link-frame block, reassemble transport segments, decode function codes, IIN bits and the common object groups, and find unanswered requests, SELECT without OPERATE and unconfirmed unsolicited responses.",
    ],
    why: [
      "When data stops or arrives wrong, the capture shows which side is at fault — but reading hundreds of frames by hand is slow, and the protocol rules are not obvious.",
      "Gateways, RTUs and control centres from different vendors interpret parameters (k, w, timers, cause of transmission, word order, IIN handling) differently; the capture is the neutral evidence.",
    ],
    understand: [
      "IEC 104 numbers every I-frame; the receiver acknowledges with N(R). A jump in N(S) means frames were lost or repeated, and the connection must be closed. The sender may have at most k unacknowledged frames; the receiver should acknowledge at the latest after w frames or t2 seconds.",
      "Cause of transmission tells why a value is sent: spontaneous (3), interrogated (20), activation (6), confirmation (7), termination (10); causes 44–47 mean the receiver does not know the type, cause, common address or object address — a configuration mismatch.",
      "Modbus has no time stamps, no quality and no events: the master polls, and an exception code tells why a request failed (2 = address not in the map, 11 = the device behind a gateway did not answer).",
      "DNP3 protects each 16-byte block with a CRC; internal indications (IIN) in every response report device restart, need time, event buffer overflow and trouble.",
    ],
    need: [
      "A capture (.pcap or .pcapng) taken at a mirror port or TAP next to the gateway, RTU or SCADA front end, ideally including a general interrogation or integrity poll.",
      "The link parameters configured on the devices (IEC 104 k, w, t1–t3, ports) if they differ from the defaults.",
      BROWSER,
    ],
    use: [
      "Open the capture or load a sample; the tab with the most traffic opens first.",
      "Enter the configured IEC 104 parameters and ports if they are not the defaults.",
      "Read the findings with their frame numbers, then look at those frames in Wireshark if needed. Export the IEC 104 point list or the Modbus register map.",
    ],
    output: ["Per connection: statistics, findings with frame numbers, a frame table; the IEC 104 point list (CSV); Modbus polling blocks and register map (CSV); DNP3 application messages with IIN and objects."],
    interpret: [
      "Sequence-number errors and unconfirmed TESTFR: the link is unreliable or one side does not follow the timers — compare the parameters on both sides.",
      "Causes 44–47 and Modbus exception 2: the two configurations do not match (address list, common address, register map, offset).",
      "Time tags off by whole hours: one side uses local time instead of UTC. DNP3 NEED TIME: the outstation clock is not set.",
      "Invalid quality (IV, NT) on points: the gateway has lost the source IED or the value is not refreshed.",
    ],
    basis: [
      "IEC 60870-5-104 APCI and timers; ASDU structure, type identifications, causes and CP56Time2a per IEC 60870-5-101/104 (cause of transmission 2 octets, common address 2 octets, object address 3 octets).",
      "Modbus Application Protocol V1.1b3 and Modbus Messaging on TCP/IP (MBAP header, limits of 2000 bits / 125 registers per read and 123 per write).",
      "IEEE 1815 DNP3: link frame 0x0564 with CRC-16 (polynomial 0x3D65), transport header FIR/FIN/sequence, application control and function codes, IIN.",
      "The sample captures were generated with Scapy's independent IEC 104 and Modbus implementations; the DNP3 CRC is checked against the published example 05 64 05 C0 01 00 00 04 → E9 21.",
    ],
    limits: [
      "Encrypted links (TLS) cannot be decoded; IEC 101 and DNP3 serial links need a capture in pcap form from a serial-to-Ethernet tap.",
      "IP fragments are not reassembled; captures with lost packets are decoded around the gaps, which are reported.",
      "DNP3 objects are decoded for the common groups (binary, double-bit, analog, counter, CROB, analog output, time); other groups are listed by header only.",
    ],
  },
  "/calculators/gateway-mapping-builder": {
    what: "A builder that derives the station gateway's signal list from the SCD and allocates IEC 104, Modbus and DNP3 addresses by rules — and checks the gateway's own point list against it.",
    can: [
      "Collect the members of data sets used by report control blocks whose client is the gateway, and the controllable objects with a control model other than status-only.",
      "Resolve each signal's common data class (also sub-objects such as A.phsA) and description from the SCD.",
      "Allocate IEC 104 types (with or without time tag) and IOAs per IED and kind of signal; Modbus discrete inputs, input registers, coils and holding registers (32-bit values in two registers, word order selectable); DNP3 points with event classes.",
      "Check duplicates, overflowing ranges, commands without position feedback, double control objects (CSWI and XCBR); compare a gateway point list by 61850 reference for missing, extra, wrong-type and different-address points.",
    ],
    why: [
      "The gateway signal list is usually retyped from the SCD by hand — the most error-prone step of SCADA engineering. Errors appear only at point-to-point testing.",
      "Deriving the list by fixed rules and comparing the gateway's export with it removes typing errors before testing.",
    ],
    understand: [
      "The gateway receives IED data through reports: only the members of the data sets of report control blocks enabled for the gateway can reach SCADA.",
      "Each common data class has a natural telecontrol type: SPS/ACT/ACD → single point, DPS/DPC → double point, MV/CMV → measured value, INS/ENS → scaled value, BCR → integrated total; SPC/DPC/APC/INC/BSC controls → single, double, set-point and step commands (IEC 61850-80-1 gives the detailed mapping).",
      "Modbus has no quality and no time stamp; IEC 104 types with time tag keep the IED's event time; DNP3 event classes decide what is reported as events.",
    ],
    need: ["The SCD with the IEDs, data sets, report control blocks (with ClientLN) and data type templates.", "The control centre's addressing convention, to set the ranges.", "Optionally the point list exported from the gateway tool (CSV).", BROWSER],
    use: [
      "Open the SCD (or load the sample) and choose the gateway IED.",
      "Set the common address, the first IOA, the block per IED and the offsets per kind of signal, and whether time-tagged types are used.",
      "Untick signals that must not be mapped (for example XCBR.Pos control when control goes through CSWI).",
      "Export the mapping, enter it in the gateway tool, export the gateway point list and open it here to compare.",
    ],
    output: ["The mapping table in IEC 104, Modbus and DNP3 views, findings, and the comparison with the gateway list; CSV export."],
    interpret: [
      "Wrong type in the gateway (a double point sent as a single point): the control centre decodes the value wrongly — correct before testing.",
      "Gateway points not in the SCD: wrong reference, or a data-set member removed — the point would never update.",
      "SCD signals missing in the gateway: SCADA will not see them.",
    ],
    basis: ["IEC 61850-6 data sets, report control blocks, ClientLN and templates; IEC 61850-7-3 common data classes; IEC 61850-80-1 mapping principles; IEC 60870-5-101/104 type identifications and IOA (3 octets, 1–16 777 215); Modbus data tables; IEEE 1815 object groups.", "Allocation is deterministic: IEDs in SCD order, signals in data-set order, controls after."],
    limits: ["The allocation rules are a proposal; the control centre's convention governs.", "The tool does not write gateway configuration files.", "References are compared after removing the attribute (stVal, general, mag.f, ctlVal); vendor-specific reference formats may need adjusting in the CSV."],
  },
  "/calculators/interlocking-logic-tester": {
    what: "An offline tester for bay interlocking conditions: it evaluates the release logic over every combination of switchgear positions and checks it against a specification and against fail-safe rules.",
    can: [
      "Read conditions such as QA1 = OFF & QC1 = OFF & (QB2 = OFF | BC_QA1 = ON) with double points (ON, OFF, INT, BAD) and single points.",
      "Evaluate every combination (up to 65 536 per condition) with fail-safe logic and compare with the specification: unsafe and restrictive differences.",
      "Show where a quality-blind implementation would still release when a GOOSE input is lost, invalid or in test, and where a BAD position satisfies a '!=' test; find contradictions and conditions that block nothing.",
      "Write test steps: a released state, each input changed to the value that must block, and each GOOSE interrupted.",
    ],
    why: [
      "A misplaced bracket or a '!=' test can release a disconnector or earth switch in hundreds of position combinations that nobody tests by hand.",
      "With GOOSE, positions of other bays travel over the network: the logic must block when a message is lost, invalid or from a device in test.",
    ],
    understand: [
      "A double point has four states: intermediate (00), off (01), on (10) and bad (11). Only a definite position may release an operation.",
      "In IEC 61850 the interlocking function (CILO) gives EnaOpn / EnaCls; the control (CSWI) refuses an operation without the release.",
      "Operator precedence: NOT before AND before OR (as in IEC 61131-3). 'A & B | C' means '(A & B) | C'.",
      "Fail-safe: an unknown input (bad position, invalid quality, GOOSE time allowed to live expired, test mode) must block.",
    ],
    need: ["The signal list of the bay (position names, double or single point, local or GOOSE with the publishing IED).", "The release conditions as configured in the bay controller, and the specification if available.", BROWSER],
    use: ["List the signals, then write one condition per line: name: condition. Use the same names in the specification.", "Read each condition's findings, then the differences, released states and test steps.", "Export the test sheet for the FAT or SAT."],
    output: ["Per condition: combinations, released states, differences from the specification, fail-safe findings and test steps; a CSV test sheet."],
    interpret: [
      "Released where the specification blocks: unsafe — correct the bay controller logic.",
      "BAD position satisfies a '!=' test: rewrite with '= OFF' / '= ON'.",
      "GOOSE input that keeps the release when lost: configure the subscriber to use the quality and GOOSE supervision so a lost input blocks.",
    ],
    basis: ["IEC 61850-7-4 CILO / CSWI; IEC 61850-7-3 Dbpos and quality; IEC 61850-8-1 GOOSE time allowed to live and simulation. Evaluation by exhaustive enumeration with three-valued (Kleene) logic: unknown never releases."],
    limits: ["It tests the logic you write, not the device: transcribe the configured logic exactly and confirm in the FAT.", "Timing (operating times, sequences) and dynamic conditions are not modelled."],
  },
  "/calculators/discovery-result-checker": {
    what: "A checker that compares a network scan (what is on the network) with the approved IP or asset register (what should be on it).",
    can: [
      "Read nmap XML, grepable and normal output, a Windows or Linux ARP table, or a CSV / plain list of addresses.",
      "Read the register as an IP register (one row per address), the SCL NetStudio asset register (several addresses per device) or an SCL NetStudio project.",
      "Find unknown devices, registered addresses not found in the scanned range, addresses answered by a different MAC address, devices found at another address (their MAC is registered elsewhere), and one MAC answering for several addresses.",
      "Check every open port against an approved-services list per device name or IP, and call out clear-text and high-risk services.",
    ],
    why: [
      "An unregistered laptop, a replaced relay with a new MAC, an IED at the wrong address or Telnet left enabled are found only by comparing reality with the register — and IEC 62443 requires the asset owner to know what is connected and to disable what is not needed.",
      "A scan of a substation subnet gives hundreds of lines; comparing it with a register by eye is slow and misses things.",
    ],
    understand: [
      "On the local subnet a scan uses ARP, which every device must answer, and sees each device's MAC address; from another subnet it can only use ping or TCP probes, which many devices ignore, and it sees no MAC addresses.",
      "A MAC address identifies the network interface: a different MAC on a registered IP means a different device (or a replaced one); the same MAC on another IP means the device was given a different address.",
      "An open port means a service is listening. Every service that is not needed is an attack surface (IEC 62443-3-3 SR 7.7, least functionality).",
      "Scanning can disturb old devices: scan only with permission, in an agreed window, and start with host discovery before a port scan.",
    ],
    need: [
      "A scan result of the subnet (for example nmap -sn 10.13.0.0/25 for discovery, nmap -sS -p 1-1024,2404,3389,5900,8080 -oX scan.xml for ports), an ARP table (arp -a) or a list of addresses.",
      "The approved IP or asset register (CSV with a heading line) or the SCL NetStudio project.",
      "The list of approved services per device type (edit the example).",
      BROWSER,
    ],
    use: [
      "Open or paste the scan and the register, or load the samples.",
      "Edit the approved-services list: one line per device name or IP pattern (* and ? as wildcards), then the ports, for example GW*: 2404/tcp, 22/tcp. Lines add up, and * applies to every device.",
      "Check the scanned range (taken from the nmap command line when the file has it) so registered addresses outside the scan are not reported as missing.",
      "Work through the findings and export the table as CSV for the change record.",
    ],
    output: ["A summary, the findings with severity, and a table of every address with its status (in register, unknown, not found, MAC mismatch), the MAC and vendor seen, the open ports and the ports not approved."],
    interpret: [
      "Unknown device: identify it; register it if it belongs, remove it if not.",
      "MAC mismatch: if the device was replaced, update the register (and any MAC-based port security); if not, look for a duplicate IP address.",
      "Device found at another address: correct the device or the register — SCADA, the gateway and firewall rules use the registered address.",
      "Not found: the device may be off, disconnected or ignoring probes; confirm on site before concluding.",
      "Port not approved: disable the service on the device, or approve it with a documented reason. Telnet, FTP, TFTP and HTTP send passwords in clear text.",
    ],
    basis: [
      "Matching by IP address first, then by MAC address for devices not found at their registered address.",
      "Scope: the targets on the nmap command line, the range you enter, or else the /24 networks of the hosts found.",
      "Port approval: a port is approved when any rule whose pattern matches the device's register name or its IP lists the port (protocol optional).",
      "IEC 62443-2-1 (asset inventory), IEC 62443-3-3 SR 7.7 (least functionality) and SR 7.8 (control system component inventory); ARP (RFC 826).",
    ],
    limits: [
      "It analyses a scan you ran; it does not scan (a browser cannot).",
      "A port scan shows what answered at that moment from where it ran; filtered ports and UDP services are not seen unless scanned for.",
      "Vendor names come from the scan file (the scanner's OUI database).",
    ],
  },
  "/calculators/snmp-helper": {
    what: "A helper for SNMP: an OID decoder, an analyser for snmpwalk output from switches and devices, and an SNMPv3 settings check.",
    can: [
      "Decode common OIDs (system, interfaces, EtherLike, bridge, VLAN, LLDP, entity, host resources, standard traps) and identify vendor OIDs.",
      "Turn an snmpwalk into a port table and flag down links, CRC errors, duplex mismatches, 10 Mb/s links, output discards and spanning-tree changes; list LLDP neighbours.",
      "Assess SNMPv3 security level and protocols and list what both ends must match.",
      "Compare two readings of the same switch: new errors, discards and late collisions per port (with the rate per minute), link and spanning-tree changes, and the average traffic and utilisation of each port from the octet counters.",
    ],
    why: [
      "Switch port counters reveal most cabling and port faults without waiting for the network team.",
      "SNMP configuration errors (wrong version, user or protocol) are a common reason monitoring shows devices as down.",
    ],
    understand: [
      "Interface counters are totals since the last reset: compare two readings some minutes apart to see whether errors are still rising.",
      "An OID ends with an instance: .0 for single values, the interface index for table rows.",
      "SNMPv1/v2c communities travel in clear text; SNMPv3 authPriv authenticates and encrypts.",
    ],
    need: [
      "An snmpwalk of the device (from the management system or a read-only command such as snmpwalk -v2c -c <community> <address> 1.3.6.1.2.1), in named or numeric form.",
      "Or an OID from a trap, alarm or manual.",
      BROWSER,
    ],
    use: [
      "Paste an OID to see what it is.",
      "Paste an snmpwalk (or load the sample switch) and read the port table and findings.",
      "To see whether a fault is active now, take a second walk 5–15 minutes later and paste it as the second reading (or load the sample second reading).",
      "Choose the SNMPv3 settings planned for the switch and the management system and read the assessment.",
    ],
    output: ["The OID meaning and instance; device information, port table, LLDP neighbours and findings; the change between two readings with rates and utilisation; an SNMPv3 assessment."],
    interpret: [
      "Rising CRC errors on one port: replace the patch cord or SFP, then check again.",
      "Half duplex or late collisions: fix negotiation on both ends.",
      "Output discards: the port is congested — check the traffic (multicast filtering, bandwidth).",
    ],
    basis: ["Two readings: interval = difference of sysUpTime (hundredths of a second), or the interval you enter; rate = counter change ÷ interval; a 32-bit counter that went backwards is counted as one wrap at 2^32; a lower sysUpTime means the device restarted and the counters started again; utilisation = octets × 8 ÷ interval ÷ port speed (ifHighSpeed), the higher of in and out — an average over the interval, peaks are higher.", "SNMPv2-MIB, IF-MIB (RFC 2863), EtherLike-MIB (RFC 3635), BRIDGE-MIB (RFC 4188), Q-BRIDGE-MIB (RFC 4363), LLDP-MIB (IEEE 802.1AB), ENTITY-MIB (RFC 6933), HOST-RESOURCES-MIB (RFC 2790), SNMPv3 USM (RFC 3414), AES (RFC 3826), SHA-2 (RFC 7860)."],
    limits: [
      "It does not poll devices (a browser cannot send SNMP); it analyses output you paste.",
      "Vendor-private OIDs need the vendor's MIB file.",
    ],
  },

  "/calculators/certificate-inspector": {
    what: "A certificate viewer and checker for OPC UA, HTTPS, VPN and IEC 62351 certificates, working entirely in the browser.",
    can: [
      "Read PEM (single or chain) and DER certificate files.",
      "Show subject, issuer, validity, key, signature, key usages, extended key usages, alternative names, key identifiers, CRL locations, SHA-1 thumbprint and SHA-256 fingerprint.",
      "Check expiry, not-yet-valid, SHA-1/MD5 signatures, short RSA keys, self-signed status, name or IP mismatch, OPC UA ApplicationUri and key usages, and chain order.",
    ],
    why: [
      "Secure connections fail with vague errors when a certificate expires, is not trusted, or does not match the name or ApplicationUri.",
      "Certificate expiry is a common cause of sudden OPC UA or HTTPS outages; knowing the dates lets you renew in time.",
    ],
    understand: [
      "A certificate binds a public key to names, signed by an issuer; clients trust it if they trust the issuer — or this exact certificate when it is self-signed.",
      "Modern TLS clients check the subject alternative names, not the CN.",
      "OPC UA clients compare the URI in the certificate with the server's ApplicationUri.",
    ],
    need: [
      "The certificate only (.cer, .crt, .der, .pem) — never the private key. Export it from the Windows certificate manager or the OPC UA application's PKI folder.",
      BROWSER,
    ],
    use: [
      "Open the file or paste the PEM text (or load the sample).",
      "Choose what the certificate is for: OPC UA, TLS server or general; for TLS enter the name or address clients use.",
      "Read the checks, then the details; note the expiry date and thumbprint for the asset register.",
    ],
    output: ["Checks marked Problem, Check, Note or OK, and the full certificate details with thumbprints."],
    interpret: [
      "Expired or soon-expiring: renew and distribute the new certificate to every system that trusts it before the date.",
      "Name or URI mismatch: reissue with the correct names; changing the client's connection name to match is a workaround only.",
      "SHA-1 or short keys: reissue — current clients may already reject it.",
    ],
    basis: ["X.509 v3 (RFC 5280) parsed with ASN.1 DER rules; TLS server identity checks (RFC 6125); OPC UA application instance certificate conventions (OPC 10000-4 and -6); fingerprints computed with the browser's Web Crypto API."],
    limits: [
      "It does not check revocation (CRL/OCSP) or validate signatures against a trust store.",
      "Password-protected .pfx/.p12 files are not read.",
    ],
  },

  "/calculators/performance-log-analyser": {
    what: "An analyser for Windows Performance Monitor logs from SCADA servers, HMIs and historians, that turns counters into a verdict on CPU, memory, disk, network and processes.",
    can: [
      "Read CSV logs from typeperf, relog or a Data Collector Set.",
      "Give min, average, maximum and 95th percentile per counter and the share of time above warning and critical levels.",
      "List the busiest processes and the processes whose memory keeps growing.",
      "Provide the counter list and the typeperf command to record the log.",
    ],
    why: [
      "'Slow' has many causes; a log shows which resource is saturated and when, instead of guessing.",
      "A leaking process or an antivirus scan during operation is easy to see in a log and hard to see any other way.",
    ],
    understand: [
      "Short peaks are normal; what matters is how long a counter stays above its level.",
      "Disk latency (seconds per read or write) shows a slow disk better than disk queue length.",
      "Process CPU in Performance Monitor is per core (it can exceed 100 %); the analyser divides by the number of cores.",
    ],
    need: [
      "A Performance Monitor log in CSV, recorded during the slow period (the page gives the counter file and the typeperf command).",
      "The number of CPU cores and the installed RAM of the computer.",
      BROWSER,
    ],
    use: [
      "Download counters.txt, run the typeperf command on the server during the slow period, and copy the CSV.",
      "Open the CSV and enter the cores and RAM.",
      "Read the findings, then the busiest processes and the counter table.",
    ],
    output: ["Findings by area, busiest processes, memory growth and a table of every counter with its statistics and rule."],
    interpret: [
      "A resource above its critical level for a large share of the time is the bottleneck; fix it first.",
      "If nothing exceeds its level, the delay is probably in the application or a remote server.",
    ],
    basis: [
      "Rules of thumb stated with each counter: CPU above 80 / 90 %, processor queue above 2 per core, available memory below 10 % of RAM, committed memory above 80 %, disk latency above 20 / 50 ms, available disk space below 15 / 5 %, network above 70 % of the link speed.",
      "Memory growth: a positive least-squares trend with at least 30 % and 100 MB growth over the log.",
    ],
    limits: [
      "Thresholds are guidance; follow the vendor's sizing requirements where they differ.",
      "Short logs can mislead; record several hours.",
      ".blg files must be converted to CSV first (relog file.blg -f csv -o file.csv).",
    ],
  },

  "/calculators/mac-frame-decoder": {
    what: "A decoder for MAC addresses and the first bytes of an Ethernet frame, tuned to substation traffic: GOOSE, sampled values, PTP, PRP/HSR, MRP, spanning tree and IP multicast.",
    can: [
      "Tell whether an address is broadcast, multicast or unicast, manufacturer-assigned or locally administered, and which protocol uses a well-known multicast address.",
      "Decode a frame header from hex or a Wireshark hex dump: VLAN ID and priority, EtherType, HSR tag, PRP trailer.",
      "For GOOSE and SV: check the APPID against the IEC 61850 ranges, show the simulation bit and decode the PDU fields (gocbRef, time allowed to live, data set, stNum, sqNum, confRev, svID, smpCnt, smpSynch).",
      "Look up the manufacturer of a unicast address from the IEEE registry file you open.",
    ],
    why: [
      "Switch MAC tables, alarms and captures show raw addresses; knowing at a glance that 01-0C-CD-04-… is sampled values or 01-80-C2-00-00-0E never crosses a switch saves time when tracing a fault.",
      "Wrong APPID ranges, missing VLAN tags and low priorities are common GOOSE configuration errors that are easy to see in the first 26 bytes.",
    ],
    understand: [
      "The lowest bit of the first byte marks a multicast address; switches flood multicast to every port in the VLAN unless a static filter limits it.",
      "GOOSE and SV are Layer 2 multicast. IGMP snooping filters IP multicast (01-00-5E-…), not GOOSE or SV.",
      "The VLAN tag (0x8100) carries the VLAN ID and the 802.1Q priority (0–7) that switches use to queue the frame.",
      "The first three bytes of a manufacturer-assigned unicast address are the OUI registered to the maker of the network interface — not necessarily the maker of the device.",
    ],
    need: [
      "A MAC address in any common format, and/or the bytes of a frame: in Wireshark select the frame and use Copy → as Hex Dump or as Hex Stream.",
      "Optionally the IEEE OUI registry (oui.csv or oui.txt) downloaded from standards-oui.ieee.org, for manufacturer names.",
      BROWSER,
    ],
    output: [
      "Address type, the protocol it belongs to and notes on ranges and flooding.",
      "The decoded header and GOOSE/SV fields, and checks marked Problem, Check, Note or OK.",
    ],
    interpret: [
      "An APPID or MAC outside the recommended range is allowed by the protocol but usually breaks a project's addressing rules or a switch's static filter.",
      "No VLAN tag, or priority below 4, means switches treat GOOSE/SV as ordinary traffic: fix the publisher's VLAN-ID and VLAN-PRIORITY.",
      "Simulation bit set, or GOOSE 'simulation' TRUE: the publisher is in test or simulation mode and normal subscribers should ignore it.",
      "sqNum 0 with a new stNum is the first transmission after a change; rising sqNum are repetitions.",
    ],
    basis: [
      "Multicast and APPID ranges per IEC 61850-8-1 and -9-2 (Edition 2 Type 1A ranges 8000–BFFF and C000–FFFF accepted).",
      "Well-known addresses from IEEE 802.1D/Q, IEEE 802.1AB, IEEE 1588, IEC 62439-2/-3, RFC 1112, RFC 2464 and RFC 5798.",
      "PDU fields decoded with ASN.1 BER (tags 0x80–0x8A and 0xAB for GOOSE, 0x80–0x88 inside each ASDU for SV); UtcTime as seconds, a 24-bit fraction and a quality byte.",
      "Manufacturer names come only from the IEEE file you open; nothing is bundled or guessed.",
    ],
    limits: [
      "It decodes what you paste; it does not capture traffic or check a whole stream (use the GOOSE & SV Capture Analyzer for that).",
      "Data-set values inside allData and seqData are counted, not interpreted, because their types come from the SCD.",
      "Vendor-specific multicast addresses not in the list are reported as unknown multicast.",
    ],
    use: [
      "Type or paste a MAC address in the left panel and read what it is.",
      "Paste a frame in hex (or click Load sample GOOSE) in the right panel; read the header, the GOOSE/SV fields and the checks.",
      "For manufacturer names, download oui.csv from the IEEE once and open it with Open IEEE OUI file.",
    ],
  },

  "/calculators/scada-value-converter": {
    what: "A set of converters for the values SCADA engineers decode by hand: Modbus register pairs and notation, IEC 104 normalised, short-float and time values, and IEC 104 / IEC 61850 quality.",
    can: [
      "Show two Modbus registers as float32, int32 and uint32 in all four byte orders, and one register as uint16, int16, hex and BCD.",
      "Give the two registers to write for a float, in each order.",
      "Translate Modbus notation (40001, 400001, 30010) into the table, the 0-based protocol address and the function codes.",
      "Convert IEC 104 normalised values to and from raw and engineering values, show the short-float bytes on the wire, and decode or check a CP56Time2a time tag.",
      "Decode IEC 104 QDS, SIQ and DIQ bytes and IEC 61850 quality flag by flag.",
    ],
    why: [
      "A value that is 'wrong' between a device and SCADA is usually an encoding mismatch, not a fault: word order, a one-register offset, a full-scale mismatch or an unread quality flag.",
      "Seeing every interpretation side by side shows the right setting in seconds instead of trial and error on a live system.",
    ],
    understand: [
      "Modbus registers are 16 bits; 32-bit values span two registers and the standard does not fix their order, so devices differ.",
      "Manuals often number registers from 1 (40001) while the protocol sends the address from 0.",
      "An IEC 104 normalised value is a fraction of a full scale agreed by both ends; the full scale is not sent.",
      "A quality flag such as IV (invalid) or NT (not topical) means the value must not be used as a measurement, whatever its number.",
    ],
    need: [
      "The raw register values or bytes from the device, the gateway diagnostics or a capture, and ideally the true value shown on the device's display.",
      "The device's register map or IEC 104 interoperability list.",
      BROWSER,
    ],
    output: [
      "All interpretations of the registers, the registers to write, the protocol address and function codes, NVA and resolution, the decoded time with its flags, and the meaning of each quality bit.",
    ],
    interpret: [
      "The correct byte order is the one whose value matches the device display; huge or tiny values (1e38, 1e-41) mean the order is wrong.",
      "Every value shifted by one register means a 0-based / 1-based addressing mismatch.",
      "An NVA stuck at ±1 means the configured full scale is too small; poor resolution means it is too large.",
      "A CP56Time2a with IV set comes from a clock that is not synchronised: the event order may still be right, the absolute time is not.",
    ],
    basis: [
      "IEEE 754 single precision; byte orders ABCD (big-endian, Modbus standard), CDAB (word swap), BADC (byte swap), DCBA (little-endian).",
      "Modbus Application Protocol V1.1b3: function codes 01–06, 15, 16 and the register tables.",
      "IEC 60870-5-101/104: NVA = raw / 32768 (−1 … +1 − 2⁻¹⁵); short float as IEEE 754 sent least significant byte first; CP56Time2a field layout; QDS, SIQ and DIQ bit positions.",
      "IEC 61850-7-3 quality: validity (good 00, invalid 01, reserved 10, questionable 11) and detail flags in bits 2–12.",
    ],
    limits: [
      "It interprets numbers you enter; it does not read from a device.",
      "Vendor-specific encodings (scaled integers with private factors, 64-bit values, strings) are not covered.",
    ],
    use: [
      "Pick the section for your problem: Modbus registers, register notation, IEC 104 values, CP56Time2a or quality.",
      "Enter the raw values exactly as the device, gateway diagnostics or capture shows them (decimal or hex).",
      "Compare each interpretation with the true value on the device display and choose the one that matches.",
      "Apply that setting (byte order, address offset, full scale) in the SCADA or gateway configuration and confirm with a known value.",
    ],
  },

  "/calculators/iec-104-parameter-checker": {
    what: "A checker for the link parameters of an IEC 60870-5-104 connection: the window sizes k and w and the timers t0, t1, t2 and t3.",
    can: [
      "Check the standard's rules: w ≤ k, w ≤ 2/3 k, t2 < t1, timers within 1–255 s, and t3 relative to t1.",
      "With the measured round-trip time and the link bit rate, estimate the worst case before an acknowledgement arrives and compare it with t1.",
      "List every value that differs from the defaults, so both ends can be compared.",
    ],
    why: [
      "IEC 104 links that drop every few minutes or stall during an event burst are often caused by parameters that do not fit each other or the link — not by the network.",
      "Radio, cellular and satellite links add delays that the default t1 may not cover.",
    ],
    understand: [
      "k is how many I-frames the sender may have unacknowledged; w is after how many I-frames the receiver must acknowledge.",
      "t1 is the sender's patience: no acknowledgement within t1 and the connection is closed. t2 is how long the receiver may wait before acknowledging when it has nothing to send. t3 is the idle time before a test frame.",
      "Both ends must use matching values; a mismatch can work in quiet periods and fail under load.",
    ],
    need: [
      "The k, w, t0–t3 settings of the gateway or RTU and of the control centre.",
      "Optionally the round-trip time (ping between the ends) and the slowest bit rate on the path.",
      BROWSER,
    ],
    output: [
      "A consistent / needs correcting verdict, the checks with explanations, and the time needed to send k frames on the link.",
    ],
    interpret: [
      "Errors must be fixed on both ends. Warnings are risks that usually show up as dropped connections on slow links.",
      "When in doubt, return to the defaults (k 12, w 8, t0 30 s, t1 15 s, t2 10 s, t3 20 s) and change only what the link requires.",
    ],
    basis: [
      "IEC 60870-5-104 parameter definitions, defaults and ranges; the recommendation w ≤ 2/3 k.",
      "Worst case before acknowledgement ≈ round-trip time + time to send k frames (APDU + about 40 bytes TCP/IP each) + t2.",
    ],
    limits: [
      "Simple timing arithmetic: it does not model TCP retransmissions, packet loss or Nagle delays.",
      "Vendor limits and the control centre's policies also apply.",
    ],
    use: [
      "Enter k and w, then the four timers as set on the device.",
      "If you know them, enter the round-trip time, the link bit rate and a typical frame size.",
      "Read the result and the checks; compare the 'different from defaults' list with the other end's settings.",
    ],
  },

  "/calculators/serial-polling-calculator": {
    what: "A calculator for the polling time of serial SCADA links: character time, Modbus RTU gaps, transaction time and the full polling cycle for N devices.",
    can: [
      "Compute the character time from baud rate, data bits, parity and stop bits.",
      "Give the Modbus RTU t1.5 and t3.5 gaps and the request and response lengths for function 03/04.",
      "Add device turnaround and radio or WAN delay, and give the polling cycle, updates per second and line utilisation, including time-outs of offline devices.",
    ],
    why: [
      "Slow updates on serial lines are usually a polling-budget problem, and adding 'just one more device' can push the cycle past the required scan time.",
      "The calculation shows which term dominates — baud rate, number of requests, turnaround or link delay — so the fix targets the right one.",
    ],
    understand: [
      "Each character carries a start bit, data bits, an optional parity bit and stop bits: 11 bits per byte for Modbus RTU.",
      "Many small requests cost more than one large one, because every request pays the gaps, the turnaround and the link delay.",
      "An offline device costs a full time-out on every poll until it is taken out of scan.",
    ],
    need: [
      "Line settings (baud, data bits, parity, stop bits), number of devices and requests per device, registers per request or frame sizes.",
      "Device turnaround time (from the manual or a line analyser) and the link delay of radios or modems.",
      BROWSER,
    ],
    output: [
      "Character time, t1.5/t3.5, request, response and transaction times, the polling cycle against the required scan time, updates per second and line utilisation.",
    ],
    interpret: [
      "Cycle longer than the scan time: read more registers per request, poll slow data less often, raise the baud rate, or split devices over more ports.",
      "Low line utilisation with a long cycle means delays (turnaround, radio latency) dominate, not the baud rate.",
    ],
    basis: [
      "Character time = (1 + data + parity + stop bits) / baud.",
      "Modbus over Serial Line V1.02: t1.5 = 1.5 characters and t3.5 = 3.5 characters, fixed at 0.75 ms and 1.75 ms above 19 200 baud.",
      "Function 03/04: request 8 bytes; response 5 + 2 × registers bytes; at most 125 registers per request.",
      "Transaction = request + t3.5 + link delay + turnaround + response + link delay + t3.5; cycle = transactions × polls + time-outs.",
    ],
    limits: [
      "Turnaround times vary by device and request; measure them for an exact budget.",
      "Does not model collisions, retries after CRC errors or report-by-exception protocols (DNP3 unsolicited, IEC 101 balanced mode).",
    ],
    use: [
      "Set the line parameters and choose Modbus RTU (or enter frame sizes for another protocol).",
      "Enter the number of devices, requests per device and registers per request, the device turnaround and any link delay.",
      "Enter the required scan time and the time-outs you expect from offline devices.",
      "Read the cycle against the requirement and the notes on what to change.",
    ],
  },

  "/calculators/iec-61850-scl-editor": {
    what: "SCL Studio: a viewer, validator and editor for IEC 61850 SCL files (SCD, ICD, CID, IID, SSD, SED) that runs in the browser.",
    can: [
      "Show the substation structure, the IEDs with their data model, data sets, GOOSE, sampled-value, report and log control blocks, and the communication section.",
      "Validate the file with more than 40 rules: duplicate MAC or APPID, IP addresses outside their subnet, unresolved ExtRefs, missing data-set members, report settings and more.",
      "Edit addresses and attributes, compare two revisions with a change-impact report, export signal lists and registers to Excel, generate FAT/SAT test sheets, check a SCADA tag list, and export a CID for one IED.",
      "Check subscriptions in depth: serviceType against the control block type, subscriber on the publisher's subnetwork, IEDName lists, quality published and subscribed, inputs bound twice, Edition 1 inputs without srcCBName, unbound inputs and blocks nobody subscribes to.",
      "Turn the change-impact report into an acceptance test plan: test steps with acceptance criteria for every change, configuration control and regression checks, with a sign-off table.",
    ],
    why: [
      "The SCD is the single reference for a substation automation system, but vendor tools often show only their own IEDs and are not available to every engineer.",
      "Errors in the SCD — a duplicate GOOSE address, a subscription to a data set that changed — appear only during testing, or worse, in service.",
      "Engineers need to review, document and test from the SCD without retyping signal lists.",
    ],
    understand: [
      "SCL file types: ICD describes what an IED type can do, SCD the whole substation, CID the configuration of one IED, IID one configured IED returned to the system tool, SSD the specification, SED data exchanged between projects.",
      "A data set lists the signals sent by a GOOSE, sampled-value or report control block; confRev identifies its version, and subscribers decode members by position.",
      "ExtRef elements in a subscriber point to the signals it receives; an ExtRef that points to nothing is a broken signal.",
      "The Communication section holds IP addresses and the multicast MAC address, APPID, VLAN and priority of each GOOSE and SV stream.",
    ],
    need: [
      "The SCL file: the SCD from the system integrator, or an ICD/CID from the IED manufacturer's tool. The built-in sample shows every feature.",
      "For Compare: two revisions of the file. For SCADA check: the SCADA tag list as a spreadsheet.",
      BROWSER,
    ],
    output: [
      "An overview with counts and the validation result; a list of errors, warnings and notes, each linked to the element concerned.",
      "Data-flow matrix, registers workbook (IEDs, communication, GOOSE/SV, reports, signals), FAT/SAT test sheets, change-impact report, SCADA check results.",
      "The corrected SCD, or a CID for one IED.",
    ],
    interpret: [
      "Errors break communication or the file's validity and must be fixed: a duplicate MAC address or APPID, an unresolved ExtRef, an IP outside its subnet.",
      "Warnings are probable problems or poor practice; decide case by case and record the reason when you keep one.",
      "In Compare, every changed data set or confRev means the publisher AND every subscriber must be reloaded and the signal retested.",
    ],
    basis: [
      "IEC 61850-6 SCL structure (Edition 1, 2 and 2.1 files) and schema-guided editing.",
      "Address ranges per IEC 61850-8-1 (GOOSE) and IEC 61850-9-2 (sampled values); IPv4 subnet checks for the communication section.",
      "Validation rules check structure and references across the file; each message names the element so you can verify it yourself.",
    ],
    limits: [
      "Not a replacement for the manufacturer's configuration tool: always import a CID into that tool before loading it into the IED, because it checks device-specific limits.",
      "Validation is structural. A file can be valid and still be functionally wrong (a signal mapped to the wrong input); test every signal.",
      "Very large files (tens of MB) depend on the computer's memory.",
    ],
  },

  "/calculators/scl-netstudio": {
    what: "SCL NetStudio: a network engineering suite for IEC 61850 substations, working on one shared project that can be imported from and written back to the SCD.",
    can: [
      "Plan IP addresses with a subnet calculator and VLSM planner; allocate GOOSE and SV MAC addresses, APPIDs, VLANs and priorities and derive switch-port VLAN membership.",
      "Calculate bandwidth per port and uplink, GOOSE transfer time against IEC 61850-5 classes, PRP/HSR sizing and a PTP time-error budget.",
      "Plan firewall zones and conduits, schedule switch ports and cables, keep a network asset register, and compare a Wireshark capture with the plan.",
      "Draw the architecture automatically, show what is lost when each switch or inter-switch link fails, and list the bill of materials (switches, transceivers by type, cables with an ordering allowance, patch panels, trunk cables).",
      "Write switch configuration drafts in Cisco IOS, Hirschmann HiOS, RUGGEDCOM ROS and GE ML2400 syntax from the plan, alongside the vendor-neutral template.",
      "Compare a firewall configuration (Palo Alto XML or set commands, RUGGEDCOM ROX II fwrule / fwpolicy, or a CSV rule table) with the planned zones and conduits: conduits not open or blocked by an earlier rule, rules beyond the plan, any-service and any-zone rules, clear-text services and unreachable rules.",
      "Audit the installed switches: read their configuration exports and compare every port with the plan, trace each GOOSE/SV stream through the configured ports, check where each priority lands in the switch queues, and compare LLDP neighbours and MAC address tables with the planned port map.",
    ],
    why: [
      "Substation networks are usually designed in spreadsheets that are not checked against each other: the IP plan, the VLAN plan and the switch configuration drift apart.",
      "Problems such as an overloaded process-bus port, a GOOSE that exceeds its transfer time or a VLAN missing on an uplink are cheap to fix on paper and expensive on site.",
      "One project feeding every calculation means nothing is typed twice.",
    ],
    understand: [
      "MMS (reports, controls) runs over TCP/IP; GOOSE and sampled values are Layer 2 multicast that depends on VLANs and multicast filtering in each switch, not on IP routing.",
      "Sampled values at 80 samples per cycle send 4,000 frames per second per stream at 50 Hz; that load decides process-bus port sizing.",
      "GOOSE transfer time t = ta + tb + tc (sender, network, receiver); trips usually need TT6, 3 ms.",
      "PTP accuracy depends on every clock in the chain: grandmaster, transparent and boundary clocks and the end device.",
    ],
    need: [
      "The device and switch inventory — or an SCD to import it from.",
      "The address block for the substation, the number of hosts per network and the growth allowance.",
      "Switch port speeds and counts, cable types and route lengths, and asset data (manufacturer, model, firmware, serial) when you build the register.",
      "For the capture analyser, a Wireshark capture taken on site.",
      "For the switch audit, the configuration exported from each switch (or filled into the CSV template), and optionally the LLDP neighbour and MAC address tables (command output, CSV or snmpwalk).",
      BROWSER,
    ],
    output: [
      "IP plan, stream addressing, switch-port VLAN tables and vendor-neutral switch configuration templates.",
      "Bandwidth, latency, redundancy and time-sync results with pass/fail against the stated limits.",
      "Firewall rule table, port and cable schedule with cable quantities, asset register, capture findings, an Excel design workbook and an updated SCD.",
      "An architecture drawing (SVG), a switch and link failure table, a bill of materials, and a switch audit with findings per port, the VLAN path of every stream, a queue assessment and as-built LLDP / MAC results — each exportable to Excel.",
    ],
    interpret: [
      "Treat every check result as a design review item: errors must be resolved, warnings justified.",
      "Bandwidth: keep steady load well below 50 % and bursts below 80 % of a port, as engineering practice; above that, filter multicast or split traffic.",
      "Latency and time-sync results are estimates from your inputs; confirm with manufacturer data and site tests.",
      "The switch configuration template must be translated to the switch vendor's syntax and reviewed before use.",
      "Switch audit: a broken path means a protection or interlocking message does not arrive — fix it before any functional test; a port that does not trust 802.1p puts GOOSE in the ordinary queue. Swapped cables and unknown devices found by LLDP or the MAC table are corrected on site and recorded.",
      "Failure analysis: a switch marked as a single point of failure for protection needs a redundant network (PRP/HSR, a ring) or a backup such as a hard-wired trip.",
    ],
    basis: [
      "VLSM: largest segments placed first on their natural boundary; addresses assigned in a fixed order by role and bay.",
      "Multicast ranges and priorities per IEC 61850-8-1 and -9-2; Edition 2 Type 1A APPID ranges accepted.",
      "Frame load = (frame bytes + 20) × 8 × frames per second (preamble and inter-frame gap included).",
      "Transfer time per IEC 61850-5 with frame transmission, switch latency, worst-case queuing behind a full-size frame and propagation; PTP budget per IEC 61850-9-3; PRP/HSR per IEC 62439-3; zones and conduits in the style of IEC 62443.",
      "Cable limits: 100 m twisted-pair channel (IEEE 802.3, ISO/IEC 11801); multimode reach by speed.",
      "Switch audit: a port carries a VLAN when it is its untagged (PVID / native / access) VLAN or in its tagged (allowed) list (IEEE 802.1Q); a stream path is the shortest switch path from the publisher's port to the subscriber's port, and every port on it must carry the stream's VLAN; a static multicast entry must include each egress port. Priority-to-queue mapping as entered (default: the 4-queue table recommended in IEEE 802.1D-1998, used by many switches).",
      "Firewall comparison: each planned conduit becomes protocol and port; the firewall rules are searched in order for the first rule matching both zones and the port (first match, as the firewall evaluates them). Palo Alto applications with service application-default are translated to their standard ports; ROX II rules are evaluated before the fwpolicy defaults. Firewall zones are mapped to planned zones by name, and the mapping can be corrected.",
      "Failure analysis: a switch or link is removed from the planned topology and every publisher–subscriber pair is checked for a remaining path; PRP keeps every device on the other LAN (IEC 62439-3). Transceiver types follow the medium and speed of each fibre link (IEEE 802.3: 100BASE-FX, 1000BASE-SX on multimode; 100BASE-LX10, 1000BASE-LX on single-mode).",
    ],
    limits: [
      "Engineering estimates from stated assumptions, not a network simulation.",
      "The firewall planner proposes rules for review; it is not a security assessment.",
      "Switch templates are vendor-neutral; PRP/HSR and PTP behaviour depends on the actual products.",
      "The switch audit reads the CSV template, the NetStudio template, Cisco IOS-style CLI, Hirschmann HiOS CLI scripts, RUGGEDCOM ROS config.csv tables and GE MultiLink ML2400 tag-VLAN commands; other formats must first be put into the CSV template. The vendor parsers follow the command and table syntax of the vendors' manuals; firmware releases differ, so compare the parsed port table with the switch once. ML2400 command files carry no priority-trust or static multicast settings, so those checks are skipped for them. It checks configuration, not hardware: a port configured correctly can still have a faulty cable — use the SNMP Helper's two-reading comparison for that.",
      "The firewall comparison checks zones, services and actions, not addresses, users, NAT, VPN or threat profiles; review those separately. Palo Alto defaults (intrazone allow, interzone deny) are assumed unchanged.",
      "Configuration drafts in vendor syntax are starting points generated from the plan: settings a format cannot express (for example HiOS static multicast filters, ML2400 port disabling) are written as comments, and everything must be reviewed against the manual of the firmware release.",
      "The port number in a Cisco-style file is the last number of the interface name; for stacked switches or modules use the CSV template. Many IEDs do not send LLDP, so the MAC table is the stronger as-built check for them.",
    ],
  },

  "/calculators/goose-sv-analyzer": {
    what: "An offline analyser that checks GOOSE and sampled-value traffic in a Wireshark capture against IEC 61850, optionally compared with the SCD.",
    can: [
      "Decode every GOOSE and SV stream in a .pcap or .pcapng file.",
      "Run 86 checks: addressing, stNum/sqNum sequence, time allowed to live, retransmission, data-set consistency, simulation and test flags, lost samples, sample rate and synchronisation.",
      "Compare each stream with its configuration in the SCD and give every finding with its clause reference, frame numbers, likely causes and what to do.",
    ],
    why: [
      "A GOOSE or SV fault rarely announces itself: the publisher looks healthy while a subscriber silently rejects or misses the messages.",
      "A capture is the evidence. Reading thousands of frames by hand in Wireshark is slow and easy to get wrong.",
    ],
    understand: [
      "stNum changes when the data changes; sqNum counts repetitions of the same state; time allowed to live tells the subscriber when to expect the next message.",
      "confRev identifies the data-set version; subscribers reject a stream whose confRev does not match their configuration.",
      "Sampled values (9-2LE) send 80 samples per cycle with a counter that wraps once per second, and a smpSynch flag that shows whether the merging unit is time-synchronised.",
      "A capture shows only what reached the point where it was taken.",
    ],
    need: [
      "A Wireshark capture (.pcap or .pcapng) from a switch mirror port or a TAP that receives the multicast, long enough to include a few state changes.",
      "Optionally the SCD file, to compare traffic with configuration.",
      BROWSER,
    ],
    output: [
      "A streams table with the worst verdict per GOOSE control block and SV stream.",
      "Findings with standard reference, expected and observed values, explanation, likely causes, action and frame numbers.",
      "The full list of checks with their verdicts; a printable report and a CSV export.",
    ],
    interpret: [
      "Start with errors on trip and interlocking GOOSE and on SV streams used by protection.",
      "A stream missing from the capture means \"not observed at this capture point\" — check the capture position, VLAN and multicast filtering before concluding the publisher is silent.",
      "Timing findings are based on capture timestamps; small differences can come from the capture PC rather than the network.",
    ],
    basis: [
      "IEC 61850-7-2:2010, -8-1:2011 and -9-2:2011 (Edition 2), the UCA 9-2LE guideline, IEC 61869-9, IEC 62439-3 and IEEE 802.1Q.",
      "Clause references are given for each check; confirm them against your copy of the standard before quoting them.",
    ],
    limits: [
      "Browsers cannot capture traffic; capture with Wireshark or a hardware device and open the file.",
      "Software capture timestamps are not accurate enough to verify sub-millisecond or PTP-level timing.",
      "It analyses what was captured; it does not prove that a subscriber accepted or acted on a message.",
    ],
  },

  "/calculators/iec-61850-academy": {
    what: "61850 Academy: a training simulator of a 132/33 kV substation that shows how IEC 61850 behaves, with ten guided labs and quizzes.",
    can: [
      "Operate breakers from a SCADA HMI with select-before-operate and interlocking.",
      "Apply faults and watch distance, differential, overcurrent and breaker-failure protection trip, with GOOSE between IEDs.",
      "Change confRev, test mode, VLANs or unplug cables and see subscriptions go lost or be ignored; read every message in a sniffer, slowed down to 0.01×.",
    ],
    why: [
      "GOOSE, supervision and reports happen in milliseconds and silently. Most engineers only see them during a fault or a test, under time pressure.",
      "A simulator lets you cause each fault on purpose, without risk, and see exactly what each device does and why.",
    ],
    understand: [
      "This is a learning tool. Start with Lab 1 and follow the order; each lab builds on the previous one.",
      "Read the explanation of every quiz answer — that is where the knowledge is.",
    ],
    need: [
      "No files or data: the substation is built in.",
      "About 10–15 minutes per lab.",
      BROWSER,
    ],
    output: [
      "Ticked lab steps, quiz results with explanations, an incident timeline with fault clearance times, and decoded messages in the sniffer.",
    ],
    interpret: [
      "Use the timeline to measure fault clearance time and the sniffer to relate each event to its message.",
      "When a lab shows an unexpected result, that is usually the lesson: read the step text again and compare with the IED view.",
    ],
    basis: [
      "Simplified models of IEC 61850 GOOSE (retransmission, time allowed to live, LGOS supervision, confRev, test flag), MMS select-before-operate and buffered reports, and basic protection functions.",
    ],
    limits: [
      "Training only: timings, settings and screens are representative, not those of a particular manufacturer.",
      "It never connects to a real device or network.",
    ],
  },

  "/calculators/protection-suite": {
    what: "A time-current coordination workbench for relays, breakers, fuses and motor protection, with setting tools for the common protection functions.",
    can: [
      "Plot IDMT, definite-time, LSIG, thermal-magnetic, MCB, fuse, motor and custom-equation curves on one log–log chart referred to a common voltage.",
      "Check grading margins between each upstream and downstream pair at several fault multiples and suggest settings.",
      "Provide setting and check tools for overcurrent, transformer, busbar and line differential, distance, voltage, frequency, CT/VT sizing and more, and issue setting sheets.",
    ],
    why: [
      "Coordination decides whether a fault trips one feeder or the whole substation.",
      "Inverse curves of different shapes converge or cross, so checking one fault level is not enough.",
    ],
    understand: [
      "The coordination time interval (CTI) is the minimum time margin between the downstream and upstream device at every current both can see: typically 0.2–0.4 s depending on relay and breaker type.",
      "Raising one relay's setting reduces the margin of the relay above it; grade from the load towards the source.",
      "Unit protection (differential) has no grading margin because it only operates for faults inside its zone.",
    ],
    need: [
      "Maximum and minimum fault levels at each bus from a short-circuit study.",
      "Device data: CT ratios, curve types, pickup and time settings, fuse and breaker types; load and motor starting data.",
      "Equipment withstand data (transformer through-fault, cable short-circuit) for the damage curves.",
      BROWSER,
    ],
    output: [
      "The time-current chart with all devices and damage curves, the grading table with margins at each multiple, suggested settings and setting sheets.",
    ],
    interpret: [
      "A margin below the CTI at any checked multiple is a grading failure; fix it and re-check every pair above.",
      "A device curve crossing a damage curve means the equipment is not protected for that fault.",
      "Suggested settings are a starting point; check sensitivity at minimum fault and stability under load and inrush.",
    ],
    basis: [
      "IEC 60255-151 inverse curves: t = TMS × k / ((I/Is)^α − 1) with SI k = 0.14, α = 0.02; VI 13.5, 1; EI 80, 2; IEEE C37.112 curves for the IEEE family.",
      "Grading check at 2, 3, 5, 8, 12 and 20 × the downstream pickup and at the maximum fault level.",
    ],
    limits: [
      "Final settings must be approved by a qualified protection engineer.",
      "Manufacturer curves (especially fuses and LV breakers) can differ from generic curves; use their data where available.",
      "Static coordination only: no dynamic or transient simulation.",
    ],
  },

  "/calculators/cable-engineering-suite": {
    what: "A cable engineering application for LV and MV cables: sizing, derating, voltage drop, short circuit, earth-fault loop, thermal rating, installation and testing.",
    can: [
      "Size one cable quickly, or a whole project of circuits against current capacity, voltage drop, short-circuit withstand, earth-fault loop impedance and motor starting.",
      "Run detailed studies: IEC 60287 thermal rating with mutual heating, sheath bonding, sequence impedance, pulling tension, tray, duct and trench fill, glands and lugs, site tests.",
      "Issue calculation sheets, submission reports, cable and drum schedules.",
    ],
    why: [
      "A cable sized only on current can fail on voltage drop, fault withstand or disconnection time.",
      "Real installations are hotter, grouped and buried deeper than the reference conditions of the tables.",
    ],
    understand: [
      "Tabulated ratings apply to reference conditions (30 °C air, 20 °C ground, one circuit); correction factors bring them to the real installation.",
      "The governing criterion is the one that needs the largest cable; the suite names it.",
    ],
    need: [
      "Site conditions: air and ground temperature, soil thermal resistivity, depth, grouping.",
      "Load data, route lengths, installation method, fault levels and clearing times from the short-circuit and protection studies, earthing system.",
      BROWSER,
    ],
    output: [
      "Recommended size per circuit with every check and the governing criterion; module reports, schedules and Excel export.",
    ],
    interpret: [
      "ORANGE values are outside the published tables: the suite holds the nearest safe-side value — confirm with the manufacturer or a full IEC 60287 calculation.",
      "A pass on all criteria at the recommended size is the design answer; the reason the next size down fails tells you how much margin you have.",
    ],
    basis: [
      "IEC 60364-5-52:2009 Annex B (LV), IEC 60502-2:2014 Annex B (MV), IEC 60228, IEC 60287, IEC 60909, IEC 60364-4-41, -4-43 and -5-54.",
      "Iz = n × Itab × kT × kG × kS × kD; ΔU% = √3·Ib·L·(R cos φ + X sin φ)/U × 100; S ≥ √(I²t)/k.",
    ],
    limits: [
      "Uses the standards' tables and methods; manufacturer data overrides them where it differs.",
      "Fault levels and clearing times come from your studies; the suite does not compute the network.",
    ],
  },

  "/calculators/dga-analyzer": {
    what: "A dissolved gas analysis (DGA) application for oil-filled transformers and tap changers, for one unit or a whole fleet.",
    can: [
      "Interpret each sample with IEEE C57.104-2019 status, IEC 60599 ratios, Rogers ratios, Duval Triangles 1, 4 and 5, Duval Pentagons 1 and 2 and the CO2/CO ratio.",
      "Track gas trends and rates of rise, open gassing events, rank the fleet by condition and produce PDF reports.",
      "Read gas values from a laboratory PDF for checking before saving.",
    ],
    why: [
      "DGA is the earliest warning of internal transformer faults, but each method sees the data differently and a single ratio can mislead.",
      "Trends matter more than one sample: a fast-rising gas at a low level can be more serious than a high but stable one.",
    ],
    understand: [
      "Gases point to fault types: hydrogen to partial discharge, acetylene to arcing or very hot spots, methane/ethane/ethylene to overheating, CO and CO2 to paper involvement.",
      "Ratio methods are only meaningful when gas levels are above typical values.",
      "Transformer design (sealed or conservator, oil type, age) changes what is normal.",
    ],
    need: [
      "Laboratory DGA results (ppm of H2, CH4, C2H6, C2H4, C2H2, CO, CO2, and O2/N2 if available) with sample dates.",
      "Transformer data: manufacturer, year, voltage, MVA, cooling, oil type, conservator or sealed.",
      BROWSER,
    ],
    output: [
      "Most probable fault with confidence, other candidates, probable location and recommended actions; results of every method; trend charts and fleet ranking.",
    ],
    interpret: [
      "Act on the combination of status, trend and agreement between methods, not on one ratio.",
      "Confirm an abnormal result with a repeat sample before major action, unless acetylene is rising quickly.",
    ],
    basis: [
      "IEC 60599 ratios R1 = C2H2/C2H4, R2 = CH4/H2, R3 = C2H4/C2H6; Duval Triangle and Pentagon zones; IEEE C57.104-2019 levels and rate-of-rise limits.",
    ],
    limits: [
      "DGA is diagnostic evidence, not a verdict: combine it with electrical tests, loading history and inspection.",
      "Results are only as good as the sampling and the laboratory.",
    ],
  },

  "/calculators/engineering-sketch-studio": {
    what: "A drawing tool for single-line diagrams, schematics, loop sheets, process sketches, network diagrams and flowcharts, with schedules generated from the drawing.",
    can: [
      "Place 620 symbols, wire them with terminal snapping, tag and number devices, wires and terminals.",
      "Generate bills of materials, instrument index, terminal and cable schedules, protection function lists and more.",
      "Export SVG, DXF, PNG and PDF.",
    ],
    why: [
      "Engineers often need a clear SLD or schematic quickly, without a CAD licence on hand.",
      "Schedules drawn from the same tagged drawing stay consistent with it.",
    ],
    understand: [
      "Symbols carry tags and properties; the reports are only as complete as those properties.",
      "An SLD shows a three-phase system with one line per circuit, with ratings, and is the reference for the system studies.",
    ],
    need: [
      "The single-line or schematic information: equipment, ratings, tags.",
      BROWSER,
    ],
    output: [
      "The drawing sheets with title blocks, the generated schedules and exported files.",
    ],
    interpret: [
      "Run Check tags before issuing to find duplicate and missing tags.",
      "Check exported symbols against your company's drawing standard.",
    ],
    basis: [
      "Original symbols in the style of IEC 60617 and IEEE 315, with ANSI C37.2 device numbers for protection functions.",
    ],
    limits: [
      "Not a full CAD system; for issued drawings, follow your company's CAD standard.",
    ],
  },
  "/calculators/commissioning-test-manager": {
    what: "A point-to-point test manager for FAT and SAT: it turns a signal list into test steps with expected results, records the outcome of every step and prints the report with punch list, evidence and sign-off.",
    can: [
      "Read a signal list CSV (tag, description, type or IEC 104 type id, CA, IOA, unit, engineering range) — the Gateway Mapping Builder export works directly.",
      "Create the steps for each kind of signal: single point ON / OFF / invalid; double point closed / open / intermediate; analog injections at 0, 50 and 100 % of range, limits and invalid; counters; commands select-execute both ways and blocked by interlocking or local mode; set points.",
      "Record pass, fail or not applicable with the observed value, a remark, the tester and the date; filter open and failed steps; show progress per device.",
      "Link evidence from an IEC 104 capture: values and confirmations seen per CA/IOA, points never seen, and addresses in the capture that are not in the list.",
      "Print the test report with punch list and signatures, export the results as CSV, and save / reopen the test file so testing can continue another day.",
    ],
    why: [
      "A substation has hundreds of points with several states each, tested by different people over days; spreadsheets lose track of what was really tested and how.",
      "The punch list and the evidence are usually rebuilt at the end; recording them step by step makes the FAT/SAT traceable and the report immediate.",
    ],
    understand: [
      "Point-to-point means end to end: the state is created at the source (the breaker, the relay input, an injection) and checked at the far end (gateway, control centre), so every link in between is proved at once.",
      "Each signal kind has its own states to prove: a double point needs both positions and the intermediate/bad state; an analog needs the scaling at several points of the range, not only one value.",
      "Commands are proved in both directions and also where they must be refused — interlocking, local/remote, select-before-operate timeouts.",
      "A capture is evidence that a value really travelled on the link with the right address; it does not replace the observation at the HMI or control centre.",
    ],
    need: [
      "The signal list of the device or gateway (CSV), with the IEC 104 addresses if a capture will be used as evidence.",
      "Optionally a capture (.pcap / .pcapng) of the IEC 104 link taken during the test.",
      "Work is kept in this browser's storage; save the test file to keep or share it.",
      BROWSER,
    ],
    use: [
      "Open the signal list (or load the sample) and enter the project, device and test stage.",
      "Work through the steps: create the state at the source, read the far end, set the result and the observed value.",
      "Optionally open the capture taken during the test to link evidence and see points not seen.",
      "Save the test file at the end of the day; print the report when the stage is complete.",
    ],
    output: [
      "Test steps per point with expected result, outcome, observed value, remark, tester and date.",
      "Progress per device, the punch list of failed and open steps, the evidence table, the printed report and a CSV of the results.",
    ],
    interpret: [
      "A point not seen in the capture: it was not tested during the capture, or the source never sent it — check the mapping and the spontaneous transmission setting.",
      "An address in the capture that is not in the list: the control centre or gateway use a different list revision — resolve before sign-off.",
      "A failed analog at 0 % or 100 % but correct at 50 %: scaling offset or range wrong, not the wiring.",
      "A command executed while it should be blocked: interlocking or local/remote logic error — a safety item, never a minor punch.",
    ],
    basis: [
      "IEC 62381 (FAT, FIT, SAT), IEC 61850-4 and -10 (engineering process and testing).",
      "IEC 60870-5-104 type identifications, causes of transmission and addressing for the evidence check.",
    ],
    limits: [
      "The tool records the test; it does not create the signals — a test set, simulator or the plant does.",
      "Evidence is read from IEC 104 captures only; for other protocols record the observation manually.",
      "Browser storage can be cleared by the browser: save the test file regularly.",
    ],
  },
  "/calculators/alarm-rationalisation-analyser": {
    what: "An analyser that measures an alarm journal against alarm management targets and finds the few alarms that cause most of the load.",
    can: [
      "Read an alarm journal CSV: time, tag, description, state (alarm / return / acknowledge) and priority (1–3 or high / medium / low).",
      "Compute the average alarm rate per 10 minutes and per day, the peak 10-minute rate and the share of time in flood, and list every flood with its main contributors.",
      "List the top 10 alarms and their share, chattering alarms (three within a minute), standing alarms (active over 24 h), the priority distribution and consequential pairs (B follows A within 2 s at least 80 % of the time).",
    ],
    why: [
      "When every event is an alarm, operators stop reading them: a real trip is lost among door-open and spring-charging alarms.",
      "Rationalisation needs numbers: a handful of bad actors usually produce most of the load, and fixing them is the fastest improvement.",
    ],
    understand: [
      "EEMUA 191 and ISA-18.2 suggest about one alarm per 10 minutes per operator as manageable and more than 10 in 10 minutes as a flood.",
      "A suggested priority split is about 80 % low, 15 % medium, 5 % high; if everything is high, nothing is.",
      "Chattering alarms need a deadband, delay or filter; standing alarms need a fix in the plant or a shelving decision; consequential alarms can be suppressed when their cause is active.",
      "An alarm should require an operator action; events that need no action belong in the event list, not the alarm list.",
    ],
    need: [
      "An export of the SCADA alarm journal (CSV) covering at least a week of normal operation; a month is better.",
      BROWSER,
    ],
    use: [
      "Open the journal (or load the sample) and check the column mapping and the period.",
      "Read the KPIs against the targets, then the top 10, chattering and standing lists.",
      "Open each flood to see what started it; use the consequential pairs to propose suppression.",
    ],
    output: [
      "KPI cards (rates, peak, flood share, priority split) with findings against the targets.",
      "Tables of floods, top alarms, chattering, standing alarms and consequential pairs.",
    ],
    interpret: [
      "Top 10 alarms above about 50 % of the total: a short list of bad actors — fix them first.",
      "A flood at a trip with dozens of alarms: consider first-out and consequential suppression so the cause stays visible.",
      "Standing for days: the alarm either reflects a real defect to repair, or it should not be an alarm.",
    ],
    basis: [
      "EEMUA Publication 191; ANSI/ISA-18.2 and IEC 62682 performance indicators.",
      "Rates are counted from alarm (not return or acknowledge) records; standing = no return within 24 h or still active at the end.",
    ],
    limits: [
      "Operator workload depends on how many consoles share the alarms; the rates assume one operator position.",
      "The journal does not show whether an alarm was useful — the rationalisation decisions remain with operations.",
    ],
  },
  "/calculators/comm-availability-analyser": {
    what: "An analyser that computes availability, MTBF and MTTR of telecontrol and station links from the SCADA communication status log, and finds outages with a common cause.",
    can: [
      "Read a status log CSV (time, device or link, state such as OK / FAIL, up / down, 1 / 0, comm fail / normal).",
      "Per link: outages, total downtime, availability, MTBF, MTTR, longest outage and short flaps under 10 s.",
      "Flag links still down at the end of the log, find common-cause outages (three or more links down within 5 s) and compare with the availability target.",
    ],
    why: [
      "Contracts and grid codes set availability targets for telecontrol, and operations need to know which links fail, how often and for how long.",
      "Outages that hit several devices at once point to a shared component — a switch, a power supply, a telecom circuit — rather than to each device.",
    ],
    understand: [
      "Availability = 1 − downtime / period. 99.9 % allows about 43 minutes of outage a month; 99.99 % about 4 minutes.",
      "MTBF = uptime / number of failures; MTTR = downtime / number of failures. Many short outages and one long outage can give the same availability but need different fixes.",
      "Flaps (failures shorter than about 10 s) usually mean a marginal link — fibre budget, duplex mismatch, overloaded switch — rather than a device failure.",
    ],
    need: [
      "The communication status events from the SCADA event or alarm journal (CSV), covering the reporting period.",
      BROWSER,
    ],
    use: [
      "Open the log (or load the sample) and set the availability target.",
      "Read the table per link, then the common-cause outages and the links still down.",
      "For each weak link, check what it shares with others and whether the outages are long (repair) or short (link quality).",
    ],
    output: [
      "Per link: availability, outages, downtime, MTBF, MTTR, longest outage, flaps; findings against the target.",
      "A list of common-cause outages with the links involved and their duration.",
    ],
    interpret: [
      "Low availability from one long outage: a repair-time problem (spares, access, response).",
      "Low availability from many short outages: a quality problem in the link — check the network and the supervision timers.",
      "Common-cause outage: look for what the links share at that moment (switch, router, UPS, telecom provider).",
    ],
    basis: [
      "IEC 60050-192 and IEC 61907 dependability definitions; IEC 62439-1 network availability.",
      "Outage = time from a fail state to the next OK state of the same link; a link still failed at the end counts to the end of the log.",
    ],
    limits: [
      "The SCADA can only see a link from its own side: an outage of the SCADA server or its network looks like an outage of every link.",
      "Results depend on the supervision timers that generate the events (e.g. IEC 104 t1, t3).",
    ],
  },
  "/calculators/comtrade-fault-analyser": {
    what: "A COMTRADE disturbance record viewer that classifies the fault, measures protection and breaker times and computes the fault impedance and distance.",
    can: [
      "Read .cfg + .dat pairs and single .cff files (1999 and 2013) in ASCII, BINARY, BINARY32 and FLOAT32, with channel scaling and primary / secondary conversion.",
      "Plot analog channels and digital signals with markers at fault inception and clearance.",
      "Detect inception, compute phasors before and during the fault, classify the fault (A-G … ABC) and give the phase and residual currents.",
      "Measure trip time and breaker time from the digital channels and clearance time from the currents.",
      "Compute the apparent impedance of the faulted loop (phase-earth with k0, phase-phase) and the distance to fault from the line constants; warn for clipping, missing samples and neutral mismatch.",
    ],
    why: [
      "After every trip the record answers the key questions: what fault, how much current, how fast the protection and breaker were, and where the fault was.",
      "Vendor tools read only their own relays; COMTRADE is common to all, so one viewer works for every relay in the substation.",
    ],
    understand: [
      "A record is a .cfg (channels, scaling, rates, start time) and a .dat (samples); the .cff (2013) packs both in one file.",
      "Phasors are computed over one cycle; the 'during fault' window is taken one cycle after inception, when the DC offset and transient have mostly settled.",
      "Phase-earth loop impedance = Vph / (Iph + k0·3I0) with k0 = (Z0 − Z1) / 3Z1; distance = loop reactance / line reactance per km for low fault resistance.",
      "Trip time is from inception to the trip output; breaker time from trip to the breaker auxiliary contact; clearance is when the current reaches zero.",
    ],
    need: [
      "The disturbance record (.cfg and .dat together, or the .cff).",
      "For the distance: the line R1, X1, R0, X0 per km (or k0) and the line length.",
      BROWSER,
    ],
    use: [
      "Open both .cfg and .dat at once (or the .cff), or load the sample.",
      "Check the channel assignment of currents, voltages, trip and breaker contacts; enter the line constants.",
      "Read the summary, then check the plots and the phasor table.",
    ],
    output: [
      "Fault type, fault currents, trip, breaker and clearance times, loop impedance and distance; findings and warnings.",
      "Waveform plots, digital channel bars and a phasor table before and during the fault.",
    ],
    interpret: [
      "Distance close to the relay's own fault locator: both are consistent; a big difference suggests fault resistance, infeed or wrong line data.",
      "Breaker time above its rated value: check the breaker mechanism (see the breaker wear analyser).",
      "3I0 present without a phase current rise: CT or wiring problem, not a fault.",
    ],
    basis: [
      "IEEE C37.111 / IEC 60255-24 COMTRADE; one-cycle DFT phasors; Fortescue symmetrical components.",
      "IEC 60255-121 loop impedance with residual compensation.",
    ],
    limits: [
      "The single-ended reactance method is affected by fault resistance with remote infeed and by mutual coupling of parallel lines.",
      "Channels are identified from their names and units; check the assignment for unusual naming.",
    ],
  },
  "/calculators/distance-protection-settings": {
    what: "A setting assistant that proposes distance relay zone reaches, times and resistive reaches for a line from the line and network data.",
    can: [
      "Compute the line impedance, angle and residual compensation k0 from R1, X1, R0, X0 and the length.",
      "Propose zone 1, zone 2, zone 3 and a reverse zone in primary and secondary ohms with their times and the rule behind each.",
      "Propose earth-fault and phase-fault resistive reaches and limit them by the minimum load impedance at the load angle.",
      "Warn for load encroachment, source impedance ratio above 4 and short lines; sketch the quadrilateral characteristics.",
    ],
    why: [
      "Each zone rule has a limit set by the adjacent lines, the load and the source; laying them out together keeps the setting sheet consistent.",
      "Primary and secondary ohms side by side avoid the most common setting error — a wrong CT/VT ratio conversion.",
    ],
    understand: [
      "Zone 1 under-reaches the remote end (80 %) so it can trip instantly without overreaching for errors in line data, CTs and VTs.",
      "Zone 2 covers the rest of the line with a delay (0.3–0.4 s) and must not reach beyond zone 1 of the shortest adjacent line.",
      "Zone 3 backs up the adjacent lines (0.8–1.0 s) and is the zone most at risk of tripping on heavy load.",
      "Secondary ohms = primary ohms × CT ratio / VT ratio.",
    ],
    need: [
      "Line R1, X1, R0, X0 per km and length; the shortest and longest adjacent lines.",
      "CT and VT ratios, system voltage, maximum load and load angle, source impedance, fault resistances to cover.",
      BROWSER,
    ],
    use: [
      "Enter the line and network data (the defaults show the worked example).",
      "Read the proposed zones and the checks; adjust the resistances or the reach rules if a check fails.",
      "Transfer the values to the relay's setting sheet, using the relay's own settings for k0 and the characteristic.",
    ],
    output: [
      "A table of zones with reach in primary and secondary ohms, earth and phase resistive reaches and times.",
      "Load impedance, resistive reach limit, SIR and checks; a quadrilateral sketch.",
    ],
    interpret: [
      "Zone 3 reaches into the load area: reduce the resistive reach or use load encroachment blinders.",
      "SIR above 4: zone 1 accuracy suffers on a weak source — consider a lower zone 1 reach or a teleprotection scheme.",
      "Very short line: zone 1 may be impractical; use line differential or a permissive scheme.",
    ],
    basis: [
      "IEC 60255-121, IEEE C37.113 and common utility practice (80 % / 120 % / 0.3–0.4 s / 0.8–1.0 s).",
      "Zone 2 = max(1.2 ZL, ZL + 0.5 Zadj,short), capped at ZL + 0.64 Zadj,short; zone 3 = 1.2 (ZL + Zadj,long); reverse 15 %; resistive reach 1.2 × 2 Rf (earth), 1.2 × Rarc (phase), ≤ 0.8 × Zload,min × cos(load angle).",
    ],
    limits: [
      "A starting point, not the setting study: infeed, mutual coupling, series compensation, power swing and teleprotection schemes need the full study.",
      "Relay-specific characteristics, k0 formats and angle conventions differ — follow the manufacturer's manual.",
    ],
  },
  "/calculators/breaker-wear-analyser": {
    what: "An analyser that estimates the electrical wear of each breaker pole from the interrupted currents and checks operations and opening time.",
    can: [
      "Read an operations history CSV: date, type, interrupted current per phase or one value, and optionally opening time.",
      "Build the electrical endurance curve through two manufacturer points and sum the wear per pole.",
      "Give the remaining interruptions at 25, 50 and 100 % of the rated short-circuit current, compare operations with mechanical endurance, and flag opening times outside tolerance and their trend.",
    ],
    why: [
      "A breaker wears mainly when it interrupts current: a few high fault currents use more of the contacts than thousands of load operations.",
      "Summing wear per pole tells which breakers need attention first, so maintenance follows condition rather than the calendar.",
    ],
    understand: [
      "The endurance curve N(I) = Nr × (Ir / I)^n is a straight line on log-log axes between the rated current point and the short-circuit point.",
      "Each interruption uses 1 / N(I) of the life of that pole; the sum is the wear (1.0 = endurance reached).",
      "Opening time rising over the years usually points to the mechanism (lubrication, trip coil, latch), not the contacts.",
    ],
    need: [
      "The breaker's operations history from the relay or breaker monitor (CSV), including interrupted currents.",
      "The manufacturer's endurance points (operations at rated current and at rated short-circuit current), mechanical endurance and opening time with tolerance.",
      BROWSER,
    ],
    use: [
      "Open the history (or load the sample) and enter the breaker data.",
      "Read the wear per pole, the assessment and the list of fault interruptions.",
      "Repeat after each fault (or each year) with the updated history to follow the trend.",
    ],
    output: [
      "Wear per pole in %, the curve exponent, remaining interruptions, findings on mechanical endurance and opening time, and a table of fault interruptions.",
    ],
    interpret: [
      "Wear above about 70 % on a pole: plan contact inspection or replacement.",
      "Opening time outside tolerance with low contact wear: inspect and service the mechanism.",
      "Large differences between poles: single-phase faults concentrated on one phase — normal on lines, but confirm the CT and recording.",
    ],
    basis: [
      "IEC 62271-100 electrical (E1/E2) and mechanical (M1/M2) endurance classes; manufacturer's endurance curve.",
    ],
    limits: [
      "The two-point log-log line approximates the manufacturer's curve; use the curve itself where it is available.",
      "Interrupted currents from the relay are RMS values at contact separation; arcing time and DC offset are not included.",
    ],
  },
  "/calculators/transformer-thermal-ageing": {
    what: "A thermal model of an oil-immersed transformer that computes top-oil and hot-spot temperatures through a load and ambient profile, with relative ageing and loss of life (IEC 60076-7).",
    can: [
      "Compute the steady top-oil and hot-spot temperatures at rated load and the maximum continuous load for a hot-spot limit.",
      "Run the IEC 60076-7 difference equations minute by minute through a load and ambient profile, with thermal constants per cooling mode (ONAN, ONAF, OF, OD).",
      "Compute the relative ageing rate and equivalent ageing for normal or thermally upgraded paper, and check against the normal cyclic limits, 1.5 pu current and 140 °C bubbling.",
    ],
    why: [
      "A transformer's life is the life of its paper, which ages exponentially with the hot-spot temperature.",
      "In hot climates and contingencies the question is how hot the winding gets through the day and how much life that costs, not the nameplate MVA.",
    ],
    understand: [
      "Hot-spot = ambient + top-oil rise + hot-spot gradient; both rises grow with the load (with exponents x and y) and lag it with the oil and winding time constants.",
      "For normal paper the ageing rate doubles for every 6 K above 98 °C; thermally upgraded paper has its reference at 110 °C.",
      "Normal cyclic loading limits: hot-spot 120 °C, top oil 105 °C, current 1.5 pu.",
    ],
    need: [
      "The transformer's cooling mode, top-oil rise, hot-spot gradient and load-loss ratio (from the heat-run test report).",
      "A load profile CSV (time, load in pu, optionally ambient).",
      BROWSER,
    ],
    use: [
      "Enter the transformer data and the ambient; read the steady-state values.",
      "Open the load profile (or load the sample) and read the assessment and the temperature chart.",
      "Try the other cooling mode or a reduced peak to see how much margin each option gives.",
    ],
    output: [
      "Steady top-oil and hot-spot, maximum continuous load, peak temperatures through the profile, relative ageing, equivalent ageing hours and findings.",
    ],
    interpret: [
      "Hot-spot above 120 °C for a few hours with relative ageing below 1: acceptable for life, but outside normal cyclic limits — reduce the peak or start the fans earlier.",
      "Relative ageing above 1 every day: the transformer is losing life faster than designed — plan load transfer or reinforcement.",
    ],
    basis: [
      "IEC 60076-7:2018 difference equations, thermal constants, ageing rate equations and limits; IEC 60076-2 temperature rises.",
    ],
    limits: [
      "Uses IEC default thermal constants unless better manufacturer values are entered; moisture and oxygen effects on ageing are not modelled.",
      "The result is only as good as the heat-run data; fibre-optic hot-spot measurements, where fitted, are the reference.",
    ],
  },
  "/calculators/power-quality-energy-analyser": {
    what: "An analyser for meter and PQ analyser exports: maximum demand and load factor from a load profile, and EN 50160 compliance from a week of 10-minute values.",
    can: [
      "Load profile: read kW per interval, kWh per interval or cumulative kWh; compute maximum block demand (15/30/60 min), average, load factor, energy, daily maxima, 24-hour average profile, top 10 peaks and peak / off-peak energy.",
      "Power quality: read phase voltages, THDu, Pst/Plt, unbalance and frequency; compute EN 50160 compliance per parameter with percentiles and extremes; count values below 90 % of Un.",
    ],
    why: [
      "Demand charges are set by a handful of peaks; knowing when and why they happen is the cheapest saving.",
      "Power-quality complaints are settled against EN 50160 over a full week, with percentiles that are easy to get wrong by hand.",
    ],
    understand: [
      "Maximum demand is the highest average over the tariff's integration period, not the highest instantaneous value.",
      "Load factor = average demand / maximum demand: a low value means short peaks that cost demand charges.",
      "EN 50160 sets limits for 95 % (or 99 %) of the 10-minute values of a week: e.g. THDu ≤ 8 %, Plt ≤ 1, unbalance ≤ 2 %, voltage within ±10 %.",
    ],
    need: [
      "A load profile export from the meter (CSV), ideally a full month.",
      "A week of 10-minute values from a PQ analyser (CSV) and the nominal voltage.",
      BROWSER,
    ],
    use: [
      "Choose the tab, open the file (or load the sample) and set the demand period or the nominal voltage and network level.",
      "Read the KPIs and findings, then the profile, peaks or the parameter table.",
      "For a failing PQ parameter, note the time pattern of the worst values and measure the suspected loads.",
    ],
    output: [
      "Load: maximum demand with time, average, load factor, energy, findings, hourly profile and top peaks.",
      "PQ: compliance per parameter with limit, percentage within limit and extremes; findings.",
    ],
    interpret: [
      "One day's peak well above the others: a coincidence of starts — staggering them cuts the demand charge.",
      "THDu failing in the evening only: a specific load (rectifiers, drives) — locate it with harmonic measurements per feeder.",
      "Plt failing on working days: a fluctuating load such as an arc furnace or welder.",
    ],
    basis: [
      "EN 50160; IEC 61000-4-30 10-minute aggregation; IEC 61000-4-15 flicker; tariff block-demand practice.",
    ],
    limits: [
      "EN 50160 frequency limits refer to 10-second values over a year; 10-minute values give an indication only.",
      "The tool reads the meter's values; it cannot correct for wrong CT/VT ratios or a meter set to the wrong integration period.",
    ],
  },
  ...ELECTRICAL_GUIDES_1,
  ...ELECTRICAL_GUIDES_2,
  ...ELECTRICAL_GUIDES_3,
};
