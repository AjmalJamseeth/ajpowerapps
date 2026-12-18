// "Browse by standard" pages (/standards/<family>): the same tools as the
// categories, grouped by the family of standards they are built on. A tool is
// listed under a family when its name, description or the technical basis in
// its tool guide names a standard of that family.
import { CALCULATOR_GROUPS, type CalcCard, type CalcGroup } from "./calculatorCatalog";
import { TOOL_GUIDES } from "./toolGuides";

export interface StandardFamily {
  id: string;
  name: string;
  title: string; // search title
  intro: string;
  match: RegExp;
}

export const STANDARD_FAMILIES: StandardFamily[] = [
  { id: "iec", name: "IEC", title: "IEC Calculators & Tools – IEC 60909, 60364, 61850, 60255", intro: "Tools built on International Electrotechnical Commission standards: short circuit to IEC 60909, cable sizing to IEC 60364-5-52 and IEC 60287, relay curves to IEC 60255, instrument transformers to IEC 61869, lightning protection to IEC 62305, and substation automation to IEC 61850 and IEC 60870-5-104.", match: /\bIEC[\s/]?\d/ },
  { id: "ieee", name: "IEEE", title: "IEEE Calculators – IEEE 1584, IEEE 80, IEEE 485, C37", intro: "Tools built on IEEE standards and guides: arc flash to IEEE 1584, earthing grids to IEEE 80, battery sizing to IEEE 485, insulation testing to IEEE 43, relay curves to IEEE C37.112 and harmonics to IEEE 519.", match: /\bIEEE\b/ },
  { id: "nec", name: "NEC (NFPA 70)", title: "NEC Calculators – Wire Ampacity, Motors, Load & Tap Rules", intro: "Tools that follow the US National Electrical Code: wire ampacity, motor circuits to Article 430, residential load to Article 220, feeder tap rules to 240.21(B), HVAC circuits to Article 440 and AFCI/GFCI requirements. Confirm the edition and local amendments in force.", match: /\bNEC\b/ },
  { id: "bs-en", name: "BS & EN", title: "BS & EN Calculators – BS 7430, EN 12464, EN 1838, EN 50160", intro: "Tools that use British and European standards: earthing to BS 7430, lighting to EN 12464-1, emergency lighting to EN 1838 and voltage quality to EN 50160.", match: /\bBS\s?(EN\s?)?\d|\bEN\s?\d/ },
  { id: "nfpa", name: "NFPA", title: "NFPA Tools – NFPA 70E, NFPA 110, NFPA 77, NFPA 101", intro: "Tools that refer to National Fire Protection Association documents other than the NEC: arc-flash PPE categories to NFPA 70E, emergency power to NFPA 110, static electricity to NFPA 77 and emergency lighting duration to NFPA 101.", match: /\bNFPA\s?(70E|110|77|101|780)\b/ },
];

export function toolsOfFamily(f: StandardFamily): { group: CalcGroup; tools: CalcCard[] }[] {
  return CALCULATOR_GROUPS.map((group) => ({
    group,
    tools: group.calculators.filter((c) => {
      if (c.status !== "live") return false;
      const g = TOOL_GUIDES[c.href];
      return f.match.test(`${c.name} ${c.description} ${g ? g.basis.join(" ") : ""}`);
    }),
  })).filter((x) => x.tools.length > 0);
}
export const familyCount = (f: StandardFamily) => toolsOfFamily(f).reduce((n, x) => n + x.tools.length, 0);
