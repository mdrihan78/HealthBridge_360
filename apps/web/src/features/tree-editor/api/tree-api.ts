/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/client';
import { isMockMode } from '@/lib/env';
import {
  QuestionTree,
  QuestionTreeRecord,
  SymptomCatalogItem,
  TreeStatus,
} from '../types';
import { MOCK_TREE_RECORDS } from '../mocks/sample-tree';
import { MOCK_SYMPTOMS } from '../mocks/mock-symptoms';
import { diffQuestionTrees } from '../validation';

// Local storage key for persistent mock drafts
const MOCK_STORAGE_KEY = 'hb360_mock_question_trees_v1';

function getStoredMockTrees(): QuestionTreeRecord[] {
  if (typeof window === 'undefined') return [...MOCK_TREE_RECORDS];
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return [...MOCK_TREE_RECORDS];
}

function saveStoredMockTrees(trees: QuestionTreeRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(trees));
  } catch {
    // ignore
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _memoryTrees: QuestionTreeRecord[] = [...MOCK_TREE_RECORDS];

/**
 * Lists all tree versions, sorted by version descending.
 */
export async function listTrees(): Promise<QuestionTreeRecord[]> {
  if (isMockMode()) {
    const trees = getStoredMockTrees();
    return trees.sort((a, b) => b.version - a.version);
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('question_trees')
      .select('id, version, name, status, tree, created_by, published_at, created_at, updated_at, profiles(full_name)')
      .order('version', { ascending: false });

    if (error || !data) {
      console.warn('Supabase listTrees error, falling back to mock fixtures:', error);
      return getStoredMockTrees();
    }

    return data.map((row: any) => {
      const treeObj = (row.tree || {}) as QuestionTree;
      return {
        id: row.id,
        version: row.version,
        name: row.name,
        status: row.status as TreeStatus,
        tree: treeObj,
        created_by: row.created_by,
        published_at: row.published_at,
        created_at: row.created_at,
        updated_at: row.updated_at,
        author_name: row.profiles?.full_name || 'Admin',
        node_count: treeObj?.nodes ? Object.keys(treeObj.nodes).length : 0,
      };
    });
  } catch (err) {
    console.warn('listTrees exception, using mock fallback:', err);
    return getStoredMockTrees();
  }
}

/**
 * Fetches a single tree version by ID.
 */
export async function getTree(id: string): Promise<QuestionTreeRecord | null> {
  if (isMockMode()) {
    const trees = getStoredMockTrees();
    const found = trees.find((t) => t.id === id);
    return found || null;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('question_trees')
      .select('id, version, name, status, tree, created_by, published_at, created_at, updated_at, profiles(full_name)')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) {
      console.warn(`Supabase getTree(${id}) failed, checking mock:`, error);
      const mockTrees = getStoredMockTrees();
      return mockTrees.find((t) => t.id === id) || null;
    }

    const treeObj = (data.tree || {}) as QuestionTree;
    return {
      id: data.id,
      version: data.version,
      name: data.name,
      status: data.status as TreeStatus,
      tree: treeObj,
      created_by: data.created_by,
      published_at: data.published_at,
      created_at: data.created_at,
      updated_at: data.updated_at,
      author_name: (data as any).profiles?.full_name || 'Admin',
      node_count: treeObj?.nodes ? Object.keys(treeObj.nodes).length : 0,
    };
  } catch (err) {
    console.warn(`getTree exception for ${id}:`, err);
    const mockTrees = getStoredMockTrees();
    return mockTrees.find((t) => t.id === id) || null;
  }
}

/**
 * Saves a draft tree with optimistic concurrency via updated_at.
 */
export async function saveTreeDraft(
  id: string,
  tree: QuestionTree,
  expectedUpdatedAt?: string
): Promise<{ success: boolean; updated_at: string; conflict?: boolean }> {
  const now = new Date().toISOString();

  if (isMockMode()) {
    const trees = getStoredMockTrees();
    const index = trees.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new Error(`Tree ${id} not found`);
    }

    // Optimistic concurrency check
    if (expectedUpdatedAt && trees[index].updated_at !== expectedUpdatedAt) {
      return { success: false, updated_at: trees[index].updated_at, conflict: true };
    }

    const oldTree = trees[index].tree;
    trees[index].tree = tree;
    trees[index].updated_at = now;
    trees[index].node_count = Object.keys(tree.nodes || {}).length;
    saveStoredMockTrees(trees);

    // Record audit log
    await writeAuditLog('update_draft', id, {
      diff: diffQuestionTrees(oldTree, tree),
      timestamp: now,
    });

    return { success: true, updated_at: now };
  }

  try {
    const supabase = createClient();

    // Optimistic concurrency check
    if (expectedUpdatedAt) {
      const { data: current } = await supabase
        .from('question_trees')
        .select('updated_at')
        .eq('id', id)
        .single();

      if (current && current.updated_at !== expectedUpdatedAt) {
        return { success: false, updated_at: current.updated_at, conflict: true };
      }
    }

    const { data: updated, error } = await supabase
      .from('question_trees')
      .update({
        tree: tree as any,
        updated_at: now,
      })
      .eq('id', id)
      .select('updated_at')
      .single();

    if (error) {
      throw error;
    }

    // Write audit log
    await writeAuditLog('update_draft', id, {
      updated_at: now,
      node_count: Object.keys(tree.nodes || {}).length,
    });

    return { success: true, updated_at: updated?.updated_at || now };
  } catch (err) {
    console.error('Error saving tree draft to Supabase:', err);
    throw err;
  }
}

/**
 * Creates a brand new draft version.
 */
export async function createDraft(
  name: string,
  sourceTree?: QuestionTree
): Promise<QuestionTreeRecord> {
  const trees = await listTrees();
  const maxVersion = trees.reduce((acc, t) => Math.max(acc, t.version), 0);
  const nextVersion = maxVersion + 1;
  const now = new Date().toISOString();

  const newTree: QuestionTree = sourceTree
    ? JSON.parse(JSON.stringify(sourceTree))
    : {
        schema: 1,
        start: 'q_start',
        nodes: {
          q_start: {
            type: 'single_choice',
            safety: true,
            text: {
              en: 'Do you have any severe emergency warning signs?',
              bn: 'আপনার কি কোনো মারাত্মক জরুরি লক্ষণ রয়েছে?',
            },
            options: [
              {
                id: 'opt_yes',
                label: { en: 'Yes', bn: 'হ্যাঁ' },
                symptoms: ['chest_pain'],
                next: 'q_end',
              },
              {
                id: 'opt_no',
                label: { en: 'No', bn: 'না' },
                next: 'q_end',
              },
              {
                id: 'opt_ns',
                label: { en: 'Not sure', bn: 'নিশ্চিত নই' },
                not_sure: true,
                next: 'q_end',
              },
            ],
          },
          q_end: {
            type: 'end',
          },
        },
      };

  if (isMockMode()) {
    const draftRecord: QuestionTreeRecord = {
      id: `tree-draft-${Date.now()}`,
      version: nextVersion,
      name,
      status: 'draft',
      tree: newTree,
      created_by: null,
      published_at: null,
      created_at: now,
      updated_at: now,
      author_name: 'Current Admin',
      node_count: Object.keys(newTree.nodes).length,
    };

    const currentTrees = getStoredMockTrees();
    currentTrees.unshift(draftRecord);
    saveStoredMockTrees(currentTrees);

    await writeAuditLog('create_draft', draftRecord.id, {
      name,
      version: nextVersion,
    });

    return draftRecord;
  }

  try {
    const supabase = createClient();
    const { data: user } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('question_trees')
      .insert({
        version: nextVersion,
        name,
        status: 'draft',
        tree: newTree as any,
        created_by: user.user?.id || null,
      })
      .select()
      .single();

    if (error || !data) {
      throw error || new Error('Failed to create draft');
    }

    await writeAuditLog('create_draft', data.id, {
      name,
      version: nextVersion,
    });

    return {
      id: data.id,
      version: data.version,
      name: data.name,
      status: data.status as TreeStatus,
      tree: newTree,
      created_by: data.created_by,
      published_at: data.published_at,
      created_at: data.created_at,
      updated_at: data.updated_at,
      author_name: user.user?.email || 'Admin',
      node_count: Object.keys(newTree.nodes).length,
    };
  } catch (err) {
    console.error('Error creating draft on Supabase:', err);
    throw err;
  }
}

/**
 * Duplicates an existing tree into a new draft version.
 */
export async function duplicateTree(sourceId: string): Promise<QuestionTreeRecord> {
  const source = await getTree(sourceId);
  if (!source) {
    throw new Error(`Tree ${sourceId} not found`);
  }

  const newName = `${source.name} (Copy)`;
  return createDraft(newName, source.tree);
}

/**
 * Publishes a tree version by calling DB function publish_tree(id).
 * In mock mode: archives any existing published tree and marks target as published.
 */
export async function publishTree(id: string): Promise<QuestionTreeRecord> {
  const now = new Date().toISOString();

  if (isMockMode()) {
    const trees = getStoredMockTrees();
    const target = trees.find((t) => t.id === id);
    if (!target) {
      throw new Error(`Tree ${id} not found`);
    }

    // Archive previous published
    trees.forEach((t) => {
      if (t.status === 'published') {
        t.status = 'archived';
        t.updated_at = now;
      }
    });

    // Publish target
    target.status = 'published';
    target.published_at = now;
    target.updated_at = now;
    saveStoredMockTrees(trees);

    await writeAuditLog('publish_tree', id, {
      version: target.version,
      name: target.name,
      published_at: now,
    });

    return target;
  }

  try {
    const supabase = createClient();
    // CONTRACT §4 & §7: DB function publish_tree(target_tree_id)
    const { data, error } = await supabase.rpc('publish_tree', {
      target_tree_id: id,
    });

    if (error) {
      console.error('Error in publish_tree RPC:', error);
      throw error;
    }

    const updated = data as any;
    return {
      id: updated.id,
      version: updated.version,
      name: updated.name,
      status: updated.status as TreeStatus,
      tree: updated.tree as QuestionTree,
      created_by: updated.created_by,
      published_at: updated.published_at,
      created_at: updated.created_at,
      updated_at: updated.updated_at,
      node_count: Object.keys((updated.tree as QuestionTree)?.nodes || {}).length,
    };
  } catch (err) {
    console.error('Exception calling publish_tree:', err);
    throw err;
  }
}

/**
 * Archives a tree version.
 */
export async function archiveTree(id: string): Promise<QuestionTreeRecord> {
  const now = new Date().toISOString();

  if (isMockMode()) {
    const trees = getStoredMockTrees();
    const target = trees.find((t) => t.id === id);
    if (!target) throw new Error(`Tree ${id} not found`);

    target.status = 'archived';
    target.updated_at = now;
    saveStoredMockTrees(trees);

    await writeAuditLog('archive_tree', id, {
      version: target.version,
    });

    return target;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('question_trees')
      .update({
        status: 'archived',
        updated_at: now,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    await writeAuditLog('archive_tree', id, {
      status: 'archived',
    });

    return {
      id: data.id,
      version: data.version,
      name: data.name,
      status: 'archived',
      tree: data.tree as QuestionTree,
      created_by: data.created_by,
      published_at: data.published_at,
      created_at: data.created_at,
      updated_at: data.updated_at,
      node_count: Object.keys((data.tree as QuestionTree)?.nodes || {}).length,
    };
  } catch (err) {
    console.error('Error archiving tree:', err);
    throw err;
  }
}

/**
 * Fetches the medical symptoms catalog for autocomplete and validation.
 */
export async function fetchSymptoms(): Promise<SymptomCatalogItem[]> {
  if (isMockMode()) {
    return MOCK_SYMPTOMS;
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('symptoms')
      .select('tag, name_en, name_bn, body_area, is_sensitive')
      .order('tag', { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn('Supabase fetchSymptoms empty, using mock catalog:', error);
      return MOCK_SYMPTOMS;
    }

    return data.map((d: any) => ({
      tag: d.tag,
      name_en: d.name_en,
      name_bn: d.name_bn,
      body_area: d.body_area || undefined,
      is_sensitive: Boolean(d.is_sensitive),
    }));
  } catch {
    return MOCK_SYMPTOMS;
  }
}

/**
 * Writes an administrative audit log row.
 */
export async function writeAuditLog(
  action: string,
  entityId: string,
  diff: Record<string, unknown>
): Promise<void> {
  if (isMockMode()) {
    return;
  }

  try {
    const supabase = createClient();
    const { data: user } = await supabase.auth.getUser();

    await supabase.from('audit_logs').insert({
      actor_id: user.user?.id || null,
      action,
      entity: 'question_tree',
      entity_id: entityId,
      diff: diff as any,
    });
  } catch (err) {
    console.warn('Failed to write audit_log:', err);
  }
}
