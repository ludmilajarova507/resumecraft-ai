import type { AiDiffChange } from "@/lib/types/ai";
import type { ResumeData } from "@/lib/types/resume";

export interface FlatResumeField {
  fieldPath: string;
  label: string;
  value: string;
}

export function extractFlatFields(data: ResumeData): FlatResumeField[] {
  const fields: FlatResumeField[] = [
    {
      fieldPath: "targetRole",
      label: "Желаемая должность",
      value: data.targetRole,
    },
    {
      fieldPath: "summary",
      label: "О себе / Summary",
      value: data.summary,
    },
  ];

  for (const exp of data.experience) {
    const companyLabel = exp.company || "компания";
    fields.push({
      fieldPath: `experience:${exp.id}.position`,
      label: `Опыт (${companyLabel}): должность`,
      value: exp.position,
    });
    exp.bullets.forEach((b, idx) => {
      fields.push({
        fieldPath: `experience:${exp.id}.bullet:${b.id}`,
        label: `Опыт (${companyLabel}): достижение ${idx + 1}`,
        value: b.text,
      });
    });
  }

  for (const prj of data.projects) {
    const prjName = prj.name || "проект";
    fields.push({
      fieldPath: `project:${prj.id}.name`,
      label: `Проект: название (${prjName})`,
      value: prj.name,
    });
    fields.push({
      fieldPath: `project:${prj.id}.description`,
      label: `Проект (${prjName}): описание`,
      value: prj.description,
    });
  }

  for (const edu of data.education) {
    const inst = edu.institution || "ВУЗ";
    fields.push({
      fieldPath: `education:${edu.id}.degree`,
      label: `Образование (${inst}): степень`,
      value: edu.degree,
    });
    fields.push({
      fieldPath: `education:${edu.id}.field`,
      label: `Образование (${inst}): специальность`,
      value: edu.field,
    });
  }

  for (const crs of data.courses) {
    fields.push({
      fieldPath: `course:${crs.id}.name`,
      label: "Курс / сертификат",
      value: crs.name,
    });
  }

  for (const sk of data.skills) {
    fields.push({
      fieldPath: `skill:${sk.id}.name`,
      label: `Навык (${sk.category})`,
      value: sk.name,
    });
  }

  for (const lng of data.languages) {
    fields.push({
      fieldPath: `language:${lng.id}.level`,
      label: `Язык (${lng.name}): уровень`,
      value: lng.level,
    });
  }

  for (const rec of data.recommendations) {
    fields.push({
      fieldPath: `recommendation:${rec.id}.text`,
      label: `Рекомендация (${rec.author || "автор"})`,
      value: rec.text,
    });
  }

  return fields;
}

export function buildSourceTextCorpus(data: ResumeData): string {
  const parts: string[] = [
    data.personal.fullName,
    data.personal.city,
    data.personal.workFormat,
    data.targetRole,
    data.salaryExpectation ?? "",
    data.summary,
  ];

  for (const exp of data.experience) {
    parts.push(exp.company, exp.position, exp.location ?? "", exp.startDate, exp.endDate);
    for (const b of exp.bullets) parts.push(b.text);
  }
  for (const prj of data.projects) {
    parts.push(prj.name, prj.role, prj.period, prj.description, prj.techStack.join(" "));
  }
  for (const edu of data.education) {
    parts.push(edu.institution, edu.degree, edu.field, edu.startDate, edu.endDate);
  }
  for (const crs of data.courses) {
    parts.push(crs.name, crs.provider, crs.year);
  }
  for (const sk of data.skills) {
    parts.push(sk.name, sk.category);
  }
  for (const lng of data.languages) {
    parts.push(lng.name, lng.level);
  }
  for (const rec of data.recommendations) {
    parts.push(rec.author, rec.position, rec.company, rec.text);
  }

  return parts.filter(Boolean).join(" \n ");
}

export function applyDiffChangesToResume(
  prev: ResumeData,
  acceptedChanges: AiDiffChange[],
): ResumeData {
  const next: ResumeData = JSON.parse(JSON.stringify(prev)) as ResumeData;

  for (const change of acceptedChanges) {
    const path = change.fieldPath;
    if (path === "targetRole") {
      next.targetRole = change.after;
      continue;
    }
    if (path === "summary") {
      next.summary = change.after;
      continue;
    }
    if (path.startsWith("experience:")) {
      const rest = path.slice("experience:".length);
      const bulletMarker = ".bullet:";
      if (rest.includes(bulletMarker)) {
        const [expId, bulletId] = rest.split(bulletMarker);
        const exp = next.experience.find((e) => e.id === expId);
        const bullet = exp?.bullets.find((b) => b.id === bulletId);
        if (bullet) bullet.text = change.after;
      } else if (rest.endsWith(".position")) {
        const expId = rest.slice(0, -".position".length);
        const exp = next.experience.find((e) => e.id === expId);
        if (exp) exp.position = change.after;
      }
      continue;
    }
    if (path.startsWith("project:")) {
      const rest = path.slice("project:".length);
      if (rest.endsWith(".name")) {
        const id = rest.slice(0, -".name".length);
        const prj = next.projects.find((p) => p.id === id);
        if (prj) prj.name = change.after;
      } else if (rest.endsWith(".description")) {
        const id = rest.slice(0, -".description".length);
        const prj = next.projects.find((p) => p.id === id);
        if (prj) prj.description = change.after;
      }
      continue;
    }
    if (path.startsWith("education:")) {
      const rest = path.slice("education:".length);
      if (rest.endsWith(".degree")) {
        const id = rest.slice(0, -".degree".length);
        const edu = next.education.find((e) => e.id === id);
        if (edu) edu.degree = change.after;
      } else if (rest.endsWith(".field")) {
        const id = rest.slice(0, -".field".length);
        const edu = next.education.find((e) => e.id === id);
        if (edu) edu.field = change.after;
      }
      continue;
    }
    if (path.startsWith("course:") && path.endsWith(".name")) {
      const id = path.slice("course:".length, -".name".length);
      const crs = next.courses.find((c) => c.id === id);
      if (crs) crs.name = change.after;
      continue;
    }
    if (path.startsWith("skill:") && path.endsWith(".name")) {
      const id = path.slice("skill:".length, -".name".length);
      const sk = next.skills.find((s) => s.id === id);
      if (sk) sk.name = change.after;
      continue;
    }
    if (path.startsWith("language:") && path.endsWith(".level")) {
      const id = path.slice("language:".length, -".level".length);
      const lng = next.languages.find((l) => l.id === id);
      if (lng) lng.level = change.after;
      continue;
    }
    if (path.startsWith("recommendation:") && path.endsWith(".text")) {
      const id = path.slice("recommendation:".length, -".text".length);
      const rec = next.recommendations.find((r) => r.id === id);
      if (rec) rec.text = change.after;
    }
  }

  return next;
}
