import type {
  AnswerItem,
  DerivedSymptomData,
  QuestionNode,
  QuestionTree,
  SymptomContextDetail,
} from "../types";

/**
 * Derives present symptoms, absent symptoms, and contextual details (severity, duration)
 * from the list of answers according to CONTRACT §6.
 */
export function deriveSymptomData(
  tree: QuestionTree,
  answers: AnswerItem[]
): DerivedSymptomData {
  const symptomsSet = new Set<string>();
  const absentSet = new Set<string>();
  const symptomContext: Record<string, SymptomContextDetail> = {};

  for (const answer of answers) {
    if (!answer || !answer.node_id) continue;

    // Handle synthetic follow-up nodes: "followup:<tag>"
    if (answer.node_id.startsWith("followup:")) {
      const tag = answer.node_id.replace(/^followup:/, "").trim();
      const choice = answer.option_ids?.[0];
      if (tag) {
        if (choice === "yes") {
          symptomsSet.add(tag);
          absentSet.delete(tag);
        } else if (choice === "no") {
          absentSet.add(tag);
          symptomsSet.delete(tag);
        }
      }
      continue;
    }

    // Ignore free note or other custom synthetic nodes
    if (answer.node_id === "free_note") {
      continue;
    }

    const node: QuestionNode | undefined = tree.nodes[answer.node_id];
    if (!node) continue;

    if (node.type === "single_choice" || node.type === "duration") {
      const selectedOptionId = answer.option_ids?.[0];
      if (selectedOptionId && node.options) {
        const option = node.options.find((opt) => opt.id === selectedOptionId);
        if (option) {
          if (option.symptoms && Array.isArray(option.symptoms)) {
            for (const sym of option.symptoms) {
              if (sym) {
                symptomsSet.add(sym);
                absentSet.delete(sym);
              }
            }
          }
          if (option.absent_symptoms && Array.isArray(option.absent_symptoms)) {
            for (const abs of option.absent_symptoms) {
              if (abs) {
                absentSet.add(abs);
                symptomsSet.delete(abs);
              }
            }
          }
          if (node.type === "duration" && node.context_key && typeof option.hours === "number") {
            const key = node.context_key;
            symptomContext[key] = {
              ...symptomContext[key],
              duration_hours: option.hours,
            };
          }
        }
      }
    } else if (node.type === "multi_choice") {
      if (answer.option_ids && Array.isArray(answer.option_ids) && node.options) {
        for (const optId of answer.option_ids) {
          const option = node.options.find((opt) => opt.id === optId);
          if (option) {
            if (option.symptoms && Array.isArray(option.symptoms)) {
              for (const sym of option.symptoms) {
                if (sym) {
                  symptomsSet.add(sym);
                  absentSet.delete(sym);
                }
              }
            }
            if (option.absent_symptoms && Array.isArray(option.absent_symptoms)) {
              for (const abs of option.absent_symptoms) {
                if (abs) {
                  absentSet.add(abs);
                  symptomsSet.delete(abs);
                }
              }
            }
          }
        }
      }
    } else if (node.type === "scale") {
      if (node.context_key && typeof answer.value === "number") {
        const key = node.context_key;
        symptomContext[key] = {
          ...symptomContext[key],
          severity: answer.value,
        };
      }
    }
  }

  return {
    symptoms: Array.from(symptomsSet),
    absent: Array.from(absentSet),
    symptom_context: symptomContext,
  };
}

/**
 * Determines the next node ID given a question node and the answer provided.
 * Includes loop detection against the visited nodes history.
 */
export function getNextNodeId(
  nodeId: string,
  node: QuestionNode,
  answer: AnswerItem,
  visitedHistory: string[] = []
): string | null {
  if (node.type === "end") {
    return null;
  }

  let nextId: string | undefined;

  if (node.type === "single_choice" || node.type === "duration") {
    const selectedOptionId = answer.option_ids?.[0];
    if (selectedOptionId && node.options) {
      const option = node.options.find((opt) => opt.id === selectedOptionId);
      if (option && option.next) {
        nextId = option.next;
      }
    }
  }

  // Fallback to node-level next if option didn't specify next or for multi_choice/scale
  if (!nextId) {
    nextId = node.next;
  }

  if (!nextId) {
    return null;
  }

  // Loop guard: if the proposed next node has already been visited in the current path,
  // do not cycle infinitely; return null or abort to end.
  if (visitedHistory.includes(nextId)) {
    return null;
  }

  return nextId;
}

/**
 * Precomputes or estimates the shortest distance from each node to any "end" node.
 * Uses Breadth-First Search (BFS) backwards or forward to ensure accurate progress estimation.
 */
export function computeNodeDepths(tree: QuestionTree): Record<string, number> {
  const depths: Record<string, number> = {};
  const nodes = tree.nodes;
  if (!nodes) return depths;

  // Build adjacency graph
  const adj: Record<string, string[]> = {};
  const endNodes: string[] = [];

  for (const [id, node] of Object.entries(nodes)) {
    adj[id] = [];
    if (node.type === "end") {
      endNodes.push(id);
      depths[id] = 0;
      continue;
    }

    if (node.next) {
      adj[id].push(node.next);
    }
    if (node.options) {
      for (const opt of node.options) {
        if (opt.next && !adj[id].includes(opt.next)) {
          adj[id].push(opt.next);
        }
      }
    }
  }

  // For nodes without explicit edges or when end is reached
  // Simple BFS forward from each node to find shortest distance to an end node
  for (const startId of Object.keys(nodes)) {
    if (nodes[startId]?.type === "end") {
      depths[startId] = 0;
      continue;
    }

    const queue: Array<{ id: string; dist: number }> = [{ id: startId, dist: 0 }];
    const visited = new Set<string>([startId]);
    let foundDist = 6; // fallback default depth

    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentNode = nodes[current.id];

      if (!currentNode || currentNode.type === "end") {
        foundDist = current.dist;
        break;
      }

      const neighbors = adj[current.id] || [];
      if (neighbors.length === 0) {
        foundDist = current.dist + 1;
        break;
      }

      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push({ id: next, dist: current.dist + 1 });
        }
      }
    }

    depths[startId] = foundDist;
  }

  return depths;
}

/**
 * Calculates a smooth, monotonic progress percentage.
 * Never jumps backwards even if a user takes an alternate path or Back is pressed.
 */
export function calculateProgress(
  stepIndex: number,
  remainingDepth: number,
  currentMaxProgress: number
): number {
  const estimatedTotal = Math.max(stepIndex + remainingDepth, 1);
  const rawProgress = Math.min(95, Math.max(5, Math.round((stepIndex / estimatedTotal) * 100)));
  return Math.max(currentMaxProgress, rawProgress);
}
