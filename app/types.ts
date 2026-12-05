export type Experience = {
  title: string;
  company: string;
  dates: string;
  bullets: string[];
};

export type Project = {
  name: string;
  bullets: string[];
};

export type CustomizedResume = {
  name: string;
  contact: string;
  summary: string;
  skills: string[];
  experience: Experience[];
  projects: Project[];
  education: string[];
  missing_keywords: string[];
  match_score: number;
};
