"use client";

import { create } from "zustand";
import {
  INITIAL_DEMO_PROJECTS,
  createDefaultPortfolioConfig,
  createDefaultStyleConfig,
  createEmptyResumeData,
} from "@/lib/resume/defaults";
import {
  deleteProjectFromDb,
  loadProjectsFromDb,
  saveAllProjectsToDb,
  saveProjectToDb,
} from "@/lib/storage/indexeddb";
import type {
  PortfolioConfig,
  ResumeData,
  ResumeProject,
  ResumeSnapshot,
  ResumeStyleConfig,
  TemplateId,
  VacancyAnalysis,
} from "@/lib/types/resume";

export type HistoryMode = "immediate" | "debounced" | "none";
export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface HistoryEntry {
  resumeData: ResumeData;
  styleConfig: ResumeStyleConfig;
}

interface ProjectHistory {
  past: HistoryEntry[];
  future: HistoryEntry[];
}

interface CreateProjectInput {
  title: string;
  mode: "blank" | "demo" | "vacancy";
  templateId: TemplateId;
  sourceProjectId?: string;
  targetVacancyLabel?: string;
}

interface ProjectsStoreState {
  projects: ResumeProject[];
  hydrated: boolean;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  history: Record<string, ProjectHistory>;

  hydrateFromDb: () => Promise<void>;
  createProject: (input: CreateProjectInput) => ResumeProject;
  createProjectFromResumeData: (input: {
    title: string;
    templateId: TemplateId;
    resumeData: ResumeData;
  }) => ResumeProject;
  duplicateProject: (id: string) => ResumeProject | null;
  renameProject: (id: string, title: string) => void;
  deleteProject: (id: string) => void;

  updateResumeData: (
    id: string,
    updater: (prev: ResumeData) => ResumeData,
    options?: { historyMode?: HistoryMode },
  ) => void;
  updateStyleConfig: (
    id: string,
    patch: Partial<ResumeStyleConfig>,
    options?: { historyMode?: HistoryMode },
  ) => void;
  updatePortfolioConfig: (
    id: string,
    patch: Partial<PortfolioConfig>,
  ) => void;

  undo: (projectId: string) => boolean;
  redo: (projectId: string) => boolean;
  createSnapshot: (projectId: string, label: string) => void;
  restoreSnapshot: (projectId: string, snapshotId: string) => void;
  setVacancyAnalysis: (projectId: string, analysis: VacancyAnalysis | null) => void;
  cloneAsVacancyVersion: (
    projectId: string,
    vacancyTitle: string,
    analysis: VacancyAnalysis | null,
  ) => ResumeProject | null;
  setPublishedInfo: (
    projectId: string,
    info: { publishedSlug: string | null; editToken: string | null },
  ) => void;
}

const MAX_HISTORY_STEPS = 60;
const MAX_SNAPSHOTS = 25;

let hydratePromise: Promise<void> | null = null;
const saveTimers = new Map<string, ReturnType<typeof setTimeout>>();
const historyDebounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
const pendingHistoryBaseline = new Map<string, HistoryEntry>();

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function pushPastEntry(
  historyMap: Record<string, ProjectHistory>,
  projectId: string,
  entry: HistoryEntry,
): Record<string, ProjectHistory> {
  const current = historyMap[projectId] ?? { past: [], future: [] };
  const nextPast = [...current.past, entry].slice(-MAX_HISTORY_STEPS);
  return {
    ...historyMap,
    [projectId]: {
      past: nextPast,
      future: [],
    },
  };
}

export const useProjectsStore = create<ProjectsStoreState>((set, get) => {
  const scheduleProjectSave = (projectId: string) => {
    const existing = saveTimers.get(projectId);
    if (existing) clearTimeout(existing);
    set({ saveStatus: "saving" });

    const timer = setTimeout(async () => {
      saveTimers.delete(projectId);
      const latest = get().projects.find((p) => p.id === projectId);
      if (!latest) return;
      try {
        await saveProjectToDb(latest);
        set({ saveStatus: "saved", lastSavedAt: new Date().toISOString() });
      } catch {
        set({ saveStatus: "error" });
      }
    }, 500);

    saveTimers.set(projectId, timer);
  };

  const recordHistory = (
    projectId: string,
    baseline: HistoryEntry,
    mode: HistoryMode,
  ) => {
    if (mode === "none") return;

    if (mode === "immediate") {
      const pendingTimer = historyDebounceTimers.get(projectId);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        historyDebounceTimers.delete(projectId);
      }
      const pendingBase = pendingHistoryBaseline.get(projectId);
      pendingHistoryBaseline.delete(projectId);

      set((state) => ({
        history: pushPastEntry(
          state.history,
          projectId,
          cloneData(pendingBase ?? baseline),
        ),
      }));
      return;
    }

    // debounced mode: сохраняем исходное состояние перед серией правок
    if (!pendingHistoryBaseline.has(projectId)) {
      pendingHistoryBaseline.set(projectId, cloneData(baseline));
    }

    const oldTimer = historyDebounceTimers.get(projectId);
    if (oldTimer) clearTimeout(oldTimer);

    const timer = setTimeout(() => {
      historyDebounceTimers.delete(projectId);
      const storedBase = pendingHistoryBaseline.get(projectId);
      pendingHistoryBaseline.delete(projectId);
      if (!storedBase) return;
      set((state) => ({
        history: pushPastEntry(state.history, projectId, storedBase),
      }));
    }, 450);

    historyDebounceTimers.set(projectId, timer);
  };

  return {
    projects: INITIAL_DEMO_PROJECTS,
    hydrated: false,
    saveStatus: "idle",
    lastSavedAt: null,
    history: {},

    hydrateFromDb: async () => {
      if (get().hydrated) return;
      if (hydratePromise) return hydratePromise;

      hydratePromise = (async () => {
        try {
          const stored = await loadProjectsFromDb();
          if (stored && stored.length > 0) {
            set({
              projects: stored,
              hydrated: true,
              saveStatus: "saved",
              lastSavedAt: new Date().toISOString(),
            });
          } else {
            await saveAllProjectsToDb(INITIAL_DEMO_PROJECTS);
            set({
              projects: INITIAL_DEMO_PROJECTS,
              hydrated: true,
              saveStatus: "saved",
              lastSavedAt: new Date().toISOString(),
            });
          }
        } catch {
          set({ hydrated: true, saveStatus: "error" });
        }
      })();

      return hydratePromise;
    },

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

      set((state) => ({
        projects: [created, ...state.projects],
        saveStatus: "saving",
      }));
      void saveProjectToDb(created)
        .then(() => set({ saveStatus: "saved", lastSavedAt: new Date().toISOString() }))
        .catch(() => set({ saveStatus: "error" }));
      return created;
    },

    createProjectFromResumeData: ({ title, templateId, resumeData }) => {
      const now = new Date().toISOString();
      const styleConfig = createDefaultStyleConfig(templateId);
      const created: ResumeProject = {
        id: makeId("prj"),
        title: title.trim() || "Импортированное резюме",
        parentProjectId: null,
        targetVacancyLabel: null,
        resumeData: cloneData(resumeData),
        styleConfig,
        portfolioConfig: createDefaultPortfolioConfig(),
        vacancyAnalysis: null,
        snapshots: [
          {
            id: makeId("snap"),
            label: "Импорт из файла",
            createdAt: now,
            templateId,
            resumeData: cloneData(resumeData),
            styleConfig: cloneData(styleConfig),
          },
        ],
        publishedSlug: null,
        editToken: null,
        createdAt: now,
        updatedAt: now,
      };
      set((state) => ({
        projects: [created, ...state.projects],
        saveStatus: "saving",
      }));
      void saveProjectToDb(created)
        .then(() => set({ saveStatus: "saved", lastSavedAt: new Date().toISOString() }))
        .catch(() => set({ saveStatus: "error" }));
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
      set((state) => ({
        projects: [copy, ...state.projects],
        saveStatus: "saving",
      }));
      void saveProjectToDb(copy)
        .then(() => set({ saveStatus: "saved", lastSavedAt: new Date().toISOString() }))
        .catch(() => set({ saveStatus: "error" }));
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
      scheduleProjectSave(id);
    },

    deleteProject: (id) => {
      const timer = saveTimers.get(id);
      if (timer) {
        clearTimeout(timer);
        saveTimers.delete(id);
      }
      set((state) => ({
        projects: state.projects.filter((item) => item.id !== id),
      }));
      void deleteProjectFromDb(id);
    },

    updateResumeData: (id, updater, options) => {
      const currentProject = get().projects.find((item) => item.id === id);
      if (!currentProject) return;

      const mode = options?.historyMode ?? "debounced";
      recordHistory(
        id,
        {
          resumeData: currentProject.resumeData,
          styleConfig: currentProject.styleConfig,
        },
        mode,
      );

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
      scheduleProjectSave(id);
    },

    updateStyleConfig: (id, patch, options) => {
      const currentProject = get().projects.find((item) => item.id === id);
      if (!currentProject) return;

      const mode = options?.historyMode ?? "immediate";
      recordHistory(
        id,
        {
          resumeData: currentProject.resumeData,
          styleConfig: currentProject.styleConfig,
        },
        mode,
      );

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
      scheduleProjectSave(id);
    },

    updatePortfolioConfig: (id, patch) => {
      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === id
            ? {
                ...item,
                portfolioConfig: { ...item.portfolioConfig, ...patch },
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      }));
      scheduleProjectSave(id);
    },

    undo: (projectId) => {
      const pendingTimer = historyDebounceTimers.get(projectId);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        historyDebounceTimers.delete(projectId);
        const pendingBase = pendingHistoryBaseline.get(projectId);
        pendingHistoryBaseline.delete(projectId);
        if (pendingBase) {
          set((state) => ({
            history: pushPastEntry(state.history, projectId, pendingBase),
          }));
        }
      }

      const project = get().projects.find((p) => p.id === projectId);
      const hist = get().history[projectId];
      if (!project || !hist || hist.past.length === 0) return false;

      const previous = hist.past[hist.past.length - 1];
      const nextPast = hist.past.slice(0, -1);
      const currentEntry: HistoryEntry = {
        resumeData: cloneData(project.resumeData),
        styleConfig: cloneData(project.styleConfig),
      };

      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                resumeData: cloneData(previous.resumeData),
                styleConfig: cloneData(previous.styleConfig),
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
        history: {
          ...state.history,
          [projectId]: {
            past: nextPast,
            future: [currentEntry, ...hist.future].slice(0, MAX_HISTORY_STEPS),
          },
        },
      }));
      scheduleProjectSave(projectId);
      return true;
    },

    redo: (projectId) => {
      const project = get().projects.find((p) => p.id === projectId);
      const hist = get().history[projectId];
      if (!project || !hist || hist.future.length === 0) return false;

      const nextEntry = hist.future[0];
      const nextFuture = hist.future.slice(1);
      const currentEntry: HistoryEntry = {
        resumeData: cloneData(project.resumeData),
        styleConfig: cloneData(project.styleConfig),
      };

      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                resumeData: cloneData(nextEntry.resumeData),
                styleConfig: cloneData(nextEntry.styleConfig),
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
        history: {
          ...state.history,
          [projectId]: {
            past: [...hist.past, currentEntry].slice(-MAX_HISTORY_STEPS),
            future: nextFuture,
          },
        },
      }));
      scheduleProjectSave(projectId);
      return true;
    },

    createSnapshot: (projectId, label) => {
      const cleanLabel = label.trim() || "Контрольная точка";
      const now = new Date().toISOString();
      set((state) => ({
        projects: state.projects.map((item) => {
          if (item.id !== projectId) return item;
          const newSnap: ResumeSnapshot = {
            id: makeId("snap"),
            label: cleanLabel,
            createdAt: now,
            templateId: item.styleConfig.templateId,
            resumeData: cloneData(item.resumeData),
            styleConfig: cloneData(item.styleConfig),
          };
          return {
            ...item,
            snapshots: [newSnap, ...item.snapshots].slice(0, MAX_SNAPSHOTS),
            updatedAt: now,
          };
        }),
      }));
      scheduleProjectSave(projectId);
    },

    restoreSnapshot: (projectId, snapshotId) => {
      const project = get().projects.find((item) => item.id === projectId);
      const snap = project?.snapshots.find((s) => s.id === snapshotId);
      if (!project || !snap) return;

      recordHistory(
        projectId,
        {
          resumeData: project.resumeData,
          styleConfig: project.styleConfig,
        },
        "immediate",
      );

      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                resumeData: cloneData(snap.resumeData),
                styleConfig: cloneData(snap.styleConfig),
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      }));
      scheduleProjectSave(projectId);
    },

    setVacancyAnalysis: (projectId, analysis) => {
      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                vacancyAnalysis: analysis,
                targetVacancyLabel:
                  item.targetVacancyLabel || (analysis ? analysis.vacancyTitle : null),
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      }));
      scheduleProjectSave(projectId);
    },

    cloneAsVacancyVersion: (projectId, vacancyTitle, analysis) => {
      const source = get().projects.find((item) => item.id === projectId);
      if (!source) return null;
      const now = new Date().toISOString();
      const cleanLabel = vacancyTitle.trim() || "Целевая вакансия";
      const cloned: ResumeProject = {
        ...cloneData(source),
        id: makeId("prj"),
        title: `${source.resumeData.personal.fullName || source.title} • ${cleanLabel}`,
        parentProjectId: source.parentProjectId ?? source.id,
        targetVacancyLabel: cleanLabel,
        vacancyAnalysis: analysis ? cloneData(analysis) : null,
        snapshots: [
          {
            id: makeId("snap"),
            label: `Ответвление под «${cleanLabel}»`,
            createdAt: now,
            templateId: source.styleConfig.templateId,
            resumeData: cloneData(source.resumeData),
            styleConfig: cloneData(source.styleConfig),
          },
        ],
        publishedSlug: null,
        editToken: null,
        createdAt: now,
        updatedAt: now,
      };
      set((state) => ({
        projects: [cloned, ...state.projects],
        saveStatus: "saving",
      }));
      void saveProjectToDb(cloned)
        .then(() => set({ saveStatus: "saved", lastSavedAt: new Date().toISOString() }))
        .catch(() => set({ saveStatus: "error" }));
      return cloned;
    },

    setPublishedInfo: (projectId, info) => {
      set((state) => ({
        projects: state.projects.map((item) =>
          item.id === projectId
            ? {
                ...item,
                publishedSlug: info.publishedSlug,
                editToken: info.editToken,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      }));
      scheduleProjectSave(projectId);
    },
  };
});
