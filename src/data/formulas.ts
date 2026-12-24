import type { Subject } from "./topics";

export interface FormulaCard {
  id: string;
  subject: Subject;
  chapter: string;
  title: string;
  formula: string;
  note: string;
  known: boolean;
  weak: boolean;
  confidence: number;
  reviews: number;
  dueDate: string | null;
}

const raw: Array<[Subject, string, string, string, string]> = [
  ["Physics", "Kinematics", "Equations of motion", "v = u + at; s = ut + ½at²; v² = u² + 2as", "Constant acceleration only."],
  ["Physics", "Kinematics", "Projectile range", "R = u² sin(2θ) / g", "Same launch and landing height."],
  ["Physics", "Laws of Motion", "Newton's second law", "ΣF = ma", "Use vector components and sign convention."],
  ["Physics", "Work Energy", "Work-energy theorem", "W_net = ΔK", "Include work by every force."],
  ["Physics", "Rotational Motion", "Torque", "τ = r × F = Iα", "Torque depends on the chosen axis."],
  ["Physics", "Gravitation", "Orbital speed", "v = √(GM/r)", "Circular orbit around a central mass."],
  ["Physics", "Thermodynamics", "First law", "ΔU = Q − W", "W is work done by the system."],
  ["Physics", "Oscillations", "SHM period", "T = 2π√(m/k)", "Ideal spring-mass system."],
  ["Physics", "Electrostatics", "Electric field", "E = kq/r²", "Point charge in vacuum."],
  ["Physics", "Current Electricity", "Ohm's law", "V = IR", "Check temperature and material limits."],
  ["Physics", "Magnetism", "Lorentz force", "F = q(v × B)", "No magnetic work is done."],
  ["Physics", "Optics", "Lens formula", "1/v − 1/u = 1/f", "Follow the sign convention consistently."],
  ["Chemistry", "Mole Concept", "Moles", "n = mass / molar mass", "Match units before calculating."],
  ["Chemistry", "Atomic Structure", "Bohr energy", "E_n = −13.6 Z²/n² eV", "Hydrogen-like species only."],
  ["Chemistry", "Thermodynamics", "Gibbs energy", "ΔG = ΔH − TΔS", "Negative ΔG means spontaneous at constant T,P."],
  ["Chemistry", "Solutions", "Raoult's law", "P = x_solvent P°", "Ideal solution approximation."],
  ["Chemistry", "Equilibrium", "pH", "pH = −log₁₀[H⁺]", "Use activity for precise work."],
  ["Chemistry", "Electrochemistry", "Nernst equation", "E = E° − (RT/nF) ln Q", "Check reaction direction and n."],
  ["Chemistry", "Kinetics", "First-order half-life", "t₁/₂ = ln 2 / k", "Independent of initial concentration."],
  ["Chemistry", "Chemical Bonding", "Bond order", "BO = (N_b − N_a)/2", "Use molecular orbital occupancy."],
  ["Chemistry", "Coordination", "EAN", "EAN = Z − oxidation state + 2×coordination number", "Count donor electrons carefully."],
  ["Chemistry", "Organic", "Degree of unsaturation", "DU = C + 1 − (H + X − N)/2", "Halogens count as hydrogen."],
  ["Chemistry", "Organic", "SN1 rate", "Rate = k[substrate]", "Carbocation stability matters."],
  ["Chemistry", "Organic", "SN2 rate", "Rate = k[substrate][nucleophile]", "Backside attack gives inversion."],
  ["Maths", "Algebra", "Quadratic roots", "x = [−b ± √(b²−4ac)]/(2a)", "Discriminant decides root nature."],
  ["Maths", "Sequences", "AP sum", "S_n = n/2[2a + (n−1)d]", "Check number of terms."],
  ["Maths", "Sequences", "GP sum", "S_n = a(rⁿ−1)/(r−1)", "For r ≠ 1."],
  ["Maths", "Binomial", "General term", "T_(r+1) = ⁿC_r aⁿ⁻ʳ bʳ", "Watch the r offset."],
  ["Maths", "Calculus", "Derivative of ln x", "d/dx(ln x) = 1/x", "For x > 0."],
  ["Maths", "Calculus", "Integration by parts", "∫u dv = uv − ∫v du", "Choose u using LIATE as a guide."],
  ["Maths", "Coordinate Geometry", "Distance from point to line", "d = |ax₁+by₁+c|/√(a²+b²)", "Line must be in ax+by+c=0 form."],
  ["Maths", "Vectors", "Dot product", "a·b = |a||b|cosθ", "Zero dot product means perpendicular."],
  ["Maths", "Probability", "Bayes theorem", "P(A|B) = P(B|A)P(A)/P(B)", "Draw the sample-space tree."],
  ["Maths", "Matrices", "Inverse", "A⁻¹ = adj(A)/|A|", "Only when determinant is non-zero."],
  ["Maths", "Trigonometry", "Sine rule", "a/sin A = b/sin B = c/sin C = 2R", "Useful with circumradius."],
  ["Maths", "Statistics", "Variance", "σ² = Σ(x−x̄)²/n", "Population variance form."],
  ["Physics", "Waves", "Wave speed", "v = fλ", "Frequency times wavelength."],
  ["Physics", "Optics", "Snell's law", "n₁ sinθ₁ = n₂ sinθ₂", "Angles from the normal."],
  ["Physics", "Modern Physics", "Photoelectric effect", "K_max = hf − φ", "Threshold frequency matters."],
  ["Physics", "Capacitors", "Capacitance", "C = Q/V; U = ½CV²", "Parallel-plate: C = ε₀A/d."],
  ["Physics", "EMI", "Faraday's law", "ε = −dΦ/dt", "Lenz sign opposes change."],
  ["Physics", "Fluids", "Bernoulli", "P + ½ρv² + ρgh = constant", "Steady, incompressible, non-viscous."],
  ["Physics", "KTG", "RMS speed", "v_rms = √(3RT/M)", "M in kg/mol."],
  ["Physics", "Semiconductors", "Diode bias", "Forward: p-side higher potential", "Depletion width shrinks."],
  ["Chemistry", "Equilibrium", "pH", "pH = −log[H⁺]", "At 25°C pH + pOH = 14."],
  ["Chemistry", "Electrochemistry", "Nernst equation", "E = E° − (RT/nF) ln Q", "Use activities/concentrations."],
  ["Chemistry", "Kinetics", "Arrhenius", "k = A e^(−Ea/RT)", "Higher T, faster reaction."],
  ["Chemistry", "Solutions", "Osmotic pressure", "π = CRT", "C in mol/L, R = 0.0821."],
  ["Chemistry", "Coordination", "EAN / oxidation state", "Charge balance first", "Ligand charges decide metal state."],
  ["Chemistry", "Organic", "Degree of unsaturation", "DBE = C − H/2 + N/2 + 1", "Halogen counts as H."],
  ["Chemistry", "Thermodynamics", "Entropy change", "ΔS = q_rev/T", "Reversible path only."],
  ["Chemistry", "Atomic Structure", "de Broglie", "λ = h/(mv)", "Matter waves."],
  ["Maths", "Calculus", "Derivative of ln x", "d/dx ln x = 1/x", "x > 0."],
  ["Maths", "Integration", "∫ sec²x dx", "tan x + C", "Standard integral."],
  ["Maths", "Vectors", "Dot product", "a·b = |a||b|cosθ", "Zero means perpendicular."],
  ["Maths", "Probability", "Bayes theorem", "P(A|B) = P(B|A)P(A)/P(B)", "Update with evidence."],
  ["Maths", "Matrices", "Inverse", "A⁻¹ = adj(A)/|A|", "Only if determinant ≠ 0."],
  ["Maths", "Sequences", "AP sum", "S_n = n/2 [2a + (n−1)d]", "Arithmetic progression."],
  ["Maths", "Trigonometry", "sin 2θ", "2 sinθ cosθ", "Double-angle identity."],
  ["Maths", "Coordinate Geometry", "Distance point-line", "|ax₁+by₁+c|/√(a²+b²)", "Perpendicular distance."],
];

export const starterFormulas: FormulaCard[] = raw.map(
  ([subject, chapter, title, formula, note], index) => ({
    id: `formula-${index + 1}`,
    subject,
    chapter,
    title,
    formula,
    note,
    known: false,
    weak: false,
    confidence: 1,
    reviews: 0,
    dueDate: null,
  }),
);
