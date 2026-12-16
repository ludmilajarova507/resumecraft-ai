import JSZip from "jszip";
import {
  getPortfolioThemePalette,
  getVisiblePortfolioSections,
  sanitizeUrl,
} from "@/components/templates/portfolio/portfolio-utils";
import type { PortfolioConfig, ResumeData } from "@/lib/types/resume";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function dataUrlToBinary(
  dataUrl: string,
): { ext: string; bytes: Uint8Array } | null {
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
  if (!match) return null;
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === "jpeg" ? "jpg" : rawExt;
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { ext, bytes };
}

const CYR_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
  ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function slugifyTitle(input: string): string {
  const lower = input.toLowerCase().trim();
  let translit = "";
  for (const ch of lower) {
    translit += CYR_MAP[ch] ?? ch;
  }
  const clean = translit.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return clean || "portfolio";
}

export async function buildPortfolioZipBlob(
  resumeData: ResumeData,
  config: PortfolioConfig,
): Promise<{ blob: Blob; filename: string }> {
  const zip = new JSZip();
  const assets = zip.folder("assets");
  const slug = slugifyTitle(resumeData.personal.fullName || resumeData.targetRole || "site");

  let avatarPath: string | null = null;
  if (resumeData.personal.photoDataUrl && assets) {
    const parsed = dataUrlToBinary(resumeData.personal.photoDataUrl);
    if (parsed) {
      const name = `avatar.${parsed.ext}`;
      assets.file(name, parsed.bytes);
      avatarPath = `assets/${name}`;
    }
  }

  const projectImagePaths = new Map<string, string>();
  resumeData.projects.forEach((prj, idx) => {
    if (!prj.imageDataUrl || !assets) return;
    const parsed = dataUrlToBinary(prj.imageDataUrl);
    if (parsed) {
      const name = `project-${idx + 1}.${parsed.ext}`;
      assets.file(name, parsed.bytes);
      projectImagePaths.set(prj.id, `assets/${name}`);
    }
  });

  const palette = getPortfolioThemePalette(config);
  const visibleSections = getVisiblePortfolioSections(config);
  const fullName = escapeHtml(resumeData.personal.fullName || "Портфолио");
  const role = escapeHtml(
    config.heroTagline?.trim() || resumeData.targetRole || "",
  );

  const sectionsHtml = visibleSections
    .map((sec) => {
      if (sec === "hero") {
        return `<section id="hero" class="card hero-card reveal">
          <div class="hero-grid">
            <div>
              <span class="pill">${escapeHtml(resumeData.personal.workFormat || "Portfolio")}</span>
              <h1>${fullName}</h1>
              <p class="subtitle">${role}</p>
              <div class="actions">
                ${config.showDownloadResumeButton ? `<button type="button" class="btn-primary" id="print-resume-btn">Печать / Сохранить резюме (PDF)</button>` : ""}
                ${resumeData.personal.city ? `<span class="meta">${escapeHtml(resumeData.personal.city)}</span>` : ""}
              </div>
            </div>
            ${avatarPath ? `<img class="avatar" src="${avatarPath}" alt="${fullName}" />` : ""}
          </div>
        </section>`;
      }
      if (sec === "about" && resumeData.summary) {
        return `<section id="about" class="card reveal">
          <h2>О себе</h2>
          <p>${escapeHtml(resumeData.summary)}</p>
        </section>`;
      }
      if (sec === "experience" && resumeData.experience.length > 0) {
        const items = resumeData.experience
          .map(
            (exp) => `<article class="subcard">
              <div class="row-between">
                <h3>${escapeHtml(exp.position)} — <span class="accent">${escapeHtml(exp.company)}</span></h3>
                <span class="meta">${escapeHtml(exp.startDate)} — ${exp.isCurrent ? "по наст. время" : escapeHtml(exp.endDate)}</span>
              </div>
              <ul>${exp.bullets.map((b) => `<li>${escapeHtml(b.text)}</li>`).join("")}</ul>
            </article>`,
          )
          .join("");
        return `<section id="experience" class="card reveal"><h2>Опыт работы</h2><div class="stack">${items}</div></section>`;
      }
      if (sec === "projects" && resumeData.projects.length > 0) {
        const cards = resumeData.projects
          .map((prj) => {
            const img = projectImagePaths.get(prj.id);
            const demo = sanitizeUrl(prj.demoUrl);
            const repo = sanitizeUrl(prj.repoUrl);
            return `<article class="subcard project-card">
              ${img ? `<img class="cover" src="${img}" alt="${escapeHtml(prj.name)}" />` : ""}
              <div class="row-between">
                <h3>${escapeHtml(prj.name)}</h3>
                <span class="meta">${escapeHtml(prj.period)}</span>
              </div>
              <p>${escapeHtml(prj.description)}</p>
              <div class="tags">${prj.techStack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
              <div class="links">
                ${demo ? `<a href="${escapeHtml(demo)}" target="_blank" rel="noopener noreferrer">Демо ↗</a>` : ""}
                ${repo ? `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer">Код ↗</a>` : ""}
              </div>
            </article>`;
          })
          .join("");
        return `<section id="projects" class="card reveal"><h2>Галерея проектов</h2><div class="grid-2">${cards}</div></section>`;
      }
      if (sec === "skills" && resumeData.skills.length > 0) {
        return `<section id="skills" class="card reveal">
          <h2>Навыки</h2>
          <div class="tags">${resumeData.skills.map((s) => `<span class="tag">${escapeHtml(s.name)}</span>`).join("")}</div>
        </section>`;
      }
      if (sec === "education" && resumeData.education.length > 0) {
        const edus = resumeData.education
          .map(
            (e) =>
              `<p><strong>${escapeHtml(e.institution)}</strong> — ${escapeHtml(e.degree)}, ${escapeHtml(e.field)} (${escapeHtml(e.startDate)}–${escapeHtml(e.endDate)})</p>`,
          )
          .join("");
        return `<section id="education" class="card reveal"><h2>Образование</h2>${edus}</section>`;
      }
      if (sec === "contact") {
        return `<section id="contact" class="card reveal contact-box">
          <h2>Контакты</h2>
          <div class="links">
            ${resumeData.personal.email ? `<a href="mailto:${escapeHtml(resumeData.personal.email)}">${escapeHtml(resumeData.personal.email)}</a>` : ""}
            ${resumeData.personal.phone ? `<span>${escapeHtml(resumeData.personal.phone)}</span>` : ""}
            ${resumeData.personal.telegram ? `<span>Telegram: ${escapeHtml(resumeData.personal.telegram)}</span>` : ""}
          </div>
        </section>`;
      }
      return "";
    })
    .join("\n");

  const html = `<!doctype html>
<html lang="ru" data-theme="${config.themeMode}" data-template="${config.templateId}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${fullName} — Портфолио</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="container row-between">
      <strong>${fullName}</strong>
      <div class="links">
        <a href="#projects">Проекты</a>
        <a href="#contact">Контакты</a>
        <button type="button" id="theme-toggle" class="btn-outline">Тема</button>
      </div>
    </div>
  </header>
  <main class="container main-stack">
    ${sectionsHtml}
  </main>
  <script src="script.js"></script>
</body>
</html>`;

  const css = `:root {
  --bg: #faf9f6;
  --surface: #ffffff;
  --muted: #f3f1ec;
  --border: #e5e2da;
  --text: #14171f;
  --text-muted: #5a6070;
  --accent: ${palette.accent};
}
[data-theme="dark"] {
  --bg: #0d1117;
  --surface: #151b23;
  --muted: #1c232e;
  --border: #28303d;
  --text: #f3f4f6;
  --text-muted: #9ca3af;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.55;
}
.container { max-width: 980px; margin: 0 auto; padding: 0 20px; }
.topbar { position: sticky; top: 0; background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 0; z-index: 10; }
.main-stack { display: flex; flex-direction: column; gap: 20px; padding: 28px 20px 56px; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
.subcard { background: var(--muted); border: 1px solid var(--border); border-radius: 10px; padding: 14px; }
.hero-grid { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.avatar { width: 144px; height: 144px; border-radius: 16px; object-fit: cover; border: 1px solid var(--border); }
.cover { width: 100%; height: 170px; object-fit: cover; border-radius: 8px; margin-bottom: 10px; }
.row-between { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.stack { display: flex; flex-direction: column; gap: 12px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
.pill { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: color-mix(in srgb, var(--accent) 15%, transparent); color: var(--accent); }
.subtitle { color: var(--text-muted); font-size: 17px; }
.meta { color: var(--text-muted); font-size: 13px; }
.accent { color: var(--accent); }
.tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.tag { background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 4px 9px; font-size: 12px; }
.links { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; font-size: 13px; }
.links a { color: var(--accent); text-decoration: none; font-weight: 600; }
.actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-top: 12px; }
.btn-primary { background: var(--accent); color: #fff; border: 0; border-radius: 8px; padding: 10px 16px; font-weight: 600; cursor: pointer; }
.btn-outline { background: transparent; color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 6px 12px; cursor: pointer; }
.reveal { opacity: ${config.animationLevel === "none" ? "1" : "0"}; transform: ${config.animationLevel === "none" ? "none" : "translateY(10px)"}; transition: opacity 0.35s ease, transform 0.35s ease; }
.reveal.is-visible { opacity: 1; transform: none; }
[data-template="tech-showcase"] h2 { font-family: ui-monospace, SFMono-Regular, monospace; color: var(--accent); }
[data-template="minimal-monograph"] .container { max-width: 740px; }
@media print { .topbar, .btn-primary, .btn-outline { display: none; } }`;

  const js = `(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem("portfolio-theme");
  if (saved === "light" || saved === "dark") root.dataset.theme = saved;

  const toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("portfolio-theme", next);
    });
  }

  const printBtn = document.getElementById("print-resume-btn");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  const els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("is-visible"); });
    }, { threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add("is-visible"));
  }
})();`;

  zip.file("index.html", html);
  zip.file("styles.css", css);
  zip.file("script.js", js);
  zip.file(
    "README.txt",
    `ResumeCraft AI — автономный сайт портфолио.\nОткройте index.html в браузере или загрузите содержимое архива на Netlify / Vercel / GitHub Pages.`,
  );

  const blob = await zip.generateAsync({ type: "blob" });
  return { blob, filename: `portfolio-${slug}.zip` };
}
