import { useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  BranchManagerProfile,
  BranchRecord,
  BranchRecordStatus,
  BranchRecordType,
  CampusItem,
} from '../types/lms';
import { computeBranchRecordMetrics, formatBdt } from '../utils/lmsLogic';
import { AnimatedCounter } from './AnimatedCounter';
import { toLocalizedDigits, type AppLanguage } from '../i18n/translations';
import { SUPER_ADMIN_EMAIL } from '../lib/firebase';

interface BranchManagerPanelViewProps {
  user: User | null;
  isAdmin: boolean;
  branchManagerProfile: BranchManagerProfile | null;
  records: BranchRecord[];
  campuses: CampusItem[];
  onSignIn: () => void;
  onSaveRecord: (record: BranchRecord, isNew: boolean) => Promise<void>;
  onDeleteRecord: (recordId: string) => Promise<void>;
  lang: AppLanguage;
}

type FilterType = 'all' | BranchRecordType;

export function BranchManagerPanelView({
  user,
  isAdmin,
  branchManagerProfile,
  records,
  campuses,
  onSignIn,
  onSaveRecord,
  onDeleteRecord,
  lang,
}: BranchManagerPanelViewProps) {
  const isAuthorized = isAdmin || Boolean(branchManagerProfile?.active);

  const campusChoices = useMemo(() => {
    const names = campuses.map((c) => c.nameEn).filter(Boolean);
    return names.length > 0 ? names : ['Uttara Campus', 'Panthapath Campus', 'Mirpur-10 Campus'];
  }, [campuses]);

  const [selectedBranch, setSelectedBranch] = useState<string>(
    branchManagerProfile?.branchName || campusChoices[0] || 'Uttara Campus'
  );
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [draft, setDraft] = useState<{
    id: string;
    recordType: BranchRecordType;
    title: string;
    studentName: string;
    studentEmail: string;
    guardianEmail: string;
    batchName: string;
    status: BranchRecordStatus;
    feePaidBdt: number;
    dateLabel: string;
    notes: string;
  }>({
    id: '',
    recordType: 'attendance',
    title: '',
    studentName: '',
    studentEmail: '',
    guardianEmail: '',
    batchName: 'IELTS-UTT-08',
    status: 'present',
    feePaidBdt: 0,
    dateLabel: 'Today',
    notes: '',
  });
  const [editingExisting, setEditingExisting] = useState(false);

  const activeBranch =
    isAdmin ? selectedBranch : branchManagerProfile?.branchName || selectedBranch;

  const branchScopedRecords = useMemo(() => {
    const base = isAdmin
      ? selectedBranch === 'ALL'
        ? records
        : records.filter((r) => r.branchName.toLowerCase() === activeBranch.toLowerCase())
      : records.filter((r) => r.branchName.toLowerCase() === activeBranch.toLowerCase());
    if (filterType === 'all') return base;
    return base.filter((r) => r.recordType === filterType);
  }, [records, isAdmin, selectedBranch, activeBranch, filterType]);

  const metrics = useMemo(
    () =>
      computeBranchRecordMetrics(
        records,
        isAdmin && selectedBranch === 'ALL' ? undefined : activeBranch
      ),
    [records, isAdmin, selectedBranch, activeBranch]
  );

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
          <Building2 className="w-10 h-10 text-[#1CAB55] mx-auto mb-3" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            {lang === 'bn' ? 'ব্রাঞ্চ ম্যানেজার প্যানেল' : 'Branch Manager Portal'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            {lang === 'bn'
              ? 'অফলাইন ব্রাঞ্চ ভর্তি, শিক্ষার্থীর উপস্থিতি, ব্যাচ শিডিউল ও নোটিশ পরিচালনা করতে আপনার অনুমোদিত অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
              : 'Sign in with your assigned branch manager Google account to manage offline admissions, student attendance, schedules, and notices.'}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 px-6 py-2.5 bg-[#1CAB55] hover:bg-[#169148] text-white text-sm font-bold rounded-xl cursor-pointer transition-colors"
          >
            {lang === 'bn' ? 'Google দিয়ে সাইন ইন করুন' : 'Sign in with Google'}
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthorized) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3 text-amber-600">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="text-xl font-extrabold text-slate-900">
              {lang === 'bn' ? 'ব্রাঞ্চ ম্যানেজার অনুমোদন প্রয়োজন' : 'Branch Manager Access Required'}
            </h1>
          </div>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {lang === 'bn' ? (
              <>
                আপনি <span className="font-semibold text-slate-900">{user.email}</span> দিয়ে সাইন ইন করেছেন। এই প্যানেল ব্যবহারের জন্য সুপার অ্যাডমিন (
                <span className="font-mono text-slate-800">{SUPER_ADMIN_EMAIL}</span>) কর্তৃক ব্রাঞ্চ ম্যানেজার হিসেবে অ্যাসাইন করা থাকতে হবে।
              </>
            ) : (
              <>
                Signed in as <span className="font-semibold text-slate-900">{user.email}</span>. Ask the Super Admin (
                <span className="font-mono text-slate-800">{SUPER_ADMIN_EMAIL}</span>) to assign your email under Security &amp; Access.
              </>
            )}
          </p>
        </div>
      </section>
    );
  }

  const resetForm = (nextType: BranchRecordType = 'attendance') => {
    setEditingExisting(false);
    setDraft({
      id: '',
      recordType: nextType,
      title: '',
      studentName: '',
      studentEmail: '',
      guardianEmail: '',
      batchName: 'IELTS-UTT-08',
      status: nextType === 'attendance' ? 'present' : nextType === 'admission' ? 'paid' : 'published',
      feePaidBdt: nextType === 'admission' ? 2500 : 0,
      dateLabel: 'Today',
      notes: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    setBusy(true);
    try {
      const targetBranch =
        isAdmin && selectedBranch === 'ALL'
          ? campusChoices[0] || 'Uttara Campus'
          : activeBranch;

      const payload: BranchRecord = {
        id: editingExisting ? draft.id : `br-${draft.recordType}-${Date.now()}`,
        branchName: targetBranch,
        recordType: draft.recordType,
        title: draft.title.trim(),
        studentName: draft.studentName.trim() || undefined,
        studentEmail: draft.studentEmail.trim().toLowerCase() || undefined,
        guardianEmail: draft.guardianEmail.trim().toLowerCase() || undefined,
        batchName: draft.batchName.trim() || undefined,
        status: draft.status,
        feePaidBdt:
          draft.recordType === 'admission' ? Math.max(0, Number(draft.feePaidBdt || 0)) : undefined,
        dateLabel: draft.dateLabel.trim() || 'Today',
        notes: draft.notes.trim() || undefined,
        managerEmail: (branchManagerProfile?.email || user.email || '').toLowerCase(),
        managerId: branchManagerProfile?.id,
      };
      await onSaveRecord(payload, !editingExisting);
      setShowForm(false);
      resetForm(draft.recordType);
      setNotice(
        lang === 'bn'
          ? 'ব্রাঞ্চ রেকর্ড সফলভাবে সংরক্ষণ করা হয়েছে।'
          : 'Branch record saved successfully.'
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleStatusQuick = async (rec: BranchRecord) => {
    const nextStatus: BranchRecordStatus =
      rec.recordType === 'attendance'
        ? rec.status === 'present'
          ? 'absent'
          : 'present'
        : rec.recordType === 'admission'
          ? rec.status === 'paid'
            ? 'due'
            : 'paid'
          : rec.status === 'published'
            ? 'active'
            : 'published';
    await onSaveRecord({ ...rec, status: nextStatus }, false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-bold text-[#1CAB55]">
            {isAdmin
              ? lang === 'bn'
                ? 'সুপার অ্যাডমিন প্রিভিউ · ব্রাঞ্চ ম্যানেজার প্যানেল'
                : 'Super Admin Preview · Branch Manager Portal'
              : lang === 'bn'
                ? `ব্রাঞ্চ ম্যানেজার: ${branchManagerProfile?.name}`
                : `Branch Manager: ${branchManagerProfile?.name}`}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isAdmin && selectedBranch === 'ALL'
              ? lang === 'bn'
                ? 'সকল ব্রাঞ্চ অপারেশনস'
                : 'All Campus Operations'
              : activeBranch}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <select
              aria-label="Select campus branch"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">
                {lang === 'bn' ? 'সকল ক্যাম্পাস' : 'All Campuses'}
              </option>
              {campusChoices.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => {
              resetForm('attendance');
              setShowForm((p) => !p);
            }}
            className="h-10 px-4 bg-[#1CAB55] hover:bg-[#169148] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'bn' ? 'নতুন রেকর্ড যোগ করুন' : 'New Branch Record'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="underline cursor-pointer">
            {lang === 'bn' ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">
              {lang === 'bn' ? 'অফলাইন ভর্তি' : 'Offline Admissions'}
            </span>
            <Users className="w-4 h-4 text-[#1CAB55]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            <AnimatedCounter value={metrics.totalAdmissions} lang={lang} />
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">
              {lang === 'bn' ? 'সংগৃহীত ফি' : 'Fee Collected'}
            </span>
            <CheckCircle2 className="w-4 h-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            {formatBdt(metrics.totalFeeCollectedBdt)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">
              {lang === 'bn' ? 'উপস্থিতির হার' : 'Attendance Rate'}
            </span>
            <ClipboardList className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            <AnimatedCounter value={metrics.attendanceRatePercent} suffix="%" lang={lang} />
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold">
              {lang === 'bn' ? 'নোটিশ ও শিডিউল' : 'Schedules & Notices'}
            </span>
            <CalendarClock className="w-4 h-4 text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
            <AnimatedCounter value={metrics.noticesCount + metrics.schedulesCount} lang={lang} />
          </p>
        </div>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editingExisting
                ? lang === 'bn'
                  ? 'রেকর্ড আপডেট করুন'
                  : 'Update Branch Record'
                : lang === 'bn'
                  ? 'নতুন ব্রাঞ্চ রেকর্ড তৈরি করুন'
                  : 'Log New Branch Record'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-slate-500 hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'রেকর্ডের ধরন' : 'Record Type'}
              </label>
              <select
                value={draft.recordType}
                onChange={(e) => {
                  const nextType = e.target.value as BranchRecordType;
                  setDraft((prev) => ({
                    ...prev,
                    recordType: nextType,
                    status:
                      nextType === 'attendance'
                        ? 'present'
                        : nextType === 'admission'
                          ? 'paid'
                          : 'published',
                  }));
                }}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              >
                <option value="attendance">Attendance</option>
                <option value="admission">Offline Admission</option>
                <option value="schedule">Batch Schedule</option>
                <option value="notice">Branch Notice</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'শিরোনাম' : 'Title'}
              </label>
              <input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Spoken English Morning Batch Attendance"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'শিক্ষার্থীর নাম (ঐচ্ছিক)' : 'Student Name (Optional)'}
              </label>
              <input
                value={draft.studentName}
                onChange={(e) => setDraft({ ...draft, studentName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'শিক্ষার্থীর ইমেইল (ঐচ্ছিক)' : 'Student Email (Optional)'}
              </label>
              <input
                type="email"
                value={draft.studentEmail}
                onChange={(e) => setDraft({ ...draft, studentEmail: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'অভিভাবকের ইমেইল (ঐচ্ছিক)' : 'Guardian Email (Optional)'}
              </label>
              <input
                type="email"
                value={draft.guardianEmail}
                onChange={(e) => setDraft({ ...draft, guardianEmail: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'ব্যাচ কোড' : 'Batch Code'}
              </label>
              <input
                value={draft.batchName}
                onChange={(e) => setDraft({ ...draft, batchName: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}
              </label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft({ ...draft, status: e.target.value as BranchRecordStatus })
                }
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              >
                <option value="present">present</option>
                <option value="absent">absent</option>
                <option value="paid">paid</option>
                <option value="due">due</option>
                <option value="active">active</option>
                <option value="published">published</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'তারিখ' : 'Date Label'}
              </label>
              <input
                value={draft.dateLabel}
                onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>

            {draft.recordType === 'admission' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {lang === 'bn' ? 'জমাকৃত ফি (BDT)' : 'Fee Paid (BDT)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.feePaidBdt}
                  onChange={(e) => setDraft({ ...draft, feePaidBdt: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-900"
                />
              </div>
            )}

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                {lang === 'bn' ? 'নোটস / মন্তব্য' : 'Notes'}
              </label>
              <textarea
                rows={2}
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 bg-[#1CAB55] hover:bg-[#169148] text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              {busy
                ? lang === 'bn'
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'Saving...'
                : lang === 'bn'
                  ? 'সংরক্ষণ করুন'
                  : 'Save Record'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs + Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Branch record filter" className="flex flex-wrap gap-1.5">
            {(['all', 'attendance', 'admission', 'schedule', 'notice'] as FilterType[]).map(
              (ft) => (
                <button
                  key={ft}
                  type="button"
                  role="tab"
                  aria-selected={filterType === ft}
                  onClick={() => setFilterType(ft)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    filterType === ft
                      ? 'bg-[#1CAB55] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ft}
                </button>
              )
            )}
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {toLocalizedDigits(branchScopedRecords.length, lang)}{' '}
            {lang === 'bn' ? 'টি রেকর্ড' : 'records'}
          </span>
        </div>

        {branchScopedRecords.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {lang === 'bn'
              ? 'এই ব্রাঞ্চের কোনো রেকর্ড পাওয়া যায়নি। নতুন রেকর্ড যোগ করুন।'
              : 'No records found for this branch filter yet.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {branchScopedRecords.map((rec) => (
              <div
                key={rec.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-bold uppercase text-slate-700">{rec.recordType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.branchName}</span>
                    {rec.batchName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{rec.batchName}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{rec.dateLabel}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">{rec.title}</p>
                  {(rec.studentName || rec.notes) && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {rec.studentName ? `${rec.studentName}` : ''}
                      {rec.studentName && rec.notes ? ' — ' : ''}
                      {rec.notes || ''}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {typeof rec.feePaidBdt === 'number' && rec.feePaidBdt > 0 && (
                    <span className="text-xs font-mono font-bold text-slate-800">
                      {formatBdt(rec.feePaidBdt)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleStatusQuick(rec)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase cursor-pointer ${
                      rec.status === 'present' || rec.status === 'paid' || rec.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rec.status === 'absent' || rec.status === 'due'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-sky-50 text-sky-700 border border-sky-200'
                    }`}
                  >
                    {rec.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExisting(true);
                      setDraft({
                        id: rec.id,
                        recordType: rec.recordType,
                        title: rec.title,
                        studentName: rec.studentName || '',
                        studentEmail: rec.studentEmail || '',
                        guardianEmail: rec.guardianEmail || '',
                        batchName: rec.batchName || '',
                        status: rec.status,
                        feePaidBdt: rec.feePaidBdt || 0,
                        dateLabel: rec.dateLabel,
                        notes: rec.notes || '',
                      });
                      setShowForm(true);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {lang === 'bn' ? 'এডিট' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${rec.title}`}
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
