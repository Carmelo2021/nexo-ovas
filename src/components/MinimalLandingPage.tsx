import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  HelpCircle,
  Lock,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { GraphNode, OVA } from '../types/ova';

interface MinimalLandingPageProps {
  ovas: OVA[];
  nodes: GraphNode[];
  isInstructorAuth: boolean;
  onEnterOvaLesson: (ovaId: string, lessonId?: string) => void;
  onEnterInstructorStudio: () => void;
  onOpenPrintGuide: (ovaId: string) => void;
}

export const MinimalLandingPage: React.FC<MinimalLandingPageProps> = ({
  ovas,
  isInstructorAuth,
  onEnterOvaLesson,
  onEnterInstructorStudio,
}) => {
  const publishedOvas = useMemo(
    () => ovas.filter((o) => o.status === 'published'),
    [ovas]
  );

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredOvaId, setHoveredOvaId] = useState<string | null>(null);

  // Filtered Public OVAs
  const visibleOvas = useMemo(() => {
    return publishedOvas.filter((ova) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ova.title.toLowerCase().includes(q) ||
        ova.description.toLowerCase().includes(q) ||
        ova.code.toLowerCase().includes(q) ||
        (ova.authorName && ova.authorName.toLowerCase().includes(q));
      return matchesSearch;
    });
  }, [publishedOvas, searchQuery]);

  // Recent OVA Publications Stream
  const recentPublications = useMemo(() => {
    return publishedOvas
      .map((ova) => ({
        id: `pub-${ova.id}`,
        ova,
        updatedAt: ova.updatedAt,
        quizCount: ova.lessons.reduce((acc, l) => acc + l.quiz.length, 0),
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [publishedOvas]);

  return (
    <div className="landing-paper-surface min-h-[calc(100vh-7.5rem)] rounded-2xl border border-stone-300/90 overflow-hidden shadow-xs flex flex-col">
      {/* 1. CLEAN MINIMALIST HEADER & SEARCH BAR */}
      <section className="border-b border-stone-300/80 px-6 sm:px-8 py-6 lg:py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-stone-500">
            <span className="h-2 w-2 rounded-full bg-[#d94e34]" />
            <span>Catálogo General Abierto · Sin Cuentas de Estudiante</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-950 leading-tight font-display">
            Objetos Virtuales de Aprendizaje, laboratorios en vivo y quices interactivos.
          </h1>
        </div>

        {/* Minimalist Search & Instructor Access */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar OVA o autor..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900 transition-all"
            />
          </div>

          <button
            type="button"
            onClick={onEnterInstructorStudio}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 hover:text-[#d94e34] transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isInstructorAuth ? 'Estudio Docente' : 'Acceso Instructor / SysAdmin'}</span>
          </button>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-300/80">
        {/* LEFT COLUMN (9 COLS): CLEAN OVA PUBLICATIONS */}
        <div className="lg:col-span-9 divide-y divide-stone-300/80">
          {visibleOvas.map((ova) => {
            const isHovered = hoveredOvaId === ova.id;
            const totalQuizzes = ova.lessons.reduce(
              (acc, l) => acc + l.quiz.length,
              0
            );

            return (
              <motion.article
                key={ova.id}
                onMouseEnter={() => setHoveredOvaId(ova.id)}
                onMouseLeave={() => setHoveredOvaId(null)}
                className="relative p-6 sm:p-8 bg-transparent hover:bg-white/80 transition-colors"
              >
                <motion.div
                  initial={false}
                  animate={{
                    scaleY: isHovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 top-0 bottom-0 w-1 bg-[#d94e34] origin-top"
                />

                <div className="space-y-3">
                  {/* Top Row: Title on Left + Metadata Information in Top-Right */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-xl sm:text-2xl font-bold text-stone-950 leading-snug font-display">
                        {ova.title}
                      </h2>
                      {ova.authorName && (
                        <div className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                          <UserCheck className="w-3.5 h-3.5 text-[#1c5d43]" />
                          <span>Autor: {ova.authorName}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-stone-500 shrink-0 sm:text-right">
                      <span className="px-2 py-0.5 bg-stone-900 text-stone-100 rounded font-semibold">
                        {ova.code}
                      </span>
                      <span>·</span>
                      <span>{ova.lessons.length} lecciones</span>
                      <span>·</span>
                      <span>{totalQuizzes} quices</span>
                      <span>·</span>
                      <span>{ova.estimatedHours}h</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-stone-600 leading-relaxed max-w-3xl">
                    {ova.description}
                  </p>

                  {/* Single Clean Button to Enter the OVA */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        onEnterOvaLesson(ova.id, ova.lessons[0]?.id)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-[#d94e34] rounded-lg transition-colors group"
                    >
                      <span>Entrar a la OVA y Practicar</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}

          {visibleOvas.length === 0 && (
            <div className="p-12 text-center text-sm text-stone-500">
              No se encontraron OVAs públicos con ese criterio de búsqueda.
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (3 COLS): RECENT PUBLICATIONS & QUIZ / LESSON DIRECTORY */}
        <aside className="lg:col-span-3 bg-[#f3f1ea]/60 flex flex-col">
          <div className="px-4 py-3.5 border-b border-stone-300/80 space-y-1 bg-[#f1efe8]/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#1c5d43]" />
                <span>OVAs y Quices Activos</span>
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Acceso general para todos los estudiantes sin registro ni tareas.
            </p>
          </div>

          <div className="p-4 space-y-3 overflow-y-auto">
            {recentPublications.map((pub) => (
              <motion.div
                key={pub.id}
                whileHover={{ x: 2 }}
                onClick={() =>
                  onEnterOvaLesson(pub.ova.id, pub.ova.lessons[0]?.id)
                }
                className="p-3 bg-white/90 border border-stone-300/80 hover:border-[#1c5d43] rounded-lg cursor-pointer transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-[#1c5d43] font-semibold">
                    {pub.ova.code}
                  </span>
                  <span className="text-stone-500">{pub.updatedAt}</span>
                </div>
                <div className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                  {pub.ova.title}
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-500 font-mono pt-1 border-t border-stone-100">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {pub.ova.lessons.length} lecciones
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold">
                    <HelpCircle className="w-3 h-3" />
                    {pub.quizCount} preguntas quiz
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
