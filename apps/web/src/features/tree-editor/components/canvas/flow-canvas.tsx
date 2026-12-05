'use client';

import * as React from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Node,
  Edge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useTreeStore } from '../../store/tree-store';
import { QuestionNodeComponent } from './question-node';
import { QuestionTree } from '../../types';
import { Search, Maximize2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeTypes: any = {
  question: QuestionNodeComponent,
};

interface FlowCanvasInnerProps {
  locale: 'en' | 'bn';
}

/**
 * Computes layered DAG positions for all nodes.
 */
function computeLayout(tree: QuestionTree): Record<string, { x: number; y: number }> {
  const nodes = tree.nodes || {};
  const nodeKeys = Object.keys(nodes);
  if (nodeKeys.length === 0) return {};

  const ranks: Record<string, number> = {};
  const visited = new Set<string>();

  // BFS from start to assign ranks
  const queue: Array<{ id: string; rank: number }> = [];
  if (tree.start && nodes[tree.start]) {
    queue.push({ id: tree.start, rank: 0 });
    ranks[tree.start] = 0;
    visited.add(tree.start);
  }

  while (queue.length > 0) {
    const { id, rank } = queue.shift()!;
    const node = nodes[id];
    if (!node) continue;

    const targets: string[] = [];
    if (node.type === 'single_choice') {
      node.options.forEach((o) => {
        if (o.next) targets.push(o.next);
      });
    } else if (node.type === 'multi_choice') {
      if (node.next) targets.push(node.next);
      node.options.forEach((o) => {
        if (o.next) targets.push(o.next);
      });
    } else if (node.type === 'scale' || node.type === 'duration') {
      if (node.next) targets.push(node.next);
    }

    for (const tgt of targets) {
      if (!nodes[tgt]) continue;
      const nextRank = rank + 1;
      if (ranks[tgt] === undefined || nextRank > ranks[tgt]) {
        ranks[tgt] = nextRank;
      }
      if (!visited.has(tgt)) {
        visited.add(tgt);
        queue.push({ id: tgt, rank: nextRank });
      }
    }
  }

  // Handle orphan nodes (not reached from start)
  for (const k of nodeKeys) {
    if (ranks[k] === undefined) {
      ranks[k] = 0;
    }
  }

  // Group by rank
  const rankGroups: Record<number, string[]> = {};
  for (const [k, r] of Object.entries(ranks)) {
    if (!rankGroups[r]) rankGroups[r] = [];
    rankGroups[r].push(k);
  }

  const positions: Record<string, { x: number; y: number }> = {};
  const X_SPACING = 340;
  const Y_SPACING = 250;

  for (const [rankStr, group] of Object.entries(rankGroups)) {
    const r = parseInt(rankStr, 10);
    const count = group.length;
    const startX = -((count - 1) * X_SPACING) / 2;

    group.forEach((id, idx) => {
      positions[id] = {
        x: startX + idx * X_SPACING,
        y: r * Y_SPACING,
      };
    });
  }

  return positions;
}

function FlowCanvasInner({ locale }: FlowCanvasInnerProps) {
  const {
    tree,
    selectedNodeId,
    selectNode,
    highlightedPathNodeIds,
    validation,
  } = useTreeStore();

  const reactFlow = useReactFlow();
  const [searchTerm, setSearchTerm] = React.useState('');

  const isBn = locale === 'bn';

  // Compute orphan & dead end sets from validation
  const orphanSet = React.useMemo(() => {
    const set = new Set<string>();
    validation.issues.forEach((iss) => {
      if (iss.rule === 'UNREACHABLE_NODE' && iss.nodeId) {
        set.add(iss.nodeId);
      }
    });
    return set;
  }, [validation]);

  const deadEndSet = React.useMemo(() => {
    const set = new Set<string>();
    validation.issues.forEach((iss) => {
      if (iss.rule === 'DEAD_END' && iss.nodeId) {
        set.add(iss.nodeId);
      }
    });
    return set;
  }, [validation]);

  // Build ReactFlow Nodes and Edges
  const { flowNodes, flowEdges } = React.useMemo(() => {
    const nodes = tree.nodes || {};
    const layout = computeLayout(tree);

    const fNodes: Node[] = [];
    const fEdges: Edge[] = [];

    const highlightedPathSet = new Set(highlightedPathNodeIds);

    for (const [nodeId, node] of Object.entries(nodes)) {
      const pos = layout[nodeId] || { x: 0, y: 0 };
      const isSelected = selectedNodeId === nodeId;
      const isHighlighted = highlightedPathSet.has(nodeId);
      const isStart = tree.start === nodeId;
      const isOrphan = orphanSet.has(nodeId);
      const isDeadEnd = deadEndSet.has(nodeId);

      const hasI18nComplete =
        node.type === 'end'
          ? true
          : Boolean(node.text?.en?.trim() && node.text?.bn?.trim());

      fNodes.push({
        id: nodeId,
        type: 'question',
        position: pos,
        data: {
          id: nodeId,
          node,
          isStart,
          isSelected,
          isHighlighted,
          isOrphan,
          isDeadEnd,
          locale,
          hasI18nComplete,
          onSelectNode: (id: string) => selectNode(id),
        },
      });

      // Construct Edges
      if (node.type === 'single_choice') {
        node.options.forEach((opt, idx) => {
          if (opt.next && nodes[opt.next]) {
            const edgeId = `e-${nodeId}-${opt.next}-${opt.id || idx}`;
            const isOnPath =
              highlightedPathSet.has(nodeId) && highlightedPathSet.has(opt.next);

            const optLabel = isBn
              ? opt.label?.bn || opt.label?.en || opt.id
              : opt.label?.en || opt.label?.bn || opt.id;

            fEdges.push({
              id: edgeId,
              source: nodeId,
              target: opt.next,
              label: optLabel.length > 25 ? optLabel.slice(0, 22) + '...' : optLabel,
              labelStyle: {
                fontSize: 10,
                fill: isOnPath ? '#0E7378' : '#5B7A8C',
                fontWeight: isOnPath ? 700 : 500,
              },
              labelBgPadding: [6, 3],
              labelBgBorderRadius: 4,
              labelBgStyle: {
                fill: '#FFFFFF',
                stroke: isOnPath ? '#0E7378' : '#DDE7EA',
                strokeWidth: 1,
              },
              animated: isOnPath,
              style: {
                stroke: isOnPath ? '#0E7378' : '#A9BCC7',
                strokeWidth: isOnPath ? 3 : 1.5,
              },
              markerEnd: {
                type: MarkerType.ArrowClosed,
                width: 14,
                height: 14,
                color: isOnPath ? '#0E7378' : '#A9BCC7',
              },
            });
          }
        });
      } else if (node.type === 'multi_choice') {
        const nextTarget = node.next;
        if (nextTarget && nodes[nextTarget]) {
          const edgeId = `e-${nodeId}-${nextTarget}-multi`;
          const isOnPath =
            highlightedPathSet.has(nodeId) && highlightedPathSet.has(nextTarget);

          fEdges.push({
            id: edgeId,
            source: nodeId,
            target: nextTarget,
            label: isBn ? 'পরবর্তী ধাপ' : 'Next',
            style: {
              stroke: isOnPath ? '#0E7378' : '#A9BCC7',
              strokeWidth: isOnPath ? 3 : 1.5,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: isOnPath ? '#0E7378' : '#A9BCC7',
            },
          });
        }
      } else if (node.type === 'scale' || node.type === 'duration') {
        const nextTarget = node.next;
        if (nextTarget && nodes[nextTarget]) {
          const edgeId = `e-${nodeId}-${nextTarget}-seq`;
          const isOnPath =
            highlightedPathSet.has(nodeId) && highlightedPathSet.has(nextTarget);

          fEdges.push({
            id: edgeId,
            source: nodeId,
            target: nextTarget,
            label: node.type === 'scale' ? `${node.min} - ${node.max}` : undefined,
            style: {
              stroke: isOnPath ? '#0E7378' : '#A9BCC7',
              strokeWidth: isOnPath ? 3 : 1.5,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: isOnPath ? '#0E7378' : '#A9BCC7',
            },
          });
        }
      }
    }

    return { flowNodes: fNodes, flowEdges: fEdges };
  }, [
    tree,
    selectedNodeId,
    highlightedPathNodeIds,
    orphanSet,
    deadEndSet,
    locale,
    selectNode,
    isBn,
  ]);

  const [, , onNodesChange] = useNodesState(flowNodes);
  const [, , onEdgesChange] = useEdgesState(flowEdges);

  // Jump to selected node
  const handleSearchJump = (targetId: string) => {
    if (!targetId || !tree.nodes[targetId]) return;
    selectNode(targetId);
    reactFlow.fitView({
      nodes: [{ id: targetId }],
      duration: 600,
      padding: 0.5,
    });
  };

  const filteredNodeIds = React.useMemo(() => {
    if (!searchTerm.trim()) return [];
    const term = searchTerm.toLowerCase();
    return Object.entries(tree.nodes)
      .filter(([id, n]) => {
        if (id.toLowerCase().includes(term)) return true;
        if (n.text?.en?.toLowerCase().includes(term)) return true;
        if (n.text?.bn?.includes(term)) return true;
        return false;
      })
      .map(([id]) => id)
      .slice(0, 5);
  }, [searchTerm, tree.nodes]);

  const handleFitView = () => {
    reactFlow.fitView({ duration: 500, padding: 0.2 });
  };

  return (
    <div className="relative h-full w-full bg-slate-50/60 dark:bg-slate-950/40">
      {/* Floating Toolbar: Search, Auto Layout, Stats */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isBn ? 'নোড আইডি বা লেখা খুঁজুন...' : 'Search node or question...'}
            className="pl-8 pr-3 h-9 text-xs bg-background/90 backdrop-blur shadow-sm rounded-xl border-border/80"
          />

          {filteredNodeIds.length > 0 && searchTerm && (
            <div className="absolute top-10 left-0 right-0 bg-popover border border-border rounded-xl shadow-lg p-1.5 z-20 max-h-48 overflow-y-auto">
              {filteredNodeIds.map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    handleSearchJump(id);
                    setSearchTerm('');
                  }}
                  className="w-full text-left px-2 py-1.5 text-xs rounded hover:bg-accent flex items-center justify-between"
                >
                  <span className="font-mono text-[11px] truncate">{id}</span>
                  <span className="text-[10px] text-muted-foreground font-sans">
                    {tree.nodes[id]?.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleFitView}
          title={isBn ? 'স্ক্রিনে ফিট করুন' : 'Fit to screen'}
          className="h-9 px-3 gap-1.5 text-xs bg-background/90 backdrop-blur rounded-xl shadow-sm"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{isBn ? 'ফিট স্ক্রিন' : 'Fit View'}</span>
        </Button>
      </div>

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        minZoom={0.15}
        maxZoom={1.6}
        defaultViewport={{ x: 0, y: 0, zoom: 0.7 }}
        proOptions={{ hideAttribution: true }}
        className="touch-none"
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#5B7A8C" className="opacity-20" />
        <Controls
          showInteractive={false}
          className="!bottom-4 !left-4 !bg-background/90 !border-border !rounded-xl !shadow-sm !overflow-hidden"
        />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(node: Node) => {
            const n = tree.nodes[node.id];
            if (!n) return '#A9BCC7';
            if (n.type === 'single_choice') return '#0E7378';
            if (n.type === 'multi_choice') return '#E8A200';
            if (n.type === 'scale') return '#2FA8A3';
            if (n.type === 'duration') return '#1E9E5A';
            return '#1D4357';
          }}
          className="!bottom-4 !right-4 !rounded-xl !border-border !bg-background/80 !shadow-sm"
        />
      </ReactFlow>
    </div>
  );
}

export function FlowCanvas(props: FlowCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
