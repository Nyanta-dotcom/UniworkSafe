export type Role = 'student' | 'recruiter';
export type TabKey =
  | 'dashboard'
  | 'jobs'
  | 'myjobs'
  | 'applicants'
  | 'scam'
  | 'agreement'
  | 'schedule'
  | 'reputation'
  | 'profile';
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type CellState = 'empty' | 'study' | 'available';
export type Timetable = Record<DayKey, CellState[]>;

export interface StudentProfile {
  id: string;
  fullName: string;
  studentId: string;
  university: string;
  major: string;
  year: number;
  phone: string;
  email: string;
  bio: string;
  trustScore: number;
  weeklyLimit: number;
}

/** Thông tin ứng viên mà một vai trò được phép xem. */
export interface StudentCard {
  id: string;
  fullName: string;
  university: string;
  major: string;
  year: number;
  reliabilityScore: number;
  /** Chỉ có sau khi cơ sở duyệt ca hoặc mời ký thỏa thuận. */
  phone?: string;
  studentId?: string;
}

export interface Employer {
  id: string;
  name: string;
  logoText: string;
  category: string;
  managerName: string;
  phone: string;
  address: string;
  distanceKm: number;
  campusName: string;
  verified: boolean;
  commitments: string[];
  trustScore: number;
}

export interface Shift {
  label: string;
  start: string;
  end: string;
}

export interface Job {
  id: string;
  employerId: string;
  title: string;
  wageMin: number;
  wageMax: number;
  shifts: Shift[];
  address: string;
  distanceKm: number;
  zeroDeposit: boolean;
  examFlexible: boolean;
  microTask: string;
  tags: string[];
  createdAt: string;
  status: JobStatus;
}

export type JobStatus = 'open' | 'closed';
export type JobDraft = Omit<Job, 'id' | 'employerId' | 'createdAt' | 'tags' | 'status'>;
export type JobFilter = 'all' | 'near' | 'exam' | 'nodeposit' | 'saved' | 'applied';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'invited';

/** Ngày thi dạng "YYYY-MM-DD" (giờ địa phương). */
export interface ExamEntry {
  id: string;
  subject: string;
  date: string;
}

export interface DayAvailability {
  day: DayKey;
  /** Ví dụ "13:00 - 17:00". */
  ranges: string[];
}

export interface Application {
  id: string;
  jobId: string;
  studentId: string;
  answer: string;
  preferredShifts: string[];
  status: ApplicationStatus;
  createdAt: string;
  /** Ảnh chụp lịch rảnh lúc nộp bài; không có nếu sinh viên chọn không gửi. */
  availability?: DayAvailability[];
  exams?: ExamEntry[];
}

export interface ApplicationDraft {
  jobId: string;
  answer: string;
  preferredShifts: string[];
  shareSchedule: boolean;
}

export type PayCycle = 'weekly' | 'biweekly' | 'monthly';

export interface AgreementDraft {
  applicationId: string;
  employerName: string;
  employerRep: string;
  employerPhone: string;
  employerAddress: string;
  studentName: string;
  studentId: string;
  studentUniversity: string;
  studentPhone: string;
  position: string;
  workplace: string;
  wage: number;
  shiftText: string;
  hoursPerWeek: number;
  startDate: string;
  payCycle: PayCycle;
  place: string;
}

export interface Agreement extends AgreementDraft {
  id: string;
  employerId: string;
  studentProfileId: string;
  createdAt: string;
  /** Thời điểm sinh viên xác nhận đã đọc và đồng ý. */
  acceptedAt?: string;
}

export type ReviewDirection = 'student_to_employer' | 'employer_to_student';

export type CriterionKey =
  | 'onTimePay'
  | 'examRespect'
  | 'fairPenalty'
  | 'punctuality'
  | 'shiftCompletion'
  | 'advanceNotice';

export type Ratings = Partial<Record<CriterionKey, number>>;

export interface ReviewDraft {
  direction: ReviewDirection;
  targetId: string;
  ratings: Ratings;
  comment: string;
}

export interface Review extends ReviewDraft {
  id: string;
  authorId: string;
  authorName: string;
  authorVerifiedEdu: boolean;
  createdAt: string;
}

export type BlacklistKind = 'phone' | 'fanpage' | 'link';

export interface BlacklistEntry {
  id: string;
  kind: BlacklistKind;
  value: string;
  reason: string;
  reports: number;
  createdAt: string;
}

export interface BlacklistDraft {
  kind: BlacklistKind;
  value: string;
  reason: string;
}

export interface NewsItem {
  id: string;
  title: string;
  meta: string;
  severity: 'info' | 'warning' | 'danger';
}

export interface CalculatorInput {
  credits: number;
  wage: number;
  hoursPerWeek: number;
  tuitionPerCredit: number;
}

export interface StudentData {
  timetable: Timetable;
  exams: ExamEntry[];
  calculator: CalculatorInput;
  checklist: boolean[];
  savedJobIds: string[];
}

export interface Account {
  id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  role: Role;
  /** Trỏ tới StudentProfile.id hoặc Employer.id. */
  profileId: string;
  onboarded: boolean;
  createdAt: string;
}

/** Toàn bộ dữ liệu phía "máy chủ". Giao diện không đọc trực tiếp kiểu này. */
export interface Database {
  version: 4;
  accounts: Account[];
  students: StudentProfile[];
  employers: Employer[];
  studentData: Record<string, StudentData>;
  jobs: Job[];
  applications: Application[];
  agreements: Agreement[];
  reviews: Review[];
  blacklist: BlacklistEntry[];
  news: NewsItem[];
}

/** Phần dữ liệu một tài khoản được phép thấy. */
interface SnapshotBase {
  accountId: string;
  email: string;
  onboarded: boolean;
  jobs: Job[];
  employers: Employer[];
  students: StudentCard[];
  applications: Application[];
  agreements: Agreement[];
  reviews: Review[];
  blacklist: BlacklistEntry[];
  news: NewsItem[];
}

export interface StudentSnapshot extends SnapshotBase {
  role: 'student';
  me: StudentProfile;
  data: StudentData;
}

export interface RecruiterSnapshot extends SnapshotBase {
  role: 'recruiter';
  me: Employer;
}

export type Snapshot = StudentSnapshot | RecruiterSnapshot;

interface RegisterBase {
  email: string;
  password: string;
  phone: string;
}

export type RegisterDraft =
  | (RegisterBase & {
      role: 'student';
      fullName: string;
      university: string;
      major: string;
      studentId: string;
      year: number;
    })
  | (RegisterBase & {
      role: 'recruiter';
      managerName: string;
      businessName: string;
      category: string;
      address: string;
      distanceKm: number;
    });

export type Intent =
  | { type: 'scan'; text: string }
  | { type: 'agreement'; applicationId: string }
  | { type: 'postJob' };

export type ErrorCode =
  | 'ANSWER_TOO_SHORT'
  | 'NO_SHIFT'
  | 'ALREADY_APPLIED'
  | 'JOB_NOT_FOUND'
  | 'TITLE_REQUIRED'
  | 'ADDRESS_REQUIRED'
  | 'INVALID_WAGE'
  | 'BELOW_MIN_WAGE'
  | 'ALREADY_REVIEWED'
  | 'EXAM_INVALID'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'WEAK_PASSWORD'
  | 'REQUIRED_FIELDS'
  | 'JOB_CLOSED'
  | 'APPLICATION_REQUIRED'
  | 'AGREEMENT_NOT_FOUND'
  | 'AGREEMENT_LOCKED'
  | 'NETWORK_ERROR'
  | 'INVALID_SHIFT'
  | 'SHIFT_AFTER_22'
  | 'MICROTASK_REQUIRED'
  | 'APPLICATION_NOT_FOUND'
  | 'HOURS_OVER_LIMIT'
  | 'MISSING_PARTY'
  | 'LOCKED_DEAD_ZONE'
  | 'VALUE_REQUIRED'
  | 'EDU_EMAIL_REQUIRED'
  | 'RATING_REQUIRED'
  | 'COMMENT_TOO_SHORT'
  | 'INVALID_PHONE'
  | 'NAME_REQUIRED'
  | 'INVALID_EMAIL';

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: ErrorCode };

export type ToastTone = 'success' | 'info' | 'error';

export interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}
