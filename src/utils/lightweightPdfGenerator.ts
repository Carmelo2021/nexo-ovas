import { InstructorCredentials, Lesson, LessonBlock, OVA } from '../types/ova';
import { ensureLessonBlocks } from '../components/NotionLessonBlocks';

/**
 * MicroPDF Libre Engine — Lightweight, zero-dependency ISO 32000-1 (PDF 1.4) binary generator.
 * Generates a real downloadable multi-page A4 PDF file directly in the browser or Android WebView
 * without invoking window.print(). Supports WinAnsi / Latin-1 Spanish characters.
 */

function stripHtmlAndMarkdown(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, '$1 ($2)')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Converts a UTF-8 JS string to a PDF literal string escaped in WinAnsi (CP1252 / Latin-1) octal/char format.
 */
function sanitizeForWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '\xb7') // Middle dot / bullet in Latin-1
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ');
}

function toPdfWinAnsiLiteral(text: string): string {
  const sanitized = sanitizeForWinAnsi(text);

  let out = '(';
  for (let i = 0; i < sanitized.length; i++) {
    const code = sanitized.charCodeAt(i);
    if (code === 0x28 || code === 0x29 || code === 0x5c) {
      out += '\\' + sanitized[i];
    } else if (code >= 0x20 && code <= 0x7e) {
      out += sanitized[i];
    } else if (code >= 0xa0 && code <= 0xff) {
      out += '\\' + code.toString(8).padStart(3, '0');
    } else {
      out += ' ';
    }
  }
  out += ')';
  return out;
}

/**
 * Standard Adobe Font Metrics (AFM) 1000-unit glyph widths for Type1 Helvetica (F1) and Helvetica-Bold (F2).
 * Courier (F3) is monospaced at 600 units per character.
 */
const HELVETICA_CHAR_WIDTHS: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
  '@': 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722,
  S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, '[': 278,
  '\\': 278, ']': 278, '^': 469, _: 556, '`': 333, a: 556, b: 556, c: 500, d: 556,
  e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556,
  o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500,
  y: 500, z: 500, '{': 334, '|': 260, '}': 334, '~': 584,
  á: 556, é: 556, í: 278, ó: 556, ú: 556, ü: 556, ñ: 556,
  Á: 667, É: 667, Í: 278, Ó: 778, Ú: 722, Ü: 722, Ñ: 722,
  '¿': 611, '¡': 333, '\xb7': 278, '«': 556, '»': 556, '°': 400,
};

function measurePdfTextWidthPt(
  rawText: string,
  font: 'F1' | 'F2' | 'F3',
  fontSize: number
): number {
  const text = sanitizeForWinAnsi(rawText);
  if (font === 'F3') {
    return text.length * 0.6 * fontSize;
  }
  const boldMultiplier = font === 'F2' ? 1.055 : 1.0;
  let totalUnits = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    totalUnits += HELVETICA_CHAR_WIDTHS[ch] ?? 556;
  }
  return (totalUnits / 1000) * fontSize * boldMultiplier;
}

function splitOversizedTokenToFit(
  token: string,
  maxWidthPt: number,
  font: 'F1' | 'F2' | 'F3',
  fontSize: number
): string[] {
  if (measurePdfTextWidthPt(token, font, fontSize) <= maxWidthPt) {
    return [token];
  }
  const chunks: string[] = [];
  let current = '';
  for (let i = 0; i < token.length; i++) {
    const next = current + token[i];
    if (current.length > 0 && measurePdfTextWidthPt(next, font, fontSize) > maxWidthPt) {
      chunks.push(current);
      current = token[i];
    } else {
      current = next;
    }
  }
  if (current) {
    chunks.push(current);
  }
  return chunks;
}

interface WrappedPdfLine {
  text: string;
  isLastInParagraph: boolean;
  isBlank?: boolean;
}

function wrapTextToWidthPt(
  text: string,
  opts: {
    font: 'F1' | 'F2' | 'F3';
    size: number;
    indentX?: number;
    maxWidthOverridePt?: number;
    preserveLeadingSpaces?: boolean;
  }
): WrappedPdfLine[] {
  const maxWidthPt =
    opts.maxWidthOverridePt ??
    PAGE_W - MARGIN_X * 2 - (opts.indentX ?? 0) - 2;
  const paragraphs = text.split('\n');
  const result: WrappedPdfLine[] = [];

  for (const para of paragraphs) {
    const cleaned = opts.preserveLeadingSpaces
      ? para.replace(/\t/g, '  ').trimEnd()
      : para.trim();
    if (!cleaned) {
      result.push({ text: '', isLastInParagraph: true, isBlank: true });
      continue;
    }

    const leadingMatch = opts.preserveLeadingSpaces
      ? cleaned.match(/^\s+/)
      : null;
    const leadingPrefix = leadingMatch ? leadingMatch[0] : '';
    const rawWords = cleaned.trim().split(/\s+/);
    const safeWords: string[] = [];
    for (const w of rawWords) {
      safeWords.push(
        ...splitOversizedTokenToFit(w, maxWidthPt - 12, opts.font, opts.size)
      );
    }

    const paraLines: string[] = [];
    let currentLine = leadingPrefix;

    for (const word of safeWords) {
      const candidate =
        currentLine.trim().length === 0
          ? currentLine + word
          : currentLine + ' ' + word;
      if (
        currentLine.trim().length === 0 ||
        measurePdfTextWidthPt(candidate, opts.font, opts.size) <= maxWidthPt
      ) {
        currentLine = candidate;
      } else {
        paraLines.push(currentLine);
        currentLine = leadingPrefix + word;
      }
    }
    if (currentLine.trim().length > 0) {
      paraLines.push(currentLine);
    }

    paraLines.forEach((lineText, idx) => {
      result.push({
        text: lineText,
        isLastInParagraph: idx === paraLines.length - 1,
      });
    });
  }

  return result;
}

interface PdfPageBuilder {
  commands: string[];
  cursorY: number;
}

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN_X = 46;
const TOP_Y = PAGE_H - 52;
const BOTTOM_Y = 54;

export function generateAndDownloadOvaPdf(options: {
  ova: OVA;
  instructor: InstructorCredentials;
  includeQuizAnswers?: boolean;
}): { fileName: string; pageCount: number } {
  const { ova, instructor, includeQuizAnswers = false } = options;

  const pages: PdfPageBuilder[] = [];

  const startNewPage = (): PdfPageBuilder => {
    const page: PdfPageBuilder = {
      commands: [],
      cursorY: TOP_Y,
    };
    pages.push(page);

    // Subtle running header on pages 2+ (clamped to page width)
    if (pages.length > 1) {
      const runningHeaderLines = wrapTextToWidthPt(
        `SENA · Guía de Estudio OVA: ${ova.code} — ${ova.title}`,
        { font: 'F1', size: 8.5 }
      );
      const headerText = runningHeaderLines[0]?.text ?? `SENA · ${ova.code}`;
      page.commands.push(
        '0.45 0.50 0.58 rg',
        'BT /F1 8.5 Tf',
        `${MARGIN_X} ${PAGE_H - 30} Td`,
        `${toPdfWinAnsiLiteral(headerText)} Tj`,
        'ET',
        '0.82 0.85 0.90 RG 0.6 w',
        `${MARGIN_X} ${PAGE_H - 36} m ${PAGE_W - MARGIN_X} ${PAGE_H - 36} l S`
      );
      page.cursorY = PAGE_H - 56;
    }
    return page;
  };

  let currentPage = startNewPage();

  const ensureVerticalSpace = (neededPt: number) => {
    if (currentPage.cursorY - neededPt < BOTTOM_Y) {
      currentPage = startNewPage();
    }
  };

  const writeWrappedText = (
    rawText: string,
    opts: {
      font: 'F1' | 'F2' | 'F3'; // F1: Helvetica, F2: Helvetica-Bold, F3: Courier
      size: number;
      lineHeight: number;
      colorRgb?: [number, number, number];
      indentX?: number;
      maxWidthOverridePt?: number;
      justify?: boolean;
      paragraphGap?: number;
      preserveLeadingSpaces?: boolean;
    }
  ) => {
    const [r, g, b] = opts.colorRgb ?? [0.08, 0.11, 0.18];
    const indentX = opts.indentX ?? 0;
    const x = MARGIN_X + indentX;
    const maxWidthPt =
      opts.maxWidthOverridePt ?? PAGE_W - MARGIN_X * 2 - indentX - 2;
    const wrappedLines = wrapTextToWidthPt(rawText, {
      font: opts.font,
      size: opts.size,
      indentX,
      maxWidthOverridePt: maxWidthPt,
      preserveLeadingSpaces: opts.preserveLeadingSpaces,
    });

    for (const lineObj of wrappedLines) {
      if (lineObj.isBlank || !lineObj.text) {
        currentPage.cursorY -= opts.lineHeight * 0.55;
        continue;
      }
      ensureVerticalSpace(opts.lineHeight + 3);

      let twCommand = '';
      let resetTwCommand = '';
      const isBulletLine = /^\s*([\xb7•\-*]|\d+[.)])\s+/.test(lineObj.text);

      if (opts.justify && !lineObj.isLastInParagraph && !isBulletLine) {
        const spaceMatches = lineObj.text.match(/ /g);
        const spaceCount = spaceMatches ? spaceMatches.length : 0;
        if (spaceCount >= 2) {
          const lineWidthPt = measurePdfTextWidthPt(
            lineObj.text,
            opts.font,
            opts.size
          );
          const extraPt = maxWidthPt - lineWidthPt;
          const tw = extraPt / spaceCount;
          if (tw > 0.05 && tw <= 5.5) {
            twCommand = `${tw.toFixed(3)} Tw `;
            resetTwCommand = ' 0 Tw';
          }
        }
      }

      currentPage.commands.push(
        `${r} ${g} ${b} rg`,
        `BT /${opts.font} ${opts.size} Tf`,
        `${x.toFixed(2)} ${currentPage.cursorY.toFixed(2)} Td`,
        `${twCommand}${toPdfWinAnsiLiteral(lineObj.text)} Tj${resetTwCommand}`,
        'ET'
      );
      currentPage.cursorY -= opts.lineHeight;
      if (lineObj.isLastInParagraph && opts.paragraphGap) {
        currentPage.cursorY -= opts.paragraphGap;
      }
    }
  };

  // --- 1. COVER / INSTITUTIONAL SENA HEADER BANNER ---
  const bannerInnerWidthPt = PAGE_W - MARGIN_X * 2 - 32;
  const bannerTitleLines = wrapTextToWidthPt(ova.title, {
    font: 'F2',
    size: 13,
    maxWidthOverridePt: bannerInnerWidthPt,
  }).slice(0, 2);
  const bannerH = bannerTitleLines.length > 1 ? 88 : 74;
  const bannerY = currentPage.cursorY - bannerH + 14;

  currentPage.commands.push(
    '0.07 0.10 0.21 rg',
    `${MARGIN_X} ${bannerY.toFixed(2)} ${PAGE_W - MARGIN_X * 2} ${bannerH} re f`,
    '0.22 0.74 0.97 rg',
    `${MARGIN_X} ${bannerY.toFixed(2)} 5 ${bannerH} re f`,
    '0.65 0.92 0.99 rg',
    'BT /F2 8.5 Tf',
    `${MARGIN_X + 16} ${(bannerY + bannerH - 19).toFixed(2)} Td`,
    `${toPdfWinAnsiLiteral(`SERVICIO NACIONAL DE APRENDIZAJE SENA · GUÍA OFICIAL DE ESTUDIO OVA (${ova.code})`)} Tj`,
    'ET'
  );

  bannerTitleLines.forEach((tLine, idx) => {
    currentPage.commands.push(
      '1 1 1 rg',
      'BT /F2 13 Tf',
      `${MARGIN_X + 16} ${(bannerY + bannerH - 38 - idx * 15).toFixed(2)} Td`,
      `${toPdfWinAnsiLiteral(tLine.text)} Tj`,
      'ET'
    );
  });

  currentPage.commands.push(
    '0.80 0.85 0.93 rg',
    'BT /F1 9 Tf',
    `${MARGIN_X + 16} ${(bannerY + 13).toFixed(2)} Td`,
    `${toPdfWinAnsiLiteral(`Código: ${ova.code} · Duración: ${ova.estimatedHours} horas · Instructor: ${instructor.instructorName}`)} Tj`,
    'ET'
  );
  currentPage.cursorY = bannerY - 18;

  // Curricular Metadata Box
  const metaLines = [
    `Programa: ${ova.programName}`,
    `Competencia: ${ova.competence || 'Desarrollo de Software'}`,
    `Resultado de Aprendizaje (RAP): ${ova.learningOutcome || ova.description}`,
    `Centro de Formación: ${instructor.centerName} (${instructor.regionalName})`,
  ];
  for (const mLine of metaLines) {
    writeWrappedText(mLine, {
      font: 'F1',
      size: 9.5,
      lineHeight: 14,
      colorRgb: [0.2, 0.25, 0.33],
      justify: true,
      paragraphGap: 2,
    });
  }

  currentPage.cursorY -= 6;
  writeWrappedText(ova.description, {
    font: 'F1',
    size: 10,
    lineHeight: 15.5,
    colorRgb: [0.1, 0.14, 0.22],
    justify: true,
    paragraphGap: 5,
  });
  currentPage.cursorY -= 10;

  // --- 2. ITERATE OVER VISIBLE LESSONS & SECTIONS ---
  const visibleLessons: Lesson[] = ova.lessons.filter(
    (l) => !l.hiddenFromPublic
  );

  visibleLessons.forEach((lesson) => {
    const lessonHeaderText = `LECCIÓN 0${lesson.order}: ${lesson.title.toUpperCase()} (${lesson.durationMinutes} MIN)`;
    const lessonHeaderLines = wrapTextToWidthPt(lessonHeaderText, {
      font: 'F2',
      size: 10.5,
      indentX: 12,
      maxWidthOverridePt: PAGE_W - MARGIN_X * 2 - 24,
    });
    const lBarH = 12 + lessonHeaderLines.length * 14;
    ensureVerticalSpace(lBarH + 42);

    // Lesson Header Bar (auto-expands height if title wraps to 2 lines)
    const lBarY = currentPage.cursorY - lBarH + 8;
    currentPage.commands.push(
      '0.93 0.95 0.99 rg',
      `${MARGIN_X} ${lBarY.toFixed(2)} ${PAGE_W - MARGIN_X * 2} ${lBarH} re f`,
      '0.26 0.22 0.79 rg',
      `${MARGIN_X} ${lBarY.toFixed(2)} 4 ${lBarH} re f`
    );
    currentPage.cursorY = lBarY + lBarH - 15;
    writeWrappedText(lessonHeaderText, {
      font: 'F2',
      size: 10.5,
      lineHeight: 14,
      colorRgb: [0.12, 0.16, 0.38],
      indentX: 12,
      maxWidthOverridePt: PAGE_W - MARGIN_X * 2 - 24,
    });
    currentPage.cursorY = lBarY - 12;

    if (lesson.summary) {
      writeWrappedText(lesson.summary, {
        font: 'F1',
        size: 9.5,
        lineHeight: 14.5,
        colorRgb: [0.32, 0.38, 0.48],
        justify: true,
        paragraphGap: 5,
      });
      currentPage.cursorY -= 4;
    }

    const hiddenSections = new Set(lesson.hiddenSections ?? []);
    const sectionOrder =
      lesson.sectionOrder && lesson.sectionOrder.length > 0
        ? lesson.sectionOrder
        : (['blocks', 'quiz'] as const);

    for (const secKey of sectionOrder) {
      if (hiddenSections.has(secKey)) continue;

      if (secKey === 'blocks') {
        const rawBlocks = ensureLessonBlocks(lesson);
        const visibleBlocks: LessonBlock[] = [];
        let sectionHidden = false;
        for (const b of rawBlocks) {
          if (b.type === 'heading') {
            sectionHidden = Boolean(b.hiddenFromPublic);
          }
          if (sectionHidden || b.hiddenFromPublic) continue;
          visibleBlocks.push(b);
        }

        for (const blk of visibleBlocks) {
          const cleanContent = stripHtmlAndMarkdown(blk.content);

          if (blk.type === 'heading') {
            ensureVerticalSpace(30);
            currentPage.cursorY -= 5;
            writeWrappedText(stripHtmlAndMarkdown(blk.title || blk.content), {
              font: 'F2',
              size: 11,
              lineHeight: 15.5,
              colorRgb: [0.18, 0.22, 0.55],
              paragraphGap: 3,
            });
          } else if (blk.type === 'quote') {
            ensureVerticalSpace(40);
            const qTitle = blk.title ? `Referencia: ${blk.title}` : 'Cita Bibliográfica';
            const qAuthor = blk.quoteAuthor ? ` — ${blk.quoteAuthor}` : '';
            writeWrappedText(`${qTitle}${qAuthor}`, {
              font: 'F2',
              size: 9.5,
              lineHeight: 14,
              colorRgb: [0.55, 0.32, 0.05],
              indentX: 10,
              paragraphGap: 2,
            });
            writeWrappedText(`"${cleanContent}"`, {
              font: 'F1',
              size: 9.5,
              lineHeight: 14.5,
              colorRgb: [0.25, 0.2, 0.12],
              indentX: 14,
              justify: true,
              paragraphGap: 6,
            });
          } else if (blk.type === 'code') {
            ensureVerticalSpace(38);
            if (blk.title) {
              writeWrappedText(
                `Código (${blk.codeLanguage || 'javascript'}): ${blk.title}`,
                {
                  font: 'F2',
                  size: 9,
                  lineHeight: 13.5,
                  colorRgb: [0.15, 0.25, 0.4],
                  indentX: 8,
                  paragraphGap: 2,
                }
              );
            }
            const codeLines = blk.content.split('\n').slice(0, 32);
            for (const cLine of codeLines) {
              const isCommentLine = /^\s*(\/\/|\/\*|\*)/.test(cLine);
              writeWrappedText(cLine || ' ', {
                font: 'F3',
                size: 8.5,
                lineHeight: 12,
                // Render code comments in light slate-gray and code in emerald
                colorRgb: isCommentLine
                  ? [0.47, 0.53, 0.61]
                  : [0.08, 0.32, 0.24],
                indentX: 14,
                preserveLeadingSpaces: true,
              });
            }
            currentPage.cursorY -= 6;
          } else if (blk.type === 'exercise') {
            ensureVerticalSpace(38);
            const badge =
              blk.exerciseCategory === 'corto'
                ? 'Ejercicio Corto'
                : 'Ejercicio de Desarrollo';
            writeWrappedText(
              `[${badge} · ${blk.exerciseDifficulty || 'Práctico'}] ${blk.title || ''}`,
              {
                font: 'F2',
                size: 9.5,
                lineHeight: 14,
                colorRgb: [0.06, 0.42, 0.32],
                indentX: 6,
                paragraphGap: 2,
              }
            );
            writeWrappedText(cleanContent, {
              font: 'F1',
              size: 9.5,
              lineHeight: 14.5,
              colorRgb: [0.15, 0.2, 0.28],
              indentX: 10,
              justify: true,
              paragraphGap: 6,
            });
          } else {
            if (blk.title && blk.type !== 'text') {
              writeWrappedText(blk.title, {
                font: 'F2',
                size: 10,
                lineHeight: 14.5,
                colorRgb: [0.12, 0.16, 0.26],
                paragraphGap: 2,
              });
            }
            if (cleanContent) {
              writeWrappedText(cleanContent, {
                font: 'F1',
                size: 10,
                lineHeight: 15.8,
                colorRgb: [0.14, 0.18, 0.25],
                justify: true,
                paragraphGap: 6,
              });
            }
          }
        }
      }

      if (secKey === 'quiz' && lesson.quiz.length > 0) {
        ensureVerticalSpace(48);
        currentPage.cursorY -= 4;
        writeWrappedText(
          `CUESTIONARIO DE AUTOEVALUACIÓN — LECCIÓN 0${lesson.order}`,
          {
            font: 'F2',
            size: 10,
            lineHeight: 15,
            colorRgb: [0.15, 0.22, 0.55],
            paragraphGap: 4,
          }
        );
        lesson.quiz.forEach((q, qIdx) => {
          ensureVerticalSpace(36);
          writeWrappedText(`${qIdx + 1}. ${q.question}`, {
            font: 'F2',
            size: 9.5,
            lineHeight: 14,
            colorRgb: [0.1, 0.14, 0.22],
            indentX: 6,
            justify: true,
            paragraphGap: 2,
          });
          q.options.forEach((opt, optIdx) => {
            const isCorrect = includeQuizAnswers && q.correctIndex === optIdx;
            const suffix = isCorrect ? '  [RESPUESTA CORRECTA]' : '';
            writeWrappedText(
              `${String.fromCharCode(65 + optIdx)}) ${opt}${suffix}`,
              {
                font: isCorrect ? 'F2' : 'F1',
                size: 9,
                lineHeight: 13.5,
                colorRgb: isCorrect ? [0.04, 0.48, 0.32] : [0.24, 0.28, 0.36],
                indentX: 16,
                justify: true,
                paragraphGap: 1.5,
              }
            );
          });
          currentPage.cursorY -= 4;
        });
      }
    }

    currentPage.cursorY -= 12;
  });

  // Add Footer Page Numbers to every page
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.commands.push(
      '0.82 0.85 0.90 RG 0.6 w',
      `${MARGIN_X} 38 m ${PAGE_W - MARGIN_X} 38 l S`,
      '0.45 0.50 0.58 rg',
      'BT /F1 8.5 Tf',
      `${MARGIN_X} 24 Td`,
      `${toPdfWinAnsiLiteral(`NexoOVA Studio · Formación Profesional Integral SENA · Página ${idx + 1} de ${totalPages}`)} Tj`,
      'ET'
    );
  });

  // --- 3. ASSEMBLE ISO 32000-1 PDF 1.4 OBJECTS & XREF TABLE ---
  // Object IDs:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Helvetica)
  // 4: Font F2 (Helvetica-Bold)
  // 5: Font F3 (Courier)
  // 6 + i*2: Page i
  // 7 + i*2: Content Stream for Page i
  const objects: string[] = [];

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  const pageRefs = pages.map((_, idx) => `${6 + idx * 2} 0 R`).join(' ');
  objects[2] = `<< /Type /Pages /Kids [ ${pageRefs} ] /Count ${pages.length} >>`;
  objects[3] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objects[5] =
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>';

  pages.forEach((p, idx) => {
    const pageObjId = 6 + idx * 2;
    const streamObjId = 7 + idx * 2;
    const streamBody = p.commands.join('\n');
    objects[pageObjId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> ` +
      `/Contents ${streamObjId} 0 R >>`;
    objects[streamObjId] =
      `<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`;
  });

  let pdfString = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdfString.length;
    pdfString += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xrefOffset = pdfString.length;
  pdfString += `xref\n0 ${objects.length}\n`;
  pdfString += '0000000000 65535 f \n';
  for (let id = 1; id < objects.length; id++) {
    pdfString += `${offsets[id].toString().padStart(10, '0')} 00000 n \n`;
  }

  pdfString +=
    `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF`;

  // Encode to Latin-1 / WinAnsi bytes (1:1 char-to-byte mapping so xref offsets stay exact)
  const bytes = new Uint8Array(pdfString.length);
  for (let i = 0; i < pdfString.length; i++) {
    bytes[i] = pdfString.charCodeAt(i) & 0xff;
  }

  const fileName = `Guia_Estudio_SENA_${ova.code}.pdf`;
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);

  return { fileName, pageCount: pages.length };
}
