import data from '@/content/scholar-citations.json';

export interface ScholarPaperCitation {
  citations: number;
  title: string;
  scholarUrl?: string;
}

export interface ScholarCitations {
  authorId: string;
  updatedAt: string | null;
  totalCitations: number | null;
  hIndex: number | null;
  i10Index: number | null;
  papers: Record<string, ScholarPaperCitation>;
}

const scholarData = data as ScholarCitations;

export function getScholarCitations(): ScholarCitations {
  return scholarData;
}

export function getTotalCitations(): number | null {
  const total = scholarData.totalCitations;
  if (typeof total !== 'number' || !Number.isFinite(total) || total <= 0) {
    return null;
  }
  return total;
}

export function getPaperCitations(href: string): number | null {
  const entry = scholarData.papers[href];
  if (!entry || typeof entry.citations !== 'number' || !Number.isFinite(entry.citations) || entry.citations <= 0) {
    return null;
  }
  return entry.citations;
}

export function formatCitations(count: number): string {
  const formatted = count.toLocaleString('en-US');
  return `${formatted} ${count === 1 ? 'citation' : 'citations'}`;
}
