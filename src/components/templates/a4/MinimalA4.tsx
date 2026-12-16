"use client";

import type { SectionKey } from "@/lib/types/resume";
import { HighlightText } from "./HighlightText";
import { InlineEditableText } from "./InlineEditableText";
import {
  formatContactsLine,
  getCustomSection,
  getSectionTitle,
  getVisibleSections,
  hasSectionContent,
  makePatchHelpers,
  type A4TemplateProps,
} from "./template-utils";

export function MinimalA4({
  data,
  style,
  highlights = [],
  showHighlights = false,
  activeRequirement = null,
  onPatchData,
}: A4TemplateProps) {
  const sections = getVisibleSections(data).filter((k) => hasSectionContent(data, k));
  const contacts = formatContactsLine(data);
  const patch = makePatchHelpers(onPatchData);

  const renderRightColumn = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return (
          <p className="opacity-85">
            <InlineEditableText
              value={data.summary}
              onCommit={patch.summary}
              multiline
              highlights={highlights}
              showHighlights={showHighlights}
              activeRequirement={activeRequirement}
            />
          </p>
        );
      case "experience":
        return (
          <div className="space-y-3.5">
            {data.experience.map((exp) => (
              <div key={exp.id} data-a4-block="true">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold">
                    <InlineEditableText
                      value={exp.position}
                      onCommit={patch.experienceField(exp.id, "position")}
                      placeholder="Должность"
                    />
                  </span>
                  <span className="text-[0.84em] opacity-60 shrink-0">
                    {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                  </span>
                </div>
                <div className="text-[0.92em] font-medium" style={{ color: style.accentColor }}>
                  <InlineEditableText
                    value={exp.company}
                    onCommit={patch.experienceField(exp.id, "company")}
                    placeholder="Компания"
                  />
                  {exp.location ? `, ${exp.location}` : ""}
                </div>
                <ul className="mt-1 space-y-1 opacity-85">
                  {exp.bullets.map((b) => (
                    <li key={b.id} className="flex gap-2">
                      <span className="opacity-40">—</span>
                      <span className="flex-1">
                        <InlineEditableText
                          value={b.text}
                          onCommit={patch.bulletText(exp.id, b.id)}
                          multiline
                          highlights={highlights}
                          showHighlights={showHighlights}
                          activeRequirement={activeRequirement}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
      case "projects":
        return (
          <div className="space-y-2.5">
            {data.projects.map((prj) => (
              <div key={prj.id} data-a4-block="true">
                <div className="flex justify-between font-semibold">
                  <InlineEditableText
                    value={prj.name}
                    onCommit={patch.projectField(prj.id, "name")}
                    placeholder="Проект"
                  />
                  <span className="text-[0.85em] opacity-60">{prj.period}</span>
                </div>
                <p className="opacity-85 mt-0.5">
                  <InlineEditableText
                    value={prj.description}
                    onCommit={patch.projectField(prj.id, "description")}
                    multiline
                    highlights={highlights}
                    showHighlights={showHighlights}
                    activeRequirement={activeRequirement}
                  />
                </p>
              </div>
            ))}
          </div>
        );
      case "skills":
        return (
          <div className="flex flex-wrap gap-1.5">
            {data.skills.map((s) => (
              <span
                key={s.id}
                className="rounded px-2 py-0.5 text-[0.86em] border"
                style={{ borderColor: `${style.textColor}22` }}
              >
                <HighlightText
                  text={s.name}
                  highlights={highlights}
                  enabled={showHighlights}
                  activeRequirement={activeRequirement}
                />
              </span>
            ))}
          </div>
        );
      case "education":
        return (
          <div className="space-y-2">
            {data.education.map((edu) => (
              <div key={edu.id}>
                <div className="font-semibold">{edu.institution}</div>
                <div className="opacity-80">
                  {edu.degree} • {edu.field} ({edu.startDate}–{edu.endDate})
                </div>
              </div>
            ))}
          </div>
        );
      case "courses":
        return (
          <div className="space-y-1">
            {data.courses.map((c) => (
              <div key={c.id}>
                <span className="font-medium">{c.name}</span> — {c.provider}, {c.year}
              </div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div className="flex flex-wrap gap-4">
            {data.languages.map((l) => (
              <span key={l.id}>
                {l.name} <span className="opacity-65">({l.level})</span>
              </span>
            ))}
          </div>
        );
      case "recommendations":
        return (
          <div className="space-y-2">
            {data.recommendations.map((r) => (
              <div key={r.id}>
                <p className="italic opacity-85">«{r.text}»</p>
                <p className="text-[0.86em] opacity-65 mt-0.5">
                  {r.author} • {r.position}, {r.company}
                </p>
              </div>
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
                <div className="font-semibold">{item.heading}</div>
                <p className="opacity-85">{item.description}</p>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div style={{ padding: `${style.pageMarginMm}mm` }} className="h-full">
      <header className="pb-5 border-b" style={{ borderColor: `${style.textColor}18` }} data-a4-block="true">
        <div className="flex items-center justify-between gap-6">
          <div>
            <h1 className="a4-heading text-[2.1em] font-semibold tracking-tight leading-none">
              <InlineEditableText
                value={data.personal.fullName}
                onCommit={patch.fullName}
                placeholder="Имя и Фамилия"
              />
            </h1>
            <p className="mt-2 text-[1.05em] opacity-75">
              <InlineEditableText
                value={data.targetRole}
                onCommit={patch.targetRole}
                placeholder="Желаемая должность"
              />
            </p>
          </div>
          {data.personal.photoDataUrl && (
            <img
              src={data.personal.photoDataUrl}
              alt={data.personal.fullName || "Фото"}
              className="h-16 w-16 rounded-full object-cover grayscale-[15%]"
            />
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.82em] opacity-65">
          {contacts.map((c, idx) => (
            <span key={idx}>{c}</span>
          ))}
        </div>
      </header>

      <div className="mt-5 flex flex-col" style={{ gap: `${style.sectionGapPx + 2}px` }}>
        {sections.map((key) => (
          <section key={key} data-a4-block="true" className="grid grid-cols-[150px_1fr] gap-5 items-start">
            <h2
              data-a4-heading="true"
              className="a4-heading text-[0.82em] font-semibold uppercase tracking-widest pt-0.5"
              style={{ color: style.accentColor }}
            >
              {getSectionTitle(data, key)}
            </h2>
            <div>{renderRightColumn(key)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
