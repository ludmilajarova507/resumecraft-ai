import "server-only";
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import {
  formatPdfContacts,
  getPdfCustomSection,
  getPdfSectionTitle,
  getVisiblePdfSections,
} from "@/lib/export/pdf/fonts";
import type { ResumeData, ResumeStyleConfig, SectionKey } from "@/lib/types/resume";

function toDocxHex(hex: string, fallback = "1D4ED8"): string {
  const clean = hex.replace(/^#/, "").trim();
  return /^[0-9a-fA-F]{6}$/.test(clean) ? clean.toUpperCase() : fallback;
}

function decodePhotoForDocx(
  dataUrl?: string,
): { buffer: Buffer; type: "jpg" | "png" } | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
  if (!match) return null;
  const type = match[1].toLowerCase() === "png" ? "png" : "jpg";
  return { buffer: Buffer.from(match[2], "base64"), type };
}

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
} as const;

export async function renderResumeDocxBuffer(
  data: ResumeData,
  style: ResumeStyleConfig,
): Promise<Buffer> {
  const accentHex = toDocxHex(style.accentColor, "1D4ED8");
  const textHex = toDocxHex(style.textColor, "14171F");
  const fontName =
    style.fontPair === "ptserif-inter"
      ? "Georgia"
      : style.fontPair === "ibmplex-mono" || style.fontPair === "inter-mono"
        ? "Calibri"
        : "Segoe UI";

  const baseHalfPt = Math.round(style.fontSizePt * 2);
  const marginTwips = Math.round(style.pageMarginMm * 56.69);
  const contacts = formatPdfContacts(data);
  const visibleSections = getVisiblePdfSections(data);
  const photo = decodePhotoForDocx(data.personal.photoDataUrl);

  const buildSectionParagraphs = (
    key: SectionKey,
    colorOverride?: string,
  ): Paragraph[] => {
    const fg = colorOverride ?? textHex;
    const headingColor = colorOverride ?? accentHex;
    const title = getPdfSectionTitle(data, key);

    const out: Paragraph[] = [
      new Paragraph({
        keepNext: true,
        spacing: { before: 180, after: 70 },
        border: colorOverride
          ? undefined
          : {
              bottom: {
                style: BorderStyle.SINGLE,
                size: 6,
                color: accentHex,
              },
            },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            bold: true,
            font: fontName,
            size: baseHalfPt,
            color: headingColor,
          }),
        ],
      }),
    ];

    switch (key) {
      case "summary":
        out.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: data.summary,
                font: fontName,
                size: baseHalfPt,
                color: fg,
              }),
            ],
          }),
        );
        break;
      case "experience":
        for (const exp of data.experience) {
          out.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 90, after: 30 },
              children: [
                new TextRun({
                  text: `${exp.position} — `,
                  bold: true,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
                new TextRun({
                  text: exp.company,
                  bold: true,
                  font: fontName,
                  size: baseHalfPt,
                  color: headingColor,
                }),
                new TextRun({
                  text: `   (${exp.startDate} — ${exp.isCurrent ? "по наст. время" : exp.endDate})`,
                  font: fontName,
                  size: baseHalfPt - 2,
                  color: colorOverride ?? "6B7280",
                }),
              ],
            }),
          );
          for (const b of exp.bullets) {
            out.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 30 },
                children: [
                  new TextRun({
                    text: b.text,
                    font: fontName,
                    size: baseHalfPt,
                    color: fg,
                  }),
                ],
              }),
            );
          }
        }
        break;
      case "projects":
        for (const prj of data.projects) {
          out.push(
            new Paragraph({
              keepNext: true,
              spacing: { before: 80, after: 20 },
              children: [
                new TextRun({
                  text: prj.name,
                  bold: true,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
                new TextRun({
                  text: prj.period ? ` (${prj.period})` : "",
                  font: fontName,
                  size: baseHalfPt - 2,
                  color: colorOverride ?? "6B7280",
                }),
              ],
            }),
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: `${prj.description}${prj.techStack.length ? ` [${prj.techStack.join(", ")}]` : ""}`,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
              ],
            }),
          );
        }
        break;
      case "skills":
        out.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: data.skills.map((s) => s.name).join(" • "),
                font: fontName,
                size: baseHalfPt,
                color: fg,
              }),
            ],
          }),
        );
        break;
      case "education":
        for (const edu of data.education) {
          out.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: edu.institution,
                  bold: true,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
                new TextRun({
                  text: ` — ${edu.degree}, ${edu.field} (${edu.startDate}–${edu.endDate})`,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
              ],
            }),
          );
        }
        break;
      case "courses":
        for (const c of data.courses) {
          out.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 30 },
              children: [
                new TextRun({
                  text: `${c.name} — ${c.provider} (${c.year})`,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
              ],
            }),
          );
        }
        break;
      case "languages":
        out.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: data.languages.map((l) => `${l.name}: ${l.level}`).join("  •  "),
                font: fontName,
                size: baseHalfPt,
                color: fg,
              }),
            ],
          }),
        );
        break;
      case "recommendations":
        for (const r of data.recommendations) {
          out.push(
            new Paragraph({
              spacing: { after: 50 },
              children: [
                new TextRun({
                  text: `«${r.text}» — ${r.author}, ${r.position} (${r.company})`,
                  italics: true,
                  font: fontName,
                  size: baseHalfPt,
                  color: fg,
                }),
              ],
            }),
          );
        }
        break;
      default: {
        const custom = getPdfCustomSection(data, key);
        if (custom) {
          for (const item of custom.items) {
            out.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: `${item.heading}: `,
                    bold: true,
                    font: fontName,
                    size: baseHalfPt,
                    color: fg,
                  }),
                  new TextRun({
                    text: item.description,
                    font: fontName,
                    size: baseHalfPt,
                    color: fg,
                  }),
                ],
              }),
            );
          }
        }
      }
    }

    return out;
  };

  const children: (Paragraph | Table)[] = [];

  if (style.templateId === "corporate" || style.templateId === "creative") {
    const headerCells: TableCell[] = [
      new TableCell({
        width: { size: photo ? 80 : 100, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, color: "auto", fill: accentHex },
        margins: { top: 180, bottom: 180, left: 220, right: 160 },
        children: [
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: data.personal.fullName || "Имя и Фамилия",
                bold: true,
                font: fontName,
                size: baseHalfPt + 16,
                color: "FFFFFF",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: data.targetRole || "",
                bold: true,
                font: fontName,
                size: baseHalfPt + 2,
                color: "FFFFFF",
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: contacts.join("  •  "),
                font: fontName,
                size: baseHalfPt - 2,
                color: "F3F4F6",
              }),
            ],
          }),
        ],
      }),
    ];

    if (photo) {
      headerCells.push(
        new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, color: "auto", fill: accentHex },
          margins: { top: 140, bottom: 140, left: 80, right: 180 },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new ImageRun({
                  data: photo.buffer,
                  type: photo.type,
                  transformation: { width: 68, height: 68 },
                }),
              ],
            }),
          ],
        }),
      );
    }

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        rows: [new TableRow({ children: headerCells })],
      }),
    );

    const sideSet = new Set<SectionKey>([
      "skills",
      "education",
      "courses",
      "languages",
    ]);
    const mainParagraphs = visibleSections
      .filter((k) => !sideSet.has(k))
      .flatMap((k) => buildSectionParagraphs(k));
    const sideParagraphs = visibleSections
      .filter((k) => sideSet.has(k))
      .flatMap((k) => buildSectionParagraphs(k));

    children.push(
      new Paragraph({ spacing: { after: 80 }, children: [] }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 66, type: WidthType.PERCENTAGE },
                margins: { right: 180 },
                children: mainParagraphs.length ? mainParagraphs : [new Paragraph("")],
              }),
              new TableCell({
                width: { size: 34, type: WidthType.PERCENTAGE },
                margins: { left: 160 },
                children: sideParagraphs.length ? sideParagraphs : [new Paragraph("")],
              }),
            ],
          }),
        ],
      }),
    );
  } else {
    const headerRowCells: TableCell[] = [
      new TableCell({
        width: { size: photo ? 82 : 100, type: WidthType.PERCENTAGE },
        children: [
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: data.personal.fullName || "Имя и Фамилия",
                bold: true,
                font: fontName,
                size: baseHalfPt + 16,
                color: textHex,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({
                text: `${data.targetRole || ""}${data.salaryExpectation ? ` • ${data.salaryExpectation}` : ""}`,
                bold: true,
                font: fontName,
                size: baseHalfPt + 2,
                color: accentHex,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: contacts.join("  •  "),
                font: fontName,
                size: baseHalfPt - 2,
                color: "596070",
              }),
            ],
          }),
        ],
      }),
    ];

    if (photo) {
      headerRowCells.push(
        new TableCell({
          width: { size: 18, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new ImageRun({
                  data: photo.buffer,
                  type: photo.type,
                  transformation: { width: 66, height: 66 },
                }),
              ],
            }),
          ],
        }),
      );
    }

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        rows: [new TableRow({ children: headerRowCells })],
      }),
    );

    for (const key of visibleSections) {
      children.push(...buildSectionParagraphs(key));
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: {
              top: marginTwips,
              bottom: marginTwips,
              left: marginTwips,
              right: marginTwips,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
