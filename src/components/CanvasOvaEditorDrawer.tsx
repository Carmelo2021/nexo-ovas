import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileEdit,
  HelpCircle,
  Plus,
  RefreshCw,
  Settings2,
  Trash2,
} from 'lucide-react';
import { Lesson, OVA, QuizQuestion } from '../types/ova';
import { NotionLessonBlockEditor } from './NotionLessonBlocks';

interface CanvasOvaEditorDrawerProps {
  isOpen: boolean;
  onToggleOpen: (nextOpen: boolean) => void;
  ovas: OVA[];
  selectedOvaId: string;
  onSelectOvaId: (ovaId: string) => void;
  selectedLessonId: string;
  onSelectLessonId: (lessonId: string) => void;
  onUpdateOvas: React.Dispatch<React.SetStateAction<OVA[]>>;
  onReloadCanvas: (ova: OVA) => void;
  canvasLabel?: string;
  darkTrigger?: boolean;
}

/**
 * Right-edge collapsible OVA Editor Drawer that slides out from right to left
 * directly over the Canvas (covering the canvas while editing) and retracts
 * automatically when clicking "Recargar Lienzo y Retraer".
 */
export const CanvasOvaEditorDrawer: React.FC<CanvasOvaEditorDrawerProps> = ({
  isOpen,
  onToggleOpen,
  ovas,
  selectedOvaId,
  onSelectOvaId,
  selectedLessonId,
  onSelectLessonId,
  onUpdateOvas,
  onReloadCanvas,
  canvasLabel = 'Lienzo',
  darkTrigger = false,
}) => {
  const [showMeta, setShowMeta] = useState<boolean>(false);
  const [showQuizEditor, setShowQuizEditor] = useState<boolean>(false);
  const [hasPendingChanges, setHasPendingChanges] = useState<boolean>(false);

  const selectedOva = ovas.find((o) => o.id === selectedOvaId) ?? ovas[0];
  const selectedLesson =
    selectedOva?.lessons.find((l) => l.id === selectedLessonId) ??
    selectedOva?.lessons[0];

  useEffect(() => {
    if (selectedOva && !selectedOva.lessons.some((l) => l.id === selectedLessonId)) {
      if (selectedOva.lessons[0]) {
        onSelectLessonId(selectedOva.lessons[0].id);
      }
    }
  }, [selectedOva, selectedLessonId, onSelectLessonId]);

  if (!selectedOva) return null;

  const updateCurrentOva = (patch: Partial<OVA>) => {
    setHasPendingChanges(true);
    onUpdateOvas((prev) =>
      prev.map((o) =>
        o.id === selectedOva.id
          ? { ...o, ...patch, updatedAt: new Date().toISOString().slice(0, 10) }
          : o
      )
    );
  };

  const updateCurrentLesson = (patch: Partial<Lesson>) => {
    if (!selectedLesson) return;
    const nextLessons = selectedOva.lessons.map((l) =>
      l.id === selectedLesson.id ? { ...l, ...patch } : l
    );
    updateCurrentOva({ lessons: nextLessons });
  };

  const handleAddLesson = () => {
    const nextOrder = selectedOva.lessons.length + 1;
    const newLesson: Lesson = {
      id: `les-${Date.now()}`,
      order: nextOrder,
      title: `Lección ${nextOrder}: Nuevo Tema`,
      durationMinutes: 45,
      summary: '',
      contentMarkdown: '',
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'text',
          title: `Desarrollo Lección ${nextOrder}`,
          content: '',
        },
      ],
      linkedNodeIds: [],
      quiz: [],
    };
    updateCurrentOva({ lessons: [...selectedOva.lessons, newLesson] });
    onSelectLessonId(newLesson.id);
  };

  const handleAddQuizQuestion = () => {
    if (!selectedLesson) return;
    const newQ: QuizQuestion = {
      id: `q-${Date.now()}`,
      questionType: 'single_choice',
      question: 'Nueva pregunta técnica de verificación',
      options: ['Opción A (Correcta)', 'Opción B', 'Opción C'],
      correctIndex: 0,
      explanation: 'Explicación técnica de la respuesta correcta.',
    };
    updateCurrentLesson({ quiz: [...selectedLesson.quiz, newQ] });
    setShowQuizEditor(true);
  };

  const handleUpdateQuizQuestion = (
    qId: string,
    patch: Partial<QuizQuestion>
  ) => {
    if (!selectedLesson) return;
    updateCurrentLesson({
      quiz: selectedLesson.quiz.map((q) =>
        q.id === qId ? { ...q, ...patch } : q
      ),
    });
  };

  const handleDeleteQuizQuestion = (qId: string) => {
    if (!selectedLesson) return;
    updateCurrentLesson({
      quiz: selectedLesson.quiz.filter((q) => q.id !== qId),
    });
  };

  const handleReloadAndCollapse = () => {
    onReloadCanvas(selectedOva);
    setHasPendingChanges(false);
    onToggleOpen(false);
  };

  return (
    <>
      {/* 1. COLLAPSED RIGHT-EDGE SLIDE TAB (Always accessible without leaving the Canvas) */}
      {!isOpen && (
        <button
          type="button"
          data-brain-ui-overlay="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleOpen(true);
          }}
          title="Desplegar Editor de la OVA hacia la izquierda sobre el lienzo"
          className={`absolute top-1/2 -translate-y-1/2 right-0 z-40 flex flex-col items-center gap-2 py-4 px-2.5 rounded-l-2xl border-l border-y shadow-2xl transition-all hover:pr-3.5 cursor-pointer group ${
            darkTrigger
              ? 'bg-slate-900/95 border-cyan-500/50 text-cyan-200 hover:bg-indigo-950'
              : 'bg-slate-900 text-white border-slate-700 hover:bg-indigo-700'
          }`}
        >
          <ChevronLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-0.5 transition-transform" />
          <FileEdit className="w-4 h-4 text-white" />
          <span
            className="text-[11px] font-bold tracking-wide uppercase"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            Editor OVA
          </span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-600 text-white">
            {selectedOva.lessons.length}L
          </span>
        </button>
      )}

      {/* 2. EXPANDED RIGHT-TO-LEFT SLIDE-OUT OVA EDITOR DRAWER (Covers Canvas while editing) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Subtle click-catcher backdrop over the uncovered strip of canvas */}
            <motion.div
              key="ova-drawer-backdrop"
              data-brain-ui-overlay="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onToggleOpen(false)}
              className="absolute inset-0 z-40 bg-slate-950/35 backdrop-blur-[1px]"
            />

            <motion.aside
              key="ova-drawer-panel"
              data-brain-ui-overlay="true"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onPointerDown={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              className="absolute inset-y-0 right-0 z-50 w-[96%] sm:w-[82%] lg:w-[74%] max-w-[980px] bg-white text-slate-900 border-l-2 border-indigo-500 shadow-[-16px_0_40px_rgba(15,23,42,0.28)] flex flex-col overflow-hidden"
            >
              {/* Drawer Sticky Top Action Bar */}
              <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold truncate">
                        Editor OVA · {canvasLabel}
                      </span>
                      {hasPendingChanges && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-semibold">
                          Sin recargar
                        </span>
                      )}
                    </div>
                    <select
                      value={selectedOva.id}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        onSelectOvaId(nextId);
                        const nextOva = ovas.find((o) => o.id === nextId);
                        if (nextOva?.lessons[0]) {
                          onSelectLessonId(nextOva.lessons[0].id);
                        }
                      }}
                      className="mt-0.5 w-full max-w-md bg-slate-800 border border-slate-700 text-white text-xs font-bold px-2 py-1 rounded-lg focus:outline-none focus:border-cyan-400 truncate"
                    >
                      {ovas.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.code} · {o.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Reload Canvas & Collapse Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleReloadAndCollapse}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 shadow-md transition-all cursor-pointer"
                    title="Recarga el lienzo con los últimos cambios de la OVA y retrae esta barra"
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:hidden">Recargar y Retraer</span>
                    <span className="hidden sm:inline">Recargar Lienzo y Retraer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleOpen(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
                    title="Retraer barra hacia la derecha"
                  >
                    <span>Retraer</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sub-bar: Lesson Tabs + Ficha Técnica Toggle + Quiz Toggle */}
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedOva.lessons.map((les) => {
                    const active = les.id === selectedLesson?.id;
                    return (
                      <button
                        key={les.id}
                        type="button"
                        onClick={() => onSelectLessonId(les.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        L{les.order}: {les.title.slice(0, 26)}
                        {les.title.length > 26 ? '…' : ''}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleAddLesson}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Lección</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowMeta((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      showMeta
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Ficha OVA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuizEditor((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      showQuizEditor
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Quiz ({selectedLesson?.quiz.length ?? 0})</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Editor Canvas */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-white select-text">
                {/* Collapsible OVA Metadata */}
                {showMeta && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                    <div className="font-bold text-slate-900">
                      Metadatos de la OVA
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Título de la OVA
                        </label>
                        <input
                          type="text"
                          value={selectedOva.title}
                          onChange={(e) =>
                            updateCurrentOva({ title: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Estado
                        </label>
                        <select
                          value={selectedOva.status}
                          onChange={(e) =>
                            updateCurrentOva({
                              status: e.target.value as 'published' | 'draft',
                            })
                          }
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-semibold"
                        >
                          <option value="published">Publicada</option>
                          <option value="draft">Borrador</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Descripción General
                      </label>
                      <textarea
                        rows={2}
                        value={selectedOva.description}
                        onChange={(e) =>
                          updateCurrentOva({ description: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {/* Active Lesson Header Inputs */}
                {selectedLesson && (
                  <>
                    <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/80 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-indigo-900 mb-1">
                            Título de la Lección 0{selectedLesson.order}
                          </label>
                          <input
                            type="text"
                            value={selectedLesson.title}
                            onChange={(e) =>
                              updateCurrentLesson({ title: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-sm font-bold bg-white border border-indigo-200 rounded-lg text-slate-900 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-indigo-900 mb-1">
                            Duración (min)
                          </label>
                          <input
                            type="number"
                            min={5}
                            value={selectedLesson.durationMinutes}
                            onChange={(e) =>
                              updateCurrentLesson({
                                durationMinutes: Number(e.target.value) || 30,
                              })
                            }
                            className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-indigo-200 rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-indigo-900 mb-1">
                          Resumen de la Lección
                        </label>
                        <input
                          type="text"
                          value={selectedLesson.summary}
                          onChange={(e) =>
                            updateCurrentLesson({ summary: e.target.value })
                          }
                          placeholder="Síntesis breve de los objetivos de esta lección..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-lg text-slate-700"
                        />
                      </div>
                    </div>

                    {/* Optional Inline Quiz Editor */}
                    {showQuizEditor && (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-indigo-600" />
                            <span>
                              Cuestionario de la Lección ({selectedLesson.quiz.length})
                            </span>
                          </h4>
                          <button
                            type="button"
                            onClick={handleAddQuizQuestion}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Añadir Pregunta</span>
                          </button>
                        </div>

                        {selectedLesson.quiz.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            Esta lección aún no tiene preguntas de quiz.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {selectedLesson.quiz.map((q, qIdx) => (
                              <div
                                key={q.id}
                                className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-xs"
                              >
                                <div className="flex items-start gap-2">
                                  <span className="font-mono font-bold text-indigo-700 mt-1">
                                    #{qIdx + 1}
                                  </span>
                                  <input
                                    type="text"
                                    value={q.question}
                                    onChange={(e) =>
                                      handleUpdateQuizQuestion(q.id, {
                                        question: e.target.value,
                                      })
                                    }
                                    className="flex-1 px-2.5 py-1 bg-slate-50 border border-slate-300 rounded-lg font-semibold"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteQuizQuestion(q.id)}
                                    className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                    title="Eliminar pregunta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div className="space-y-1 pl-6">
                                  {q.options.map((opt, optIdx) => (
                                    <div
                                      key={optIdx}
                                      className="flex items-center gap-2"
                                    >
                                      <input
                                        type="radio"
                                        name={`drawer-q-${q.id}`}
                                        checked={q.correctIndex === optIdx}
                                        onChange={() =>
                                          handleUpdateQuizQuestion(q.id, {
                                            correctIndex: optIdx,
                                          })
                                        }
                                        title="Marcar como respuesta correcta"
                                      />
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                          const nextOpts = [...q.options];
                                          nextOpts[optIdx] = e.target.value;
                                          handleUpdateQuizQuestion(q.id, {
                                            options: nextOpts,
                                          });
                                        }}
                                        className="flex-1 px-2 py-1 border border-slate-200 rounded text-xs"
                                      />
                                    </div>
                                  ))}
                                </div>
                                <div className="pl-6">
                                  <input
                                    type="text"
                                    value={q.explanation}
                                    onChange={(e) =>
                                      handleUpdateQuizQuestion(q.id, {
                                        explanation: e.target.value,
                                      })
                                    }
                                    placeholder="Explicación de la respuesta correcta..."
                                    className="w-full px-2.5 py-1 bg-emerald-50/50 border border-emerald-200 rounded text-xs text-emerald-950"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Full Notion-style Visual Block Editor */}
                    <NotionLessonBlockEditor
                      lesson={selectedLesson}
                      onUpdateLesson={updateCurrentLesson}
                    />
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
