// Build-time loader for each lesson's real `.ipynb` notebook.
// Parses Markdown and Code cells into flat `cells` plus collapsible `sections` grouped by `## ` headings,
// tagging Core and Visual sections for visual emphasis.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findLesson } from '../course';
import { getPyPreset } from './presets';

export type NbCell =
  | { type: 'markdown'; html: string }
  | { type: 'code'; source: string; codeIndex: number };

export interface NbSection {
  id: number;
  title: string;
  kind: 'normal' | 'core' | 'visual';
  cells: NbCell[];
  codeIndices: number[];
}

export interface ParsedNotebook {
  introHtml: string;
  sections: NbSection[];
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

const CORE_RE = /\b(fit (?:the |and |on )|train |build (?:the |and )|find frequent|turn groups into rules|run the search|k-fold|take steps downhill|give uncertain ads|draw one possible|one-hot encoding|option b:|k-nn with scaling|compare two thresholds|make a quick chart)\b/i;
const VISUAL_RE = /^(\d+\.\s*)?(see it|draw the decision|draw it|draw the heatmap|plot the curves)/i;

function classifyHeading(title: string): 'normal' | 'core' | 'visual' {
  if (CORE_RE.test(title)) return 'core';
  if (VISUAL_RE.test(title)) return 'visual';
  return 'normal';
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function renderInline(text: string): string {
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
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length + 2;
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

export interface TryTarget {
  text: string;
  cellIndex: number;
  token: string | null;
  line: number | null;
}

const KNOWN_TRY_TOKENS = [
  'StandardScaler', 'OneHotEncoder', 'PolynomialFeatures', 'KNeighborsClassifier', 'LogisticRegression',
  'early_stopping_rounds', 'feature_importances_', 'support_vectors_', 'learning_rate', 'min_support',
  'n_estimators', 'n_neighbors', 'random_state', 'n_components', 'n_clusters', 'drop_first',
  'statistics_', 'max_depth', 'test_size', 'n_splits', 'strategy', 'support_', 'epsilon',
  'theta_', 'degree', 'kernel', 'gamma', 'alpha', 'var_', 'sc_y', 'eps', 'describe', 'head', 'tail',
];

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function extractCandidateTokens(prompt: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (tok: string) => {
    const clean = tok.trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push(clean);
  };
  for (const m of prompt.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*=\s*[^,)\s;]+/g)) {
    add(m[1]);
  }
  for (const tok of KNOWN_TRY_TOKENS) {
    if (new RegExp(`\\b${escRe(tok)}\\b`).test(prompt)) add(tok);
  }
  for (const m of prompt.matchAll(/\b([A-Za-z][A-Za-z0-9_]*_[A-Za-z0-9_]*|[A-Z][a-z]+[A-Z][A-Za-z0-9]*)\b/g)) {
    add(m[1]);
  }
  return out;
}

export function matchTryTargets(colabTry: string[], nb: ParsedNotebook): TryTarget[] {
  const codeCells = nb.cells.filter((c): c is Extract<NbCell, { type: 'code' }> => c.type === 'code');
  if (!colabTry.length || !codeCells.length) return [];

  const coreIndices = new Set(nb.sections.filter(s => s.kind === 'core').flatMap(s => s.codeIndices));
  const ordered = [
    ...codeCells.filter(c => coreIndices.has(c.codeIndex)),
    ...codeCells.filter(c => !coreIndices.has(c.codeIndex) && c.codeIndex > 0),
    ...codeCells.filter(c => !coreIndices.has(c.codeIndex) && c.codeIndex === 0),
  ];

  const fallbackCell = ordered[0];
  const fallbackLineIdx = fallbackCell.source.split('\n').findIndex(l => /=|\.fit\(|print\(/.test(l));

  return colabTry.map(text => {
    const candidates = extractCandidateTokens(text);
    for (const tok of candidates) {
      const argRe = new RegExp(`\\b${escRe(tok)}(?:\\s*=\\s*[^,)\\n]+)?`);
      for (const cell of ordered) {
        const lines = cell.source.split('\n');
        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          if (line.trim().startsWith('#')) continue;
          const m = line.match(argRe);
          if (m) {
            return {
              text,
              cellIndex: cell.codeIndex,
              token: m[0].trim(),
              line: li + 1,
            };
          }
        }
      }
    }
    return {
      text,
      cellIndex: fallbackCell.codeIndex,
      token: null,
      line: fallbackLineIdx >= 0 ? fallbackLineIdx + 1 : 1,
    };
  });
}

export function loadLessonNotebook(lessonKey: string): ParsedNotebook {
  const lesson = findLesson(lessonKey);
  const preset = getPyPreset(lessonKey);
  if (!lesson) {
    return { introHtml: '', sections: [], cells: [], codeCount: 0, packages: preset.packages, datasets: preset.datasets, unsupported: Boolean(preset.unsupported) };
  }

  const raw = JSON.parse(readFileSync(join(process.cwd(), lesson.notebook), 'utf8')) as {
    cells?: Array<{ cell_type: string; source?: string | string[] }>;
  };

  const cells: NbCell[] = [];
  const introParts: string[] = [];
  const sections: NbSection[] = [];
  const pkgSet = new Set<string>(preset.packages);
  const dsSet = new Set<string>(preset.datasets);
  let codeIndex = 0;

  const ensureSection = (): NbSection => {
    if (!sections.length) {
      sections.push({ id: 0, title: 'Notebook', kind: 'normal', cells: [], codeIndices: [] });
    }
    return sections[sections.length - 1];
  };

  for (const c of raw.cells ?? []) {
    const text = toText(c.source);
    if (!text.trim()) continue;
    if (c.cell_type === 'markdown') {
      const normalized = text.replace(/\r\n/g, '\n');
      const m = normalized.match(/^\s*##\s+([^\n]+)(?:\n([\s\S]*))?$/);
      if (m) {
        const title = m[1].trim();
        const rest = (m[2] ?? '').trim();
        const sec: NbSection = {
          id: sections.length,
          title,
          kind: classifyHeading(title),
          cells: [],
          codeIndices: [],
        };
        sections.push(sec);
        const fullMdCell: NbCell = { type: 'markdown', html: renderMarkdown(normalized) };
        cells.push(fullMdCell);
        if (rest) sec.cells.push({ type: 'markdown', html: renderMarkdown(rest) });
      } else {
        const html = renderMarkdown(normalized);
        cells.push({ type: 'markdown', html });
        if (!sections.length) introParts.push(html);
        else ensureSection().cells.push({ type: 'markdown', html });
      }
    } else if (c.cell_type === 'code') {
      const cell: NbCell = { type: 'code', source: text.replace(/\n$/, ''), codeIndex: codeIndex++ };
      cells.push(cell);
      const sec = ensureSection();
      sec.cells.push(cell);
      sec.codeIndices.push(cell.codeIndex);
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
    introHtml: introParts.join('\n'),
    sections,
    cells,
    codeCount: codeIndex,
    packages: [...pkgSet],
    datasets: [...dsSet],
    unsupported: lessonKey === '8/cnn' || Boolean(preset.unsupported),
  };
}
