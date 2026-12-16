"use client";

import { ArrowUpRight, Download, Mail, MapPin, Phone } from "lucide-react";
import {
  getAnimationClasses,
  getPortfolioThemePalette,
  getVisiblePortfolioSections,
  sanitizeUrl,
  type PortfolioTemplateProps,
} from "./portfolio-utils";

export function EditorialStudioSite({
  data,
  config,
  downloadResumeHref,
  onDownloadResumeClick,
}: PortfolioTemplateProps) {
  const p = getPortfolioThemePalette(config);
  const sections = getVisiblePortfolioSections(config);
  const anim = getAnimationClasses(config.animationLevel);

  const renderDownloadButton = () => {
    if (!config.showDownloadResumeButton) return null;
    if (downloadResumeHref) {
      return (
        <a
          href={downloadResumeHref}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: p.accent }}
        >
          <Download className="h-4 w-4" />
          <span>Скачать резюме (PDF)</span>
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={onDownloadResumeClick}
        className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
        style={{ backgroundColor: p.accent }}
      >
        <Download className="h-4 w-4" />
        <span>Скачать резюме (PDF)</span>
      </button>
    );
  };

  return (
    <div style={{ backgroundColor: p.bg, color: p.text }} className="min-h-full">
      {/* Верхняя навигация */}
      <header
        className="sticky top-0 z-10 border-b backdrop-blur-md"
        style={{ backgroundColor: `${p.bg}e6`, borderColor: p.border }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5">
          <span className="a4-heading text-sm font-bold tracking-tight truncate">
            {data.personal.fullName || "Портфолио"}
          </span>
          <nav className="hidden @md:flex items-center gap-5 text-xs font-medium" style={{ color: p.textMuted }}>
            {sections.includes("about") && <a href="#about">О себе</a>}
            {sections.includes("experience") && <a href="#experience">Опыт</a>}
            {sections.includes("projects") && <a href="#projects">Проекты</a>}
            {sections.includes("contact") && <a href="#contact">Контакты</a>}
          </nav>
          {data.personal.email && (
            <a
              href={`mailto:${data.personal.email}`}
              className="text-xs font-semibold"
              style={{ color: p.accent }}
            >
              Связаться
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 @md:py-12 space-y-12">
        {sections.map((sec, idx) => {
          const num = String(idx + 1).padStart(2, "0");

          if (sec === "hero") {
            return (
              <section
                key="hero"
                className="grid grid-cols-1 @md:grid-cols-[1.35fr_0.65fr] gap-8 items-center pb-8 border-b"
                style={{ borderColor: p.border }}
              >
                <div className="space-y-4">
                  <span
                    className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                    style={{ backgroundColor: `${p.accent}1a`, color: p.accent }}
                  >
                    {data.personal.workFormat || "Открыт к предложениям"}
                  </span>
                  <h1 className="a4-heading text-3xl @md:text-5xl font-bold tracking-tight leading-[1.1]">
                    {data.personal.fullName || "Имя и Фамилия"}
                  </h1>
                  <p className="text-base @md:text-xl font-medium" style={{ color: p.textMuted }}>
                    {config.heroTagline?.trim() || data.targetRole || "Специалист"}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {renderDownloadButton()}
                    {data.personal.city && (
                      <span
                        className="inline-flex items-center gap-1.5 text-xs"
                        style={{ color: p.textMuted }}
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {data.personal.city}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-start @md:justify-end">
                  {data.personal.photoDataUrl ? (
                    <img
                      src={data.personal.photoDataUrl}
                      alt={data.personal.fullName || "Фото"}
                      className="h-44 w-44 @md:h-52 @md:w-52 rounded-2xl object-cover border"
                      style={{ borderColor: p.border }}
                    />
                  ) : (
                    <div
                      className="h-44 w-44 rounded-2xl flex items-center justify-center text-5xl font-bold text-white"
                      style={{ backgroundColor: p.accent }}
                    >
                      {(data.personal.fullName || "Р").slice(0, 1)}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (sec === "about" && data.summary) {
            return (
              <section key="about" id="about" className="grid grid-cols-1 @md:grid-cols-[200px_1fr] gap-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: p.accent }}>
                  {num} / О себе
                </div>
                <p className="text-sm @md:text-base leading-relaxed">{data.summary}</p>
              </section>
            );
          }

          if (sec === "experience" && data.experience.length > 0) {
            return (
              <section key="experience" id="experience" className="grid grid-cols-1 @md:grid-cols-[200px_1fr] gap-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: p.accent }}>
                  {num} / Опыт
                </div>
                <div className="space-y-5">
                  {data.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className={`rounded-xl border p-4 ${anim}`}
                      style={{ backgroundColor: p.surface, borderColor: p.border }}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-bold">
                          {exp.position} • <span style={{ color: p.accent }}>{exp.company}</span>
                        </h3>
                        <span className="text-xs" style={{ color: p.textMuted }}>
                          {exp.startDate} — {exp.isCurrent ? "по наст. время" : exp.endDate}
                        </span>
                      </div>
                      <ul className="mt-2.5 list-disc pl-5 space-y-1 text-sm" style={{ color: p.textMuted }}>
                        {exp.bullets.map((b) => (
                          <li key={b.id}>{b.text}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "projects" && data.projects.length > 0) {
            return (
              <section key="projects" id="projects" className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: p.accent }}>
                  {num} / Галерея проектов
                </div>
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
                            className="h-44 w-full object-cover border-b"
                            style={{ borderColor: p.border }}
                          />
                        )}
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-base font-bold">{prj.name}</h3>
                              <span className="text-xs" style={{ color: p.textMuted }}>
                                {prj.period}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: p.textMuted }}>
                              {prj.description}
                            </p>
                          </div>

                          <div className="space-y-2.5">
                            {prj.techStack.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {prj.techStack.map((t, i) => (
                                  <span
                                    key={i}
                                    className="rounded-md px-2 py-0.5 text-[11px] font-medium"
                                    style={{ backgroundColor: p.surfaceMuted }}
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            )}
                            {(demo || repo) && (
                              <div className="flex gap-3 text-xs font-semibold" style={{ color: p.accent }}>
                                {demo && (
                                  <a
                                    href={demo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 hover:underline"
                                  >
                                    Демо <ArrowUpRight className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {repo && (
                                  <a
                                    href={repo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 hover:underline"
                                  >
                                    Код <ArrowUpRight className="h-3.5 w-3.5" />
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

          if (sec === "skills" && (data.skills.length > 0 || data.languages.length > 0)) {
            return (
              <section key="skills" className="grid grid-cols-1 @md:grid-cols-[200px_1fr] gap-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: p.accent }}>
                  {num} / Навыки
                </div>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {data.skills.map((s) => (
                      <span
                        key={s.id}
                        className="rounded-lg border px-3 py-1.5 text-xs font-medium"
                        style={{ backgroundColor: p.surface, borderColor: p.border }}
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                  {data.languages.length > 0 && (
                    <div className="flex flex-wrap gap-4 text-xs" style={{ color: p.textMuted }}>
                      {data.languages.map((l) => (
                        <span key={l.id}>
                          <strong style={{ color: p.text }}>{l.name}</strong>: {l.level}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (sec === "education" && (data.education.length > 0 || data.courses.length > 0)) {
            return (
              <section key="education" className="grid grid-cols-1 @md:grid-cols-[200px_1fr] gap-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: p.accent }}>
                  {num} / Образование
                </div>
                <div className="space-y-2.5 text-sm">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <strong>{edu.institution}</strong> — {edu.degree}, {edu.field} ({edu.startDate}–{edu.endDate})
                    </div>
                  ))}
                  {data.courses.map((c) => (
                    <div key={c.id} style={{ color: p.textMuted }}>
                      {c.name} — {c.provider} ({c.year})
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
                id="contact"
                className="rounded-2xl border p-6 flex flex-col @md:flex-row @md:items-center justify-between gap-4"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <div className="space-y-1.5">
                  <h2 className="a4-heading text-xl font-bold">Открыт к общению</h2>
                  <div className="flex flex-wrap gap-4 text-xs" style={{ color: p.textMuted }}>
                    {data.personal.email && (
                      <a href={`mailto:${data.personal.email}`} className="inline-flex items-center gap-1 hover:underline">
                        <Mail className="h-3.5 w-3.5" /> {data.personal.email}
                      </a>
                    )}
                    {data.personal.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {data.personal.phone}
                      </span>
                    )}
                    {data.personal.telegram && <span>Telegram: {data.personal.telegram}</span>}
                  </div>
                </div>
                {renderDownloadButton()}
              </section>
            );
          }

          return null;
        })}
      </main>
    </div>
  );
}
