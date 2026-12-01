import type { Job, JobCategory, PackageId } from '../types';
import { MAX_SPONSORED_SLOTS, TIER_RANK } from './promotion';

export interface FeedItem {
  job: Job;
  /** Có giá trị khi tin đang chiếm một vị trí tài trợ. */
  tier?: PackageId;
}

interface FeedOptions {
  interests: JobCategory[];
  showAll: boolean;
  sponsored: { jobId: string; tier: PackageId }[];
}

export const matchesInterests = (job: Job, interests: JobCategory[]): boolean =>
  interests.length === 0 || interests.includes(job.category);

/**
 * Thứ tự bảng tin: lọc theo tệp quan tâm, sau đó tối đa 2 tin tài trợ đứng đầu
 * (gói cao trước), còn lại theo ngày đăng. Tin ngoài tệp không bao giờ được tài trợ.
 */
export function rankJobs(jobs: Job[], { interests, showAll, sponsored }: FeedOptions): FeedItem[] {
  const visible = jobs
    .filter((job) => showAll || matchesInterests(job, interests))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const tiers = new Map(sponsored.map((s) => [s.jobId, s.tier]));
  const slots = visible
    .filter((job) => tiers.has(job.id) && matchesInterests(job, interests))
    .sort((a, b) => TIER_RANK[tiers.get(b.id)!] - TIER_RANK[tiers.get(a.id)!])
    .slice(0, MAX_SPONSORED_SLOTS);
  const slotIds = new Set(slots.map((job) => job.id));

  return [
    ...slots.map((job) => ({ job, tier: tiers.get(job.id) })),
    ...visible.filter((job) => !slotIds.has(job.id)).map((job) => ({ job })),
  ];
}
