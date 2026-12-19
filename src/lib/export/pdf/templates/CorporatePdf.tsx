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

const SIDE_KEYS = new Set<SectionKey>([
  "skills",
  "education",
  "courses",
  "languages",
  "recommendations",
]);

export function CorporatePdf({ data, style }: PdfTemplateProps) {
  const fonts = resolvePdfFontFamilies(style.fontPair);
  const pad = mmToPt(style.pageMarginMm);
  const basePt = style.fontSizePt;
  const gap = Math.round(style.sectionGapPx * 0.75);
  const photo = sanitizePdfImageSrc(data.personal.photoDataUrl);
  const contacts = formatPdfContacts(data);
  const visible = getVisiblePdfSections(data);
  const mainKeys = visible.filter((k) => !SIDE_KEYS.has(k));
  const sideKeys = visible.filter((k) => SIDE_KEYS.has(k));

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
        }}
      >
        <View
          style={{
            backgroundColor: style.accentColor,
            color: "#FFFFFF",
            paddingHorizontal: pad,
            paddingVertical: Math.max(18, pad - 6),
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          }}
        >
          {photo && (
            <Image
              src={photo}
              style={{
                width: 58,
                height: 58,
                borderRadius: 8,
                objectFit: "cover",
                borderWidth: 1.5,
                borderColor: "#FFFFFF",
              }}
            />
          )}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: fonts.heading,
                fontSize: basePt * 1.95,
                fontWeight: 700,
                lineHeight: 1.15,
              }}
            >
              {data.personal.fullName || "Имя и Фамилия"}
            </Text>
            <Text style={{ fontSize: basePt * 1.08, marginTop: 3, opacity: 0.92 }}>
              {data.targetRole}
              {data.salaryExpectation ? ` • ${data.salaryExpectation}` : ""}
            </Text>
            <Text style={{ fontSize: basePt - 1.4, marginTop: 5, opacity: 0.85 }}>
              {contacts.join("  •  ")}
            </Text>
          </View>
        </View>

        <View
          style={{
            padding: pad,
            flexDirection: "row",
            gap: 18,
            flex: 1,
          }}
        >
          <View style={{ flex: 1.85, gap }}>
            {mainKeys.map((key) => (
              <View key={key}>
                <Text
                  minPresenceAhead={40}
                  style={{
                    fontFamily: fonts.heading,
                    fontSize: basePt - 0.3,
                    fontWeight: 700,
                    color: style.accentColor,
                    textTransform: "uppercase",
                    letterSpacing: 0.7,
                    borderBottomWidth: 1.5,
                    borderBottomColor: style.accentColor,
                    paddingBottom: 2,
                    marginBottom: 6,
                  }}
                >
                  {getPdfSectionTitle(data, key)}
                </Text>

                {key === "summary" && <Text>{data.summary}</Text>}

                {key === "experience" && (
                  <View style={{ gap: 8 }}>
                    {data.experience.map((exp) => (
                      <View key={exp.id} wrap={false}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <Text style={{ fontWeight: 700, flex: 1 }}>{exp.position}</Text>
                          <Text style={{ fontSize: basePt - 1.2, opacity: 0.65 }}>
                            {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                          </Text>
                        </View>
                        <Text style={{ color: style.accentColor, fontWeight: 600, marginBottom: 2 }}>
                          {exp.company}
                          {exp.location ? ` • ${exp.location}` : ""}
                        </Text>
                        {exp.bullets.map((b) => (
                          <Text key={b.id} style={{ paddingLeft: 7, marginBottom: 1.5 }}>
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
                          backgroundColor: style.secondaryColor,
                          borderRadius: 4,
                          padding: 6,
                        }}
                      >
                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <Text style={{ fontWeight: 700 }}>{prj.name}</Text>
                          <Text style={{ fontSize: basePt - 1.2, opacity: 0.7 }}>{prj.period}</Text>
                        </View>
                        <Text style={{ marginTop: 2 }}>{prj.description}</Text>
                        {prj.techStack.length > 0 && (
                          <Text
                            style={{
                              fontSize: basePt - 1.3,
                              color: style.accentColor,
                              marginTop: 2,
                              fontWeight: 600,
                            }}
                          >
                            {prj.techStack.join(" • ")}
                          </Text>
                        )}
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

          <View
            style={{
              flex: 1,
              borderLeftWidth: 1,
              borderLeftColor: "#E5E7EB",
              paddingLeft: 14,
              gap,
            }}
          >
            {sideKeys.map((key) => (
              <View key={key}>
                <Text
                  minPresenceAhead={36}
                  style={{
                    fontFamily: fonts.heading,
                    fontSize: basePt - 0.6,
                    fontWeight: 700,
                    color: style.accentColor,
                    textTransform: "uppercase",
                    letterSpacing: 0.7,
                    marginBottom: 5,
                  }}
                >
                  {getPdfSectionTitle(data, key)}
                </Text>

                {key === "skills" && (
                  <View style={{ gap: 5 }}>
                    {data.skills.map((s) => (
                      <View key={s.id}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <Text style={{ fontSize: basePt - 0.8 }}>{s.name}</Text>
                          {s.level && (
                            <Text style={{ fontSize: basePt - 1.5, opacity: 0.6 }}>
                              {s.level}/5
                            </Text>
                          )}
                        </View>
                        {s.level && (
                          <View
                            style={{
                              height: 3.5,
                              backgroundColor: "#E5E7EB",
                              borderRadius: 2,
                              marginTop: 2,
                            }}
                          >
                            <View
                              style={{
                                height: 3.5,
                                width: `${(s.level / 5) * 100}%`,
                                backgroundColor: style.accentColor,
                                borderRadius: 2,
                              }}
                            />
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}

                {key === "education" && (
                  <View style={{ gap: 5 }}>
                    {data.education.map((edu) => (
                      <View key={edu.id}>
                        <Text style={{ fontWeight: 700, fontSize: basePt - 0.6 }}>
                          {edu.institution}
                        </Text>
                        <Text style={{ fontSize: basePt - 1 }}>
                          {edu.degree}, {edu.field}
                        </Text>
                        <Text style={{ fontSize: basePt - 1.5, opacity: 0.65 }}>
                          {edu.startDate} — {edu.endDate}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {key === "courses" && (
                  <View style={{ gap: 4 }}>
                    {data.courses.map((c) => (
                      <View key={c.id}>
                        <Text style={{ fontWeight: 600, fontSize: basePt - 0.8 }}>{c.name}</Text>
                        <Text style={{ fontSize: basePt - 1.4, opacity: 0.7 }}>
                          {c.provider} • {c.year}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {key === "languages" && (
                  <View style={{ gap: 3 }}>
                    {data.languages.map((l) => (
                      <View key={l.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                        <Text style={{ fontWeight: 600, fontSize: basePt - 0.8 }}>{l.name}</Text>
                        <Text style={{ fontSize: basePt - 1, opacity: 0.75 }}>{l.level}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {key === "recommendations" && (
                  <View style={{ gap: 5 }}>
                    {data.recommendations.map((r) => (
                      <View key={r.id} wrap={false}>
                        <Text style={{ fontSize: basePt - 1 }}>«{r.text}»</Text>
                        <Text style={{ fontWeight: 700, fontSize: basePt - 1.2, marginTop: 2 }}>
                          {r.author} ({r.company})
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
