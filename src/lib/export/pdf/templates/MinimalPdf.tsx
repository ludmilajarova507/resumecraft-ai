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

export function MinimalPdf({ data, style }: PdfTemplateProps) {
  const fonts = resolvePdfFontFamilies(style.fontPair);
  const pad = mmToPt(style.pageMarginMm);
  const basePt = style.fontSizePt;
  const gap = Math.round(style.sectionGapPx * 0.85);
  const photo = sanitizePdfImageSrc(data.personal.photoDataUrl);
  const contacts = formatPdfContacts(data);
  const sections = getVisiblePdfSections(data);

  const renderRight = (key: SectionKey) => {
    switch (key) {
      case "summary":
        return <Text>{data.summary}</Text>;
      case "experience":
        return (
          <View style={{ gap: 8 }}>
            {data.experience.map((exp) => (
              <View key={exp.id} wrap={false}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>{exp.position}</Text>
                  <Text style={{ fontSize: basePt - 1.2, opacity: 0.65 }}>
                    {exp.startDate} — {exp.isCurrent ? "н.в." : exp.endDate}
                  </Text>
                </View>
                <Text style={{ color: style.accentColor, fontWeight: 600, marginBottom: 3 }}>
                  {exp.company}
                  {exp.location ? `, ${exp.location}` : ""}
                </Text>
                {exp.bullets.map((b) => (
                  <Text key={b.id} style={{ marginBottom: 2 }}>
                    — {b.text}
                  </Text>
                ))}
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
                  <Text style={{ fontWeight: 700 }}>{prj.name}</Text>
                  <Text style={{ fontSize: basePt - 1, opacity: 0.65 }}>{prj.period}</Text>
                </View>
                <Text style={{ marginTop: 2 }}>{prj.description}</Text>
              </View>
            ))}
          </View>
        );
      case "skills":
        return (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
            {data.skills.map((s) => (
              <Text
                key={s.id}
                style={{
                  borderWidth: 1,
                  borderColor: "#D1D5DB",
                  borderRadius: 3,
                  paddingHorizontal: 5,
                  paddingVertical: 2,
                  fontSize: basePt - 1,
                }}
              >
                {s.name}
              </Text>
            ))}
          </View>
        );
      case "education":
        return (
          <View style={{ gap: 4 }}>
            {data.education.map((edu) => (
              <View key={edu.id}>
                <Text style={{ fontWeight: 700 }}>{edu.institution}</Text>
                <Text style={{ opacity: 0.8 }}>
                  {edu.degree} • {edu.field} ({edu.startDate}–{edu.endDate})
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
                {c.name} — {c.provider}, {c.year}
              </Text>
            ))}
          </View>
        );
      case "languages":
        return (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {data.languages.map((l) => (
              <Text key={l.id}>
                {l.name} ({l.level})
              </Text>
            ))}
          </View>
        );
      case "recommendations":
        return (
          <View style={{ gap: 5 }}>
            {data.recommendations.map((r) => (
              <View key={r.id} wrap={false}>
                <Text>«{r.text}»</Text>
                <Text style={{ fontSize: basePt - 1, opacity: 0.7 }}>
                  {r.author} • {r.position}, {r.company}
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
            borderBottomWidth: 1,
            borderBottomColor: "#E5E7EB",
            paddingBottom: 12,
            marginBottom: gap + 4,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: fonts.heading,
                  fontSize: basePt * 2.05,
                  fontWeight: 700,
                }}
              >
                {data.personal.fullName || "Имя и Фамилия"}
              </Text>
              <Text style={{ fontSize: basePt * 1.05, opacity: 0.75, marginTop: 4 }}>
                {data.targetRole}
              </Text>
            </View>
            {photo && (
              <Image
                src={photo}
                style={{ width: 48, height: 48, borderRadius: 24, objectFit: "cover" }}
              />
            )}
          </View>
          <Text style={{ fontSize: basePt - 1.4, opacity: 0.65, marginTop: 6 }}>
            {contacts.join("   •   ")}
          </Text>
        </View>

        <View style={{ gap }}>
          {sections.map((key) => (
            <View key={key} style={{ flexDirection: "row", gap: 16 }}>
              <Text
                minPresenceAhead={40}
                style={{
                  width: 110,
                  fontFamily: fonts.heading,
                  fontSize: basePt - 1.2,
                  fontWeight: 700,
                  color: style.accentColor,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                {getPdfSectionTitle(data, key)}
              </Text>
              <View style={{ flex: 1 }}>{renderRight(key)}</View>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
