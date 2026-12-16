"use client";

import { ArrowUpRight, Download, Globe, Mail, MapPin } from "lucide-react";
import {
  getAnimationClasses,
  getPortfolioThemePalette,
  getVisiblePortfolioSections,
  sanitizeUrl,
  type PortfolioTemplateProps,
} from "./portfolio-utils";

export function BentoGridSite({
  data,
  config,
  downloadResumeHref,
  onDownloadResumeClick,
}: PortfolioTemplateProps) {
  const p = getPortfolioThemePalette(config);
  const sections = getVisiblePortfolioSections(config);
  const anim = getAnimationClasses(config.animationLevel);

  const renderResumeBtn = () => {
    if (!config.showDownloadResumeButton) return null;
    if (downloadResumeHref) {
      return (
        <a
          href={downloadResumeHref}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white"
          style={{ backgroundColor: p.accent }}
        >
          <Download className="h-3.5 w-3.5" />
          Скачать PDF-резюме
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={onDownloadResumeClick}
        className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        style={{ backgroundColor: p.accent }}
      >
        <Download className="h-3.5 w-3.5" />
        Скачать PDF-резюме
      </button>
    );
  };

  return (
    <div style={{ backgroundColor: p.surfaceMuted, color: p.text }} className="min-h-full p-4 @md:p-8">
      <div className="mx-auto max-w-5xl space-y-4">
        {sections.map((sec) => {
          if (sec === "hero") {
            return (
              <section key="hero" className="grid grid-cols-1 @md:grid-cols-3 gap-4">
                <div
                  className={`@md:col-span-2 rounded-2xl border p-6 flex flex-col justify-between gap-4 ${anim}`}
                  style={{ backgroundColor: p.surface, borderColor: p.border }}
                >
                  <div>
                    <span
                      className="inline-block rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                      style={{ backgroundColor: `${p.accent}18`, color: p.accent }}
                    >
                      {data.personal.workFormat || "Portfolio"}
                    </span>
                    <h1 className="a4-heading mt-3 text-2xl @md:text-4xl font-bold tracking-tight">
                      {data.personal.fullName || "Имя и Фамилия"}
                    </h1>
                    <p className="mt-1.5 text-sm @md:text-base" style={{ color: p.textMuted }}>
                      {config.heroTagline?.trim() || data.targetRole}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">{renderResumeBtn()}</div>
                </div>

                <div
                  className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center gap-3 ${anim}`}
                  style={{ backgroundColor: p.surface, borderColor: p.border }}
                >
                  {data.personal.photoDataUrl ? (
                    <img
                      src={data.personal.photoDataUrl}
                      alt={data.personal.fullName || "Фото"}
                      className="h-24 w-24 rounded-2xl object-cover"
                    />
                  ) : (
                    <div
                      className="h-20 w-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
                      style={{ backgroundColor: p.accent }}
                    >
                      {(data.personal.fullName || "П").slice(0, 1)}
                    </div>
                  )}
                  <div className="text-xs" style={{ color: p.textMuted }}>
                    {data.personal.city && (
                      <div className="inline-flex items-center gap-1 font-medium" style={{ color: p.text }}>
                        <MapPin className="h-3.5 w-3.5" style={{ color: p.accent }} />
                        {data.personal.city}
                      </div>
                    )}
                    {data.personal.telegram && <div className="mt-1">{data.personal.telegram}</div>}
                  </div>
                </div>
              </section>
            );
          }

          if (sec === "about" && data.summary) {
            return (
              <section
                key="about"
                className={`rounded-2xl border p-6 ${anim}`}
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: p.accent }}>
                  О себе
                </h2>
                <p className="text-sm leading-relaxed">{data.summary}</p>
              </section>
            );
          }

          if (sec === "skills" && data.skills.length > 0) {
            return (
              <section
                key="skills"
                className="rounded-2xl border p-5"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: p.accent }}>
                  Ключевые навыки
                </h2>
                <div className="grid grid-cols-2 @md:grid-cols-4 gap-2.5">
                  {data.skills.map((sk) => (
                    <div
                      key={sk.id}
                      className="rounded-xl border p-2.5"
                      style={{ backgroundColor: p.surfaceMuted, borderColor: p.border }}
                    >
                      <div className="text-xs font-semibold truncate">{sk.name}</div>
                      {sk.level && (
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${(sk.level / 5) * 100}%`, backgroundColor: p.accent }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "projects" && data.projects.length > 0) {
            return (
              <section key="projects" className="grid grid-cols-1 @md:grid-cols-2 gap-4">
                {data.projects.map((prj, idx) => {
                  const demo = sanitizeUrl(prj.demoUrl);
                  const repo = sanitizeUrl(prj.repoUrl);
                  return (
                    <article
                      key={prj.id}
                      className={`rounded-2xl border overflow-hidden flex flex-col ${idx === 0 && data.projects.length % 2 === 1 ? "@md:col-span-2" : ""} ${anim}`}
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
                      <div className="p-5 space-y-2.5 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-bold">{prj.name}</h3>
                          <span className="text-xs" style={{ color: p.textMuted }}>
                            {prj.period}
                          </span>
                        </div>
                        <p className="text-sm" style={{ color: p.textMuted }}>
                          {prj.description}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1">
                            {prj.techStack.map((t, i) => (
                              <span
                                key={i}
                                className="rounded-md px-2 py-0.5 text-[11px]"
                                style={{ backgroundColor: p.surfaceMuted }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-2.5 text-xs font-semibold" style={{ color: p.accent }}>
                            {demo && (
                              <a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5">
                                Demo <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {repo && (
                              <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5">
                                Repo <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            );
          }

          if (sec === "experience" && data.experience.length > 0) {
            return (
              <section
                key="experience"
                className="rounded-2xl border p-5 space-y-4"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: p.accent }}>
                  Опыт работы
                </h2>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-3">
                  {data.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border p-3.5"
                      style={{ backgroundColor: p.surfaceMuted, borderColor: p.border }}
                    >
                      <div className="font-bold text-sm">{exp.position}</div>
                      <div className="text-xs font-semibold" style={{ color: p.accent }}>
                        {exp.company} • {exp.startDate}–{exp.isCurrent ? "н.в." : exp.endDate}
                      </div>
                      <ul className="mt-2 list-disc pl-4 space-y-1 text-xs" style={{ color: p.textMuted }}>
                        {exp.bullets.slice(0, 3).map((b) => (
                          <li key={b.id}>{b.text}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec === "education" && (data.education.length > 0 || data.courses.length > 0)) {
            return (
              <section
                key="education"
                className="rounded-2xl border p-5"
                style={{ backgroundColor: p.surface, borderColor: p.border }}
              >
                <h2 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: p.accent }}>
                  Образование и курсы
                </h2>
                <div className="grid grid-cols-1 @md:grid-cols-2 gap-3 text-xs">
                  {data.education.map((edu) => (
                    <div key={edu.id}>
                      <strong>{edu.institution}</strong>
                      <div style={{ color: p.textMuted }}>
                        {edu.degree} • {edu.field} ({edu.startDate}–{edu.endDate})
                      </div>
                    </div>
                  ))}
                  {data.courses.map((c) => (
                    <div key={c.id}>
                      <strong>{c.name}</strong>
                      <div style={{ color: p.textMuted }}>
                        {c.provider} • {c.year}
                      </div>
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
                className="rounded-2xl p-5 text-white flex flex-wrap items-center justify-between gap-4"
                style={{ backgroundColor: p.accent }}
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold">Связаться со мной</div>
                  <div className="flex flex-wrap gap-4 text-xs text-white/90">
                    {data.personal.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" /> {data.personal.email}
                      </span>
                    )}
                    {data.personal.website && (
                      <span className="inline-flex items-center gap-1">
                        <Globe className="h-3.5 w-3.5" /> {data.personal.website}
                      </span>
                    )}
                  </div>
                </div>
                {data.personal.email && (
                  <a
                    href={`mailto:${data.personal.email}`}
                    className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-slate-900"
                  >
                    Написать на почту
                  </a>
                )}
              </section>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
