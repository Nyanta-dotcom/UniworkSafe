import type { CommandName } from '../api/contract';
import { MIN_HOURLY_WAGE, availabilitySnapshot, isNightHour, nextCellState } from '../lib/calc';
import { isCategory } from '../lib/categories';
import { daysUntil, logoInitials, newId } from '../lib/format';
import { isEduEmail, isValidEmail, isValidVNPhone, normalizePhone, validateAgreement } from '../lib/validation';
import {
  BOTH,
  RECRUITER,
  STUDENT,
  dataOf,
  done,
  employerOf,
  fail,
  ok,
  ownApplication,
  studentOf,
  LIMITS,
  tooLong,
  type Commands,
} from './core';
import { MAX_JOB_IMAGES, marketingCommands, ownsAllMedia } from './marketing';
import { messagingCommands } from './messaging';
import { createEmptyTimetable } from './seed';
import { ANONYMOUS_AUTHOR, settingsOf, settingsOfProfile, validateSettings } from './settings';

export const COMMANDS: Commands<CommandName> = {
  ...messagingCommands,
  ...marketingCommands,

  updateSettings: {
    roles: BOTH,
    run: (ctx, patch) => {
      const current = settingsOf(ctx.db, ctx.account);
      const next = { ...current, ...patch, jobDefaults: { ...current.jobDefaults, ...patch.jobDefaults } };
      next.jobDefaults.microTask = next.jobDefaults.microTask.trim();
      const error = validateSettings(next);
      if (error) return fail(error);
      ctx.db.settings[ctx.account.id] = next;
      if (ctx.account.role === 'student') studentOf(ctx).weeklyLimit = next.weeklyLimit;
      return ok(next);
    },
  },

  completeOnboarding: {
    roles: BOTH,
    run: ({ account }) => {
      account.onboarded = true;
      return done;
    },
  },

  postJob: {
    roles: RECRUITER,
    run: (ctx, draft) => {
      if (!draft.title.trim()) return fail('TITLE_REQUIRED');
      if (
        tooLong([
          [draft.title, LIMITS.short],
          [draft.address, LIMITS.address],
          [draft.microTask, LIMITS.text],
          ...draft.shifts.map((s): [string, number] => [s.label, 40]),
        ]) ||
        draft.shifts.length > 5
      ) {
        return fail('TEXT_TOO_LONG');
      }
      if (!(draft.wageMin > 0) || draft.wageMin > draft.wageMax) return fail('INVALID_WAGE');
      if (draft.wageMin < MIN_HOURLY_WAGE) return fail('BELOW_MIN_WAGE');
      if (!draft.address.trim()) return fail('ADDRESS_REQUIRED');
      if (draft.shifts.length === 0 || draft.shifts.some((s) => !s.label.trim() || !s.start || !s.end)) {
        return fail('NO_SHIFT');
      }
      if (draft.shifts.some((s) => s.end <= s.start)) return fail('INVALID_SHIFT');
      if (draft.shifts.some((s) => s.end > '22:00')) return fail('SHIFT_AFTER_22');
      if (!draft.microTask.trim()) return fail('MICROTASK_REQUIRED');
      if (!isCategory(draft.category)) return fail('CATEGORY_REQUIRED');
      if (draft.imageIds.length > MAX_JOB_IMAGES) return fail('MEDIA_LIMIT');
      if (!ownsAllMedia(ctx.db, ctx.account.profileId, draft.imageIds)) return fail('MEDIA_NOT_FOUND');
      const job = {
        ...draft,
        title: draft.title.trim(),
        address: draft.address.trim(),
        microTask: draft.microTask.trim(),
        id: newId('job'),
        employerId: ctx.account.profileId,
        tags: ['Tin mới đăng'],
        createdAt: new Date().toISOString(),
        status: 'open' as const,
      };
      ctx.db.jobs.unshift(job);
      return ok(job);
    },
  },

  setJobStatus: {
    roles: RECRUITER,
    run: ({ db, account }, { jobId, status }) => {
      const job = db.jobs.find((j) => j.id === jobId);
      if (!job) return fail('JOB_NOT_FOUND');
      if (job.employerId !== account.profileId) return fail('FORBIDDEN');
      job.status = status;
      return done;
    },
  },

  submitApplication: {
    roles: STUDENT,
    run: (ctx, { jobId, answer, preferredShifts, shareSchedule }) => {
      const { db, account } = ctx;
      const job = db.jobs.find((j) => j.id === jobId);
      if (!job) return fail('JOB_NOT_FOUND');
      if (job.status !== 'open') return fail('JOB_CLOSED');
      if (db.applications.some((a) => a.jobId === jobId && a.studentId === account.profileId)) {
        return fail('ALREADY_APPLIED');
      }
      if (answer.trim().length < 30) return fail('ANSWER_TOO_SHORT');
      if (tooLong([[answer, LIMITS.long]])) return fail('TEXT_TOO_LONG');
      const shifts = preferredShifts.filter((label) => job.shifts.some((s) => s.label === label));
      if (shifts.length === 0) return fail('NO_SHIFT');
      const data = dataOf(ctx);
      const application = {
        id: newId('app'),
        jobId,
        studentId: account.profileId,
        answer: answer.trim(),
        preferredShifts: shifts,
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
        ...(shareSchedule && {
          availability: availabilitySnapshot(data.timetable),
          exams: data.exams.filter((e) => daysUntil(e.date) >= 0),
        }),
      };
      db.applications.unshift(application);
      return ok(application);
    },
  },

  setApplicationStatus: {
    roles: RECRUITER,
    run: (ctx, { id, status }) => {
      const application = ownApplication(ctx, id);
      if (!application) return fail('APPLICATION_NOT_FOUND');
      const accepted = ctx.db.agreements.some((a) => a.applicationId === id && a.acceptedAt);
      if (accepted && status !== application.status) return fail('AGREEMENT_LOCKED');
      application.status = status;
      // Từ chối thì rút lại biên bản chưa được đồng ý.
      if (status === 'rejected') ctx.db.agreements = ctx.db.agreements.filter((a) => a.applicationId !== id);
      return done;
    },
  },

  sendAgreement: {
    roles: RECRUITER,
    run: (ctx, draft) => {
      const application = ownApplication(ctx, draft.applicationId);
      if (!application) return fail('APPLICATION_REQUIRED');
      if (application.status === 'rejected') return fail('FORBIDDEN');
      const employer = employerOf(ctx);
      const student = ctx.db.students.find((s) => s.id === application.studentId);
      if (!student) return fail('APPLICATION_NOT_FOUND');
      const existing = ctx.db.agreements.find((a) => a.applicationId === application.id);
      if (existing?.acceptedAt) return fail('AGREEMENT_LOCKED');
      // Sinh viên chọn chỉ lộ liên hệ sau khi đồng ý: để trống, điền khi họ đồng ý.
      const hideContact = settingsOfProfile(ctx.db, student.id).contactReveal === 'accepted';

      // Danh tính hai bên lấy từ hồ sơ trên máy chủ, không nhận từ biểu mẫu.
      const agreement = {
        ...draft,
        employerName: employer.name,
        employerRep: employer.managerName,
        employerPhone: employer.phone,
        employerAddress: employer.address,
        studentName: student.fullName,
        studentId: hideContact ? '' : student.studentId,
        studentUniversity: student.university,
        studentPhone: hideContact ? '' : student.phone,
        id: existing?.id ?? newId('agr'),
        employerId: employer.id,
        studentProfileId: student.id,
        createdAt: new Date().toISOString(),
      };
      if (
        tooLong([
          [draft.position, LIMITS.short],
          [draft.workplace, LIMITS.address],
          [draft.shiftText, LIMITS.address],
          [draft.place, LIMITS.name],
        ])
      ) {
        return fail('TEXT_TOO_LONG');
      }
      const error = validateAgreement(agreement);
      if (error) return fail(error);
      ctx.db.agreements = [agreement, ...ctx.db.agreements.filter((a) => a.id !== agreement.id)];
      application.status = 'invited';
      return ok(agreement);
    },
  },

  acceptAgreement: {
    roles: STUDENT,
    run: ({ db, account }, { id }) => {
      const agreement = db.agreements.find((a) => a.id === id && a.studentProfileId === account.profileId);
      if (!agreement) return fail('AGREEMENT_NOT_FOUND');
      if (!agreement.acceptedAt) {
        const student = db.students.find((s) => s.id === account.profileId);
        agreement.acceptedAt = new Date().toISOString();
        if (student) Object.assign(agreement, { studentId: student.studentId, studentPhone: student.phone });
      }
      return done;
    },
  },

  deleteAgreement: {
    roles: RECRUITER,
    run: ({ db, account }, { id }) => {
      const agreement = db.agreements.find((a) => a.id === id && a.employerId === account.profileId);
      if (!agreement) return fail('AGREEMENT_NOT_FOUND');
      if (agreement.acceptedAt) return fail('AGREEMENT_LOCKED');
      db.agreements = db.agreements.filter((a) => a.id !== id);
      return done;
    },
  },

  toggleSaveJob: {
    roles: STUDENT,
    run: (ctx, { jobId }) => {
      const data = dataOf(ctx);
      const saved = data.savedJobIds.includes(jobId);
      data.savedJobIds = saved ? data.savedJobIds.filter((id) => id !== jobId) : [...data.savedJobIds, jobId];
      return ok({ saved: !saved });
    },
  },

  setCalculator: {
    roles: STUDENT,
    run: (ctx, patch) => {
      const data = dataOf(ctx);
      data.calculator = { ...data.calculator, ...patch };
      return done;
    },
  },

  toggleCell: {
    roles: STUDENT,
    run: (ctx, { day, hourIndex }) => {
      if (isNightHour(hourIndex)) return fail('LOCKED_DEAD_ZONE');
      const cells = dataOf(ctx).timetable[day];
      cells[hourIndex] = nextCellState(cells[hourIndex]);
      return done;
    },
  },

  clearTimetable: {
    roles: STUDENT,
    run: (ctx) => {
      dataOf(ctx).timetable = createEmptyTimetable();
      return done;
    },
  },

  addExam: {
    roles: STUDENT,
    run: (ctx, { subject, date }) => {
      if (tooLong([[subject, LIMITS.short]])) return fail('TEXT_TOO_LONG');
      if (!subject.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(date) || daysUntil(date) < 0) return fail('EXAM_INVALID');
      const data = dataOf(ctx);
      const exam = { id: newId('exam'), subject: subject.trim(), date };
      data.exams = [...data.exams, exam].sort((a, b) => a.date.localeCompare(b.date));
      return ok(exam);
    },
  },

  removeExam: {
    roles: STUDENT,
    run: (ctx, { id }) => {
      const data = dataOf(ctx);
      data.exams = data.exams.filter((e) => e.id !== id);
      return done;
    },
  },

  setChecklist: {
    roles: STUDENT,
    run: (ctx, { index, value }) => {
      const data = dataOf(ctx);
      data.checklist = data.checklist.map((item, i) => (i === index ? value : item));
      return done;
    },
  },

  reportBlacklist: {
    roles: STUDENT,
    run: ({ db, account }, { kind, value, reason }) => {
      const cleanValue = value.trim();
      if (!cleanValue || !reason.trim()) return fail('VALUE_REQUIRED');
      if (tooLong([[cleanValue, LIMITS.address], [reason, LIMITS.text]])) return fail('TEXT_TOO_LONG');
      if (kind === 'phone' && !isValidVNPhone(cleanValue)) return fail('INVALID_PHONE');
      const key = (v: string) => (kind === 'phone' ? normalizePhone(v).replace(/^\+84/, '0') : v.trim().toLowerCase());
      const existing = db.blacklist.find((e) => e.kind === kind && key(e.value) === key(cleanValue));
      if (existing) {
        // Mỗi sinh viên chỉ cộng một lượt báo cáo cho một mục.
        existing.reporterIds ??= [];
        if (!existing.reporterIds.includes(account.profileId)) {
          existing.reporterIds.push(account.profileId);
          existing.reports += 1;
        }
        return ok(existing);
      }
      const entry = {
        id: newId('bl'),
        kind,
        value: cleanValue,
        reason: reason.trim(),
        reports: 1,
        createdAt: new Date().toISOString(),
        reporterIds: [account.profileId],
      };
      db.blacklist.unshift(entry);
      return ok(entry);
    },
  },

  addReview: {
    roles: BOTH,
    run: (ctx, draft) => {
      const { db, account } = ctx;
      const fromStudent = account.role === 'student';
      if (fromStudent !== (draft.direction === 'student_to_employer')) return fail('FORBIDDEN');
      if (fromStudent) {
        if (!isEduEmail(studentOf(ctx).email)) return fail('EDU_EMAIL_REQUIRED');
        if (!db.employers.some((e) => e.id === draft.targetId)) return fail('FORBIDDEN');
      } else {
        // Chỉ đánh giá sinh viên đã được cơ sở duyệt ca hoặc mời ký.
        const eligible = db.applications.some(
          (a) =>
            a.studentId === draft.targetId &&
            (a.status === 'approved' || a.status === 'invited') &&
            ownApplication(ctx, a.id),
        );
        if (!eligible) return fail('FORBIDDEN');
      }
      if (
        db.reviews.some(
          (r) => r.direction === draft.direction && r.targetId === draft.targetId && r.authorId === account.profileId,
        )
      ) {
        return fail('ALREADY_REVIEWED');
      }
      const scores = Object.values(draft.ratings);
      if (scores.length < 3 || scores.some((s) => s < 1 || s > 5)) return fail('RATING_REQUIRED');
      if (draft.comment.trim().length < 10) return fail('COMMENT_TOO_SHORT');
      if (tooLong([[draft.comment, LIMITS.long]])) return fail('TEXT_TOO_LONG');
      const review = {
        ...draft,
        comment: draft.comment.trim(),
        id: newId('rv'),
        authorId: account.profileId,
        authorName: fromStudent
          ? settingsOf(db, account).reviewAnonymous
            ? ANONYMOUS_AUTHOR
            : studentOf(ctx).fullName
          : employerOf(ctx).name,
        authorVerifiedEdu: fromStudent,
        createdAt: new Date().toISOString(),
      };
      db.reviews.unshift(review);
      return ok(review);
    },
  },

  updateStudentProfile: {
    roles: STUDENT,
    run: (ctx, patch) => {
      const student = studentOf(ctx);
      // Chỉ nhận các trường người dùng được sửa; điểm tín nhiệm do hệ thống tính.
      const next = {
        fullName: patch.fullName.trim(),
        studentId: patch.studentId.trim(),
        university: patch.university.trim(),
        major: patch.major.trim(),
        phone: patch.phone.trim(),
        email: patch.email.trim(),
        bio: patch.bio.trim(),
      };
      if (!next.fullName) return fail('NAME_REQUIRED');
      if (
        tooLong([
          [next.fullName, LIMITS.name],
          [next.studentId, 20],
          [next.university, LIMITS.short],
          [next.major, LIMITS.short],
          [next.email, LIMITS.short],
          [next.bio, LIMITS.long],
        ])
      ) {
        return fail('TEXT_TOO_LONG');
      }
      if (!isValidVNPhone(next.phone)) return fail('INVALID_PHONE');
      if (!isValidEmail(next.email)) return fail('INVALID_EMAIL');
      Object.assign(student, next);
      return done;
    },
  },

  updateEmployerProfile: {
    roles: RECRUITER,
    run: (ctx, patch) => {
      const employer = employerOf(ctx);
      // Huy hiệu xác minh và điểm tín nhiệm không cho tự sửa.
      const next = {
        name: patch.name.trim(),
        category: patch.category.trim(),
        managerName: patch.managerName.trim(),
        phone: patch.phone.trim(),
        address: patch.address.trim(),
        distanceKm: Math.max(0, patch.distanceKm || 0),
        commitments: patch.commitments,
      };
      if (!next.name || !next.managerName) return fail('NAME_REQUIRED');
      if (
        tooLong([
          [next.name, LIMITS.short],
          [next.category, LIMITS.name],
          [next.managerName, LIMITS.name],
          [next.address, LIMITS.address],
          ...next.commitments.map((c): [string, number] => [c, LIMITS.short]),
        ]) ||
        next.commitments.length > 10
      ) {
        return fail('TEXT_TOO_LONG');
      }
      if (!isValidVNPhone(next.phone)) return fail('INVALID_PHONE');
      if (!next.address) return fail('ADDRESS_REQUIRED');
      const oldAddress = employer.address;
      Object.assign(employer, next, { logoText: logoInitials(next.name) });
      ctx.db.jobs
        .filter((job) => job.employerId === employer.id && job.address === oldAddress)
        .forEach((job) => Object.assign(job, { address: next.address, distanceKm: next.distanceKm }));
      return done;
    },
  },
};
