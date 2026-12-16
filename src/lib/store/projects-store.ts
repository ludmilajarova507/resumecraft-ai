"use client";

import { create } from "zustand";
import {
  INITIAL_DEMO_PROJECTS,
  createDefaultPortfolioConfig,
  createDefaultStyleConfig,
  createEmptyResumeData,
} from "@/lib/resume/defaults";
import type {
  ResumeData,
  ResumeProject,
  ResumeStyleConfig,
  TemplateId,
} from "@/lib/types/resume";

interface CreateProjectInput {
  title: string;
  mode: "blank" | "demo" | "vacancy";
  templateId: TemplateId;
  sourceProjectId?: string;
  targetVacancyLabel?: string;
}

interface ProjectsStoreState {
  projects: ResumeProject[];
  createProject: (input: CreateProjectInput) => ResumeProject;
  duplicateProject: (id: string) => ResumeProject | null;
  renameProject: (id: string, title: string) => void;
  deleteProject: (id: string) => void;
  updateResumeData: (
    id: string,
    updater: (prev: ResumeData) => ResumeData,
  ) => void;
  updateStyleConfig: (
    id: string,
    patch: Partial<ResumeStyleConfig>,
  ) => void;
  restoreSnapshot: (projectId: string, snapshotId: string) => void;
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const useProjectsStore = create<ProjectsStoreState>((set, get) => ({
  projects: INITIAL_DEMO_PROJECTS,

  createProject: (input) => {
    const now = new Date().toISOString();
    const baseDemo = INITIAL_DEMO_PROJECTS[0];
    const source = input.sourceProjectId
      ? get().projects.find((item) => item.id === input.sourceProjectId)
      : undefined;

    let resumeData: ResumeData;
    if (input.mode === "blank") {
      resumeData = createEmptyResumeData();
    } else if (input.mode === "vacancy" && source) {
      resumeData = cloneData(source.resumeData);
    } else {
      resumeData = cloneData(baseDemo.resumeData);
    }

    const styleConfig = createDefaultStyleConfig(input.templateId);
    const created: ResumeProject = {
      id: makeId("prj"),
      title: input.title.trim() || "Новое резюме",
      parentProjectId:
        input.mode === "vacancy" && source ? source.id : null,
      targetVacancyLabel:
        input.mode === "vacancy"
          ? input.targetVacancyLabel?.trim() || "Целевая вакансия"
          : null,
      resumeData,
      styleConfig,
      portfolioConfig: createDefaultPortfolioConfig(),
      vacancyAnalysis: null,
      snapshots: [
        {
          id: makeId("snap"),
          label: "Начальная версия",
          createdAt: now,
          templateId: input.templateId,
          resumeData: cloneData(resumeData),
          styleConfig: cloneData(styleConfig),
        },
      ],
      publishedSlug: null,
      editToken: null,
      createdAt: now,
      updatedAt: now,
    };

    set((state) => ({ projects: [created, ...state.projects] }));
    return created;
  },

  duplicateProject: (id) => {
    const target = get().projects.find((item) => item.id === id);
    if (!target) return null;
    const now = new Date().toISOString();
    const copy: ResumeProject = {
      ...cloneData(target),
      id: makeId("prj"),
      title: `${target.title} (копия)`,
      publishedSlug: null,
      editToken: null,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ projects: [copy, ...state.projects] }));
    return copy;
  },

  renameProject: (id, title) => {
    const clean = title.trim();
    if (!clean) return;
    set((state) => ({
      projects: state.projects.map((item) =>
        item.id === id
          ? { ...item, title: clean, updatedAt: new Date().toISOString() }
          : item,
      ),
    }));
  },

  deleteProject: (id) => {
    set((state) => ({
      projects: state.projects.filter((item) => item.id !== id),
    }));
  },

  updateResumeData: (id, updater) => {
    set((state) => ({
      projects: state.projects.map((item) =>
        item.id === id
          ? {
              ...item,
              resumeData: updater(item.resumeData),
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    }));
  },

  updateStyleConfig: (id, patch) => {
    set((state) => ({
      projects: state.projects.map((item) =>
        item.id === id
          ? {
              ...item,
              styleConfig: { ...item.styleConfig, ...patch },
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    }));
  },

  restoreSnapshot: (projectId, snapshotId) => {
    set((state) => ({
      projects: state.projects.map((item) => {
        if (item.id !== projectId) return item;
        const snap = item.snapshots.find((s) => s.id === snapshotId);
        if (!snap) return item;
        return {
          ...item,
          resumeData: cloneData(snap.resumeData),
          styleConfig: cloneData(snap.styleConfig),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  },
}));
