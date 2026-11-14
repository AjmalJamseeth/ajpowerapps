import { notFound } from "next/navigation";
import WorkedExamplePage from "@/components/WorkedExamplePage";
import { JsonLd } from "@/components/JsonLd";
import { WORKED_EXAMPLES, getExampleBySlug } from "@/lib/workedExamples";
import { SITE_URL, breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return WORKED_EXAMPLES.map((e) => ({ slug: e.slug }));
}

// "Worked Example: X" -> "X (Worked Example)" so the topic words lead the search result title.
// Hand-written search titles for long example titles that cannot be shortened cleanly by rule.
const SHORT_TITLES: Record<string, string> = {
 "Voltage, Frequency and Phase Checks Before Closing a Generator Breaker": "Generator Sync Checks: Voltage, Frequency and Phase Angle",
 "Protection Radius of a Single Air Terminal Using the Rolling Sphere Method": "Rolling Sphere Protection Radius of a Single Air Terminal",
 "Static Dissipation Bonding Resistance at a Tank Truck Loading Rack": "Static Bonding Resistance at a Tank Truck Loading Rack",
 "A Charged Isolated Part Carries 20x More Energy Than a Flammable Atmosphere Needs to Ignite": "ESD Spark Energy vs Minimum Ignition Energy",
 "Selecting a Standard VA Rating That Keeps a VT Inside Its Accuracy Band": "VT Burden: Choosing a VA Rating Inside the Accuracy Band",
 "Transformer Efficiency and Voltage Regulation from OC/SC Test Data": "Transformer Efficiency and Regulation from OC/SC Tests",
 "Solving a Busbar's Continuous Temperature Rise from First Principles": "Busbar Continuous Temperature Rise from First Principles",
 "Insulation Resistance and Polarization Index Acceptance Test on a 6.6 kV Motor": "IR and Polarization Index Test on a 6.6 kV Motor",
 "A Healthy PI Trend vs. a Contaminated Winding With the Same Absolute IR": "Polarization Index: Healthy vs Contaminated Winding",
 "Checking Measured Harmonic Distortion Against IEEE 519-2014 Limits": "Checking Harmonic Distortion Against IEEE 519-2014",
 "Estimating a Monthly Bill with Time-of-Use Energy and a Power-Factor Penalty": "Monthly Bill with Time-of-Use Tariff and PF Penalty",
 "A Duty-Cycle Battery Sizing That Passes Capacity but Fails Its Own Voltage Window": "Battery Duty-Cycle Sizing That Fails Its Voltage Window",
 "Sizing a Li-ion BESS for 2 Hours of Backup, Including Its AC Output Cable": "Sizing a Li-ion BESS for 2 Hours of Backup",
 "Standby and Alarm Voltage at the Farthest Device on a 10-Detector Loop": "Fire & Gas Loop: Standby and Alarm Voltage Budget",
 "A 20-Module String That Fails Two Independent Inverter Checks at Once": "PV String Sizing: a 20-Module String That Fails Twice",
 "Single Charge Point Sizing, a TN-C-S Earthing Trap, and Multi-Point Site Diversity": "EV Charge Point Sizing, Earthing and Site Diversity",
 "A Single Compressor Circuit vs. a Compressor-Plus-Fan Combination Load": "HVAC Compressor Circuit Sizing per NEC Article 440",
 "Lumen-Method Fixture Count for an Open-Plan Office and a Car Park Traffic Route": "Lumen Method: Office and Car Park Lighting Design",
 "Single Elevator Motor Power vs. a Four-Elevator Group Feeder Under NEC 620.14": "Elevator Demand: One Unit vs a Four-Elevator Feeder",
 "A Data Center Sitting Exactly on the PUE 1.5 Efficiency-Band Boundary": "Data Center PUE and DCiE at the 1.5 Boundary",
 "Standard vs. Premium-Efficiency Equipment Over a 20-Year Discounted Life Cycle": "Life-Cycle Cost: Standard vs Premium-Efficiency Equipment",
 "IEC 60909 Short-Circuit Currents in an 11/0.4 kV Network with a Generator and a Motor": "IEC 60909 Short Circuit in an 11/0.4 kV Network",
 "NEC Wire Size for a 65 A Load at 40 °C with Six Current-Carrying Conductors": "NEC Wire Size for 65 A at 40 °C, Six Conductors",
 "Fibre Link Budget for a 3.2 km 1000BASE-LX Link Between Substations": "Fibre Link Budget for a 3.2 km 1000BASE-LX Link",
 "Switch-Port and Cable Schedule and Asset Register for an IEC 61850 Substation": "IEC 61850 Switch-Port, Cable Schedule and Asset Register",
 "Choosing the Inverter Size for a 100 kWp Array Using the DC:AC Ratio": "Inverter Sizing for a 100 kWp Array by DC:AC Ratio",
 "Short Circuit Calculation Basics: MVA Method vs Per-Unit (IEC 60909) for a 1.6 MVA Transformer": "Short Circuit Basics: MVA Method vs Per-Unit",
 "Short Circuit at an MCC 80 m From the Transformer: How Much Does the Cable Reduce It?": "Short Circuit at an MCC 80 m from the Transformer",
 "Sizing an MPPT Charge Controller for a 3.2 kW Array on 48 V and 24 V Batteries": "Sizing an MPPT Charge Controller for a 3.2 kW Array",
 "Soft Starter Selection for a 140 A Motor at 50 °C, 1500 m and 12 Starts per Hour": "Soft Starter Selection with Temperature and Altitude Derating",
 "IEC 62305 Risk Assessment — Does This Structure Need a Lightning Protection System?": "IEC 62305 Lightning Risk Assessment for a Warehouse",
 "When the Generator Alone Doesn't Meet Its Own Type Rating — and the UPS Saves It": "Emergency Power: Generator Start Time and UPS Bridge"
};

function seoTitle(title: string): string {
  let t = title.replace(/^Worked Example:\s*/i, "");
  if (SHORT_TITLES[t]) return SHORT_TITLES[t];
  // keep the search title near Google's display limit: drop a trailing clause after " — " or ":" when too long
  if (t.length > 60) {
    const m = t.match(/^(.{20,}?)(?: — |: )/);
    if (m && m[1].length <= 60) t = m[1];
  }
  if (!/^Worked Example:/i.test(title)) return t;
  // add the label only while the full result title (with " | AJapps") stays near Google's ~60-character display limit
  return t.length <= 40 ? `${t} (Worked Example)` : t;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const example = getExampleBySlug(slug);
  if (!example) return {};
  return pageMeta(`/examples/${slug}`, seoTitle(example.title), example.dek);
}

export default async function ExampleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const example = getExampleBySlug(slug);
  if (!example) notFound();
  const url = `${SITE_URL}/examples/${slug}`;
  const data: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: seoTitle(example.title),
      description: example.dek,
      url,
      mainEntityOfPage: url,
      proficiencyLevel: "Expert",
      about: example.standard,
      author: { "@type": "Person", name: "Ajmal Jamseeth", jobTitle: "Electrical Engineer", url: `${SITE_URL}/about` },
      publisher: { "@type": "Organization", name: "AJapps", url: SITE_URL },
      isPartOf: { "@type": "WebSite", name: "AJapps", url: SITE_URL },
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Worked examples", path: "/examples" },
      { name: seoTitle(example.title), path: `/examples/${slug}` },
    ]),
  ];
  if (example.faqs.length > 0) {
    data.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: example.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  return (
    <>
      <JsonLd data={data} />
      <WorkedExamplePage example={example} />
    </>
  );
}
