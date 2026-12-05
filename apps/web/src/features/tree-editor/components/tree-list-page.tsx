'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { listTrees, createDraft, duplicateTree, publishTree, archiveTree } from '../api/tree-api';
import { QuestionTreeRecord, TreeStatus } from '../types';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PublishDialog } from './dialogs/publish-dialog';
import {
  PlusCircle,
  Copy,
  Pencil,
  Archive,
  Share2,
  MoreVertical,
  GitFork,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface TreeListPageProps {
  locale: 'en' | 'bn';
}

function StatusBadge({ status, locale }: { status: TreeStatus; locale: 'en' | 'bn' }) {
  const isBn = locale === 'bn';
  const labels: Record<TreeStatus, string> = {
    draft: isBn ? 'খসড়া' : 'Draft',
    published: isBn ? 'প্রকাশিত' : 'Published',
    archived: isBn ? 'সংরক্ষণাগারে' : 'Archived',
  };
  const styles: Record<TreeStatus, string> = {
    draft: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/30 dark:text-amber-300',
    published: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-300',
    archived: 'bg-muted text-muted-foreground',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border',
      styles[status]
    )}>
      {status === 'published' && <CheckCircle2 className="h-2.5 w-2.5" />}
      {status === 'draft' && <Clock className="h-2.5 w-2.5" />}
      {labels[status]}
    </span>
  );
}

export function TreeListPage({ locale }: TreeListPageProps) {
  const isBn = locale === 'bn';
  const router = useRouter();
  const qc = useQueryClient();

  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [newDraftName, setNewDraftName] = React.useState('');
  const [publishTarget, setPublishTarget] = React.useState<QuestionTreeRecord | null>(null);

  const { data: trees = [], isLoading, error } = useQuery({
    queryKey: ['question_trees'],
    queryFn: listTrees,
  });

  const currentPublished = trees.find((t) => t.status === 'published');

  const createMutation = useMutation({
    mutationFn: (name: string) => createDraft(name),
    onSuccess: (record) => {
      qc.invalidateQueries({ queryKey: ['question_trees'] });
      setCreateDialogOpen(false);
      setNewDraftName('');
      router.push(`/admin/question-tree/${record.id}`);
      toast.success(isBn ? 'খসড়া তৈরি হয়েছে' : 'Draft created');
    },
    onError: () => toast.error(isBn ? 'খসড়া তৈরিতে ব্যর্থ' : 'Failed to create draft'),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => duplicateTree(id),
    onSuccess: (record) => {
      qc.invalidateQueries({ queryKey: ['question_trees'] });
      toast.success(isBn ? 'নকল খসড়া তৈরি হয়েছে' : 'Duplicate created');
      router.push(`/admin/question-tree/${record.id}`);
    },
    onError: () => toast.error(isBn ? 'নকল করতে ব্যর্থ' : 'Failed to duplicate'),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => publishTree(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['question_trees'] });
      setPublishTarget(null);
      toast.success(isBn ? 'ট্রি সফলভাবে প্রকাশিত হয়েছে' : 'Tree published successfully');
    },
    onError: () => toast.error(isBn ? 'প্রকাশে ব্যর্থ' : 'Failed to publish'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => archiveTree(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['question_trees'] });
      toast.success(isBn ? 'ট্রি সংরক্ষণাগারে রাখা হয়েছে' : 'Tree archived');
    },
    onError: () => toast.error(isBn ? 'সংরক্ষণাগারে রাখতে ব্যর্থ' : 'Failed to archive'),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBn ? 'প্রশ্নমালা ট্রি সংস্করণসমূহ' : 'Question Tree Versions'}
        description={
          isBn
            ? 'রোগী ইন্টারভিউতে ব্যবহৃত প্রশ্নমালার সংস্করণ ও শাখা বিন্যাস ব্যবস্থাপনা।'
            : 'Manage clinical interview decision trees for the patient Akinator engine.'
        }
        actions={
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="gap-1.5"
          >
            <PlusCircle className="h-4 w-4" />
            {isBn ? 'নতুন খসড়া' : 'New Draft'}
          </Button>
        }
      />

      {/* Trees table */}
      {isLoading ? (
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="p-4 space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 p-6 text-center text-rose-600 text-sm">
          {isBn ? 'ট্রি লোড করতে ব্যর্থ।' : 'Failed to load question trees.'}
        </div>
      ) : trees.length === 0 ? (
        <div className="rounded-2xl border border-border p-10 flex flex-col items-center gap-3 text-center">
          <GitFork className="h-10 w-10 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium text-foreground">{isBn ? 'এখনো কোনো সংস্করণ নেই' : 'No tree versions yet'}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {isBn ? 'প্রথম খসড়া তৈরি করে শুরু করুন।' : 'Create your first draft to begin.'}
            </p>
          </div>
          <Button size="sm" onClick={() => setCreateDialogOpen(true)} className="mt-2 gap-1">
            <PlusCircle className="h-3.5 w-3.5" />
            {isBn ? 'খসড়া তৈরি করুন' : 'Create draft'}
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="text-xs">{isBn ? 'সংস্করণ' : 'Version'}</TableHead>
                <TableHead className="text-xs">{isBn ? 'নাম' : 'Name'}</TableHead>
                <TableHead className="text-xs">{isBn ? 'অবস্থা' : 'Status'}</TableHead>
                <TableHead className="text-xs">{isBn ? 'লেখক' : 'Author'}</TableHead>
                <TableHead className="text-xs">{isBn ? 'আপডেট' : 'Updated'}</TableHead>
                <TableHead className="text-xs text-right">{isBn ? 'নোড' : 'Nodes'}</TableHead>
                <TableHead className="text-xs text-right">{isBn ? 'কার্যক্রম' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trees.map((tree) => (
                <TableRow
                  key={tree.id}
                  className={cn(
                    'cursor-pointer hover:bg-muted/30',
                    tree.status === 'published' && 'bg-emerald-50/30 dark:bg-emerald-950/10'
                  )}
                  onClick={() => router.push(`/admin/question-tree/${tree.id}`)}
                >
                  <TableCell className="font-mono text-sm font-semibold">
                    v{tree.version}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium line-clamp-1">{tree.name}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tree.status} locale={locale} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {tree.author_name || '—'}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {tree.updated_at
                      ? formatDistanceToNow(new Date(tree.updated_at), { addSuffix: true })
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    {tree.node_count ?? '?'}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem onClick={() => router.push(`/admin/question-tree/${tree.id}`)}>
                          <Pencil className="h-3.5 w-3.5 mr-2" />
                          {isBn ? 'সম্পাদনা করুন' : 'Open editor'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => duplicateMutation.mutate(tree.id)}>
                          <Copy className="h-3.5 w-3.5 mr-2" />
                          {isBn ? 'নকল করুন' : 'Duplicate'}
                        </DropdownMenuItem>
                        {tree.status === 'draft' && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setPublishTarget(tree)}>
                              <Share2 className="h-3.5 w-3.5 mr-2" />
                              {isBn ? 'প্রকাশ করুন' : 'Publish'}
                            </DropdownMenuItem>
                          </>
                        )}
                        {(tree.status === 'draft' || tree.status === 'published') && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-muted-foreground"
                              onClick={() => archiveMutation.mutate(tree.id)}
                            >
                              <Archive className="h-3.5 w-3.5 mr-2" />
                              {isBn ? 'সংরক্ষণাগারে রাখুন' : 'Archive'}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create Draft Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{isBn ? 'নতুন খসড়া তৈরি' : 'Create New Draft'}</DialogTitle>
            <DialogDescription>
              {isBn
                ? 'একটি নতুন ফাঁকা ক্লিনিকাল ইন্টারভিউ ট্রি শুরু করুন।'
                : 'Start a fresh blank clinical interview tree.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block">{isBn ? 'খসড়ার নাম' : 'Draft name'}</Label>
              <Input
                value={newDraftName}
                onChange={(e) => setNewDraftName(e.target.value)}
                placeholder={isBn ? 'যেমন: সংস্করণ ২ — বর্ষার রোগ' : 'e.g. Version 2 — Monsoon Diseases'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newDraftName.trim()) {
                    createMutation.mutate(newDraftName.trim());
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              {isBn ? 'বাতিল' : 'Cancel'}
            </Button>
            <Button
              onClick={() => {
                if (newDraftName.trim()) {
                  createMutation.mutate(newDraftName.trim());
                }
              }}
              disabled={!newDraftName.trim() || createMutation.isPending}
            >
              {createMutation.isPending
                ? (isBn ? 'তৈরি হচ্ছে…' : 'Creating…')
                : (isBn ? 'তৈরি করুন' : 'Create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Publish Dialog */}
      {publishTarget && (
        <PublishDialog
          open={!!publishTarget}
          onClose={() => setPublishTarget(null)}
          onConfirm={() => publishMutation.mutate(publishTarget.id)}
          targetTree={publishTarget}
          currentPublished={currentPublished}
          isPublishing={publishMutation.isPending}
          locale={locale}
        />
      )}
    </div>
  );
}
