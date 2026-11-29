import { useMemo } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { BranchRecord, GuardianReport } from '../types/lms';
import { computeGuardianSummary } from '../utils/lmsLogic';
import { AnimatedCounter } from './AnimatedCounter';
import { toLocalizedDigits, type AppLanguage } from '../i18n/translations';
import { SUPER_ADMIN_EMAIL } from '../lib/firebase';

interface GuardianPanelViewProps {
  user: User | null;
  isAdmin: boolean;
  reports: GuardianReport[];
  branchRecords: BranchRecord[];
  onSignIn: () => void;
  onBrowseCourses: () => void;
  lang: AppLanguage;
}

export function GuardianPanelView({
  user,
  isAdmin,
  reports,
  branchRecords,
  onSignIn,
  onBrowseCourses,
  lang,
}: GuardianPanelViewProps) {
  const visibleReports = useMemo(
    () => reports.filter((r) => r.active),
    [reports]
  );
  const summary = useMemo(() => computeGuardianSummary(visibleReports), [visibleReports]);

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <ShieldCheck className="w-10 h-10 text-[#1CAB55] mx-auto mb-3" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            {lang === 'bn' ? 'অভিভাবক প্যানেল' : 'Guardian Monitoring Portal'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            {lang === 'bn'
              ? 'আপনার সন্তানের ক্লাস উপস্থিতি, পরীক্ষার স্কোর, কোর্স অগ্রগতি ও ফি স্ট্যাটাস দেখতে আপনার নিবন্ধিত অভিভাবক ইমেইল দিয়ে সাইন ইন করুন।'
              : 'Sign in with your linked guardian email to monitor your child’s attendance, quiz scores, course progress, and fee status.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-2.5 bg-[#1CAB55] hover:bg-[#169148] text-white text-sm font-bold rounded-xl cursor-pointer transition-colors"
            >
              {lang === 'bn' ? 'Google দিয়ে সাইন ইন করুন' : 'Sign in with Google'}
            </button>
            <button
              type="button"
              onClick={onBrowseCourses}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl cursor-pointer"
            >
              {lang === 'bn' ? 'কোর্স দেখুন' : 'Explore Courses'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-bold text-[#1CAB55]">
            {isAdmin
              ? lang === 'bn'
                ? 'সুপার অ্যাডমিন প্রিভিউ · সকল অভিভাবক রিপোর্ট'
                : 'Super Admin Preview · All Guardian Reports'
              : lang === 'bn'
                ? 'অভিভাবক ড্যাশবোর্ড'
                : 'Guardian Progress Dashboard'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'bn' ? 'স্বাগতম,' : 'Welcome,'} {user.displayName || user.email}
          </h1>
        </div>
        <button
          type="button"
          onClick={onBrowseCourses}
          className="px-4 py-2 bg-slate-900 hover:bg-[#1CAB55] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
        >
          {lang === 'bn' ? 'সকল কোর্স দেখুন' : 'Browse Courses'}
        </button>
      </div>

      {visibleReports.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <UserCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">
            {lang === 'bn'
              ? 'এখনো কোনো শিক্ষার্থী আপনার ইমেইলের সাথে যুক্ত হয়নি'
              : 'No Linked Student Reports Yet'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto">
            {lang === 'bn' ? (
              <>
                আপনার সাইন-ইন ইমেইল <span className="font-mono font-semibold">{user.email}</span>। সন্তানের রিপোর্ট যুক্ত করতে একাডেমি অ্যাডমিন (<span className="font-mono">{SUPER_ADMIN_EMAIL}</span>) কে আপনার ইমেইল লিংক করতে বলুন।
              </>
            ) : (
              <>
                Signed in as <span className="font-mono font-semibold">{user.email}</span>. Ask Alom&apos;s English Center Admin (<span className="font-mono">{SUPER_ADMIN_EMAIL}</span>) to link your guardian email to your child&apos;s record.
              </>
            )}
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold">
                  {lang === 'bn' ? 'যুক্ত শিক্ষার্থী' : 'Linked Students'}
                </span>
                <BookOpen className="w-4 h-4 text-[#1CAB55]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                <AnimatedCounter value={summary.studentsLinked} lang={lang} />
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold">
                  {lang === 'bn' ? 'গড় কোর্স অগ্রগতি' : 'Avg Progress'}
                </span>
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                <AnimatedCounter value={summary.avgProgressPercent} suffix="%" lang={lang} />
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold">
                  {lang === 'bn' ? 'গড় উপস্থিতি' : 'Avg Attendance'}
                </span>
                <CalendarCheck2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                <AnimatedCounter value={summary.avgAttendancePercent} suffix="%" lang={lang} />
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold">
                  {lang === 'bn' ? 'গড় কুইজ স্কোর' : 'Avg Quiz Score'}
                </span>
                <Award className="w-4 h-4 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                <AnimatedCounter value={summary.avgQuizScore} suffix="%" lang={lang} />
              </p>
            </div>
          </div>

          {/* Per-Student Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleReports.map((rep) => {
              const feeBadgeCls =
                rep.feeStatus === 'Paid'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : rep.feeStatus === 'Scholarship'
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200';

              const matchingLogs = branchRecords.filter(
                (br) =>
                  br.studentEmail?.toLowerCase() === rep.studentEmail.toLowerCase() ||
                  br.guardianEmail?.toLowerCase() === rep.guardianEmail.toLowerCase()
              );

              return (
                <article
                  key={rep.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        {rep.branchName || 'Dhaka Campus'} · {rep.relation || 'Guardian'}
                      </p>
                      <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                        {rep.studentName}
                      </h2>
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        {rep.courseTitle}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 ${feeBadgeCls}`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>{rep.feeStatus}</span>
                    </span>
                  </div>

                  {/* Progress Bars */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>{lang === 'bn' ? 'অগ্রগতি' : 'Progress'}</span>
                        <span className="font-mono font-bold text-slate-900">
                          {toLocalizedDigits(rep.progressPercent, lang)}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1CAB55]"
                          style={{ width: `${rep.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>{lang === 'bn' ? 'উপস্থিতি' : 'Attendance'}</span>
                        <span className="font-mono font-bold text-slate-900">
                          {toLocalizedDigits(rep.attendancePercent, lang)}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-500"
                          style={{ width: `${rep.attendancePercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>{lang === 'bn' ? 'কুইজ স্কোর' : 'Quiz Avg'}</span>
                        <span className="font-mono font-bold text-slate-900">
                          {toLocalizedDigits(rep.quizScoreAvg, lang)}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500"
                          style={{ width: `${rep.quizScoreAvg}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {rep.mentorFeedback && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        {lang === 'bn' ? 'মেন্টরের মন্তব্য' : 'Mentor Feedback Note'}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {rep.mentorFeedback}
                      </p>
                    </div>
                  )}

                  {matchingLogs.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-700">
                        {lang === 'bn'
                          ? 'সাম্প্রতিক ক্যাম্পাস উপস্থিতি ও ভর্তি লগ'
                          : 'Recent Campus Attendance & Logs'}
                      </p>
                      <div className="space-y-1.5">
                        {matchingLogs.slice(0, 3).map((log) => (
                          <div
                            key={log.id}
                            className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-lg border border-slate-100"
                          >
                            <span className="text-slate-700 truncate">
                              {log.title} · {log.dateLabel}
                            </span>
                            <span className="font-bold uppercase text-[#1CAB55] ml-2 shrink-0">
                              {log.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
