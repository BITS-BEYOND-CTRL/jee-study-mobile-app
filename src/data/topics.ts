export type Subject = "Physics" | "Chemistry" | "Maths";
export type TopicStatus = "not-started" | "in-progress" | "revised" | "weak";

export interface StudyTopic {
  id: string;
  subject: Subject;
  title: string;
  unit: number;
  priority: "High" | "Medium" | "Lower";
  status: TopicStatus;
  confidence: number;
}

export const starterTopics: StudyTopic[] = [
  { id: "physics-kinematics", subject: "Physics", title: "Kinematics", unit: 2, priority: "High", status: "in-progress", confidence: 3 },
  { id: "physics-rotational-motion", subject: "Physics", title: "Rotational Motion", unit: 5, priority: "High", status: "weak", confidence: 2 },
  { id: "physics-electrostatics", subject: "Physics", title: "Electrostatics", unit: 11, priority: "High", status: "not-started", confidence: 1 },
  { id: "chemistry-chemical-bonding", subject: "Chemistry", title: "Chemical Bonding", unit: 3, priority: "High", status: "revised", confidence: 4 },
  { id: "chemistry-equilibrium", subject: "Chemistry", title: "Equilibrium", unit: 6, priority: "High", status: "in-progress", confidence: 3 },
  { id: "chemistry-organic-principles", subject: "Chemistry", title: "Basic Principles of Organic Chemistry", unit: 14, priority: "High", status: "weak", confidence: 2 },
  { id: "maths-calculus", subject: "Maths", title: "Limit, Continuity and Differentiability", unit: 7, priority: "High", status: "in-progress", confidence: 3 },
  { id: "maths-coordinate-geometry", subject: "Maths", title: "Co-ordinate Geometry", unit: 10, priority: "High", status: "not-started", confidence: 1 },
  { id: "maths-probability", subject: "Maths", title: "Statistics and Probability", unit: 13, priority: "Medium", status: "revised", confidence: 4 },
];
