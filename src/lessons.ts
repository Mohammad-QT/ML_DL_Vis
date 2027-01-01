import type { ModelName } from './engine';

/** The 7 classification lessons in course order. Lesson pages live at `learn/3-classification/<id>/`. */
export const CLASSIFICATION: ModelName[] = ['logistic', 'knn', 'svm', 'ksvm', 'nb', 'tree', 'forest'];

export const lessonPath = (id: ModelName) => `learn/3-classification/${id}/`;
export const notebookUrl = (id: ModelName) =>
  `https://colab.research.google.com/github/Mohammad-QT/ML_DL_Vis/blob/main/notebooks/3-classification/${id}.ipynb`;

/** Part 0 and Part 1 lessons in course order. `start` is Part 0; the rest live under `learn/1-data/`. */
export const PREP = ['start', 'missing', 'categories', 'split', 'scaling'] as const;
export type PrepId = (typeof PREP)[number];

export const prepPath = (id: PrepId) => (id === 'start' ? 'learn/0-start/' : `learn/1-data/${id}/`);
export const prepNotebookUrl = (id: PrepId) =>
  `https://colab.research.google.com/github/Mohammad-QT/ML_DL_Vis/blob/main/notebooks/${id === 'start' ? '0-start/hello' : `1-data/${id}`}.ipynb`;

/** Regression lessons in course order. */
export const REGRESSION = ['linear', 'multiple', 'polynomial', 'svr', 'tree', 'forest', 'gradient-descent', 'regularization'] as const;
export type RegId = (typeof REGRESSION)[number];

export const regPath = (id: RegId) => `learn/2-regression/${id}/`;
export const regNotebookUrl = (id: RegId) =>
  `https://colab.research.google.com/github/Mohammad-QT/ML_DL_Vis/blob/main/notebooks/2-regression/${id}.ipynb`;

export const CLUSTERING = ['kmeans', 'hierarchical', 'dbscan', 'grid', 'gmm'] as const;
export type ClusterId = (typeof CLUSTERING)[number];
export const clusterPath = (id: ClusterId) => `learn/4-clustering/${id}/`;

export const NLP = ['bag-of-words', 'sentiment'] as const;
export type NlpId = (typeof NLP)[number];
export const nlpPath = (id: NlpId) => `learn/7-nlp/${id}/`;

export const DEEP = ['ann', 'cnn'] as const;
export type DeepId = (typeof DEEP)[number];
export const deepPath = (id: DeepId) => `learn/8-deep/${id}/`;

export const DIMRED = ['pca', 'lda', 'kernel-pca'] as const;
export type DimredId = (typeof DIMRED)[number];
export const dimredPath = (id: DimredId) => `learn/9-dimred/${id}/`;

/** Model-selection lessons (Part 10), in course order. They live under `learn/10-selection/`. */
export const SELECTION = ['metrics', 'cv', 'grid', 'boost'] as const;
export type SelId = (typeof SELECTION)[number];

export const selPath = (id: SelId) => `learn/10-selection/${id}/`;
export const selNotebookUrl = (id: SelId) =>
  `https://colab.research.google.com/github/Mohammad-QT/ML_DL_Vis/blob/main/notebooks/10-selection/${id}.ipynb`;
