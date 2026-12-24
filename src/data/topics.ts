export type Subject = "Physics" | "Chemistry" | "Maths";
export type TopicStatus = "not-started" | "in-progress" | "revised" | "weak";

export interface TopicChecklist {
  theory: boolean;
  formulas: boolean;
  pyqs: boolean;
  test: boolean;
}

export interface StudyTopic {
  id: string;
  subject: Subject;
  title: string;
  unit: number;
  group: string;
  priority: "High" | "Medium" | "Lower";
  status: TopicStatus;
  confidence: number;
  revisions: number;
  pyqCount: number;
  notes: string;
  lastRevised: string | null;
  dueDate: string | null;
  checklist: TopicChecklist;
}

const syllabus: Record<Subject, Array<[string, string, StudyTopic["priority"]]>> = {
  Physics: [
    ["Units and Measurements", "Class 11", "Medium"],
    ["Kinematics", "Class 11", "High"],
    ["Laws of Motion", "Class 11", "High"],
    ["Work, Energy and Power", "Class 11", "High"],
    ["Rotational Motion", "Class 11", "High"],
    ["Gravitation", "Class 11", "Medium"],
    ["Properties of Solids and Liquids", "Class 11", "Medium"],
    ["Thermodynamics", "Class 11", "High"],
    ["Kinetic Theory of Gases", "Class 11", "Medium"],
    ["Oscillations and Waves", "Class 11", "High"],
    ["Electrostatics", "Class 12", "High"],
    ["Current Electricity", "Class 12", "High"],
    ["Magnetic Effects of Current and Magnetism", "Class 12", "High"],
    ["Electromagnetic Induction and Alternating Currents", "Class 12", "High"],
    ["Electromagnetic Waves", "Class 12", "Medium"],
    ["Optics", "Class 12", "High"],
    ["Dual Nature of Matter and Radiation", "Class 12", "Medium"],
    ["Atoms and Nuclei", "Class 12", "Medium"],
    ["Electronic Devices", "Class 12", "Medium"],
    ["Experimental Skills", "Practical", "Medium"],
  ],
  Chemistry: [
    ["Some Basic Concepts in Chemistry", "Physical", "Medium"],
    ["Atomic Structure", "Physical", "High"],
    ["Chemical Bonding and Molecular Structure", "Physical", "High"],
    ["Chemical Thermodynamics", "Physical", "High"],
    ["Solutions", "Physical", "High"],
    ["Equilibrium", "Physical", "High"],
    ["Redox Reactions and Electrochemistry", "Physical", "High"],
    ["Chemical Kinetics", "Physical", "High"],
    ["Classification of Elements and Periodicity", "Inorganic", "Medium"],
    ["p-Block Elements", "Inorganic", "High"],
    ["d- and f-Block Elements", "Inorganic", "High"],
    ["Coordination Compounds", "Inorganic", "High"],
    ["Purification and Characterisation of Organic Compounds", "Organic", "Medium"],
    ["Some Basic Principles of Organic Chemistry", "Organic", "High"],
    ["Hydrocarbons", "Organic", "Medium"],
    ["Organic Compounds Containing Halogens", "Organic", "High"],
    ["Organic Compounds Containing Oxygen", "Organic", "High"],
    ["Organic Compounds Containing Nitrogen", "Organic", "High"],
    ["Biomolecules", "Organic", "Medium"],
    ["Principles Related to Practical Chemistry", "Practical", "Medium"],
  ],
  Maths: [
    ["Sets, Relations and Functions", "Algebra", "High"],
    ["Complex Numbers and Quadratic Equations", "Algebra", "High"],
    ["Matrices and Determinants", "Algebra", "High"],
    ["Permutations and Combinations", "Algebra", "High"],
    ["Binomial Theorem and Its Simple Applications", "Algebra", "Medium"],
    ["Sequence and Series", "Algebra", "High"],
    ["Limit, Continuity and Differentiability", "Calculus", "High"],
    ["Integral Calculus", "Calculus", "High"],
    ["Differential Equations", "Calculus", "High"],
    ["Co-ordinate Geometry", "Geometry", "High"],
    ["Three-Dimensional Geometry", "Geometry", "High"],
    ["Vector Algebra", "Geometry", "High"],
    ["Statistics and Probability", "Statistics", "High"],
    ["Trigonometry", "Trigonometry", "Medium"],
  ],
};

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const starterTopics: StudyTopic[] = (Object.keys(syllabus) as Subject[]).flatMap(
  (subject) =>
    syllabus[subject].map(([title, group, priority], index) => ({
      id: `${subject.toLowerCase()}-${index + 1}-${slug(title)}`,
      subject,
      title,
      unit: index + 1,
      group,
      priority,
      status: "not-started" as const,
      confidence: 1,
      revisions: 0,
      pyqCount: 0,
      notes: "",
      lastRevised: null,
      dueDate: null,
      checklist: { theory: false, formulas: false, pyqs: false, test: false },
    })),
);
