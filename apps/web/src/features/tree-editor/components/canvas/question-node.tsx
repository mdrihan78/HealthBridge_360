'use client';

import * as React from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  ShieldAlert,
  Star,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Clock,
  Sliders,
  ListCheck,
  CheckSquare,
  StopCircle,
} from 'lucide-react';
import { QuestionNode } from '../../types';
import { cn } from '@/lib/utils';

export interface QuestionNodeData {
  id: string;
  node: QuestionNode;
  isStart: boolean;
  isSelected: boolean;
  isHighlighted: boolean;
  isOrphan: boolean;
  isDeadEnd: boolean;
  locale: 'en' | 'bn';
  hasI18nComplete: boolean;
  onSelectNode: (id: string) => void;
}

export function QuestionNodeComponent({ data }: { data: QuestionNodeData }) {
  const {
    id,
    node,
    isStart,
    isSelected,
    isHighlighted,
    isOrphan,
    isDeadEnd,
    locale,
    hasI18nComplete,
    onSelectNode,
  } = data as QuestionNodeData;

  const isBn = locale === 'bn';

  // Visual type styling
  const getTypeMeta = () => {
    switch (node.type) {
      case 'single_choice':
        return {
          label: isBn ? 'একক পছন্দ' : 'Single Choice',
          icon: ListCheck,
          accentClass: 'border-teal-500 text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40',
          headerBg: 'bg-teal-600/10 border-teal-500/20',
        };
      case 'multi_choice':
        return {
          label: isBn ? 'বহুনির্বাচনী' : 'Multi Choice',
          icon: CheckSquare,
          accentClass: 'border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40',
          headerBg: 'bg-amber-500/10 border-amber-500/20',
        };
      case 'scale':
        return {
          label: isBn ? 'স্কেল মাত্রা' : 'Severity Scale',
          icon: Sliders,
          accentClass: 'border-cyan-600 text-cyan-800 dark:text-cyan-200 bg-cyan-50 dark:bg-cyan-950/40',
          headerBg: 'bg-cyan-600/10 border-cyan-500/20',
        };
      case 'duration':
        return {
          label: isBn ? 'স্থায়িত্বকাল' : 'Duration',
          icon: Clock,
          accentClass: 'border-emerald-600 text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40',
          headerBg: 'bg-emerald-600/10 border-emerald-500/20',
        };
      case 'end':
      default:
        return {
          label: isBn ? 'সমাপ্তি' : 'End Terminal',
          icon: StopCircle,
          accentClass: 'border-slate-500 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900',
          headerBg: 'bg-slate-400/10 border-slate-400/20',
        };
    }
  };

  const meta = getTypeMeta();
  const Icon = meta.icon;

  const titleText =
    node.type === 'end'
      ? (isBn ? 'ইন্টারভিউ সমাপ্ত' : 'Interview Completed')
      : isBn
      ? node.text?.bn || node.text?.en || '(শিরোনাম নেই)'
      : node.text?.en || node.text?.bn || '(Untitled)';

  const secondaryText =
    node.type === 'end'
      ? (isBn ? 'লক্ষণ তালিকা সংরক্ষণ ও ফলাফল তৈরি' : 'Save symptoms & match diseases')
      : isBn
      ? node.text?.en
      : node.text?.bn;

  return (
    <div
      onClick={() => onSelectNode && onSelectNode(id)}
      className={cn(
        'group relative w-[290px] rounded-2xl border-2 bg-card p-3.5 shadow-sm transition-all duration-150',
        'hover:shadow-md cursor-pointer select-none',
        // Highlighting
        isSelected
          ? 'border-primary ring-4 ring-primary/20 shadow-md scale-[1.02]'
          : isHighlighted
          ? 'border-teal-500 ring-2 ring-teal-400/30'
          : 'border-border/70 hover:border-border',
        isDeadEnd && !isSelected && 'border-rose-500/80 bg-rose-50/20',
        isOrphan && !isSelected && 'border-amber-400/80'
      )}
    >
      {/* Target handle on top */}
      {node.type !== 'end' && (
        <Handle
          type="target"
          position={Position.Top}
          className="!h-3 !w-3 !bg-teal-600 !border-2 !border-background shadow-sm hover:scale-125 transition-transform"
        />
      )}

      {/* Header bar */}
      <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-border/50">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border', meta.accentClass)}>
            <Icon className="h-3 w-3" />
            <span className="truncate">{meta.label}</span>
          </span>

          {isStart && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary text-primary-foreground">
              <Star className="h-2.5 w-2.5 fill-current" />
              <span>{isBn ? 'শুরু' : 'Start'}</span>
            </span>
          )}
        </div>

        {/* Badges container */}
        <div className="flex items-center gap-1 shrink-0">
          {node.safety && (
            <span
              title={isBn ? 'জরুরি সুরক্ষা প্রশ্ন' : 'Safety screening question'}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border border-rose-300"
            >
              <ShieldAlert className="h-2.5 w-2.5" />
              <span>{isBn ? 'জরুরি' : 'Safety'}</span>
            </span>
          )}

          {/* i18n completeness indicator */}
          {node.type !== 'end' && (
            <span
              title={
                hasI18nComplete
                  ? isBn
                    ? 'বাংলা ও ইংরেজি উভয় পাঠ্য উপস্থিত'
                    : 'Bilingual text complete (BN & EN)'
                  : isBn
                  ? 'ইংরেজি বা বাংলা পাঠ্য অনুপস্থিত'
                  : 'Missing English or Bangla translation'
              }
              className={cn(
                'inline-flex items-center justify-center h-4 w-4 rounded-full',
                hasI18nComplete
                  ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'text-amber-600 bg-amber-50 dark:bg-amber-950/50'
              )}
            >
              {hasI18nComplete ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <AlertTriangle className="h-3 w-3" />
              )}
            </span>
          )}
        </div>
      </div>

      {/* Node ID & Title */}
      <div className="pt-2">
        <div className="text-[11px] font-mono text-muted-foreground truncate" title={id}>
          #{id}
        </div>
        <p className="mt-1 text-sm font-medium leading-snug line-clamp-2 text-foreground">
          {titleText}
        </p>
        {secondaryText && (
          <p className="mt-0.5 text-xs text-muted-foreground/80 line-clamp-1 italic">
            {secondaryText}
          </p>
        )}
      </div>

      {/* Node specific quick body */}
      <div className="mt-2.5 pt-2 border-t border-border/40 text-xs">
        {node.type === 'single_choice' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{isBn ? 'বিকল্পসমূহ:' : 'Options:'}</span>
              <span className="font-semibold">{node.options?.length || 0}</span>
            </div>
            <div className="flex flex-wrap gap-1 max-h-12 overflow-hidden">
              {(node.options || []).slice(0, 3).map((opt) => (
                <span
                  key={opt.id}
                  className={cn(
                    'inline-block px-1.5 py-0.5 rounded text-[10px] truncate max-w-[120px]',
                    opt.not_sure
                      ? 'bg-muted/70 text-muted-foreground italic'
                      : 'bg-muted text-foreground'
                  )}
                >
                  {isBn ? opt.label?.bn || opt.label?.en : opt.label?.en || opt.label?.bn}
                </span>
              ))}
              {(node.options?.length || 0) > 3 && (
                <span className="text-[10px] text-muted-foreground self-center">
                  +{(node.options?.length || 0) - 3}
                </span>
              )}
            </div>
          </div>
        )}

        {node.type === 'multi_choice' && (
          <div className="flex items-center justify-between text-muted-foreground">
            <span>{isBn ? 'লক্ষণ বিকল্প' : 'Symptom choices'}:</span>
            <span className="font-semibold">{node.options?.length || 0}</span>
          </div>
        )}

        {node.type === 'scale' && (
          <div className="flex items-center justify-between text-muted-foreground">
            <span>{isBn ? 'সীমা' : 'Range'}: {node.min} — {node.max}</span>
            <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded truncate max-w-[110px]">
              {node.context_key}
            </span>
          </div>
        )}

        {node.type === 'duration' && (
          <div className="flex items-center justify-between text-muted-foreground">
            <span>{isBn ? 'সময় অপশন' : 'Tiers'}: {node.options?.length || 0}</span>
            <span className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded truncate max-w-[110px]">
              {node.context_key}
            </span>
          </div>
        )}

        {node.type === 'end' && (
          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
            <CheckCircle2 className="h-3 w-3" />
            <span>{isBn ? 'সমাপ্তি বিন্দু' : 'Terminal end node'}</span>
          </div>
        )}
      </div>

      {/* Warnings footer for dead-end or orphan */}
      {(isOrphan || isDeadEnd) && (
        <div className="mt-2 flex flex-col gap-0.5 pt-1 border-t border-rose-200 dark:border-rose-900/50">
          {isDeadEnd && (
            <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <AlertTriangle className="h-2.5 w-2.5" />
              {isBn ? 'মৃত গলি (সমাপ্তিতে পৌঁছাতে পারে না)' : 'Dead end (cannot reach end)'}
            </span>
          )}
          {isOrphan && (
            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <HelpCircle className="h-2.5 w-2.5" />
              {isBn ? 'অনাথ নোড (শুরু থেকে সংযোগ নেই)' : 'Orphan (unreachable from start)'}
            </span>
          )}
        </div>
      )}

      {/* Source handle at bottom */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !bg-teal-600 !border-2 !border-background shadow-sm hover:scale-125 transition-transform"
      />
    </div>
  );
}
