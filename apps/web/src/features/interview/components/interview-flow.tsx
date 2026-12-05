"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useInterviewStore } from "../store/interview-store";
import { deriveSymptomData } from "../engine/tree-walker";
import {
  checkPatientEligibility,
  fetchAdaptiveFollowup,
  fetchPublishedTree,
  submitInterviewCase,
} from "../api/interview-client";
import { ProgressHeader } from "./progress-header";
import { EntryScreen } from "./entry-screen";
import { SingleChoiceStep } from "./single-choice-step";
import { MultiChoiceStep } from "./multi-choice-step";
import { ScaleStep } from "./scale-step";
import { DurationStep } from "./duration-step";
import { FollowupStep } from "./followup-step";
import { ReviewStep } from "./review-step";
import type {
  AnswerItem,
  FollowupResponse,
  QuestionNode,
  QuestionOption,
} from "../types";

interface InterviewFlowProps {
  locale: "bn" | "en";
}

export function InterviewFlow({ locale }: InterviewFlowProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(true);
  const [eligibility, setEligibility] = React.useState<{
    onboarded: boolean;
    doctorId: string | null;
    doctorName: string | null;
    doctorSpecialty: string | null;
  }>({
    onboarded: true,
    doctorId: null,
    doctorName: null,
    doctorSpecialty: null,
  });

  const {
    stage,
    treeRecord,
    currentNodeId,
    history,
    answers,
    maxProgress,
    freeNote,
    currentFollowup,
    askedFollowupTags,
    isSubmitting,
    submissionError,
    initSession,
    startInterview,
    answerNode,
    goBack,
    setFollowupQuestion,
    answerFollowup,
    skipFollowups,
    jumpToNode,
    setFreeNote,
    setIsSubmitting,
    setSubmissionSuccess,
    setSubmissionError,
    resetInterview,
  } = useInterviewStore();

  // Load tree and eligibility on mount
  React.useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [tree, elig] = await Promise.all([
          fetchPublishedTree(),
          checkPatientEligibility(),
        ]);

        if (isMounted) {
          setEligibility(elig);
          initSession({
            treeRecord: tree,
            doctorId: elig.doctorId || "mock-doctor-id",
            doctorName: elig.doctorName,
            doctorSpecialty: elig.doctorSpecialty,
          });
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed initializing interview:", err);
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [initSession]);

  // Handle adaptive followup step trigger
  React.useEffect(() => {
    if (stage === "followups" && !currentFollowup && treeRecord) {
      if (askedFollowupTags.length >= 4) {
        skipFollowups();
        return;
      }

      let isCurrent = true;
      fetchAdaptiveFollowup(treeRecord.id, answers, askedFollowupTags)
        .then((res: FollowupResponse) => {
          if (!isCurrent) return;
          if (res?.question) {
            setFollowupQuestion(res.question);
          } else {
            skipFollowups();
          }
        })
        .catch(() => {
          if (isCurrent) skipFollowups();
        });

      return () => {
        isCurrent = false;
      };
    }
  }, [
    stage,
    currentFollowup,
    treeRecord,
    answers,
    askedFollowupTags,
    setFollowupQuestion,
    skipFollowups,
  ]);

  if (loading || !treeRecord) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">
          {locale === "bn" ? "মূল্যায়ন প্রস্তুত হচ্ছে..." : "Loading assessment protocol..."}
        </p>
      </div>
    );
  }

  const currentNode: QuestionNode | undefined =
    currentNodeId ? treeRecord.tree.nodes[currentNodeId] : undefined;

  // Single choice option select
  const handleSingleChoiceSelect = (option: QuestionOption) => {
    if (!currentNodeId) return;
    answerNode({
      node_id: currentNodeId,
      option_ids: [option.id],
    });
  };

  // Not sure on single choice
  const handleSingleChoiceNotSure = () => {
    if (!currentNodeId || !currentNode) return;
    const explicitNs = currentNode.options?.find((o: QuestionOption) => o.not_sure);
    answerNode({
      node_id: currentNodeId,
      option_ids: explicitNs ? [explicitNs.id] : ["opt_ns"],
    });
  };

  // Multi choice submit
  const handleMultiChoiceSubmit = (selectedOptionIds: string[]) => {
    if (!currentNodeId) return;
    answerNode({
      node_id: currentNodeId,
      option_ids: selectedOptionIds,
    });
  };

  // Scale confirm
  const handleScaleConfirm = (val: number) => {
    if (!currentNodeId) return;
    answerNode({
      node_id: currentNodeId,
      value: val,
    });
  };

  // Duration select
  const handleDurationSelect = (option: QuestionOption) => {
    if (!currentNodeId) return;
    answerNode({
      node_id: currentNodeId,
      option_ids: [option.id],
    });
  };

  // Adaptive Followup answer handler
  const handleFollowupAnswer = async (choice: "yes" | "no" | "ns") => {
    if (!currentFollowup || !treeRecord) return;
    const tag = currentFollowup.tag;
    const newAskedTags = [...askedFollowupTags, tag];

    // If reached 4 followups, complete followups
    if (newAskedTags.length >= 4) {
      answerFollowup(tag, choice, null);
      return;
    }

    // Attempt to query next followup question
    const updatedAnswers = [
      ...answers.filter((a: AnswerItem) => a.node_id !== `followup:${tag}`),
      { node_id: `followup:${tag}`, option_ids: [choice] },
    ];

    try {
      const nextRes = await fetchAdaptiveFollowup(
        treeRecord.id,
        updatedAnswers,
        newAskedTags
      );
      answerFollowup(tag, choice, nextRes.question);
    } catch {
      answerFollowup(tag, choice, null);
    }
  };

  // Case submission handler
  const handleSubmitCase = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmissionError(null);

    const submissionAnswers = [...answers];
    if (freeNote.trim()) {
      submissionAnswers.push({
        node_id: "free_note",
        value: freeNote.trim(),
      });
    }

    try {
      const res = await submitInterviewCase({
        doctor_id: eligibility.doctorId || "mock-doctor-uuid",
        tree_version_id: treeRecord.id,
        answers: submissionAnswers,
        language: locale,
      });

      setSubmissionSuccess(res.case_id);
      router.push(`/patient/check/result/${res.case_id}`);
    } catch (err: unknown) {
      console.error("Submission failed:", err);
      const message =
        err instanceof Error
          ? err.message
          : locale === "bn"
          ? "নেটওয়ার্ক সংযোগ বিঘ্নিত হওয়ায় জমা দেওয়া যায়নি। পুনরায় চেষ্টা করুন।"
          : "Network connection error. Please try submitting again.";
      setSubmissionError(message);
    }
  };

  const derivedSymptomData = deriveSymptomData(treeRecord.tree, answers);

  return (
    <div className="min-h-screen bg-background">
      {stage !== "entry" && (
        <ProgressHeader
          progress={maxProgress}
          locale={locale}
          canGoBack={history.length > 0 || stage === "review" || stage === "followups"}
          isSafety={currentNode?.safety}
          onBack={goBack}
          onExit={resetInterview}
        />
      )}

      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <AnimatePresence mode="wait">
          {stage === "entry" && (
            <motion.div
              key="entry"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <EntryScreen
                locale={locale}
                hasDoctor={Boolean(eligibility.doctorId)}
                doctorId={eligibility.doctorId}
                doctorName={eligibility.doctorName}
                doctorSpecialty={eligibility.doctorSpecialty}
                isOnboarded={eligibility.onboarded}
                hasExistingSession={answers.length > 0}
                onStart={startInterview}
                onResume={() => useInterviewStore.setState({ stage: "interview" })}
                onReset={resetInterview}
              />
            </motion.div>
          )}

          {stage === "interview" && currentNode && (
            <motion.div
              key={currentNodeId}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentNode.type === "single_choice" && (
                <SingleChoiceStep
                  nodeId={currentNodeId!}
                  node={currentNode}
                  locale={locale}
                  currentSelectedOptionId={
                    answers.find((a: AnswerItem) => a.node_id === currentNodeId)?.option_ids?.[0]
                  }
                  onSelectOption={handleSingleChoiceSelect}
                  onNotSure={handleSingleChoiceNotSure}
                />
              )}

              {currentNode.type === "multi_choice" && (
                <MultiChoiceStep
                  nodeId={currentNodeId!}
                  node={currentNode}
                  locale={locale}
                  initialSelectedOptionIds={
                    answers.find((a: AnswerItem) => a.node_id === currentNodeId)?.option_ids || []
                  }
                  onSubmit={handleMultiChoiceSubmit}
                  onNotSure={() => handleMultiChoiceSubmit([])}
                />
              )}

              {currentNode.type === "scale" && (
                <ScaleStep
                  nodeId={currentNodeId!}
                  node={currentNode}
                  locale={locale}
                  initialValue={
                    (answers.find((a: AnswerItem) => a.node_id === currentNodeId)?.value as number) || 5
                  }
                  onConfirm={handleScaleConfirm}
                  onNotSure={() => handleScaleConfirm(5)}
                />
              )}

              {currentNode.type === "duration" && (
                <DurationStep
                  nodeId={currentNodeId!}
                  node={currentNode}
                  locale={locale}
                  currentSelectedOptionId={
                    answers.find((a: AnswerItem) => a.node_id === currentNodeId)?.option_ids?.[0]
                  }
                  onSelectOption={handleDurationSelect}
                  onNotSure={() => {
                    const defaultOpt = currentNode.options?.[0];
                    if (defaultOpt) handleDurationSelect(defaultOpt);
                  }}
                />
              )}
            </motion.div>
          )}

          {stage === "followups" && currentFollowup && (
            <motion.div
              key={`followup-${currentFollowup.tag}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <FollowupStep
                question={currentFollowup}
                locale={locale}
                followupNumber={askedFollowupTags.length}
                maxFollowups={4}
                onAnswer={handleFollowupAnswer}
                onSkip={skipFollowups}
              />
            </motion.div>
          )}

          {stage === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <ReviewStep
                locale={locale}
                derived={derivedSymptomData}
                answers={answers}
                doctorName={eligibility.doctorName}
                doctorSpecialty={eligibility.doctorSpecialty}
                freeNote={freeNote}
                isSubmitting={isSubmitting}
                submissionError={submissionError}
                onFreeNoteChange={setFreeNote}
                onJumpToEdit={jumpToNode}
                onSubmit={handleSubmitCase}
                onRetry={handleSubmitCase}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
