import type { TemplateId } from "@/lib/types/resume";

export function TemplateThumb({
  templateId,
  accentColor,
}: {
  templateId: TemplateId;
  accentColor: string;
}) {
  if (templateId === "classic") {
    return (
      <div className="h-full w-full rounded border border-slate-200 bg-white p-2 flex flex-col gap-1.5">
        <div className="h-2.5 w-2/3 mx-auto rounded-sm bg-slate-800" />
        <div className="h-1 w-1/2 mx-auto rounded-sm bg-slate-300" />
        <div className="h-[1px] w-full" style={{ backgroundColor: accentColor }} />
        <div className="h-1.5 w-1/3 rounded-sm" style={{ backgroundColor: accentColor }} />
        <div className="space-y-1">
          <div className="h-1 w-full rounded-sm bg-slate-200" />
          <div className="h-1 w-5/6 rounded-sm bg-slate-200" />
        </div>
        <div className="h-1.5 w-1/4 rounded-sm mt-0.5" style={{ backgroundColor: accentColor }} />
        <div className="space-y-1">
          <div className="h-1 w-full rounded-sm bg-slate-200" />
          <div className="h-1 w-4/5 rounded-sm bg-slate-200" />
        </div>
      </div>
    );
  }

  if (templateId === "minimal") {
    return (
      <div className="h-full w-full rounded border border-slate-200 bg-white p-2 flex flex-col gap-2">
        <div className="flex justify-between items-end border-b border-slate-200 pb-1">
          <div className="h-2.5 w-1/2 rounded-sm bg-slate-800" />
          <div className="h-1 w-1/4 rounded-sm bg-slate-300" />
        </div>
        <div className="grid grid-cols-3 gap-1.5 flex-1">
          <div className="space-y-2">
            <div className="h-1.5 w-4/5 rounded-sm" style={{ backgroundColor: accentColor }} />
            <div className="h-1.5 w-3/4 rounded-sm bg-slate-300 mt-3" />
          </div>
          <div className="col-span-2 space-y-1.5">
            <div className="h-1 w-full rounded-sm bg-slate-200" />
            <div className="h-1 w-11/12 rounded-sm bg-slate-200" />
            <div className="h-1 w-4/5 rounded-sm bg-slate-200 mt-2" />
            <div className="h-1 w-full rounded-sm bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "corporate") {
    return (
      <div className="h-full w-full rounded border border-slate-200 bg-white overflow-hidden flex flex-col">
        <div className="p-2 flex items-center gap-1.5" style={{ backgroundColor: accentColor }}>
          <div className="h-4 w-4 rounded-full bg-white/85 shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="h-1.5 w-2/3 rounded-sm bg-white" />
            <div className="h-1 w-1/2 rounded-sm bg-white/70" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-2 flex-1">
          <div className="col-span-2 space-y-1">
            <div className="h-1.5 w-1/2 rounded-sm" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-full rounded-sm bg-slate-200" />
            <div className="h-1 w-5/6 rounded-sm bg-slate-200" />
            <div className="h-1 w-full rounded-sm bg-slate-200 mt-1" />
          </div>
          <div className="space-y-1 border-l border-slate-200 pl-1.5">
            <div className="h-1.5 w-3/4 rounded-sm bg-slate-700" />
            <div className="h-1 w-full rounded-sm bg-slate-200" />
            <div className="h-1 w-4/5 rounded-sm bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "creative") {
    return (
      <div className="h-full w-full rounded border border-slate-200 bg-white overflow-hidden grid grid-cols-3">
        <div className="p-1.5 flex flex-col items-center gap-1.5" style={{ backgroundColor: accentColor }}>
          <div className="h-4 w-4 rounded-full bg-white/90" />
          <div className="h-1 w-full rounded-sm bg-white/70" />
          <div className="h-1 w-4/5 rounded-sm bg-white/60" />
          <div className="h-1 w-full rounded-sm bg-white/50 mt-1" />
        </div>
        <div className="col-span-2 p-2 space-y-1.5">
          <div className="h-2 w-3/4 rounded-sm bg-slate-800" />
          <div className="h-1 w-1/2 rounded-sm" style={{ backgroundColor: accentColor }} />
          <div className="h-1 w-full rounded-sm bg-slate-200 mt-1" />
          <div className="h-1 w-5/6 rounded-sm bg-slate-200" />
          <div className="h-1 w-4/5 rounded-sm bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full rounded border border-slate-200 bg-white overflow-hidden flex flex-col">
      <div className="h-1 w-full" style={{ backgroundColor: accentColor }} />
      <div className="p-2 flex flex-col gap-1.5 flex-1">
        <div className="flex justify-between items-center">
          <div className="h-2 w-1/2 rounded-sm bg-slate-900" />
          <div className="h-1.5 w-1/4 rounded-sm bg-slate-200" />
        </div>
        <div className="flex gap-1">
          <span className="h-2 w-6 rounded-sm" style={{ backgroundColor: `${accentColor}30` }} />
          <span className="h-2 w-7 rounded-sm" style={{ backgroundColor: `${accentColor}30` }} />
          <span className="h-2 w-5 rounded-sm" style={{ backgroundColor: `${accentColor}30` }} />
        </div>
        <div className="h-1 w-full rounded-sm bg-slate-200" />
        <div className="h-1 w-11/12 rounded-sm bg-slate-200" />
        <div className="grid grid-cols-2 gap-1 mt-auto">
          <div className="h-3 rounded border border-slate-200 bg-slate-50" />
          <div className="h-3 rounded border border-slate-200 bg-slate-50" />
        </div>
      </div>
    </div>
  );
}
