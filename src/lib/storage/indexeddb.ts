import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { ResumeProject } from "@/lib/types/resume";

interface ResumeCraftDbSchema extends DBSchema {
  projects: {
    key: string;
    value: ResumeProject;
    indexes: { "by-updated": string };
  };
}

const DB_NAME = "resumecraft-ai-db";
const DB_VERSION = 1;
const STORE_NAME = "projects";

let dbPromise: Promise<IDBPDatabase<ResumeCraftDbSchema>> | null = null;

function isIndexedDbAvailable(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

async function getDb(): Promise<IDBPDatabase<ResumeCraftDbSchema> | null> {
  if (!isIndexedDbAvailable()) return null;
  if (!dbPromise) {
    dbPromise = openDB<ResumeCraftDbSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("by-updated", "updatedAt");
        }
      },
    });
  }
  return dbPromise;
}

export async function loadProjectsFromDb(): Promise<ResumeProject[] | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    const all = await db.getAll(STORE_NAME);
    if (all.length === 0) return null;
    return [...all].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  } catch {
    return null;
  }
}

export async function saveProjectToDb(project: ResumeProject): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.put(STORE_NAME, project);
}

export async function saveAllProjectsToDb(projects: ResumeProject[]): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const tx = db.transaction(STORE_NAME, "readwrite");
  await Promise.all([
    ...projects.map((project) => tx.store.put(project)),
    tx.done,
  ]);
}

export async function deleteProjectFromDb(id: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.delete(STORE_NAME, id);
}
