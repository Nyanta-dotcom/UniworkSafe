import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { CommandMap, CommandName, CommandOutput } from '../api/contract';
import { ROLE_TABS, homeTab } from '../lib/access';
import { countCells, isNightHour, nextCellState } from '../lib/calc';
import { reviewAverage } from '../server/snapshot';
import type {
  Employer,
  Intent,
  RecruiterSnapshot,
  RegisterDraft,
  Result,
  ReviewDirection,
  Snapshot,
  StudentCard,
  StudentSnapshot,
  TabKey,
  Toast,
  ToastTone,
} from '../types';

const TAB_KEY = 'uws:tab';

interface AppContextValue {
  /** undefined = đang tải; null = chưa đăng nhập. */
  session: Snapshot | null | undefined;
  activeTab: TabKey;
  toasts: Toast[];
  intent: Intent | null;
  searchQuery: string;
  tourOpen: boolean;
  availableHours: number;

  login: (email: string, password: string) => Promise<Result>;
  register: (draft: RegisterDraft) => Promise<Result>;
  logout: () => Promise<void>;
  resetDemo: () => Promise<void>;
  run: <N extends CommandName>(name: N, input: CommandMap[N]['input']) => Promise<Result<CommandOutput<N>>>;

  navigate: (tab: TabKey, intent?: Intent) => void;
  clearIntent: () => void;
  setSearchQuery: (query: string) => void;
  notify: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: number) => void;
  finishOnboarding: (withTour: boolean) => void;
  startTour: () => void;
  endTour: () => void;

  employerById: (id: string) => Employer | undefined;
  studentById: (id: string) => StudentCard | undefined;
  trustScoreOf: (targetId: string, direction: ReviewDirection) => number;
}

const AppContext = createContext<AppContextValue | null>(null);

function readTab(): TabKey {
  try {
    return (window.sessionStorage.getItem(TAB_KEY) as TabKey | null) ?? 'jobs';
  } catch {
    return 'jobs';
  }
}

/** Cập nhật hiển thị ngay cho thao tác nhập liên tục, trước khi "máy chủ" trả lời. */
function applyOptimistic<N extends CommandName>(snapshot: Snapshot, name: N, input: CommandMap[N]['input']): Snapshot {
  if (snapshot.role !== 'student') return snapshot;
  const { data } = snapshot;
  if (name === 'setCalculator') {
    const patch = input as CommandMap['setCalculator']['input'];
    return { ...snapshot, data: { ...data, calculator: { ...data.calculator, ...patch } } };
  }
  if (name === 'setChecklist') {
    const { index, value } = input as CommandMap['setChecklist']['input'];
    return { ...snapshot, data: { ...data, checklist: data.checklist.map((c, i) => (i === index ? value : c)) } };
  }
  if (name === 'toggleCell') {
    const { day, hourIndex } = input as CommandMap['toggleCell']['input'];
    if (isNightHour(hourIndex)) return snapshot;
    const cells = data.timetable[day].map((c, i) => (i === hourIndex ? nextCellState(c) : c));
    return { ...snapshot, data: { ...data, timetable: { ...data.timetable, [day]: cells } } };
  }
  return snapshot;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Snapshot | null | undefined>(undefined);
  const [tab, setTab] = useState<TabKey>(readTab);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tourOpen, setTourOpen] = useState(false);
  const toastId = useRef(0);

  const refresh = useCallback(async () => {
    setSession(await api.getSnapshot());
  }, []);

  useEffect(() => {
    void refresh();
    return api.subscribe(() => void refresh());
  }, [refresh]);

  // Chỉ cho mở những trang vai trò hiện tại được phép.
  const activeTab = session && !ROLE_TABS[session.role].includes(tab) ? homeTab(session.role) : tab;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(TAB_KEY, activeTab);
    } catch {
      /* Không lưu được trang đang mở. */
    }
  }, [activeTab]);

  const dismissToast = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      toastId.current += 1;
      const id = toastId.current;
      setToasts((list) => [...list.slice(-2), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 3500);
    },
    [dismissToast],
  );

  const navigate = useCallback((next: TabKey, nextIntent?: Intent) => {
    if (nextIntent) setIntent(nextIntent);
    setTab(next);
    window.scrollTo({ top: 0 });
  }, []);

  const clearIntent = useCallback(() => setIntent(null), []);
  const endTour = useCallback(() => setTourOpen(false), []);

  const resetUi = () => {
    setIntent(null);
    setSearchQuery('');
    setTourOpen(false);
  };

  const enter = async (result: Result) => {
    if (!result.ok) return result;
    const next = await api.getSnapshot();
    resetUi();
    setSession(next);
    if (next) setTab(homeTab(next.role));
    return result;
  };

  const login = async (email: string, password: string) => enter(await api.login(email, password));
  const register = async (draft: RegisterDraft) => enter(await api.register(draft));

  const logout = async () => {
    await api.logout();
    resetUi();
    setSession(null);
  };

  const resetDemo = async () => {
    await api.resetDemo();
    resetUi();
    await refresh();
    notify('Đã khôi phục dữ liệu mẫu.', 'info');
  };

  const run = useCallback(
    async <N extends CommandName>(name: N, input: CommandMap[N]['input']) => {
      setSession((current) => current && applyOptimistic(current, name, input));
      const result = await api.execute(name, input);
      await refresh();
      return result;
    },
    [refresh],
  );

  const finishOnboarding = (withTour: boolean) => {
    void run('completeOnboarding', null);
    setTourOpen(withTour);
  };

  const employerById = (id: string) => session?.employers.find((e) => e.id === id);
  const studentById = (id: string) => session?.students.find((s) => s.id === id);

  const trustScoreOf = (targetId: string, direction: ReviewDirection): number => {
    const list = session?.reviews.filter((r) => r.targetId === targetId && r.direction === direction) ?? [];
    if (list.length) return list.reduce((total, r) => total + reviewAverage(r), 0) / list.length;
    if (direction === 'student_to_employer') return employerById(targetId)?.trustScore ?? 0;
    if (session?.role === 'student' && session.me.id === targetId) return session.me.trustScore;
    return (studentById(targetId)?.reliabilityScore ?? 0) / 20;
  };

  const value: AppContextValue = {
    session,
    activeTab,
    toasts,
    intent,
    searchQuery,
    tourOpen,
    availableHours: session?.role === 'student' ? countCells(session.data.timetable, 'available') : 0,
    login,
    register,
    logout,
    resetDemo,
    run,
    navigate,
    clearIntent,
    setSearchQuery,
    notify,
    dismissToast,
    finishOnboarding,
    startTour: () => setTourOpen(true),
    endTour,
    employerById,
    studentById,
    trustScoreOf,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp phải được dùng bên trong <AppProvider>');
  return context;
}

/** Dùng trong các màn hình sau đăng nhập. */
export function useSession(): Snapshot {
  const { session } = useApp();
  if (!session) throw new Error('Màn hình này yêu cầu đăng nhập');
  return session;
}

export function useStudent(): StudentSnapshot {
  const session = useSession();
  if (session.role !== 'student') throw new Error('Màn hình này chỉ dành cho sinh viên');
  return session;
}

export function useRecruiter(): RecruiterSnapshot {
  const session = useSession();
  if (session.role !== 'recruiter') throw new Error('Màn hình này chỉ dành cho nhà tuyển dụng');
  return session;
}
