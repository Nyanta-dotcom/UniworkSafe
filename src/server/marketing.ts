import { newId } from '../lib/format';
import {
  APPLICATION_BOOST_PRICE,
  TOPUP_OPTIONS,
  isActive,
  packageById,
  promotionBlocker,
} from '../lib/promotion';
import type { Database, MediaItem, Promotion } from '../types';
import { BOTH, RECRUITER, STUDENT, done, employerOf, fail, ok, type Commands } from './core';
import { matchesInterests } from '../lib/feed';
import { settingsOf } from './settings';

export const MAX_MEDIA = 12;
export const MAX_JOB_IMAGES = 3;
const BOOST_DAYS = 30;
const DAY = 86_400_000;

const balanceOf = (db: Database, ownerId: string) => db.wallets[ownerId] ?? 0;

/** Trừ ví và ghi giao dịch. Trả false nếu không đủ tiền. */
function charge(db: Database, ownerId: string, amount: number, description: string): boolean {
  if (balanceOf(db, ownerId) < amount) return false;
  db.wallets[ownerId] = balanceOf(db, ownerId) - amount;
  db.transactions.unshift({
    id: newId('tx'),
    ownerId,
    kind: 'purchase',
    amount,
    description,
    createdAt: new Date().toISOString(),
  });
  return true;
}

export const ownsAllMedia = (db: Database, ownerId: string, imageIds: string[]) =>
  imageIds.every((id) => db.media.some((m) => m.id === id && m.ownerId === ownerId));

export const marketingCommands: Commands<
  | 'topUpWallet'
  | 'buyJobPromotion'
  | 'boostApplication'
  | 'recordImpressions'
  | 'addMedia'
  | 'removeMedia'
  | 'setJobImages'
> = {
  topUpWallet: {
    roles: BOTH,
    run: ({ db, account }, { amount }) => {
      if (!TOPUP_OPTIONS.includes(amount)) return fail('INVALID_AMOUNT');
      db.wallets[account.profileId] = balanceOf(db, account.profileId) + amount;
      db.transactions.unshift({
        id: newId('tx'),
        ownerId: account.profileId,
        kind: 'topup',
        amount,
        description: 'Nạp ví demo',
        createdAt: new Date().toISOString(),
      });
      return done;
    },
  },

  buyJobPromotion: {
    roles: RECRUITER,
    run: (ctx, { jobId, packageId }) => {
      const { db, account } = ctx;
      const job = db.jobs.find((j) => j.id === jobId);
      if (!job) return fail('JOB_NOT_FOUND');
      if (job.employerId !== account.profileId) return fail('FORBIDDEN');
      const pack = packageById(packageId);
      if (!pack) return fail('INVALID_AMOUNT');
      if (promotionBlocker(job, employerOf(ctx))) return fail('PROMOTION_NOT_ALLOWED');
      if (db.promotions.some((p) => p.target.type === 'job' && p.target.jobId === jobId && isActive(p))) {
        return fail('ALREADY_PROMOTED');
      }
      if (!charge(db, account.profileId, pack.price, `Gói ${pack.name}: ${job.title}`)) {
        return fail('INSUFFICIENT_BALANCE');
      }
      const promotion: Promotion = {
        id: newId('promo'),
        ownerId: account.profileId,
        target: { type: 'job', jobId },
        packageId: pack.id,
        price: pack.price,
        reachGoal: pack.reachGoal,
        reach: 0,
        startsAt: new Date().toISOString(),
        endsAt: new Date(Date.now() + pack.days * DAY).toISOString(),
      };
      db.promotions.unshift(promotion);
      return ok(promotion);
    },
  },

  boostApplication: {
    roles: STUDENT,
    run: ({ db, account }, { applicationId }) => {
      const application = db.applications.find((a) => a.id === applicationId && a.studentId === account.profileId);
      if (!application) return fail('APPLICATION_NOT_FOUND');
      if (application.status !== 'pending') return fail('PROMOTION_NOT_ALLOWED');
      if (db.promotions.some((p) => p.target.type === 'application' && p.target.applicationId === applicationId)) {
        return fail('ALREADY_PROMOTED');
      }
      const title = db.jobs.find((j) => j.id === application.jobId)?.title ?? '';
      if (!charge(db, account.profileId, APPLICATION_BOOST_PRICE, `Ưu tiên bài ứng tuyển: ${title}`)) {
        return fail('INSUFFICIENT_BALANCE');
      }
      db.promotions.unshift({
        id: newId('promo'),
        ownerId: account.profileId,
        target: { type: 'application', applicationId },
        packageId: 'application',
        price: APPLICATION_BOOST_PRICE,
        reachGoal: 0,
        reach: 0,
        startsAt: new Date().toISOString(),
        endsAt: new Date(Date.now() + BOOST_DAYS * DAY).toISOString(),
      });
      return done;
    },
  },

  // Một lượt tiếp cận = một sinh viên đúng tệp thấy tin trong một ngày.
  recordImpressions: {
    roles: STUDENT,
    run: (ctx, { jobIds }) => {
      const { db, account } = ctx;
      const { jobInterests } = settingsOf(db, account);
      const today = new Date().toISOString().slice(0, 10);
      db.promotions.forEach((promotion) => {
        const { target } = promotion;
        if (target.type !== 'job' || !jobIds.includes(target.jobId) || !isActive(promotion)) return;
        const job = db.jobs.find((j) => j.id === target.jobId);
        if (!job || job.status !== 'open' || !matchesInterests(job, jobInterests)) return;
        const key = `${promotion.id}:${account.profileId}:${today}`;
        if (db.impressions.includes(key)) return;
        db.impressions.push(key);
        promotion.reach += 1;
      });
      return done;
    },
  },

  addMedia: {
    roles: RECRUITER,
    run: ({ db, account }, { kind, caption, src }) => {
      // Ảnh tải lên phải nằm trong ngăn riêng của chính tài khoản.
      // Bản cục bộ chỉ nhận ảnh trong ngăn của chính tài khoản; không nhận URL ngoài (tránh ảnh theo dõi).
      const allowed = /^idb:[\w-]+\/[\w-]+$/.test(src) && src.startsWith(`idb:${account.profileId}/`);
      if (!allowed || (kind !== 'poster' && kind !== 'store')) return fail('INVALID_IMAGE');
      if (db.media.filter((m) => m.ownerId === account.profileId).length >= MAX_MEDIA) return fail('MEDIA_LIMIT');
      const item: MediaItem = {
        id: newId('media'),
        ownerId: account.profileId,
        kind,
        caption: caption.trim().slice(0, 80),
        src,
        createdAt: new Date().toISOString(),
      };
      db.media.push(item);
      return ok(item);
    },
  },

  removeMedia: {
    roles: RECRUITER,
    run: ({ db, account }, { id }) => {
      const item = db.media.find((m) => m.id === id && m.ownerId === account.profileId);
      if (!item) return fail('MEDIA_NOT_FOUND');
      db.media = db.media.filter((m) => m.id !== id);
      db.jobs.forEach((job) => {
        job.imageIds = job.imageIds.filter((imageId) => imageId !== id);
      });
      return ok(item);
    },
  },

  setJobImages: {
    roles: RECRUITER,
    run: ({ db, account }, { jobId, imageIds }) => {
      const job = db.jobs.find((j) => j.id === jobId);
      if (!job) return fail('JOB_NOT_FOUND');
      if (job.employerId !== account.profileId) return fail('FORBIDDEN');
      if (imageIds.length > MAX_JOB_IMAGES) return fail('MEDIA_LIMIT');
      if (!ownsAllMedia(db, account.profileId, imageIds)) return fail('MEDIA_NOT_FOUND');
      job.imageIds = imageIds;
      return done;
    },
  },
};
