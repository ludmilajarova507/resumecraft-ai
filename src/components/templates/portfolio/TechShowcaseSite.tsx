"use client";

import { Code2, Download, ExternalLink, Terminal } from "lucide-react";
import {
  getAnimationClasses,
  getPortfolioThemePalette,
  getVisiblePortfolioSections,
  sanitizeUrl,
  type PortfolioTemplateProps,
} from "./portfolio-utils";

export function TechShowcaseSite({
  data,
  config,
  downloadResumeHref,
  onDownloadResumeClick,
}: PortfolioTemplateProps) {
  const p = getPortfolioThemePalette(config);
  const sections = getVisiblePortfolioSections(config);
  const anim = getAnimationClasses(config.animationLevel);

  return (
    <div style={{ backgroundColor: p.bg, color: p.text }} className="min-h-full">
      <div className="h-1 w-full" style={{ backgroundColor: p.accent }} />
      <div className="mx-auto max-w-5xl px-5 py-8 space-y-10">
        {sections.map((sec) => {
          if (sec === "hero") {
            return (
              <section
                key="hero"
                className="rounded-xl border p-6 space-y-4"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="a4-mono text-xs flex items-center gap-1.5" style={{ color: p.accent }}>
                      <Terminal className="h-3.5 w-3.5" />
                      <span>{"// candidate_profile"}</span>
                    </div>
                    <h1 className="a4-heading text-2xl @md:text-4xl font-bold">
                      {data.personal.fullName || "Имя и Фамилия"}
                    </h1>
                    <p className="text-sm @md:text-base font-medium" style={{ color: p.textMuted }}>
                      {config.heroTagline?.trim() || data.targetRole}
                    </p>
                  </div>
                  {data.personal.photoDataUrl && (
                    <img
                      src={data.personal.photoDataUrl}
                      alt={data.personal.fullName || "Фото"}
                      className="h-24 w-24 rounded-xl object-cover border"
                      style={{ borderColor: p.accent }}
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {config.showDownloadResumeButton &&
                    (downloadResumeHref ? (
                      <a
                        href={downloadResumeHref}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
                        style={{ backgroundColor: p.accent }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Resume (PDF)
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={onDownloadResumeClick}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                        style={{ backgroundColor: p.accent }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Скачать резюме (PDF)
                      </button>
                    ))}
                  {data.skills.slice(0, 5).map((s) => (
                    <span
                      key={s.id}
                      className="a4-mono rounded-md border px-2 py-1 text-[11px]"
                      style={{ borderColor: p.border, backgroundColor: p.surfaceMuted }}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "about" && data.summary) {
            return (
              <section key="about" className="space-y-2">
                <h2 className="a4-mono text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  # about
                </h2>
                <p className="text-sm leading-relaxed">{data.summary}</p>
              </section>
            );
          }

          if (sec === "projects" && data.projects.length > 0) {
            return (
              <section key="projects" className="space-y-3">
                <h2 className="a4-mono text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  # projects_gallery
                </h2>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-4">
                  {data.projects.map((prj) => {
                    const demo = sanitizeUrl(prj.demoUrl);
                    const repo = sanitizeUrl(prj.repoUrl);
                    return (
                      <article
                        key={prj.id}
                        className={`rounded-xl border overflow-hidden flex flex-col ${anim}`}
                        style={{ backgroundColor: p.surface, borderColor: p.border }}
                      >
                        {prj.imageDataUrl && (
                          <img
                            src={prj.imageDataUrl}
                            alt={prj.name}
                            className="h-40 w-full object-cover border-b"
                            style={{ borderColor: p.border }}
                          />
                        )}
                        <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-bold text-sm">{prj.name}</h3>
                              <span className="a4-mono text-[11px]" style={{ color: p.textMuted }}>
                                {prj.period}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed" style={{ color: p.textMuted }}>
                              {prj.description}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-1">
                              {prj.techStack.map((t, i) => (
                                <span
                                  key={i}
                                  className="a4-mono rounded px-1.5 py-0.5 text-[10px]"
                                  style={{ backgroundColor: `${p.accent}18`, color: p.accent }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                            {(demo || repo) && (
                              <div className="flex gap-3 text-xs font-medium">
                                {demo && (
                                  <a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline" style={{ color: p.accent }}>
                                    <ExternalLink className="h-3 w-3" /> Demo
                                  </a>
                                )}
                                {repo && (
                                  <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline" style={{ color: p.accent }}>
                                    <Code2 className="h-3 w-3" /> Repo
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (sec === "experience" && data.experience.length > 0) {
            return (
              <section key="experience" className="space-y-3">
                <h2 className="a4-mono text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  # experience
                </h2>
                <div className="space-y-3">
                  {data.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border p-4"
                      style={{ backgroundColor: p.surface, borderColor: p.border }}
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <div className="font-bold text-sm">
                          {exp.position} <span style={{ color: p.accent }}>@ {exp.company}</span>
                        </div>
                        <span className="a4-mono text-xs" style={{ color: p.textMuted }}>
                          {exp.startDate} → {exp.isCurrent ? "NOW" : exp.endDate}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs" style={{ color: p.textMuted }}>
                        {exp.bullets.map((b) => (
                          <li key={b.id}>
                            <span className="a4-mono font-bold mr-1.5" style={{ color: p.accent }}>&gt;</span>
                            {b.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "skills" && data.skills.length > 0) {
            return (
              <section key="skills" className="space-y-2.5">
                <h2 className="a4-mono text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  # tech_stack
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {data.skills.map((s) => (
                    <span
                      key={s.id}
                      className="a4-mono rounded-md border px-2.5 py-1 text-xs"
                      style={{ backgroundColor: p.surface, borderColor: p.border }}
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "education" && data.education.length > 0) {
            return (
              <section key="education" className="space-y-2">
                <h2 className="a4-mono text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  # education
                </h2>
                <div className="space-y-1 text-xs">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <strong>{edu.institution}</strong> — {edu.degree}, {edu.field} ({edu.startDate}–{edu.endDate})
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "contact") {
            return (
              <section
                key="contact"
                className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <div className="a4-mono flex flex-wrap gap-4" style={{ color: p.textMuted }}>
                  {data.personal.email && <span>email: {data.personal.email}</span>}
                  {data.personal.telegram && <span>tg: {data.personal.telegram}</span>}
                  {data.personal.phone && <span>tel: {data.personal.phone}</span>}
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
