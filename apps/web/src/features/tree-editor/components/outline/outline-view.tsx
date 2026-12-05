'use client';

import * as React from 'react';
import { useTreeStore } from '../../store/tree-store';
import { QuestionNode } from '../../types';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  ListCheck,
  CheckSquare,
  Sliders,
  Clock,
  StopCircle,
  Star,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface OutlineViewProps {
  locale: 'en' | 'bn';
}

function getNodeIcon(type: QuestionNode['type']) {
  switch (type) {
    case 'single_choice': return ListCheck;
    case 'multi_choice': return CheckSquare;
    case 'scale': return Sliders;
    case 'duration': return Clock;
    case 'end': return StopCircle;
    default: return ListCheck;
  }
}

function getNodeColor(type: QuestionNode['type']) {
  switch (type) {
    case 'single_choice': return 'text-teal-700 bg-teal-50 dark:text-teal-300 dark:bg-teal-950/40';
    case 'multi_choice': return 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/40';
    case 'scale': return 'text-cyan-700 bg-cyan-50 dark:text-cyan-300 dark:bg-cyan-950/40';
    case 'duration': return 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/40';
    case 'end': return 'text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-900';
    default: return 'text-slate-600 bg-slate-100';
  }
}

export function OutlineView({ locale }: OutlineViewProps) {
  const { tree, selectedNodeId, selectNode, validation } = useTreeStore();
  const [search, setSearch] = React.useState('');
  const isBn = locale === 'bn';

  // Build issue maps for fast lookup
  const orphanSet = React.useMemo(() => {
    const s = new Set<string>();
    validation.issues.forEach((i) => { if (i.rule === 'UNREACHABLE_NODE' && i.nodeId) s.add(i.nodeId); });
    return s;
  }, [validation]);

  const deadEndSet = React.useMemo(() => {
    const s = new Set<string>();
    validation.issues.forEach((i) => { if (i.rule === 'DEAD_END' && i.nodeId) s.add(i.nodeId); });
    return s;
  }, [validation]);

  const errorNodeSet = React.useMemo(() => {
    const s = new Set<string>();
    validation.issues.filter((i) => i.severity === 'error').forEach((i) => { if (i.nodeId) s.add(i.nodeId); });
    return s;
  }, [validation]);

  // Sort nodes: start first, then by type, then alphabetically
  const sortedNodes = React.useMemo(() => {
    const nodes = tree.nodes || {};
    return Object.entries(nodes)
      .filter(([id, n]) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        const typeLabel = n.type.toLowerCase();
        const textEn = n.type !== 'end' ? n.text?.en?.toLowerCase() || '' : '';
        const textBn = n.type !== 'end' ? n.text?.bn || '' : '';
        return id.toLowerCase().includes(q) ||
               typeLabel.includes(q) ||
               textEn.includes(q) ||
               textBn.includes(q);
      })
      .sort(([aId], [bId]) => {
        if (aId === tree.start) return -1;
        if (bId === tree.start) return 1;
        return aId.localeCompare(bId);
      });
  }, [tree.nodes, tree.start, search]);

  return (
    <div className="flex h-full flex-col">
      {/* Search */}
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? 'নোড খুঁজুন...' : 'Filter nodes...'}
            className="pl-8 h-8 text-xs rounded-xl"
          />
        </div>
        <div className="mt-2 flex gap-2 text-[11px] text-muted-foreground">
          <span>{sortedNodes.length} {isBn ? 'নোড দেখানো হচ্ছে' : 'nodes shown'}</span>
          <span>·</span>
          <span className="text-rose-600">{deadEndSet.size} {isBn ? 'ত্রুটি' : 'dead ends'}</span>
          <span>·</span>
          <span className="text-amber-600">{orphanSet.size} {isBn ? 'অনাথ' : 'orphans'}</span>
        </div>
      </div>

      {/* Node list */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedNodes.map(([id, node]) => {
            const Icon = getNodeIcon(node.type);
            const colorClass = getNodeColor(node.type);
            const isSelected = id === selectedNodeId;
            const isStart = id === tree.start;
            const isOrphan = orphanSet.has(id);
            const isDeadEnd = deadEndSet.has(id);
            const hasError = errorNodeSet.has(id);
            const title = node.type === 'end'
              ? (isBn ? 'সমাপ্তি' : 'End terminal')
              : (isBn ? node.text?.bn || node.text?.en || '(শিরোনাম নেই)' : node.text?.en || node.text?.bn || '(Untitled)');

            return (
              <button
                key={id}
                onClick={() => selectNode(id)}
                className={cn(
                  'w-full text-left rounded-xl p-2.5 transition-all duration-100',
                  'hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  isSelected && 'bg-primary/10 ring-1 ring-primary/30',
                  !isSelected && (isDeadEnd ? 'border border-rose-200 dark:border-rose-900/50' : ''),
                )}
              >
                <div className="flex items-center gap-2">
                  {/* Type badge */}
                  <span className={cn('shrink-0 p-1 rounded-lg', colorClass)}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-xs font-mono text-muted-foreground truncate">{id}</span>
                      {isStart && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0 rounded-full text-[10px] font-semibold bg-primary text-primary-foreground">
                          <Star className="h-2 w-2 fill-current" />
                          {isBn ? 'শুরু' : 'Start'}
                        </span>
                      )}
                      {node.type !== 'end' && node.safety && (
                        <span className="inline-flex items-center gap-0.5 px-1 py-0 rounded-full text-[10px] font-medium text-rose-700 bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300">
                          <ShieldAlert className="h-2 w-2" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground/80 truncate leading-tight mt-0.5">
                      {title}
                    </p>
                  </div>

                  {/* Warning badges */}
                  <div className="flex flex-col gap-0.5 items-end shrink-0">
                    {isDeadEnd && (
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500" aria-label={isBn ? 'মৃত গলি' : 'Dead end'} />
                    )}
                    {isOrphan && (
                      <HelpCircle className="h-3.5 w-3.5 text-amber-500" aria-label={isBn ? 'অনাথ নোড' : 'Orphan node'} />
                    )}
                    {hasError && !isDeadEnd && !isOrphan && (
                      <span className="h-2 w-2 rounded-full bg-rose-500 mt-0.5" title={isBn ? 'যাচাইকরণ ত্রুটি' : 'Validation error'} />
                    )}
                  </div>
                </div>

                {/* Quick type info */}
                {node.type === 'single_choice' && (
                  <div className="mt-1 ml-7 text-[10px] text-muted-foreground">
                    {node.options?.length || 0} {isBn ? 'বিকল্প' : 'options'}
                    {node.options?.some((o) => o.not_sure) ? ` · ✓ ${isBn ? 'নিশ্চিত না' : 'not-sure'}` : ''}
                  </div>
                )}
                {node.type === 'scale' && (
                  <div className="mt-1 ml-7 text-[10px] text-muted-foreground font-mono">
                    {node.min}–{node.max} · {node.context_key}
                  </div>
                )}
                {node.type === 'duration' && (
                  <div className="mt-1 ml-7 text-[10px] text-muted-foreground font-mono">
                    {node.options?.length || 0} {isBn ? 'সময় স্তর' : 'tiers'} · {node.context_key}
                  </div>
                )}
              </button>
            );
          })}

          {sortedNodes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              {isBn ? 'কোনো নোড পাওয়া যায়নি' : 'No nodes found'}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
