// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect } from 'vitest';
import { validateQuestionTree, diffQuestionTrees } from './validation';
import { QuestionTree } from './types';

const validTree: QuestionTree = {
  schema: 1,
  start: 'q_safety',
  nodes: {
    q_safety: {
      type: 'single_choice',
      safety: true,
      text: {
        en: 'Do you have severe chest pain?',
        bn: 'আপনার কি তীব্র বুকে ব্যথা হচ্ছে?',
      },
      options: [
        {
          id: 'opt_yes',
          label: { en: 'Yes', bn: 'হ্যাঁ' },
          symptoms: ['chest_pain'],
          next: 'q_sev',
        },
        {
          id: 'opt_no',
          label: { en: 'No', bn: 'না' },
          absent_symptoms: ['chest_pain'],
          next: 'q_main',
        },
        {
          id: 'opt_ns',
          label: { en: 'Not sure', bn: 'নিশ্চিত না' },
          next: 'q_main',
          not_sure: true,
        },
      ],
    },
    q_sev: {
      type: 'scale',
      text: { en: 'Rate your pain', bn: 'ব্যথার মাত্রা বলুন' },
      min: 1,
      max: 10,
      context_key: 'chest_pain',
      next: 'q_end',
    },
    q_main: {
      type: 'single_choice',
      text: { en: 'What is bothering you?', bn: 'আপনার কী সমস্যা হচ্ছে?' },
      options: [
        {
          id: 'opt_fever',
          label: { en: 'Fever', bn: 'জ্বর' },
          symptoms: ['high_fever'],
          next: 'q_dur',
        },
        {
          id: 'opt_ns2',
          label: { en: 'Not sure', bn: 'নিশ্চিত না' },
          next: 'q_end',
          not_sure: true,
        },
      ],
    },
    q_dur: {
      type: 'duration',
      text: { en: 'How long?', bn: 'কতদিন যাবৎ?' },
      context_key: 'high_fever',
      options: [
        { id: 'opt_1d', label: { en: '1 day', bn: '১ দিন' }, hours: 24 },
        { id: 'opt_3d', label: { en: '3 days', bn: '৩ দিন' }, hours: 72 },
      ],
      next: 'q_end',
    },
    q_end: {
      type: 'end',
    },
  },
};

describe('validateQuestionTree', () => {
  it('validates a correct tree with zero errors', () => {
    const catalog = new Set(['chest_pain', 'high_fever']);
    const res = validateQuestionTree(validTree, catalog);
    expect(res.valid).toBe(true);
    expect(res.errorCount).toBe(0);
    expect(res.stats.totalNodes).toBe(5);
    expect(res.stats.choiceNodes).toBe(2);
    expect(res.stats.scaleNodes).toBe(1);
    expect(res.stats.durationNodes).toBe(1);
    expect(res.stats.endNodes).toBe(1);
  });

  it('fails if schema version is incorrect', () => {
    const bad = { ...validTree, schema: 2 as unknown as 1 };
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'SCHEMA_VERSION')).toBe(true);
  });

  it('fails if start node does not exist', () => {
    const bad = { ...validTree, start: 'non_existent_node' };
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'START_NODE_NOT_FOUND')).toBe(true);
  });

  it('fails if an option targets a missing node', () => {
    const bad: QuestionTree = JSON.parse(JSON.stringify(validTree));
    (bad.nodes.q_main as any).options[0].next = 'ghost_node';
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'TARGET_NOT_FOUND')).toBe(true);
  });

  it('detects dead ends (cannot reach end)', () => {
    const bad: QuestionTree = JSON.parse(JSON.stringify(validTree));
    delete bad.nodes.q_end;
    (bad.nodes.q_sev as any).next = 'q_main'; // loop without end
    (bad.nodes.q_dur as any).next = 'q_main';
    (bad.nodes.q_main as any).options[1].next = 'q_sev';
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'DEAD_END')).toBe(true);
  });

  it('detects infinite cycles without exit as errors', () => {
    const bad: QuestionTree = JSON.parse(JSON.stringify(validTree));
    // create a tight loop without exit: q_dur -> q_sev -> q_dur
    (bad.nodes.q_dur as any).next = 'q_sev';
    (bad.nodes.q_sev as any).next = 'q_dur';
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'CYCLE_FORBIDDEN')).toBe(true);
  });

  it('flags looping hub branches with exit as warnings', () => {
    const looping: QuestionTree = JSON.parse(JSON.stringify(validTree));
    // q_dur loops back to q_main, but q_main can exit to q_end via not_sure
    (looping.nodes.q_dur as any).next = 'q_main';
    const res = validateQuestionTree(looping);
    expect(res.issues.some((i) => i.rule === 'CYCLE_WARNING')).toBe(true);
  });

  it('requires a Not-sure option on choice nodes', () => {
    const bad: QuestionTree = JSON.parse(JSON.stringify(validTree));
    // Remove not_sure option
    (bad.nodes.q_main as any).options = [
      { id: 'opt_fever', label: { en: 'Fever', bn: 'জ্বর' }, next: 'q_end' },
    ];
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'NOT_SURE_OPTION_MISSING')).toBe(true);
  });

  it('enforces bilingual text for nodes and options', () => {
    const bad: QuestionTree = JSON.parse(JSON.stringify(validTree));
    (bad.nodes.q_sev as any).text.bn = ''; // missing bn
    const res = validateQuestionTree(bad);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'I18N_TEXT_MISSING')).toBe(true);
  });

  it('flags unknown symptoms against catalog', () => {
    const catalog = new Set(['chest_pain']); // missing high_fever
    const res = validateQuestionTree(validTree, catalog);
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.rule === 'UNKNOWN_SYMPTOM_TAG')).toBe(true);
  });

  it('warns when unreachable orphan nodes exist', () => {
    const withOrphan: QuestionTree = JSON.parse(JSON.stringify(validTree));
    withOrphan.nodes.q_orphan = {
      type: 'end',
    };
    const res = validateQuestionTree(withOrphan);
    expect(res.issues.some((i) => i.rule === 'UNREACHABLE_NODE')).toBe(true);
  });

  it('validates the production question_tree_v1.json structure without fatal dead-ends or cycles', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const v1Path = path.resolve(__dirname, '../../../../../data/trees/question_tree_v1.json');
    if (fs.existsSync(v1Path)) {
      const v1Tree: QuestionTree = JSON.parse(fs.readFileSync(v1Path, 'utf8'));
      const res = validateQuestionTree(v1Tree);
      expect(res.stats.totalNodes).toBeGreaterThan(10);
      expect(res.issues.filter((i) => i.rule === 'CYCLE_FORBIDDEN')).toHaveLength(0);
      expect(res.issues.filter((i) => i.rule === 'DEAD_END')).toHaveLength(0);
      expect(res.valid).toBe(true);
    }
  });
});

describe('diffQuestionTrees', () => {
  it('correctly reports additions, modifications, and deletions', () => {
    const modifiedTree: QuestionTree = JSON.parse(JSON.stringify(validTree));
    // Modify one node
    (modifiedTree.nodes.q_sev as any).max = 5;
    // Add one node
    modifiedTree.nodes.q_extra = { type: 'end' };
    // Remove one node
    delete modifiedTree.nodes.q_dur;
    (modifiedTree.nodes.q_main as any).options[0].next = 'q_end';

    const diff = diffQuestionTrees(validTree, modifiedTree);
    expect(diff.addedNodes).toContain('q_extra');
    expect(diff.removedNodes).toContain('q_dur');
    expect(diff.modifiedNodes).toContain('q_sev');
    expect(diff.modifiedNodes).toContain('q_main');
    expect(diff.totalChanges).toBe(4);
  });
});
