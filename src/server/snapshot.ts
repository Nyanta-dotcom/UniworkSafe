import type { Account, Database, Review, Snapshot, StudentCard, StudentProfile } from '../types';
import { createStudentData } from './seed';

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

/** Lọc dữ liệu theo quyền của tài khoản. Mọi thứ giao diện thấy đều đi qua đây. */
export function buildSnapshot(db: Database, account: Account): Snapshot | null {
  const base = { accountId: account.id, email: account.email, onboarded: account.onboarded };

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
      reviews: db.reviews.filter((r) => r.direction === 'student_to_employer' || r.targetId === me.id),
      blacklist: db.blacklist,
      news: db.news,
    };
  }

  const me = db.employers.find((e) => e.id === account.profileId);
  if (!me) return null;
  const jobs = db.jobs.filter((j) => j.employerId === me.id);
  const jobIds = new Set(jobs.map((j) => j.id));
  const applications = db.applications.filter((a) => jobIds.has(a.jobId));
  const applicantIds = new Set(applications.map((a) => a.studentId));
  const contactIds = new Set(
    applications.filter((a) => a.status === 'approved' || a.status === 'invited').map((a) => a.studentId),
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
    reviews: db.reviews.filter((r) =>
      r.direction === 'student_to_employer' ? r.targetId === me.id : applicantIds.has(r.targetId),
    ),
    blacklist: [],
    news: [],
  };
}
