import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AnswerItem,
  FollowupQuestion,
  PublishedTreeRecord,
} from "../types";
import {
  calculateProgress,
  computeNodeDepths,
  getNextNodeId,
} from "../engine/tree-walker";

export type InterviewStage =
  | "entry"
  | "interview"
  | "followups"
  | "review"
  | "submitting"
  | "done";

export interface InterviewState {
  stage: InterviewStage;
  treeRecord: PublishedTreeRecord | null;
  currentNodeId: string | null;
  history: string[]; // stack of visited node IDs for Back functionality
  answers: AnswerItem[];
  maxProgress: number;
  nodeDepths: Record<string, number>;

  // Doctor association & metadata
  doctorId: string | null;
  doctorName: string | null;
  doctorSpecialty: string | null;

  // Free text note for doctor
  freeNote: string;

  // Adaptive followups
  followupQueue: FollowupQuestion[];
  currentFollowup: FollowupQuestion | null;
  askedFollowupTags: string[];

  // Submission state
  isSubmitting: boolean;
  submissionError: string | null;
  submittedCaseId: string | null;

  // Actions
  initSession: (data: {
    treeRecord: PublishedTreeRecord;
    doctorId: string;
    doctorName?: string | null;
    doctorSpecialty?: string | null;
  }) => void;
  startInterview: () => void;
  answerNode: (answer: AnswerItem) => void;
  goBack: () => void;
  setFollowupQuestion: (question: FollowupQuestion | null) => void;
  answerFollowup: (
    tag: string,
    choice: "yes" | "no" | "ns",
    nextQuestion?: FollowupQuestion | null
  ) => void;
  skipFollowups: () => void;
  jumpToNode: (nodeId: string) => void;
  setFreeNote: (note: string) => void;
  setIsSubmitting: (submitting: boolean) => void;
  setSubmissionSuccess: (caseId: string) => void;
  setSubmissionError: (error: string | null) => void;
  resetInterview: () => void;
}

const initialValues = {
  stage: "entry" as InterviewStage,
  treeRecord: null,
  currentNodeId: null,
  history: [],
  answers: [],
  maxProgress: 5,
  nodeDepths: {},
  doctorId: null,
  doctorName: null,
  doctorSpecialty: null,
  freeNote: "",
  followupQueue: [],
  currentFollowup: null,
  askedFollowupTags: [],
  isSubmitting: false,
  submissionError: null,
  submittedCaseId: null,
};

export const useInterviewStore = create<InterviewState>()(
  persist(
    (set, get) => ({
      ...initialValues,

      initSession: ({ treeRecord, doctorId, doctorName, doctorSpecialty }) => {
        const state = get();
        if (
          state.treeRecord?.id === treeRecord.id &&
          state.doctorId === doctorId &&
          state.stage !== "entry" &&
          state.stage !== "done"
        ) {
          return;
        }

        const nodeDepths = computeNodeDepths(treeRecord.tree);
        set({
          ...initialValues,
          treeRecord,
          nodeDepths,
          doctorId,
          doctorName: doctorName || null,
          doctorSpecialty: doctorSpecialty || null,
          currentNodeId: treeRecord.tree.start,
        });
      },

      startInterview: () => {
        const { treeRecord } = get();
        if (!treeRecord) return;

        set({
          stage: "interview",
          currentNodeId: treeRecord.tree.start,
          history: [],
          answers: [],
          maxProgress: 5,
          freeNote: "",
          submissionError: null,
          submittedCaseId: null,
        });
      },

      answerNode: (answer) => {
        const {
          treeRecord,
          currentNodeId,
          history,
          answers,
          maxProgress,
          nodeDepths,
        } = get();

        if (!treeRecord || !currentNodeId) return;
        const node = treeRecord.tree.nodes[currentNodeId];
        if (!node) return;

        const filteredAnswers = answers.filter((a) => a.node_id !== currentNodeId);
        const newAnswers = [...filteredAnswers, answer];

        const nextNodeId = getNextNodeId(
          currentNodeId,
          node,
          answer,
          history
        );

        const newHistory = [...history, currentNodeId];
        const nextDepth = nextNodeId ? (nodeDepths[nextNodeId] ?? 2) : 0;
        const newProgress = calculateProgress(
          newHistory.length,
          nextDepth,
          maxProgress
        );

        if (!nextNodeId || treeRecord.tree.nodes[nextNodeId]?.type === "end") {
          set({
            answers: newAnswers,
            history: newHistory,
            maxProgress: Math.max(newProgress, 85),
            stage: "followups",
            currentNodeId: null,
          });
        } else {
          set({
            answers: newAnswers,
            history: newHistory,
            currentNodeId: nextNodeId,
            maxProgress: newProgress,
          });
        }
      },

      goBack: () => {
        const { history, stage, answers, treeRecord } = get();
        if (stage === "review" || stage === "followups") {
          const lastVisitedId = history[history.length - 1];
          if (lastVisitedId && treeRecord) {
            set({
              stage: "interview",
              currentNodeId: lastVisitedId,
            });
            return;
          }
        }

        if (history.length === 0) {
          set({ stage: "entry" });
          return;
        }

        const newHistory = [...history];
        const prevNodeId = newHistory.pop()!;
        const newAnswers = answers.filter((a) => a.node_id !== prevNodeId);

        set({
          history: newHistory,
          currentNodeId: prevNodeId,
          answers: newAnswers,
          stage: "interview",
        });
      },

      setFollowupQuestion: (question) => {
        if (!question) {
          set({ currentFollowup: null, stage: "review" });
          return;
        }

        set((state) => ({
          currentFollowup: question,
          askedFollowupTags: [...state.askedFollowupTags, question.tag],
          stage: "followups",
        }));
      },

      answerFollowup: (tag, choice, nextQuestion) => {
        const { answers } = get();
        const syntheticNodeId = `followup:${tag}`;
        const updatedAnswers = [
          ...answers.filter((a) => a.node_id !== syntheticNodeId),
          { node_id: syntheticNodeId, option_ids: [choice] },
        ];

        if (nextQuestion) {
          set((state) => ({
            answers: updatedAnswers,
            currentFollowup: nextQuestion,
            askedFollowupTags: [...state.askedFollowupTags, nextQuestion.tag],
            maxProgress: Math.min(95, state.maxProgress + 3),
          }));
        } else {
          set({
            answers: updatedAnswers,
            currentFollowup: null,
            stage: "review",
            maxProgress: 95,
          });
        }
      },

      skipFollowups: () => {
        set({
          currentFollowup: null,
          stage: "review",
          maxProgress: 95,
        });
      },

      jumpToNode: (nodeId) => {
        const { treeRecord } = get();
        if (!treeRecord || !treeRecord.tree.nodes[nodeId]) return;

        set({
          stage: "interview",
          currentNodeId: nodeId,
        });
      },

      setFreeNote: (note) => {
        set({ freeNote: note });
      },

      setIsSubmitting: (isSubmitting) => {
        set({ isSubmitting });
      },

      setSubmissionSuccess: (caseId) => {
        set({
          stage: "done",
          submittedCaseId: caseId,
          isSubmitting: false,
          submissionError: null,
        });
      },

      setSubmissionError: (error) => {
        set({
          isSubmitting: false,
          submissionError: error,
        });
      },

      resetInterview: () => {
        set(initialValues);
        if (typeof window !== "undefined") {
          try {
            sessionStorage.removeItem("healthbridge_interview_state");
          } catch {
            // ignore
          }
        }
      },
    }),
    {
      name: "healthbridge_interview_state",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        stage: state.stage,
        treeRecord: state.treeRecord,
        currentNodeId: state.currentNodeId,
        history: state.history,
        answers: state.answers,
        maxProgress: state.maxProgress,
        doctorId: state.doctorId,
        doctorName: state.doctorName,
        doctorSpecialty: state.doctorSpecialty,
        freeNote: state.freeNote,
        askedFollowupTags: state.askedFollowupTags,
        submittedCaseId: state.submittedCaseId,
      }),
    }
  )
);
