"use client";

import * as React from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { GripVertical, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { useToast } from "@/components/ui/Toast";
import { readFileAsDataUrl } from "@/lib/storage/image-utils";
import type { HistoryMode } from "@/lib/store/projects-store";
import type { ResumeData } from "@/lib/types/resume";
import { PhotoCropModal } from "./PhotoCropModal";
import { SortableList } from "./SortableList";

interface StepperFormProps {
  data: ResumeData;
  onChange: (
    updater: (prev: ResumeData) => ResumeData,
    options?: { historyMode?: HistoryMode },
  ) => void;
}

const STEPS = [
  { id: 0, label: "1. Контакты" },
  { id: 1, label: "2. Позиция" },
  { id: 2, label: "3. Опыт" },
  { id: 3, label: "4. Учёба" },
  { id: 4, label: "5. Навыки" },
  { id: 5, label: "6. Проекты" },
];

const inputClass =
  "h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none";

const textareaClass =
  "w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none";

function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function StepperForm({ data, onChange }: StepperFormProps) {
  const { showToast } = useToast();
  const [step, setStep] = React.useState(0);
  const [pendingCropSrc, setPendingCropSrc] = React.useState<string | null>(null);

  const handlePhotoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPendingCropSrc(dataUrl);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Ошибка загрузки фото.", "warning");
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Навигация по 6 шагам */}
      <div className="grid grid-cols-3 gap-1.5 pb-3 border-b border-[var(--border-subtle)]">
        {STEPS.map((s) => {
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={cn(
                "rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors text-left cursor-pointer truncate",
                active
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
              )}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Тело текущего шага */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        {step === 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
              {data.personal.photoDataUrl ? (
                <img
                  src={data.personal.photoDataUrl}
                  alt="Фото профиля"
                  className="h-14 w-14 rounded-lg object-cover border border-[var(--border-strong)]"
                />
              ) : (
                <div className="h-14 w-14 rounded-lg border border-dashed border-[var(--border-strong)] flex items-center justify-center text-[11px] text-[var(--text-muted)]">
                  Фото
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium cursor-pointer hover:bg-[var(--bg-surface-hover)]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Загрузить и обрезать</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoSelect}
                  />
                </label>
                {data.personal.photoDataUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onChange(
                        (prev) => ({
                          ...prev,
                          personal: { ...prev.personal, photoDataUrl: undefined },
                        }),
                        { historyMode: "immediate" },
                      )
                    }
                  >
                    Удалить
                  </Button>
                )}
              </div>
            </div>

            <Field label="ФИО">
              <input
                type="text"
                className={inputClass}
                value={data.personal.fullName}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    personal: { ...prev.personal, fullName: e.target.value },
                  }))
                }
                placeholder="Алексей Соколов"
              />
            </Field>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Город">
                <input
                  type="text"
                  className={inputClass}
                  value={data.personal.city}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, city: e.target.value },
                    }))
                  }
                  placeholder="Москва"
                />
              </Field>
              <Field label="Формат работы">
                <input
                  type="text"
                  className={inputClass}
                  value={data.personal.workFormat}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, workFormat: e.target.value },
                    }))
                  }
                  placeholder="Удалённо / Гибрид"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Телефон">
                <input
                  type="text"
                  className={inputClass}
                  value={data.personal.phone}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, phone: e.target.value },
                    }))
                  }
                  placeholder="+7 (999) 000-00-00"
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  className={inputClass}
                  value={data.personal.email}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, email: e.target.value },
                    }))
                  }
                  placeholder="name@example.com"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Telegram">
                <input
                  type="text"
                  className={inputClass}
                  value={data.personal.telegram ?? ""}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, telegram: e.target.value },
                    }))
                  }
                  placeholder="@username"
                />
              </Field>
              <Field label="Сайт">
                <input
                  type="url"
                  className={inputClass}
                  value={data.personal.website ?? ""}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      personal: { ...prev.personal, website: e.target.value },
                    }))
                  }
                  placeholder="https://..."
                />
              </Field>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Соцсети и профили
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        personal: {
                          ...prev.personal,
                          socials: [
                            ...prev.personal.socials,
                            { id: newId("soc"), network: "GitHub", label: "", url: "" },
                          ],
                        },
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить
                </Button>
              </div>
              {data.personal.socials.map((soc) => (
                <div key={soc.id} className="grid grid-cols-[1fr_1fr_auto] gap-1.5 items-center">
                  <input
                    type="text"
                    className={inputClass}
                    value={soc.label}
                    placeholder="github.com/user"
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        personal: {
                          ...prev.personal,
                          socials: prev.personal.socials.map((s) =>
                            s.id === soc.id ? { ...s, label: e.target.value } : s,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    type="url"
                    className={inputClass}
                    value={soc.url}
                    placeholder="https://..."
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        personal: {
                          ...prev.personal,
                          socials: prev.personal.socials.map((s) =>
                            s.id === soc.id ? { ...s, url: e.target.value } : s,
                          ),
                        },
                      }))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onChange(
                        (prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            socials: prev.personal.socials.filter((s) => s.id !== soc.id),
                          },
                        }),
                        { historyMode: "immediate" },
                      )
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <Field label="Желаемая должность">
              <input
                type="text"
                className={inputClass}
                value={data.targetRole}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, targetRole: e.target.value }))
                }
                placeholder="Senior Frontend Engineer"
              />
            </Field>
            <Field label="Зарплатные ожидания (опционально)">
              <input
                type="text"
                className={inputClass}
                value={data.salaryExpectation ?? ""}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, salaryExpectation: e.target.value }))
                }
                placeholder="от 300 000 ₽"
              />
            </Field>
            <Field label="Профессиональное описание (О себе / Summary)">
              <textarea
                rows={6}
                className={textareaClass}
                value={data.summary}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="Кратко опишите ключевой опыт, стек и измеримые достижения..."
              />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Места работы ({data.experience.length}) — можно перетаскивать
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  onChange(
                    (prev) => ({
                      ...prev,
                      experience: [
                        ...prev.experience,
                        {
                          id: newId("exp"),
                          company: "",
                          position: "",
                          location: "",
                          startDate: "",
                          endDate: "",
                          isCurrent: false,
                          bullets: [{ id: newId("b"), text: "" }],
                        },
                      ],
                    }),
                    { historyMode: "immediate" },
                  )
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Добавить место
              </Button>
            </div>

            <SortableList
              items={data.experience}
              onReorder={(oldIdx, newIdx) =>
                onChange(
                  (prev) => ({
                    ...prev,
                    experience: arrayMove(prev.experience, oldIdx, newIdx),
                  }),
                  { historyMode: "immediate" },
                )
              }
              className="space-y-3"
              renderItem={(exp, handleProps) => (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        aria-label="Перетащить место работы"
                        className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] touch-none"
                        {...handleProps.attributes}
                        {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {exp.position || exp.company || "Новая позиция"}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            experience: prev.experience.filter((item) => item.id !== exp.id),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={exp.position}
                      placeholder="Должность"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, position: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      value={exp.company}
                      placeholder="Компания"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, company: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={exp.startDate}
                      placeholder="Начало"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, startDate: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      disabled={exp.isCurrent}
                      value={exp.isCurrent ? "по наст. время" : exp.endDate}
                      placeholder="Окончание"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, endDate: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      value={exp.location ?? ""}
                      placeholder="Город"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id ? { ...item, location: e.target.value } : item,
                          ),
                        }))
                      }
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exp.isCurrent}
                      onChange={(e) =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            experience: prev.experience.map((item) =>
                              item.id === exp.id ? { ...item, isCurrent: e.target.checked } : item,
                            ),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    />
                    <span>Работаю по настоящее время</span>
                  </label>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        Обязанности и достижения
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onChange(
                            (prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? {
                                      ...item,
                                      bullets: [...item.bullets, { id: newId("b"), text: "" }],
                                    }
                                  : item,
                              ),
                            }),
                            { historyMode: "immediate" },
                          )
                        }
                        className="text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        + Пункт
                      </button>
                    </div>
                    {exp.bullets.map((b) => (
                      <div key={b.id} className="flex gap-1.5 items-start">
                        <textarea
                          rows={2}
                          className={textareaClass}
                          value={b.text}
                          placeholder="Опишите задачу и измеримый результат..."
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item) =>
                                item.id === exp.id
                                  ? {
                                      ...item,
                                      bullets: item.bullets.map((bul) =>
                                        bul.id === b.id ? { ...bul, text: e.target.value } : bul,
                                      ),
                                    }
                                  : item,
                              ),
                            }))
                          }
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            onChange(
                              (prev) => ({
                                ...prev,
                                experience: prev.experience.map((item) =>
                                  item.id === exp.id
                                    ? {
                                        ...item,
                                        bullets: item.bullets.filter((bul) => bul.id !== b.id),
                                      }
                                    : item,
                                ),
                              }),
                              { historyMode: "immediate" },
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Образование ({data.education.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        education: [
                          ...prev.education,
                          {
                            id: newId("edu"),
                            institution: "",
                            degree: "",
                            field: "",
                            startDate: "",
                            endDate: "",
                          },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить ВУЗ
                </Button>
              </div>
              <SortableList
                items={data.education}
                onReorder={(oldIdx, newIdx) =>
                  onChange(
                    (prev) => ({
                      ...prev,
                      education: arrayMove(prev.education, oldIdx, newIdx),
                    }),
                    { historyMode: "immediate" },
                  )
                }
                className="space-y-2.5"
                renderItem={(edu, handleProps) => (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Перетащить образование"
                        className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] touch-none"
                        {...handleProps.attributes}
                        {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                      <input
                        type="text"
                        className={inputClass}
                        value={edu.institution}
                        placeholder="Учебное заведение"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id ? { ...item, institution: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onChange(
                            (prev) => ({
                              ...prev,
                              education: prev.education.filter((item) => item.id !== edu.id),
                            }),
                            { historyMode: "immediate" },
                          )
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        className={inputClass}
                        value={edu.degree}
                        placeholder="Степень (Магистр)"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id ? { ...item, degree: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        className={inputClass}
                        value={edu.field}
                        placeholder="Специальность"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id ? { ...item, field: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        className={inputClass}
                        value={edu.startDate}
                        placeholder="Год поступления"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id ? { ...item, startDate: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        className={inputClass}
                        value={edu.endDate}
                        placeholder="Год окончания"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id ? { ...item, endDate: e.target.value } : item,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Курсы и сертификаты ({data.courses.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        courses: [
                          ...prev.courses,
                          { id: newId("crs"), name: "", provider: "", year: "" },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить курс
                </Button>
              </div>
              {data.courses.map((crs) => (
                <div
                  key={crs.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={crs.name}
                      placeholder="Название курса или сертификата"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          courses: prev.courses.map((c) =>
                            c.id === crs.id ? { ...c, name: e.target.value } : c,
                          ),
                        }))
                      }
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            courses: prev.courses.filter((c) => c.id !== crs.id),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={crs.provider}
                      placeholder="Платформа"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          courses: prev.courses.map((c) =>
                            c.id === crs.id ? { ...c, provider: e.target.value } : c,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      value={crs.year}
                      placeholder="Год"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          courses: prev.courses.map((c) =>
                            c.id === crs.id ? { ...c, year: e.target.value } : c,
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Навыки ({data.skills.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        skills: [
                          ...prev.skills,
                          { id: newId("sk"), name: "", category: "Основное", level: 4 },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить навык
                </Button>
              </div>
              <SortableList
                items={data.skills}
                onReorder={(oldIdx, newIdx) =>
                  onChange(
                    (prev) => ({
                      ...prev,
                      skills: arrayMove(prev.skills, oldIdx, newIdx),
                    }),
                    { historyMode: "immediate" },
                  )
                }
                className="space-y-1.5"
                renderItem={(skill, handleProps) => (
                  <div className="grid grid-cols-[auto_1fr_88px_66px_auto] gap-1.5 items-center">
                    <button
                      type="button"
                      aria-label="Перетащить навык"
                      className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] touch-none"
                      {...handleProps.attributes}
                      {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                    >
                      <GripVertical className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      className={inputClass}
                      value={skill.name}
                      placeholder="Навык"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          skills: prev.skills.map((s) =>
                            s.id === skill.id ? { ...s, name: e.target.value } : s,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      value={skill.category}
                      placeholder="Группа"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          skills: prev.skills.map((s) =>
                            s.id === skill.id ? { ...s, category: e.target.value } : s,
                          ),
                        }))
                      }
                    />
                    <select
                      className={inputClass}
                      value={skill.level ?? 4}
                      onChange={(e) =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            skills: prev.skills.map((s) =>
                              s.id === skill.id
                                ? { ...s, level: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 }
                                : s,
                            ),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    >
                      <option value={5}>5/5</option>
                      <option value={4}>4/5</option>
                      <option value={3}>3/5</option>
                      <option value={2}>2/5</option>
                      <option value={1}>1/5</option>
                    </select>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            skills: prev.skills.filter((s) => s.id !== skill.id),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                    </Button>
                  </div>
                )}
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Языки ({data.languages.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        languages: [
                          ...prev.languages,
                          { id: newId("lng"), name: "", level: "B2" },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить язык
                </Button>
              </div>
              {data.languages.map((lng) => (
                <div key={lng.id} className="grid grid-cols-[1fr_1fr_auto] gap-1.5 items-center">
                  <input
                    type="text"
                    className={inputClass}
                    value={lng.name}
                    placeholder="Язык"
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        languages: prev.languages.map((l) =>
                          l.id === lng.id ? { ...l, name: e.target.value } : l,
                        ),
                      }))
                    }
                  />
                  <input
                    type="text"
                    className={inputClass}
                    value={lng.level}
                    placeholder="Уровень (B2, Родной)"
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        languages: prev.languages.map((l) =>
                          l.id === lng.id ? { ...l, level: e.target.value } : l,
                        ),
                      }))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onChange(
                        (prev) => ({
                          ...prev,
                          languages: prev.languages.filter((l) => l.id !== lng.id),
                        }),
                        { historyMode: "immediate" },
                      )
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Проекты ({data.projects.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        projects: [
                          ...prev.projects,
                          {
                            id: newId("prj"),
                            name: "",
                            role: "",
                            period: "",
                            techStack: [],
                            description: "",
                          },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить проект
                </Button>
              </div>
              <SortableList
                items={data.projects}
                onReorder={(oldIdx, newIdx) =>
                  onChange(
                    (prev) => ({
                      ...prev,
                      projects: arrayMove(prev.projects, oldIdx, newIdx),
                    }),
                    { historyMode: "immediate" },
                  )
                }
                className="space-y-2.5"
                renderItem={(prj, handleProps) => (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Перетащить проект"
                        className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] touch-none"
                        {...handleProps.attributes}
                        {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                      <input
                        type="text"
                        className={inputClass}
                        value={prj.name}
                        placeholder="Название проекта"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === prj.id ? { ...p, name: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onChange(
                            (prev) => ({
                              ...prev,
                              projects: prev.projects.filter((p) => p.id !== prj.id),
                            }),
                            { historyMode: "immediate" },
                          )
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        className={inputClass}
                        value={prj.role}
                        placeholder="Роль"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === prj.id ? { ...p, role: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                      <input
                        type="text"
                        className={inputClass}
                        value={prj.period}
                        placeholder="Год / Период"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === prj.id ? { ...p, period: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                    </div>
                    <input
                      type="text"
                      className={inputClass}
                      value={prj.techStack.join(", ")}
                      placeholder="Стек через запятую (React, TypeScript, Docker)"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          projects: prev.projects.map((p) =>
                            p.id === prj.id
                              ? {
                                  ...p,
                                  techStack: e.target.value
                                    .split(",")
                                    .map((t) => t.trim())
                                    .filter(Boolean),
                                }
                              : p,
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="url"
                        className={inputClass}
                        value={prj.demoUrl ?? ""}
                        placeholder="Demo URL"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === prj.id ? { ...p, demoUrl: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                      <input
                        type="url"
                        className={inputClass}
                        value={prj.repoUrl ?? ""}
                        placeholder="GitHub / Repo URL"
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === prj.id ? { ...p, repoUrl: e.target.value } : p,
                            ),
                          }))
                        }
                      />
                    </div>
                    <textarea
                      rows={2}
                      className={textareaClass}
                      value={prj.description}
                      placeholder="Описание результата и вашей роли..."
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          projects: prev.projects.map((p) =>
                            p.id === prj.id ? { ...p, description: e.target.value } : p,
                          ),
                        }))
                      }
                    />
                  </div>
                )}
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Рекомендации ({data.recommendations.length})
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      (prev) => ({
                        ...prev,
                        recommendations: [
                          ...prev.recommendations,
                          {
                            id: newId("rec"),
                            author: "",
                            position: "",
                            company: "",
                            contact: "",
                            text: "",
                          },
                        ],
                      }),
                      { historyMode: "immediate" },
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить
                </Button>
              </div>
              {data.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={rec.author}
                      placeholder="Автор рекомендации"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          recommendations: prev.recommendations.map((r) =>
                            r.id === rec.id ? { ...r, author: e.target.value } : r,
                          ),
                        }))
                      }
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onChange(
                          (prev) => ({
                            ...prev,
                            recommendations: prev.recommendations.filter((r) => r.id !== rec.id),
                          }),
                          { historyMode: "immediate" },
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      className={inputClass}
                      value={rec.position}
                      placeholder="Должность"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          recommendations: prev.recommendations.map((r) =>
                            r.id === rec.id ? { ...r, position: e.target.value } : r,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      className={inputClass}
                      value={rec.company}
                      placeholder="Компания"
                      onChange={(e) =>
                        onChange((prev) => ({
                          ...prev,
                          recommendations: prev.recommendations.map((r) =>
                            r.id === rec.id ? { ...r, company: e.target.value } : r,
                          ),
                        }))
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    className={textareaClass}
                    value={rec.text}
                    placeholder="Цитата рекомендации..."
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        recommendations: prev.recommendations.map((r) =>
                          r.id === rec.id ? { ...r, text: e.target.value } : r,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Нижние кнопки шагов */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          ← Назад
        </Button>
        <span className="text-[11px] text-[var(--text-muted)]">
          Шаг {step + 1} из {STEPS.length}
        </span>
        <Button
          variant="primary"
          size="sm"
          disabled={step === STEPS.length - 1}
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
        >
          Далее →
        </Button>
      </div>

      <PhotoCropModal
        imageSrc={pendingCropSrc}
        onClose={() => setPendingCropSrc(null)}
        onApply={(croppedDataUrl) => {
          onChange(
            (prev) => ({
              ...prev,
              personal: { ...prev.personal, photoDataUrl: croppedDataUrl },
            }),
            { historyMode: "immediate" },
          );
          setPendingCropSrc(null);
          showToast("Фото профиля обрезано и сохранено.", "success");
        }}
      />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-[var(--text-secondary)]">{label}</span>
      {children}
    </div>
  );
}
