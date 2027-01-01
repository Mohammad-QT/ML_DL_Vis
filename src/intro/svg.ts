// Crisp inline SVG library for PartIntro pages (Parts 1–10).
// Uses theme CSS variables only, zero emojis, compact viewBoxes.
import type { IntroPartId, IntroSplitMode } from './types';

export function whyCardSvg(icon: string): string {
  switch (icon) {
    case 'customers':
      return `<ellipse cx="44" cy="46" rx="26" ry="22" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-dasharray="3 2" />
        <ellipse cx="102" cy="36" rx="24" ry="20" fill="var(--ok)" fill-opacity=".14" stroke="var(--ok)" stroke-dasharray="3 2" />
        <ellipse cx="144" cy="60" rx="22" ry="18" fill="var(--b)" fill-opacity=".14" stroke="var(--b)" stroke-dasharray="3 2" />
        <circle cx="34" cy="42" r="3.5" fill="var(--a)" /><circle cx="48" cy="38" r="3.5" fill="var(--a)" /><circle cx="44" cy="54" r="3.5" fill="var(--a)" /><circle cx="54" cy="48" r="3.5" fill="var(--a)" />
        <circle cx="94" cy="32" r="3.5" fill="var(--ok)" /><circle cx="106" cy="30" r="3.5" fill="var(--ok)" /><circle cx="102" cy="44" r="3.5" fill="var(--ok)" /><circle cx="112" cy="38" r="3.5" fill="var(--ok)" />
        <circle cx="136" cy="56" r="3.5" fill="var(--b)" /><circle cx="148" cy="54" r="3.5" fill="var(--b)" /><circle cx="144" cy="66" r="3.5" fill="var(--b)" /><circle cx="154" cy="62" r="3.5" fill="var(--b)" />`;
    case 'anomaly':
      return `<circle cx="70" cy="46" r="28" fill="var(--ok)" fill-opacity=".13" stroke="var(--ok)" stroke-width="1.6" />
        <circle cx="58" cy="38" r="3.5" fill="var(--ok)" /><circle cx="68" cy="34" r="3.5" fill="var(--ok)" /><circle cx="78" cy="42" r="3.5" fill="var(--ok)" /><circle cx="62" cy="52" r="3.5" fill="var(--ok)" /><circle cx="74" cy="54" r="3.5" fill="var(--ok)" /><circle cx="84" cy="48" r="3.5" fill="var(--ok)" /><circle cx="66" cy="44" r="3.5" fill="var(--ok)" />
        <circle cx="144" cy="28" r="14" fill="var(--bad)" fill-opacity=".16" stroke="var(--bad)" stroke-width="1.6" stroke-dasharray="3 2" class="anim-pulse" />
        <path d="M139 23l10 10m0-10-10 10" stroke="var(--bad)" stroke-width="2.4" stroke-linecap="round" />`;
    case 'music':
      return `<path d="M40 58 Q90 22 140 52" fill="none" stroke="var(--rule)" stroke-width="1.5" stroke-dasharray="4 3" />
        <circle cx="52" cy="46" r="22" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" />
        <circle cx="128" cy="44" r="22" fill="var(--b)" fill-opacity=".14" stroke="var(--b)" />
        <path d="M48 52V38l11-3v14" fill="none" stroke="var(--a)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="46" cy="52" r="2.6" fill="var(--a)" /><circle cx="57" cy="49" r="2.6" fill="var(--a)" />
        <rect x="118" y="34" width="20" height="16" rx="3" fill="none" stroke="var(--b)" stroke-width="2" />
        <polygon points="126 38 133 42 126 46" fill="var(--b)" />`;
    case 'medical':
      return `<rect x="26" y="14" width="54" height="58" rx="6" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.5" />
        <rect x="32" y="20" width="20" height="20" rx="2" fill="var(--a)" fill-opacity=".45" />
        <rect x="54" y="20" width="20" height="20" rx="2" fill="var(--b)" fill-opacity=".45" />
        <rect x="32" y="44" width="42" height="22" rx="2" fill="var(--ok)" fill-opacity=".4" />
        <path d="M88 43h14m-4-4 4 4-4 4" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="132" cy="43" r="24" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5" />
        <path d="M132 19 A24 24 0 0 1 156 43 L132 43 Z" fill="var(--a)" fill-opacity=".45" />
        <path d="M156 43 A24 24 0 0 1 116 61 L132 43 Z" fill="var(--ok)" fill-opacity=".45" />
        <path d="M116 61 A24 24 0 0 1 132 19 L132 43 Z" fill="var(--b)" fill-opacity=".4" />`;
    case 'missing-cell':
      return `<rect x="24" y="14" width="132" height="58" rx="7" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.6" />
        <path d="M68 14V72M112 14V72M24 34H156M24 53H156" stroke="var(--rule)" stroke-width="1.2" />
        <rect x="71" y="37" width="38" height="13" rx="3" fill="var(--bad)" fill-opacity=".2" stroke="var(--bad)" stroke-dasharray="3 2" />
        <text x="90" y="47" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--bad)" class="mono">NaN</text>
        <rect x="29" y="19" width="34" height="9" rx="2" fill="var(--a)" fill-opacity=".35" />
        <rect x="117" y="57" width="34" height="9" rx="2" fill="var(--ok)" fill-opacity=".4" />
        <circle cx="46" cy="43" r="3" fill="var(--muted)" /><circle cx="134" cy="24" r="3" fill="var(--muted)" />`;
    case 'text-num':
      return `<rect x="16" y="24" width="54" height="36" rx="7" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-width="1.5" />
        <text x="43" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="var(--a)" class="mono">"Red"</text>
        <path d="M77 42h24m-5-5 5 5-5 5" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <rect x="108" y="24" width="56" height="36" rx="7" fill="var(--ok)" fill-opacity=".16" stroke="var(--ok)" stroke-width="1.5" />
        <text x="136" y="46" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ok)" class="mono">1 0 0</text>`;
    case 'shield-split':
      return `<rect x="20" y="18" width="90" height="50" rx="7" fill="var(--a)" fill-opacity=".15" stroke="var(--a)" stroke-width="1.6" />
        <text x="65" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--a)" class="mono">TRAIN 80%</text>
        <rect x="118" y="18" width="42" height="50" rx="7" fill="var(--hl)" fill-opacity=".22" stroke="var(--hl)" stroke-width="1.8" stroke-dasharray="4 2" />
        <rect x="132" y="34" width="14" height="12" rx="2" fill="var(--ink)" />
        <path d="M135 34v-4a4 4 0 0 1 8 0v4" fill="none" stroke="var(--ink)" stroke-width="1.8" />`;
    case 'ruler':
      return `<rect x="22" y="26" width="136" height="10" rx="5" fill="var(--b)" fill-opacity=".4" stroke="var(--b)" />
        <rect x="22" y="50" width="24" height="10" rx="5" fill="var(--a)" fill-opacity=".5" stroke="var(--a)" />
        <path d="M56 55h96" stroke="var(--rule)" stroke-dasharray="4 3" stroke-width="1.5" />
        <path d="M118 20l4-4 4 4" fill="none" stroke="var(--ink)" stroke-width="1.6" />
        <text x="22" y="20" font-size="9.5" font-weight="700" fill="var(--b)" class="mono">80,000</text>
        <text x="22" y="72" font-size="9.5" font-weight="700" fill="var(--a)" class="mono">28</text>`;
    case 'price':
      return `<path d="M24 68H156M24 68V18" stroke="var(--rule)" stroke-width="1.6" fill="none" />
        <path d="M30 60 L148 22" stroke="var(--a)" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <circle cx="44" cy="54" r="4" fill="var(--b)" /><circle cx="70" cy="49" r="4" fill="var(--b)" /><circle cx="96" cy="36" r="4" fill="var(--b)" /><circle cx="122" cy="32" r="4" fill="var(--b)" /><circle cx="140" cy="24" r="4.5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.4" />`;
    case 'forecast':
      return `<path d="M22 66H158" stroke="var(--rule)" stroke-width="1.4" />
        <path d="M24 58 L54 48 L84 52 L114 34" stroke="var(--ok)" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M114 34 L152 18" stroke="var(--hl)" stroke-width="2.6" stroke-dasharray="5 3" fill="none" />
        <circle cx="114" cy="34" r="4.5" fill="var(--ink)" /><circle cx="152" cy="18" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.5" />`;
    case 'energy':
      return `<path d="M22 62 C52 16, 98 76, 158 24" stroke="var(--a)" stroke-width="2.6" fill="none" />
        <path d="M22 62 C52 16, 98 76, 158 24 L158 70 L22 70 Z" fill="var(--a)" fill-opacity=".14" />
        <circle cx="62" cy="34" r="3.5" fill="var(--b)" /><circle cx="104" cy="54" r="3.5" fill="var(--b)" /><circle cx="142" cy="34" r="3.5" fill="var(--b)" />`;
    case 'salary':
      return `<rect x="28" y="48" width="22" height="22" rx="4" fill="var(--a)" fill-opacity=".4" stroke="var(--a)" />
        <rect x="60" y="38" width="22" height="32" rx="4" fill="var(--a)" fill-opacity=".6" stroke="var(--a)" />
        <rect x="92" y="28" width="22" height="42" rx="4" fill="var(--ok)" fill-opacity=".55" stroke="var(--ok)" />
        <rect x="124" y="18" width="22" height="52" rx="4" fill="var(--hl)" fill-opacity=".65" stroke="var(--ink)" />`;
    case 'spam':
      return `<rect x="22" y="20" width="60" height="44" rx="6" fill="var(--ok)" fill-opacity=".16" stroke="var(--ok)" stroke-width="1.6" />
        <path d="M22 24l30 22 30-22" fill="none" stroke="var(--ok)" stroke-width="1.8" />
        <rect x="98" y="20" width="60" height="44" rx="6" fill="var(--bad)" fill-opacity=".16" stroke="var(--bad)" stroke-width="1.6" />
        <path d="M98 24l30 22 30-22" fill="none" stroke="var(--bad)" stroke-width="1.8" />
        <circle cx="148" cy="24" r="8" fill="var(--bad)" /><path d="M144 20l8 8m0-8-8 8" stroke="#fff" stroke-width="1.8" />`;
    case 'health':
      return `<rect x="28" y="16" width="124" height="54" rx="10" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.5" />
        <path d="M40 44h24l9-18 12 34 10-22 8 6h36" fill="none" stroke="var(--b)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="146" cy="26" r="6" fill="var(--ok)" />`;
    case 'basket':
      return `<rect x="24" y="28" width="38" height="32" rx="5" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="1.6" />
        <rect x="118" y="28" width="38" height="32" rx="5" fill="var(--b)" fill-opacity=".22" stroke="var(--b)" stroke-width="1.6" />
        <path d="M68 44h44m-6-6 6 6-6 6" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        <text x="43" y="48" text-anchor="middle" font-size="11" font-weight="800" fill="var(--a)" class="mono">A</text>
        <text x="137" y="48" text-anchor="middle" font-size="11" font-weight="800" fill="var(--b)" class="mono">B</text>`;
    case 'shelf':
      return `<line x1="22" y1="38" x2="158" y2="38" stroke="var(--ink)" stroke-width="2.2" />
        <line x1="22" y1="68" x2="158" y2="68" stroke="var(--ink)" stroke-width="2.2" />
        <rect x="30" y="16" width="24" height="22" rx="3" fill="var(--a)" fill-opacity=".45" />
        <rect x="58" y="16" width="24" height="22" rx="3" fill="var(--a)" fill-opacity=".45" />
        <rect x="98" y="16" width="24" height="22" rx="3" fill="var(--hl)" fill-opacity=".55" stroke="var(--ink)" />
        <rect x="126" y="16" width="24" height="22" rx="3" fill="var(--ok)" fill-opacity=".45" />
        <rect x="44" y="46" width="36" height="22" rx="3" fill="var(--b)" fill-opacity=".45" />
        <rect x="100" y="46" width="36" height="22" rx="3" fill="var(--b)" fill-opacity=".45" />`;
    case 'bundle':
      return `<circle cx="58" cy="43" r="24" fill="var(--a)" fill-opacity=".2" stroke="var(--a)" stroke-width="1.8" />
        <circle cx="94" cy="43" r="24" fill="var(--b)" fill-opacity=".2" stroke="var(--b)" stroke-width="1.8" />
        <circle cx="128" cy="43" r="22" fill="var(--ok)" fill-opacity=".2" stroke="var(--ok)" stroke-width="1.8" />
        <circle cx="76" cy="43" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.3" />`;
    case 'reward':
      return `<rect x="24" y="42" width="26" height="28" rx="4" fill="var(--muted)" fill-opacity=".3" stroke="var(--muted)" />
        <rect x="64" y="28" width="26" height="42" rx="4" fill="var(--a)" fill-opacity=".45" stroke="var(--a)" />
        <rect x="104" y="14" width="26" height="56" rx="4" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.6" />
        <rect x="144" y="34" width="20" height="36" rx="4" fill="var(--b)" fill-opacity=".4" stroke="var(--b)" />`;
    case 'maze':
      return `<rect x="30" y="14" width="120" height="58" rx="5" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.5" />
        <path d="M70 14V72M110 14V72M30 43H150" stroke="var(--rule)" stroke-width="1.2" />
        <path d="M50 58 H90 V28 H130" fill="none" stroke="var(--a)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="50" cy="58" r="5" fill="var(--b)" /><circle cx="130" cy="28" r="6" fill="var(--ok)" />`;
    case 'robot':
      return `<rect x="66" y="26" width="48" height="38" rx="9" fill="var(--a)" fill-opacity=".2" stroke="var(--ink)" stroke-width="2" />
        <circle cx="80" cy="43" r="4.5" fill="var(--a)" /><circle cx="100" cy="43" r="4.5" fill="var(--a)" />
        <line x1="90" y1="26" x2="90" y2="14" stroke="var(--ink)" stroke-width="2" /><circle cx="90" cy="12" r="4" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.4" />
        <path d="M36 45h22m-6-6 6 6-6 6M144 45h-22m6-6-6 6 6 6" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round" />`;
    case 'chat':
      return `<rect x="20" y="16" width="84" height="32" rx="9" fill="var(--ok)" fill-opacity=".18" stroke="var(--ok)" stroke-width="1.6" />
        <line x1="32" y1="28" x2="88" y2="28" stroke="var(--ok)" stroke-width="3" stroke-linecap="round" />
        <line x1="32" y1="38" x2="66" y2="38" stroke="var(--ok)" stroke-width="3" stroke-linecap="round" opacity=".6" />
        <rect x="76" y="42" width="84" height="30" rx="9" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="1.6" />
        <line x1="88" y1="54" x2="144" y2="54" stroke="var(--b)" stroke-width="3" stroke-linecap="round" />
        <line x1="88" y1="63" x2="120" y2="63" stroke="var(--b)" stroke-width="3" stroke-linecap="round" opacity=".6" />`;
    case 'sentiment':
      return `<line x1="90" y1="14" x2="90" y2="72" stroke="var(--rule)" stroke-width="1.8" />
        <rect x="34" y="24" width="52" height="12" rx="4" fill="var(--bad)" fill-opacity=".55" />
        <rect x="58" y="44" width="28" height="12" rx="4" fill="var(--bad)" fill-opacity=".4" />
        <rect x="94" y="24" width="60" height="12" rx="4" fill="var(--ok)" fill-opacity=".65" />
        <rect x="94" y="44" width="42" height="12" rx="4" fill="var(--ok)" fill-opacity=".45" />`;
    case 'search':
      return `<circle cx="72" cy="40" r="20" fill="var(--a)" fill-opacity=".14" stroke="var(--ink)" stroke-width="2.2" />
        <line x1="87" y1="55" x2="104" y2="70" stroke="var(--ink)" stroke-width="3.2" stroke-linecap="round" />
        <rect x="112" y="22" width="44" height="10" rx="3" fill="var(--ok)" fill-opacity=".5" />
        <rect x="112" y="38" width="34" height="10" rx="3" fill="var(--hl)" fill-opacity=".7" />
        <rect x="112" y="54" width="40" height="10" rx="3" fill="var(--a)" fill-opacity=".4" />`;
    case 'vision':
      return `<rect x="26" y="14" width="58" height="58" rx="6" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.5" />
        <rect x="36" y="24" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".28" stroke="var(--a)" stroke-width="2" />
        <path d="M84 35h30m-5-5 5 5-5 5" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" />
        <rect x="122" y="20" width="32" height="46" rx="5" fill="var(--ok)" fill-opacity=".18" stroke="var(--ok)" stroke-width="1.6" />
        <text x="138" y="49" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ok)" class="mono">7</text>`;
    case 'wave':
      return `<path d="M20 43 Q30 16 40 43 T60 43 T80 43 T100 43 T120 43 T140 43 T160 43" fill="none" stroke="var(--a)" stroke-width="2.4" stroke-linecap="round" />
        <line x1="20" y1="43" x2="160" y2="43" stroke="var(--rule)" stroke-dasharray="3 3" />`;
    case 'layers':
      return `<line x1="40" y1="24" x2="90" y2="18" stroke="var(--a)" /><line x1="40" y1="24" x2="90" y2="43" stroke="var(--a)" /><line x1="40" y1="24" x2="90" y2="68" stroke="var(--a)" />
        <line x1="40" y1="62" x2="90" y2="18" stroke="var(--a)" /><line x1="40" y1="62" x2="90" y2="43" stroke="var(--a)" /><line x1="40" y1="62" x2="90" y2="68" stroke="var(--a)" />
        <line x1="90" y1="18" x2="140" y2="43" stroke="var(--b)" stroke-width="1.8" /><line x1="90" y1="43" x2="140" y2="43" stroke="var(--b)" stroke-width="1.8" /><line x1="90" y1="68" x2="140" y2="43" stroke="var(--b)" stroke-width="1.8" />
        <circle cx="40" cy="24" r="6" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8" /><circle cx="40" cy="62" r="6" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8" />
        <circle cx="90" cy="18" r="6" fill="var(--sheet)" stroke="var(--a)" stroke-width="1.8" /><circle cx="90" cy="43" r="6" fill="var(--sheet)" stroke="var(--a)" stroke-width="1.8" /><circle cx="90" cy="68" r="6" fill="var(--sheet)" stroke="var(--a)" stroke-width="1.8" />
        <circle cx="140" cy="43" r="7" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.8" />`;
    case 'compress':
      return `<rect x="20" y="16" width="54" height="54" rx="5" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-width="1.5" />
        <path d="M38 16V70M56 16V70M20 34H74M20 52H74" stroke="var(--a)" stroke-opacity=".45" />
        <path d="M84 43h26m-5-5 5 5-5 5" fill="none" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" />
        <rect x="120" y="28" width="38" height="30" rx="5" fill="var(--ok)" fill-opacity=".22" stroke="var(--ok)" stroke-width="1.8" />
        <path d="M139 28V58" stroke="var(--ok)" stroke-opacity=".6" />`;
    case 'axes':
      return `<line x1="28" y1="68" x2="152" y2="18" stroke="var(--ink)" stroke-width="2.4" />
        <circle cx="48" cy="56" r="4" fill="var(--a)" /><circle cx="68" cy="58" r="4" fill="var(--a)" /><circle cx="90" cy="36" r="4" fill="var(--b)" /><circle cx="112" cy="40" r="4" fill="var(--b)" /><circle cx="130" cy="24" r="4" fill="var(--ok)" />`;
    case 'roc':
      return `<path d="M34 14V70H148" stroke="var(--rule)" stroke-width="1.6" fill="none" />
        <line x1="34" y1="70" x2="148" y2="14" stroke="var(--muted)" stroke-dasharray="4 3" stroke-width="1.3" />
        <path d="M34 70 Q42 18 148 14" stroke="var(--a)" stroke-width="2.8" fill="none" />
        <circle cx="64" cy="28" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.6" />`;
    case 'kfold':
      return `<rect x="20" y="18" width="26" height="12" rx="3" fill="var(--hl)" stroke="var(--ink)" /><rect x="49" y="18" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="78" y="18" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="107" y="18" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="136" y="18" width="24" height="12" rx="3" fill="var(--a)" fill-opacity=".35" />
        <rect x="20" y="37" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="49" y="37" width="26" height="12" rx="3" fill="var(--hl)" stroke="var(--ink)" /><rect x="78" y="37" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="107" y="37" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="136" y="37" width="24" height="12" rx="3" fill="var(--a)" fill-opacity=".35" />
        <rect x="20" y="56" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="49" y="56" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="78" y="56" width="26" height="12" rx="3" fill="var(--hl)" stroke="var(--ink)" /><rect x="107" y="56" width="26" height="12" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="136" y="56" width="24" height="12" rx="3" fill="var(--a)" fill-opacity=".35" />`;
    case 'grid-search':
      return `<rect x="42" y="14" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".2" /><rect x="74" y="14" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".4" /><rect x="106" y="14" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".25" />
        <rect x="42" y="35" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".35" /><rect x="74" y="35" width="28" height="18" rx="3" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" /><rect x="106" y="35" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".5" />
        <rect x="42" y="56" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".15" /><rect x="74" y="56" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".45" /><rect x="106" y="56" width="28" height="18" rx="3" fill="var(--a)" fill-opacity=".3" />`;
    case 'boost':
    default:
      return `<rect x="24" y="48" width="28" height="22" rx="4" fill="var(--a)" fill-opacity=".35" stroke="var(--a)" />
        <path d="M56 59h12" stroke="var(--ink)" stroke-width="2" />
        <rect x="72" y="34" width="28" height="36" rx="4" fill="var(--b)" fill-opacity=".4" stroke="var(--b)" />
        <path d="M104 52h12" stroke="var(--ink)" stroke-width="2" />
        <rect x="120" y="16" width="32" height="54" rx="4" fill="var(--ok)" fill-opacity=".55" stroke="var(--ok)" stroke-width="1.8" />`;
  }
}

export function hookStageSvg(part: IntroPartId): string {
  const grid = `<g class="g-grid">
    <line x1="60" y1="16" x2="60" y2="204"/><line x1="120" y1="16" x2="120" y2="204"/>
    <line x1="180" y1="16" x2="180" y2="204"/><line x1="240" y1="16" x2="240" y2="204"/>
    <line x1="300" y1="16" x2="300" y2="204"/>
    <line x1="20" y1="56" x2="340" y2="56"/><line x1="20" y1="110" x2="340" y2="110"/><line x1="20" y1="164" x2="340" y2="164"/>
  </g>`;

  if (part === '4') {
    return `${grid}
      <g class="layer-sup">
        <path d="M188 18 L172 202" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="6 4" />
        <rect x="28" y="22" width="70" height="22" rx="6" fill="var(--a)" fill-opacity=".16" stroke="var(--a)" />
        <text x="63" y="37" text-anchor="middle" class="svg-lbl a">Class 0</text>
        <rect x="262" y="22" width="70" height="22" rx="6" fill="var(--b)" fill-opacity=".16" stroke="var(--b)" />
        <text x="297" y="37" text-anchor="middle" class="svg-lbl b">Class 1</text>
      </g>
      <g class="layer-unsup">
        <ellipse cx="92" cy="84" rx="46" ry="34" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-width="2" stroke-dasharray="5 3" />
        <ellipse cx="144" cy="166" rx="48" ry="28" fill="var(--ok)" fill-opacity=".15" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 3" />
        <ellipse cx="268" cy="112" rx="52" ry="44" fill="var(--b)" fill-opacity=".14" stroke="var(--b)" stroke-width="2" stroke-dasharray="5 3" />
        <text x="92" y="42" text-anchor="middle" class="svg-lbl a">Cluster 1</text>
        <text x="144" y="206" text-anchor="middle" class="svg-lbl ok">Cluster 2</text>
        <text x="268" y="60" text-anchor="middle" class="svg-lbl b">Cluster 3</text>
      </g>
      <g class="layer-q">
        <text x="92" y="44" text-anchor="middle" class="svg-q">?</text>
        <text x="184" y="106" text-anchor="middle" class="svg-q">?</text>
        <text x="272" y="54" text-anchor="middle" class="svg-q">?</text>
      </g>
      <g class="pts-a"><circle class="h-dot" cx="70" cy="74" r="6"/><circle class="h-dot" cx="86" cy="66" r="6"/><circle class="h-dot" cx="104" cy="78" r="6"/><circle class="h-dot" cx="78" cy="96" r="6"/><circle class="h-dot" cx="98" cy="98" r="6"/><circle class="h-dot" cx="116" cy="88" r="6"/></g>
      <g class="pts-c"><circle class="h-dot" cx="118" cy="162" r="6"/><circle class="h-dot" cx="134" cy="152" r="6"/><circle class="h-dot" cx="154" cy="158" r="6"/><circle class="h-dot" cx="130" cy="178" r="6"/><circle class="h-dot" cx="152" cy="176" r="6"/><circle class="h-dot" cx="170" cy="168" r="6"/></g>
      <g class="pts-b"><circle class="h-dot" cx="242" cy="98" r="6"/><circle class="h-dot" cx="262" cy="86" r="6"/><circle class="h-dot" cx="284" cy="96" r="6"/><circle class="h-dot" cx="250" cy="124" r="6"/><circle class="h-dot" cx="274" cy="118" r="6"/><circle class="h-dot" cx="296" cy="122" r="6"/><circle class="h-dot" cx="266" cy="138" r="6"/></g>`;
  }

  if (part === '1') {
    return `${grid}
      <g class="layer-sup">
        <rect x="40" y="34" width="280" height="152" rx="12" fill="var(--sheet)" stroke="var(--bad)" stroke-width="2" stroke-dasharray="5 3" />
        <path d="M133 34V186M226 34V186M40 72H320M40 110H320M40 148H320" stroke="var(--rule)" />
        <text x="86" y="57" text-anchor="middle" class="svg-lbl a">"Jordan"</text>
        <text x="180" y="57" text-anchor="middle" class="svg-lbl b">NaN</text>
        <text x="274" y="57" text-anchor="middle" class="svg-lbl">92,000</text>
        <text x="86" y="95" text-anchor="middle" class="svg-lbl a">"Egypt"</text>
        <text x="180" y="95" text-anchor="middle" class="svg-lbl">31</text>
        <text x="274" y="95" text-anchor="middle" class="svg-lbl b">NaN</text>
        <text x="86" y="133" text-anchor="middle" class="svg-lbl a">"Oman"</text>
        <text x="180" y="133" text-anchor="middle" class="svg-lbl">44</text>
        <text x="274" y="133" text-anchor="middle" class="svg-lbl">48,000</text>
        <text x="180" y="171" text-anchor="middle" class="svg-lbl b">Raw CSV (needs cleaning)</text>
      </g>
      <g class="layer-q">
        <rect x="44" y="38" width="184" height="144" rx="10" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-width="2" />
        <text x="136" y="114" text-anchor="middle" class="svg-lbl a">TRAIN (80%)</text>
        <rect x="238" y="38" width="78" height="144" rx="10" fill="var(--hl)" fill-opacity=".22" stroke="var(--hl)" stroke-width="2" stroke-dasharray="4 3" />
        <text x="277" y="106" text-anchor="middle" class="svg-lbl">TEST</text>
        <text x="277" y="124" text-anchor="middle" class="svg-lbl">20%</text>
      </g>
      <g class="layer-unsup">
        <rect x="40" y="34" width="280" height="152" rx="12" fill="var(--ok)" fill-opacity=".1" stroke="var(--ok)" stroke-width="2.2" />
        <path d="M110 34V186M180 34V186M250 34V186M40 72H320M40 110H320M40 148H320" stroke="var(--ok)" stroke-opacity=".35" />
        <text x="75" y="57" text-anchor="middle" class="svg-lbl ok">1 0 0</text>
        <text x="145" y="57" text-anchor="middle" class="svg-lbl ok">−0.3</text>
        <text x="215" y="57" text-anchor="middle" class="svg-lbl ok">+1.1</text>
        <text x="285" y="57" text-anchor="middle" class="svg-lbl ok">Train</text>
        <text x="180" y="122" text-anchor="middle" class="svg-lbl ok" style="font-size:14px">Clean · Encoded · Split · Scaled</text>
      </g>`;
  }

  if (part === '2') {
    return `${grid}
      <g class="layer-sup">
        <rect x="48" y="34" width="264" height="152" rx="12" fill="var(--sheet)" stroke="var(--a)" stroke-width="1.8" />
        <path d="M136 34V186M224 34V186M48 72H312M48 110H312M48 148H312" stroke="var(--rule)" />
        <rect x="52" y="38" width="80" height="30" rx="6" fill="var(--a)" fill-opacity=".12" />
        <rect x="140" y="38" width="80" height="30" rx="6" fill="var(--a)" fill-opacity=".12" />
        <rect x="228" y="38" width="80" height="30" rx="6" fill="var(--hl)" fill-opacity=".28" />
        <text x="92" y="57" text-anchor="middle" class="svg-lbl a">X₁</text>
        <text x="180" y="57" text-anchor="middle" class="svg-lbl a">X₂</text>
        <text x="268" y="57" text-anchor="middle" class="svg-lbl">y (num)</text>
        <text x="92" y="95" text-anchor="middle" class="svg-lbl">1.4</text>
        <text x="180" y="95" text-anchor="middle" class="svg-lbl">82</text>
        <text x="268" y="95" text-anchor="middle" class="svg-lbl ok">210</text>
        <text x="92" y="133" text-anchor="middle" class="svg-lbl">2.1</text>
        <text x="180" y="133" text-anchor="middle" class="svg-lbl">115</text>
        <text x="268" y="133" text-anchor="middle" class="svg-lbl ok">315</text>
        <text x="92" y="171" text-anchor="middle" class="svg-lbl">2.8</text>
        <text x="180" y="171" text-anchor="middle" class="svg-lbl">148</text>
        <text x="268" y="171" text-anchor="middle" class="svg-lbl ok">420</text>
      </g>
      <g class="layer-q">
        <text x="180" y="38" text-anchor="middle" class="svg-q">y = ?</text>
        <circle cx="56" cy="172" r="6" fill="var(--a)"/><circle cx="96" cy="148" r="6" fill="var(--a)"/>
        <circle cx="136" cy="128" r="6" fill="var(--a)"/><circle cx="176" cy="108" r="6" fill="var(--a)"/>
        <circle cx="216" cy="88" r="6" fill="var(--a)"/><circle cx="264" cy="70" r="6" fill="var(--a)"/>
        <circle cx="304" cy="54" r="6" fill="var(--a)"/>
      </g>
      <g class="layer-unsup">
        <path d="M40 182 Q150 112 318 42" fill="none" stroke="var(--b)" stroke-width="3" stroke-linecap="round" />
        <circle cx="56" cy="172" r="6" fill="var(--a)"/><circle cx="96" cy="148" r="6" fill="var(--a)"/>
        <circle cx="136" cy="128" r="6" fill="var(--a)"/><circle cx="176" cy="108" r="6" fill="var(--a)"/>
        <circle cx="216" cy="88" r="6" fill="var(--a)"/><circle cx="264" cy="70" r="6" fill="var(--a)"/>
        <circle cx="304" cy="54" r="6" fill="var(--a)"/>
        <line x1="216" y1="88" x2="216" y2="194" stroke="var(--hl)" stroke-dasharray="4 3" stroke-width="2" />
        <circle cx="216" cy="88" r="10" fill="none" stroke="var(--hl)" stroke-width="2.2" />
        <text x="216" y="34" text-anchor="middle" class="svg-lbl ok">ŷ = continuous prediction</text>
      </g>`;
  }

  if (part === '3') {
    return `${grid}
      <g class="layer-sup">
        <path d="M42 178 Q180 120 318 44" fill="none" stroke="var(--muted)" stroke-width="2.5" stroke-dasharray="5 4" />
        <text x="180" y="36" text-anchor="middle" class="svg-lbl">Part 2: numeric y</text>
        <circle cx="72" cy="158" r="5" fill="var(--muted)"/><circle cx="122" cy="138" r="5" fill="var(--muted)"/>
        <circle cx="222" cy="96" r="5" fill="var(--muted)"/><circle cx="272" cy="72" r="5" fill="var(--muted)"/>
      </g>
      <g class="layer-q">
        <text x="90" y="42" text-anchor="middle" class="svg-lbl a">Class 0</text>
        <text x="270" y="42" text-anchor="middle" class="svg-lbl b">Class 1</text>
        <circle cx="72" cy="134" r="7" fill="var(--a)"/><circle cx="110" cy="112" r="7" fill="var(--a)"/>
        <circle cx="132" cy="148" r="7" fill="var(--a)"/>
        <circle cx="232" cy="98" r="7" fill="var(--b)"/><circle cx="268" cy="124" r="7" fill="var(--b)"/>
        <circle cx="288" cy="82" r="7" fill="var(--b)"/>
        <text x="180" y="182" text-anchor="middle" class="svg-q">?</text>
      </g>
      <g class="layer-unsup">
        <rect x="20" y="16" width="160" height="188" rx="8" fill="var(--a)" fill-opacity=".12" />
        <rect x="180" y="16" width="160" height="188" rx="8" fill="var(--b)" fill-opacity=".12" />
        <path d="M180 16 C166 84 198 134 176 204" fill="none" stroke="var(--ink)" stroke-width="2.8" />
        <circle cx="72" cy="134" r="7" fill="var(--a)"/><circle cx="110" cy="112" r="7" fill="var(--a)"/>
        <circle cx="132" cy="148" r="7" fill="var(--a)"/>
        <circle cx="232" cy="98" r="7" fill="var(--b)"/><circle cx="268" cy="124" r="7" fill="var(--b)"/>
        <circle cx="288" cy="82" r="7" fill="var(--b)"/>
        <text x="180" y="34" text-anchor="middle" class="svg-lbl ok">Decision boundary</text>
      </g>`;
  }

  if (part === '5') {
    return `${grid}
      <g class="layer-sup">
        <rect x="46" y="40" width="268" height="140" rx="12" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.8" />
        <text x="180" y="72" text-anchor="middle" class="svg-lbl">#1 · Bread, Milk, Eggs</text>
        <text x="180" y="108" text-anchor="middle" class="svg-lbl">#2 · Pasta, Sauce, Cheese</text>
        <text x="180" y="144" text-anchor="middle" class="svg-lbl">#3 · Bread, Milk, Coffee</text>
      </g>
      <g class="layer-q">
        <rect x="64" y="54" width="96" height="44" rx="9" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="2" />
        <text x="112" y="81" text-anchor="middle" class="svg-lbl a">Bread + Milk</text>
        <rect x="200" y="122" width="102" height="44" rx="9" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="2" />
        <text x="251" y="149" text-anchor="middle" class="svg-lbl b">Pasta + Sauce</text>
        <text x="180" y="114" text-anchor="middle" class="svg-q">?</text>
      </g>
      <g class="layer-unsup">
        <rect x="44" y="74" width="84" height="48" rx="10" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="2" />
        <text x="86" y="103" text-anchor="middle" class="svg-lbl a">Pasta</text>
        <path d="M138 98h78m-8-8 8 8-8 8" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
        <rect x="228" y="74" width="88" height="48" rx="10" fill="var(--ok)" fill-opacity=".2" stroke="var(--ok)" stroke-width="2" />
        <text x="272" y="103" text-anchor="middle" class="svg-lbl ok">Sauce</text>
        <text x="180" y="156" text-anchor="middle" class="svg-lbl">Lift = 2.4× · Conf = 80%</text>
      </g>`;
  }

  if (part === '6') {
    return `${grid}
      <g class="layer-sup">
        <rect x="52" y="42" width="256" height="136" rx="12" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.8" />
        <path d="M52 76H308M52 110H308M52 144H308M138 42V178M222 42V178" stroke="var(--rule)" />
        <rect x="72" y="54" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="158" y="54" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="244" y="54" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="72" y="88" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="158" y="88" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="244" y="88" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="72" y="122" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="158" y="122" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <rect x="244" y="122" width="44" height="10" rx="3" fill="var(--muted)" fill-opacity=".35" />
        <line x1="78" y1="54" x2="282" y2="166" stroke="var(--bad)" stroke-width="4" stroke-linecap="round" opacity=".82" />
        <line x1="282" y1="54" x2="78" y2="166" stroke="var(--bad)" stroke-width="4" stroke-linecap="round" opacity=".82" />
      </g>
      <g class="layer-q">
        <rect x="44" y="80" width="90" height="58" rx="11" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="2" />
        <text x="89" y="114" text-anchor="middle" class="svg-lbl a">Agent</text>
        <path d="M140 94h80m-6-6 6 6-6 6" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" />
        <text x="180" y="82" text-anchor="middle" class="svg-lbl">Action</text>
        <rect x="226" y="80" width="90" height="58" rx="11" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="2" />
        <text x="271" y="114" text-anchor="middle" class="svg-lbl b">World</text>
        <path d="M220 124h-80m6-6-6 6 6 6" fill="none" stroke="var(--ok)" stroke-width="2.4" stroke-linecap="round" />
        <text x="180" y="152" text-anchor="middle" class="svg-lbl ok">+1 Reward / 0</text>
      </g>
      <g class="layer-unsup">
        <rect x="52" y="116" width="52" height="62" rx="6" fill="var(--muted)" fill-opacity=".35" />
        <rect x="128" y="88" width="52" height="90" rx="6" fill="var(--a)" fill-opacity=".5" />
        <rect x="204" y="42" width="52" height="136" rx="6" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" />
        <rect x="280" y="106" width="40" height="72" rx="6" fill="var(--b)" fill-opacity=".4" />
        <text x="230" y="34" text-anchor="middle" class="svg-lbl ok">Best policy found!</text>
      </g>`;
  }

  if (part === '7') {
    return `${grid}
      <g class="layer-sup">
        <rect x="34" y="64" width="292" height="86" rx="12" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.8" />
        <text x="180" y="100" text-anchor="middle" class="svg-lbl" style="font-size:14px">"Loved the warm coffee,</text>
        <text x="180" y="124" text-anchor="middle" class="svg-lbl" style="font-size:14px">hated the slow queue!"</text>
      </g>
      <g class="layer-q">
        <rect x="34" y="54" width="76" height="36" rx="8" fill="var(--ok)" fill-opacity=".22" stroke="var(--ok)" />
        <text x="72" y="76" text-anchor="middle" class="svg-lbl ok">loved: 1</text>
        <rect x="132" y="54" width="84" height="36" rx="8" fill="var(--a)" fill-opacity=".2" stroke="var(--a)" />
        <text x="174" y="76" text-anchor="middle" class="svg-lbl a">coffee: 1</text>
        <rect x="234" y="54" width="90" height="36" rx="8" fill="var(--bad)" fill-opacity=".2" stroke="var(--bad)" />
        <text x="279" y="76" text-anchor="middle" class="svg-lbl b">hated: 1</text>
        <text x="180" y="140" text-anchor="middle" class="svg-lbl">Bag of Words → [1, 1, 0, 1, 1]</text>
      </g>
      <g class="layer-unsup">
        <rect x="38" y="80" width="128" height="60" rx="12" fill="var(--bad)" fill-opacity=".16" stroke="var(--bad)" stroke-width="2" />
        <text x="102" y="116" text-anchor="middle" class="svg-lbl b">Negative 32%</text>
        <rect x="194" y="80" width="128" height="60" rx="12" fill="var(--ok)" fill-opacity=".2" stroke="var(--ok)" stroke-width="2" />
        <text x="258" y="116" text-anchor="middle" class="svg-lbl ok">Positive 68%</text>
      </g>`;
  }

  if (part === '8') {
    return `${grid}
      <g class="layer-sup">
        <rect x="108" y="34" width="144" height="144" rx="10" fill="var(--sheet)" stroke="var(--rule)" stroke-width="2" />
        <rect x="142" y="48" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".85" />
        <rect x="169" y="48" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".85" />
        <rect x="196" y="48" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".85" />
        <rect x="142" y="75" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".75" />
        <rect x="196" y="75" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".75" />
        <rect x="142" y="102" width="22" height="22" rx="3" fill="var(--hl)" fill-opacity=".8" stroke="var(--ink)" />
        <rect x="169" y="102" width="22" height="22" rx="3" fill="var(--hl)" fill-opacity=".8" stroke="var(--ink)" />
        <rect x="196" y="102" width="22" height="22" rx="3" fill="var(--hl)" fill-opacity=".8" stroke="var(--ink)" />
        <rect x="142" y="129" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".75" />
        <rect x="196" y="129" width="22" height="22" rx="3" fill="var(--a)" fill-opacity=".75" />
        <rect x="142" y="156" width="22" height="14" rx="2" fill="var(--a)" fill-opacity=".85" />
        <rect x="169" y="156" width="22" height="14" rx="2" fill="var(--a)" fill-opacity=".85" />
        <rect x="196" y="156" width="22" height="14" rx="2" fill="var(--a)" fill-opacity=".85" />
        <text x="72" y="112" text-anchor="middle" class="svg-lbl a">28×28</text>
        <text x="288" y="112" text-anchor="middle" class="svg-lbl ok">0–9</text>
      </g>
      <g class="layer-q">
        <line x1="78" y1="68" x2="180" y2="54" stroke="var(--a)" stroke-width="1.8"/><line x1="78" y1="68" x2="180" y2="110" stroke="var(--a)" stroke-width="1.8"/><line x1="78" y1="68" x2="180" y2="166" stroke="var(--a)" stroke-width="1.8"/>
        <line x1="78" y1="152" x2="180" y2="54" stroke="var(--a)" stroke-width="1.8"/><line x1="78" y1="152" x2="180" y2="110" stroke="var(--a)" stroke-width="1.8"/><line x1="78" y1="152" x2="180" y2="166" stroke="var(--a)" stroke-width="1.8"/>
        <line x1="180" y1="54" x2="282" y2="110" stroke="var(--b)" stroke-width="2.2"/><line x1="180" y1="110" x2="282" y2="110" stroke="var(--b)" stroke-width="2.2"/><line x1="180" y1="166" x2="282" y2="110" stroke="var(--b)" stroke-width="2.2"/>
        <circle cx="78" cy="68" r="10" fill="var(--sheet)" stroke="var(--ink)" stroke-width="2"/><circle cx="78" cy="152" r="10" fill="var(--sheet)" stroke="var(--ink)" stroke-width="2"/>
        <circle cx="180" cy="54" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/><circle cx="180" cy="110" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/><circle cx="180" cy="166" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/>
        <circle cx="282" cy="110" r="12" fill="var(--hl)" stroke="var(--ink)" stroke-width="2"/>
      </g>
      <g class="layer-unsup">
        <rect x="34" y="64" width="64" height="64" rx="8" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="2" />
        <text x="66" y="102" text-anchor="middle" class="svg-lbl a">Edges</text>
        <path d="M104 96h24m-4-4 4 4-4 4" fill="none" stroke="var(--ink)" stroke-width="2" />
        <rect x="136" y="64" width="70" height="64" rx="8" fill="var(--b)" fill-opacity=".22" stroke="var(--b)" stroke-width="2" />
        <text x="171" y="102" text-anchor="middle" class="svg-lbl b">Shapes</text>
        <path d="M212 96h24m-4-4 4 4-4 4" fill="none" stroke="var(--ink)" stroke-width="2" />
        <rect x="244" y="64" width="80" height="64" rx="8" fill="var(--ok)" fill-opacity=".24" stroke="var(--ok)" stroke-width="2" />
        <text x="284" y="102" text-anchor="middle" class="svg-lbl ok">Digit "8"</text>
      </g>`;
  }

  if (part === '9') {
    return `${grid}
      <g class="layer-sup">
        <rect x="34" y="42" width="292" height="136" rx="10" fill="var(--sheet)" stroke="var(--rule)" stroke-width="1.8" />
        <rect x="46" y="54" width="24" height="112" rx="4" fill="var(--a)" fill-opacity=".42" />
        <rect x="76" y="54" width="24" height="112" rx="4" fill="var(--a)" fill-opacity=".24" />
        <rect x="106" y="54" width="24" height="112" rx="4" fill="var(--b)" fill-opacity=".35" />
        <rect x="136" y="54" width="24" height="112" rx="4" fill="var(--muted)" fill-opacity=".28" />
        <rect x="166" y="54" width="24" height="112" rx="4" fill="var(--a)" fill-opacity=".38" />
        <rect x="196" y="54" width="24" height="112" rx="4" fill="var(--ok)" fill-opacity=".28" />
        <rect x="226" y="54" width="24" height="112" rx="4" fill="var(--b)" fill-opacity=".22" />
        <rect x="256" y="54" width="24" height="112" rx="4" fill="var(--muted)" fill-opacity=".22" />
        <rect x="286" y="54" width="28" height="112" rx="4" fill="var(--hl)" fill-opacity=".45" />
        <text x="180" y="34" text-anchor="middle" class="svg-lbl">X₁ · X₂ · X₃ · … · X₅₀</text>
      </g>
      <g class="layer-q">
        <line x1="48" y1="176" x2="312" y2="46" stroke="var(--ink)" stroke-width="2.6" stroke-dasharray="6 4" />
        <circle cx="96" cy="144" r="6" fill="var(--a)"/><circle cx="136" cy="118" r="6" fill="var(--a)"/>
        <circle cx="212" cy="108" r="6" fill="var(--b)"/><circle cx="256" cy="70" r="6" fill="var(--b)"/>
        <text x="180" y="34" text-anchor="middle" class="svg-q">Best angle?</text>
      </g>
      <g class="layer-unsup">
        <line x1="48" y1="110" x2="312" y2="110" stroke="var(--ink)" stroke-width="2.6" />
        <circle cx="88" cy="110" r="7" fill="var(--a)"/><circle cx="122" cy="110" r="7" fill="var(--a)"/>
        <circle cx="234" cy="110" r="7" fill="var(--b)"/><circle cx="270" cy="110" r="7" fill="var(--b)"/>
        <text x="180" y="74" text-anchor="middle" class="svg-lbl ok">PC1 + PC2 keep 95% info</text>
      </g>`;
  }

  // Part 10: Model Selection
  return `${grid}
    <g class="layer-sup">
      <line x1="56" y1="168" x2="304" y2="168" stroke="var(--rule)" stroke-width="2" />
      <line x1="56" y1="88" x2="304" y2="88" stroke="var(--muted)" stroke-dasharray="5 4" stroke-width="1.6" />
      <rect x="74" y="46" width="56" height="122" rx="7" fill="var(--ok)" fill-opacity=".45" stroke="var(--ok)" stroke-width="2" />
      <text x="102" y="38" text-anchor="middle" class="svg-lbl ok">94%</text>
      <rect x="152" y="108" width="56" height="60" rx="7" fill="var(--bad)" fill-opacity=".45" stroke="var(--bad)" stroke-width="2" />
      <text x="180" y="100" text-anchor="middle" class="svg-lbl b">76%</text>
      <rect x="230" y="70" width="56" height="98" rx="7" fill="var(--hl)" fill-opacity=".6" stroke="var(--ink)" stroke-width="2" />
      <text x="258" y="62" text-anchor="middle" class="svg-lbl">88%</text>
      <text x="180" y="190" text-anchor="middle" class="svg-lbl">Seed A · Seed B · Seed C</text>
    </g>
    <g class="layer-q">
      <rect x="40" y="50" width="52" height="22" rx="5" fill="var(--hl)" stroke="var(--ink)"/>
      <rect x="98" y="50" width="52" height="22" rx="5" fill="var(--a)" fill-opacity=".35"/>
      <rect x="156" y="50" width="52" height="22" rx="5" fill="var(--a)" fill-opacity=".35"/>
      <rect x="214" y="50" width="52" height="22" rx="5" fill="var(--a)" fill-opacity=".35"/>
      <rect x="272" y="50" width="52" height="22" rx="5" fill="var(--a)" fill-opacity=".35"/>
      <text x="180" y="114" text-anchor="middle" class="svg-lbl">k-Fold rotates test fold</text>
      <text x="180" y="142" text-anchor="middle" class="svg-lbl ok">Mean ± spread = honest score</text>
    </g>
    <g class="layer-unsup">
      <rect x="52" y="126" width="60" height="58" rx="6" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/>
      <rect x="150" y="92" width="60" height="92" rx="6" fill="var(--b)" fill-opacity=".4" stroke="var(--b)"/>
      <rect x="248" y="48" width="60" height="136" rx="6" fill="var(--ok)" fill-opacity=".45" stroke="var(--ok)" stroke-width="2"/>
      <text x="278" y="38" text-anchor="middle" class="svg-lbl ok">Tuned Winner!</text>
    </g>`;
}

export function splitBoardSvg(mode: IntroSplitMode, side: 'left' | 'right'): string {
  if (mode === 'hard-soft') {
    if (side === 'left') {
      return `<rect x="10" y="10" width="120" height="110" rx="8" fill="var(--a)" fill-opacity=".09" />
        <rect x="130" y="10" width="120" height="110" rx="8" fill="var(--b)" fill-opacity=".09" />
        <line x1="130" y1="10" x2="130" y2="120" stroke="var(--ink)" stroke-width="2.2" stroke-dasharray="5 3" />
        <circle cx="52" cy="46" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="70" cy="62" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="44" cy="78" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="80" cy="48" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="66" cy="86" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="90" cy="74" r="4.5" fill="var(--a)" opacity=".75"/>
        <circle cx="176" cy="52" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="196" cy="44" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="210" cy="68" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="186" cy="82" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="216" cy="84" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="168" cy="72" r="4.5" fill="var(--b)" opacity=".75"/>
        <circle cx="126" cy="65" r="9.5" fill="var(--a)" stroke="var(--ink)" stroke-width="2.5" data-split-dot="left" class="move-dot" />`;
    }
    return `<ellipse cx="92" cy="65" rx="74" ry="44" fill="var(--a)" fill-opacity=".12" stroke="var(--a)" stroke-width="1.5" stroke-dasharray="4 3" />
      <ellipse cx="92" cy="65" rx="44" ry="26" fill="var(--a)" fill-opacity=".16" stroke="var(--a)" stroke-width="2" />
      <ellipse cx="168" cy="65" rx="74" ry="44" fill="var(--b)" fill-opacity=".12" stroke="var(--b)" stroke-width="1.5" stroke-dasharray="4 3" />
      <ellipse cx="168" cy="65" rx="44" ry="26" fill="var(--b)" fill-opacity=".16" stroke="var(--b)" stroke-width="2" />
      <circle cx="52" cy="46" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="70" cy="62" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="44" cy="78" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="80" cy="48" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="66" cy="86" r="4.5" fill="var(--a)" opacity=".75"/><circle cx="90" cy="74" r="4.5" fill="var(--a)" opacity=".75"/>
      <circle cx="176" cy="52" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="196" cy="44" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="210" cy="68" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="186" cy="82" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="216" cy="84" r="4.5" fill="var(--b)" opacity=".75"/><circle cx="168" cy="72" r="4.5" fill="var(--b)" opacity=".75"/>
      <circle cx="126" cy="65" r="9.5" fill="var(--hl)" stroke="var(--ink)" stroke-width="2.5" data-split-dot="right" class="move-dot" />`;
  }

  if (mode === 'scale-gap') {
    if (side === 'left') {
      return `<line x1="20" y1="65" x2="244" y2="65" stroke="var(--rule)" stroke-width="1.2" />
        <line x1="130" y1="12" x2="130" y2="118" stroke="var(--rule)" stroke-width="1.2" />
        <text x="242" y="59" text-anchor="end" font-size="9" font-weight="700" fill="var(--b)" class="mono">Salary</text>
        <text x="135" y="20" font-size="9" font-weight="700" fill="var(--a)" class="mono">Age</text>
        <line x1="130" y1="65" x2="152" y2="56" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 2" data-nn-line="left" />
        <circle cx="152" cy="56" r="10" fill="none" stroke="var(--bad)" stroke-width="2" data-nn-ring="left" />
        <circle cx="96" cy="58" r="5" fill="var(--a)" data-scale-pt="0" />
        <circle cx="72" cy="74" r="4" fill="var(--a)" opacity=".55" data-scale-pt="1" />
        <circle cx="152" cy="56" r="5" fill="var(--b)" data-scale-pt="2" />
        <circle cx="196" cy="72" r="4" fill="var(--b)" opacity=".55" data-scale-pt="3" />
        <circle cx="110" cy="40" r="4" fill="var(--a)" opacity=".45" data-scale-pt="4" />
        <circle cx="174" cy="88" r="4" fill="var(--b)" opacity=".45" data-scale-pt="5" />
        <circle cx="130" cy="65" r="7" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" />`;
    }
    return `<line x1="20" y1="65" x2="244" y2="65" stroke="var(--rule)" stroke-width="1.2" />
      <line x1="130" y1="12" x2="130" y2="118" stroke="var(--rule)" stroke-width="1.2" />
      <text x="242" y="59" text-anchor="end" font-size="9" font-weight="700" fill="var(--b)" class="mono">Salary z</text>
      <text x="135" y="20" font-size="9" font-weight="700" fill="var(--a)" class="mono">Age z</text>
      <line x1="130" y1="65" x2="108" y2="54" stroke="var(--ok)" stroke-width="2.2" stroke-dasharray="4 2" />
      <circle cx="108" cy="54" r="10" fill="none" stroke="var(--ok)" stroke-width="2" />
      <circle cx="108" cy="54" r="5.5" fill="var(--a)" />
      <circle cx="76" cy="88" r="4" fill="var(--a)" opacity=".55" />
      <circle cx="152" cy="24" r="5.5" fill="var(--b)" />
      <circle cx="196" cy="86" r="4" fill="var(--b)" opacity=".55" />
      <circle cx="94" cy="28" r="4" fill="var(--a)" opacity=".45" />
      <circle cx="176" cy="102" r="4" fill="var(--b)" opacity=".45" />
      <circle cx="130" cy="65" r="7" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" />`;
  }

  if (mode === 'overfit') {
    const dots = `<circle cx="28" cy="96" r="4" fill="var(--a)"/><circle cx="58" cy="78" r="4" fill="var(--a)"/><circle cx="88" cy="52" r="4" fill="var(--a)"/><circle cx="118" cy="36" r="4" fill="var(--a)"/><circle cx="148" cy="38" r="4" fill="var(--a)"/><circle cx="178" cy="58" r="4" fill="var(--a)"/><circle cx="206" cy="82" r="4" fill="var(--a)"/><circle cx="234" cy="98" r="4" fill="var(--a)"/>
      <circle cx="72" cy="64" r="4.8" fill="var(--sheet)" stroke="var(--b)" stroke-width="2.2"/>
      <circle cx="134" cy="35" r="4.8" fill="var(--sheet)" stroke="var(--b)" stroke-width="2.2"/>
      <circle cx="192" cy="72" r="4.8" fill="var(--sheet)" stroke="var(--b)" stroke-width="2.2"/>`;
    if (side === 'left') {
      return `<line x1="20" y1="68" x2="242" y2="66" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="5 3" />
        <line x1="28" y1="96" x2="28" y2="68" stroke="var(--bad)" stroke-width="1.3" stroke-dasharray="2 2"/>
        <line x1="118" y1="36" x2="118" y2="67" stroke="var(--bad)" stroke-width="1.3" stroke-dasharray="2 2"/>
        <line x1="148" y1="38" x2="148" y2="67" stroke="var(--bad)" stroke-width="1.3" stroke-dasharray="2 2"/>
        <line x1="234" y1="98" x2="234" y2="66" stroke="var(--bad)" stroke-width="1.3" stroke-dasharray="2 2"/>
        <line x1="134" y1="35" x2="134" y2="67" stroke="var(--bad)" stroke-width="1.6" stroke-dasharray="3 2"/>
        ${dots}`;
    }
    return `<line x1="72" y1="64" x2="72" y2="64" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="3 2" data-test-res="0" />
      <line x1="134" y1="35" x2="134" y2="35" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="3 2" data-test-res="1" />
      <line x1="192" y1="72" x2="192" y2="72" stroke="var(--bad)" stroke-width="1.8" stroke-dasharray="3 2" data-test-res="2" />
      <path d="M22 100 Q130 -6 240 100" fill="none" stroke="var(--ok)" stroke-width="2.8" stroke-linecap="round" data-overfit-curve />
      ${dots}`;
  }

  if (mode === 'linear-curve') {
    const aInit: [number, number][] = [[52, 92], [66, 62], [82, 40], [96, 32], [104, 52]];
    const bInit: [number, number][] = [[156, 86], [166, 100], [180, 92], [196, 68], [210, 38]];
    if (side === 'left') {
      const aErrs = aInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="var(--bad)" stroke-width="2.2" opacity="0" data-lc-err="l-a-${i}" />`).join('');
      const bErrs = bInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="var(--bad)" stroke-width="2.2" opacity="0" data-lc-err="l-b-${i}" />`).join('');
      const aDots = aInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--a)" stroke="var(--sheet)" stroke-width="1.4" data-lc-dot="l-a-${i}" />`).join('');
      const bDots = bInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--b)" stroke="var(--sheet)" stroke-width="1.4" data-lc-dot="l-b-${i}" />`).join('');
      return `<rect x="8" y="8" width="122" height="114" rx="6" fill="var(--a)" fill-opacity=".09" />
        <rect x="130" y="8" width="122" height="114" rx="6" fill="var(--b)" fill-opacity=".09" />
        <line x1="130" y1="8" x2="130" y2="122" stroke="var(--ink)" stroke-width="2.4" stroke-dasharray="5 3" />
        ${aErrs}${bErrs}${aDots}${bDots}`;
    }
    const aDots = aInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--a)" stroke="var(--sheet)" stroke-width="1.4" data-lc-dot="r-a-${i}" />`).join('');
    const bDots = bInit.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--b)" stroke="var(--sheet)" stroke-width="1.4" data-lc-dot="r-b-${i}" />`).join('');
    return `<path d="M8 8 H130 V122 H8 Z" fill="var(--a)" fill-opacity=".10" data-lc-fill-a />
      <path d="M130 8 H252 V122 H130 Z" fill="var(--b)" fill-opacity=".10" data-lc-fill-b />
      <path d="M130 8 C130 42, 130 58, 130 66 C130 74, 130 90, 130 122" fill="none" stroke="var(--ok)" stroke-width="2.8" stroke-linecap="round" data-lc-curve />
      ${aDots}${bDots}`;
  }

  if (mode === 'support-lift') {
    const nodes = `<circle cx="48" cy="36" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="48" y="40" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">A</text>
      <circle cx="130" cy="28" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="130" y="32" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">B</text>
      <circle cx="212" cy="38" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="212" y="42" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">C</text>
      <circle cx="52" cy="96" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="52" y="100" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">D</text>
      <circle cx="132" cy="100" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="132" y="104" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">E</text>
      <circle cx="210" cy="94" r="11" fill="var(--sheet)" stroke="var(--ink)" stroke-width="1.8"/><text x="210" y="98" text-anchor="middle" font-size="10" font-weight="800" fill="var(--ink)" class="mono">F</text>`;
    const edges = [
      { x1: 48, y1: 36, x2: 130, y2: 28, strong: true, sup: 92 },
      { x1: 130, y1: 100, x2: 210, y2: 94, strong: true, sup: 74 },
      { x1: 48, y1: 36, x2: 210, y2: 94, strong: false, sup: 14 },
      { x1: 130, y1: 28, x2: 52, y2: 96, strong: false, sup: 24 },
      { x1: 48, y1: 36, x2: 52, y2: 96, strong: false, sup: 34 },
      { x1: 212, y1: 38, x2: 132, y2: 100, strong: false, sup: 46 },
    ];
    const edgeHtml = edges.map((e, i) => side === 'left'
      ? `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${e.strong ? 'var(--ok)' : 'var(--bad)'}" stroke-width="${e.strong ? 3.4 : 1.5}" ${e.strong ? '' : 'stroke-dasharray="4 3"'} opacity="${e.strong ? 0.9 : 0.7}" />`
      : `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${e.strong ? 'var(--ok)' : 'var(--bad)'}" stroke-width="${e.strong ? 3.8 : 1.5}" ${e.strong ? '' : 'stroke-dasharray="4 3"'} data-edge="${i}" data-sup="${e.sup}" data-strong="${e.strong ? '1' : '0'}" />`
    ).join('');
    return `${edgeHtml}${nodes}`;
  }

  if (mode === 'explore-exploit') {
    const labels = `<text x="53" y="121" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)" class="mono">Ad 1</text>
      <text x="109" y="121" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)" class="mono">Ad 2</text>
      <text x="165" y="121" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)" class="mono">Ad 3 ★</text>
      <text x="221" y="121" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)" class="mono">Ad 4</text>`;
    if (side === 'left') {
      return `<line x1="20" y1="108" x2="246" y2="108" stroke="var(--rule)" stroke-width="1.5" />
        <rect x="34" y="96" width="38" height="12" rx="4" fill="var(--muted)" fill-opacity=".35" />
        <rect x="90" y="28" width="38" height="80" rx="4" fill="var(--bad)" fill-opacity=".6" stroke="var(--bad)" stroke-width="1.6" />
        <rect x="146" y="98" width="38" height="10" rx="4" fill="var(--hl)" fill-opacity=".55" stroke="var(--ink)" stroke-width="1.2" />
        <rect x="202" y="100" width="38" height="8" rx="4" fill="var(--muted)" fill-opacity=".3" />
        ${labels}`;
    }
    return `<line x1="20" y1="108" x2="246" y2="108" stroke="var(--rule)" stroke-width="1.5" />
      <rect x="34" y="90" width="38" height="18" rx="4" fill="var(--a)" fill-opacity=".35" stroke="var(--a)" stroke-width="1.2" data-arm-bar="0" />
      <rect x="90" y="84" width="38" height="24" rx="4" fill="var(--b)" fill-opacity=".35" stroke="var(--b)" stroke-width="1.2" data-arm-bar="1" />
      <rect x="146" y="24" width="38" height="84" rx="4" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.8" data-arm-bar="2" />
      <rect x="202" y="92" width="38" height="16" rx="4" fill="var(--a)" fill-opacity=".35" stroke="var(--a)" stroke-width="1.2" data-arm-bar="3" />
      ${labels}`;
  }

  if (mode === 'bow-sentiment') {
    const neutralWords = ['this', 'place', 'was', 'so', 'long'];
    const posWords = ['warm', 'fast', 'kind', 'fresh', 'great'];
    if (side === 'left') {
      const pills = neutralWords.map((w, i) => {
        const x = 14 + i * 47;
        return `<rect x="${x}" y="22" width="42" height="26" rx="7" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.4" />
          <text x="${x + 21}" y="39" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--muted)" class="mono">${w}</text>`;
      }).join('');
      return `${pills}
        <rect x="28" y="76" width="204" height="16" rx="8" fill="var(--rule)" />
        <rect x="28" y="76" width="102" height="16" rx="8" fill="var(--muted)" fill-opacity=".55" />
        <line x1="130" y1="68" x2="130" y2="100" stroke="var(--ink)" stroke-width="2" />
        <text x="130" y="114" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted)" class="mono">5 words = 50/50 blind</text>`;
    }
    const pills = posWords.map((w, i) => {
      const x = 14 + i * 47;
      return `<rect x="${x}" y="22" width="42" height="26" rx="7" fill="var(--ok)" fill-opacity=".2" stroke="var(--ok)" stroke-width="1.5" data-bow-pill="${i}" />
        <text x="${x + 21}" y="39" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ok)" class="mono" data-bow-txt="${i}">${w}</text>`;
    }).join('');
    return `${pills}
      <rect x="28" y="76" width="204" height="16" rx="8" fill="var(--rule)" />
      <rect x="130" y="76" width="60" height="16" rx="8" fill="var(--ok)" data-sent-fill />
      <line x1="130" y1="68" x2="130" y2="100" stroke="var(--ink)" stroke-width="2" />
      <circle cx="190" cy="84" r="9" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" data-sent-dot />
      <text x="32" y="114" font-size="9.5" font-weight="700" fill="var(--bad)" class="mono">NEG</text>
      <text x="228" y="114" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--ok)" class="mono">POS</text>`;
  }

  if (mode === 'shallow-deep') {
    const inner: [number, number][] = [[118, 56], [142, 56], [118, 74], [142, 74]];
    const outer: [number, number][] = [[130, 18], [174, 40], [174, 90], [130, 112], [86, 90], [86, 40]];
    const dots = inner.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--a)" stroke="var(--sheet)" stroke-width="1.3" />`).join('')
      + outer.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--b)" stroke="var(--sheet)" stroke-width="1.3" />`).join('');
    if (side === 'left') {
      const errs = outer.slice(0, 3).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="var(--bad)" stroke-width="2" data-nn-err="${i}" />`).join('');
      return `<line x1="130" y1="8" x2="130" y2="122" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 3" data-nn-cut />
        ${errs}${dots}`;
    }
    const errs = inner.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="var(--bad)" stroke-width="2" opacity="0" data-deep-err="${i}" />`).join('');
    return `<rect x="8" y="8" width="244" height="114" rx="6" fill="var(--b)" fill-opacity=".09" />
      <path d="M130 34 A32 32 0 1 1 129.9 34 Z" fill="var(--a)" fill-opacity=".18" data-deep-region />
      <path d="M130 34 A32 32 0 1 1 129.9 34 Z" fill="none" stroke="var(--ok)" stroke-width="2.6" stroke-linecap="round" data-deep-curve />
      ${errs}${dots}`;
  }

  if (mode === 'pca-angle') {
    const pts: [number, number][] = [[66, 94], [88, 84], [108, 72], [130, 65], [152, 54], [174, 46], [196, 36]];
    const rad = (24 * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = -Math.sin(rad);
    if (side === 'left') {
      const drops = pts.map(([x, y], i) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y}" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="2 2" data-pca-drop="${i}" />`).join('');
      const projs = pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.8" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.1" data-pca-proj="${i}" />`).join('');
      const orig = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="var(--a)" opacity=".8" />`).join('');
      return `<line x1="34" y1="108" x2="226" y2="22" stroke="var(--ink)" stroke-width="2.2" stroke-dasharray="5 3" data-pca-axis />
        ${drops}${projs}${orig}`;
    }
    const drops = pts.map(([x, y]) => {
      const dx = x - 130;
      const dy = y - 65;
      const t = dx * ux + dy * uy;
      return `<line x1="${x}" y1="${y}" x2="${(130 + t * ux).toFixed(1)}" y2="${(65 + t * uy).toFixed(1)}" stroke="var(--ok)" stroke-width="1.2" stroke-dasharray="2 2" opacity=".7" />`;
    }).join('');
    const projs = pts.map(([x, y]) => {
      const dx = x - 130;
      const dy = y - 65;
      const t = dx * ux + dy * uy;
      return `<circle cx="${(130 + t * ux).toFixed(1)}" cy="${(65 + t * uy).toFixed(1)}" r="3.8" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.1" />`;
    }).join('');
    const orig = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="var(--a)" opacity=".85" />`).join('');
    return `<line x1="${(130 - ux * 102).toFixed(1)}" y1="${(65 - uy * 102).toFixed(1)}" x2="${(130 + ux * 102).toFixed(1)}" y2="${(65 + uy * 102).toFixed(1)}" stroke="var(--ok)" stroke-width="2.6" />
      ${drops}${projs}${orig}`;
  }

  // split-kfold
  if (side === 'left') {
    const blocks = [0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 45}" y="16" width="40" height="20" rx="4" fill="${i === 2 ? 'var(--hl)' : 'var(--a)'}" fill-opacity="${i === 2 ? '1' : '.32'}" stroke="${i === 2 ? 'var(--ink)' : 'var(--a)'}" stroke-width="${i === 2 ? '1.8' : '1.2'}" data-sf-block="${i}" />`).join('');
    return `${blocks}
      <line x1="20" y1="68" x2="240" y2="68" stroke="var(--ok)" stroke-width="1.6" stroke-dasharray="4 3" />
      <text x="240" y="63" text-anchor="end" font-size="9" font-weight="700" fill="var(--ok)" class="mono">86% mean</text>
      <line x1="20" y1="112" x2="240" y2="112" stroke="var(--rule)" stroke-width="1.4" />
      <rect x="96" y="62" width="68" height="50" rx="6" fill="var(--b)" fill-opacity=".6" stroke="var(--b)" stroke-width="1.6" data-sf-bar />
      <text x="130" y="124" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted)" class="mono">1 test slice</text>`;
  }
  const rows = [0, 1, 2, 3, 4].map(r => {
    const y = 12 + r * 11;
    const cells = [0, 1, 2, 3, 4].map(c => `<rect x="${20 + c * 45}" y="${y}" width="40" height="8" rx="2" fill="${c === r ? 'var(--hl)' : 'var(--a)'}" fill-opacity="${c === r ? '1' : '.3'}" stroke="${c === r ? 'var(--ink)' : 'none'}" stroke-width="1" />`).join('');
    return `<g data-kf-row="${r}" opacity="${r === 2 ? '1' : '.55'}">${cells}</g>`;
  }).join('');
  const miniScores = [84, 87, 85, 88, 86];
  const bars = miniScores.map((s, i) => {
    const h = Math.round(((s - 60) / 40) * 32);
    return `<rect x="${26 + i * 45}" y="${112 - h}" width="28" height="${h}" rx="3" fill="var(--ok)" fill-opacity=".68" stroke="var(--ok)" stroke-width="1.2" />`;
  }).join('');
  return `${rows}
    <line x1="20" y1="91" x2="240" y2="91" stroke="var(--ok)" stroke-width="1.4" stroke-dasharray="4 3" />
    <line x1="20" y1="112" x2="240" y2="112" stroke="var(--rule)" stroke-width="1.4" />
    ${bars}
    <text x="130" y="124" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ok)" class="mono">avg 86% ± 1.4%</text>`;
}

export function treeNodeIconSvg(nodeId: string): string {
  switch (nodeId) {
    // Part 4 (preserved verbatim)
    case 'partitioning':
      return `<svg viewBox="0 0 36 28" width="34" height="26"><path d="M18 2V26M2 15H34" stroke="var(--rule)" stroke-width="1.4"/><path d="M9 9h4m-2-2v4M25 18h4m-2-2v4" stroke="var(--a)" stroke-width="2"/><circle cx="7" cy="20" r="2" fill="var(--b)"/><circle cx="26" cy="8" r="2" fill="var(--ok)"/></svg>`;
    case 'hierarchical':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M7 24V15H15V24M21 24V12H29V24M11 15V6H25V12" stroke="var(--a)" stroke-width="1.8"/><line x1="3" y1="10" x2="33" y2="10" stroke="var(--ink)" stroke-dasharray="3 2" stroke-width="1.3"/></svg>`;
    case 'density':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><circle cx="14" cy="14" r="9" fill="var(--a)" fill-opacity=".14" stroke="var(--a)" stroke-dasharray="3 2" stroke-width="1.4"/><circle cx="11" cy="14" r="2.2" fill="var(--a)"/><circle cx="16" cy="11" r="2.2" fill="var(--a)"/><circle cx="18" cy="16" r="2.2" fill="var(--a)"/><path d="M27 7l4 4m0-4-4 4" stroke="var(--muted)" stroke-width="1.6"/></svg>`;
    case 'grid':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M12 2V26M24 2V26M2 10H34M2 18H34" stroke="var(--rule)" stroke-width="1.2"/><rect x="3" y="11" width="8" height="6" rx="1.5" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/><rect x="13" y="11" width="10" height="6" rx="1.5" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/><rect x="25" y="19" width="8" height="6" rx="1.5" fill="var(--b)" fill-opacity=".35" stroke="var(--b)"/></svg>`;
    case 'model':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><ellipse cx="14" cy="14" rx="11" ry="6" transform="rotate(-24 14 14)" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="1.6"/><ellipse cx="23" cy="15" rx="10" ry="6" transform="rotate(20 23 15)" fill="var(--b)" fill-opacity=".22" stroke="var(--b)" stroke-width="1.6"/><circle cx="18" cy="14" r="2.6" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.1"/></svg>`;
    // Part 1
    case 'missing':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="4" y="4" width="28" height="20" rx="3" stroke="var(--rule)" stroke-width="1.4"/><rect x="13" y="10" width="10" height="8" rx="1.5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.2"/></svg>`;
    case 'categories':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="3" y="8" width="9" height="12" rx="2" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/><rect x="14" y="8" width="9" height="12" rx="2" fill="var(--b)" fill-opacity=".35" stroke="var(--b)"/><rect x="25" y="8" width="8" height="12" rx="2" fill="var(--ok)" fill-opacity=".35" stroke="var(--ok)"/></svg>`;
    case 'split':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="3" y="6" width="20" height="16" rx="2" fill="var(--a)" fill-opacity=".3" stroke="var(--a)"/><rect x="25" y="6" width="8" height="16" rx="2" fill="var(--hl)" fill-opacity=".45" stroke="var(--ink)"/></svg>`;
    case 'scaling':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="4" y="7" width="28" height="5" rx="2" fill="var(--a)"/><rect x="4" y="16" width="28" height="5" rx="2" fill="var(--ok)"/></svg>`;
    // Part 2 & 3 & 5–10
    case 'reg-linear':
    case 'reg-multiple':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 22L32 6" stroke="var(--a)" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="18" r="2" fill="var(--b)"/><circle cx="24" cy="11" r="2" fill="var(--b)"/></svg>`;
    case 'reg-polynomial':
    case 'cls-ksvm':
    case 'dim-kernel-pca':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 22 Q18 2 32 20" stroke="var(--a)" stroke-width="2.2" fill="none"/><circle cx="18" cy="12" r="2.2" fill="var(--b)"/></svg>`;
    case 'reg-svr':
    case 'cls-svm':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 22L32 6" stroke="var(--ink)" stroke-width="2"/><path d="M4 16L32 0M4 28L32 12" stroke="var(--a)" stroke-dasharray="3 2"/></svg>`;
    case 'reg-tree':
    case 'cls-tree':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 22H14V14H24V7H32" stroke="var(--ok)" stroke-width="2.2"/></svg>`;
    case 'reg-forest':
    case 'cls-forest':
    case 'sel-boost':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="4" y="14" width="7" height="10" rx="1.5" fill="var(--a)"/><rect x="14" y="9" width="7" height="15" rx="1.5" fill="var(--b)"/><rect x="24" y="4" width="8" height="20" rx="1.5" fill="var(--ok)"/></svg>`;
    case 'reg-gd':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 6 Q18 28 32 6" stroke="var(--a)" stroke-width="2" fill="none"/><circle cx="14" cy="15" r="2.5" fill="var(--hl)" stroke="var(--ink)"/></svg>`;
    case 'reg-reg':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 20Q12 6 18 18T32 8" stroke="var(--muted)" stroke-dasharray="2 2"/><path d="M4 21Q18 14 32 9" stroke="var(--ok)" stroke-width="2.2"/></svg>`;
    case 'cls-logistic':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M4 22 C14 22 18 6 32 6" stroke="var(--a)" stroke-width="2.2"/></svg>`;
    case 'cls-knn':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><circle cx="18" cy="14" r="9" stroke="var(--a)" stroke-dasharray="3 2"/><circle cx="18" cy="14" r="2.5" fill="var(--hl)" stroke="var(--ink)"/><circle cx="13" cy="11" r="2" fill="var(--a)"/><circle cx="22" cy="16" r="2" fill="var(--b)"/></svg>`;
    case 'cls-nb':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><ellipse cx="13" cy="14" rx="9" ry="7" fill="var(--a)" fill-opacity=".22" stroke="var(--a)"/><ellipse cx="23" cy="14" rx="9" ry="7" fill="var(--b)" fill-opacity=".22" stroke="var(--b)"/></svg>`;
    case 'rules-apriori':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M6 8H30M6 15H24M6 22H18" stroke="var(--a)" stroke-width="3" stroke-linecap="round"/></svg>`;
    case 'rules-eclat':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M10 5V23M18 5V19M26 5V15" stroke="var(--ok)" stroke-width="3" stroke-linecap="round"/></svg>`;
    case 'rl-ucb':
    case 'rl-thompson':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="6" y="14" width="6" height="10" rx="1" fill="var(--a)"/><rect x="15" y="6" width="6" height="18" rx="1" fill="var(--hl)" stroke="var(--ink)"/><rect x="24" y="11" width="6" height="13" rx="1" fill="var(--b)"/></svg>`;
    case 'rl-q':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="5" y="4" width="26" height="20" rx="2" stroke="var(--rule)"/><path d="M11 18H18V10H25" stroke="var(--a)" stroke-width="2.2"/></svg>`;
    case 'nlp-bow':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="5" y="6" width="26" height="16" rx="2" stroke="var(--rule)"/><path d="M9 11h8M19 11h8M9 17h12" stroke="var(--a)" stroke-width="2"/></svg>`;
    case 'nlp-sentiment':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><line x1="18" y1="4" x2="18" y2="24" stroke="var(--rule)"/><path d="M16 10H6M20 10H30M20 18H26" stroke="var(--ok)" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    case 'dl-ann':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M8 8L18 14L28 14M8 20L18 14" stroke="var(--a)" stroke-width="1.6"/><circle cx="8" cy="8" r="2.5" fill="var(--ink)"/><circle cx="8" cy="20" r="2.5" fill="var(--ink)"/><circle cx="18" cy="14" r="2.5" fill="var(--a)"/><circle cx="28" cy="14" r="3" fill="var(--hl)" stroke="var(--ink)"/></svg>`;
    case 'dl-cnn':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="4" y="5" width="16" height="18" rx="2" stroke="var(--rule)"/><rect x="7" y="8" width="8" height="8" rx="1" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/><path d="M22 14h9" stroke="var(--ink)" stroke-width="2"/></svg>`;
    case 'dim-pca':
    case 'dim-lda':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><line x1="4" y1="24" x2="32" y2="4" stroke="var(--ink)" stroke-width="2"/><circle cx="10" cy="18" r="2" fill="var(--a)"/><circle cx="24" cy="10" r="2" fill="var(--b)"/></svg>`;
    case 'sel-metrics':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><path d="M5 23 Q8 5 31 5" stroke="var(--a)" stroke-width="2.2"/><circle cx="14" cy="10" r="2.4" fill="var(--hl)" stroke="var(--ink)"/></svg>`;
    case 'sel-cv':
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="4" y="7" width="8" height="5" rx="1" fill="var(--hl)"/><rect x="14" y="7" width="8" height="5" rx="1" fill="var(--a)"/><rect x="24" y="7" width="8" height="5" rx="1" fill="var(--a)"/><rect x="4" y="16" width="8" height="5" rx="1" fill="var(--a)"/><rect x="14" y="16" width="8" height="5" rx="1" fill="var(--hl)"/><rect x="24" y="16" width="8" height="5" rx="1" fill="var(--a)"/></svg>`;
    case 'sel-grid':
    default:
      return `<svg viewBox="0 0 36 28" width="34" height="26" fill="none"><rect x="5" y="5" width="7" height="7" fill="var(--a)" fill-opacity=".35"/><rect x="14" y="5" width="7" height="7" fill="var(--hl)" stroke="var(--ink)"/><rect x="23" y="5" width="7" height="7" fill="var(--a)" fill-opacity=".25"/><rect x="5" y="14" width="7" height="7" fill="var(--a)" fill-opacity=".2"/><rect x="14" y="14" width="7" height="7" fill="var(--a)" fill-opacity=".5"/><rect x="23" y="14" width="7" height="7" fill="var(--a)" fill-opacity=".3"/></svg>`;
  }
}

export function previewVizSvg(nodeId: string): string {
  // Part 4 exact animated previews preserved verbatim
  switch (nodeId) {
    case 'partitioning':
      return `<path d="M160 12 L152 108 L14 148 M152 108 L306 144" stroke="var(--rule)" stroke-width="1.8" stroke-dasharray="5 4" fill="none" />
        <circle cx="64" cy="58" r="5" fill="var(--a)"/><circle cx="84" cy="48" r="5" fill="var(--a)"/><circle cx="96" cy="72" r="5" fill="var(--a)"/><circle cx="72" cy="86" r="5" fill="var(--a)"/><circle cx="108" cy="60" r="5" fill="var(--a)"/>
        <circle cx="216" cy="56" r="5" fill="var(--b)"/><circle cx="238" cy="48" r="5" fill="var(--b)"/><circle cx="254" cy="72" r="5" fill="var(--b)"/><circle cx="228" cy="86" r="5" fill="var(--b)"/><circle cx="264" cy="60" r="5" fill="var(--b)"/>
        <circle cx="140" cy="156" r="5" fill="var(--ok)"/><circle cx="160" cy="146" r="5" fill="var(--ok)"/><circle cx="180" cy="162" r="5" fill="var(--ok)"/><circle cx="150" cy="178" r="5" fill="var(--ok)"/><circle cx="172" cy="176" r="5" fill="var(--ok)"/>
        <g class="anim-glide-a"><path d="M78 65h14m-7-7v14" stroke="var(--a)" stroke-width="3" stroke-linecap="round"/><circle cx="85" cy="65" r="13" fill="none" stroke="var(--hl)" stroke-width="2" class="anim-pulse"/></g>
        <g class="anim-glide-b"><path d="M233 64h14m-7-7v14" stroke="var(--b)" stroke-width="3" stroke-linecap="round"/><circle cx="240" cy="64" r="13" fill="none" stroke="var(--hl)" stroke-width="2" class="anim-pulse"/></g>
        <g class="anim-glide-c"><path d="M153 163h14m-7-7v14" stroke="var(--ok)" stroke-width="3" stroke-linecap="round"/><circle cx="160" cy="163" r="13" fill="none" stroke="var(--hl)" stroke-width="2" class="anim-pulse"/></g>`;
    case 'hierarchical':
      return `<path d="M46 184 V134 H94 V184 M126 184 V142 H164 V184 M70 134 V78 H145 V142" stroke="var(--a)" stroke-width="2.6" fill="none" stroke-linejoin="round" />
        <path d="M206 184 V124 H252 V184 M229 124 V92 H286 V184" stroke="var(--b)" stroke-width="2.6" fill="none" stroke-linejoin="round" />
        <path d="M108 78 V34 H257 V92" stroke="var(--muted)" stroke-width="2.4" fill="none" stroke-linejoin="round" />
        <circle cx="46" cy="184" r="4.5" fill="var(--a)"/><circle cx="94" cy="184" r="4.5" fill="var(--a)"/><circle cx="126" cy="184" r="4.5" fill="var(--a)"/><circle cx="164" cy="184" r="4.5" fill="var(--a)"/>
        <circle cx="206" cy="184" r="4.5" fill="var(--b)"/><circle cx="252" cy="184" r="4.5" fill="var(--b)"/><circle cx="286" cy="184" r="4.5" fill="var(--b)"/>
        <g class="anim-cut"><line x1="22" y1="62" x2="298" y2="62" stroke="var(--hl)" stroke-width="2.6" stroke-dasharray="6 4" /><circle cx="298" cy="62" r="5.5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.5" /></g>`;
    case 'density':
      return `<path d="M46 118 Q98 44 156 108" stroke="var(--a)" stroke-width="14" stroke-opacity=".14" fill="none" stroke-linecap="round" />
        <path d="M158 106 Q216 176 274 102" stroke="var(--b)" stroke-width="14" stroke-opacity=".14" fill="none" stroke-linecap="round" />
        <circle cx="48" cy="116" r="5" fill="var(--a)"/><circle cx="68" cy="88" r="5" fill="var(--a)"/><circle cx="94" cy="72" r="5" fill="var(--a)"/><circle cx="122" cy="76" r="5" fill="var(--a)"/><circle cx="148" cy="102" r="5" fill="var(--a)"/>
        <circle cx="164" cy="110" r="5" fill="var(--b)"/><circle cx="188" cy="134" r="5" fill="var(--b)"/><circle cx="218" cy="146" r="5" fill="var(--b)"/><circle cx="248" cy="132" r="5" fill="var(--b)"/><circle cx="272" cy="104" r="5" fill="var(--b)"/>
        <circle cx="94" cy="72" r="24" fill="var(--hl)" fill-opacity=".14" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="4 3" class="anim-eps" />
        <circle cx="218" cy="146" r="24" fill="var(--hl)" fill-opacity=".14" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="4 3" class="anim-eps-delay" />
        <path d="M50 38l8 8m0-8-8 8M264 40l8 8m0-8-8 8M116 170l8 8m0-8-8 8" stroke="var(--muted)" stroke-width="2" />`;
    case 'grid':
      return `<line x1="64" y1="22" x2="64" y2="188" stroke="var(--rule)" stroke-width="1.3"/><line x1="114" y1="22" x2="114" y2="188" stroke="var(--rule)" stroke-width="1.3"/><line x1="164" y1="22" x2="164" y2="188" stroke="var(--rule)" stroke-width="1.3"/><line x1="214" y1="22" x2="214" y2="188" stroke="var(--rule)" stroke-width="1.3"/><line x1="264" y1="22" x2="264" y2="188" stroke="var(--rule)" stroke-width="1.3"/>
        <line x1="14" y1="64" x2="306" y2="64" stroke="var(--rule)" stroke-width="1.3"/><line x1="14" y1="106" x2="306" y2="106" stroke="var(--rule)" stroke-width="1.3"/><line x1="14" y1="148" x2="306" y2="148" stroke="var(--rule)" stroke-width="1.3"/>
        <rect x="66" y="66" width="46" height="38" rx="4" fill="var(--a)" fill-opacity=".24" stroke="var(--a)" stroke-width="2" class="anim-cell-1" />
        <rect x="116" y="66" width="46" height="38" rx="4" fill="var(--a)" fill-opacity=".24" stroke="var(--a)" stroke-width="2" class="anim-cell-2" />
        <rect x="116" y="108" width="46" height="38" rx="4" fill="var(--a)" fill-opacity=".24" stroke="var(--a)" stroke-width="2" class="anim-cell-3" />
        <rect x="216" y="108" width="46" height="38" rx="4" fill="var(--b)" fill-opacity=".24" stroke="var(--b)" stroke-width="2" class="anim-cell-2" />
        <rect x="216" y="150" width="46" height="36" rx="4" fill="var(--b)" fill-opacity=".24" stroke="var(--b)" stroke-width="2" class="anim-cell-3" />
        <circle cx="82" cy="78" r="3.8" fill="var(--a)"/><circle cx="96" cy="86" r="3.8" fill="var(--a)"/><circle cx="130" cy="78" r="3.8" fill="var(--a)"/><circle cx="148" cy="86" r="3.8" fill="var(--a)"/><circle cx="132" cy="122" r="3.8" fill="var(--a)"/>
        <circle cx="232" cy="120" r="3.8" fill="var(--b)"/><circle cx="248" cy="130" r="3.8" fill="var(--b)"/><circle cx="230" cy="164" r="3.8" fill="var(--b)"/>
        <path d="M184 40l7 7m0-7-7 7M40 164l7 7m0-7-7 7" stroke="var(--muted)" stroke-width="1.8" />`;
    case 'model':
      return `<g class="anim-breathe"><ellipse cx="114" cy="108" rx="72" ry="30" transform="rotate(-32 114 108)" fill="var(--a)" fill-opacity=".11" stroke="var(--a)" stroke-width="1.5" stroke-dasharray="4 3" /><ellipse cx="114" cy="108" rx="46" ry="18" transform="rotate(-32 114 108)" fill="var(--a)" fill-opacity=".20" stroke="var(--a)" stroke-width="2.2" /></g>
        <g class="anim-breathe-b"><ellipse cx="212" cy="112" rx="72" ry="30" transform="rotate(-28 212 112)" fill="var(--b)" fill-opacity=".11" stroke="var(--b)" stroke-width="1.5" stroke-dasharray="4 3" /><ellipse cx="212" cy="112" rx="46" ry="18" transform="rotate(-28 212 112)" fill="var(--b)" fill-opacity=".20" stroke="var(--b)" stroke-width="2.2" /></g>
        <circle cx="74" cy="132" r="4.5" fill="var(--a)"/><circle cx="94" cy="118" r="4.5" fill="var(--a)"/><circle cx="116" cy="104" r="4.5" fill="var(--a)"/>
        <circle cx="184" cy="130" r="4.5" fill="var(--b)"/><circle cx="204" cy="116" r="4.5" fill="var(--b)"/><circle cx="228" cy="102" r="4.5" fill="var(--b)"/>
        <circle cx="164" cy="110" r="9.5" fill="none" stroke="var(--hl)" stroke-width="2.2" class="anim-pulse" />
        <circle cx="164" cy="110" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.4" />
        <rect x="108" y="166" width="112" height="24" rx="7" fill="var(--sheet)" stroke="var(--hl)" stroke-width="1.6" />
        <text x="164" y="182" text-anchor="middle" class="svg-lbl">62% A · 38% B</text>`;
    // Rich animated previews for Parts 1–3 & 5–10
    case 'missing':
      return `<rect x="46" y="42" width="228" height="126" rx="12" fill="var(--paper)" stroke="var(--rule)" stroke-width="1.8" />
        <rect x="64" y="64" width="60" height="24" rx="5" fill="var(--a)" fill-opacity=".35"/><rect x="134" y="64" width="52" height="24" rx="5" fill="var(--hl)" stroke="var(--ink)" class="anim-pulse"/>
        <text x="160" y="80" text-anchor="middle" class="svg-lbl">mean</text>
        <rect x="196" y="64" width="60" height="24" rx="5" fill="var(--ok)" fill-opacity=".35"/>
        <text x="160" y="138" text-anchor="middle" class="svg-lbl ok">Blanks filled safely (train only)</text>`;
    case 'categories':
      return `<rect x="30" y="70" width="90" height="60" rx="10" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="2"/>
        <text x="75" y="106" text-anchor="middle" class="svg-lbl a">Jordan</text>
        <path d="M132 100h38m-6-6 6 6-6 6" stroke="var(--ink)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <rect x="184" y="70" width="106" height="60" rx="10" fill="var(--ok)" fill-opacity=".18" stroke="var(--ok)" stroke-width="2"/>
        <text x="237" y="106" text-anchor="middle" class="svg-lbl ok">[1, 0, 0]</text>`;
    case 'split':
      return `<rect x="28" y="48" width="184" height="114" rx="12" fill="var(--a)" fill-opacity=".16" stroke="var(--a)" stroke-width="2"/>
        <text x="120" y="110" text-anchor="middle" class="svg-lbl a">TRAIN (80%)</text>
        <rect x="224" y="48" width="70" height="114" rx="12" fill="var(--hl)" fill-opacity=".3" stroke="var(--ink)" stroke-width="2" class="anim-pulse"/>
        <text x="259" y="110" text-anchor="middle" class="svg-lbl">TEST</text>`;
    case 'scaling':
      return `<rect x="44" y="62" width="232" height="24" rx="6" fill="var(--a)" fill-opacity=".45" stroke="var(--a)"/>
        <rect x="44" y="118" width="232" height="24" rx="6" fill="var(--ok)" fill-opacity=".45" stroke="var(--ok)"/>
        <text x="160" y="54" text-anchor="middle" class="svg-lbl a">Age · mean = 0, std = 1</text>
        <text x="160" y="110" text-anchor="middle" class="svg-lbl ok">Salary · mean = 0, std = 1</text>`;
    case 'reg-linear':
      return `<line x1="36" y1="168" x2="284" y2="42" stroke="var(--a)" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="62" cy="148" r="6" fill="var(--b)"/><circle cx="106" cy="134" r="6" fill="var(--b)"/><circle cx="152" cy="100" r="6" fill="var(--b)"/><circle cx="204" cy="88" r="6" fill="var(--b)"/><circle cx="256" cy="52" r="6" fill="var(--b)"/>`;
    case 'reg-multiple':
      return `<polygon points="48,142 152,60 274,80 170,164" fill="var(--a)" fill-opacity=".16" stroke="var(--a)" stroke-width="2.2" />
        <line x1="100" y1="101" x2="222" y2="122" stroke="var(--a)" stroke-opacity=".45" stroke-dasharray="4 3" />
        <line x1="109" y1="153" x2="213" y2="70" stroke="var(--a)" stroke-opacity=".45" stroke-dasharray="4 3" />
        <circle cx="110" cy="116" r="5.5" fill="var(--b)"/><circle cx="156" cy="88" r="5.5" fill="var(--ok)"/>
        <circle cx="192" cy="132" r="5.5" fill="var(--b)"/><circle cx="228" cy="84" r="5.5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.3"/>
        <text x="58" y="164" class="svg-lbl a">x₁</text><text x="272" y="96" class="svg-lbl a">x₂</text>`;
    case 'reg-polynomial':
      return `<path d="M32 162 Q128 18 288 124" fill="none" stroke="var(--ok)" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="54" cy="138" r="5.5" fill="var(--a)"/><circle cx="110" cy="82" r="5.5" fill="var(--a)"/><circle cx="164" cy="78" r="5.5" fill="var(--a)"/><circle cx="222" cy="96" r="5.5" fill="var(--a)"/><circle cx="272" cy="118" r="5.5" fill="var(--a)"/>`;
    case 'reg-svr':
      return `<path d="M32 152 Q160 88 288 54" fill="none" stroke="var(--ink)" stroke-width="2.6"/>
        <path d="M32 128 Q160 64 288 30 M32 176 Q160 112 288 78" fill="none" stroke="var(--a)" stroke-width="1.8" stroke-dasharray="5 3"/>
        <circle cx="110" cy="108" r="5" fill="var(--ok)"/><circle cx="172" cy="48" r="6.5" fill="none" stroke="var(--hl)" stroke-width="2.4" class="anim-pulse"/>`;
    case 'reg-tree':
      return `<path d="M28 164 H96 V126 H168 V86 H232 V48 H292" fill="none" stroke="var(--ok)" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="62" cy="156" r="5" fill="var(--a)"/><circle cx="132" cy="118" r="5" fill="var(--a)"/><circle cx="200" cy="78" r="5" fill="var(--b)"/><circle cx="264" cy="42" r="5" fill="var(--b)"/>`;
    case 'cls-tree':
      return `<rect x="34" y="28" width="122" height="84" rx="6" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="1.8" />
        <rect x="156" y="28" width="130" height="154" rx="6" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="1.8" />
        <rect x="34" y="112" width="122" height="70" rx="6" fill="var(--ok)" fill-opacity=".2" stroke="var(--ok)" stroke-width="1.8" />
        <line x1="156" y1="22" x2="156" y2="188" stroke="var(--ink)" stroke-width="2.2" stroke-dasharray="5 3" />
        <line x1="28" y1="112" x2="156" y2="112" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 3" />
        <circle cx="78" cy="64" r="5" fill="var(--a)"/><circle cx="118" cy="82" r="5" fill="var(--a)"/>
        <circle cx="84" cy="148" r="5" fill="var(--ok)"/><circle cx="216" cy="94" r="5" fill="var(--b)"/><circle cx="242" cy="136" r="5" fill="var(--b)"/>`;
    case 'reg-forest':
      return `<rect x="46" y="106" width="52" height="72" rx="7" fill="var(--a)" fill-opacity=".35" stroke="var(--a)" stroke-width="2" class="anim-cell-1"/>
        <rect x="134" y="72" width="52" height="106" rx="7" fill="var(--b)" fill-opacity=".35" stroke="var(--b)" stroke-width="2" class="anim-cell-2"/>
        <rect x="222" y="42" width="52" height="136" rx="7" fill="var(--ok)" fill-opacity=".4" stroke="var(--ok)" stroke-width="2" class="anim-cell-3"/>
        <text x="160" y="28" text-anchor="middle" class="svg-lbl ok">Many trees vote together</text>`;
    case 'cls-forest':
      return `<rect x="40" y="38" width="58" height="44" rx="4" fill="var(--a)" fill-opacity=".36" class="anim-cell-1"/>
        <rect x="102" y="38" width="58" height="44" rx="4" fill="var(--a)" fill-opacity=".24" class="anim-cell-2"/>
        <rect x="164" y="38" width="58" height="44" rx="4" fill="var(--b)" fill-opacity=".24" class="anim-cell-3"/>
        <rect x="226" y="38" width="54" height="44" rx="4" fill="var(--b)" fill-opacity=".4" class="anim-cell-1"/>
        <rect x="40" y="86" width="58" height="44" rx="4" fill="var(--a)" fill-opacity=".28" class="anim-cell-2"/>
        <rect x="102" y="86" width="58" height="44" rx="4" fill="var(--hl)" fill-opacity=".36" stroke="var(--ink)" stroke-dasharray="3 2"/>
        <rect x="164" y="86" width="58" height="44" rx="4" fill="var(--b)" fill-opacity=".34" class="anim-cell-3"/>
        <rect x="226" y="86" width="54" height="44" rx="4" fill="var(--b)" fill-opacity=".42" class="anim-cell-2"/>
        <rect x="40" y="134" width="58" height="42" rx="4" fill="var(--a)" fill-opacity=".42" class="anim-cell-3"/>
        <rect x="102" y="134" width="58" height="42" rx="4" fill="var(--a)" fill-opacity=".26" class="anim-cell-1"/>
        <rect x="164" y="134" width="58" height="42" rx="4" fill="var(--b)" fill-opacity=".28" class="anim-cell-2"/>
        <rect x="226" y="134" width="54" height="42" rx="4" fill="var(--b)" fill-opacity=".38" class="anim-cell-3"/>
        <text x="160" y="25" text-anchor="middle" class="svg-lbl ok">Smoothed ensemble vote map</text>`;
    case 'reg-gd':
      return `<path d="M40 40 Q160 198 280 40" fill="none" stroke="var(--a)" stroke-width="3"/>
        <circle cx="88" cy="108" r="8" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" class="anim-glide-c"/>
        <text x="160" y="34" text-anchor="middle" class="svg-lbl">Stepping downhill to min loss</text>`;
    case 'reg-reg':
      return `<path d="M32 152 Q72 28 118 134 T206 118 T288 62" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 3"/>
        <path d="M32 146 Q160 94 288 62" fill="none" stroke="var(--ok)" stroke-width="3.2"/>
        <text x="160" y="34" text-anchor="middle" class="svg-lbl ok">Penalty tames wild wiggles</text>`;
    case 'cls-logistic':
      return `<path d="M32 162 C136 162 178 44 288 44" fill="none" stroke="var(--a)" stroke-width="3.4"/>
        <line x1="28" y1="104" x2="292" y2="104" stroke="var(--hl)" stroke-dasharray="5 3" stroke-width="2"/>
        <text x="160" y="96" text-anchor="middle" class="svg-lbl">50% threshold</text>`;
    case 'cls-knn':
      return `<circle cx="160" cy="105" r="56" fill="var(--hl)" fill-opacity=".14" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 3" class="anim-eps"/>
        <circle cx="160" cy="105" r="7" fill="var(--hl)" stroke="var(--ink)" stroke-width="2"/>
        <circle cx="136" cy="88" r="6" fill="var(--a)"/><circle cx="148" cy="126" r="6" fill="var(--a)"/><circle cx="188" cy="96" r="6" fill="var(--b)"/>`;
    case 'cls-svm':
      return `<line x1="160" y1="18" x2="160" y2="192" stroke="var(--ink)" stroke-width="2.8"/>
        <line x1="120" y1="18" x2="120" y2="192" stroke="var(--a)" stroke-dasharray="5 3" stroke-width="1.8"/>
        <line x1="200" y1="18" x2="200" y2="192" stroke="var(--b)" stroke-dasharray="5 3" stroke-width="1.8"/>
        <circle cx="120" cy="84" r="7" fill="var(--a)" stroke="var(--hl)" stroke-width="3"/>
        <circle cx="200" cy="124" r="7" fill="var(--b)" stroke="var(--hl)" stroke-width="3"/>`;
    case 'cls-ksvm':
      return `<circle cx="160" cy="105" r="62" fill="var(--b)" fill-opacity=".12" stroke="var(--b)" stroke-width="2.4" stroke-dasharray="6 3"/>
        <circle cx="160" cy="105" r="28" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="2.4"/>
        <circle cx="160" cy="105" r="6" fill="var(--a)"/>`;
    case 'dim-kernel-pca':
      return `<circle cx="76" cy="105" r="44" fill="var(--b)" fill-opacity=".12" stroke="var(--b)" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="76" cy="105" r="19" fill="var(--a)" fill-opacity=".25" stroke="var(--a)" stroke-width="2"/>
        <path d="M132 105h42m-7-7 7 7-7 7" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="186" y1="105" x2="296" y2="105" stroke="var(--rule)" stroke-width="2"/>
        <circle cx="204" cy="105" r="6" fill="var(--a)"/><circle cx="222" cy="105" r="6" fill="var(--a)"/>
        <circle cx="262" cy="105" r="6" fill="var(--b)"/><circle cx="282" cy="105" r="6" fill="var(--b)"/>
        <line x1="242" y1="78" x2="242" y2="132" stroke="var(--ok)" stroke-width="2.4" stroke-dasharray="4 3"/>`;
    case 'cls-nb':
      return `<ellipse cx="116" cy="108" rx="64" ry="42" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-width="2"/>
        <ellipse cx="204" cy="108" rx="64" ry="42" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="2"/>
        <text x="160" y="34" text-anchor="middle" class="svg-lbl">Independent probability clues</text>`;
    case 'rules-apriori':
      return `<rect x="44" y="42" width="232" height="28" rx="6" fill="var(--a)" fill-opacity=".3" stroke="var(--a)"/>
        <rect x="74" y="88" width="172" height="28" rx="6" fill="var(--hl)" fill-opacity=".45" stroke="var(--ink)"/>
        <rect x="104" y="134" width="112" height="28" rx="6" fill="var(--ok)" fill-opacity=".35" stroke="var(--ok)"/>`;
    case 'rules-eclat':
      return `<rect x="64" y="36" width="52" height="138" rx="8" fill="var(--a)" fill-opacity=".25" stroke="var(--a)" stroke-width="2"/>
        <rect x="204" y="36" width="52" height="138" rx="8" fill="var(--b)" fill-opacity=".25" stroke="var(--b)" stroke-width="2"/>
        <line x1="122" y1="105" x2="198" y2="105" stroke="var(--ok)" stroke-width="3" stroke-dasharray="5 3"/>
        <text x="160" y="96" text-anchor="middle" class="svg-lbl ok">TID ∩ TID</text>`;
    case 'rl-ucb':
      return `<line x1="36" y1="176" x2="284" y2="176" stroke="var(--rule)" stroke-width="2"/>
        <rect x="54" y="122" width="46" height="54" rx="6" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/>
        <line x1="77" y1="122" x2="77" y2="78" stroke="var(--a)" stroke-width="2.4"/><line x1="65" y1="78" x2="89" y2="78" stroke="var(--a)" stroke-width="2.4"/>
        <rect x="137" y="106" width="46" height="70" rx="6" fill="var(--hl)" fill-opacity=".6" stroke="var(--ink)" stroke-width="1.8"/>
        <line x1="160" y1="106" x2="160" y2="38" stroke="var(--ink)" stroke-width="2.6"/><line x1="146" y1="38" x2="174" y2="38" stroke="var(--ink)" stroke-width="2.6"/>
        <circle cx="160" cy="38" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.5" class="anim-pulse"/>
        <rect x="220" y="96" width="46" height="80" rx="6" fill="var(--b)" fill-opacity=".35" stroke="var(--b)"/>
        <line x1="243" y1="96" x2="243" y2="76" stroke="var(--b)" stroke-width="2.4"/><line x1="231" y1="76" x2="255" y2="76" stroke="var(--b)" stroke-width="2.4"/>`;
    case 'rl-thompson':
      return `<line x1="24" y1="172" x2="296" y2="172" stroke="var(--rule)" stroke-width="2"/>
        <path d="M36 172 Q96 100 156 172" fill="var(--a)" fill-opacity=".22" stroke="var(--a)" stroke-width="2.2"/>
        <path d="M84 172 Q160 66 236 172" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-width="2.2"/>
        <path d="M168 172 Q220 26 272 172" fill="var(--ok)" fill-opacity=".28" stroke="var(--ok)" stroke-width="2.6"/>
        <circle cx="106" cy="134" r="5" fill="var(--a)" stroke="var(--sheet)" stroke-width="1.5"/>
        <circle cx="176" cy="112" r="5" fill="var(--b)" stroke="var(--sheet)" stroke-width="1.5"/>
        <circle cx="222" cy="54" r="6" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.8" class="anim-pulse"/>`;
    case 'rl-q':
      return `<rect x="64" y="28" width="192" height="154" rx="10" fill="var(--sheet)" stroke="var(--rule)" stroke-width="2"/>
        <path d="M128 28V182M192 28V182M64 80H256M64 132H256" stroke="var(--rule)"/>
        <path d="M96 156 H160 V54 H224" fill="none" stroke="var(--a)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="224" cy="54" r="11" fill="var(--ok)"/>`;
    case 'nlp-bow':
      return `<rect x="52" y="42" width="216" height="126" rx="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/>
        <text x="160" y="86" text-anchor="middle" class="svg-lbl">"great": 2 · "slow": 1</text>
        <text x="160" y="122" text-anchor="middle" class="svg-lbl ok">→ [2, 0, 1, 0, 1]</text>`;
    case 'nlp-sentiment':
      return `<line x1="160" y1="30" x2="160" y2="178" stroke="var(--rule)" stroke-width="2"/>
        <rect x="52" y="64" width="102" height="24" rx="6" fill="var(--bad)" fill-opacity=".5"/>
        <rect x="166" y="112" width="118" height="24" rx="6" fill="var(--ok)" fill-opacity=".55"/>`;
    case 'dl-ann':
      return `<line x1="72" y1="68" x2="160" y2="52" stroke="var(--a)" stroke-width="1.8"/><line x1="72" y1="68" x2="160" y2="105" stroke="var(--a)" stroke-width="1.8"/><line x1="72" y1="68" x2="160" y2="158" stroke="var(--a)" stroke-width="1.8"/>
        <line x1="72" y1="142" x2="160" y2="52" stroke="var(--a)" stroke-width="1.8"/><line x1="72" y1="142" x2="160" y2="105" stroke="var(--a)" stroke-width="1.8"/><line x1="72" y1="142" x2="160" y2="158" stroke="var(--a)" stroke-width="1.8"/>
        <line x1="160" y1="52" x2="248" y2="105" stroke="var(--b)" stroke-width="2.4"/><line x1="160" y1="105" x2="248" y2="105" stroke="var(--b)" stroke-width="2.4"/><line x1="160" y1="158" x2="248" y2="105" stroke="var(--b)" stroke-width="2.4"/>
        <circle cx="72" cy="68" r="10" fill="var(--sheet)" stroke="var(--ink)" stroke-width="2"/><circle cx="72" cy="142" r="10" fill="var(--sheet)" stroke="var(--ink)" stroke-width="2"/>
        <circle cx="160" cy="52" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/><circle cx="160" cy="105" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/><circle cx="160" cy="158" r="10" fill="var(--sheet)" stroke="var(--a)" stroke-width="2"/>
        <circle cx="248" cy="105" r="12" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" class="anim-pulse"/>`;
    case 'dl-cnn':
      return `<rect x="44" y="42" width="120" height="120" rx="8" fill="var(--sheet)" stroke="var(--rule)" stroke-width="2"/>
        <rect x="64" y="62" width="44" height="44" rx="5" fill="var(--a)" fill-opacity=".28" stroke="var(--a)" stroke-width="2.4" class="anim-glide-a"/>
        <path d="M178 102h34m-6-6 6 6-6 6" fill="none" stroke="var(--ink)" stroke-width="2.4"/>
        <rect x="226" y="72" width="54" height="60" rx="6" fill="var(--ok)" fill-opacity=".26" stroke="var(--ok)" stroke-width="2"/>`;
    case 'dim-pca':
      return `<line x1="36" y1="172" x2="284" y2="38" stroke="var(--ink)" stroke-width="3"/>
        <circle cx="80" cy="148" r="6" fill="var(--a)"/><circle cx="122" cy="126" r="6" fill="var(--a)"/><circle cx="204" cy="82" r="6" fill="var(--b)"/><circle cx="244" cy="60" r="6" fill="var(--b)"/>`;
    case 'dim-lda':
      return `<line x1="28" y1="138" x2="292" y2="138" stroke="var(--ink)" stroke-width="2.6"/>
        <ellipse cx="82" cy="78" rx="36" ry="24" fill="var(--a)" fill-opacity=".16" stroke="var(--a)" stroke-width="1.8"/>
        <ellipse cx="238" cy="78" rx="36" ry="24" fill="var(--b)" fill-opacity=".16" stroke="var(--b)" stroke-width="1.8"/>
        <circle cx="72" cy="138" r="5.5" fill="var(--a)"/><circle cx="92" cy="138" r="5.5" fill="var(--a)"/>
        <circle cx="228" cy="138" r="5.5" fill="var(--b)"/><circle cx="248" cy="138" r="5.5" fill="var(--b)"/>
        <path d="M122 158h76m-8-6 8 6-8 6m-60-12-8 6 8 6" fill="none" stroke="var(--ok)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="160" y="182" text-anchor="middle" class="svg-lbl ok">Class gap</text>`;
    case 'sel-metrics':
      return `<path d="M52 168V32M52 168H268" stroke="var(--rule)" stroke-width="2" fill="none"/>
        <path d="M52 168 Q68 38 268 32" stroke="var(--a)" stroke-width="3.4" fill="none"/>
        <circle cx="104" cy="66" r="8" fill="var(--hl)" stroke="var(--ink)" stroke-width="2" class="anim-pulse"/>`;
    case 'sel-cv':
      return `<rect x="40" y="54" width="44" height="22" rx="4" fill="var(--hl)" stroke="var(--ink)"/><rect x="90" y="54" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="140" y="54" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="190" y="54" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="240" y="54" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/>
        <rect x="40" y="92" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="90" y="92" width="44" height="22" rx="4" fill="var(--hl)" stroke="var(--ink)"/><rect x="140" y="92" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="190" y="92" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="240" y="92" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/>
        <rect x="40" y="130" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="90" y="130" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="140" y="130" width="44" height="22" rx="4" fill="var(--hl)" stroke="var(--ink)"/><rect x="190" y="130" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/><rect x="240" y="130" width="44" height="22" rx="4" fill="var(--a)" fill-opacity=".4"/>`;
    case 'sel-boost':
      return `<rect x="44" y="122" width="52" height="58" rx="7" fill="var(--a)" fill-opacity=".35" stroke="var(--a)"/>
        <path d="M104 151h26" stroke="var(--ink)" stroke-width="2.4"/>
        <rect x="136" y="86" width="52" height="94" rx="7" fill="var(--b)" fill-opacity=".38" stroke="var(--b)"/>
        <path d="M196 133h26" stroke="var(--ink)" stroke-width="2.4"/>
        <rect x="228" y="42" width="52" height="138" rx="7" fill="var(--ok)" fill-opacity=".5" stroke="var(--ok)" stroke-width="2"/>`;
    case 'sel-grid':
    default:
      return `<rect x="74" y="34" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".22"/><rect x="134" y="34" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".42"/><rect x="194" y="34" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".28"/>
        <rect x="74" y="82" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".38"/><rect x="134" y="82" width="52" height="40" rx="6" fill="var(--hl)" stroke="var(--ink)" stroke-width="2.4" class="anim-pulse"/><rect x="194" y="82" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".5"/>
        <rect x="74" y="130" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".18"/><rect x="134" y="130" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".34"/><rect x="194" y="130" width="52" height="40" rx="6" fill="var(--a)" fill-opacity=".25"/>`;
  }
}

export function matchCardSvg(visual: string): string {
  switch (visual) {
    case 'ovals':
      return `<ellipse cx="64" cy="40" rx="40" ry="16" transform="rotate(-24 64 40)" fill="var(--a)" fill-opacity=".18" stroke="var(--a)" stroke-dasharray="3 2" />
        <ellipse cx="118" cy="40" rx="40" ry="16" transform="rotate(-24 118 40)" fill="var(--b)" fill-opacity=".18" stroke="var(--b)" stroke-dasharray="3 2" />
        <circle cx="91" cy="40" r="5" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.3" />`;
    case 'moons':
      return `<path d="M28 48 Q58 10 90 42" stroke="var(--a)" stroke-width="6" fill="none" stroke-linecap="round" />
        <path d="M90 38 Q122 72 152 34" stroke="var(--b)" stroke-width="6" fill="none" stroke-linecap="round" />
        <path d="M32 16l6 6m0-6-6 6M146 60l6 6m0-6-6 6" stroke="var(--muted)" stroke-width="1.8" />`;
    case 'map':
      return `<line x1="36" y1="6" x2="36" y2="72" stroke="var(--rule)"/><line x1="72" y1="6" x2="72" y2="72" stroke="var(--rule)"/><line x1="108" y1="6" x2="108" y2="72" stroke="var(--rule)"/><line x1="144" y1="6" x2="144" y2="72" stroke="var(--rule)"/>
        <line x1="6" y1="28" x2="174" y2="28" stroke="var(--rule)"/><line x1="6" y1="50" x2="174" y2="50" stroke="var(--rule)"/>
        <rect x="38" y="30" width="32" height="18" rx="3" fill="var(--a)" fill-opacity=".3" stroke="var(--a)" />
        <rect x="74" y="30" width="32" height="18" rx="3" fill="var(--a)" fill-opacity=".3" stroke="var(--a)" />
        <rect x="110" y="52" width="32" height="18" rx="3" fill="var(--b)" fill-opacity=".3" stroke="var(--b)" />`;
    case 'line':
      return `<line x1="22" y1="64" x2="158" y2="14" stroke="var(--a)" stroke-width="2.6" /><circle cx="42" cy="54" r="4" fill="var(--b)"/><circle cx="92" cy="38" r="4" fill="var(--b)"/><circle cx="138" cy="22" r="4" fill="var(--b)"/>`;
    case 'curve':
      return `<path d="M20 62 Q90 6 160 58" fill="none" stroke="var(--ok)" stroke-width="2.8" /><circle cx="44" cy="48" r="4" fill="var(--a)"/><circle cx="90" cy="28" r="4" fill="var(--a)"/><circle cx="136" cy="48" r="4" fill="var(--a)"/>`;
    case 'steps':
      return `<path d="M18 62 H56 V44 H100 V28 H140 V14 H164" fill="none" stroke="var(--b)" stroke-width="2.8" />`;
    case 'bars':
      return `<rect x="30" y="42" width="24" height="26" rx="3" fill="var(--a)" fill-opacity=".5"/><rect x="78" y="20" width="24" height="48" rx="3" fill="var(--hl)" stroke="var(--ink)"/><rect x="126" y="34" width="24" height="34" rx="3" fill="var(--ok)" fill-opacity=".5"/>`;
    case 'grid':
      return `<rect x="38" y="14" width="30" height="22" rx="3" fill="var(--a)" fill-opacity=".28"/><rect x="75" y="14" width="30" height="22" rx="3" fill="var(--hl)" stroke="var(--ink)" stroke-width="1.6"/><rect x="112" y="14" width="30" height="22" rx="3" fill="var(--a)" fill-opacity=".4"/><rect x="38" y="42" width="30" height="22" rx="3" fill="var(--a)" fill-opacity=".35"/><rect x="75" y="42" width="30" height="22" rx="3" fill="var(--a)" fill-opacity=".5"/><rect x="112" y="42" width="30" height="22" rx="3" fill="var(--a)" fill-opacity=".2"/>`;
    case 'split':
      return `<rect x="20" y="18" width="96" height="42" rx="6" fill="var(--a)" fill-opacity=".24" stroke="var(--a)"/><rect x="124" y="18" width="36" height="42" rx="6" fill="var(--hl)" fill-opacity=".45" stroke="var(--ink)"/>`;
    case 'ring':
    default:
      return `<circle cx="90" cy="39" r="24" fill="var(--b)" fill-opacity=".14" stroke="var(--b)" stroke-width="2" stroke-dasharray="4 2"/><circle cx="90" cy="39" r="10" fill="var(--a)" fill-opacity=".35" stroke="var(--a)" stroke-width="2"/>`;
  }
}
