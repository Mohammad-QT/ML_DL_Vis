// Classic Web Worker running Pyodide (v0.27.5) with a persistent notebook session across cells.
/* global importScripts, loadPyodide */
const PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const RAW_DATASET_PREFIX = 'https://raw.githubusercontent.com/Mohammad-QT/ML_DL_Vis/main/datasets/';

let pyodide = null;
let warmupPromise = null;
const loadedPkgs = new Set();
const loadedFiles = new Set();

const FALLBACK_XGB = `
import sys, types
from sklearn.ensemble import HistGradientBoostingClassifier as _HGBC
_mod = types.ModuleType("xgboost")
class XGBClassifier:
    def __init__(self, n_estimators=200, learning_rate=0.1, max_depth=3, early_stopping_rounds=None, eval_metric=None, random_state=0, **_kw):
        self._m = _HGBC(max_iter=n_estimators, learning_rate=learning_rate, max_depth=max_depth,
                        early_stopping=bool(early_stopping_rounds), n_iter_no_change=early_stopping_rounds or 10,
                        random_state=random_state)
        self.best_iteration = 0
    def fit(self, X, y, eval_set=None, verbose=False, **_kw):
        self._m.fit(X, y)
        self.best_iteration = int(getattr(self._m, "n_iter_", 0))
        return self
    def predict(self, X):
        return self._m.predict(X)
    def predict_proba(self, X):
        return self._m.predict_proba(X)
    def score(self, X, y):
        return float(self._m.score(X, y))
_mod.XGBClassifier = XGBClassifier
sys.modules["xgboost"] = _mod
print("(Note: xgboost unavailable offline; using sklearn HistGradientBoostingClassifier.)")
`;

const FALLBACK_MLXTEND = `
import sys, types, itertools
import pandas as _pd
import numpy as _np

_root = types.ModuleType("mlxtend")
_prep = types.ModuleType("mlxtend.preprocessing")
_fp = types.ModuleType("mlxtend.frequent_patterns")

class TransactionEncoder:
    def fit(self, X):
        self.columns_ = sorted({item for row in X for item in row})
        return self
    def transform(self, X):
        idx = {c: i for i, c in enumerate(self.columns_)}
        out = _np.zeros((len(X), len(self.columns_)), dtype=bool)
        for r, row in enumerate(X):
            for item in row:
                if item in idx:
                    out[r, idx[item]] = True
        return out

def apriori(df, min_support=0.5, use_colnames=False):
    arr = df.to_numpy(dtype=bool)
    n, m = arr.shape
    cols = list(df.columns) if use_colnames else list(range(m))
    rows = []
    for k in range(1, m + 1):
        found = False
        for comb in itertools.combinations(range(m), k):
            sup = float(arr[:, comb].all(axis=1).mean())
            if sup >= min_support:
                rows.append({"support": sup, "itemsets": frozenset(cols[i] for i in comb)})
                found = True
        if not found:
            break
    return _pd.DataFrame(rows, columns=["support", "itemsets"])

def association_rules(df, metric="confidence", min_threshold=0.6):
    sup_map = {frozenset(r["itemsets"]): float(r["support"]) for _, r in df.iterrows()}
    rows = []
    for iset, sup in sup_map.items():
        if len(iset) < 2:
            continue
        items = list(iset)
        for k in range(1, len(items)):
            for ant in itertools.combinations(items, k):
                ant_s = frozenset(ant)
                con_s = iset - ant_s
                ant_sup = sup_map.get(ant_s, 0.0)
                con_sup = sup_map.get(con_s, 0.0)
                if ant_sup <= 0 or con_sup <= 0:
                    continue
                conf = sup / ant_sup
                lift = conf / con_sup
                score = conf if metric == "confidence" else (sup if metric == "support" else lift)
                if score >= min_threshold:
                    rows.append({
                        "antecedents": ant_s,
                        "consequents": con_s,
                        "support": sup,
                        "confidence": conf,
                        "lift": lift,
                    })
    return _pd.DataFrame(rows, columns=["antecedents", "consequents", "support", "confidence", "lift"])

_prep.TransactionEncoder = TransactionEncoder
_fp.apriori = apriori
_fp.association_rules = association_rules
sys.modules["mlxtend"] = _root
sys.modules["mlxtend.preprocessing"] = _prep
sys.modules["mlxtend.frequent_patterns"] = _fp
print("(Note: mlxtend loaded via built-in pure-Python fallback.)")
`;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  self.postMessage({ type: 'status', phase: 'boot' });
  importScripts(PYODIDE_BASE + 'pyodide.js');
  pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
  try { pyodide.FS.mkdir('/data'); } catch { /* exists */ }
  await pyodide.runPythonAsync('_mlv_ns = {"__name__": "__main__"}');
  return pyodide;
}

async function ensureDatasets(names, code, baseUrl) {
  const all = new Set(names || []);
  const re = /datasets\/([a-zA-Z0-9_.-]+\.csv)/g;
  let m;
  while ((m = re.exec(code)) !== null) all.add(m[1]);
  for (const name of all) {
    if (loadedFiles.has(name)) continue;
    const res = await fetch(`${baseUrl}datasets/${name}`);
    if (!res.ok) throw new Error(`Could not load dataset ${name} (HTTP ${res.status})`);
    const buf = new Uint8Array(await res.arrayBuffer());
    pyodide.FS.writeFile(`/data/${name}`, buf);
    loadedFiles.add(name);
  }
}

async function ensurePackages(pkgs) {
  const missing = (pkgs || []).filter(p => !loadedPkgs.has(p));
  if (!missing.length) return '';
  let note = '';
  const std = missing.filter(p => p !== 'mlxtend');
  if (std.length) {
    self.postMessage({ type: 'status', phase: 'packages', detail: std.join(', ') });
    const hasXgb = std.includes('xgboost');
    const core = std.filter(p => p !== 'xgboost');
    if (core.length) {
      await pyodide.loadPackage(core);
      for (const p of core) loadedPkgs.add(p);
    }
    if (hasXgb) {
      try {
        await pyodide.loadPackage(['xgboost']);
      } catch {
        note += await pyodide.runPythonAsync(`import io, contextlib\n_b = io.StringIO()\nwith contextlib.redirect_stdout(_b):\n${FALLBACK_XGB.split('\n').map(l => '    ' + l).join('\n')}\n_b.getvalue()`);
      }
      loadedPkgs.add('xgboost');
    }
  }
  if (missing.includes('mlxtend')) {
    self.postMessage({ type: 'status', phase: 'packages', detail: 'mlxtend' });
    try {
      await pyodide.loadPackage(['micropip']);
      await pyodide.runPythonAsync(`import micropip\nawait micropip.install("mlxtend", deps=False)`);
    } catch {
      note += await pyodide.runPythonAsync(`import io, contextlib\n_b = io.StringIO()\nwith contextlib.redirect_stdout(_b):\n${FALLBACK_MLXTEND.split('\n').map(l => '    ' + l).join('\n')}\n_b.getvalue()`);
    }
    loadedPkgs.add('mlxtend');
  }
  return note;
}

async function preimportLoaded() {
  const mods = [];
  if (loadedPkgs.has('numpy')) mods.push('numpy');
  if (loadedPkgs.has('pandas')) mods.push('pandas');
  if (loadedPkgs.has('matplotlib')) mods.push('matplotlib', 'matplotlib.pyplot');
  if (loadedPkgs.has('scikit-learn')) mods.push('sklearn');
  if (!mods.length) return;
  try {
    await pyodide.runPythonAsync(mods.map(m => `try:\n    import ${m}\nexcept Exception:\n    pass`).join('\n'));
  } catch { /* ignore warmup import errors */ }
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'warmup') {
    if (!warmupPromise) {
      warmupPromise = (async () => {
        try {
          await ensurePyodide();
          await ensureDatasets(msg.datasets, '', msg.baseUrl);
          await ensurePackages(msg.packages);
          await preimportLoaded();
        } catch {
          /* silent background warmup failure; real run surfaces errors */
        } finally {
          warmupPromise = null;
        }
        self.postMessage({ type: 'warmed' });
      })();
    }
    return;
  }

  if (msg.type === 'reset') {
    if (pyodide) {
      try {
        await pyodide.runPythonAsync('_mlv_ns = {"__name__": "__main__"}');
      } catch { /* ignore */ }
    }
    return;
  }

  if (msg.type !== 'run') return;
  const started = Date.now();
  try {
    if (warmupPromise) await warmupPromise;
    await ensurePyodide();
    const rawCode = String(msg.code || '');
    const magicNotes = [];
    const needMlxtend = /^%pip\s+install.*\bmlxtend\b/m.test(rawCode);
    const cleanedCode = rawCode
      .split(/\r?\n/)
      .map(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('%') || trimmed.startsWith('!')) {
          if (/^%pip\s+install.*\bmlxtend\b/.test(trimmed)) magicNotes.push('✓ mlxtend ready in browser\n');
          return '';
        }
        return line;
      })
      .join('\n');

    await ensureDatasets(msg.datasets, cleanedCode, msg.baseUrl);
    const reqPkgs = new Set(msg.packages || []);
    if (needMlxtend) reqPkgs.add('mlxtend');
    const pkgNote = await ensurePackages([...reqPkgs]);

    self.postMessage({ type: 'status', phase: 'running' });

    pyodide.globals.set('_mlv_prelude', msg.prelude || '');
    pyodide.globals.set('_mlv_code', cleanedCode);
    pyodide.globals.set('_mlv_epilogue', msg.epilogue || '');
    pyodide.globals.set('_mlv_theme', msg.theme === 'dark' ? 'dark' : 'light');
    pyodide.globals.set('_mlv_prefix', RAW_DATASET_PREFIX);
    pyodide.globals.set('_mlv_pkgs', [...reqPkgs]);
    pyodide.globals.set('_mlv_reset', Boolean(msg.resetSession));

    const raw = await pyodide.runPythonAsync(`
import ast, base64, contextlib, io, json, sys, traceback

_mlv_pkg_set = set(_mlv_pkgs.to_py()) if hasattr(_mlv_pkgs, "to_py") else set(_mlv_pkgs)
if _mlv_reset or "_mlv_ns" not in globals():
    _mlv_ns = {"__name__": "__main__"}

_stdout = io.StringIO()
_stderr = io.StringIO()
_html = ""
_plots = []
_error = None

def _patch_io():
    if "pandas" in _mlv_pkg_set or "pandas" in sys.modules:
        import pandas as _pd
        if not getattr(_pd.read_csv, "_mlv_patched", False):
            _orig_csv = _pd.read_csv
            def _wrapped_csv(fp, *a, **kw):
                if isinstance(fp, str) and fp.startswith(_mlv_prefix):
                    fp = "/data/" + fp[len(_mlv_prefix):]
                return _orig_csv(fp, *a, **kw)
            _wrapped_csv._mlv_patched = True
            _pd.read_csv = _wrapped_csv
    if "numpy" in _mlv_pkg_set or "numpy" in sys.modules:
        import numpy as _np
        if not getattr(_np.loadtxt, "_mlv_patched", False):
            _orig_lt = _np.loadtxt
            def _wrapped_lt(fp, *a, **kw):
                if isinstance(fp, str) and fp.startswith(_mlv_prefix):
                    fp = "/data/" + fp[len(_mlv_prefix):]
                return _orig_lt(fp, *a, **kw)
            _wrapped_lt._mlv_patched = True
            _np.loadtxt = _wrapped_lt
    import urllib.request as _ureq
    if not getattr(_ureq.urlopen, "_mlv_patched", False):
        _orig_open = _ureq.urlopen
        def _wrapped_open(url, *a, **kw):
            u = getattr(url, "full_url", url)
            if isinstance(u, str) and u.startswith(_mlv_prefix):
                return open("/data/" + u[len(_mlv_prefix):], "rb")
            return _orig_open(url, *a, **kw)
        _wrapped_open._mlv_patched = True
        _ureq.urlopen = _wrapped_open

def _style_mpl():
    if "matplotlib" not in _mlv_pkg_set and "matplotlib" not in sys.modules:
        return
    import warnings as _warnings
    _warnings.filterwarnings("ignore", message=".*FigureCanvasAgg.*")
    import matplotlib as _mpl
    _mpl.use("Agg", force=True)
    import matplotlib.pyplot as _plt
    _plt.show = lambda *a, **kw: None
    _plt.rcParams.update({
        "figure.facecolor": "#f6faf8",
        "axes.facecolor": "#ffffff",
        "axes.edgecolor": "#c2d0ca",
        "axes.labelcolor": "#15202b",
        "text.color": "#15202b",
        "xtick.color": "#566773",
        "ytick.color": "#566773",
        "grid.color": "#d3ded9",
        "legend.facecolor": "#ffffff",
        "legend.edgecolor": "#d3ded9",
        "axes.grid": True,
        "grid.alpha": 0.45,
        "figure.dpi": 110,
    })

_patch_io()
_style_mpl()

with contextlib.redirect_stdout(_stdout), contextlib.redirect_stderr(_stderr):
    try:
        if _mlv_prelude.strip():
            exec(compile(_mlv_prelude, "<setup>", "exec"), _mlv_ns)
            _patch_io()
            _style_mpl()
        if _mlv_code.strip():
            _tree = ast.parse(_mlv_code, "<cell>")
            if _tree.body and isinstance(_tree.body[-1], ast.Expr):
                _expr = ast.Expression(_tree.body.pop().value)
                exec(compile(_tree, "<cell>", "exec"), _mlv_ns)
                _patch_io()
                _style_mpl()
                _val = eval(compile(_expr, "<cell>", "eval"), _mlv_ns)
                if _val is not None:
                    if hasattr(_val, "_repr_html_"):
                        try:
                            _html = _val._repr_html_() or ""
                        except Exception:
                            print(repr(_val))
                    elif hasattr(_val, "to_string") and "pandas" in sys.modules:
                        print(_val.to_string())
                    else:
                        print(repr(_val))
            else:
                exec(compile(_tree, "<cell>", "exec"), _mlv_ns)
        _patch_io()
        _style_mpl()
        if _mlv_epilogue.strip():
            try:
                exec(compile(_mlv_epilogue, "<plot>", "exec"), _mlv_ns)
            except Exception:
                pass
        if "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as _plt
            for _num in _plt.get_fignums():
                _fig = _plt.figure(_num)
                _buf = io.BytesIO()
                _fig.savefig(_buf, format="png", dpi=130, bbox_inches="tight")
                _plots.append(base64.b64encode(_buf.getvalue()).decode("ascii"))
            _plt.close("all")
    except Exception:
        _error = traceback.format_exc()

json.dumps({
    "stdout": _stdout.getvalue(),
    "html": _html,
    "stderr": _stderr.getvalue(),
    "plots": _plots,
    "error": _error,
})
`);
    const parsed = JSON.parse(raw);
    self.postMessage({
      type: 'result',
      id: msg.id,
      stdout: (pkgNote || '') + magicNotes.join('') + (parsed.stdout || ''),
      html: parsed.html || '',
      stderr: parsed.stderr || '',
      plots: parsed.plots || [],
      error: parsed.error || null,
      durationMs: Date.now() - started,
    });
  } catch (err) {
    self.postMessage({
      type: 'result',
      id: msg.id,
      stdout: '',
      html: '',
      stderr: '',
      plots: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - started,
    });
  }
};
