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

export function TechPdf({ data, style }: PdfTemplateProps) {
  const fonts = resolvePdfFontFamilies(style.fontPair);
  const pad = mmToPt(style.pageMarginMm);
  const basePt = style.fontSizePt;
  const gap = Math.round(style.sectionGapPx * 0.72);
  const photo = sanitizePdfImageSrc(data.personal.photoDataUrl);
  const contacts = formatPdfContacts(data);
  const sections = getVisiblePdfSections(data);

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return <Text>{data.summary}</Text>;
      case "skills":
        return (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
            {data.skills.map((s) => (
              <Text
                key={s.id}
                style={{
                  fontFamily: fonts.mono,
                  fontSize: basePt - 1.3,
                  color: style.accentColor,
                  backgroundColor: style.secondaryColor,
                  borderWidth: 1,
                  borderColor: "#C7D2FE",
                  borderRadius: 3,
                  paddingHorizontal: 5,
                  paddingVertical: 2,
                }}
              >
                {s.name}
              </Text>
            ))}
          </View>
        );
      case "experience":
        return (
          <View style={{ gap: 7 }}>
            {data.experience.map((exp) => (
              <View
                key={exp.id}
                wrap={false}
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 4,
                  padding: 7,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700, flex: 1 }}>
                    {exp.position}{" "}
                    <Text style={{ color: style.accentColor }}>@ {exp.company}</Text>
                  </Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: basePt - 1.5, opacity: 0.7 }}>
                    {exp.startDate} → {exp.isCurrent ? "NOW" : exp.endDate}
                  </Text>
                </View>
                <View style={{ marginTop: 4, gap: 2 }}>
                  {exp.bullets.map((b) => (
                    <Text key={b.id}>
                      <Text style={{ fontFamily: fonts.mono, color: style.accentColor }}>&gt; </Text>
                      {b.text}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {data.projects.map((prj) => (
              <View
                key={prj.id}
                wrap={false}
                style={{
                  width: "48.8%",
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 4,
                  padding: 7,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>{prj.name}</Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: basePt - 1.6, opacity: 0.65 }}>
                    {prj.period}
                  </Text>
                </View>
                <Text style={{ fontSize: basePt - 0.6, marginTop: 3 }}>{prj.description}</Text>
                {prj.techStack.length > 0 && (
                  <Text
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: basePt - 1.8,
                      color: style.accentColor,
                      marginTop: 4,
                    }}
                  >
                    [{prj.techStack.join(", ")}]
                  </Text>
                )}
              </View>
            ))}
          </View>
        );
      case "education":
        return (
          <View style={{ gap: 4 }}>
            {data.education.map((edu) => (
              <View key={edu.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 700 }}>{edu.institution}</Text> • {edu.degree},{" "}
                  {edu.field}
                </Text>
                <Text style={{ fontFamily: fonts.mono, fontSize: basePt - 1.4, opacity: 0.65 }}>
                  {edu.startDate}-{edu.endDate}
                </Text>
              </View>
            ))}
          </View>
        );
      case "courses":
        return (
          <View style={{ gap: 3 }}>
            {data.courses.map((c) => (
              <Text key={c.id}>
                • {c.name} — {c.provider} ({c.year})
              </Text>
            ))}
          </View>
        );
      case "languages":
        return (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {data.languages.map((l) => (
              <Text key={l.id} style={{ fontFamily: fonts.mono, fontSize: basePt - 0.8 }}>
                {l.name}: {l.level}
              </Text>
            ))}
          </View>
        );
      case "recommendations":
        return (
          <View style={{ gap: 5 }}>
            {data.recommendations.map((r) => (
              <View
                key={r.id}
                wrap={false}
                style={{ borderLeftWidth: 2, borderLeftColor: style.accentColor, paddingLeft: 7 }}
              >
                <Text>«{r.text}»</Text>
                <Text style={{ fontSize: basePt - 1, opacity: 0.7 }}>
                  {r.author} • {r.company}
                </Text>
              </View>
            ))}
          </View>
        );
      default: {
        const custom = getPdfCustomSection(data, key);
        if (!custom) return null;
        return (
          <View style={{ gap: 4 }}>
            {custom.items.map((item) => (
              <View key={item.id}>
                <Text style={{ fontWeight: 700 }}>{item.heading}</Text>
                <Text>{item.description}</Text>
              </View>
            ))}
          </View>
        );
      }
    }
  };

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
        <View style={{ height: 5, backgroundColor: style.accentColor }} />
        <View style={{ padding: pad, flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              borderBottomWidth: 1,
              borderBottomColor: "#E5E7EB",
              paddingBottom: 9,
              marginBottom: gap,
              gap: 12,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: fonts.mono,
                  fontSize: basePt - 2,
                  opacity: 0.6,
                  textTransform: "uppercase",
                }}
              >
                {"// engineering resume"}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.heading,
                  fontSize: basePt * 1.9,
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {data.personal.fullName || "Имя и Фамилия"}
              </Text>
              <Text
                style={{
                  fontSize: basePt * 1.05,
                  fontWeight: 700,
                  color: style.accentColor,
                  marginTop: 2,
                }}
              >
                {data.targetRole}
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                {contacts.map((c, idx) => (
                  <Text
                    key={idx}
                    style={{
                      fontFamily: fonts.mono,
                      fontSize: basePt - 1.8,
                      borderWidth: 1,
                      borderColor: "#D1D5DB",
                      borderRadius: 3,
                      paddingHorizontal: 4,
                      paddingVertical: 1.5,
                    }}
                  >
                    {c}
                  </Text>
                ))}
              </View>
            </View>
            {photo && (
              <Image
                src={photo}
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 6,
                  objectFit: "cover",
                }}
              />
            )}
          </View>

          <View style={{ gap }}>
            {sections.map((key) => (
              <View key={key}>
                <Text
                  minPresenceAhead={40}
                  style={{
                    fontFamily: fonts.mono,
                    fontSize: basePt - 0.8,
                    fontWeight: 700,
                    color: style.accentColor,
                    textTransform: "uppercase",
                    letterSpacing: 0.7,
                    marginBottom: 5,
                  }}
                >
                  # {getPdfSectionTitle(data, key)}
                </Text>
                {renderSection(key)}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
