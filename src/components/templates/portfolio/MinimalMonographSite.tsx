"use client";

import { Download } from "lucide-react";
import {
  getPortfolioThemePalette,
  getVisiblePortfolioSections,
  sanitizeUrl,
  type PortfolioTemplateProps,
} from "./portfolio-utils";

export function MinimalMonographSite({
  data,
  config,
  downloadResumeHref,
  onDownloadResumeClick,
}: PortfolioTemplateProps) {
  const p = getPortfolioThemePalette(config);
  const sections = getVisiblePortfolioSections(config);

  return (
    <div style={{ backgroundColor: p.bg, color: p.text }} className="min-h-full py-10 px-5">
      <div className="mx-auto max-w-3xl space-y-10">
        {sections.map((sec) => {
          if (sec === "hero") {
            return (
              <header key="hero" className="border-b pb-8 space-y-4" style={{ borderColor: p.border }}>
                <div className="flex items-center gap-4">
                  {data.personal.photoDataUrl && (
                    <img
                      src={data.personal.photoDataUrl}
                      alt={data.personal.fullName || "Фото"}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <h1 className="a4-heading text-2xl @md:text-3xl font-semibold tracking-tight">
                      {data.personal.fullName || "Имя и Фамилия"}
                    </h1>
                    <p className="text-sm" style={{ color: p.textMuted }}>
                      {config.heroTagline?.trim() || data.targetRole}
                    </p>
                  </div>
                </div>

                {config.showDownloadResumeButton && (
                  <div>
                    {downloadResumeHref ? (
                      <a
                        href={downloadResumeHref}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4"
                        style={{ color: p.accent }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Скачать резюме в PDF
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={onDownloadResumeClick}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 cursor-pointer"
                        style={{ color: p.accent }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Скачать резюме в PDF
                      </button>
                    )}
                  </div>
                )}
              </header>
            );
          }

          if (sec === "about" && data.summary) {
            return (
              <section key="about" className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.textMuted }}>
                  О себе
                </h2>
                <p className="text-sm leading-relaxed">{data.summary}</p>
              </section>
            );
          }

          if (sec === "experience" && data.experience.length > 0) {
            return (
              <section key="experience" className="space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.textMuted }}>
                  Опыт
                </h2>
                <div className="space-y-5">
                  {data.experience.map((exp) => (
                    <div key={exp.id} className="border-l-2 pl-4" style={{ borderColor: p.accent }}>
                      <div className="flex flex-wrap justify-between text-sm font-semibold">
                        <span>
                          {exp.position} — {exp.company}
                        </span>
                        <span className="text-xs font-normal" style={{ color: p.textMuted }}>
                          {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                        </span>
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs @md:text-sm" style={{ color: p.textMuted }}>
                        {exp.bullets.map((b) => (
                          <li key={b.id}>— {b.text}</li>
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
              <section key="projects" className="space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.textMuted }}>
                  Проекты
                </h2>
                <div className="space-y-5">
                  {data.projects.map((prj) => {
                    const demo = sanitizeUrl(prj.demoUrl);
                    const repo = sanitizeUrl(prj.repoUrl);
                    return (
                      <article key={prj.id} className="border-b pb-4 space-y-2" style={{ borderColor: p.border }}>
                        {prj.imageDataUrl && (
                          <img
                            src={prj.imageDataUrl}
                            alt={prj.name}
                            className="h-44 w-full rounded-lg object-cover"
                          />
                        )}
                        <div className="flex justify-between font-semibold text-sm">
                          <span>{prj.name}</span>
                          <span className="text-xs font-normal" style={{ color: p.textMuted }}>
                            {prj.period}
                          </span>
                        </div>
                        <p className="text-xs @md:text-sm" style={{ color: p.textMuted }}>
                          {prj.description}
                        </p>
                        {(demo || repo) && (
                          <div className="flex gap-4 text-xs font-medium" style={{ color: p.accent }}>
                            {demo && <a href={demo} target="_blank" rel="noopener noreferrer">Открыть проект →</a>}
                            {repo && <a href={repo} target="_blank" rel="noopener noreferrer">Репозиторий →</a>}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (sec === "skills" && data.skills.length > 0) {
            return (
              <section key="skills" className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.textMuted }}>
                  Навыки
                </h2>
                <p className="text-sm">{data.skills.map((s) => s.name).join(" · ")}</p>
              </section>
            );
          }

          if (sec === "education" && data.education.length > 0) {
            return (
              <section key="education" className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: p.textMuted }}>
                  Образование
                </h2>
                <div className="space-y-1 text-sm">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      {edu.institution} — {edu.degree}, {edu.field} ({edu.startDate}–{edu.endDate})
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "contact") {
            return (
              <footer key="contact" className="border-t pt-6 text-xs flex flex-wrap gap-4" style={{ borderColor: p.border, color: p.textMuted }}>
                {data.personal.email && <span>{data.personal.email}</span>}
                {data.personal.phone && <span>{data.personal.phone}</span>}
                {data.personal.telegram && <span>{data.personal.telegram}</span>}
              </footer>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
