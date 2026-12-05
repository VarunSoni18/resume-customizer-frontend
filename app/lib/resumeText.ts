import type { CustomizedResume } from "../types";

export function toPlainText(r: CustomizedResume): string {
  const lines: string[] = [];

  if (r.name) lines.push(r.name.toUpperCase());
  if (r.contact) lines.push(r.contact);
  lines.push("");

  if (r.summary) lines.push("SUMMARY", r.summary, "");
  if (r.skills.length) lines.push("SKILLS", r.skills.join(", "), "");

  if (r.experience.length) {
    lines.push("EXPERIENCE");
    for (const e of r.experience) {
      lines.push([e.title, e.company, e.dates].filter(Boolean).join(" | "));
      for (const b of e.bullets) lines.push(`- ${b}`);
      lines.push("");
    }
  }

  if (r.projects.length) {
    lines.push("PROJECTS");
    for (const p of r.projects) {
      lines.push(p.name);
      for (const b of p.bullets) lines.push(`- ${b}`);
      lines.push("");
    }
  }

  if (r.education.length) {
    lines.push("EDUCATION", ...r.education, "");
  }

  return lines.join("\n").trim() + "\n";
}
