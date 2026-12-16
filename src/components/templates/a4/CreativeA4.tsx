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

const SIDEBAR_KEYS = new Set<SectionKey>(["skills", "languages", "education", "courses"]);

export function CreativeA4({
  data,
  style,
  highlights = [],
  showHighlights = false,
  activeRequirement = null,
  onPatchData,
}: A4TemplateProps) {
  const visible = getVisibleSections(data).filter((k) => hasSectionContent(data, k));
  const sideKeys = visible.filter((k) => SIDEBAR_KEYS.has(k));
  const mainKeys = visible.filter((k) => !SIDEBAR_KEYS.has(k));
  const contacts = formatContactsLine(data);
  const patch = makePatchHelpers(onPatchData);

  return (
    <div className="min-h-[1123px] grid grid-cols-[260px_1fr]">
      <aside
        className="text-white flex flex-col gap-5"
        style={{
          backgroundColor: style.accentColor,
          padding: `${style.pageMarginMm}mm`,
        }}
      >
        {data.personal.photoDataUrl ? (
          <img
            src={data.personal.photoDataUrl}
            alt={data.personal.fullName || "Фото"}
            className="h-28 w-28 mx-auto rounded-full object-cover ring-4 ring-white/30"
          />
        ) : (
          <div className="h-24 w-24 mx-auto rounded-full bg-white/15 flex items-center justify-center text-2xl font-bold">
            {(data.personal.fullName || "Р").slice(0, 1)}
          </div>
        )}

        <div>
          <h2 className="text-[0.84em] font-bold uppercase tracking-widest text-white/75 mb-1.5">
            Контакты
          </h2>
          <div className="space-y-1 text-[0.86em] text-white/95 break-words">
            {contacts.map((c, idx) => (
              <div key={idx}>{c}</div>
            ))}
          </div>
        </div>

        {sideKeys.map((key) => (
          <section key={key}>
            <h2 className="text-[0.84em] font-bold uppercase tracking-widest text-white/75 mb-1.5">
              {getSectionTitle(data, key)}
            </h2>
            {key === "skills" && (
              <div className="flex flex-wrap gap-1.5">
                {data.skills.map((s) => (
                  <span
                    key={s.id}
                    className="rounded-md bg-white/15 px-2 py-0.5 text-[0.84em] font-medium"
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
            )}
            {key === "languages" && (
              <div className="space-y-1 text-[0.88em]">
                {data.languages.map((l) => (
                  <div key={l.id} className="flex justify-between gap-2">
                    <span className="font-medium">{l.name}</span>
                    <span className="text-white/75">{l.level}</span>
                  </div>
                ))}
              </div>
            )}
            {key === "education" && (
              <div className="space-y-2 text-[0.86em]">
                {data.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="font-semibold">{edu.institution}</div>
                    <div className="text-white/85">{edu.field}</div>
                    <div className="text-white/70">
                      {edu.startDate}–{edu.endDate}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {key === "courses" && (
              <div className="space-y-1.5 text-[0.86em]">
                {data.courses.map((c) => (
                  <div key={c.id}>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-white/75">
                      {c.provider}, {c.year}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </aside>

      <main
        className="flex flex-col"
        style={{ padding: `${style.pageMarginMm}mm`, gap: `${style.sectionGapPx}px` }}
      >
        <header className="pb-3 border-b" style={{ borderColor: `${style.textColor}15` }} data-a4-block="true">
          <h1 className="a4-heading text-[2.1em] font-bold tracking-tight leading-tight">
            <InlineEditableText
              value={data.personal.fullName}
              onCommit={patch.fullName}
              placeholder="Имя и Фамилия"
            />
          </h1>
          <p className="mt-1 text-[1.12em] font-semibold" style={{ color: style.accentColor }}>
            <InlineEditableText
              value={data.targetRole}
              onCommit={patch.targetRole}
              placeholder="Желаемая должность"
            />
          </p>
        </header>

        {mainKeys.map((key) => (
          <section key={key}>
            <h2
              data-a4-heading="true"
              className="a4-heading text-[0.95em] font-bold uppercase tracking-wider mb-2"
              style={{ color: style.accentColor }}
            >
              {getSectionTitle(data, key)}
            </h2>

            {key === "summary" && (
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
            )}

            {key === "experience" && (
              <div
                className="space-y-3 border-l-2 pl-4 ml-1"
                style={{ borderColor: `${style.accentColor}40` }}
              >
                {data.experience.map((exp) => (
                  <div key={exp.id} data-a4-block="true" className="relative">
                    <span
                      className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                      style={{ backgroundColor: style.accentColor }}
                    />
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
                    <div className="text-[0.92em] font-medium opacity-75">
                      <InlineEditableText
                        value={exp.company}
                        onCommit={patch.experienceField(exp.id, "company")}
                        placeholder="Компания"
                      />
                    </div>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5 opacity-90">
                      {exp.bullets.map((b) => (
                        <li key={b.id}>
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
            )}

            {key === "projects" && (
              <div className="grid grid-cols-1 gap-2.5">
                {data.projects.map((prj) => (
                  <div
                    key={prj.id}
                    data-a4-block="true"
                    className="rounded-lg border p-2.5"
                    style={{ borderColor: `${style.accentColor}30` }}
                  >
                    <div className="flex justify-between font-semibold">
                      <InlineEditableText
                        value={prj.name}
                        onCommit={patch.projectField(prj.id, "name")}
                        placeholder="Проект"
                      />
                      <span className="text-[0.84em] opacity-65">{prj.period}</span>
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
                  </div>
                ))}
              </div>
            )}

            {key === "recommendations" && (
              <div className="space-y-2">
                {data.recommendations.map((r) => (
                  <div
                    key={r.id}
                    data-a4-block="true"
                    className="rounded-lg p-2.5"
                    style={{ backgroundColor: style.secondaryColor }}
                  >
                    <p className="italic opacity-90">«{r.text}»</p>
                    <p className="text-[0.86em] font-semibold mt-1">
                      {r.author} • {r.position}, {r.company}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {key.startsWith("custom:") && (() => {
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
            })()}
          </section>
        ))}
      </main>
    </div>
  );
}
