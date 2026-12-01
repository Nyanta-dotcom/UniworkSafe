import type {
  Agreement,
  AgreementDraft,
  Application,
  ApplicationDraft,
  ApplicationStatus,
  BlacklistDraft,
  BlacklistEntry,
  CalculatorInput,
  DayKey,
  Employer,
  ExamEntry,
  Job,
  JobDraft,
  JobStatus,
  RegisterDraft,
  Result,
  Review,
  ReviewDraft,
  Snapshot,
  StudentProfile,
} from '../types';

/** Hợp đồng giữa giao diện và "backend". Bản cục bộ và bản HTTP cùng tuân theo. */
export interface CommandMap {
  completeOnboarding: { input: null; output: undefined };
  postJob: { input: JobDraft; output: Job };
  setJobStatus: { input: { jobId: string; status: JobStatus }; output: undefined };
  submitApplication: { input: ApplicationDraft; output: Application };
  setApplicationStatus: { input: { id: string; status: ApplicationStatus }; output: undefined };
  sendAgreement: { input: AgreementDraft; output: Agreement };
  acceptAgreement: { input: { id: string }; output: undefined };
  deleteAgreement: { input: { id: string }; output: undefined };
  toggleSaveJob: { input: { jobId: string }; output: { saved: boolean } };
  setCalculator: { input: Partial<CalculatorInput>; output: undefined };
  toggleCell: { input: { day: DayKey; hourIndex: number }; output: undefined };
  clearTimetable: { input: null; output: undefined };
  addExam: { input: { subject: string; date: string }; output: ExamEntry };
  removeExam: { input: { id: string }; output: undefined };
  setChecklist: { input: { index: number; value: boolean }; output: undefined };
  reportBlacklist: { input: BlacklistDraft; output: BlacklistEntry };
  addReview: { input: ReviewDraft; output: Review };
  updateStudentProfile: { input: StudentProfile; output: undefined };
  updateEmployerProfile: { input: Employer; output: undefined };
}

export type CommandName = keyof CommandMap;
export type CommandOutput<N extends CommandName> = CommandMap[N]['output'];

export interface ApiClient {
  /** true khi chạy backend giả lập trong trình duyệt (hiện tài khoản demo, cho khôi phục dữ liệu). */
  readonly isLocalDemo: boolean;
  login(email: string, password: string): Promise<Result>;
  register(draft: RegisterDraft): Promise<Result>;
  logout(): Promise<void>;
  /** null khi chưa đăng nhập hoặc phiên hết hạn. */
  getSnapshot(): Promise<Snapshot | null>;
  execute<N extends CommandName>(name: N, input: CommandMap[N]['input']): Promise<Result<CommandOutput<N>>>;
  resetDemo(): Promise<void>;
  /** Gọi lại khi dữ liệu thay đổi từ nơi khác (thẻ trình duyệt khác). */
  subscribe(listener: () => void): () => void;
}
