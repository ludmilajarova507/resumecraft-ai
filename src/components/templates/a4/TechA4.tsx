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

export function TechA4({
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

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return (
          <p className="opacity-90 leading-relaxed" data-a4-block="true">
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
      case "skills":
        return (
          <div className="flex flex-wrap gap-1.5" data-a4-block="true">
            {data.skills.map((s) => (
              <span
                key={s.id}
                className="a4-mono rounded px-2 py-0.5 text-[0.84em] font-medium border"
                style={{
                  backgroundColor: style.secondaryColor,
                  borderColor: `${style.accentColor}40`,
                  color: style.accentColor,
                }}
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
      case "experience":
        return (
          <div className="space-y-3">
            {data.experience.map((exp) => (
              <div
                key={exp.id}
                data-a4-block="true"
                className="rounded-md border p-2.5"
                style={{ borderColor: `${style.textColor}18` }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="font-bold">
                      <InlineEditableText
                        value={exp.position}
                        onCommit={patch.experienceField(exp.id, "position")}
                        placeholder="Должность"
                      />
                    </span>
                    <span className="mx-1.5 opacity-40">@</span>
                    <span className="font-semibold" style={{ color: style.accentColor }}>
                      <InlineEditableText
                        value={exp.company}
                        onCommit={patch.experienceField(exp.id, "company")}
                        placeholder="Компания"
                      />
                    </span>
                  </div>
                  <span className="a4-mono text-[0.8em] opacity-70 shrink-0">
                    {exp.startDate} → {exp.isCurrent ? "NOW" : exp.endDate}
                  </span>
                </div>
                <ul className="mt-1.5 space-y-1 opacity-90">
                  {exp.bullets.map((b) => (
                    <li key={b.id} className="flex gap-2">
                      <span className="a4-mono font-bold" style={{ color: style.accentColor }}>
                        &gt;
                      </span>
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
          <div className="grid grid-cols-2 gap-2.5" data-a4-block="true">
            {data.projects.map((prj) => (
              <div
                key={prj.id}
                className="rounded-md border p-2.5 flex flex-col justify-between"
                style={{ borderColor: `${style.textColor}18` }}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold">
                      <InlineEditableText
                        value={prj.name}
                        onCommit={patch.projectField(prj.id, "name")}
                        placeholder="Проект"
                      />
                    </span>
                    <span className="a4-mono text-[0.78em] opacity-60">{prj.period}</span>
                  </div>
                  <p className="opacity-85 mt-1 text-[0.94em]">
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
                {prj.techStack.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {prj.techStack.map((tech, i) => (
                      <span
                        key={i}
                        className="a4-mono text-[0.76em] rounded px-1.5 py-0.2 bg-slate-100 text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      case "education":
        return (
          <div className="space-y-1.5" data-a4-block="true">
            {data.education.map((edu) => (
              <div key={edu.id} className="flex justify-between gap-2">
                <span>
                  <strong>{edu.institution}</strong> • {edu.degree}, {edu.field}
                </span>
                <span className="a4-mono text-[0.82em] opacity-65 shrink-0">
                  {edu.startDate}-{edu.endDate}
                </span>
              </div>
            ))}
          </div>
        );
      case "courses":
        return (
          <div className="grid grid-cols-2 gap-2" data-a4-block="true">
            {data.courses.map((c) => (
              <div key={c.id} className="text-[0.92em]">
                <div className="font-medium">{c.name}</div>
                <div className="opacity-70">
                  {c.provider} ({c.year})
                </div>
              </div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div className="flex flex-wrap gap-4" data-a4-block="true">
            {data.languages.map((l) => (
              <span key={l.id} className="a4-mono text-[0.88em]">
                {l.name}: <strong>{l.level}</strong>
              </span>
            ))}
          </div>
        );
      case "recommendations":
        return (
          <div className="space-y-2" data-a4-block="true">
            {data.recommendations.map((r) => (
              <div key={r.id} className="border-l-2 pl-2.5 opacity-90" style={{ borderColor: style.accentColor }}>
                <p className="italic">«{r.text}»</p>
                <p className="text-[0.86em] opacity-70">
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
          <div className="space-y-2" data-a4-block="true">
            {custom.items.map((item) => (
              <div key={item.id}>
                <div className="font-semibold">{item.heading}</div>
                <p className="opacity-90">{item.description}</p>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-1.5 w-full" style={{ backgroundColor: style.accentColor }} />
      <div style={{ padding: `${style.pageMarginMm}mm` }} className="flex-1 flex flex-col">
        <header
          data-a4-block="true"
          className="flex items-start justify-between gap-4 pb-3 border-b"
          style={{ borderColor: `${style.textColor}18` }}
        >
          <div>
            <div className="a4-mono text-[0.78em] uppercase tracking-wider opacity-60">
              {"// engineering resume"}
            </div>
            <h1 className="a4-heading text-[1.95em] font-bold tracking-tight leading-tight mt-0.5">
              <InlineEditableText
                value={data.personal.fullName}
                onCommit={patch.fullName}
                placeholder="Имя и Фамилия"
              />
            </h1>
            <p className="text-[1.06em] font-semibold mt-0.5" style={{ color: style.accentColor }}>
              <InlineEditableText
                value={data.targetRole}
                onCommit={patch.targetRole}
                placeholder="Желаемая должность"
              />
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {contacts.map((c, idx) => (
                <span
                  key={idx}
                  className="a4-mono rounded px-1.5 py-0.5 text-[0.78em] border"
                  style={{ borderColor: `${style.textColor}20` }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
          {data.personal.photoDataUrl && (
            <img
              src={data.personal.photoDataUrl}
              alt={data.personal.fullName || "Фото"}
              className="h-18 w-18 rounded-lg object-cover border shrink-0"
              style={{ borderColor: style.accentColor }}
            />
          )}
        </header>

        <div className="mt-3.5 flex flex-col" style={{ gap: `${style.sectionGapPx}px` }}>
          {sections.map((key) => (
            <section key={key}>
              <h2
                data-a4-heading="true"
                className="a4-heading a4-mono text-[0.88em] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-2"
                style={{ color: style.accentColor }}
              >
                <span># {getSectionTitle(data, key)}</span>
                <span className="h-[1px] flex-1 opacity-25" style={{ backgroundColor: style.accentColor }} />
              </h2>
              {renderSection(key)}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
