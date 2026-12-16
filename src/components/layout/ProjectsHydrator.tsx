"use client";

import * as React from "react";
import { useProjectsStore } from "@/lib/store/projects-store";

export function ProjectsHydrator() {
  const hydrateFromDb = useProjectsStore((state) => state.hydrateFromDb);

  React.useEffect(() => {
    void hydrateFromDb();
  }, [hydrateFromDb]);

  return null;
}
