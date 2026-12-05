'use client';

import * as React from 'react';
import { useTreeStore } from '../../store/tree-store';
import { deriveInterviewOutput, getNextNodeId, AnswerPayloadItem } from '../../engine/tree-walker';
import { QuestionNode } from '../../types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
// (Slider not available in ui/progress — using native <input type="range">)
import {
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Code2,
  Stethoscope,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SimulatorProps {
  locale: 'en' | 'bn';
}

interface SimStep {
  nodeId: string;
  node: QuestionNode;
  answer?: AnswerPayloadItem;
}

export function SimulatorPanel({ locale }: SimulatorProps) {
  const { tree, symptomsCatalog } = useTreeStore();
  const isBn = locale === 'bn';

  const [history, setHistory] = React.useState<SimStep[]>([]);
  const [currentNodeId, setCurrentNodeId] = React.useState<string>(tree.start || '');
  const [showResult, setShowResult] = React.useState(false);
  const [selectedScale, setSelectedScale] = React.useState<number>(5);
  const [multiSelected, setMultiSelected] = React.useState<string[]>([]);

  const startSim = () => {
    setHistory([]);
    setCurrentNodeId(tree.start || '');
    setShowResult(false);
    setMultiSelected([]);
    setSelectedScale(5);
  };

  React.useEffect(() => {
    // Reset whenever tree.start changes — this is intentional (simulator resets on new tree start)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    startSim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree.start]);

  const currentNode = currentNodeId ? tree.nodes[currentNodeId] : null;

  const allAnswers = history
    .filter((s) => s.answer)
    .map((s) => s.answer!);

  const derivedOutput = React.useMemo(() => {
    if (!showResult && currentNode?.type !== 'end') return null;
    return deriveInterviewOutput(tree, allAnswers);
  }, [showResult, currentNode, allAnswers, tree]);

  const handleSingleChoiceAnswer = (optionId: string) => {
    if (!currentNode || currentNode.type !== 'single_choice') return;

    const answer: AnswerPayloadItem = { node_id: currentNodeId, option_ids: [optionId] };
    const nextId = getNextNodeId(currentNode, { option_ids: [optionId] });

    setHistory((prev) => [...prev, { nodeId: currentNodeId, node: currentNode, answer }]);

    if (nextId && tree.nodes[nextId]) {
      setCurrentNodeId(nextId);
      if (tree.nodes[nextId].type === 'end') {
        setShowResult(true);
      }
    } else {
      setShowResult(true);
    }
  };

  const handleScaleAnswer = () => {
    if (!currentNode || currentNode.type !== 'scale') return;

    const answer: AnswerPayloadItem = { node_id: currentNodeId, value: selectedScale };
    const nextId = getNextNodeId(currentNode, { value: selectedScale });

    setHistory((prev) => [...prev, { nodeId: currentNodeId, node: currentNode, answer }]);
    setSelectedScale(5);

    if (nextId && tree.nodes[nextId]) {
      setCurrentNodeId(nextId);
      if (tree.nodes[nextId].type === 'end') setShowResult(true);
    } else {
      setShowResult(true);
    }
  };

  const handleDurationAnswer = (optId: string) => {
    if (!currentNode || currentNode.type !== 'duration') return;

    const answer: AnswerPayloadItem = { node_id: currentNodeId, option_ids: [optId] };
    const nextId = getNextNodeId(currentNode, { option_ids: [optId] });

    setHistory((prev) => [...prev, { nodeId: currentNodeId, node: currentNode, answer }]);

    if (nextId && tree.nodes[nextId]) {
      setCurrentNodeId(nextId);
      if (tree.nodes[nextId].type === 'end') setShowResult(true);
    } else {
      setShowResult(true);
    }
  };

  const handleMultiChoiceAnswer = () => {
    if (!currentNode || currentNode.type !== 'multi_choice') return;

    const answer: AnswerPayloadItem = { node_id: currentNodeId, option_ids: multiSelected };
    const nextId = getNextNodeId(currentNode, { option_ids: multiSelected });

    setHistory((prev) => [...prev, { nodeId: currentNodeId, node: currentNode, answer }]);
    setMultiSelected([]);

    if (nextId && tree.nodes[nextId]) {
      setCurrentNodeId(nextId);
      if (tree.nodes[nextId].type === 'end') setShowResult(true);
    } else {
      setShowResult(true);
    }
  };

  if (!currentNode && !showResult) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p className="text-sm">{isBn ? 'ট্রিতে নোড নেই' : 'Tree has no nodes'}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">{isBn ? 'ইন্টারভিউ সিমুলেটর' : 'Interview Simulator'}</span>
        </div>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={startSim}>
          <RefreshCw className="h-3 w-3" />
          {isBn ? 'পুনরায় শুরু' : 'Restart'}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Progress breadcrumb */}
          <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono text-muted-foreground">
            {history.slice(-5).map((step, i) => (
              <React.Fragment key={step.nodeId + i}>
                <span className="bg-muted px-1.5 py-0.5 rounded">{step.nodeId}</span>
                <ArrowRight className="h-2.5 w-2.5" />
              </React.Fragment>
            ))}
            {!showResult && currentNodeId && (
              <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded font-semibold">
                {currentNodeId}
              </span>
            )}
          </div>

          {/* Current question */}
          {!showResult && currentNode && currentNode.type !== 'end' && (
            <div className="space-y-3">
              {/* Step counter */}
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-[11px]">
                  {isBn ? `ধাপ ${history.length + 1}` : `Step ${history.length + 1}`}
                </Badge>
                <Badge variant="secondary" className="text-[11px] capitalize">
                  {currentNode.type.replace('_', ' ')}
                </Badge>
                {currentNode.safety && (
                  <Badge className="text-[11px] bg-rose-100 text-rose-800">
                    {isBn ? 'জরুরি' : 'Safety'}
                  </Badge>
                )}
              </div>

              {/* Question text */}
              <div className="p-3 rounded-2xl bg-muted/50 border border-border">
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  {isBn ? currentNode.text?.bn || currentNode.text?.en : currentNode.text?.en || currentNode.text?.bn}
                </p>
                {currentNode.help && (isBn ? currentNode.help.bn : currentNode.help.en) && (
                  <p className="mt-1.5 text-xs text-muted-foreground italic">
                    {isBn ? currentNode.help.bn : currentNode.help.en}
                  </p>
                )}
              </div>

              {/* Answer UI by node type */}
              {currentNode.type === 'single_choice' && (
                <div className="space-y-1.5">
                  {currentNode.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSingleChoiceAnswer(opt.id)}
                      className={cn(
                        'w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all',
                        'hover:border-primary hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-primary',
                        opt.not_sure && 'border-dashed text-muted-foreground italic'
                      )}
                    >
                      {isBn ? opt.label?.bn || opt.label?.en : opt.label?.en || opt.label?.bn}
                    </button>
                  ))}
                </div>
              )}

              {currentNode.type === 'multi_choice' && (
                <div className="space-y-2">
                  <div className="space-y-1.5">
                    {currentNode.options.map((opt) => {
                      const sel = multiSelected.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => setMultiSelected((prev) =>
                            sel ? prev.filter((id) => id !== opt.id) : [...prev, opt.id]
                          )}
                          className={cn(
                            'w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all',
                            sel ? 'bg-primary/10 border-primary text-primary font-medium' : 'hover:border-border/80 hover:bg-muted/50'
                          )}
                        >
                          {isBn ? opt.label?.bn || opt.label?.en : opt.label?.en || opt.label?.bn}
                        </button>
                      );
                    })}
                  </div>
                  <Button size="sm" className="w-full" onClick={handleMultiChoiceAnswer}>
                    <ArrowRight className="h-3.5 w-3.5 mr-1" />
                    {isBn ? 'পরবর্তী' : 'Continue'}
                  </Button>
                </div>
              )}

              {currentNode.type === 'scale' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{currentNode.min}</span>
                    <span className="text-lg font-bold text-foreground">{selectedScale}</span>
                    <span>{currentNode.max}</span>
                  </div>
                  <input
                    type="range"
                    min={currentNode.min}
                    max={currentNode.max}
                    value={selectedScale}
                    onChange={(e) => setSelectedScale(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-600"
                  />
                  <Button size="sm" className="w-full" onClick={handleScaleAnswer}>
                    <ArrowRight className="h-3.5 w-3.5 mr-1" />
                    {isBn ? `${selectedScale} মান নিশ্চিত করুন` : `Confirm ${selectedScale}`}
                  </Button>
                </div>
              )}

              {currentNode.type === 'duration' && (
                <div className="space-y-1.5">
                  {currentNode.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleDurationAnswer(opt.id)}
                      className="w-full text-left px-3 py-2.5 rounded-xl border text-sm hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-between"
                    >
                      <span>{isBn ? opt.label?.bn || opt.label?.en : opt.label?.en || opt.label?.bn}</span>
                      <span className="text-xs font-mono text-muted-foreground">{opt.hours}h</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Results panel */}
          {(showResult || currentNode?.type === 'end') && derivedOutput && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-semibold">
                  {isBn ? 'ইন্টারভিউ সম্পন্ন' : 'Interview Complete'}
                </span>
              </div>

              <div className="space-y-2">
                {/* Symptoms */}
                <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {isBn ? 'সংগ্রহিত লক্ষণসমূহ' : 'Collected symptoms'}
                  </div>
                  {derivedOutput.symptoms.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">{isBn ? 'কোনো লক্ষণ সংগ্রহ হয়নি' : 'No symptoms collected'}</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {derivedOutput.symptoms.map((tag) => {
                        const sym = symptomsCatalog.find((s) => s.tag === tag);
                        return (
                          <Badge key={tag} variant="secondary" className="text-[11px]">
                            {isBn ? sym?.name_bn || tag : sym?.name_en || tag}
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Absent symptoms */}
                {derivedOutput.absent.length > 0 && (
                  <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      {isBn ? 'অনুপস্থিত লক্ষণ' : 'Absent symptoms'}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {derivedOutput.absent.map((tag) => {
                        const sym = symptomsCatalog.find((s) => s.tag === tag);
                        return (
                          <Badge key={tag} variant="outline" className="text-[11px] line-through text-muted-foreground">
                            {isBn ? sym?.name_bn || tag : sym?.name_en || tag}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Symptom context */}
                {Object.keys(derivedOutput.symptom_context).length > 0 && (
                  <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      {isBn ? 'লক্ষণ প্রসঙ্গ' : 'Symptom context'}
                    </div>
                    {Object.entries(derivedOutput.symptom_context).map(([key, ctx]) => (
                      <div key={key} className="flex items-center justify-between text-xs">
                        <span className="font-mono text-muted-foreground">{key}</span>
                        <div className="flex gap-2 text-foreground">
                          {ctx.severity !== undefined && <span>{isBn ? 'তীব্রতা' : 'Severity'}: <strong>{ctx.severity}</strong></span>}
                          {ctx.duration_hours !== undefined && <span>{isBn ? 'সময়' : 'Duration'}: <strong>{ctx.duration_hours}h</strong></span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Raw JSON for developer */}
                <details className="border border-border rounded-xl">
                  <summary className="p-2.5 text-xs cursor-pointer flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
                    <Code2 className="h-3.5 w-3.5" />
                    {isBn ? 'JSON আউটপুট' : 'JSON output'}
                  </summary>
                  <pre className="p-3 text-[10px] font-mono overflow-x-auto text-muted-foreground leading-relaxed">
                    {JSON.stringify(derivedOutput, null, 2)}
                  </pre>
                </details>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

