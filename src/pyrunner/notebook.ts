// Build-time loader for each lesson's real `.ipynb` notebook.
// Parses Markdown and Code cells into structured blocks for the Colab-style multi-cell UI.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findLesson } from '../course';
import { getPyPreset } from './presets';

export type NbCell =
  | { type: 'markdown'; html: string }
  | { type: 'code'; source: string; codeIndex: number };

export interface ParsedNotebook {
  cells: NbCell[];
  codeCount: number;
  packages: string[];
  datasets: string[];
  unsupported: boolean;
}

const PKG_MAP: Record<string, string> = {
  numpy: 'numpy',
  pandas: 'pandas',
  sklearn: 'scikit-learn',
  matplotlib: 'matplotlib',
  scipy: 'scipy',
  xgboost: 'xgboost',
  mlxtend: 'mlxtend',
};

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderInline(text: string): string {
  // Preserve inline code spans before escaping/formatting the rest.
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map(part => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return `<code>${esc(part.slice(1, -1))}</code>`;
    }
    let out = esc(part);
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, lbl, url) =>
      `<a href="${url}" target="_blank" rel="noopener">${lbl}</a>`);
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return out;
  }).join('');
}

function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) { i++; continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length + 2; // h3..h5 inside the lesson tab
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      i++;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^#{1,3}\s+/.test(lines[i].trim()) && !/^[-*]\s+/.test(lines[i].trim())) {
      para.push(renderInline(lines[i].trim()));
      i++;
    }
    out.push(`<p>${para.join(' ')}</p>`);
  }
  return out.join('\n');
}

function toText(src: string | string[] | undefined): string {
  if (!src) return '';
  return Array.isArray(src) ? src.join('') : src;
}

export function loadLessonNotebook(lessonKey: string): ParsedNotebook {
  const lesson = findLesson(lessonKey);
  const preset = getPyPreset(lessonKey);
  if (!lesson) {
    return { cells: [], codeCount: 0, packages: preset.packages, datasets: preset.datasets, unsupported: Boolean(preset.unsupported) };
  }

  const raw = JSON.parse(readFileSync(join(process.cwd(), lesson.notebook), 'utf8')) as {
    cells?: Array<{ cell_type: string; source?: string | string[] }>;
  };
  const cells: NbCell[] = [];
  const pkgSet = new Set<string>(preset.packages);
  const dsSet = new Set<string>(preset.datasets);
  let codeIndex = 0;

  for (const c of raw.cells ?? []) {
    const text = toText(c.source);
    if (!text.trim()) continue;
    if (c.cell_type === 'markdown') {
      cells.push({ type: 'markdown', html: renderMarkdown(text) });
    } else if (c.cell_type === 'code') {
      cells.push({ type: 'code', source: text.replace(/\n$/, ''), codeIndex: codeIndex++ });
      for (const m of text.matchAll(/^(?:import|from)\s+([a-zA-Z0-9_]+)/gm)) {
        if (PKG_MAP[m[1]]) pkgSet.add(PKG_MAP[m[1]]);
      }
      if (/^%pip\s+install.*\bmlxtend\b/m.test(text)) pkgSet.add('mlxtend');
      for (const m of text.matchAll(/datasets\/([a-zA-Z0-9_.-]+\.csv)/g)) {
        dsSet.add(m[1]);
      }
    }
  }

  return {
    cells,
    codeCount: codeIndex,
    packages: [...pkgSet],
    datasets: [...dsSet],
    unsupported: lessonKey === '8/cnn' || Boolean(preset.unsupported),
  };
}
