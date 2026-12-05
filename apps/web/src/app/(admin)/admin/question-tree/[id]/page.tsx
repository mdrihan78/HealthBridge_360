"use client";

import * as React from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

const TreeEditorPage = dynamic(
  () => import('@/features/tree-editor/components/tree-editor-page').then((mod) => mod.TreeEditorPage),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col h-[calc(100vh-4rem)] p-6 space-y-4">
        <Skeleton className="h-12 w-1/3 rounded-xl" />
        <Skeleton className="flex-1 w-full rounded-2xl" />
      </div>
    ),
  }
);

export default function AdminQuestionTreeEditorPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || 'tree-v1-published';
  const locale = (useLocale() || 'en') as 'en' | 'bn';
  return <TreeEditorPage id={id} locale={locale} />;
}
