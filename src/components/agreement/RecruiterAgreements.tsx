import { Printer, Send, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp, useRecruiter } from '../../context/AppContext';
import { ERROR_MESSAGES } from '../../lib/errors';
import { formatDate, todayInputValue } from '../../lib/format';
import { validateAgreement } from '../../lib/validation';
import type { AgreementDraft, ErrorCode, PayCycle, RecruiterSnapshot } from '../../types';
import Field from '../ui/Field';
import AgreementDocument, { PAY_CYCLES } from './AgreementDocument';

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

/** Biên bản đã gửi thì mở lại đúng bản đó, chưa có thì điền sẵn từ bài ứng tuyển. */
function buildDraft(session: RecruiterSnapshot, applicationId: string): AgreementDraft {
  const { me, agreements, applications, jobs, students } = session;
  const sent = agreements.find((a) => a.applicationId === applicationId);
  if (sent) {
    const { id: _id, employerId: _e, studentProfileId: _s, createdAt: _c, acceptedAt: _a, ...draft } = sent;
    return draft;
  }
  const application = applications.find((a) => a.id === applicationId);
  const job = jobs.find((j) => j.id === application?.jobId);
  const student = students.find((s) => s.id === application?.studentId);
  const shifts = job
    ? job.shifts.filter((s) => application?.preferredShifts.includes(s.label))
    : [];
  const first = shifts[0] ?? job?.shifts[0];
  const hoursPerShift = first ? (toMinutes(first.end) - toMinutes(first.start)) / 60 : 4;

  return {
    applicationId: application?.id ?? '',
    employerName: me.name,
    employerRep: me.managerName,
    employerPhone: me.phone,
    employerAddress: me.address,
    studentName: student?.fullName ?? '',
    studentId: student?.studentId ?? '',
    studentUniversity: student?.university ?? '',
    studentPhone: student?.phone ?? '',
    position: job?.title ?? '',
    workplace: job ? job.address : me.address,
    wage: job?.wageMin ?? 24000,
    shiftText: (shifts.length ? shifts : (job?.shifts.slice(0, 1) ?? []))
      .map((s) => `${s.label} ${s.start} - ${s.end}`)
      .join('; '),
    hoursPerWeek: Math.min(20, Math.max(1, Math.round(hoursPerShift * 2))),
    startDate: todayInputValue(),
    payCycle: 'monthly',
    place: 'Đà Nẵng',
  };
}

export default function RecruiterAgreements() {
  const { intent, clearIntent, run, notify, navigate, studentById } = useApp();
  const session = useRecruiter();
  const { applications, agreements, jobs } = session;
  const candidates = applications.filter((a) => a.status !== 'rejected');
  const [draft, setDraft] = useState<AgreementDraft>(() =>
    buildDraft(session, intent?.type === 'agreement' ? intent.applicationId : (candidates[0]?.id ?? '')),
  );

  useEffect(() => {
    if (intent?.type !== 'agreement') return;
    setDraft(buildDraft(session, intent.applicationId));
    clearIntent();
  }, [intent, session, clearIntent]);

  const sent = agreements.find((a) => a.applicationId === draft.applicationId);
  const locked = Boolean(sent?.acceptedAt);
  const set = <K extends keyof AgreementDraft>(key: K, value: AgreementDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const problem = draft.applicationId ? validateAgreement(draft) : 'APPLICATION_REQUIRED';
  const fieldError = (codes: ErrorCode[]) => (problem && codes.includes(problem) ? ERROR_MESSAGES[problem] : undefined);

  const send = async () => {
    // Sinh viên chưa được mời thì hồ sơ liên hệ còn ẩn; máy chủ tự điền khi gửi.
    const result = await run('sendAgreement', draft);
    if (!result.ok) {
      notify(ERROR_MESSAGES[result.error], 'error');
      return;
    }
    const { id: _id, employerId: _e, studentProfileId: _s, createdAt: _c, acceptedAt: _a, ...saved } = result.data;
    setDraft(saved);
    notify(`Đã gửi biên bản cho ${saved.studentName}.`);
  };

  const remove = async (id: string) => {
    const result = await run('deleteAgreement', { id });
    notify(result.ok ? 'Đã thu hồi biên bản.' : ERROR_MESSAGES[result.error], result.ok ? 'info' : 'error');
  };

  const print = () => {
    if (problem) {
      notify(`Chưa thể in: ${ERROR_MESSAGES[problem]}`, 'error');
      return;
    }
    window.print();
  };

  const text = (key: 'position' | 'workplace' | 'place', label: string) => (
    <Field label={label}>
      {(props) => <input {...props} className="input" disabled={locked} value={draft[key]} onChange={(e) => set(key, e.target.value)} />}
    </Field>
  );

  return (
    <div className="print-reset grid items-start gap-4 lg:grid-cols-[312px_minmax(0,1fr)]">
      <aside className="no-print space-y-3">
        <section className="card p-4">
          <h1 className="text-xl font-semibold">Soạn thỏa thuận</h1>
          <p className="mt-1 text-[13px] text-muted">Gửi cho sinh viên xác nhận, sau đó in hai bản để ký.</p>
          <Field label="Bài ứng tuyển" className="mt-3" error={fieldError(['APPLICATION_REQUIRED'])}>
            {(props) => (
              <select {...props} className="input" value={draft.applicationId} onChange={(e) => setDraft(buildDraft(session, e.target.value))}>
                <option value="">Chọn ứng viên</option>
                {candidates.map((a) => (
                  <option key={a.id} value={a.id}>
                    {studentById(a.studentId)?.fullName} - {jobs.find((j) => j.id === a.jobId)?.title}
                  </option>
                ))}
              </select>
            )}
          </Field>
          {candidates.length === 0 && (
            <button type="button" className="btn-ghost -ml-2 mt-1" onClick={() => navigate('myjobs')}>
              Chưa có ứng viên. Xem tin của bạn
            </button>
          )}
          {sent && (
            <p className={`mt-2 ${locked ? 'chip-safe' : 'chip-warn'}`}>
              {locked ? `Sinh viên đồng ý ngày ${formatDate(sent.acceptedAt!)}` : 'Đã gửi, chờ sinh viên đồng ý'}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" disabled={locked || !draft.applicationId} onClick={() => void send()}>
              <Send size={15} /> {sent ? 'Gửi bản cập nhật' : 'Gửi cho sinh viên'}
            </button>
            <button type="button" className="btn-outline" onClick={print}>
              <Printer size={15} /> In / Xuất PDF
            </button>
          </div>
          {sent && !locked && (
            <button type="button" className="btn-ghost -ml-2 mt-2" onClick={() => void remove(sent.id)}>
              <Trash2 size={15} /> Thu hồi biên bản
            </button>
          )}
        </section>

        <section className="card space-y-2.5 p-4">
          <h2 className="text-sm font-semibold">Điều khoản công việc</h2>
          {text('position', 'Vị trí công việc')}
          {text('workplace', 'Địa điểm làm việc')}
          <Field label="Ca làm" error={fieldError(['SHIFT_AFTER_22'])} hint="Ví dụ: Ca chiều 13:00 - 17:00">
            {(props) => (
              <input {...props} className="input" disabled={locked} value={draft.shiftText} onChange={(e) => set('shiftText', e.target.value)} />
            )}
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Lương (đ/giờ)" error={fieldError(['INVALID_WAGE', 'BELOW_MIN_WAGE'])}>
              {(props) => (
                <input {...props} type="number" min={0} step={500} className="input" disabled={locked} value={draft.wage || ''} onChange={(e) => set('wage', Number(e.target.value))} />
              )}
            </Field>
            <Field label="Giờ mỗi tuần" error={fieldError(['HOURS_OVER_LIMIT'])}>
              {(props) => (
                <input {...props} type="number" min={1} max={20} className="input" disabled={locked} value={draft.hoursPerWeek || ''} onChange={(e) => set('hoursPerWeek', Number(e.target.value))} />
              )}
            </Field>
            <Field label="Ngày bắt đầu">
              {(props) => (
                <input {...props} type="date" className="input" disabled={locked} value={draft.startDate} onChange={(e) => set('startDate', e.target.value)} />
              )}
            </Field>
            <Field label="Kỳ trả công">
              {(props) => (
                <select {...props} className="input" disabled={locked} value={draft.payCycle} onChange={(e) => set('payCycle', e.target.value as PayCycle)}>
                  {Object.entries(PAY_CYCLES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label.charAt(0).toUpperCase() + label.slice(1)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          {text('place', 'Địa danh lập biên bản')}
          <p className="text-xs text-muted">Thông tin hai bên lấy từ hồ sơ tài khoản, không sửa tay được.</p>
        </section>

        <section className="card p-4">
          <h2 className="text-sm font-semibold">Biên bản đã gửi ({agreements.length})</h2>
          {agreements.length === 0 ? (
            <p className="mt-1 text-[13px] text-muted">Chưa gửi biên bản nào.</p>
          ) : (
            <ul className="mt-1 divide-y divide-line">
              {agreements.map((agreement) => (
                <li key={agreement.id}>
                  <button
                    type="button"
                    className="w-full rounded py-2 text-left hover:text-brand"
                    onClick={() => setDraft(buildDraft(session, agreement.applicationId))}
                  >
                    <span className="block truncate text-[13px] font-semibold">{agreement.studentName}</span>
                    <span className="block text-xs text-muted">
                      Gửi ngày {formatDate(agreement.createdAt)}, {agreement.acceptedAt ? 'đã đồng ý' : 'chờ đồng ý'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>

      <div className="print-reset min-w-0">
        <AgreementDocument data={draft} createdAt={sent?.createdAt ?? new Date().toISOString()} />
        <p className="no-print mx-auto mt-2 max-w-[794px] text-xs text-muted">
          Theo Điều 13 Bộ luật Lao động 2019, thỏa thuận có trả công và có sự quản lý, điều hành được xem là hợp đồng lao động dù
          gọi bằng tên khác. Biên bản này ghi nhận các cam kết tối thiểu và không phải tư vấn pháp lý. Khi in, chọn khổ A4, tỷ lệ
          100% và tắt đầu trang, chân trang của trình duyệt.
        </p>
      </div>
    </div>
  );
}
