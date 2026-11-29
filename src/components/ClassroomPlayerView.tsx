import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Circle,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
} from 'lucide-react';
import type { Certificate, Course, Enrollment, Lesson } from '../types/lms';
import { calculateCourseProgress, gradeQuiz, type QuizGradeResult } from '../utils/lmsLogic';

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedStudyNotes({ markdown }: { markdown: string }) {
  const lines = markdown.split('\n').filter((l) => l.trim().length > 0);
  return (
    <div className="mt-5 space-y-2.5 text-sm text-slate-700 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-slate-900 pt-1">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-rose-600 font-bold mt-0.5">•</span>
              <p className="flex-1">{renderInlineBold(trimmed.slice(2))}</p>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

interface ClassroomPlayerViewProps {
  course: Course;
  lessons: Lesson[];
  initialLessonId?: string;
  enrollment: Enrollment | undefined;
  isSignedIn: boolean;
  isAdmin: boolean;
  onBack: () => void;
  onUpdateProgress: (
    enrollmentId: string,
    completedLessonIds: string[],
    quizScores: Record<string, number>,
    progressPercent: number
  ) => Promise<void>;
  onIssueCertificate: (course: Course, scorePercent: number) => Promise<Certificate>;
  onSignIn: () => void;
}

export function ClassroomPlayerView({
  course,
  lessons,
  initialLessonId,
  enrollment,
  isSignedIn,
  isAdmin,
  onBack,
  onUpdateProgress,
  onIssueCertificate,
  onSignIn,
}: ClassroomPlayerViewProps) {
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLessonId || lessons[0]?.id || ''
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizGradeResult | null>(null);
  const [savingProgress, setSavingProgress] = useState(false);
  const [issuedCert, setIssuedCert] = useState<Certificate | null>(null);
  const [localCompleted, setLocalCompleted] = useState<string[]>(
    enrollment?.completedLessonIds || []
  );

  useEffect(() => {
    if (enrollment?.completedLessonIds) {
      setLocalCompleted(enrollment.completedLessonIds);
    }
  }, [enrollment?.completedLessonIds]);

  useEffect(() => {
    if (initialLessonId) {
      setActiveLessonId(initialLessonId);
    } else if (lessons.length > 0 && !lessons.some((l) => l.id === activeLessonId)) {
      setActiveLessonId(lessons[0].id);
    }
    setSelectedAnswers({});
    setQuizResult(null);
  }, [initialLessonId, lessons]);

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const canAccessLesson =
    Boolean(enrollment) || isAdmin || Boolean(activeLesson?.isFreePreview);

  const completedSet = new Set(localCompleted);
  const progressPercent = calculateCourseProgress(localCompleted, lessons.length);

  const handleToggleComplete = async (lessonId: string) => {
    const next = new Set(localCompleted);
    if (next.has(lessonId)) {
      next.delete(lessonId);
    } else {
      next.add(lessonId);
    }
    const nextArr = Array.from(next);
    setLocalCompleted(nextArr);

    if (enrollment?.id) {
      setSavingProgress(true);
      try {
        await onUpdateProgress(
          enrollment.id,
          nextArr,
          enrollment.quizScores || {},
          calculateCourseProgress(nextArr, lessons.length)
        );
      } finally {
        setSavingProgress(false);
      }
    }
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson?.quizQuestions) return;
    const result = gradeQuiz(activeLesson.quizQuestions, selectedAnswers);
    setQuizResult(result);

    if (result.passed && !completedSet.has(activeLesson.id)) {
      const nextArr = Array.from(new Set([...localCompleted, activeLesson.id]));
      setLocalCompleted(nextArr);
      if (enrollment?.id) {
        const nextScores = {
          ...(enrollment.quizScores || {}),
          [activeLesson.id]: result.scorePercent,
        };
        await onUpdateProgress(
          enrollment.id,
          nextArr,
          nextScores,
          calculateCourseProgress(nextArr, lessons.length)
        );
      }
    }
  };

  const handleClaimCertificate = async () => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    const scoreValues = Object.values(enrollment?.quizScores || {});
    const avgScore =
      scoreValues.length > 0
        ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
        : 90;
    const cert = await onIssueCertificate(course, avgScore);
    setIssuedCert(cert);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-[#0B1221] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Course Page</span>
            </button>
            <span className="text-slate-600">/</span>
            <h1 className="text-sm font-semibold text-white truncate">{course.title}</h1>
          </div>
          <div className="flex items-center gap-3 text-xs shrink-0">
            <span className="text-slate-300 font-mono tabular-nums">
              {progressPercent}% Complete
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {!activeLesson ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
                No lessons have been added to this course yet.
              </div>
            ) : !canAccessLesson ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <Lock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <h2 className="text-lg font-bold text-slate-900">
                  Enroll to unlock this lesson
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                  This lesson is part of the full batch curriculum. Return to the course page to enroll or select a Free Preview lesson from the syllabus.
                </p>
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Back to Enrollment
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  {activeLesson.type === 'video' && (
                    <div className="bg-[#0B1221] text-white p-6 sm:p-8">
                      <div className="aspect-video w-full bg-slate-900 rounded-lg border border-slate-800 flex flex-col items-center justify-center p-6 text-center">
                        <PlayCircle className="w-12 h-12 text-rose-500 mb-3" />
                        <p className="text-base font-bold">{activeLesson.title}</p>
                        <p className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
                          Video Lesson · Duration {activeLesson.durationLabel || '15:00'}
                        </p>
                        <p className="mt-3 text-xs text-slate-300 max-w-md">
                          Instructor: {course.instructorName} · Study notes &amp; key takeaways are included directly below.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-medium text-rose-700">
                          {activeLesson.moduleTitle}
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900">
                          {activeLesson.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(activeLesson.id)}
                        disabled={savingProgress}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          completedSet.has(activeLesson.id)
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {completedSet.has(activeLesson.id)
                            ? 'Completed'
                            : 'Mark Complete'}
                        </span>
                      </button>
                    </div>

                    {activeLesson.notesMarkdown && (
                      <FormattedStudyNotes markdown={activeLesson.notesMarkdown} />
                    )}

                    {activeLesson.type === 'quiz' && activeLesson.quizQuestions && (
                      <form onSubmit={handleSubmitQuiz} className="mt-6 space-y-6">
                        {activeLesson.quizQuestions.map((q, qIdx) => {
                          const qResult = quizResult?.questionResults.find(
                            (r) => r.questionId === q.id
                          );
                          return (
                            <fieldset
                              key={q.id}
                              className="p-5 bg-slate-50 border border-slate-200 rounded-xl"
                            >
                              <legend className="text-sm font-bold text-slate-900 px-1">
                                {qIdx + 1}. {q.question}
                              </legend>
                              <div className="mt-3 space-y-2">
                                {q.options.map((opt, optIdx) => {
                                  const isSelected = selectedAnswers[q.id] === optIdx;
                                  const isCorrectOpt = qResult && q.correctIndex === optIdx;
                                  const isWrongSelected =
                                    qResult && isSelected && !qResult.isCorrect;

                                  return (
                                    <label
                                      key={opt}
                                      className={`flex items-center gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                                        isCorrectOpt
                                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                                          : isWrongSelected
                                          ? 'bg-rose-50 border-rose-400 text-rose-950'
                                          : isSelected
                                          ? 'bg-white border-slate-900 text-slate-900'
                                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`question-${q.id}`}
                                        checked={isSelected}
                                        onChange={() =>
                                          setSelectedAnswers((prev) => ({
                                            ...prev,
                                            [q.id]: optIdx,
                                          }))
                                        }
                                        className="accent-rose-600"
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  );
                                })}
                              </div>
                              {qResult && (
                                <p className="mt-3 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-3">
                                  <span className="font-semibold">
                                    {qResult.isCorrect ? 'Correct: ' : 'Explanation: '}
                                  </span>
                                  {q.explanation}
                                </p>
                              )}
                            </fieldset>
                          );
                        })}

                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Submit Quiz Answers
                          </button>

                          {quizResult && (
                            <div className="text-sm font-semibold font-mono tabular-nums">
                              Score: {quizResult.scorePercent}% ({quizResult.correctCount}/
                              {quizResult.totalCount}) —{' '}
                              <span
                                className={
                                  quizResult.passed ? 'text-emerald-700' : 'text-rose-600'
                                }
                              >
                                {quizResult.passed ? 'PASSED' : 'TRY AGAIN'}
                              </span>
                            </div>
                          )}
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                {progressPercent === 100 && enrollment && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Award className="w-7 h-7 text-emerald-700 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-emerald-950">
                          Course Completed! Claim Your Verified Certificate
                        </p>
                        <p className="text-xs text-emerald-800">
                          {issuedCert
                            ? `Issued Certificate ID: ${issuedCert.certId}`
                            : 'Generate an official Alom’s English Center verification ID.'}
                        </p>
                      </div>
                    </div>
                    {!issuedCert && (
                      <button
                        type="button"
                        onClick={handleClaimCertificate}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        Generate Certificate
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-900">Course Lessons</h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                {localCompleted.length} of {lessons.length} completed
              </p>
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {lessons.map((lesson) => {
                const isSelected = lesson.id === activeLesson?.id;
                const isDone = completedSet.has(lesson.id);
                const locked = !enrollment && !isAdmin && !lesson.isFreePreview;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setActiveLessonId(lesson.id);
                      setQuizResult(null);
                    }}
                    className={`w-full text-left px-5 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-rose-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : locked ? (
                        <Lock className="w-4 h-4 text-slate-400" />
                      ) : lesson.type === 'quiz' ? (
                        <HelpCircle className="w-4 h-4 text-amber-600" />
                      ) : lesson.type === 'reading' ? (
                        <FileText className="w-4 h-4 text-sky-600" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          isSelected ? 'text-rose-900 font-semibold' : 'text-slate-800'
                        }`}
                      >
                        {lesson.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {lesson.type} · {lesson.durationLabel || '10m'}
                        {lesson.isFreePreview && !enrollment ? ' · Free Preview' : ''}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
