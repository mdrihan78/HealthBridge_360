import {
  QuestionTree,
  QuestionNode,
  ValidationIssue,
  ValidationResult,
  ValidationStats,
  TreeDiffSummary,
  SymptomCatalogItem,
} from './types';

/**
 * Validates a QuestionTree against CONTRACT §6 and clinical safety constraints.
 * Pure TypeScript, fast and thorough.
 */
export function validateQuestionTree(
  tree: QuestionTree,
  symptomCatalog?: Set<string> | SymptomCatalogItem[]
): ValidationResult {
  const issues: ValidationIssue[] = [];

  const catalogSet: Set<string> | null = symptomCatalog
    ? symptomCatalog instanceof Set
      ? symptomCatalog
      : new Set(symptomCatalog.map((s) => s.tag))
    : null;

  // 1. Schema Check
  if (!tree || typeof tree !== 'object') {
    issues.push({
      id: 'schema-invalid-object',
      severity: 'error',
      rule: 'SCHEMA_INVALID',
      message: {
        en: 'Question tree is not a valid JSON object',
        bn: 'প্রশ্নমালা ট্রি একটি সঠিক JSON অবজেক্ট নয়',
      },
    });
    return buildResult(issues, createEmptyStats());
  }

  if (tree.schema !== 1) {
    issues.push({
      id: 'schema-version-mismatch',
      severity: 'error',
      rule: 'SCHEMA_VERSION',
      message: {
        en: `Expected schema version 1, got ${String(tree.schema)}`,
        bn: `প্রত্যাশিত স্কিমা সংস্করণ ১, কিন্তু পাওয়া গেছে ${String(tree.schema)}`,
      },
    });
  }

  if (!tree.start || typeof tree.start !== 'string') {
    issues.push({
      id: 'start-node-missing-id',
      severity: 'error',
      rule: 'START_REQUIRED',
      message: {
        en: 'Tree must define a valid "start" node id',
        bn: 'ট্রিতে একটি বৈধ "start" নোড আইডি নির্দিষ্ট করতে হবে',
      },
    });
  }

  const nodes = tree.nodes || {};
  const nodeKeys = Object.keys(nodes);

  if (nodeKeys.length === 0) {
    issues.push({
      id: 'no-nodes',
      severity: 'error',
      rule: 'EMPTY_TREE',
      message: {
        en: 'Question tree has no nodes',
        bn: 'প্রশ্নমালা ট্রিতে কোনো নোড নেই',
      },
    });
    return buildResult(issues, createEmptyStats());
  }

  // 2. Start node exists
  if (tree.start && !nodes[tree.start]) {
    issues.push({
      id: 'start-node-not-found',
      nodeId: tree.start,
      severity: 'error',
      rule: 'START_NODE_NOT_FOUND',
      message: {
        en: `Start node "${tree.start}" does not exist in nodes dictionary`,
        bn: `শুরু নোড "${tree.start}" নোড তালিকায় খুঁজে পাওয়া যায়নি`,
      },
    });
  }

  // Stats counters
  let choiceCount = 0;
  let scaleCount = 0;
  let durationCount = 0;
  let endCount = 0;
  const recordedSymptomTags = new Set<string>();

  // Build adjacency graph for graph theory checks (cycles, reachability, depth)
  // adjacency: node -> Set of target nodes
  const adjacency: Record<string, Set<string>> = {};
  for (const key of nodeKeys) {
    adjacency[key] = new Set<string>();
  }

  // Node-by-node validation
  for (const nodeId of nodeKeys) {
    const node = nodes[nodeId];
    if (!node || typeof node !== 'object') {
      issues.push({
        id: `node-invalid-${nodeId}`,
        nodeId,
        severity: 'error',
        rule: 'NODE_MALFORMED',
        message: {
          en: `Node "${nodeId}" is malformed or null`,
          bn: `নোড "${nodeId}" বিকৃত বা নাল`,
        },
      });
      continue;
    }

    // 8. bn + en text present on every non-end node
    if (node.type !== 'end') {
      if (!node.text?.en?.trim() || !node.text?.bn?.trim()) {
        issues.push({
          id: `text-missing-${nodeId}`,
          nodeId,
          field: 'text',
          severity: 'error',
          rule: 'I18N_TEXT_MISSING',
          message: {
            en: `Node "${nodeId}" is missing English or Bangla text`,
            bn: `নোড "${nodeId}"-এ ইংরেজি অথবা বাংলা বিবরণ দেওয়া হয়নি`,
          },
        });
      }
    }

    switch (node.type) {
      case 'single_choice': {
        choiceCount++;
        const options = node.options || [];
        if (!Array.isArray(options) || options.length === 0) {
          issues.push({
            id: `options-empty-${nodeId}`,
            nodeId,
            field: 'options',
            severity: 'error',
            rule: 'NO_OPTIONS',
            message: {
              en: `Single choice question "${nodeId}" must have at least one option`,
              bn: `একক পছন্দ প্রশ্ন "${nodeId}"-এ অন্তত একটি বিকল্প থাকতে হবে`,
            },
          });
        } else {
          // 7. Every choice node has a Not-sure option
          const hasNotSure = options.some((opt) => opt.not_sure === true);
          if (!hasNotSure) {
            issues.push({
              id: `not-sure-missing-${nodeId}`,
              nodeId,
              field: 'options',
              severity: 'error',
              rule: 'NOT_SURE_OPTION_MISSING',
              message: {
                en: `Question "${nodeId}" must have a "Not sure" (not_sure: true) option`,
                bn: `প্রশ্ন "${nodeId}"-এ অবশ্যই একটি "নিশ্চিত নই" বিকল্প (not_sure: true) থাকতে হবে`,
              },
            });
          }

          options.forEach((opt, idx) => {
            // Check option label
            if (!opt.label?.en?.trim() || !opt.label?.bn?.trim()) {
              issues.push({
                id: `opt-label-missing-${nodeId}-${opt.id || idx}`,
                nodeId,
                field: `options[${idx}].label`,
                severity: 'error',
                rule: 'I18N_OPTION_LABEL_MISSING',
                message: {
                  en: `Option "${opt.id || idx}" in node "${nodeId}" is missing English or Bangla label`,
                  bn: `নোড "${nodeId}"-এর বিকল্প "${opt.id || idx}"-এ ইংরেজি বা বাংলা লেবেল নেই`,
                },
              });
            }

            // Target exists
            if (opt.next) {
              adjacency[nodeId]?.add(opt.next);
              if (!nodes[opt.next]) {
                issues.push({
                  id: `target-not-found-${nodeId}-${opt.next}`,
                  nodeId,
                  field: `options[${idx}].next`,
                  severity: 'error',
                  rule: 'TARGET_NOT_FOUND',
                  message: {
                    en: `Option "${opt.id}" points to non-existent node "${opt.next}"`,
                    bn: `বিকল্প "${opt.id}" এমন নোডে নির্দেশ করছে যা নেই: "${opt.next}"`,
                  },
                });
              }
            } else {
              issues.push({
                id: `opt-next-missing-${nodeId}-${opt.id || idx}`,
                nodeId,
                field: `options[${idx}].next`,
                severity: 'error',
                rule: 'TARGET_MISSING',
                message: {
                  en: `Option "${opt.id || idx}" in node "${nodeId}" is missing a "next" target`,
                  bn: `নোড "${nodeId}"-এর বিকল্প "${opt.id || idx}"-এ পরবর্তী লক্ষ্য "next" নির্দিষ্ট নেই`,
                },
              });
            }

            // Symptoms check
            (opt.symptoms || []).forEach((tag) => {
              recordedSymptomTags.add(tag);
              if (catalogSet && !catalogSet.has(tag)) {
                issues.push({
                  id: `symptom-tag-unknown-${nodeId}-${tag}`,
                  nodeId,
                  field: `options[${idx}].symptoms`,
                  severity: 'error',
                  rule: 'UNKNOWN_SYMPTOM_TAG',
                  message: {
                    en: `Symptom tag "${tag}" does not exist in symptoms catalog`,
                    bn: `লক্ষণ ট্যাগ "${tag}" লক্ষণ ক্যাটালগে নেই`,
                  },
                });
              }
            });

            // Absent symptoms check
            (opt.absent_symptoms || []).forEach((tag) => {
              recordedSymptomTags.add(tag);
              if (catalogSet && !catalogSet.has(tag)) {
                issues.push({
                  id: `absent-symptom-tag-unknown-${nodeId}-${tag}`,
                  nodeId,
                  field: `options[${idx}].absent_symptoms`,
                  severity: 'error',
                  rule: 'UNKNOWN_SYMPTOM_TAG',
                  message: {
                    en: `Absent symptom tag "${tag}" does not exist in symptoms catalog`,
                    bn: `অনুপস্থিত লক্ষণ ট্যাগ "${tag}" লক্ষণ ক্যাটালগে নেই`,
                  },
                });
              }
            });
          });
        }
        break;
      }

      case 'multi_choice': {
        choiceCount++;
        const options = node.options || [];
        if (!Array.isArray(options) || options.length === 0) {
          issues.push({
            id: `options-empty-${nodeId}`,
            nodeId,
            field: 'options',
            severity: 'error',
            rule: 'NO_OPTIONS',
            message: {
              en: `Multi choice question "${nodeId}" must have at least one option`,
              bn: `বহুনির্বাচনী প্রশ্ন "${nodeId}"-এ অন্তত একটি বিকল্প থাকতে হবে`,
            },
          });
        }

        options.forEach((opt, idx) => {
          if (!opt.label?.en?.trim() || !opt.label?.bn?.trim()) {
            issues.push({
              id: `opt-label-missing-${nodeId}-${opt.id || idx}`,
              nodeId,
              field: `options[${idx}].label`,
              severity: 'error',
              rule: 'I18N_OPTION_LABEL_MISSING',
              message: {
                en: `Option "${opt.id || idx}" in node "${nodeId}" is missing English or Bangla label`,
                bn: `নোড "${nodeId}"-এর বিকল্প "${opt.id || idx}"-এ ইংরেজি বা বাংলা লেবেল নেই`,
              },
            });
          }
          if (opt.next) {
            adjacency[nodeId]?.add(opt.next);
            if (!nodes[opt.next]) {
              issues.push({
                id: `target-not-found-${nodeId}-${opt.next}`,
                nodeId,
                severity: 'error',
                rule: 'TARGET_NOT_FOUND',
                message: {
                  en: `Option "${opt.id}" points to non-existent node "${opt.next}"`,
                  bn: `বিকল্প "${opt.id}" এমন নোডে নির্দেশ করছে যা নেই: "${opt.next}"`,
                },
              });
            }
          }
          (opt.symptoms || []).forEach((tag) => {
            recordedSymptomTags.add(tag);
            if (catalogSet && !catalogSet.has(tag)) {
              issues.push({
                id: `symptom-tag-unknown-${nodeId}-${tag}`,
                nodeId,
                field: `options[${idx}].symptoms`,
                severity: 'error',
                rule: 'UNKNOWN_SYMPTOM_TAG',
                message: {
                  en: `Symptom tag "${tag}" does not exist in symptoms catalog`,
                  bn: `লক্ষণ ট্যাগ "${tag}" লক্ষণ ক্যাটালগে নেই`,
                },
              });
            }
          });
        });

        if (node.next) {
          adjacency[nodeId]?.add(node.next);
          if (!nodes[node.next]) {
            issues.push({
              id: `target-not-found-${nodeId}-${node.next}`,
              nodeId,
              field: 'next',
              severity: 'error',
              rule: 'TARGET_NOT_FOUND',
              message: {
                en: `Multi-choice node "${nodeId}" points to non-existent node "${node.next}"`,
                bn: `বহুনির্বাচনী নোড "${nodeId}" নির্দেশিত নোড "${node.next}" খুঁজে পাওয়া যায়নি`,
              },
            });
          }
        } else if (!options.some((o) => o.next)) {
          issues.push({
            id: `multi-next-missing-${nodeId}`,
            nodeId,
            field: 'next',
            severity: 'error',
            rule: 'TARGET_MISSING',
            message: {
              en: `Multi-choice node "${nodeId}" must specify a default "next" target or per-option next targets`,
              bn: `বহুনির্বাচনী নোড "${nodeId}"-এ অবশ্যই ডিফল্ট "next" লক্ষ্য অথবা বিকল্প প্রতি লক্ষ্য থাকতে হবে`,
            },
          });
        }
        break;
      }

      case 'scale': {
        scaleCount++;
        if (typeof node.min !== 'number' || typeof node.max !== 'number' || node.min >= node.max) {
          issues.push({
            id: `scale-range-invalid-${nodeId}`,
            nodeId,
            field: 'min',
            severity: 'error',
            rule: 'SCALE_BOUNDS_INVALID',
            message: {
              en: `Scale node "${nodeId}" must have min < max`,
              bn: `স্কেল নোড "${nodeId}"-এ min এর মান max এর চেয়ে ছোট হতে হবে`,
            },
          });
        }
        if (!node.context_key?.trim()) {
          issues.push({
            id: `scale-context-key-missing-${nodeId}`,
            nodeId,
            field: 'context_key',
            severity: 'error',
            rule: 'CONTEXT_KEY_MISSING',
            message: {
              en: `Scale node "${nodeId}" must have a context_key (e.g. abdominal_pain)`,
              bn: `স্কেল নোড "${nodeId}"-এ context_key নির্দিষ্ট করা আবশ্যক`,
            },
          });
        }
        if (node.next) {
          adjacency[nodeId]?.add(node.next);
          if (!nodes[node.next]) {
            issues.push({
              id: `target-not-found-${nodeId}-${node.next}`,
              nodeId,
              field: 'next',
              severity: 'error',
              rule: 'TARGET_NOT_FOUND',
              message: {
                en: `Scale node "${nodeId}" points to non-existent node "${node.next}"`,
                bn: `স্কেল নোড "${nodeId}" এমন নোডে নির্দেশ করছে যা নেই: "${node.next}"`,
              },
            });
          }
        } else {
          issues.push({
            id: `scale-next-missing-${nodeId}`,
            nodeId,
            field: 'next',
            severity: 'error',
            rule: 'TARGET_MISSING',
            message: {
              en: `Scale node "${nodeId}" is missing a "next" target`,
              bn: `স্কেল নোড "${nodeId}"-এ পরবর্তী লক্ষ্য "next" নির্দিষ্ট নেই`,
            },
          });
        }
        break;
      }

      case 'duration': {
        durationCount++;
        if (!node.context_key?.trim()) {
          issues.push({
            id: `duration-context-key-missing-${nodeId}`,
            nodeId,
            field: 'context_key',
            severity: 'error',
            rule: 'CONTEXT_KEY_MISSING',
            message: {
              en: `Duration node "${nodeId}" must have a context_key`,
              bn: `স্থায়িত্বকাল নোড "${nodeId}"-এ context_key নির্দিষ্ট করা আবশ্যক`,
            },
          });
        }
        const options = node.options || [];
        if (!Array.isArray(options) || options.length === 0) {
          issues.push({
            id: `duration-options-empty-${nodeId}`,
            nodeId,
            field: 'options',
            severity: 'error',
            rule: 'NO_OPTIONS',
            message: {
              en: `Duration node "${nodeId}" must have at least one duration option`,
              bn: `স্থায়িত্বকাল নোড "${nodeId}"-এ অন্তত একটি সময়সীমার বিকল্প থাকতে হবে`,
            },
          });
        } else {
          options.forEach((opt, idx) => {
            if (!opt.label?.en?.trim() || !opt.label?.bn?.trim()) {
              issues.push({
                id: `dur-opt-label-missing-${nodeId}-${opt.id || idx}`,
                nodeId,
                field: `options[${idx}].label`,
                severity: 'error',
                rule: 'I18N_OPTION_LABEL_MISSING',
                message: {
                  en: `Duration option "${opt.id || idx}" in node "${nodeId}" is missing English or Bangla label`,
                  bn: `স্থায়িত্বকাল বিকল্প "${opt.id || idx}"-এ ইংরেজি বা বাংলা লেবেল নেই`,
                },
              });
            }
            if (typeof opt.hours !== 'number' || opt.hours <= 0) {
              issues.push({
                id: `dur-opt-hours-invalid-${nodeId}-${opt.id || idx}`,
                nodeId,
                field: `options[${idx}].hours`,
                severity: 'error',
                rule: 'HOURS_INVALID',
                message: {
                  en: `Duration option "${opt.id || idx}" must have a positive number of hours`,
                  bn: `স্থায়িত্বকাল বিকল্প "${opt.id || idx}"-এ hours এর মান ধনাত্মক সংখ্যা হতে হবে`,
                },
              });
            }
          });
        }
        if (node.next) {
          adjacency[nodeId]?.add(node.next);
          if (!nodes[node.next]) {
            issues.push({
              id: `target-not-found-${nodeId}-${node.next}`,
              nodeId,
              field: 'next',
              severity: 'error',
              rule: 'TARGET_NOT_FOUND',
              message: {
                en: `Duration node "${nodeId}" points to non-existent node "${node.next}"`,
                bn: `স্থায়িত্বকাল নোড "${nodeId}" এমন নোডে নির্দেশ করছে যা নেই: "${node.next}"`,
              },
            });
          }
        } else {
          issues.push({
            id: `dur-next-missing-${nodeId}`,
            nodeId,
            field: 'next',
            severity: 'error',
            rule: 'TARGET_MISSING',
            message: {
              en: `Duration node "${nodeId}" is missing a "next" target`,
              bn: `স্থায়িত্বকাল নোড "${nodeId}"-এ পরবর্তী লক্ষ্য "next" নির্দিষ্ট নেই`,
            },
          });
        }
        break;
      }

      case 'end': {
        endCount++;
        break;
      }

      default: {
        issues.push({
          id: `node-type-unknown-${nodeId}`,
          nodeId,
          severity: 'error',
          rule: 'UNKNOWN_NODE_TYPE',
          message: {
            en: `Node "${nodeId}" has unknown type "${(node as QuestionNode).type}"`,
            bn: `নোড "${nodeId}"-এর ধরন অচেনা: "${(node as QuestionNode).type}"`,
          },
        });
        break;
      }
    }
  }

  // 5. Reachability from Start
  const reachableFromStart = new Set<string>();
  if (tree.start && nodes[tree.start]) {
    const q = [tree.start];
    reachableFromStart.add(tree.start);
    while (q.length > 0) {
      const curr = q.shift()!;
      const neighbors = adjacency[curr] || new Set();
      for (const n of neighbors) {
        if (!reachableFromStart.has(n) && nodes[n]) {
          reachableFromStart.add(n);
          q.push(n);
        }
      }
    }
  }

  const unreachableNodes: string[] = [];
  for (const nodeId of nodeKeys) {
    if (!reachableFromStart.has(nodeId)) {
      unreachableNodes.push(nodeId);
      issues.push({
        id: `unreachable-node-${nodeId}`,
        nodeId,
        severity: 'warning',
        rule: 'UNREACHABLE_NODE',
        message: {
          en: `Node "${nodeId}" cannot be reached from start node "${tree.start}"`,
          bn: `নোড "${nodeId}"-এ শুরুর নোড "${tree.start}" থেকে পৌঁছানো যায় না (অনাথ নোড)`,
        },
      });
    }
  }

  // 4. Can reach End (dead-end detection)
  // Find all nodes that can reach at least one 'end' node.
  // Backwards traversal from all 'end' nodes:
  const reverseAdjacency: Record<string, Set<string>> = {};
  for (const key of nodeKeys) {
    reverseAdjacency[key] = new Set<string>();
  }
  for (const [src, targets] of Object.entries(adjacency)) {
    for (const tgt of targets) {
      if (reverseAdjacency[tgt]) {
        reverseAdjacency[tgt].add(src);
      }
    }
  }

  const canReachEnd = new Set<string>();
  const endQueue: string[] = [];
  for (const nodeId of nodeKeys) {
    if (nodes[nodeId]?.type === 'end') {
      canReachEnd.add(nodeId);
      endQueue.push(nodeId);
    }
  }

  while (endQueue.length > 0) {
    const curr = endQueue.shift()!;
    const predecessors = reverseAdjacency[curr] || new Set();
    for (const pred of predecessors) {
      if (!canReachEnd.has(pred)) {
        canReachEnd.add(pred);
        endQueue.push(pred);
      }
    }
  }

  const deadEndNodes: string[] = [];
  for (const nodeId of nodeKeys) {
    if (!canReachEnd.has(nodeId)) {
      deadEndNodes.push(nodeId);
      issues.push({
        id: `dead-end-${nodeId}`,
        nodeId,
        severity: 'error',
        rule: 'DEAD_END',
        message: {
          en: `Node "${nodeId}" cannot reach any "end" node (dead end)`,
          bn: `নোড "${nodeId}" কোনো সমাপ্তি (end) নোডে পৌঁছাতে পারে না (মৃত গলি)`,
        },
      });
    }
  }

  // 6. Cycle detection
  const cycles = detectCycles(adjacency);
  if (cycles.length > 0) {
    for (const cycle of cycles) {
      // Check if cycle has an exit node that can branch out to end
      const hasExit = cycle.some((nodeId) => {
        const neighbors = adjacency[nodeId] || new Set();
        for (const n of neighbors) {
          if (!cycle.includes(n) && canReachEnd.has(n)) {
            return true;
          }
        }
        return false;
      });

      if (!hasExit) {
        issues.push({
          id: `cycle-infinite-${cycle.join('->')}`,
          nodeId: cycle[0],
          severity: 'error',
          rule: 'CYCLE_FORBIDDEN',
          message: {
            en: `Infinite cycle detected with no exit: ${cycle.join(' → ')}. Cycles without an exit path are forbidden.`,
            bn: `কোনো প্রস্থান পথ ছাড়া অসীম চক্র ধরা পড়েছে: ${cycle.join(' → ')}। প্রস্থানবিহীন চক্র নিষিদ্ধ।`,
          },
        });
      } else {
        issues.push({
          id: `cycle-warning-${cycle.join('->')}`,
          nodeId: cycle[0],
          severity: 'warning',
          rule: 'CYCLE_WARNING',
          message: {
            en: `Loop detected: ${cycle.join(' → ')}. Ensure patient walker bounds repeat visits to avoid fatigue.`,
            bn: `পুনরাবৃত্তি চক্র পাওয়া গেছে: ${cycle.join(' → ')}। অসীম পুনরাবৃত্তি রোধে ইন্টারভিউ সীমাবদ্ধ রাখা আবশ্যক।`,
          },
        });
      }
    }
  }

  // 10. Safety nodes order check:
  // Safety nodes (safety: true) should come before non-safety nodes on every path.
  // If a path goes non-safety -> safety, issue a warning.
  if (tree.start && nodes[tree.start]) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const visitedSafetyCheck = new Set<string>();
    const safetyOrderViolations = new Set<string>();

    function checkSafetyOrder(currId: string, seenNonSafety: boolean, path: string[]) {
      const node = nodes[currId];
      if (!node) return;

      const isSafety = Boolean(node.safety);
      if (seenNonSafety && isSafety) {
        safetyOrderViolations.add(`${path[path.length - 1]} -> ${currId}`);
      }

      const nextSeenNonSafety = seenNonSafety || (!isSafety && node.type !== 'end');
      const neighbors = adjacency[currId] || new Set();
      for (const n of neighbors) {
        if (!path.includes(n) && path.length < 35) {
          checkSafetyOrder(n, nextSeenNonSafety, [...path, currId]);
        }
      }
    }

    checkSafetyOrder(tree.start, false, []);

    for (const v of safetyOrderViolations) {
      issues.push({
        id: `safety-order-${v}`,
        severity: 'warning',
        rule: 'SAFETY_AFTER_NON_SAFETY',
        message: {
          en: `Safety question appears after non-safety question (${v}). Emergency checks should come first.`,
          bn: `জরুরি সুরক্ষার প্রশ্নটি সাধারণ প্রশ্নের পরে পাওয়া গেছে (${v})। জরুরি প্রশ্ন শুরুতে রাখা উচিত।`,
        },
      });
    }
  }

  // 11. Max depth check (> 25)
  const maxDepth = computeMaxDepth(tree.start, adjacency, nodes);
  if (maxDepth > 25) {
    issues.push({
      id: 'max-depth-exceeded',
      severity: 'warning',
      rule: 'MAX_DEPTH_EXCEEDED',
      message: {
        en: `Tree maximum depth is ${maxDepth} nodes (recommended ≤ 25 to prevent interview fatigue)`,
        bn: `ট্রি-এর সর্বোচ্চ গভীরতা ${maxDepth}টি নোড (রোগীর সুবিধার্থে সর্বোচ্চ ২৫টি সুপারিশকৃত)`,
      },
    });
  }

  const stats: ValidationStats = {
    totalNodes: nodeKeys.length,
    choiceNodes: choiceCount,
    scaleNodes: scaleCount,
    durationNodes: durationCount,
    endNodes: endCount,
    maxDepth,
    unreachableCount: unreachableNodes.length,
    deadEndCount: deadEndNodes.length,
    symptomCount: recordedSymptomTags.size,
  };

  return buildResult(issues, stats);
}

function buildResult(issues: ValidationIssue[], stats: ValidationStats): ValidationResult {
  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;
  return {
    valid: errorCount === 0,
    issues,
    errorCount,
    warningCount,
    stats,
  };
}

function createEmptyStats(): ValidationStats {
  return {
    totalNodes: 0,
    choiceNodes: 0,
    scaleNodes: 0,
    durationNodes: 0,
    endNodes: 0,
    maxDepth: 0,
    unreachableCount: 0,
    deadEndCount: 0,
    symptomCount: 0,
  };
}

/**
 * Detects cycles in a directed graph using DFS.
 * Returns arrays of node IDs forming cycles.
 */
function detectCycles(adjacency: Record<string, Set<string>>): string[][] {
  const white = 0; // unvisited
  const gray = 1;  // visiting (in current stack)
  const black = 2; // visited

  const state: Record<string, number> = {};
  for (const k of Object.keys(adjacency)) {
    state[k] = white;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const parent: Record<string, string | null> = {};
  const cycles: string[][] = [];

  function dfs(u: string, stack: string[]): boolean {
    state[u] = gray;
    stack.push(u);

    const neighbors = adjacency[u] || new Set();
    for (const v of neighbors) {
      if (state[v] === gray) {
        // Cycle found
        const cycleStartIndex = stack.indexOf(v);
        if (cycleStartIndex !== -1) {
          cycles.push([...stack.slice(cycleStartIndex), v]);
        }
      } else if (state[v] === white) {
        dfs(v, stack);
      }
    }

    stack.pop();
    state[u] = black;
    return false;
  }

  for (const node of Object.keys(adjacency)) {
    if (state[node] === white) {
      dfs(node, []);
    }
  }

  return cycles;
}

/**
 * Computes maximum path length from start node to any terminal node without re-visiting nodes.
 */
function computeMaxDepth(
  startId: string,
  adjacency: Record<string, Set<string>>,
  nodes: Record<string, QuestionNode>
): number {
  if (!startId || !nodes[startId]) return 0;

  const memo: Record<string, number> = {};
  const visiting = new Set<string>();

  function dfs(curr: string): number {
    if (visiting.has(curr)) return 0; // break cycle if any
    if (memo[curr] !== undefined) return memo[curr];

    visiting.add(curr);
    let maxChild = 0;
    const neighbors = adjacency[curr] || new Set();
    for (const n of neighbors) {
      if (nodes[n]) {
        maxChild = Math.max(maxChild, dfs(n));
      }
    }
    visiting.delete(curr);

    const result = 1 + maxChild;
    memo[curr] = result;
    return result;
  }

  return dfs(startId);
}

/**
 * Computes a human-readable structural diff between two QuestionTrees.
 */
export function diffQuestionTrees(
  oldTree?: QuestionTree | null,
  newTree?: QuestionTree | null
): TreeDiffSummary {
  const oldNodes = oldTree?.nodes || {};
  const newNodes = newTree?.nodes || {};

  const oldKeys = new Set(Object.keys(oldNodes));
  const newKeys = new Set(Object.keys(newNodes));

  const addedNodes: string[] = [];
  const removedNodes: string[] = [];
  const modifiedNodes: string[] = [];

  for (const k of newKeys) {
    if (!oldKeys.has(k)) {
      addedNodes.push(k);
    } else {
      // Check if JSON differs
      const oldStr = JSON.stringify(oldNodes[k]);
      const newStr = JSON.stringify(newNodes[k]);
      if (oldStr !== newStr) {
        modifiedNodes.push(k);
      }
    }
  }

  for (const k of oldKeys) {
    if (!newKeys.has(k)) {
      removedNodes.push(k);
    }
  }

  const startChanged = (oldTree?.start || '') !== (newTree?.start || '');

  return {
    addedNodes,
    removedNodes,
    modifiedNodes,
    startChanged,
    previousStart: oldTree?.start,
    newStart: newTree?.start,
    totalChanges: addedNodes.length + removedNodes.length + modifiedNodes.length + (startChanged ? 1 : 0),
  };
}
