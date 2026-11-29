import { BookOpen, CalendarCheck2, PlayCircle } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { BranchRecord, Course, Enrollment, GuardianReport } from '../types/lms';
import {
  getLocalizedCourseFields,
  toLocalizedDigits,
  UI_COPY,
  type AppLanguage,
} from '../i18n/translations';

interface MyLearningViewProps {
  user: User | null;
  courses: Course[];
  enrollments: Enrollment[];
  branchRecords?: BranchRecord[];
  guardianReports?: GuardianReport[];
  onSignIn: () => void;
  onBrowseCourses: () => void;
  onOpenClassroom: (course: Course) => void;
  lang: AppLanguage;
}

export function MyLearningView({
  user,
  courses,
  enrollments,
  branchRecords = [],
  guardianReports = [],
  onSignIn,
  onBrowseCourses,
  onOpenClassroom,
  lang,
}: MyLearningViewProps) {
  const t = UI_COPY[lang].myLearning;

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <BookOpen className="w-10 h-10 text-[#1CAB55] mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-slate-900">{t.signInTitle}</h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">{t.signInDesc}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 bg-[#1CAB55] hover:bg-[#169148] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.signInBtn}
            </button>
            <button
              type="button"
              onClick={onBrowseCourses}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg cursor-pointer"
            >
              {t.browseBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const userEmail = (user.email || '').toLowerCase();
  const studentLogs = branchRecords.filter(
    (r) =>
      r.studentEmail?.toLowerCase() === userEmail ||
      r.recordType === 'notice' ||
      r.recordType === 'schedule'
  );
  const myReports = guardianReports.filter(
    (gr) => gr.active && gr.studentEmail.toLowerCase() === userEmail
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1CAB55]">{t.eyebrow}</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 tracking-tight">
            {t.welcome} {user.displayName || user.email}
          </h1>
        </div>
        <button
          type="button"
          onClick={onBrowseCourses}
          className="px-4 py-2 bg-slate-900 hover:bg-[#1CAB55] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          {t.exploreMore}
        </button>
      </div>

      {enrollments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="text-lg font-bold text-slate-900">{t.emptyTitle}</h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">{t.emptyDesc}</p>
          <button
            type="button"
            onClick={onBrowseCourses}
            className="mt-5 px-5 py-2.5 bg-[#1CAB55] hover:bg-[#169148] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            {t.browseBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enr) => {
            const matchedCourse = courses.find((c) => c.id === enr.courseId);
            const displayTitle = matchedCourse
              ? getLocalizedCourseFields(matchedCourse, lang).title
              : enr.courseTitle;
            return (
              <article
                key={enr.id || enr.courseId}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700 uppercase">
                      {enr.status}
                    </span>
                    <span className="font-mono tabular-nums">
                      {toLocalizedDigits(enr.progressPercent, lang)}%
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{displayTitle}</h2>
                  <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1CAB55]"
                      style={{ width: `${enr.progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
                    {toLocalizedDigits(enr.completedLessonIds.length, lang)} {t.lessonsCompleted}
                  </p>
                </div>

                {matchedCourse && (
                  <button
                    type="button"
                    onClick={() => onOpenClassroom(matchedCourse)}
                    className="mt-6 w-full py-2.5 px-4 bg-[#1CAB55] hover:bg-[#169148] text-white text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>{t.continueBtn}</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {(studentLogs.length > 0 || myReports.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#1CAB55]" />
            <h2 className="text-lg font-extrabold text-slate-900">
              {lang === 'bn'
                ? 'ব্রাঞ্চ উপস্থিতি ও মেন্টর আপডেট'
                : 'Branch Attendance & Mentor Updates'}
            </h2>
          </div>

          {myReports.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{rep.courseTitle}</span>
                    <span className="font-mono font-semibold text-[#1CAB55]">
                      {lang === 'bn' ? 'উপস্থিতি' : 'Attendance'}:{' '}
                      {toLocalizedDigits(rep.attendancePercent, lang)}%
                    </span>
                  </div>
                  {rep.mentorFeedback && (
                    <p className="text-xs text-slate-600 leading-relaxed">{rep.mentorFeedback}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {studentLogs.length > 0 && (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {studentLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{log.title}</span>
                    <span className="text-slate-500 ml-2">
                      {log.branchName} · {log.dateLabel}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold uppercase">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
