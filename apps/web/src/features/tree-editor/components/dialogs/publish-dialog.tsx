'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { validateQuestionTree, diffQuestionTrees } from '../../validation';
import { QuestionTreeRecord, TreeDiffSummary } from '../../types';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Minus,
  Edit,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PublishDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetTree: QuestionTreeRecord;
  currentPublished?: QuestionTreeRecord | null;
  isPublishing?: boolean;
  locale: 'en' | 'bn';
}

export function PublishDialog({
  open,
  onClose,
  onConfirm,
  targetTree,
  currentPublished,
  isPublishing,
  locale,
}: PublishDialogProps) {
  const isBn = locale === 'bn';

  const validation = React.useMemo(
    () => validateQuestionTree(targetTree.tree),
    [targetTree.tree]
  );

  const diff: TreeDiffSummary = React.useMemo(
    () => diffQuestionTrees(currentPublished?.tree, targetTree.tree),
    [currentPublished?.tree, targetTree.tree]
  );

  const canPublish = validation.valid;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {isBn ? 'ট্রি প্রকাশ নিশ্চিত করুন' : 'Confirm Tree Publication'}
          </DialogTitle>
          <DialogDescription>
            <span className="font-medium text-foreground">v{targetTree.version} — {targetTree.name}</span>
            <span className="ml-2 text-muted-foreground">
              {isBn
                ? 'এটি বর্তমান প্রকাশিত সংস্করণকে সংরক্ষণাগারে নিয়ে যাবে।'
                : 'This will archive the current published version.'}
            </span>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 mt-2">
          <div className="space-y-4 pr-4">
            {/* Validation Result */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                {isBn ? 'যাচাইকরণ ফলাফল' : 'Validation Result'}
              </h4>
              <div className={cn(
                'flex items-start gap-3 p-3 rounded-xl border',
                canPublish
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50'
                  : 'bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50'
              )}>
                {canPublish ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={cn(
                    'text-sm font-semibold',
                    canPublish ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'
                  )}>
                    {canPublish
                      ? (isBn ? 'ট্রি বৈধ' : 'Tree is valid')
                      : (isBn ? `ট্রিতে ${validation.errorCount}টি ত্রুটি রয়েছে` : `Tree has ${validation.errorCount} error(s)`)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isBn
                      ? `${validation.stats.totalNodes} নোড · গভীরতা ${validation.stats.maxDepth} · ${validation.stats.symptomCount} লক্ষণ ট্যাগ`
                      : `${validation.stats.totalNodes} nodes · depth ${validation.stats.maxDepth} · ${validation.stats.symptomCount} symptom tags`}
                  </p>
                  {!canPublish && (
                    <ul className="mt-2 space-y-1">
                      {validation.issues.filter((i) => i.severity === 'error').slice(0, 5).map((issue) => (
                        <li key={issue.id} className="text-xs text-rose-700 dark:text-rose-400 flex items-start gap-1">
                          <span className="shrink-0">·</span>
                          <span>{isBn ? issue.message.bn : issue.message.en}</span>
                        </li>
                      ))}
                      {validation.errorCount > 5 && (
                        <li className="text-xs text-rose-600 italic">
                          {isBn ? `...এবং আরও ${validation.errorCount - 5}টি ত্রুটি` : `...and ${validation.errorCount - 5} more errors`}
                        </li>
                      )}
                    </ul>
                  )}
                  {canPublish && validation.warningCount > 0 && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-amber-600">
                      <AlertTriangle className="h-3 w-3" />
                      {isBn
                        ? `${validation.warningCount}টি সতর্কতা (প্রকাশ নিরাপদ)`
                        : `${validation.warningCount} warning(s) (safe to publish)`}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Diff Summary */}
            {currentPublished && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  {isBn
                    ? `v${currentPublished.version} থেকে পরিবর্তন`
                    : `Changes from v${currentPublished.version}`}
                </h4>
                {diff.totalChanges === 0 ? (
                  <div className="text-xs text-muted-foreground italic p-3 bg-muted/40 rounded-xl border border-border">
                    {isBn ? 'বর্তমান প্রকাশিত সংস্করণ থেকে কোনো পরিবর্তন নেই' : 'No structural changes from published version'}
                  </div>
                ) : (
                  <div className="space-y-1.5 p-3 bg-muted/30 rounded-xl border border-border">
                    {diff.addedNodes.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                        <Plus className="h-3 w-3 shrink-0" />
                        <span>{isBn ? `${diff.addedNodes.length}টি নোড যোগ` : `${diff.addedNodes.length} node(s) added`}: {diff.addedNodes.slice(0, 4).join(', ')}{diff.addedNodes.length > 4 ? '...' : ''}</span>
                      </div>
                    )}
                    {diff.removedNodes.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-400">
                        <Minus className="h-3 w-3 shrink-0" />
                        <span>{isBn ? `${diff.removedNodes.length}টি নোড বাদ` : `${diff.removedNodes.length} node(s) removed`}: {diff.removedNodes.slice(0, 4).join(', ')}{diff.removedNodes.length > 4 ? '...' : ''}</span>
                      </div>
                    )}
                    {diff.modifiedNodes.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
                        <Edit className="h-3 w-3 shrink-0" />
                        <span>{isBn ? `${diff.modifiedNodes.length}টি নোড পরিবর্তিত` : `${diff.modifiedNodes.length} node(s) modified`}: {diff.modifiedNodes.slice(0, 4).join(', ')}{diff.modifiedNodes.length > 4 ? '...' : ''}</span>
                      </div>
                    )}
                    {diff.startChanged && (
                      <div className="flex items-center gap-2 text-xs text-cyan-700 dark:text-cyan-400">
                        <ArrowRight className="h-3 w-3 shrink-0" />
                        <span>{isBn ? 'শুরু নোড পরিবর্তিত' : 'Start node changed'}: {diff.previousStart} → {diff.newStart}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="mt-4 gap-2">
          <Button variant="outline" onClick={onClose} disabled={isPublishing}>
            {isBn ? 'বাতিল' : 'Cancel'}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!canPublish || isPublishing}
            className="gap-1.5"
          >
            {isPublishing
              ? (isBn ? 'প্রকাশ হচ্ছে…' : 'Publishing…')
              : (isBn ? 'নিশ্চিত করুন ও প্রকাশ করুন' : 'Confirm & Publish')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
