'use client';

import * as React from 'react';
import { useTreeStore } from '../../store/tree-store';
import {
  MultiChoiceNode,
  ScaleNode,
  DurationNode,
  ChoiceOption,
  LocalizedText,
  SymptomCatalogItem,
} from '../../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  PlusCircle,
  Trash2,
  GripVertical,
  Star,
  X,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';

interface InspectorPanelProps {
  locale: 'en' | 'bn';
  readOnly?: boolean;
}

interface LocalizedFieldProps {
  label: string;
  value: LocalizedText;
  onChange: (val: LocalizedText) => void;
  textarea?: boolean;
  readOnly?: boolean;
}

function LocalizedField({ label, value, onChange, textarea, readOnly }: LocalizedFieldProps) {
  const Component = textarea ? Textarea : Input;
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        {label}
      </Label>
      <div className="grid grid-cols-1 gap-1.5">
        <div className="flex gap-1.5">
          <span className="shrink-0 text-[10px] font-mono text-muted-foreground w-7 mt-2.5">EN</span>
          <Component
            value={value?.en || ''}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className="text-sm h-9"
            disabled={readOnly}
            rows={textarea ? 2 : undefined}
          />
        </div>
        <div className="flex gap-1.5">
          <span className="shrink-0 text-[10px] font-mono text-muted-foreground w-7 mt-2.5">বাং</span>
          <Component
            value={value?.bn || ''}
            onChange={(e) => onChange({ ...value, bn: e.target.value })}
            className="text-sm h-9 font-bangla"
            disabled={readOnly}
            rows={textarea ? 2 : undefined}
          />
        </div>
      </div>
    </div>
  );
}

interface SymptomPickerProps {
  selected: string[];
  catalog: SymptomCatalogItem[];
  onChange: (tags: string[]) => void;
  label: string;
  locale: 'en' | 'bn';
  readOnly?: boolean;
}

function SymptomPicker({ selected, catalog, onChange, label, locale, readOnly }: SymptomPickerProps) {
  const [search, setSearch] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const isBn = locale === 'bn';

  const filtered = catalog
    .filter((s) => {
      const q = search.toLowerCase();
      return (
        s.tag.includes(q) ||
        s.name_en.toLowerCase().includes(q) ||
        s.name_bn.includes(q)
      );
    })
    .slice(0, 20);

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</Label>
      <div className="flex flex-wrap gap-1 min-h-8 p-1.5 rounded-xl border border-border bg-background">
        {selected.map((tag) => {
          const sym = catalog.find((s) => s.tag === tag);
          return (
            <Badge key={tag} variant="secondary" className="text-[11px] gap-1 pr-1">
              <span>{isBn ? sym?.name_bn || tag : sym?.name_en || tag}</span>
              {!readOnly && (
                <button
                  onClick={() => onChange(selected.filter((t) => t !== tag))}
                  className="hover:text-destructive ml-0.5 transition-colors"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </Badge>
          );
        })}
        {!readOnly && (
          <button
            onClick={() => setOpen(!open)}
            className="text-xs text-primary hover:underline flex items-center gap-0.5 ml-1"
          >
            <PlusCircle className="h-3 w-3" />
            {isBn ? 'যোগ করুন' : 'Add'}
          </button>
        )}
      </div>

      {open && !readOnly && (
        <div className="border border-border rounded-xl shadow-md bg-popover p-2 space-y-1.5">
          <div className="relative">
            <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isBn ? 'লক্ষণ খুঁজুন...' : 'Search symptoms...'}
              className="pl-7 h-8 text-xs"
            />
          </div>
          <ScrollArea className="h-40">
            <div className="space-y-0.5">
              {filtered.map((s) => (
                <button
                  key={s.tag}
                  onClick={() => {
                    const newSel = selected.includes(s.tag)
                      ? selected.filter((t) => t !== s.tag)
                      : [...selected, s.tag];
                    onChange(newSel);
                  }}
                  className={cn(
                    'w-full text-left px-2 py-1 rounded text-xs hover:bg-accent flex items-center justify-between',
                    selected.includes(s.tag) && 'bg-primary/10 text-primary font-medium'
                  )}
                >
                  <span>{isBn ? s.name_bn : s.name_en}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{s.tag}</span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}

interface SortableOptionProps {
  option: ChoiceOption;
  index: number;
  nodeId: string;
  catalog: SymptomCatalogItem[];
  locale: 'en' | 'bn';
  readOnly?: boolean;
  nodeIds: string[];
}

function SortableOption({ option, nodeId, catalog, locale, readOnly, nodeIds }: SortableOptionProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: option.id });
  const { updateOption, removeOption, tree } = useTreeStore();
  const isBn = locale === 'bn';

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="border border-border rounded-xl p-2.5 bg-background/70 space-y-2">
      {/* Drag handle + Option header */}
      <div className="flex items-center gap-1.5">
        {!readOnly && (
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-muted-foreground p-0.5"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
        <span className="text-[10px] font-mono text-muted-foreground">#{option.id}</span>
        <div className="flex items-center gap-1 ml-auto">
          {option.not_sure && (
            <Badge variant="outline" className="text-[10px] h-5">
              {isBn ? 'নিশ্চিত না' : 'Not sure'}
            </Badge>
          )}
          {!readOnly && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive hover:bg-destructive/10"
              onClick={() => removeOption(nodeId, option.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Option label */}
      <LocalizedField
        label={isBn ? 'বিকল্প লেবেল' : 'Option label'}
        value={option.label}
        onChange={(label) => updateOption(nodeId, option.id, { label })}
        readOnly={readOnly}
      />

      {/* Not sure toggle */}
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">
          {isBn ? '"নিশ্চিত নই" বিকল্প' : '"Not sure" option'}
        </Label>
        <Switch
          checked={option.not_sure === true}
          onCheckedChange={(v) => updateOption(nodeId, option.id, { not_sure: v })}
          disabled={readOnly}
        />
      </div>

      {/* Symptoms */}
      <SymptomPicker
        label={isBn ? 'সংযুক্ত লক্ষণ' : 'Symptoms added'}
        selected={option.symptoms || []}
        catalog={catalog}
        onChange={(symptoms) => updateOption(nodeId, option.id, { symptoms })}
        locale={locale}
        readOnly={readOnly}
      />

      {/* Absent symptoms */}
      <SymptomPicker
        label={isBn ? 'অনুপস্থিত লক্ষণ' : 'Absent symptoms'}
        selected={option.absent_symptoms || []}
        catalog={catalog}
        onChange={(absent_symptoms) => updateOption(nodeId, option.id, { absent_symptoms })}
        locale={locale}
        readOnly={readOnly}
      />

      {/* Next node picker */}
      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          {isBn ? 'পরবর্তী নোড' : 'Next node'}
        </Label>
        <select
          className="w-full h-8 text-xs rounded-xl border border-border bg-background mt-1 px-2"
          value={option.next || ''}
          onChange={(e) => updateOption(nodeId, option.id, { next: e.target.value })}
          disabled={readOnly}
        >
          <option value="">{isBn ? '— নির্বাচন করুন —' : '— select target —'}</option>
          {nodeIds.map((id) => (
            <option key={id} value={id}>
              {id} ({tree.nodes[id]?.type})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function InspectorPanel({ locale, readOnly }: InspectorPanelProps) {
  const {
    tree,
    selectedNodeId,
    symptomsCatalog,
    updateNode,
    addNode,
    addOption,
    deleteNode,
    setStartNode,
    reorderOptions,
  } = useTreeStore();

  const isBn = locale === 'bn';
  const sensors = useSensors(useSensor(PointerSensor));

  const node = selectedNodeId ? tree.nodes[selectedNodeId] : null;
  const nodeIds = Object.keys(tree.nodes);

  if (!selectedNodeId || !node) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
        <Star className="h-8 w-8 opacity-20" />
        <p className="text-sm">{isBn ? 'পরিদর্শনের জন্য একটি নোড নির্বাচন করুন' : 'Select a node to inspect'}</p>
      </div>
    );
  }

  const isStart = tree.start === selectedNodeId;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    if (node.type === 'single_choice' || node.type === 'multi_choice') {
      const oldIdx = node.options.findIndex((o) => o.id === active.id);
      const newIdx = node.options.findIndex((o) => o.id === over.id);
      if (oldIdx !== -1 && newIdx !== -1) {
        reorderOptions(selectedNodeId, oldIdx, newIdx);
      }
    }
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-3 space-y-4">
        {/* Node header */}
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-mono text-muted-foreground truncate">#{selectedNodeId}</div>
            <Badge variant="outline" className="text-[11px] mt-0.5 capitalize">{node.type.replace('_', ' ')}</Badge>
          </div>
          <div className="flex flex-col gap-1 items-end shrink-0">
            {!isStart && node.type !== 'end' && !readOnly && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={() => setStartNode(selectedNodeId)}
              >
                <Star className="h-3 w-3" />
                {isBn ? 'শুরু হিসেবে সেট' : 'Set as Start'}
              </Button>
            )}
            {isStart && (
              <span className="text-xs font-semibold text-primary flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-current" />
                {isBn ? 'শুরু নোড' : 'Start Node'}
              </span>
            )}
          </div>
        </div>

        {node.type !== 'end' && (
          <>
            {/* Safety toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                <div>
                  <div className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                    {isBn ? 'জরুরি সুরক্ষা প্রশ্ন' : 'Safety screening'}
                  </div>
                  <div className="text-[10px] text-rose-600 dark:text-rose-400">
                    {isBn ? 'এই প্রশ্নটি জরুরি লক্ষণ বাছাই করে' : 'Marks as emergency-first check'}
                  </div>
                </div>
              </div>
              <Switch
                checked={node.safety === true}
                onCheckedChange={(v) => updateNode(selectedNodeId, { safety: v })}
                disabled={readOnly}
              />
            </div>

            {/* Text fields */}
            <LocalizedField
              label={isBn ? 'প্রশ্নের বিবরণ' : 'Question text'}
              value={node.text || { en: '', bn: '' }}
              onChange={(text) => updateNode(selectedNodeId, { text })}
              textarea
              readOnly={readOnly}
            />
            <LocalizedField
              label={isBn ? 'সহায়িকা বার্তা (ঐচ্ছিক)' : 'Help text (optional)'}
              value={node.help || { en: '', bn: '' }}
              onChange={(help) => updateNode(selectedNodeId, { help })}
              readOnly={readOnly}
            />
          </>
        )}

        {/* Type-specific fields */}
        {(node.type === 'single_choice' || node.type === 'multi_choice') && (
          <>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {isBn ? 'বিকল্পসমূহ' : 'Options'}
              </h4>
              {!readOnly && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => addOption(selectedNodeId)}
                >
                  <PlusCircle className="h-3 w-3" />
                  {isBn ? 'বিকল্প যোগ' : 'Add option'}
                </Button>
              )}
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={(node.options || []).map((o) => o.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {(node.options || []).map((opt, idx) => (
                    <SortableOption
                      key={opt.id}
                      option={opt}
                      index={idx}
                      nodeId={selectedNodeId}
                      catalog={symptomsCatalog}
                      locale={locale}
                      readOnly={readOnly}
                      nodeIds={nodeIds}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {node.type === 'multi_choice' && (
              <>
                <div className="flex items-center justify-between p-2 rounded-xl border border-border">
                  <Label className="text-xs">{isBn ? '"কোনোটি নয়" বিকল্প দেখান' : 'Show "None of these" option'}</Label>
                  <Switch
                    checked={node.none_option === true}
                    onCheckedChange={(v) => updateNode(selectedNodeId, { none_option: v })}
                    disabled={readOnly}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">
                    {isBn ? 'ডিফল্ট পরবর্তী নোড' : 'Default next node'}
                  </Label>
                  <select
                    className="w-full h-8 text-xs rounded-xl border border-border bg-background px-2"
                    value={(node as MultiChoiceNode).next || ''}
                    onChange={(e) => updateNode(selectedNodeId, { next: e.target.value })}
                    disabled={readOnly}
                  >
                    <option value="">{isBn ? '— নির্বাচন করুন —' : '— select —'}</option>
                    {nodeIds.map((id) => (
                      <option key={id} value={id}>
                        {id} ({tree.nodes[id]?.type})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </>
        )}

        {node.type === 'scale' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">{isBn ? 'সর্বনিম্ন মান' : 'Min'}</Label>
                <Input
                  type="number"
                  value={(node as ScaleNode).min ?? 1}
                  onChange={(e) => updateNode(selectedNodeId, { min: parseInt(e.target.value, 10) })}
                  className="h-8 text-sm"
                  disabled={readOnly}
                />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">{isBn ? 'সর্বোচ্চ মান' : 'Max'}</Label>
                <Input
                  type="number"
                  value={(node as ScaleNode).max ?? 10}
                  onChange={(e) => updateNode(selectedNodeId, { max: parseInt(e.target.value, 10) })}
                  className="h-8 text-sm"
                  disabled={readOnly}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-1 block">
                {isBn ? 'প্রসঙ্গ কী (context_key)' : 'Context key'}
              </Label>
              <Input
                value={(node as ScaleNode).context_key || ''}
                onChange={(e) => updateNode(selectedNodeId, { context_key: e.target.value })}
                className="h-8 text-sm font-mono"
                placeholder="e.g. abdominal_pain"
                disabled={readOnly}
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">
                {isBn ? 'পরবর্তী নোড' : 'Next node'}
              </Label>
              <select
                className="w-full h-8 text-xs rounded-xl border border-border bg-background px-2"
                value={(node as ScaleNode).next || ''}
                onChange={(e) => updateNode(selectedNodeId, { next: e.target.value })}
                disabled={readOnly}
              >
                <option value="">{isBn ? '— নির্বাচন করুন —' : '— select —'}</option>
                {nodeIds.map((id) => (
                  <option key={id} value={id}>{id} ({tree.nodes[id]?.type})</option>
                ))}
              </select>
            </div>
          </>
        )}

        {node.type === 'duration' && (
          <>
            <div>
              <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-1 block">
                {isBn ? 'প্রসঙ্গ কী (context_key)' : 'Context key'}
              </Label>
              <Input
                value={(node as DurationNode).context_key || ''}
                onChange={(e) => updateNode(selectedNodeId, { context_key: e.target.value })}
                className="h-8 text-sm font-mono"
                placeholder="e.g. high_fever"
                disabled={readOnly}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isBn ? 'সময়সীমার বিকল্পসমূহ' : 'Duration options'}
                </h4>
                {!readOnly && (
                  <Button
                    variant="outline" size="sm" className="h-7 text-xs gap-1"
                    onClick={() => useTreeStore.getState().addDurationOption(selectedNodeId)}
                  >
                    <PlusCircle className="h-3 w-3" />
                    {isBn ? 'যোগ' : 'Add'}
                  </Button>
                )}
              </div>
              {((node as DurationNode).options || []).map((opt) => (
                <div key={opt.id} className="border border-border rounded-xl p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-muted-foreground">#{opt.id}</span>
                    {!readOnly && (
                      <Button
                        variant="ghost" size="icon"
                        className="h-6 w-6 text-destructive hover:bg-destructive/10"
                        onClick={() => useTreeStore.getState().removeDurationOption(selectedNodeId, opt.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <LocalizedField
                    label={isBn ? 'লেবেল' : 'Label'}
                    value={opt.label}
                    onChange={(label) => useTreeStore.getState().updateDurationOption(selectedNodeId, opt.id, { label })}
                    readOnly={readOnly}
                  />
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1 block">{isBn ? 'সময় (ঘণ্টায়)' : 'Hours'}</Label>
                    <Input
                      type="number"
                      value={opt.hours}
                      onChange={(e) => useTreeStore.getState().updateDurationOption(selectedNodeId, opt.id, { hours: parseInt(e.target.value, 10) })}
                      className="h-8 text-sm"
                      disabled={readOnly}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1 block">
                {isBn ? 'পরবর্তী নোড' : 'Next node'}
              </Label>
              <select
                className="w-full h-8 text-xs rounded-xl border border-border bg-background px-2"
                value={(node as DurationNode).next || ''}
                onChange={(e) => updateNode(selectedNodeId, { next: e.target.value })}
                disabled={readOnly}
              >
                <option value="">{isBn ? '— নির্বাচন করুন —' : '— select —'}</option>
                {nodeIds.map((id) => (
                  <option key={id} value={id}>{id} ({tree.nodes[id]?.type})</option>
                ))}
              </select>
            </div>
          </>
        )}

        {node.type === 'end' && (
          <div className="text-sm text-muted-foreground text-center py-4">
            {isBn
              ? 'এটি একটি সমাপ্তি নোড। কোনো সম্পাদনার প্রয়োজন নেই।'
              : 'This is a terminal end node. No fields to edit.'}
          </div>
        )}

        {/* Add child node quick-action */}
        {!readOnly && node.type !== 'end' && (
          <div className="pt-2 border-t border-border space-y-1.5">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              {isBn ? 'নতুন শিশু নোড যোগ' : 'Add child node'}
            </h4>
            <div className="grid grid-cols-2 gap-1.5">
              {(['single_choice', 'multi_choice', 'scale', 'duration', 'end'] as const).map((t) => (
                <Button
                  key={t}
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => addNode(t)}
                >
                  {t.replace('_', ' ')}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Delete node */}
        {!readOnly && node.type !== 'end' && (
          <Button
            variant="destructive"
            size="sm"
            className="w-full h-8 text-xs"
            onClick={() => {
              const result = deleteNode(selectedNodeId);
              if (result.referringNodes.length > 0) {
                // Warn user about references
                console.warn('Deleted node with references:', result.referringNodes);
              }
            }}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            {isBn ? 'নোড মুছুন' : 'Delete node'}
          </Button>
        )}
      </div>
    </ScrollArea>
  );
}
