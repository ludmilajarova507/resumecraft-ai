import React from "react";
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type { ResumeData, ResumeStyleConfig, SectionKey } from "@/lib/types/resume";
import {
  formatPdfContacts,
  getPdfCustomSection,
  getPdfSectionTitle,
  getVisiblePdfSections,
  mmToPt,
  resolvePdfFontFamilies,
  sanitizePdfImageSrc,
} from "../fonts";

export interface PdfTemplateProps {
  data: ResumeData;
  style: ResumeStyleConfig;
}

export function ClassicPdf({ data, style }: PdfTemplateProps) {
  const fonts = resolvePdfFontFamilies(style.fontPair);
  const pad = mmToPt(style.pageMarginMm);
  const basePt = style.fontSizePt;
  const gap = Math.round(style.sectionGapPx * 0.75);
  const photo = sanitizePdfImageSrc(data.personal.photoDataUrl);
  const contacts = formatPdfContacts(data);
  const sections = getVisiblePdfSections(data);

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return <Text>{data.summary}</Text>;
      case "experience":
        return (
          <View style={{ gap: 8 }}>
            {data.experience.map((exp) => (
              <View key={exp.id} wrap={false}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <Text style={{ fontWeight: 700, flex: 1 }}>
                    {exp.position} —{" "}
                    <Text style={{ color: style.accentColor }}>{exp.company}</Text>
                  </Text>
                  <Text style={{ fontSize: basePt - 1, opacity: 0.7 }}>
                    {exp.startDate} — {exp.isCurrent ? "по наст. время" : exp.endDate}
                  </Text>
                </View>
                <View style={{ marginTop: 3, gap: 2 }}>
                  {exp.bullets.map((b) => (
                    <Text key={b.id} style={{ paddingLeft: 8 }}>
                      • {b.text}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View style={{ gap: 6 }}>
            {data.projects.map((prj) => (
              <View key={prj.id} wrap={false}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>
                    {prj.name}
                    {prj.role ? ` (${prj.role})` : ""}
                  </Text>
                  <Text style={{ fontSize: basePt - 1, opacity: 0.7 }}>{prj.period}</Text>
                </View>
                <Text style={{ marginTop: 2 }}>{prj.description}</Text>
                {prj.techStack.length > 0 && (
                  <Text style={{ fontSize: basePt - 1, opacity: 0.75, marginTop: 2 }}>
                    Стек: {prj.techStack.join(", ")}
                  </Text>
                )}
              </View>
            ))}
          </View>
        );
      case "skills":
        return <Text>{data.skills.map((s) => s.name).join(" • ")}</Text>;
      case "education":
        return (
          <View style={{ gap: 4 }}>
            {data.education.map((edu) => (
              <View key={edu.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 700 }}>{edu.institution}</Text> — {edu.degree},{" "}
                  {edu.field}
                </Text>
                <Text style={{ fontSize: basePt - 1, opacity: 0.7 }}>
                  {edu.startDate}–{edu.endDate}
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
              <Text key={l.id}>
                <Text style={{ fontWeight: 700 }}>{l.name}:</Text> {l.level}
              </Text>
            ))}
          </View>
        );
      case "recommendations":
        return (
          <View style={{ gap: 6 }}>
            {data.recommendations.map((r) => (
              <View
                key={r.id}
                wrap={false}
                style={{ borderLeftWidth: 2, borderLeftColor: style.accentColor, paddingLeft: 8 }}
              >
                <Text>«{r.text}»</Text>
                <Text style={{ fontSize: basePt - 1, opacity: 0.75, marginTop: 2 }}>
                  — {r.author}, {r.position} ({r.company})
                </Text>
              </View>
            ))}
          </View>
        );
      default: {
        const custom = getPdfCustomSection(data, key);
        if (!custom) return null;
        return (
          <View style={{ gap: 5 }}>
            {custom.items.map((item) => (
              <View key={item.id} wrap={false}>
                <Text style={{ fontWeight: 700 }}>
                  {item.heading}
                  {item.period ? ` (${item.period})` : ""}
                </Text>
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
          padding: pad,
          backgroundColor: style.backgroundColor,
          color: style.textColor,
          fontFamily: fonts.body,
          fontSize: basePt,
          lineHeight: style.lineHeight,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            borderBottomWidth: 2,
            borderBottomColor: style.accentColor,
            paddingBottom: 10,
            marginBottom: gap,
            gap: 12,
          }}
        >
          <View style={{ flex: 1 }}>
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
                fontSize: basePt * 1.12,
                fontWeight: 700,
                color: style.accentColor,
                marginTop: 3,
              }}
            >
              {data.targetRole}
              {data.salaryExpectation ? ` • ${data.salaryExpectation}` : ""}
            </Text>
            <Text style={{ fontSize: basePt - 1.2, opacity: 0.8, marginTop: 5 }}>
              {contacts.join("  •  ")}
            </Text>
          </View>
          {photo && (
            <Image
              src={photo}
              style={{
                width: 58,
                height: 58,
                borderRadius: 4,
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
                  fontFamily: fonts.heading,
                  fontSize: basePt,
                  fontWeight: 700,
                  color: style.accentColor,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  borderBottomWidth: 1,
                  borderBottomColor: "#D1D5DB",
                  paddingBottom: 3,
                  marginBottom: 6,
                }}
              >
                {getPdfSectionTitle(data, key)}
              </Text>
              {renderSection(key)}
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
