'use server';

import { createClient } from '@/utils/supabase/server';
import { getSupabaseEnv } from '@/utils/supabase/env';
import type { ActionResult } from '@/lib/types';

export interface DiscoverDocument {
  id: number;
  title: string;
  module: string;
  category: string;
  year?: string | null;
  created_at: string;
}

export interface DiscoverData {
  recentDocuments: DiscoverDocument[];
  trendingDocuments: DiscoverDocument[];
}

/**
 * Fetch recently added documents and trending documents for the Discover section.
 * Returns empty arrays if Supabase is not configured yet.
 */
export async function getDiscoverData(): Promise<ActionResult<DiscoverData>> {
  if (!getSupabaseEnv()) {
    return { data: { recentDocuments: [], trendingDocuments: [] } };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { data: { recentDocuments: [], trendingDocuments: [] } };
  }

  // Fetch recently added documents (last 8)
  const { data: recentData, error: recentError } = await supabase
    .from('documents')
    .select('id, title, category, year, created_at, courses(code)')
    .order('created_at', { ascending: false })
    .limit(8);

  if (recentError) {
    return { error: recentError.message };
  }

  // Fetch trending documents (most recent exams/tests for popular courses)
  // Using a simple heuristic: most recent documents from courses with most documents
  const { data: trendingData, error: trendingError } = await supabase
    .from('documents')
    .select('id, title, category, year, created_at, courses(code)')
    .in('category', ['exam', 'test', 'supplementary', 'special'])
    .order('created_at', { ascending: false })
    .limit(8);

  if (trendingError) {
    return { error: trendingError.message };
  }

  // Transform the data
  const recentDocuments: DiscoverDocument[] = (recentData || []).map((doc: any) => ({
    id: doc.id,
    title: doc.title,
    module: Array.isArray(doc.courses) ? doc.courses[0]?.code || 'Unknown' : doc.courses?.code || 'Unknown',
    category: doc.category,
    year: doc.year,
    created_at: doc.created_at,
  }));

  const trendingDocuments: DiscoverDocument[] = (trendingData || []).map((doc: any) => ({
    id: doc.id,
    title: doc.title,
    module: Array.isArray(doc.courses) ? doc.courses[0]?.code || 'Unknown' : doc.courses?.code || 'Unknown',
    category: doc.category,
    year: doc.year,
    created_at: doc.created_at,
  }));

  return {
    data: {
      recentDocuments,
      trendingDocuments,
    },
  };
}
