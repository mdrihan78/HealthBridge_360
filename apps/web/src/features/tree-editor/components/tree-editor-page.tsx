'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  Undo2,
  Redo2,
  Save,
  Upload,
  Download,
  Play,
  List,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Copy,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

import { getTree, fetchSymptoms, listTrees, duplicateTree, publishTree } from '../api/tree-api';
import { useTreeStore } from '../store/tree-store';
import { FlowCanvas } from './canvas/flow-canvas';
import { OutlineView } from './outline/outline-view';
import { InspectorPanel } from './inspector/inspector-panel';
import { ValidationPanel } from './validation/validation-panel';
import { SimulatorPanel } from './simulator/simulator-panel';
import { PublishDialog } from './dialogs/publish-dialog';
import { validateQuestionTree } from '../validation';
import { QuestionTree, QuestionTreeRecord } from '../types';

interface TreeEditorPageProps {
  id: string;
  locale: 'en' | 'bn';
}

type PanelTab = 'inspector' | 'validation' | 'simulator';

export function TreeEditorPage({ id, locale }: TreeEditorPageProps) {
  const isBn = locale === 'bn';
  const router = useRouter();

  // ── Queries ───────────────────────────────────────────────────────────────
  const treeQuery = useQuery({
    queryKey: ['tree', id],
    queryFn: () => getTree(id),
  });

  const symptomsQuery = useQuery({
    queryKey: ['symptoms'],
    queryFn: fetchSymptoms,
  });

  // Fetch all trees to find current published (for diff in publish dialog)
  const allTreesQuery = useQuery({
    queryKey: ['trees'],
    queryFn: listTrees,
  });

  // ── Store ──────────────────────────────────────────────────────────────────
  const {
    tree,
    record,
    isDirty,
    isSaving,
    validation,
    canUndo,
    canRedo,
    undo,
    redo,
    saveNow,
    importTreeJson,
    init,
  } = useTreeStore();

  // ── Local state ────────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = React.useState<'graph' | 'outline'>('graph');
  const [panelTab, setPanelTab] = React.useState<PanelTab>('inspector');
  const [showPublish, setShowPublish] = React.useState(false);
  const [isPublishing, setIsPublishing] = React.useState(false);
  const [showSimulator, setShowSimulator] = React.useState(false);
  const [showImport, setShowImport] = React.useState(false);
  const [importJson, setImportJson] = React.useState('');
  const [importError, setImportError] = React.useState('');
  const [isDuplicating, setIsDuplicating] = React.useState(false);

  // ── Init store once data loads ─────────────────────────────────────────────
  React.useEffect(() => {
    if (treeQuery.data && symptomsQuery.data) {
      init(treeQuery.data, symptomsQuery.data);
    }
  }, [treeQuery.data, symptomsQuery.data, init]);

  // ── Autosave (draft only, 2 s debounce) ───────────────────────────────────
  const autosaveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => {
    if (record?.status !== 'draft' || !isDirty) return;
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => { void saveNow(); }, 2000);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [tree, isDirty, record?.status, saveNow]);

  // ── Unsaved changes guard ─────────────────────────────────────────────────
  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) { e.preventDefault(); }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); if (canUndo()) undo(); }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); if (canRedo()) redo(); }
      if (ctrl && e.key === 's') { e.preventDefault(); if (record?.status === 'draft') void saveNow(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, canUndo, canRedo, saveNow, record?.status]);

  // ── Publish handler ────────────────────────────────────────────────────────
  const handleConfirmPublish = async () => {
    if (!record) return;
    setIsPublishing(true);
    try {
      await publishTree(record.id);
      setShowPublish(false);
      void treeQuery.refetch();
    } finally {
      setIsPublishing(false);
    }
  };

  // ── Import handler ─────────────────────────────────────────────────────────
  const handleImport = () => {
    setImportError('');
    try {
      const parsed = JSON.parse(importJson) as QuestionTree;
      const result = validateQuestionTree(parsed);
      if (result.errorCount > 0) {
        setImportError(
          isBn
            ? `আমদানি ব্যর্থ: ${result.errorCount}টি ত্রুটি পাওয়া গেছে`
            : `Import failed: ${result.errorCount} error(s) found`
        );
        return;
      }
      importTreeJson(parsed);
      setShowImport(false);
      setImportJson('');
    } catch {
      setImportError(isBn ? 'JSON পার্স ত্রুটি' : 'JSON parse error');
    }
  };

  // ── Export ─────────────────────────────────────────────────────────────────
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(tree, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tree-${record?.version ?? 'draft'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Duplicate ──────────────────────────────────────────────────────────────
  const handleDuplicate = async () => {
    if (!record) return;
    setIsDuplicating(true);
    try {
      const newRecord = await duplicateTree(record.id);
      router.push(`/admin/question-tree/${newRecord.id}`);
    } finally {
      setIsDuplicating(false);
    }
  };

  // ── Loading / Error states ─────────────────────────────────────────────────
  if (treeQuery.isLoading || symptomsQuery.isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-80" />
        <div className="flex gap-4 h-[70vh]">
          <Skeleton className="flex-1 rounded-2xl" />
          <Skeleton className="w-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (treeQuery.isError || !record) {
    return (
      <ErrorState
        title={isBn ? 'ট্রি লোড হয়নি' : 'Failed to load tree'}
        description={isBn ? 'পুনরায় চেষ্টা করুন।' : 'Please try again.'}
        onRetry={() => void treeQuery.refetch()}
      />
    );
  }

  const isReadOnly = record.status !== 'draft';
  const undoPossible = canUndo();
  const redoPossible = canRedo();
  const errorCount = validation?.errorCount ?? 0;
  const warningCount = validation?.warningCount ?? 0;

  // Current published tree record (for diff in publish dialog)
  const currentPublished: QuestionTreeRecord | null =
    allTreesQuery.data?.find((r) => r.status === 'published') ?? null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top toolbar */}
      <PageHeader
        title={`${record.name} v${record.version}`}
        description={
          isReadOnly
            ? (isBn
                ? `এই সংস্করণটি ${record.status === 'published' ? 'প্রকাশিত' : 'আর্কাইভড'} — শুধুমাত্র পড়ার যোগ্য।`
                : `This version is ${record.status} — read only.`)
            : undefined
        }
        backHref="/admin/question-tree"
        backLabel={isBn ? 'সব সংস্করণ' : 'All Versions'}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            {/* Save status */}
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {isSaving
                ? (isBn ? 'সংরক্ষণ হচ্ছে…' : 'Saving…')
                : isDirty
                ? (isBn ? '● অসংরক্ষিত' : '● Unsaved')
                : (isBn ? '✓ সংরক্ষিত' : '✓ Saved')}
            </span>

            {/* Undo/Redo */}
            <Button
              variant="ghost"
              size="icon"
              onClick={undo}
              disabled={!undoPossible || isReadOnly}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={redo}
              disabled={!redoPossible || isReadOnly}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="size-4" />
            </Button>

            <Separator orientation="vertical" className="h-6" />

            {/* Export */}
            <Button variant="ghost" size="sm" onClick={handleExport}>
              <Download className="size-4 mr-1" />
              {isBn ? 'রপ্তানি' : 'Export'}
            </Button>

            {/* Import (draft only) */}
            {!isReadOnly && (
              <Button variant="ghost" size="sm" onClick={() => setShowImport(true)}>
                <Upload className="size-4 mr-1" />
                {isBn ? 'আমদানি' : 'Import'}
              </Button>
            )}

            {/* Duplicate (read-only: primary action) */}
            {isReadOnly && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleDuplicate()}
                disabled={isDuplicating}
              >
                {isDuplicating
                  ? <Loader2 className="size-4 mr-1 animate-spin" />
                  : <Copy className="size-4 mr-1" />}
                {isBn ? 'ড্রাফট হিসেবে কপি করুন' : 'Duplicate as Draft'}
              </Button>
            )}

            {/* Simulator */}
            <Button variant="ghost" size="sm" onClick={() => setShowSimulator(true)}>
              <Play className="size-4 mr-1" />
              {isBn ? 'পরীক্ষা করুন' : 'Test Tree'}
            </Button>

            {/* Save (manual) */}
            {!isReadOnly && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void saveNow()}
                disabled={!isDirty || isSaving}
              >
                {isSaving
                  ? <Loader2 className="size-4 mr-1 animate-spin" />
                  : <Save className="size-4 mr-1" />}
                {isBn ? 'সংরক্ষণ করুন' : 'Save'}
              </Button>
            )}

            {/* Publish */}
            {!isReadOnly && (
              <Button
                size="sm"
                onClick={() => setShowPublish(true)}
                disabled={errorCount > 0}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isBn ? 'প্রকাশ করুন' : 'Publish'}
              </Button>
            )}
          </div>
        }
      />

      {/* Validation summary bar */}
      {(errorCount > 0 || warningCount > 0) && (
        <div
          className={`flex items-center gap-3 px-4 py-2 text-sm border-b ${
            errorCount > 0
              ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
          }`}
        >
          <AlertTriangle className="size-4 shrink-0" />
          <span>
            {errorCount > 0
              ? (isBn ? `${errorCount}টি ত্রুটি` : `${errorCount} error(s)`)
              : ''}
            {errorCount > 0 && warningCount > 0 ? ', ' : ''}
            {warningCount > 0
              ? (isBn ? `${warningCount}টি সতর্কতা` : `${warningCount} warning(s)`)
              : ''}
          </span>
          <button
            type="button"
            className="ml-auto text-xs underline"
            onClick={() => setPanelTab('validation')}
          >
            {isBn ? 'বিস্তারিত দেখুন' : 'View details'}
          </button>
        </div>
      )}

      {/* Read-only banner */}
      {isReadOnly && (
        <div className="flex items-center gap-2 px-4 py-2 text-sm bg-sky-50 dark:bg-sky-950/30 border-b border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300">
          <CheckCircle2 className="size-4 shrink-0" />
          {isBn
            ? `এই সংস্করণটি ${record.status === 'published' ? 'প্রকাশিত' : 'আর্কাইভড'} — সম্পাদনা করতে ড্রাফট হিসেবে কপি করুন।`
            : `This version is ${record.status} — duplicate it as a draft to edit.`}
        </div>
      )}

      {/* Main editor layout */}
      <div className="flex flex-1 min-h-0 gap-0">
        {/* Left: view area */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0 border-r border-border">
          {/* View toggle */}
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
            <button
              type="button"
              onClick={() => setViewMode('graph')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'graph'
                  ? 'bg-background text-foreground shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <GitMerge className="size-3.5" />
              {isBn ? 'গ্রাফ' : 'Graph'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'outline'
                  ? 'bg-background text-foreground shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <List className="size-3.5" />
              {isBn ? 'তালিকা' : 'Outline'}
            </button>
          </div>

          {/* View content */}
          <div className="flex-1 min-h-0 relative">
            {viewMode === 'graph' ? (
              <FlowCanvas locale={locale} />
            ) : (
              <OutlineView locale={locale} />
            )}
          </div>
        </div>

        {/* Right: inspector / validation / simulator tabs */}
        <div className="w-80 xl:w-96 flex flex-col min-h-0 shrink-0">
          <Tabs
            value={panelTab}
            onValueChange={(v) => setPanelTab(v as PanelTab)}
            className="flex flex-col flex-1 min-h-0"
          >
            <TabsList className="w-full rounded-none border-b border-border shrink-0 h-10 bg-muted/30 gap-0 p-0">
              <TabsTrigger
                value="inspector"
                className="flex-1 text-xs rounded-none h-full data-[state=active]:bg-background data-[state=active]:shadow-none border-r border-border"
              >
                {isBn ? 'ইন্সপেক্টর' : 'Inspector'}
              </TabsTrigger>
              <TabsTrigger
                value="validation"
                className="flex-1 text-xs rounded-none h-full data-[state=active]:bg-background data-[state=active]:shadow-none border-r border-border"
              >
                <span className="flex items-center gap-1">
                  {isBn ? 'যাচাই' : 'Validation'}
                  {errorCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="text-[9px] px-1 py-0 h-4 min-w-4"
                    >
                      {errorCount}
                    </Badge>
                  )}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="simulator"
                className="flex-1 text-xs rounded-none h-full data-[state=active]:bg-background data-[state=active]:shadow-none"
              >
                {isBn ? 'সিমুলেটর' : 'Simulator'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inspector" className="flex-1 min-h-0 overflow-auto m-0">
              <InspectorPanel locale={locale} readOnly={isReadOnly} />
            </TabsContent>
            <TabsContent value="validation" className="flex-1 min-h-0 overflow-auto m-0">
              <ValidationPanel locale={locale} />
            </TabsContent>
            <TabsContent value="simulator" className="flex-1 min-h-0 overflow-auto m-0">
              <SimulatorPanel locale={locale} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Publish dialog */}
      {showPublish && record && (
        <PublishDialog
          open={showPublish}
          onClose={() => setShowPublish(false)}
          onConfirm={() => void handleConfirmPublish()}
          targetTree={record}
          currentPublished={currentPublished}
          isPublishing={isPublishing}
          locale={locale}
        />
      )}

      {/* Simulator side drawer */}
      <Sheet open={showSimulator} onOpenChange={setShowSimulator}>
        <SheetContent side="right" className="w-96 p-0 flex flex-col">
          <SheetHeader className="p-4 border-b border-border shrink-0">
            <SheetTitle className="text-base">
              {isBn ? 'ট্রি পরীক্ষা করুন' : 'Test This Tree'}
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 min-h-0 overflow-auto">
            <SimulatorPanel locale={locale} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Import JSON dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isBn ? 'JSON আমদানি করুন' : 'Import JSON'}</DialogTitle>
            <DialogDescription>
              {isBn
                ? 'একটি বৈধ question_tree JSON পেস্ট করুন। এটি যাচাই করে বর্তমান ড্রাফটে লোড করা হবে।'
                : 'Paste a valid question_tree JSON. It will be validated and loaded into the current draft.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Textarea
              className="font-mono text-xs h-64"
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='{ "start": "q1", "nodes": { ... } }'
              spellCheck={false}
            />
            {importError && (
              <p className="text-sm text-red-600 dark:text-red-400">{importError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowImport(false)}>
              {isBn ? 'বাতিল করুন' : 'Cancel'}
            </Button>
            <Button
              onClick={handleImport}
              disabled={!importJson.trim()}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              {isBn ? 'আমদানি করুন' : 'Import'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
