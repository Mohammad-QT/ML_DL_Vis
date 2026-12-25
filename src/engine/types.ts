/** Class label: 0 = class A (cobalt), 1 = class B (raspberry). */
export type Label = 0 | 1;

/** A point on the board. Coordinates are in [0, 1]; y grows downwards like the canvas. */
export interface Sample {
  x: number;
  y: number;
  c: Label;
}

export interface Point extends Sample {
  /** Held out for the test score; the model never trains on it. */
  test: boolean;
}

/** A decision tree node stored by CART (`tree`). */
export type TreeNode =
  | { p: number; n: number }
  | { f: 'x' | 'y'; t: number; n: number; l: TreeNode; r: TreeNode };

/** Per-class mean and standard deviation stored by Gaussian Naive Bayes. */
export interface GaussianStats {
  c: Label;
  mx: number;
  my: number;
  sx: number;
  sy: number;
}

/** A fitted model. `predict` returns P(class B) in [0, 1]. */
export interface Model {
  predict(x: number, y: number): number;
  /** K-NN only: the training points that vote for (x, y). */
  neighbours?(x: number, y: number): Sample[];
  /** SVM only: raw signed decision value (0 = boundary, ±1 = margin edges). */
  margin?(x: number, y: number): number;
  /** SVM / Kernel SVM only: training points acting as support vectors. */
  supportVectors?(): Sample[];
  /** Kernel SVM only: effective RBF gamma value. */
  gamma?: number;
  /** Naive Bayes only: per-class Gaussian mean and spread. */
  gaussians?(): GaussianStats[];
  /** Decision tree only: learned root node. */
  treeRoot?(): TreeNode;
  /** True when the training data had fewer than two classes. */
  constant?: boolean;
}

export interface Trainable extends Model {
  fit(train: Sample[]): void;
}

export type Params = Record<string, number>;
