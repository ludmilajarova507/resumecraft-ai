"use client";

import type { SectionKey } from "@/lib/types/resume";
import { HighlightText } from "./HighlightText";
import {
  formatContactsLine,
  getCustomSection,
  getSectionTitle,
  getVisibleSections,
  hasSectionContent,
  type A4TemplateProps,
} from "./template-utils";

export function ClassicA4({
  data,
  style,
  highlights = [],
  showHighlights = false,
}: A4TemplateProps) {
  const sections = getVisibleSections(data).filter((k) => hasSectionContent(data, k));
  const contacts = formatContactsLine(data);

  const renderSectionBody = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return (
          <p className="opacity-90">
            <HighlightText text={data.summary} highlights={highlights} enabled={showHighlights} />
          </p>
        );
      case "experience":
        return (
          <div className="space-y-3">
            {data.experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-semibold">
                    {exp.position} — <span style={{ color: style.accentColor }}>{exp.company}</span>
                  </div>
                  <div className="text-[0.88em] opacity-70 shrink-0">
                    {exp.startDate} — {exp.isCurrent ? "по наст. время" : exp.endDate}
                    {exp.location ? ` • ${exp.location}` : ""}
                  </div>
                </div>
                {exp.bullets.length > 0 && (
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 opacity-90">
                    {exp.bullets.map((b) => (
                      <li key={b.id}>
                        <HighlightText
                          text={b.text}
                          highlights={highlights}
                          enabled={showHighlights}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        );
      case "projects":
        return (
          <div className="space-y-2.5">
            {data.projects.map((prj) => (
              <div key={prj.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">
                    {prj.name}
                    {prj.role ? ` (${prj.role})` : ""}
                  </span>
                  <span className="text-[0.88em] opacity-70">{prj.period}</span>
                </div>
                <p className="opacity-90 mt-0.5">
                  <HighlightText
                    text={prj.description}
                    highlights={highlights}
                    enabled={showHighlights}
                  />
                </p>
                {prj.techStack.length > 0 && (
                  <p className="text-[0.86em] opacity-75 mt-0.5">
                    Стек: {prj.techStack.join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        );
      case "skills":
        return (
          <p className="opacity-90 leading-relaxed">
            {data.skills.map((s, idx) => (
              <span key={s.id}>
                <HighlightText text={s.name} highlights={highlights} enabled={showHighlights} />
                {idx < data.skills.length - 1 ? " • " : ""}
              </span>
            ))}
          </p>
        );
      case "education":
        return (
          <div className="space-y-1.5">
            {data.education.map((edu) => (
              <div key={edu.id} className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-semibold">{edu.institution}</span> — {edu.degree},{" "}
                  {edu.field}
                </div>
                <span className="text-[0.88em] opacity-70 shrink-0">
                  {edu.startDate}–{edu.endDate}
                </span>
              </div>
            ))}
          </div>
        );
      case "courses":
        return (
          <ul className="list-disc pl-4 space-y-1">
            {data.courses.map((c) => (
              <li key={c.id}>
                <span className="font-medium">{c.name}</span> — {c.provider} ({c.year})
              </li>
            ))}
          </ul>
        );
      case "languages":
        return (
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {data.languages.map((l) => (
              <span key={l.id}>
                <strong>{l.name}:</strong> {l.level}
              </span>
            ))}
          </div>
        );
      case "recommendations":
        return (
          <div className="space-y-2">
            {data.recommendations.map((r) => (
              <blockquote key={r.id} className="border-l-2 pl-3 italic opacity-90" style={{ borderColor: style.accentColor }}>
                «{r.text}»
                <footer className="not-italic text-[0.88em] opacity-75 mt-0.5">
                  — {r.author}, {r.position} ({r.company})
                </footer>
              </blockquote>
            ))}
          </div>
        );
      default: {
        const custom = getCustomSection(data, key);
        if (!custom) return null;
        return (
          <div className="space-y-2">
            {custom.items.map((item) => (
              <div key={item.id}>
                <div className="flex justify-between font-semibold">
                  <span>{item.heading}</span>
                  {item.period && <span className="text-[0.88em] opacity-70">{item.period}</span>}
                </div>
                {item.subheading && <div className="text-[0.92em] opacity-80">{item.subheading}</div>}
                <p className="opacity-90 mt-0.5">{item.description}</p>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div style={{ padding: `${style.pageMarginMm}mm` }} className="h-full flex flex-col">
      {/* Классическая деловая шапка */}
      <header className="border-b-2 pb-4" style={{ borderColor: style.accentColor }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="a4-heading text-[2em] font-bold tracking-tight leading-tight">
              {data.personal.fullName || "Имя и Фамилия"}
            </h1>
            <p
              className="mt-1 text-[1.12em] font-semibold"
              style={{ color: style.accentColor }}
            >
              {data.targetRole || "Желаемая должность"}
              {data.salaryExpectation ? ` • ${data.salaryExpectation}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.86em] opacity-80">
              {contacts.map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
          </div>
          {data.personal.photoDataUrl && (
            <img
              src={data.personal.photoDataUrl}
              alt={data.personal.fullName || "Фото"}
              className="h-20 w-20 rounded-md object-cover border shrink-0"
              style={{ borderColor: style.accentColor }}
            />
          )}
        </div>
      </header>

      {/* Секции */}
      <div className="mt-4 flex flex-col" style={{ gap: `${style.sectionGapPx}px` }}>
        {sections.map((key) => (
          <section key={key}>
            <h2
              className="a4-heading text-[0.98em] font-bold uppercase tracking-wider border-b pb-1 mb-2"
              style={{ color: style.accentColor, borderColor: `${style.accentColor}40` }}
            >
              {getSectionTitle(data, key)}
            </h2>
            {renderSectionBody(key)}
          </section>
        ))}
      </div>
    </div>
  );
}
