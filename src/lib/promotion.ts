import { analyzeText } from '../data/scamDetector';
import type { Employer, Job, PackageId, Promotion } from '../types';

/* Giá và quy mô gói của bản demo. Tiền trong ví là giả lập. */
export interface PromotionPackage {
  id: PackageId;
  name: string;
  price: number;
  days: number;
  reachGoal: number;
  features: string[];
}

export const PACKAGES: PromotionPackage[] = [
  { id: 'basic', name: 'Cơ bản', price: 49000, days: 3, reachGoal: 300, features: ['Nhãn "Được tài trợ"', 'Xếp trên tin thường'] },
  { id: 'standard', name: 'Tiêu chuẩn', price: 99000, days: 7, reachGoal: 1000, features: ['Nhãn "Được tài trợ"', 'Xếp trên gói Cơ bản'] },
  { id: 'premium', name: 'Nổi bật', price: 199000, days: 14, reachGoal: 3000, features: ['Ghim đầu danh sách', 'Viền nổi bật và ảnh lớn'] },
];

export const packageById = (id: string) => PACKAGES.find((p) => p.id === id);

export const TIER_RANK: Record<PackageId, number> = { premium: 3, standard: 2, basic: 1 };

/** Số tin tài trợ tối đa đứng đầu bảng tin của một sinh viên. */
export const MAX_SPONSORED_SLOTS = 2;

export const APPLICATION_BOOST_PRICE = 19000;
export const TOPUP_OPTIONS = [100000, 200000, 500000];

export const isActive = (promotion: Promotion, now = Date.now()): boolean =>
  new Date(promotion.endsAt).getTime() > now && (promotion.reachGoal === 0 || promotion.reach < promotion.reachGoal);

/** Lý do tin chưa được quảng bá, hoặc null nếu đủ điều kiện. Quảng bá không được đẩy tin rủi ro. */
export function promotionBlocker(job: Job, employer: Employer): string | null {
  if (job.status !== 'open') return 'Tin đã đóng.';
  if (!employer.verified) return 'Cơ sở chưa được xác minh.';
  if (!job.zeroDeposit) return 'Tin chưa cam kết 0đ tiền cọc.';
  const scan = analyzeText([job.title, job.microTask, job.address, ...job.tags].join('. '), []);
  if (scan.level !== 'safe') return 'Nội dung tin có dấu hiệu rủi ro theo bộ thẩm định.';
  return null;
}
