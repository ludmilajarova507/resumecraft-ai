import { NextResponse } from "next/server";
import { getPublishedPortfolioBySlug } from "@/lib/db/portfolio-repo";

export const runtime = "nodejs";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const record = await getPublishedPortfolioBySlug(slug);
  if (!record) {
    return NextResponse.json({ error: "Портфолио не найдено." }, { status: 404 });
  }

  const data = record.resumeSnapshot;
  const style = record.styleConfig;
  const expHtml = data.experience
    .map(
      (exp) => `
      <div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;">
          <span>${esc(exp.position)} — <span style="color:${esc(style.accentColor)}">${esc(exp.company)}</span></span>
          <span style="font-size:12px;color:#666;">${esc(exp.startDate)} — ${exp.isCurrent ? "по наст. время" : esc(exp.endDate)}</span>
        </div>
        <ul style="margin:6px 0 0 18px;padding:0;">
          ${exp.bullets.map((b) => `<li style="margin-bottom:4px;">${esc(b.text)}</li>`).join("")}
        </ul>
      </div>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>${esc(data.personal.fullName)} — Резюме A4</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: system-ui, -apple-system, sans-serif; color: ${esc(style.textColor)}; background: #fff; margin: 0; padding: 24px; line-height: 1.45; }
    .sheet { max-width: 794px; margin: 0 auto; }
    .toolbar { max-width: 794px; margin: 0 auto 16px; display: flex; justify-content: flex-end; }
    .btn { background: ${esc(style.accentColor)}; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; font-weight: 600; cursor: pointer; }
    h1 { margin: 0 0 4px; font-size: 26px; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: ${esc(style.accentColor)}; border-bottom: 1px solid #ddd; padding-bottom: 4px; margin: 18px 0 8px; }
    @media print { .toolbar { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="toolbar"><button class="btn" onclick="window.print()">Сохранить в PDF / Печать</button></div>
  <div class="sheet">
    <h1>${esc(data.personal.fullName)}</h1>
    <div style="font-weight:600;color:${esc(style.accentColor)};">${esc(data.targetRole)}</div>
    <div style="font-size:13px;color:#555;margin-top:6px;">${[data.personal.city, data.personal.phone, data.personal.email, data.personal.telegram].filter((v): v is string => Boolean(v)).map(esc).join(" • ")}</div>
    ${data.summary ? `<h2>О себе</h2><p>${esc(data.summary)}</p>` : ""}
    ${data.experience.length > 0 ? `<h2>Опыт работы</h2>${expHtml}` : ""}
    ${data.skills.length > 0 ? `<h2>Навыки</h2><p>${data.skills.map((s) => esc(s.name)).join(" • ")}</p>` : ""}
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
