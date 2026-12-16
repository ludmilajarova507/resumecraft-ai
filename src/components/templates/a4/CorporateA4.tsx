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

const SIDEBAR_SECTIONS = new Set<SectionKey>([
  "skills",
  "education",
  "courses",
  "languages",
  "recommendations",
]);

export function CorporateA4({
  data,
  style,
  highlights = [],
  showHighlights = false,
  activeRequirement = null,
  onPatchData,
}: A4TemplateProps) {
  const visible = getVisibleSections(data).filter((k) => hasSectionContent(data, k));
  const mainKeys = visible.filter((k) => !SIDEBAR_SECTIONS.has(k));
  const sideKeys = visible.filter((k) => SIDEBAR_SECTIONS.has(k));
  const contacts = formatContactsLine(data);
  const patch = makePatchHelpers(onPatchData);

  const renderMainSection = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return (
          <p className="opacity-90" data-a4-block="true">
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
          <div className="space-y-3">
            {data.experience.map((exp) => (
              <div key={exp.id} data-a4-block="true">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold">
                    <InlineEditableText
                      value={exp.position}
                      onCommit={patch.experienceField(exp.id, "position")}
                      placeholder="Должность"
                    />
                  </span>
                  <span className="text-[0.84em] opacity-65 shrink-0">
                    {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                  </span>
                </div>
                <div className="text-[0.92em] font-semibold" style={{ color: style.accentColor }}>
                  <InlineEditableText
                    value={exp.company}
                    onCommit={patch.experienceField(exp.id, "company")}
                    placeholder="Компания"
                  />
                  {exp.location ? ` • ${exp.location}` : ""}
                </div>
                <ul className="mt-1 list-disc pl-4 space-y-0.5 opacity-90">
                  {exp.bullets.map((b) => (
                    <li key={b.id} data-a4-block="true">
                      <InlineEditableText
                        value={b.text}
                        onCommit={patch.bulletText(exp.id, b.id)}
                        multiline
                        highlights={highlights}
                        showHighlights={showHighlights}
                        activeRequirement={activeRequirement}
                      />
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
              <div
                key={prj.id}
                data-a4-block="true"
                className="rounded-md p-2"
                style={{ backgroundColor: style.secondaryColor }}
              >
                <div className="flex justify-between font-semibold">
                  <InlineEditableText
                    value={prj.name}
                    onCommit={patch.projectField(prj.id, "name")}
                    placeholder="Проект"
                  />
                  <span className="text-[0.84em] opacity-70">{prj.period}</span>
                </div>
                <p className="opacity-90 mt-0.5">
                  <InlineEditableText
                    value={prj.description}
                    onCommit={patch.projectField(prj.id, "description")}
                    multiline
                    highlights={highlights}
                    showHighlights={showHighlights}
                    activeRequirement={activeRequirement}
                  />
                </p>
                {prj.techStack.length > 0 && (
                  <p className="text-[0.84em] font-medium mt-1" style={{ color: style.accentColor }}>
                    {prj.techStack.join(" • ")}
                  </p>
                )}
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
              <div key={item.id} data-a4-block="true">
                <div className="font-semibold">{item.heading}</div>
                <p className="opacity-90">{item.description}</p>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  const renderSideSection = (key: SectionKey) => {
    switch (key) {
      case "skills":
        return (
          <div className="space-y-1.5" data-a4-block="true">
            {data.skills.map((s) => (
              <div key={s.id}>
                <div className="flex justify-between text-[0.9em]">
                  <span className="font-medium">
                    <HighlightText
                      text={s.name}
                      highlights={highlights}
                      enabled={showHighlights}
                      activeRequirement={activeRequirement}
                    />
                  </span>
                  {s.level && <span className="opacity-60">{s.level}/5</span>}
                </div>
                {s.level && (
                  <div className="mt-0.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(s.level / 5) * 100}%`,
                        backgroundColor: style.accentColor,
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      case "education":
        return (
          <div className="space-y-2" data-a4-block="true">
            {data.education.map((edu) => (
              <div key={edu.id}>
                <div className="font-semibold">{edu.institution}</div>
                <div className="text-[0.9em] opacity-85">
                  {edu.degree}, {edu.field}
                </div>
                <div className="text-[0.82em] opacity-65">
                  {edu.startDate} — {edu.endDate}
                </div>
              </div>
            ))}
          </div>
        );
      case "courses":
        return (
          <div className="space-y-1.5" data-a4-block="true">
            {data.courses.map((c) => (
              <div key={c.id} className="text-[0.9em]">
                <div className="font-medium">{c.name}</div>
                <div className="opacity-70">
                  {c.provider} • {c.year}
                </div>
              </div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div className="space-y-1" data-a4-block="true">
            {data.languages.map((l) => (
              <div key={l.id} className="flex justify-between text-[0.9em]">
                <span className="font-medium">{l.name}</span>
                <span className="opacity-75">{l.level}</span>
              </div>
            ))}
          </div>
        );
      case "recommendations":
        return (
          <div className="space-y-2" data-a4-block="true">
            {data.recommendations.map((r) => (
              <div key={r.id} className="text-[0.88em]">
                <p className="italic opacity-90">«{r.text}»</p>
                <p className="font-semibold mt-0.5">{r.author}</p>
                <p className="opacity-70">{r.company}</p>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <header
        data-a4-block="true"
        className="text-white flex items-center gap-5"
        style={{
          backgroundColor: style.accentColor,
          padding: `${style.pageMarginMm}mm`,
          paddingTop: `${Math.max(10, style.pageMarginMm - 2)}mm`,
          paddingBottom: `${Math.max(10, style.pageMarginMm - 2)}mm`,
        }}
      >
        {data.personal.photoDataUrl && (
          <img
            src={data.personal.photoDataUrl}
            alt={data.personal.fullName || "Фото"}
            className="h-20 w-20 rounded-xl object-cover border-2 border-white/70 shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h1 className="a4-heading text-[2em] font-bold leading-tight">
            <InlineEditableText
              value={data.personal.fullName}
              onCommit={patch.fullName}
              placeholder="Имя и Фамилия"
            />
          </h1>
          <p className="mt-1 text-[1.08em] font-medium text-white/90">
            <InlineEditableText
              value={data.targetRole}
              onCommit={patch.targetRole}
              placeholder="Желаемая должность"
            />
            {data.salaryExpectation ? ` • ${data.salaryExpectation}` : ""}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.84em] text-white/85">
            {contacts.map((c, idx) => (
              <span key={idx}>{c}</span>
            ))}
          </div>
        </div>
      </header>

      <div
        className="grid grid-cols-[1.85fr_1fr] gap-6 flex-1"
        style={{ padding: `${style.pageMarginMm}mm` }}
      >
        <div className="flex flex-col" style={{ gap: `${style.sectionGapPx}px` }}>
          {mainKeys.map((key) => (
            <section key={key}>
              <h2
                data-a4-heading="true"
                className="a4-heading text-[0.95em] font-bold uppercase tracking-wider border-b-2 pb-1 mb-2"
                style={{ borderColor: style.accentColor, color: style.accentColor }}
              >
                {getSectionTitle(data, key)}
              </h2>
              {renderMainSection(key)}
            </section>
          ))}
        </div>

        <aside
          className="flex flex-col border-l pl-5"
          style={{
            gap: `${style.sectionGapPx}px`,
            borderColor: `${style.textColor}18`,
          }}
        >
          {sideKeys.map((key) => (
            <section key={key}>
              <h2
                data-a4-heading="true"
                className="a4-heading text-[0.9em] font-bold uppercase tracking-wider mb-2"
                style={{ color: style.accentColor }}
              >
                {getSectionTitle(data, key)}
              </h2>
              {renderSideSection(key)}
            </section>
          ))}
        </aside>
      </div>
    </div>
  );
}
