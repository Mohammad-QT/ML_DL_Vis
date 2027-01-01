// Per-lesson runtime configuration for the in-browser Pyodide runner.
// Provides required packages, same-origin CSV files, hidden setup (prelude), and visual/metric output (epilogue).

export interface PyPreset {
  packages: string[];
  datasets: string[];
  prelude: string;
  epilogue: string;
  unsupported?: boolean;
}

const REG_PRELUDE = `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

_df = pd.read_csv("/data/mpg.csv").dropna(subset=["weight", "mpg"])
X = _df[["weight"]].to_numpy(dtype=float)
y = _df["mpg"].to_numpy(dtype=float)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
_X_test_raw = X_test.copy()`;

const REG_GD_PRELUDE = `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

_df = pd.read_csv("/data/mpg.csv").dropna(subset=["weight", "mpg"])
X = _df[["weight"]].to_numpy(dtype=float)
y = _df["mpg"].to_numpy(dtype=float)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
_X_test_raw = X_test.copy()
_sc = StandardScaler()
X_train = _sc.fit_transform(X_train)
X_test = _sc.transform(X_test)`;

const REG_EPILOGUE = `import numpy as _np
import matplotlib.pyplot as _plt
from sklearn.metrics import r2_score as _r2, mean_absolute_error as _mae

if "y_pred" in locals():
    _yp = _np.asarray(y_pred, dtype=float).ravel()
    _yt = _np.asarray(y_test, dtype=float).ravel()
    print(f"Test R²: {_r2(_yt, _yp):.3f}   MAE: {_mae(_yt, _yp):.2f} mpg")
    _order = _np.argsort(_X_test_raw[:, 0])
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.3))
    _ax.scatter(_X_test_raw[:, 0], _yt, s=22, alpha=0.8, label="Test data")
    _ax.plot(_X_test_raw[_order, 0], _yp[_order], color="#d93d74", lw=2.2, label="Prediction")
    _ax.set_xlabel("weight")
    _ax.set_ylabel("mpg")
    _ax.legend()
    _fig.tight_layout()`;

const CLS_PRELUDE = `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

_df = pd.read_csv("/data/customers.csv")
X = _df[["age", "salary"]].to_numpy(dtype=float)
y = _df["purchased"].to_numpy(dtype=int)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
_sc = StandardScaler()
X_train = _sc.fit_transform(X_train)
X_test = _sc.transform(X_test)`;

const CLS_EPILOGUE = `import numpy as _np
import matplotlib.pyplot as _plt
from sklearn.metrics import accuracy_score as _acc, confusion_matrix as _cm

if "classifier" in locals():
    _tr = _acc(y_train, classifier.predict(X_train))
    _yp = classifier.predict(X_test)
    _te = _acc(y_test, _yp)
    _tn, _fp, _fn, _tp = _cm(y_test, _yp, labels=[0, 1]).ravel()
    print(f"Train accuracy: {_tr:.1%}   Test accuracy: {_te:.1%}")
    print(f"Confusion matrix  TP={_tp}  FP={_fp}  FN={_fn}  TN={_tn}")
    _x0, _x1 = X_train[:, 0].min() - 0.6, X_train[:, 0].max() + 0.6
    _y0, _y1 = X_train[:, 1].min() - 0.6, X_train[:, 1].max() + 0.6
    _xx, _yy = _np.meshgrid(_np.linspace(_x0, _x1, 140), _np.linspace(_y0, _y1, 140))
    _zz = classifier.predict(_np.c_[_xx.ravel(), _yy.ravel()]).reshape(_xx.shape)
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.5))
    _ax.contourf(_xx, _yy, _zz, levels=[-0.5, 0.5, 1.5], colors=["#2d5be3", "#d93d74"], alpha=0.18)
    _ax.contour(_xx, _yy, _zz, levels=[0.5], colors=["#15202b"], linewidths=1.5)
    _ax.scatter(X_test[y_test == 0, 0], X_test[y_test == 0, 1], c="#2d5be3", edgecolors="white", s=34, label="Class 0")
    _ax.scatter(X_test[y_test == 1, 0], X_test[y_test == 1, 1], c="#d93d74", edgecolors="white", s=34, label="Class 1")
    _ax.set_xlabel("age (scaled)")
    _ax.set_ylabel("salary (scaled)")
    _ax.legend()
    _fig.tight_layout()`;

const CLUSTER_EPILOGUE = `import numpy as _np
import matplotlib.pyplot as _plt

if "groups" in locals() and "X" in locals():
    _pts = X.to_numpy() if hasattr(X, "to_numpy") else _np.asarray(X)
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.4))
    _ax.scatter(_pts[:, 0], _pts[:, 1], c=groups, cmap="tab10", s=26, alpha=0.88)
    if "model" in locals() and hasattr(model, "cluster_centers_"):
        _c = model.cluster_centers_
        _ax.scatter(_c[:, 0], _c[:, 1], c="#ffe14d", edgecolors="#15202b", marker="X", s=130, lw=1.2, label="Centres")
        _ax.legend()
    _ax.set_xlabel("x")
    _ax.set_ylabel("y")
    _fig.tight_layout()`;

const BANDIT_EPILOGUE = `import numpy as _np
import matplotlib.pyplot as _plt

if "plays" in locals() and "wins" in locals():
    _idx = _np.arange(len(plays))
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.1))
    _ax.bar(_idx - 0.18, plays, width=0.36, color="#2d5be3", label="Plays")
    _ax.bar(_idx + 0.18, wins, width=0.36, color="#d93d74", label="Wins")
    _ax.set_xticks(_idx)
    _ax.set_xticklabels([f"Ad {i + 1}" for i in _idx])
    _ax.set_ylabel("Count")
    _ax.legend()
    _fig.tight_layout()`;

const DIMRED_EPILOGUE = `import matplotlib.pyplot as _plt

if "model" in locals() and "X_test" in locals() and "y_test" in locals():
    _proj = model[:-1].transform(X_test)
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.4))
    for _cls, _col in zip(sorted(set(y_test)), ["#2d5be3", "#d93d74", "#0f7a4e"]):
        _m = y_test == _cls
        _ax.scatter(_proj[_m, 0], _proj[_m, 1], c=_col, edgecolors="white", s=34, label=f"Class {_cls}")
    _ax.set_xlabel("Component 1")
    _ax.set_ylabel("Component 2")
    _ax.legend()
    _fig.tight_layout()`;

const BREAST_CANCER_BASE = `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

_df = pd.read_csv("/data/breast_cancer.csv")
X = _df.drop(columns=["diagnosis"]).to_numpy(dtype=float)
y = _df["diagnosis"].to_numpy(dtype=int)`;

export const PY_PRESETS: Record<string, PyPreset> = {
  // Part 0
  '0/start': {
    packages: ['pandas'],
    datasets: ['customers.csv'],
    prelude: `DATA_URL = "/data/customers.csv"`,
    epilogue: '',
  },

  // Part 1: Prepare the data
  '1/missing': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['customers.csv'],
    prelude: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

_df = pd.read_csv("/data/customers.csv")[["age", "salary"]].astype(float)
_df.loc[1, "age"] = np.nan
_df.loc[4, "salary"] = np.nan
_df.loc[8, "age"] = np.nan
X_train, X_test = train_test_split(_df.to_numpy(), test_size=0.25, random_state=0)
_nan_before = (int(np.isnan(X_train).sum()), int(np.isnan(X_test).sum()))`,
    epilogue: `import numpy as _np
print(f"Missing values before  train={_nan_before[0]}  test={_nan_before[1]}")
print(f"Missing values after   train={int(_np.isnan(X_train).sum())}  test={int(_np.isnan(X_test).sum())}")
print("First 5 training rows:\n", _np.round(X_train[:5], 1))`,
  },
  '1/categories': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['customers.csv'],
    prelude: `import pandas as pd
X = pd.read_csv("/data/customers.csv")[["country", "age", "salary"]].to_numpy()`,
    epilogue: `import numpy as _np
_arr = X.toarray() if hasattr(X, "toarray") else _np.asarray(X)
print("Encoded shape:", _arr.shape)
print("First 5 rows:\n", _arr[:5])`,
  },
  '1/split': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['customers.csv'],
    prelude: `import pandas as pd
_df = pd.read_csv("/data/customers.csv")
X = _df[["age", "salary"]].to_numpy(dtype=float)
y = _df["purchased"].to_numpy(dtype=int)`,
    epilogue: `print(f"X_train: {X_train.shape}   positive rate: {y_train.mean():.1%}")
print(f"X_test:  {X_test.shape}   positive rate: {y_test.mean():.1%}")`,
  },
  '1/scaling': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['customers.csv'],
    prelude: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

_df = pd.read_csv("/data/customers.csv")
X = _df[["age", "salary"]].to_numpy(dtype=float)
X_train, X_test = train_test_split(X, test_size=0.25, random_state=0)
_raw_mean = np.round(X_train.mean(axis=0), 1)
_raw_std = np.round(X_train.std(axis=0), 1)`,
    epilogue: `import numpy as _np
print("Before scaling  mean:", _raw_mean, " std:", _raw_std)
print("After scaling   mean:", _np.round(X_train.mean(axis=0), 3), " std:", _np.round(X_train.std(axis=0), 3))`,
  },

  // Part 2: Regression
  '2/linear': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },
  '2/multiple': {
    packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'],
    datasets: ['mpg.csv'],
    prelude: `import pandas as pd
from sklearn.model_selection import train_test_split

dataset = pd.read_csv("/data/mpg.csv").dropna(subset=["weight", "horsepower", "origin", "mpg"])
_X0 = pd.get_dummies(dataset[["weight", "horsepower", "origin"]], drop_first=True)
_y0 = dataset["mpg"].to_numpy(dtype=float)
X_train, X_test, y_train, y_test = train_test_split(_X0, _y0, test_size=0.25, random_state=0)`,
    epilogue: `import matplotlib.pyplot as _plt
from sklearn.metrics import r2_score as _r2
if "regressor" in locals():
    _yp = regressor.predict(X_test)
    print(f"Test R²: {_r2(y_test, _yp):.3f}")
    _lo, _hi = float(min(y_test.min(), _yp.min())), float(max(y_test.max(), _yp.max()))
    _fig, _ax = _plt.subplots(figsize=(5.4, 3.3))
    _ax.scatter(y_test, _yp, s=22, alpha=0.8)
    _ax.plot([_lo, _hi], [_lo, _hi], color="#d93d74", lw=1.8, ls="--", label="Perfect fit")
    _ax.set_xlabel("Actual mpg")
    _ax.set_ylabel("Predicted mpg")
    _ax.legend()
    _fig.tight_layout()`,
  },
  '2/polynomial': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },
  '2/svr': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },
  '2/tree': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },
  '2/forest': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },
  '2/gradient-descent': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_GD_PRELUDE, epilogue: REG_EPILOGUE },
  '2/regularization': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['mpg.csv'], prelude: REG_PRELUDE, epilogue: REG_EPILOGUE },

  // Part 3: Classification
  '3/logistic': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/knn': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/svm': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/ksvm': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/nb': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/tree': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },
  '3/forest': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['customers.csv'], prelude: CLS_PRELUDE, epilogue: CLS_EPILOGUE },

  // Part 4: Clustering
  '4/kmeans': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['clustering_points.csv'], prelude: '', epilogue: CLUSTER_EPILOGUE },
  '4/hierarchical': { packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'], datasets: ['clustering_points.csv'], prelude: '', epilogue: CLUSTER_EPILOGUE },
  '4/dbscan': {
    packages: ['numpy', 'scikit-learn', 'matplotlib'],
    datasets: [],
    prelude: '',
    epilogue: `import matplotlib.pyplot as _plt
if "points" in locals() and "labels" in locals():
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.4))
    _noise = labels == -1
    if _noise.any():
        _ax.scatter(points[_noise, 0], points[_noise, 1], c="#8b9ead", marker="x", s=28, label="Noise")
    if (~_noise).any():
        _ax.scatter(points[~_noise, 0], points[~_noise, 1], c=labels[~_noise], cmap="tab10", s=26)
    if _noise.any():
        _ax.legend()
    _ax.set_xlabel("x")
    _ax.set_ylabel("y")
    _fig.tight_layout()`,
  },
  '4/grid': {
    packages: ['numpy', 'pandas', 'matplotlib'],
    datasets: ['clustering_points.csv'],
    prelude: '',
    epilogue: CLUSTER_EPILOGUE,
  },
  '4/gmm': {
    packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'],
    datasets: ['clustering_points.csv'],
    prelude: '',
    epilogue: CLUSTER_EPILOGUE,
  },

  // Part 5: Association rules
  '5/apriori': { packages: ['numpy', 'pandas', 'mlxtend'], datasets: [], prelude: '', epilogue: '' },
  '5/eclat': { packages: [], datasets: [], prelude: '', epilogue: '' },

  // Part 6: RL / Bandits
  '6/ucb': { packages: ['numpy', 'matplotlib'], datasets: ['ad_clicks.csv'], prelude: '', epilogue: BANDIT_EPILOGUE },
  '6/thompson': { packages: ['numpy', 'matplotlib'], datasets: ['ad_clicks.csv'], prelude: '', epilogue: BANDIT_EPILOGUE },
  '6/q-learning': {
    packages: ['numpy', 'scikit-learn', 'matplotlib'],
    datasets: [],
    prelude: '',
    epilogue: `import numpy as _np
import matplotlib.pyplot as _plt
if "steps" in locals() and len(steps) >= 10:
    _w = 15
    _ma = _np.convolve(steps, _np.ones(_w) / _w, mode="valid")
    _fig, _ax = _plt.subplots(figsize=(5.6, 3.1))
    _ax.plot(steps, alpha=0.25, color="#2d5be3", label="Steps")
    _ax.plot(_np.arange(_w - 1, len(steps)), _ma, color="#d93d74", lw=2, label=f"{_w}-ep avg")
    _ax.set_xlabel("Episode")
    _ax.set_ylabel("Steps")
    _ax.legend()
    _fig.tight_layout()`,
  },

  // Part 7: NLP
  '7/bag-of-words': { packages: ['scikit-learn'], datasets: [], prelude: '', epilogue: '' },
  '7/sentiment': {
    packages: ['pandas', 'scikit-learn'],
    datasets: ['cafe_reviews.csv'],
    prelude: '',
    epilogue: `if "model" in locals() and "test" in locals() and "X_test" in locals():
    _preds = model.predict(X_test)
    print("\nSample test predictions:")
    for _i in range(min(3, len(test))):
        _txt = str(test.review.iloc[_i])[:52]
        print(f"  [{int(_preds[_i])} vs actual {int(test.liked.iloc[_i])}] {_txt}")`,
  },

  // Part 8: Deep learning
  '8/ann': {
    packages: ['numpy', 'scikit-learn', 'matplotlib'],
    datasets: [],
    prelude: '',
    epilogue: `import numpy as _np
import matplotlib.pyplot as _plt
if "model" in locals() and "X_test" in locals() and "y_test" in locals():
    _x0, _x1 = X_test[:, 0].min() - 0.3, X_test[:, 0].max() + 0.3
    _y0, _y1 = X_test[:, 1].min() - 0.3, X_test[:, 1].max() + 0.3
    _xx, _yy = _np.meshgrid(_np.linspace(_x0, _x1, 140), _np.linspace(_y0, _y1, 140))
    _zz = model.predict(_np.c_[_xx.ravel(), _yy.ravel()]).reshape(_xx.shape)
    _fig, _ax = _plt.subplots(figsize=(5.4, 3.4))
    _ax.contourf(_xx, _yy, _zz, levels=[-0.5, 0.5, 1.5], colors=["#2d5be3", "#d93d74"], alpha=0.18)
    _ax.scatter(X_test[y_test == 0, 0], X_test[y_test == 0, 1], c="#2d5be3", edgecolors="white", s=26, label="Outer")
    _ax.scatter(X_test[y_test == 1, 0], X_test[y_test == 1, 1], c="#d93d74", edgecolors="white", s=26, label="Inner")
    _ax.legend()
    _fig.tight_layout()`,
  },
  '8/cnn': { packages: [], datasets: [], prelude: '', epilogue: '', unsupported: true },

  // Part 9: Dimensionality reduction
  '9/pca': { packages: ['scikit-learn', 'matplotlib'], datasets: [], prelude: '', epilogue: DIMRED_EPILOGUE },
  '9/lda': { packages: ['scikit-learn', 'matplotlib'], datasets: [], prelude: '', epilogue: DIMRED_EPILOGUE },
  '9/kernel-pca': { packages: ['scikit-learn', 'matplotlib'], datasets: [], prelude: '', epilogue: DIMRED_EPILOGUE },

  // Part 10: Model selection
  '10/metrics': {
    packages: ['numpy', 'pandas', 'scikit-learn', 'matplotlib'],
    datasets: ['breast_cancer.csv'],
    prelude: `${BREAST_CANCER_BASE}
from sklearn.linear_model import LogisticRegression

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)
_sc = StandardScaler()
X_train = _sc.fit_transform(X_train)
X_test = _sc.transform(X_test)
model = LogisticRegression(max_iter=1000).fit(X_train, y_train)`,
    epilogue: `import matplotlib.pyplot as _plt
from sklearn.metrics import roc_curve as _roc
if "scores" in locals() and "y_test" in locals():
    _fpr, _tpr, _ = _roc(y_test, scores)
    _fig, _ax = _plt.subplots(figsize=(5.4, 3.3))
    _ax.plot(_fpr, _tpr, color="#2d5be3", lw=2.2, label="ROC curve")
    _ax.plot([0, 1], [0, 1], color="#8b9ead", ls="--", lw=1.2)
    if "predictions" in locals():
        _fp = ((predictions == 1) & (y_test == 0)).sum() / max(1, (y_test == 0).sum())
        _tp = ((predictions == 1) & (y_test == 1)).sum() / max(1, (y_test == 1).sum())
        _ax.scatter([_fp], [_tp], c="#d93d74", s=70, zorder=5, label="Current threshold")
    _ax.set_xlabel("False positive rate")
    _ax.set_ylabel("True positive rate")
    _ax.legend()
    _fig.tight_layout()`,
  },
  '10/cv': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['breast_cancer.csv'],
    prelude: `${BREAST_CANCER_BASE}
from sklearn.linear_model import LogisticRegression

X = StandardScaler().fit_transform(X)
model = LogisticRegression(max_iter=1000)`,
    epilogue: '',
  },
  '10/grid': {
    packages: ['numpy', 'pandas', 'scikit-learn'],
    datasets: ['breast_cancer.csv'],
    prelude: `${BREAST_CANCER_BASE}

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)
_sc = StandardScaler()
X_train = _sc.fit_transform(X_train)
X_test = _sc.transform(X_test)`,
    epilogue: '',
  },
  '10/boost': {
    packages: ['numpy', 'pandas', 'scikit-learn', 'xgboost'],
    datasets: ['breast_cancer.csv'],
    prelude: `${BREAST_CANCER_BASE}

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)`,
    epilogue: '',
  },
};

export const getPyPreset = (key: string): PyPreset =>
  PY_PRESETS[key] ?? { packages: ['numpy', 'pandas', 'scikit-learn'], datasets: [], prelude: '', epilogue: '' };
