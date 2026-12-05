import { describe, it, expect } from "vitest";
import {
  calculateProgress,
  computeNodeDepths,
  deriveSymptomData,
  getNextNodeId,
} from "./tree-walker";
import type { QuestionTree } from "../types";

const mockSampleTree: QuestionTree = {
  schema: 1,
  start: "q_safety",
  nodes: {
    q_safety: {
      type: "single_choice",
      safety: true,
      text: { en: "Emergency signs?", bn: "জরুরি লক্ষণ?" },
      options: [
        {
          id: "opt_chest",
          label: { en: "Chest pain", bn: "বুকে ব্যথা" },
          symptoms: ["chest_pain"],
          next: "q_chest_sev",
        },
        {
          id: "opt_none",
          label: { en: "No emergency signs", bn: "না" },
          symptoms: [],
          absent_symptoms: ["chest_pain", "breathlessness"],
          next: "q_fever_multi",
        },
      ],
    },
    q_chest_sev: {
      type: "scale",
      min: 1,
      max: 10,
      context_key: "chest_pain",
      text: { en: "How severe?", bn: "কতটা তীব্র?" },
      next: "q_chest_dur",
    },
    q_chest_dur: {
      type: "duration",
      context_key: "chest_pain",
      text: { en: "How long?", bn: "কতক্ষণ?" },
      options: [
        {
          id: "opt_dur_1h",
          label: { en: "< 1 hour", bn: "১ ঘণ্টার কম" },
          hours: 1,
          next: "q_fever_multi",
        },
        {
          id: "opt_dur_6h",
          label: { en: "6 hours", bn: "৬ ঘণ্টা" },
          hours: 6,
          next: "q_fever_multi",
        },
      ],
    },
    q_fever_multi: {
      type: "multi_choice",
      none_option: true,
      text: { en: "Associated symptoms?", bn: "অন্যান্য লক্ষণ?" },
      options: [
        {
          id: "opt_fever",
          label: { en: "High fever", bn: "তীব্র জ্বর" },
          symptoms: ["high_fever"],
        },
        {
          id: "opt_cough",
          label: { en: "Cough", bn: "কাশি" },
          symptoms: ["cough"],
        },
      ],
      next: "q_end",
    },
    q_loop_a: {
      type: "single_choice",
      options: [
        { id: "opt_to_b", label: { en: "Go to B", bn: "B তে যাও" }, next: "q_loop_b" },
      ],
    },
    q_loop_b: {
      type: "single_choice",
      options: [
        { id: "opt_to_a", label: { en: "Go to A", bn: "A তে যাও" }, next: "q_loop_a" },
      ],
    },
    q_end: {
      type: "end",
    },
  },
};

describe("Tree Walker & Derivation Engine", () => {
  it("correctly derives present and absent symptoms from single choice", () => {
    const answers = [
      { node_id: "q_safety", option_ids: ["opt_none"] },
    ];
    const derived = deriveSymptomData(mockSampleTree, answers);

    expect(derived.symptoms).toEqual([]);
    expect(derived.absent).toContain("chest_pain");
    expect(derived.absent).toContain("breathlessness");
  });

  it("correctly derives scale and duration into symptom_context", () => {
    const answers = [
      { node_id: "q_safety", option_ids: ["opt_chest"] },
      { node_id: "q_chest_sev", value: 8 },
      { node_id: "q_chest_dur", option_ids: ["opt_dur_6h"] },
    ];

    const derived = deriveSymptomData(mockSampleTree, answers);

    expect(derived.symptoms).toContain("chest_pain");
    expect(derived.symptom_context["chest_pain"]).toBeDefined();
    expect(derived.symptom_context["chest_pain"].severity).toBe(8);
    expect(derived.symptom_context["chest_pain"].duration_hours).toBe(6);
  });

  it("correctly derives multiple symptoms from multi_choice node", () => {
    const answers = [
      { node_id: "q_fever_multi", option_ids: ["opt_fever", "opt_cough"] },
    ];

    const derived = deriveSymptomData(mockSampleTree, answers);

    expect(derived.symptoms).toContain("high_fever");
    expect(derived.symptoms).toContain("cough");
    expect(derived.symptoms.length).toBe(2);
  });

  it("correctly handles synthetic follow-up answers", () => {
    const answers = [
      { node_id: "followup:vomiting", option_ids: ["yes"] },
      { node_id: "followup:chills", option_ids: ["no"] },
      { node_id: "followup:fatigue", option_ids: ["ns"] },
      { node_id: "free_note", value: "Patient feeling dizzy in morning" },
    ];

    const derived = deriveSymptomData(mockSampleTree, answers);

    expect(derived.symptoms).toContain("vomiting");
    expect(derived.absent).toContain("chills");
    expect(derived.symptoms).not.toContain("chills");
    expect(derived.symptoms).not.toContain("fatigue");
    expect(derived.absent).not.toContain("fatigue");
  });

  it("prevents infinite loops when cyclical nodes are linked", () => {
    const visited = ["q_loop_a", "q_loop_b"];
    const answer = { node_id: "q_loop_b", option_ids: ["opt_to_a"] };

    const nextNodeId = getNextNodeId(
      "q_loop_b",
      mockSampleTree.nodes["q_loop_b"],
      answer,
      visited
    );

    // Loop guard should detect q_loop_a was already visited and return null
    expect(nextNodeId).toBeNull();
  });

  it("estimates node depth and monotonic progress calculation", () => {
    const depths = computeNodeDepths(mockSampleTree);

    expect(depths["q_end"]).toBe(0);
    expect(depths["q_fever_multi"]).toBe(1);
    expect(depths["q_chest_dur"]).toBeGreaterThanOrEqual(1);

    // Monotonic progress test
    const p1 = calculateProgress(1, depths["q_safety"] ?? 4, 0);
    expect(p1).toBeGreaterThanOrEqual(5);

    const p2 = calculateProgress(2, depths["q_chest_sev"] ?? 3, p1);
    expect(p2).toBeGreaterThanOrEqual(p1);

    // If step calculation yields a lower number, currentMaxProgress should be kept
    const p3 = calculateProgress(1, 10, p2);
    expect(p3).toBe(p2);
  });
});
