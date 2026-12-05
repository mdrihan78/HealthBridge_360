import { QuestionTree, QuestionNode } from '../types';

export interface AnswerPayloadItem {
  node_id: string;
  option_ids?: string[];
  value?: number;
}

export interface DerivationOutput {
  symptoms: string[];
  absent: string[];
  symptom_context: Record<string, { severity?: number; duration_hours?: number }>;
}

export interface SimulationHistoryStep {
  nodeId: string;
  node: QuestionNode;
  answer?: AnswerPayloadItem;
}

/**
 * Pure tree walker that resolves the next node ID given a question and patient answer.
 */
export function getNextNodeId(
  node: QuestionNode,
  answer?: { option_ids?: string[]; value?: number }
): string | null {
  if (!node) return null;

  switch (node.type) {
    case 'single_choice': {
      if (!answer?.option_ids || answer.option_ids.length === 0) return null;
      const selectedId = answer.option_ids[0];
      const opt = node.options.find((o) => o.id === selectedId);
      return opt?.next || null;
    }

    case 'multi_choice': {
      // Check if specific option redirects or default node.next
      if (answer?.option_ids && answer.option_ids.length > 0) {
        for (const optId of answer.option_ids) {
          const opt = node.options.find((o) => o.id === optId);
          if (opt?.next) return opt.next;
        }
      }
      return node.next || null;
    }

    case 'scale': {
      return node.next || null;
    }

    case 'duration': {
      return node.next || null;
    }

    case 'end': {
      return null;
    }

    default:
      return null;
  }
}

/**
 * Pure derivation engine matching CONTRACT §6:
 * symptoms = union of selected options' symptoms
 * absent = union of absent_symptoms
 * symptom_context[context_key] = {severity?, duration_hours?}
 */
export function deriveInterviewOutput(
  tree: QuestionTree,
  answers: AnswerPayloadItem[]
): DerivationOutput {
  const symptomsSet = new Set<string>();
  const absentSet = new Set<string>();
  const symptomContext: Record<string, { severity?: number; duration_hours?: number }> = {};

  const nodes = tree.nodes || {};

  for (const item of answers) {
    const node = nodes[item.node_id];
    if (!node) continue;

    switch (node.type) {
      case 'single_choice': {
        const optIds = item.option_ids || [];
        for (const optId of optIds) {
          const opt = node.options.find((o) => o.id === optId);
          if (opt) {
            (opt.symptoms || []).forEach((s) => symptomsSet.add(s));
            (opt.absent_symptoms || []).forEach((a) => absentSet.add(a));
          }
        }
        break;
      }

      case 'multi_choice': {
        const optIds = item.option_ids || [];
        for (const optId of optIds) {
          const opt = node.options.find((o) => o.id === optId);
          if (opt) {
            (opt.symptoms || []).forEach((s) => symptomsSet.add(s));
            (opt.absent_symptoms || []).forEach((a) => absentSet.add(a));
          }
        }
        break;
      }

      case 'scale': {
        if (node.context_key && typeof item.value === 'number') {
          const key = node.context_key;
          symptomContext[key] = {
            ...(symptomContext[key] || {}),
            severity: item.value,
          };
        }
        break;
      }

      case 'duration': {
        if (node.context_key && item.option_ids && item.option_ids.length > 0) {
          const optId = item.option_ids[0];
          const opt = node.options.find((o) => o.id === optId);
          if (opt && typeof opt.hours === 'number') {
            const key = node.context_key;
            symptomContext[key] = {
              ...(symptomContext[key] || {}),
              duration_hours: opt.hours,
            };
          }
        }
        break;
      }

      case 'end':
        break;
    }
  }

  // Symptoms present remove any contradicting absent symptoms
  const finalAbsent = Array.from(absentSet).filter((s) => !symptomsSet.has(s));

  return {
    symptoms: Array.from(symptomsSet),
    absent: finalAbsent,
    symptom_context: symptomContext,
  };
}
