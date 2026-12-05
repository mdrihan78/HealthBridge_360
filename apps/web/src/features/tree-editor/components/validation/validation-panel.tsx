'use client';

import * as React from 'react';
import { ValidationIssue } from '../../types';
import { useTreeStore } from '../../store/tree-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ValidationPanelProps {
  locale: 'en' | 'bn';
}

function IssueRow({
  issue,
  locale,
  onFocus,
}: {
  issue: ValidationIssue;
  locale: 'en' | 'bn';
  onFocus: (nodeId?: string) => void;
}) {
  const isBn = locale === 'bn';
  const isError = issue.severity === 'error';

  return (
    <button
      onClick={() => issue.nodeId && onFocus(issue.nodeId)}
      className={cn(
        'w-full text-left rounded-xl px-3 py-2.5 transition-colors',
        'hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
        isError
          ? 'border-l-2 border-rose-500 bg-rose-50/40 dark:bg-rose-950/10'
          : 'border-l-2 border-amber-400 bg-amber-50/40 dark:bg-amber-950/10'
      )}
    >
      <div className="flex items-start gap-2">
        <div className="shrink-0 mt-0.5">
          {isError ? (
            <XCircle className="h-3.5 w-3.5 text-rose-600" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium leading-tight text-foreground">
              {isBn ? issue.message.bn : issue.message.en}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-muted-foreground">{issue.rule}</span>
            {issue.nodeId && (
              <>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] font-mono text-primary truncate">{issue.nodeId}</span>
              </>
            )}
            {issue.field && (
              <>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] text-muted-foreground">{issue.field}</span>
              </>
            )}
          </div>
        </div>
        {issue.nodeId && (
          <ChevronRight className="shrink-0 h-3.5 w-3.5 text-muted-foreground" />
        )}
      </div>
    </button>
  );
}

export function ValidationPanel({ locale }: ValidationPanelProps) {
  const { validation, selectNode } = useTreeStore();
  const isBn = locale === 'bn';

  const errors = validation.issues.filter((i) => i.severity === 'error');
  const warnings = validation.issues.filter((i) => i.severity === 'warning');

  const handleFocusNode = (nodeId?: string) => {
    if (nodeId) {
      selectNode(nodeId);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Summary header */}
      <div className="p-3 border-b border-border">
        <div className="flex items-center gap-2">
          {validation.valid ? (
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          ) : (
            <XCircle className="h-5 w-5 text-rose-600" />
          )}
          <div>
            <div className={cn(
              'text-sm font-semibold',
              validation.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
            )}>
              {validation.valid
                ? (isBn ? 'ট্রি বৈধ — প্রকাশ করার জন্য প্রস্তুত' : 'Tree is valid — ready to publish')
                : (isBn ? 'ট্রি অবৈধ — প্রকাশ করা যাবে না' : 'Tree has errors — cannot publish')}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              {errors.length > 0 && <span className="text-rose-600 font-medium">{errors.length} {isBn ? 'ত্রুটি' : 'errors'}</span>}
              {errors.length > 0 && warnings.length > 0 && <span className="mx-1">·</span>}
              {warnings.length > 0 && <span className="text-amber-600 font-medium">{warnings.length} {isBn ? 'সতর্কতা' : 'warnings'}</span>}
              {validation.issues.length === 0 && (
                <span className="text-emerald-600">{isBn ? 'সকল যাচাইকরণ পরীক্ষা উত্তীর্ণ' : 'All validation checks passed'}</span>
              )}
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            { label: isBn ? 'মোট নোড' : 'Nodes', value: validation.stats.totalNodes },
            { label: isBn ? 'সর্বোচ্চ গভীরতা' : 'Max depth', value: validation.stats.maxDepth },
            { label: isBn ? 'লক্ষণ ট্যাগ' : 'Symptoms', value: validation.stats.symptomCount },
            { label: isBn ? 'পছন্দ নোড' : 'Choice', value: validation.stats.choiceNodes },
            { label: isBn ? 'অনাথ' : 'Orphans', value: validation.stats.unreachableCount, danger: validation.stats.unreachableCount > 0 },
            { label: isBn ? 'মৃত গলি' : 'Dead ends', value: validation.stats.deadEndCount, danger: validation.stats.deadEndCount > 0 },
          ].map((s) => (
            <div key={s.label} className={cn(
              'rounded-xl p-2 text-center border',
              s.danger && s.value > 0 ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50' : 'bg-muted/40 border-border'
            )}>
              <div className={cn('text-sm font-semibold', s.danger && s.value > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-foreground')}>
                {s.value}
              </div>
              <div className="text-[10px] text-muted-foreground leading-tight">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Issue list */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {errors.length > 0 && (
            <>
              <div className="px-1 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 uppercase tracking-wide">
                {isBn ? `ত্রুটি (${errors.length})` : `Errors (${errors.length})`}
              </div>
              {errors.map((issue) => (
                <IssueRow key={issue.id} issue={issue} locale={locale} onFocus={handleFocusNode} />
              ))}
            </>
          )}

          {warnings.length > 0 && (
            <>
              <div className="px-1 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wide mt-2">
                {isBn ? `সতর্কতা (${warnings.length})` : `Warnings (${warnings.length})`}
              </div>
              {warnings.map((issue) => (
                <IssueRow key={issue.id} issue={issue} locale={locale} onFocus={handleFocusNode} />
              ))}
            </>
          )}

          {validation.issues.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-muted-foreground">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="text-sm">{isBn ? 'কোনো সমস্যা পাওয়া যায়নি' : 'No issues found'}</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
