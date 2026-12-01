import clsx from 'clsx';
import { useState } from 'react';
import { useRecruiter } from '../../context/AppContext';
import type { ApplicationStatus } from '../../types';
import ApplicantManager from '../jobs/ApplicantManager';
import { STATUS_META } from '../jobs/status';
import Field from '../ui/Field';

const STATUSES: (ApplicationStatus | 'all')[] = ['all', 'pending', 'approved', 'invited', 'rejected'];

export default function Applicants() {
  const { jobs, applications } = useRecruiter();
  const [jobId, setJobId] = useState('all');
  const [status, setStatus] = useState<ApplicationStatus | 'all'>('all');
  const scoped = applications.filter((a) => jobId === 'all' || a.jobId === jobId);

  return (
    <div className="mx-auto max-w-[780px] space-y-3">
      <header className="card p-4">
        <h1 className="text-xl font-semibold">Ứng viên</h1>
        <p className="text-[13px] text-muted">Đọc cách ứng viên xử lý tình huống và đối chiếu lịch trước khi quyết định.</p>
        <Field label="Tin tuyển dụng" className="mt-3">
          {(props) => (
            <select {...props} className="input" value={jobId} onChange={(e) => setJobId(e.target.value)}>
              <option value="all">Tất cả tin của cơ sở</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
          {STATUSES.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={status === key}
              className={clsx('pill', status === key && 'pill-active')}
              onClick={() => setStatus(key)}
            >
              {key === 'all' ? 'Tất cả' : STATUS_META[key].label} (
              {key === 'all' ? scoped.length : scoped.filter((a) => a.status === key).length})
            </button>
          ))}
        </div>
      </header>
      <ApplicantManager jobId={jobId} status={status} />
    </div>
  );
}
