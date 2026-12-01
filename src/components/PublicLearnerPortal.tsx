import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Printer,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { OVA } from '../types/ova';
import { LessonBlocksRenderer } from './NotionLessonBlocks';

interface PublicLearnerPortalProps {
  ovas: OVA[];
  onOpenPrintGuide: (ovaId: string) => void;
  initialOvaId?: string | null;
  initialLessonId?: string | null;
}

export const PublicLearnerPortal: React.FC<PublicLearnerPortalProps> = ({
  ovas,
  onOpenPrintGuide,
  initialOvaId,
  initialLessonId,
}) => {
  const publishedOvas = useMemo(
    () =>
      ovas
        .filter((o) => o.status === 'published')
        .map((o) => ({
          ...o,
          lessons: o.lessons.filter((l) => !l.hiddenFromPublic),
        })),
    [ovas]
  );

  const [selectedOvaId, setSelectedOvaId] = useState<string>(
    publishedOvas[0]?.id ?? ''
  );

  const currentOva =
    publishedOvas.find((o) => o.id === selectedOvaId) ?? publishedOvas[0];

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    currentOva?.lessons[0]?.id ?? ''
  );

  const currentLesson =
    currentOva?.lessons.find((l) => l.id === selectedLessonId) ??
    currentOva?.lessons[0];

  useEffect(() => {
    if (initialOvaId) {
      setSelectedOvaId(initialOvaId);
      const targetOva = publishedOvas.find((o) => o.id === initialOvaId);
      if (initialLessonId) {
        setSelectedLessonId(initialLessonId);
      } else if (targetOva?.lessons[0]) {
        setSelectedLessonId(targetOva.lessons[0].id);
      }
      setQuizAnswers({});
      setQuizSubmitted(false);
    }
  }, [initialOvaId, initialLessonId, publishedOvas]);

  // Quiz state for current lesson (stateless in DB: validates against stored correctIndex in real time)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Collapsible left-hand General OVA Catalog (collapsed by default across all OVAs)
  const [isCatalogExpanded, setIsCatalogExpanded] = useState<boolean>(false);

  const handleSelectOva = (ova: OVA) => {
    setSelectedOvaId(ova.id);
    setSelectedLessonId(ova.lessons[0]?.id ?? '');
    setQuizAnswers({});
    setQuizSubmitted(false);
    setIsCatalogExpanded(false);
  };

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  if (!currentOva) return null;

  const totalLessons = currentOva.lessons.length;
  const currentLessonIndex = currentOva.lessons.findIndex(
    (l) => l.id === currentLesson?.id
  );
  const prevLesson =
    currentLessonIndex > 0 ? currentOva.lessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < totalLessons - 1
      ? currentOva.lessons[currentLessonIndex + 1]
      : null;

  // Compute current quiz score in memory when submitted
  const quizResult = useMemo(() => {
    if (!currentLesson || currentLesson.quiz.length === 0) {
      return { correct: 0, total: 0, pct: 0 };
    }
    let correct = 0;
    currentLesson.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    });
    const total = currentLesson.quiz.length;
    return {
      correct,
      total,
      pct: Math.round((correct / total) * 100),
    };
  }, [currentLesson, quizAnswers]);

  return (
    <div className="space-y-6">
      {/* Open General Study Banner (No Learner Accounts, No Tasks) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-emerald-700">
              Portal General de Estudio Abierto (100% Libre · Sin Registro)
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentOva.programName}</span>
            {currentOva.authorName && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  Autor: {currentOva.authorName}
                </span>
              </>
            )}
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {currentOva.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onOpenPrintGuide(currentOva.id)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
        >
          <Printer className="w-4 h-4 text-indigo-600" />
          Descargar Guía de Estudio en PDF
        </button>
      </div>

      {/* Main Study Reader View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar (4 cols): Collapsible OVA Selector & Lesson Syllabus */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setIsCatalogExpanded((prev) => !prev)}
              aria-expanded={isCatalogExpanded}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">
                    Catálogo General de OVAs ({publishedOvas.length})
                  </h2>
                  {!isCatalogExpanded && (
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      Activa: <span className="font-mono text-indigo-700 font-semibold">{currentOva.code}</span>
                    </p>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md shrink-0">
                <span>{isCatalogExpanded ? 'Ocultar' : 'Cambiar'}</span>
                {isCatalogExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </span>
            </button>

            {isCatalogExpanded && (
              <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-2">
                {publishedOvas.map((ova) => {
                  const isSelected = ova.id === currentOva.id;
                  const quizCount = ova.lessons.reduce(
                    (acc, l) => acc + l.quiz.length,
                    0
                  );

                  return (
                    <button
                      key={ova.id}
                      type="button"
                      onClick={() => handleSelectOva(ova)}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50/70 border-indigo-600 text-slate-900'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span className="font-mono font-semibold text-indigo-700">
                          {ova.code}
                        </span>
                        <span className="font-mono text-slate-500">
                          {quizCount} quices
                        </span>
                      </div>
                      <div className="text-sm font-bold leading-snug">
                        {ova.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        {ova.lessons.length} lecciones · {ova.estimatedHours} horas
                        {ova.authorName ? ` · ${ova.authorName}` : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Lessons Navigation of Selected OVA */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Lecciones de la OVA ({totalLessons})
              </h3>
            </div>

            <div className="space-y-2 pt-1">
              {currentOva.lessons.map((lesson) => {
                const isSelected = lesson.id === currentLesson?.id;

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span
                        className={`font-mono ${
                          isSelected ? 'text-indigo-300' : 'text-slate-500'
                        }`}
                      >
                        Lección 0{lesson.order} · {lesson.durationMinutes} min
                      </span>
                      {lesson.quiz.length > 0 && (
                        <span
                          className={`text-[10px] font-mono ${
                            isSelected ? 'text-emerald-300' : 'text-indigo-600'
                          }`}
                        >
                          {lesson.quiz.length} preg.
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-semibold leading-snug">
                      {lesson.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Main Content (8 cols): Active Lesson Study Material & Interactive Quiz */}
        <div className="lg:col-span-8 space-y-6">
          {currentLesson && (
            <>
              <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                {/* Curricular Context Header */}
                <div className="border-b border-slate-200 pb-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-indigo-700 font-semibold">
                      {currentOva.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Lección 0{currentLesson.order} de {currentOva.lessons.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">
                      {currentLesson.durationMinutes} minutos de estudio
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-slate-900">
                    {currentLesson.title}
                  </h2>

                  <p className="text-sm text-slate-600">
                    {currentLesson.summary}
                  </p>

                  <div className="pt-1 text-xs text-slate-500">
                    <strong>Resultado de Aprendizaje (RAP):</strong>{' '}
                    {currentOva.learningOutcome}
                  </div>
                </div>

                {/* Dynamically Ordered & Public-Filtered Macro-Sections of the Lesson */}
                {(() => {
                  const order =
                    currentLesson.sectionOrder &&
                    currentLesson.sectionOrder.length > 0
                      ? currentLesson.sectionOrder
                      : (['blocks', 'quiz'] as const);
                  const hiddenSet = new Set(
                    currentLesson.hiddenSections ?? []
                  );

                  return order.map((secId) => {
                    if (hiddenSet.has(secId)) return null;

                    if (secId === 'blocks') {
                      return (
                        <div key="blocks">
                          <LessonBlocksRenderer lesson={currentLesson} />
                        </div>
                      );
                    }

                    if (secId === 'quiz' && currentLesson.quiz.length > 0) {
                      return (
                        <section
                          key="quiz"
                          className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                            <div>
                              <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                                <HelpCircle className="w-4 h-4 text-indigo-600" />
                                <span>
                                  Quiz de Autoevaluación ({currentLesson.quiz.length}{' '}
                                  {currentLesson.quiz.length === 1
                                    ? 'pregunta'
                                    : 'preguntas'})
                                </span>
                              </h3>
                              <p className="text-xs text-slate-500">
                                Comprueba tus respuestas en tiempo real contra las
                                soluciones configuradas por el instructor.
                              </p>
                            </div>

                            {quizSubmitted && (
                              <div
                                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${
                                  quizResult.pct >= 70
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                Resultado: {quizResult.correct}/{quizResult.total} (
                                {quizResult.pct}%)
                              </div>
                            )}
                          </div>

                          <div className="space-y-4">
                            {currentLesson.quiz.map((q, qIdx) => {
                              const selectedOpt = quizAnswers[q.id];
                              return (
                                <div
                                  key={q.id}
                                  className="p-4 bg-white border border-slate-200 rounded-xl space-y-2.5"
                                >
                                  <div className="text-xs font-bold text-slate-900">
                                    {qIdx + 1}. {q.question}
                                  </div>
                                  <div className="space-y-1.5">
                                    {q.options.map((opt, optIdx) => {
                                      const isChosen = selectedOpt === optIdx;
                                      const isRight = q.correctIndex === optIdx;
                                      return (
                                        <label
                                          key={optIdx}
                                          className={`flex items-center justify-between gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                                            quizSubmitted
                                              ? isRight
                                                ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                                                : isChosen
                                                ? 'bg-red-50 border-red-300 text-red-900'
                                                : 'bg-white border-slate-200 text-slate-600'
                                              : isChosen
                                              ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-medium'
                                              : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-800'
                                          }`}
                                        >
                                          <div className="flex items-center gap-2.5">
                                            <input
                                              type="radio"
                                              name={`quiz-${q.id}`}
                                              checked={isChosen}
                                              onChange={() => {
                                                setQuizAnswers((prev) => ({
                                                  ...prev,
                                                  [q.id]: optIdx,
                                                }));
                                              }}
                                            />
                                            <span>{opt}</span>
                                          </div>
                                          {quizSubmitted && isRight && (
                                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 font-bold shrink-0">
                                              <CheckCircle2 className="w-3.5 h-3.5" />
                                              Respuesta Correcta
                                            </span>
                                          )}
                                        </label>
                                      );
                                    })}
                                  </div>
                                  {quizSubmitted && q.explanation && (
                                    <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 pt-1">
                                      <strong>Explicación del Instructor:</strong>{' '}
                                      {q.explanation}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-end gap-3">
                            {quizSubmitted && (
                              <button
                                type="button"
                                onClick={() => {
                                  setQuizAnswers({});
                                  setQuizSubmitted(false);
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reintentar Quiz
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setQuizSubmitted(true)}
                              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                            >
                              Verificar Respuestas Correctas
                            </button>
                          </div>
                        </section>
                      );
                    }

                    return null;
                  });
                })()}

                {/* Sequential Pagination Footer */}
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  {prevLesson ? (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(prevLesson.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      ← Lección 0{prevLesson.order}: {prevLesson.title}
                    </button>
                  ) : (
                    <div />
                  )}
                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(nextLesson.id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                    >
                      Siguiente: Lección 0{nextLesson.order} →
                    </button>
                  )}
                </div>
              </article>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
