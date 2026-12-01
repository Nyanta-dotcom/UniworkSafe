import DeadZoneTimetable from './DeadZoneTimetable';
import ExamSchedule from './ExamSchedule';
import OpportunityCalculator from './OpportunityCalculator';

export default function ScheduleBalancer() {
  return (
    <div className="space-y-4">
      <header className="card px-4 py-3">
        <h1 className="text-xl font-semibold">Cân đối lịch học và thu nhập</h1>
        <p className="text-[13px] text-muted">Xem làm thêm bao nhiêu giờ thì có lợi, và chốt khung giờ rảnh trước khi nhận ca.</p>
      </header>
      <OpportunityCalculator />
      <DeadZoneTimetable />
      <ExamSchedule />
    </div>
  );
}
