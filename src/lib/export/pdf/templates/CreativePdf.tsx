import React from "react";
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type { SectionKey } from "@/lib/types/resume";
import {
  formatPdfContacts,
  getPdfCustomSection,
  getPdfSectionTitle,
  getVisiblePdfSections,
  mmToPt,
  resolvePdfFontFamilies,
  sanitizePdfImageSrc,
} from "../fonts";
import type { PdfTemplateProps } from "./ClassicPdf";

const SIDEBAR_KEYS = new Set<SectionKey>(["skills", "languages", "education", "courses"]);

export function CreativePdf({ data, style }: PdfTemplateProps) {
  const fonts = resolvePdfFontFamilies(style.fontPair);
  const pad = mmToPt(style.pageMarginMm);
  const basePt = style.fontSizePt;
  const gap = Math.round(style.sectionGapPx * 0.75);
  const photo = sanitizePdfImageSrc(data.personal.photoDataUrl);
  const contacts = formatPdfContacts(data);
  const visible = getVisiblePdfSections(data);
  const sideKeys = visible.filter((k) => SIDEBAR_KEYS.has(k));
  const mainKeys = visible.filter((k) => !SIDEBAR_KEYS.has(k));

  return (
    <Document title={data.personal.fullName || "Резюме"}>
      <Page
        size="A4"
        style={{
          backgroundColor: style.backgroundColor,
          color: style.textColor,
          fontFamily: fonts.body,
          fontSize: basePt,
          lineHeight: style.lineHeight,
          flexDirection: "row",
        }}
      >
        <View
          style={{
            width: "32%",
            backgroundColor: style.accentColor,
            color: "#FFFFFF",
            padding: Math.max(18, pad - 6),
            gap: 12,
          }}
        >
          {photo && (
            <Image
              src={photo}
              style={{
                width: 74,
                height: 74,
                borderRadius: 37,
                alignSelf: "center",
                objectFit: "cover",
                borderWidth: 2,
                borderColor: "#FFFFFF",
              }}
            />
          )}

          <View>
            <Text
              style={{
                fontSize: basePt - 1.2,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
                opacity: 0.8,
                marginBottom: 4,
              }}
            >
              Контакты
            </Text>
            <View style={{ gap: 2.5 }}>
              {contacts.map((c, i) => (
                <Text key={i} style={{ fontSize: basePt - 1.2 }}>
                  {c}
                </Text>
              ))}
            </View>
          </View>

          {sideKeys.map((key) => (
            <View key={key}>
              <Text
                style={{
                  fontSize: basePt - 1.2,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  opacity: 0.8,
                  marginBottom: 4,
                }}
              >
                {getPdfSectionTitle(data, key)}
              </Text>

              {key === "skills" && (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
                  {data.skills.map((s) => (
                    <Text
                      key={s.id}
                      style={{
                        backgroundColor: "rgba(255,255,255,0.18)",
                        borderRadius: 3,
                        paddingHorizontal: 5,
                        paddingVertical: 2,
                        fontSize: basePt - 1.3,
                      }}
                    >
                      {s.name}
                    </Text>
                  ))}
                </View>
              )}

              {key === "languages" && (
                <View style={{ gap: 3 }}>
                  {data.languages.map((l) => (
                    <View key={l.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={{ fontSize: basePt - 1 }}>{l.name}</Text>
                      <Text style={{ fontSize: basePt - 1.2, opacity: 0.8 }}>{l.level}</Text>
                    </View>
                  ))}
                </View>
              )}

              {key === "education" && (
                <View style={{ gap: 5 }}>
                  {data.education.map((edu) => (
                    <View key={edu.id}>
                      <Text style={{ fontWeight: 700, fontSize: basePt - 1 }}>{edu.institution}</Text>
                      <Text style={{ fontSize: basePt - 1.3, opacity: 0.9 }}>{edu.field}</Text>
                      <Text style={{ fontSize: basePt - 1.6, opacity: 0.75 }}>
                        {edu.startDate}–{edu.endDate}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {key === "courses" && (
                <View style={{ gap: 4 }}>
                  {data.courses.map((c) => (
                    <View key={c.id}>
                      <Text style={{ fontWeight: 600, fontSize: basePt - 1 }}>{c.name}</Text>
                      <Text style={{ fontSize: basePt - 1.5, opacity: 0.8 }}>
                        {c.provider}, {c.year}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={{ flex: 1, padding: pad, gap }}>
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
              paddingBottom: 8,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.heading,
                fontSize: basePt * 2,
                fontWeight: 700,
                lineHeight: 1.15,
              }}
            >
              {data.personal.fullName || "Имя и Фамилия"}
            </Text>
            <Text
              style={{
                fontSize: basePt * 1.1,
                fontWeight: 700,
                color: style.accentColor,
                marginTop: 3,
              }}
            >
              {data.targetRole}
            </Text>
          </View>

          {mainKeys.map((key) => (
            <View key={key}>
              <Text
                minPresenceAhead={40}
                style={{
                  fontFamily: fonts.heading,
                  fontSize: basePt - 0.2,
                  fontWeight: 700,
                  color: style.accentColor,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  marginBottom: 5,
                }}
              >
                {getPdfSectionTitle(data, key)}
              </Text>

              {key === "summary" && <Text>{data.summary}</Text>}

              {key === "experience" && (
                <View
                  style={{
                    borderLeftWidth: 1.5,
                    borderLeftColor: style.accentColor,
                    paddingLeft: 10,
                    gap: 8,
                  }}
                >
                  {data.experience.map((exp) => (
                    <View key={exp.id} wrap={false}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontWeight: 700, flex: 1 }}>{exp.position}</Text>
                        <Text style={{ fontSize: basePt - 1.3, opacity: 0.65 }}>
                          {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                        </Text>
                      </View>
                      <Text style={{ fontWeight: 600, opacity: 0.78, marginBottom: 2 }}>
                        {exp.company}
                      </Text>
                      {exp.bullets.map((b) => (
                        <Text key={b.id} style={{ paddingLeft: 6, marginBottom: 1.5 }}>
                          • {b.text}
                        </Text>
                      ))}
                    </View>
                  ))}
                </View>
              )}

              {key === "projects" && (
                <View style={{ gap: 6 }}>
                  {data.projects.map((prj) => (
                    <View
                      key={prj.id}
                      wrap={false}
                      style={{
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        borderRadius: 5,
                        padding: 6,
                      }}
                    >
                      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontWeight: 700 }}>{prj.name}</Text>
                        <Text style={{ fontSize: basePt - 1.3, opacity: 0.65 }}>{prj.period}</Text>
                      </View>
                      <Text style={{ marginTop: 2 }}>{prj.description}</Text>
                    </View>
                  ))}
                </View>
              )}

              {key === "recommendations" && (
                <View style={{ gap: 5 }}>
                  {data.recommendations.map((r) => (
                    <View
                      key={r.id}
                      wrap={false}
                      style={{ backgroundColor: style.secondaryColor, borderRadius: 4, padding: 6 }}
                    >
                      <Text>«{r.text}»</Text>
                      <Text style={{ fontWeight: 700, fontSize: basePt - 1, marginTop: 2 }}>
                        {r.author} • {r.company}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {key.startsWith("custom:") && (() => {
                const custom = getPdfCustomSection(data, key);
                if (!custom) return null;
                return (
                  <View style={{ gap: 5 }}>
                    {custom.items.map((item) => (
                      <View key={item.id}>
                        <Text style={{ fontWeight: 700 }}>{item.heading}</Text>
                        <Text>{item.description}</Text>
                      </View>
                    ))}
                  </View>
                );
              })()}
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
