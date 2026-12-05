// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { getNextNodeId, deriveInterviewOutput } from './tree-walker';
import { QuestionTree } from '../types';

const testTree: QuestionTree = {
  schema: 1,
  start: 'q_main',
  nodes: {
    q_main: {
      type: 'single_choice',
      text: { en: 'Main problem', bn: 'প্রধান সমস্যা' },
      options: [
        {
          id: 'opt_cough',
          label: { en: 'Cough', bn: 'কাশি' },
          symptoms: ['cough'],
          absent_symptoms: ['runny_nose'],
          next: 'q_sev',
        },
        {
          id: 'opt_ns',
          label: { en: 'Not sure', bn: 'নিশ্চিত না' },
          not_sure: true,
          next: 'q_end',
        },
      ],
    },
    q_sev: {
      type: 'scale',
      text: { en: 'Severity', bn: 'তীব্রতা' },
      min: 1,
      max: 10,
      context_key: 'cough',
      next: 'q_dur',
    },
    q_dur: {
      type: 'duration',
      text: { en: 'Duration', bn: 'স্থায়িত্বকাল' },
      context_key: 'cough',
      options: [
        { id: 'opt_short', label: { en: 'Short', bn: 'কম' }, hours: 12 },
        { id: 'opt_long', label: { en: 'Long', bn: 'বেশি' }, hours: 72 },
      ],
      next: 'q_multi',
    },
    q_multi: {
      type: 'multi_choice',
      text: { en: 'Other signs', bn: 'অন্যান্য লক্ষণ' },
      options: [
        {
          id: 'opt_chills',
          label: { en: 'Chills', bn: 'শীত লাগা' },
          symptoms: ['chills'],
        },
        {
          id: 'opt_fever',
          label: { en: 'Fever', bn: 'জ্বর' },
          symptoms: ['mild_fever'],
        },
      ],
      next: 'q_end',
    },
    q_end: {
      type: 'end',
    },
  },
};

describe('tree-walker', () => {
  it('correctly transitions through single_choice, scale, duration, and multi_choice', () => {
    // 1. First step
    const next1 = getNextNodeId(testTree.nodes.q_main, { option_ids: ['opt_cough'] });
    expect(next1).toBe('q_sev');

    // 2. Scale step
    const next2 = getNextNodeId(testTree.nodes.q_sev, { value: 7 });
    expect(next2).toBe('q_dur');

    // 3. Duration step
    const next3 = getNextNodeId(testTree.nodes.q_dur, { option_ids: ['opt_long'] });
    expect(next3).toBe('q_multi');

    // 4. Multi choice step
    const next4 = getNextNodeId(testTree.nodes.q_multi, { option_ids: ['opt_chills', 'opt_fever'] });
    expect(next4).toBe('q_end');
  });

  it('accurately derives symptoms, absent symptoms, and symptom_context', () => {
    const answers = [
      { node_id: 'q_main', option_ids: ['opt_cough'] },
      { node_id: 'q_sev', value: 8 },
      { node_id: 'q_dur', option_ids: ['opt_long'] },
      { node_id: 'q_multi', option_ids: ['opt_chills', 'opt_fever'] },
    ];

    const result = deriveInterviewOutput(testTree, answers);

    expect(result.symptoms).toEqual(expect.arrayContaining(['cough', 'chills', 'mild_fever']));
    expect(result.absent).toContain('runny_nose');
    expect(result.symptom_context.cough).toEqual({
      severity: 8,
      duration_hours: 72,
    });
  });
});
