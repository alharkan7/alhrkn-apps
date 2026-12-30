import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { primerCitations, primerExplanations, primers } from '@/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isBotRequest } from '@/lib/bot';
import { PrimerLessonView } from '../components/PrimerLessonView';
import type { PrimerBreadcrumbItem } from '../components/PrimerBreadcrumbs';
import { mergeExplanations } from '../lib/parse';
import type { PrimerCitation, PrimerReference } from '../types';

export const dynamic = 'force-dynamic';

export default async function PrimerIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  const isBot = await isBotRequest();
  if (!user) {
    if (isBot) return <div />;
    redirect(`/login?next=/primer/${id}`);
  }

  const primer = await db.query.primers.findFirst({ where: eq(primers.id, id) });
  if (!primer || primer.userId !== user.id) {
    return <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Lesson not found.</div>;
  }

  // Fold previously explained selections back in so they show up as underlined
  // glossary concepts on reload (they are saved without [[ ]] markers).
  const explanations = await db
    .select({
      selection: primerExplanations.selection,
      description: primerExplanations.description,
      occurrence: primerExplanations.occurrence,
      status: primerExplanations.status,
    })
    .from(primerExplanations)
    .where(and(
      eq(primerExplanations.primerId, id),
      eq(primerExplanations.userId, user.id),
    ));
  const { glossary, autoLinkTargets } = mergeExplanations(primer.glossary ?? [], explanations);

  const citationRows = await db
    .select({
      id: primerCitations.id,
      selection: primerCitations.selection,
      occurrence: primerCitations.occurrence,
      verdict: primerCitations.verdict,
      references: primerCitations.references,
    })
    .from(primerCitations)
    .where(and(
      eq(primerCitations.primerId, id),
      eq(primerCitations.userId, user.id),
      eq(primerCitations.status, 'ready'),
    ));
  const initialCitations: PrimerCitation[] = citationRows.map((row) => ({
    id: row.id,
    selection: row.selection,
    occurrence: row.occurrence,
    verdict: row.verdict,
    references: (Array.isArray(row.references) ? row.references : []) as PrimerReference[],
  }));

  const ancestorRows = await db.execute(sql`
    WITH RECURSIVE ancestor_rows AS (
      SELECT id, parent_id, title, topic, 0 AS depth
      FROM primers
      WHERE id = ${id} AND user_id = ${user.id}
      UNION ALL
      SELECT p.id, p.parent_id, p.title, p.topic, a.depth + 1
      FROM primers p
      INNER JOIN ancestor_rows a ON p.id = a.parent_id
      WHERE p.user_id = ${user.id} AND a.depth < 100
    )
    SELECT id, title, topic, depth
    FROM ancestor_rows
    ORDER BY depth DESC
  `) as unknown as Array<{ id: string; title: string | null; topic: string; depth: number }>;
  const breadcrumbs: PrimerBreadcrumbItem[] = ancestorRows.map((row, index) => ({
    id: row.id,
    title: row.title || row.topic,
    isCurrent: index === ancestorRows.length - 1,
  }));

  const tone = primer.options?.tone || 'general';
  let fontOption = 'sans';
  if (['academic', 'shakespeare', 'noir', 'pirate'].includes(tone)) {
    fontOption = 'serif';
  } else if (['casual', 'eli5'].includes(tone)) {
    fontOption = 'rounded';
  } else if (['gen_alpha', 'sarcastic'].includes(tone)) {
    fontOption = 'mono';
  } else if (['hype_bro'].includes(tone)) {
    fontOption = 'lexend';
  }

  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">Loading...</div>}>
      <div data-primer-default-font={fontOption} className="contents">
        <PrimerLessonView
          id={primer.id}
          title={primer.title}
          topic={primer.topic}
          status={primer.status}
          content={primer.content}
          glossary={glossary}
          autoLinkTargets={autoLinkTargets}
          createdAt={primer.createdAt ? primer.createdAt.toISOString() : null}
          breadcrumbs={breadcrumbs}
          initialCitations={initialCitations}
          options={primer.options ?? undefined}
        />
      </div>
    </Suspense>
  );
}
