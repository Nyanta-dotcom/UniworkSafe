import type { Account, Database, Review, Snapshot, StudentCard, StudentProfile } from '../types';
import { isActive } from '../lib/promotion';
import { createStudentData } from './seed';
import { ANONYMOUS_AUTHOR, settingsOf, settingsOfProfile } from './settings';

export const reviewAverage = (review: Review): number => {
  const values = Object.values(review.ratings);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
};

function reliabilityOf(db: Database, student: StudentProfile): number {
  const list = db.reviews.filter((r) => r.direction === 'employer_to_student' && r.targetId === student.id);
  const score = list.length ? list.reduce((t, r) => t + reviewAverage(r), 0) / list.length : student.trustScore;
  return Math.round(score * 20);
}

function card(db: Database, student: StudentProfile, revealContact: boolean): StudentCard {
  const { id, fullName, university, major, year, phone, studentId } = student;
  return {
    id,
    fullName,
    university,
    major,
    year,
    reliabilityScore: reliabilityOf(db, student),
    ...(revealContact && { phone, studentId }),
  };
}

/** Đánh giá ẩn danh không được mang mã tác giả tới người khác. */
const hideAnonymous = (reviews: Review[], viewerId: string): Review[] =>
  reviews.map((r) => (r.authorName === ANONYMOUS_AUTHOR && r.authorId !== viewerId ? { ...r, authorId: '' } : r));

/** Lọc dữ liệu theo quyền của tài khoản. Mọi thứ giao diện thấy đều đi qua đây. */
export function buildSnapshot(db: Database, account: Account): Snapshot | null {
  const base = {
    accountId: account.id,
    email: account.email,
    onboarded: account.onboarded,
    settings: settingsOf(db, account),
  };

  /** Dữ liệu riêng của tài khoản: ví, giao dịch, gói đã mua, tin nhắn. */
  const privateData = (profileId: string) => {
    const conversations = db.conversations.filter(
      (c) => (account.role === 'student' ? c.studentId : c.employerId) === profileId,
    );
    const ids = new Set(conversations.map((c) => c.id));
    return {
      walletBalance: db.wallets[profileId] ?? 0,
      transactions: db.transactions.filter((t) => t.ownerId === profileId),
      promotions: db.promotions.filter((p) => p.ownerId === profileId),
      conversations,
      messages: db.messages.filter((m) => ids.has(m.conversationId)),
    };
  };

  if (account.role === 'student') {
    const me = db.students.find((s) => s.id === account.profileId);
    if (!me) return null;
    const applications = db.applications.filter((a) => a.studentId === me.id);
    const appliedJobs = new Set(applications.map((a) => a.jobId));
    return {
      ...base,
      role: 'student',
      me,
      data: db.studentData[me.id] ?? createStudentData(),
      jobs: db.jobs.filter((j) => j.status === 'open' || appliedJobs.has(j.id)),
      employers: db.employers,
      students: [card(db, me, true)],
      applications,
      agreements: db.agreements.filter((a) => a.studentProfileId === me.id),
      reviews: hideAnonymous(
        db.reviews.filter((r) => r.direction === 'student_to_employer' || r.targetId === me.id),
        me.id,
      ),
      blacklist: db.blacklist.map(({ reporterIds: _r, ...entry }) => entry),
      news: db.news,
      ...privateData(me.id),
      media: db.media,
      sponsored: db.promotions.flatMap((p) =>
        p.target.type === 'job' && p.packageId !== 'application' && isActive(p)
          ? [{ jobId: p.target.jobId, tier: p.packageId }]
          : [],
      ),
    };
  }

  const me = db.employers.find((e) => e.id === account.profileId);
  if (!me) return null;
  const jobs = db.jobs.filter((j) => j.employerId === me.id);
  const jobIds = new Set(jobs.map((j) => j.id));
  const applications = db.applications.filter((a) => jobIds.has(a.jobId));
  const applicantIds = new Set(applications.map((a) => a.studentId));
  // Sinh viên tự chọn lúc nào cơ sở được thấy SĐT và MSSV (Cài đặt > Quyền riêng tư).
  const contactIds = new Set(
    applications
      .filter((a) =>
        settingsOfProfile(db, a.studentId).contactReveal === 'accepted'
          ? db.agreements.some((g) => g.applicationId === a.id && g.acceptedAt)
          : a.status === 'approved' || a.status === 'invited',
      )
      .map((a) => a.studentId),
  );

  return {
    ...base,
    role: 'recruiter',
    me,
    jobs,
    employers: [me],
    students: db.students.filter((s) => applicantIds.has(s.id)).map((s) => card(db, s, contactIds.has(s.id))),
    applications,
    agreements: db.agreements.filter((a) => a.employerId === me.id),
    reviews: hideAnonymous(
      db.reviews.filter((r) =>
        r.direction === 'student_to_employer' ? r.targetId === me.id : applicantIds.has(r.targetId),
      ),
      me.id,
    ),
    blacklist: [],
    news: [],
    ...privateData(me.id),
    media: db.media.filter((m) => m.ownerId === me.id),
    boostedApplicationIds: db.promotions.flatMap((p) =>
      p.target.type === 'application' && applications.some((a) => p.target.type === 'application' && a.id === p.target.applicationId)
        ? [p.target.applicationId]
        : [],
    ),
  };
}
