import type { CustomizedResume } from "../types";

export default function ResumeView({ resume }: { resume: CustomizedResume }) {
  const score = resume.match_score;
  const scoreColor =
    score >= 70
      ? "bg-green-100 text-green-800"
      : score >= 50
        ? "bg-yellow-100 text-yellow-800"
        : "bg-red-100 text-red-800";

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Match with this job</h2>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreColor}`}>
            {score}%
          </span>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          An AI estimate for your original resume. Use it as a rough guide only.
        </p>

        {resume.missing_keywords.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium">Keywords the job asks for that your resume lacks</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {resume.missing_keywords.map((k) => (
                <span key={k} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                  {k}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">
              These are suggestions only. They were not added to your resume. Add one only if it is true for you.
            </p>
          </div>
        )}
      </div>

      <article className="rounded-xl bg-white p-8 shadow-sm">
        <header className="text-center">
          <h1 className="text-2xl font-bold">{resume.name}</h1>
          {resume.contact && <p className="mt-1 text-sm text-gray-600">{resume.contact}</p>}
        </header>

        {resume.summary && (
          <Section title="Summary">
            <p className="text-sm leading-relaxed">{resume.summary}</p>
          </Section>
        )}

        {resume.skills.length > 0 && (
          <Section title="Skills">
            <p className="text-sm leading-relaxed">{resume.skills.join(", ")}</p>
          </Section>
        )}

        {resume.experience.length > 0 && (
          <Section title="Experience">
            <div className="space-y-4">
              {resume.experience.map((e, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold">
                    {[e.title, e.company].filter(Boolean).join(" | ")}
                    {e.dates && <span className="font-normal text-gray-600"> ({e.dates})</span>}
                  </p>
                  <Bullets items={e.bullets} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.projects.length > 0 && (
          <Section title="Projects">
            <div className="space-y-4">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <p className="text-sm font-semibold">{p.name}</p>
                  <Bullets items={p.bullets} />
                </div>
              ))}
            </div>
          </Section>
        )}

        {resume.education.length > 0 && (
          <Section title="Education">
            <ul className="space-y-1 text-sm">
              {resume.education.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </Section>
        )}
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="border-b border-gray-300 pb-1 text-sm font-bold uppercase tracking-wide">
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed">
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}