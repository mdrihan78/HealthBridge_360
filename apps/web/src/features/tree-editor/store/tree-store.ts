import { create } from 'zustand';
import {
  QuestionTree,
  QuestionTreeRecord,
  QuestionNode,
  ChoiceOption,
  DurationOption,
  NodeType,
  SymptomCatalogItem,
  ValidationResult,
} from '../types';
import { validateQuestionTree } from '../validation';
import { saveTreeDraft } from '../api/tree-api';

interface HistoryState {
  past: QuestionTree[];
  future: QuestionTree[];
}

interface TreeEditorStore {
  // Tree & Record data
  record: QuestionTreeRecord | null;
  tree: QuestionTree;
  symptomsCatalog: SymptomCatalogItem[];

  // Selection & Navigation
  selectedNodeId: string | null;
  activeView: 'graph' | 'outline';
  searchQuery: string;
  highlightedPathNodeIds: string[];

  // Undo / Redo & Concurrency
  history: HistoryState;
  isDirty: boolean;
  isSaving: boolean;
  saveError: string | null;
  lastSavedAt: string | null;

  // Validation
  validation: ValidationResult;

  // Actions
  init: (record: QuestionTreeRecord, catalog: SymptomCatalogItem[]) => void;
  selectNode: (nodeId: string | null) => void;
  setActiveView: (view: 'graph' | 'outline') => void;
  setSearchQuery: (query: string) => void;

  // Node Mutations
  updateNode: (nodeId: string, partial: Partial<QuestionNode>) => void;
  addNode: (type: NodeType, connectFromNodeId?: string, optionId?: string) => string;
  deleteNode: (nodeId: string) => { success: boolean; referringNodes: string[] };
  setStartNode: (nodeId: string) => void;

  // Option Mutations
  addOption: (nodeId: string) => void;
  removeOption: (nodeId: string, optionId: string) => void;
  updateOption: (nodeId: string, optionId: string, partial: Partial<ChoiceOption>) => void;
  reorderOptions: (nodeId: string, fromIndex: number, toIndex: number) => void;

  // Duration Options
  addDurationOption: (nodeId: string) => void;
  removeDurationOption: (nodeId: string, optionId: string) => void;
  updateDurationOption: (nodeId: string, optionId: string, partial: Partial<DurationOption>) => void;

  // History & I/O
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  saveNow: () => Promise<boolean>;
  importTreeJson: (importedTree: QuestionTree) => boolean;
}

const DEFAULT_TREE: QuestionTree = {
  schema: 1,
  start: 'q_start',
  nodes: {
    q_start: {
      type: 'single_choice',
      safety: true,
      text: { en: 'Emergency sign check', bn: 'জরুরি লক্ষণ যাচাই' },
      options: [
        { id: 'opt_no', label: { en: 'No', bn: 'না' }, next: 'q_end' },
        { id: 'opt_ns', label: { en: 'Not sure', bn: 'নিশ্চিত নই' }, not_sure: true, next: 'q_end' },
      ],
    },
    q_end: { type: 'end' },
  },
};

/**
 * Finds shortest path of node IDs from startId to targetId using BFS.
 */
function findPathFromStart(startId: string, targetId: string, tree: QuestionTree): string[] {
  if (!startId || !targetId || !tree.nodes[startId] || !tree.nodes[targetId]) {
    return targetId ? [targetId] : [];
  }
  if (startId === targetId) return [startId];

  const queue: string[] = [startId];
  const visited = new Set<string>([startId]);
  const parent: Record<string, string> = {};

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === targetId) {
      const path = [curr];
      let step = curr;
      while (parent[step]) {
        step = parent[step];
        path.unshift(step);
      }
      return path;
    }

    const node = tree.nodes[curr];
    if (!node) continue;

    const neighbors: string[] = [];
    if (node.type === 'single_choice') {
      node.options.forEach((o) => {
        if (o.next) neighbors.push(o.next);
      });
    } else if (node.type === 'multi_choice') {
      if (node.next) neighbors.push(node.next);
      node.options.forEach((o) => {
        if (o.next) neighbors.push(o.next);
      });
    } else if (node.type === 'scale' || node.type === 'duration') {
      if (node.next) neighbors.push(node.next);
    }

    for (const n of neighbors) {
      if (!visited.has(n)) {
        visited.add(n);
        parent[n] = curr;
        queue.push(n);
      }
    }
  }

  return [targetId];
}

export const useTreeStore = create<TreeEditorStore>((set, get) => ({
  record: null,
  tree: DEFAULT_TREE,
  symptomsCatalog: [],
  selectedNodeId: null,
  activeView: 'graph',
  searchQuery: '',
  highlightedPathNodeIds: [],
  history: { past: [], future: [] },
  isDirty: false,
  isSaving: false,
  saveError: null,
  lastSavedAt: null,
  validation: validateQuestionTree(DEFAULT_TREE),

  init: (record, catalog) => {
    const rawTree = record.tree || DEFAULT_TREE;
    const initialValidation = validateQuestionTree(rawTree, catalog);
    set({
      record,
      tree: rawTree,
      symptomsCatalog: catalog,
      selectedNodeId: rawTree.start || Object.keys(rawTree.nodes)[0] || null,
      highlightedPathNodeIds: rawTree.start ? [rawTree.start] : [],
      history: { past: [], future: [] },
      isDirty: false,
      isSaving: false,
      saveError: null,
      lastSavedAt: record.updated_at,
      validation: initialValidation,
    });
  },

  selectNode: (nodeId) => {
    const { tree } = get();
    const path = nodeId ? findPathFromStart(tree.start, nodeId, tree) : [];
    set({
      selectedNodeId: nodeId,
      highlightedPathNodeIds: path,
    });
  },

  setActiveView: (view) => set({ activeView: view }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  updateNode: (nodeId, partial) => {
    const { tree, history, symptomsCatalog } = get();
    const currentNode = tree.nodes[nodeId];
    if (!currentNode) return;

    // Snapshot for undo
    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];

    const updatedNode = { ...currentNode, ...partial } as QuestionNode;
    const newTree: QuestionTree = {
      ...tree,
      nodes: {
        ...tree.nodes,
        [nodeId]: updatedNode,
      },
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  addNode: (type, connectFromNodeId, optionId) => {
    const { tree, history, symptomsCatalog } = get();
    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];

    // Generate unique ID
    const count = Object.keys(tree.nodes).length + 1;
    let newId = `q_node_${count}`;
    while (tree.nodes[newId]) {
      newId = `q_node_${Math.floor(Math.random() * 9000 + 1000)}`;
    }

    let newNode: QuestionNode;
    switch (type) {
      case 'single_choice':
        newNode = {
          type: 'single_choice',
          text: { en: 'New choice question', bn: 'নতুন পছন্দের প্রশ্ন' },
          options: [
            { id: `opt_${Date.now()}_1`, label: { en: 'Option 1', bn: 'বিকল্প ১' }, next: 'q_end' },
            { id: `opt_${Date.now()}_ns`, label: { en: 'Not sure', bn: 'নিশ্চিত নই' }, not_sure: true, next: 'q_end' },
          ],
        };
        break;

      case 'multi_choice':
        newNode = {
          type: 'multi_choice',
          text: { en: 'Check all symptoms that apply', bn: 'প্রযোজ্য সকল লক্ষণ নির্বাচন করুন' },
          options: [
            { id: `opt_${Date.now()}_1`, label: { en: 'Symptom A', bn: 'লক্ষণ ক' } },
          ],
          next: 'q_end',
        };
        break;

      case 'scale':
        newNode = {
          type: 'scale',
          text: { en: 'Rate symptom severity (1 to 10)', bn: 'লক্ষণটির তীব্রতা নির্ধারণ করুন (১ থেকে ১০)' },
          min: 1,
          max: 10,
          context_key: 'abdominal_pain',
          next: 'q_end',
        };
        break;

      case 'duration':
        newNode = {
          type: 'duration',
          text: { en: 'How long have you had this symptom?', bn: 'কতদিন যাবৎ এই লক্ষণটি রয়েছে?' },
          context_key: 'abdominal_pain',
          options: [
            { id: `opt_${Date.now()}_1`, label: { en: 'Less than 1 day', bn: '১ দিনের কম' }, hours: 12 },
            { id: `opt_${Date.now()}_2`, label: { en: 'Several days', bn: 'কয়েক দিন' }, hours: 72 },
          ],
          next: 'q_end',
        };
        break;

      case 'end':
      default:
        newNode = { type: 'end' };
        break;
    }

    const newNodes = { ...tree.nodes, [newId]: newNode };

    // Optionally connect from source node/option
    if (connectFromNodeId && tree.nodes[connectFromNodeId]) {
      const parent = tree.nodes[connectFromNodeId];
      if (parent.type === 'single_choice' && optionId) {
        parent.options = parent.options.map((o) =>
          o.id === optionId ? { ...o, next: newId } : o
        );
      } else if (parent.type === 'scale' || parent.type === 'duration') {
        parent.next = newId;
      } else if (parent.type === 'multi_choice') {
        if (optionId) {
          parent.options = parent.options.map((o) =>
            o.id === optionId ? { ...o, next: newId } : o
          );
        } else {
          parent.next = newId;
        }
      }
    }

    const newTree: QuestionTree = { ...tree, nodes: newNodes };
    const newValidation = validateQuestionTree(newTree, symptomsCatalog);

    set({
      tree: newTree,
      selectedNodeId: newId,
      highlightedPathNodeIds: findPathFromStart(newTree.start, newId, newTree),
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });

    return newId;
  },

  deleteNode: (nodeId) => {
    const { tree, history, symptomsCatalog } = get();

    // Check references
    const referringNodes: string[] = [];
    for (const [id, n] of Object.entries(tree.nodes)) {
      if (id === nodeId) continue;
      if (n.type === 'single_choice' && n.options.some((o) => o.next === nodeId)) {
        referringNodes.push(id);
      } else if (n.type === 'multi_choice') {
        if (n.next === nodeId || n.options.some((o) => o.next === nodeId)) {
          referringNodes.push(id);
        }
      } else if ((n.type === 'scale' || n.type === 'duration') && n.next === nodeId) {
        referringNodes.push(id);
      }
    }

    if (nodeId === tree.start) {
      referringNodes.push('(start node)');
    }

    // Still allow delete, but notify
    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const newNodes = { ...tree.nodes };
    delete newNodes[nodeId];

    const newTree: QuestionTree = {
      ...tree,
      start: tree.start === nodeId ? Object.keys(newNodes)[0] || '' : tree.start,
      nodes: newNodes,
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      selectedNodeId: newTree.start || null,
      highlightedPathNodeIds: newTree.start ? [newTree.start] : [],
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });

    return { success: true, referringNodes };
  },

  setStartNode: (nodeId) => {
    const { tree, history, symptomsCatalog } = get();
    if (!tree.nodes[nodeId]) return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const newTree: QuestionTree = { ...tree, start: nodeId };
    const newValidation = validateQuestionTree(newTree, symptomsCatalog);

    set({
      tree: newTree,
      selectedNodeId: nodeId,
      highlightedPathNodeIds: [nodeId],
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  addOption: (nodeId) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || (node.type !== 'single_choice' && node.type !== 'multi_choice')) return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const newOptId = `opt_${Date.now()}_${Math.floor(Math.random() * 100)}`;
    const newOption: ChoiceOption = {
      id: newOptId,
      label: { en: 'New option', bn: 'নতুন বিকল্প' },
      next: 'q_end',
    };

    const updatedOptions = [...node.options, newOption];
    const newTree: QuestionTree = {
      ...tree,
      nodes: {
        ...tree.nodes,
        [nodeId]: { ...node, options: updatedOptions },
      },
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  removeOption: (nodeId, optionId) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || (node.type !== 'single_choice' && node.type !== 'multi_choice')) return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const updatedOptions = node.options.filter((o) => o.id !== optionId);

    const newTree: QuestionTree = {
      ...tree,
      nodes: {
        ...tree.nodes,
        [nodeId]: { ...node, options: updatedOptions },
      },
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  updateOption: (nodeId, optionId, partial) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || (node.type !== 'single_choice' && node.type !== 'multi_choice')) return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const updatedOptions = node.options.map((o) =>
      o.id === optionId ? { ...o, ...partial } : o
    );

    const newTree: QuestionTree = {
      ...tree,
      nodes: {
        ...tree.nodes,
        [nodeId]: { ...node, options: updatedOptions },
      },
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  reorderOptions: (nodeId, fromIndex, toIndex) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || (node.type !== 'single_choice' && node.type !== 'multi_choice')) return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const updated = [...node.options];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);

    const newTree: QuestionTree = {
      ...tree,
      nodes: {
        ...tree.nodes,
        [nodeId]: { ...node, options: updated },
      },
    };

    const newValidation = validateQuestionTree(newTree, symptomsCatalog);
    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: newValidation,
    });
  },

  addDurationOption: (nodeId) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || node.type !== 'duration') return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const newOptId = `opt_${Date.now()}`;
    const newOption: DurationOption = {
      id: newOptId,
      label: { en: 'Duration option', bn: 'সময়সীমা বিকল্প' },
      hours: 24,
    };

    const updated = [...(node.options || []), newOption];
    const newTree: QuestionTree = {
      ...tree,
      nodes: { ...tree.nodes, [nodeId]: { ...node, options: updated } },
    };

    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: validateQuestionTree(newTree, symptomsCatalog),
    });
  },

  removeDurationOption: (nodeId, optionId) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || node.type !== 'duration') return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const updated = (node.options || []).filter((o) => o.id !== optionId);

    const newTree: QuestionTree = {
      ...tree,
      nodes: { ...tree.nodes, [nodeId]: { ...node, options: updated } },
    };

    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: validateQuestionTree(newTree, symptomsCatalog),
    });
  },

  updateDurationOption: (nodeId, optionId, partial) => {
    const { tree, history, symptomsCatalog } = get();
    const node = tree.nodes[nodeId];
    if (!node || node.type !== 'duration') return;

    const newPast = [...history.past.slice(-30), JSON.parse(JSON.stringify(tree))];
    const updated = (node.options || []).map((o) =>
      o.id === optionId ? { ...o, ...partial } : o
    );

    const newTree: QuestionTree = {
      ...tree,
      nodes: { ...tree.nodes, [nodeId]: { ...node, options: updated } },
    };

    set({
      tree: newTree,
      history: { past: newPast, future: [] },
      isDirty: true,
      validation: validateQuestionTree(newTree, symptomsCatalog),
    });
  },

  undo: () => {
    const { history, tree, symptomsCatalog } = get();
    if (history.past.length === 0) return;

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);
    const newFuture = [JSON.parse(JSON.stringify(tree)), ...history.future];

    set({
      tree: previous,
      history: { past: newPast, future: newFuture },
      isDirty: true,
      validation: validateQuestionTree(previous, symptomsCatalog),
    });
  },

  redo: () => {
    const { history, tree, symptomsCatalog } = get();
    if (history.future.length === 0) return;

    const next = history.future[0];
    const newFuture = history.future.slice(1);
    const newPast = [...history.past, JSON.parse(JSON.stringify(tree))];

    set({
      tree: next,
      history: { past: newPast, future: newFuture },
      isDirty: true,
      validation: validateQuestionTree(next, symptomsCatalog),
    });
  },

  canUndo: () => get().history.past.length > 0,
  canRedo: () => get().history.future.length > 0,

  saveNow: async () => {
    const { record, tree, isSaving } = get();
    if (!record || isSaving) return false;

    set({ isSaving: true, saveError: null });
    try {
      const result = await saveTreeDraft(record.id, tree, record.updated_at);
      if (result.conflict) {
        set({
          isSaving: false,
          saveError: 'Concurrency conflict: This tree was updated elsewhere. Please reload.',
        });
        return false;
      }

      set({
        isSaving: false,
        isDirty: false,
        lastSavedAt: result.updated_at,
        record: {
          ...record,
          updated_at: result.updated_at,
          tree,
        },
      });
      return true;
    } catch (err: unknown) {
      set({
        isSaving: false,
        saveError: err instanceof Error ? err.message : 'Failed to save draft',
      });
      return false;
    }
  },

  importTreeJson: (importedTree) => {
    const { symptomsCatalog } = get();
    const val = validateQuestionTree(importedTree, symptomsCatalog);
    if (!val.valid) {
      return false;
    }

    set({
      tree: importedTree,
      isDirty: true,
      selectedNodeId: importedTree.start,
      highlightedPathNodeIds: [importedTree.start],
      validation: val,
    });
    return true;
  },
}));
