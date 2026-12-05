import * as React from 'react';
import { getLocale } from 'next-intl/server';
import { TreeListPage } from '@/features/tree-editor/components/tree-list-page';

export default async function AdminQuestionTreeListPage() {
  const locale = (await getLocale()) as 'en' | 'bn';
  return <TreeListPage locale={locale} />;
}
