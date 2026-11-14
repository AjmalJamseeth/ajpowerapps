// Earthing (grounding) grid design — IEEE Std 80 (grid resistance, touch/step
// voltage, ground potential rise) and BS 7430:2011 (electrode sizing).
// Ported from the AJ Apps Suite's Earthing Grid Design module.

export type BodyWeight = 50 | 70;
export type ConductorMaterial = "Cu" | "CuEC" | "GS" | "SS";
export type ElectrodeType = "rod" | "plate" | "strip" | "ring";
export type SurfaceMaterial = "none" | "crushed_wet" | "crushed_dry" | "asphalt" | "concrete" | "gravel";

export const SURFACE_RHO: Record<SurfaceMaterial, number | null> = {
  none: null,
  crushed_wet: 3000,
  crushed_dry: 10000,
  asphalt: 1e6,
  concrete: 10000,
  gravel: 5000,
};

/**
 * Fault-current density k (A/mm² for 1 s) for a bare earthing conductor heated
 * adiabatically from Ti to Tm. Copper and steel use BS 7430:2011+A1 9.7 and
 * Table 7 (k = K·√ln((Tm+β)/(Ti+β)), reproducing Table 4); stainless steel uses
 * the IEEE 80 Eq. 37 constants for AISI 304 (Table 1).
 */
export const MAX_TEMP_OPTIONS = [
  { value: 150, label: "150 °C — soft-soldered joints" },
  { value: 200, label: "200 °C — bolted, risk of fire or damage nearby" },
  { value: 250, label: "250 °C — bolted / compression joints (typical)" },
  { value: 300, label: "300 °C — brazed joints" },
  { value: 450, label: "450 °C — welded / brazed joints" },
  { value: 500, label: "500 °C — welded joints, restricted access" },
] as const;
export function kAdiabatic(mat: ConductorMaterial, tmC: number, tiC = 30): number {
  if (mat === "SS") {
    const [ar, K0, rho, tcap] = [0.0013, 749, 72, 4.03];
    return 1000 * Math.sqrt(((tcap * 1e-4) / (ar * rho)) * Math.log((K0 + tmC) / (K0 + tiC)));
  }
  const [K, beta] = mat === "GS" ? [78, 202] : [226, 234.5];
  const tm = mat === "GS" ? Math.min(tmC, 419) : tmC; // zinc coating melts at 419 °C
  return K * Math.sqrt(Math.log((tm + beta) / (tiC + beta)));
}

/**
 * IEEE Std 80-2013 Eq. 37 fault-current density (A/mm² for 1 s), from Table 1 material constants and the
 * standard's 40 °C ambient: copper = commercial hard-drawn (97 % conductivity), steel = zinc-coated steel,
 * stainless = AISI 304.
 */
export function kIeee80(mat: ConductorMaterial, tmC: number, taC = 40): number {
  const [ar, K0, rho, tcap, tmax] = mat === "SS" ? [0.0013, 749, 72, 4.03, 1400] : mat === "GS" ? [0.0032, 293, 20.1, 3.93, 419] : [0.00381, 242, 1.78, 3.42, 1084];
  const tm = Math.min(tmC, tmax);
  return 1000 * Math.sqrt(((tcap * 1e-4) / (ar * rho)) * Math.log((K0 + tm) / (K0 + taC)));
}

// ---- IEEE 80 formulas ----
export function calcCs(rho: number, rhos: number | null, hs: number): number {
  if (!rhos || rho === rhos) return 1.0;
  return 1.0 - (0.09 * (1 - rho / rhos)) / (2 * hs + 0.09);
}
export function calcEtouch(rhos: number, Cs: number, tf: number, bw: BodyWeight): number {
  const Ib = bw === 70 ? 0.157 / Math.sqrt(tf) : 0.116 / Math.sqrt(tf); // IEEE 80: 70 kg -> 0.157, 50 kg -> 0.116
  return (1000 + 1.5 * rhos * Cs) * Ib;
}
export function calcEstep(rhos: number, Cs: number, tf: number, bw: BodyWeight): number {
  const Ib = bw === 70 ? 0.157 / Math.sqrt(tf) : 0.116 / Math.sqrt(tf); // IEEE 80: 70 kg -> 0.157, 50 kg -> 0.116
  return (1000 + 6 * rhos * Cs) * Ib;
}
/** Sverak grid resistance, IEEE 80 Eq. 57. */
export function calcRg(rho: number, Lt: number, A: number, h: number): number | null {
  if (Lt <= 0 || A <= 0) return null;
  return rho * (1 / Lt + (1 / Math.sqrt(20 * A)) * (1 + 1 / (1 + h * Math.sqrt(20 / A))));
}
/** Mesh spacing factor Km, IEEE 80-2013 Eq. 85, with the Eq. 86/87 Kii correction. */
export function calcKm(D: number, h: number, d: number, n: number, hasRods: boolean): number {
  if (D <= 0 || d <= 0 || h <= 0) return 1;
  const Kii = hasRods ? 1.0 : Math.pow(2 * n, -2 / n);
  const Kh = Math.sqrt(1 + h);
  const t1 = Math.log(
    (D * D) / (16 * h * d) + Math.pow(D + 2 * h, 2) / (8 * D * d) - h / (4 * d)
  );
  const t2 = Math.log(8 / (Math.PI * (2 * n - 1)));
  return (1 / (2 * Math.PI)) * (t1 + (Kii / Kh) * t2);
}
export function calcKi(n: number): number {
  return 0.644 + 0.148 * n;
}
/** Effective buried length for mesh voltage, IEEE 80 Eq. 91 (rods at the perimeter/corners). */
export function calcLm(Lc: number, nr: number, lr: number, Lx = 0, Ly = 0): number {
  if (nr <= 0 || lr <= 0) return Lc;
  const diag = Math.sqrt(Lx * Lx + Ly * Ly);
  const k = diag > 0 ? 1.55 + 1.22 * (lr / diag) : 1.55;
  return Lc + k * nr * lr;
}

/** Effective number of parallel conductors n = na·nb for a rectangular grid, IEEE 80 Eq. 84–86. */
export function calcNGeom(Lc: number, Lx: number, Ly: number): number {
  const Lp = 2 * (Lx + Ly);
  const A = Lx * Ly;
  if (Lp <= 0 || A <= 0) return 1;
  const na = (2 * Lc) / Lp;
  const nb = Math.sqrt(Lp / (4 * Math.sqrt(A)));
  return na * nb;
}
export function calcEm(rho: number, IG: number, Km: number, Ki: number, Lm: number): number {
  return (rho * IG * Km * Ki) / Lm;
}
/** Step spacing factor Ks, IEEE 80 Eq. 92. */
export function calcKs(D: number, h: number, n: number): number {
  if (D <= 0 || h <= 0) return 1;
  return (1 / Math.PI) * (1 / (2 * h) + 1 / (D + h) + (1 / D) * (1 - Math.pow(0.5, n - 2)));
}
export function calcLs(Lc: number, nr: number, lr: number): number {
  return 0.75 * Lc + 0.85 * nr * lr;
}
export function calcEs(rho: number, IG: number, Ks: number, Ki: number, Ls: number): number {
  return (rho * IG * Ks * Ki) / Ls;
}
/** Adiabatic conductor sizing, S = I·√t / k (BS 7430 9.7). */
export function calcSmin(I: number, tf: number, mat: ConductorMaterial, tmC = 250): number {
  return (I * Math.sqrt(tf)) / kAdiabatic(mat, tmC);
}
/** Two-layer soil reflection coefficient K. */
export function calcK(rho1: number, rho2: number): number {
  return (rho2 - rho1) / (rho2 + rho1);
}
export function calcRhoApp(rho1: number, rho2: number, h1: number, a: number): number {
  const K = calcK(rho1, rho2);
  let s = 0;
  for (let n = 1; n <= 5; n++) s += Math.pow(K, n) / Math.sqrt(1 + Math.pow((2 * n * h1) / a, 2));
  return rho1 * (1 + 4 * s);
}
export function wennerRho(a: number, R: number): number {
  return 2 * Math.PI * a * R;
}

// ---- BS 7430 electrode formulas ----
export function calcRodR(rho: number, L: number, a: number): number | null {
  if (L <= 0 || a <= 0) return null;
  return (rho / (2 * Math.PI * L)) * (Math.log((4 * L) / a) - 1);
}
/** BS 7430 plate electrode: R = (ρ/4)·√(π/A). */
export function calcPlateR(rho: number, a: number, b: number): number {
  return (rho / 4) * Math.sqrt(Math.PI / (a * b));
}
/**
 * BS 7430:2011+A1:2015 9.5.5 straight strip electrode:
 * R = ρ/(2πL) · ln(L² / (κ·h·w)), κ = 1.36 for strip (w = strip width,
 * h = burial depth).
 */
export function calcStripR(rho: number, L: number, w: number, h: number): number | null {
  if (L <= 0 || w <= 0 || h <= 0) return null;
  return (rho / (2 * Math.PI * L)) * Math.log((L * L) / (1.36 * h * w));
}
/**
 * Ring of wire (Dwight, as given in IEEE Std 142 Table 4-5):
 * R = ρ/(2π²D) · [ln(8D/d) + ln(4D/s)], d = conductor diameter (2a),
 * s = twice the burial depth (2h). BS 7430:2011 has no ring formula.
 */
export function calcRingR(rho: number, D: number, a: number, h: number): number | null {
  if (D <= 0 || a <= 0 || h <= 0) return null;
  const d = 2 * a, s = 2 * h;
  return (rho / (2 * Math.PI * Math.PI * D)) * (Math.log((8 * D) / d) + Math.log((4 * D) / s));
}
export function calcParallelR(RE: number, n: number, s: number, L: number, rho: number): number {
  if (n <= 1) return RE;
  const Rm = (rho / (2 * Math.PI * L)) * (Math.log((2 * L) / s) - 1 + s / (2 * L));
  return (RE + (n - 1) * Rm) / n;
}

// ---------------------------------------------------------------------------
// Orchestration
// ---------------------------------------------------------------------------

export interface EarthingInput {
  rho: number; // Ω·m
  hs: number; // surface layer depth, m
  surface: SurfaceMaterial;
  tf: number; // fault clearing time, s
  bw: BodyWeight;

  Lx: number;
  Ly: number;
  nx: number;
  ny: number;
  h: number; // burial depth, m
  lr: number; // rod length, m
  nr: number; // number of rods
  diam: number; // conductor diameter, m

  If: number; // symmetrical fault current, A
  Sf: number; // current division factor
  Df: number; // decrement factor

  condMat: ConductorMaterial;
  maxTempC?: number; // maximum conductor temperature for sizing (default 250 °C, bolted joints)

  premiumEnabled: boolean;
}

export interface EarthingResult {
  Cs: number;
  rhos: number;
  IG: number;
  Etouch: number;
  Estep: number;
  Smin: number; // governing (larger) of the BS 7430 and IEEE 80 sizes
  kCond: number; // BS 7430 fault-current density, A/mm² (1 s), from 30 °C
  SminBs7430: number;
  SminIeee80: number;
  kIeee80: number; // IEEE 80 Eq. 37 density, A/mm² (1 s), from 40 °C ambient
  Lc: number;
  A: number;
  Lt: number;
  Rg: number | null;
  GPR: number | null;

  // advanced
  mesh: {
    Km: number;
    Ki: number;
    Lm: number;
    Em: number;
    Ks: number;
    Ls: number;
    Es: number;
    D_avg: number;
    n_geom: number;
    touchPass: boolean;
    stepPass: boolean;
  } | null;
}

export function calcEarthing(input: EarthingInput): EarthingResult {
  const rhosRaw = SURFACE_RHO[input.surface];
  const rhos = rhosRaw ?? input.rho;
  const Cs = calcCs(input.rho, rhos, input.hs);
  const Lc = input.nx * input.Ly + input.ny * input.Lx;
  const A = input.Lx * input.Ly;
  const Lt = Lc + input.lr * input.nr;
  const IG = input.If * input.Sf * input.Df;
  const Rg = calcRg(input.rho, Lt, A, input.h);
  const GPR = Rg !== null ? IG * Rg : null;
  const Etouch = calcEtouch(rhos, Cs, input.tf, input.bw);
  const Estep = calcEstep(rhos, Cs, input.tf, input.bw);
  // The grid conductor must carry the full fault current that can flow in it,
  // not just the share that returns through the soil (IG = If·Sf·Df), so the
  // split factor Sf is not applied here.
  const tmC = input.maxTempC ?? 250;
  const kCond = kAdiabatic(input.condMat, tmC);
  const SminBs7430 = calcSmin(input.If * input.Df, input.tf, input.condMat, tmC);
  const kI80 = kIeee80(input.condMat, tmC);
  const SminIeee80 = (input.If * input.Df * Math.sqrt(input.tf)) / kI80;
  const Smin = Math.max(SminBs7430, SminIeee80);

  let mesh: EarthingResult["mesh"] = null;
  if (input.premiumEnabled && Rg !== null && input.nx > 1 && input.ny > 1) {
    const n_geom = calcNGeom(Lc, input.Lx, input.Ly);
    const Dx = input.Lx / (input.nx - 1);
    const Dy = input.Ly / (input.ny - 1);
    const D_avg = (Dx + Dy) / 2;
    const hasRods = input.nr > 0;
    const Km = calcKm(D_avg, input.h, input.diam, n_geom, hasRods);
    const Ki = calcKi(n_geom);
    const Lm = calcLm(Lc, input.nr, input.lr, input.Lx, input.Ly);
    const Em = calcEm(input.rho, IG, Km, Ki, Lm);
    const Ks = calcKs(D_avg, input.h, n_geom);
    const Ls = calcLs(Lc, input.nr, input.lr);
    const Es = calcEs(input.rho, IG, Ks, Ki, Ls);
    mesh = { Km, Ki, Lm, Em, Ks, Ls, Es, D_avg, n_geom, touchPass: Em <= Etouch, stepPass: Es <= Estep };
  }

  return { Cs, rhos, IG, Etouch, Estep, Smin, kCond, SminBs7430, SminIeee80, kIeee80: kI80, Lc, A, Lt, Rg, GPR, mesh };
}

export const DEFAULT_EARTHING_INPUT: EarthingInput = {
  rho: 100,
  hs: 0.1,
  surface: "none",
  tf: 0.5,
  bw: 70,
  Lx: 30,
  Ly: 20,
  nx: 4,
  ny: 3,
  h: 0.6,
  lr: 3,
  nr: 4,
  diam: 0.01,
  If: 10000,
  Sf: 1,
  Df: 1,
  condMat: "Cu",
  maxTempC: 250,
  premiumEnabled: false,
};
