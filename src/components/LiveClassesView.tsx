import { useState } from 'react';
import { Calendar, Clock, ExternalLink, Users } from 'lucide-react';
import type { LiveClass } from '../types/lms';
import { toLocalizedDigits, UI_COPY, type AppLanguage } from '../i18n/translations';

interface LiveClassesViewProps {
  liveClasses: LiveClass[];
  lang: AppLanguage;
}

export function LiveClassesView({ liveClasses, lang }: LiveClassesViewProps) {
  const [bookedIds, setBookedIds] = useState<Record<string, boolean>>({});
  const t = UI_COPY[lang].live;

  const toggleBooking = (id: string) => {
    setBookedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#1CAB55]">{t.eyebrow}</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900 tracking-tight">
          {t.heading}
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{t.subheading}</p>
      </div>

      {liveClasses.length === 0 ? (
        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          {t.empty}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {liveClasses.map((session) => {
            const isBooked = Boolean(bookedIds[session.id]);
            const bookedCount = (session.seatsBooked || 0) + (isBooked ? 1 : 0);
            const totalSeats = session.seatsTotal || 150;
            const seatsLeft = Math.max(0, totalSeats - bookedCount);

            return (
              <article
                key={session.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#1CAB55]">{session.track}</span>
                    <span className="font-mono tabular-nums">
                      {toLocalizedDigits(seatsLeft, lang)} {t.seatsLeft}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-bold text-slate-900 leading-snug">
                    {session.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600">
                    {t.mentor}{' '}
                    <span className="font-semibold text-slate-800">{session.instructorName}</span>
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{session.scheduledAtLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono tabular-nums">
                        {toLocalizedDigits(session.durationMinutes, lang)} {t.minutes}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono tabular-nums">
                        {toLocalizedDigits(bookedCount, lang)} / {toLocalizedDigits(totalSeats, lang)} {t.registered}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleBooking(session.id)}
                    className={`flex-1 py-2 px-3.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      isBooked
                        ? 'bg-[#1CAB55] text-white hover:bg-[#169148]'
                        : 'bg-slate-900 text-white hover:bg-[#1CAB55]'
                    }`}
                  >
                    {isBooked ? t.reserved : t.reserve}
                  </button>

                  {session.meetingLink && (
                    <a
                      href={session.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open live link for ${session.title}`}
                      className="p-2 border border-slate-200 hover:border-slate-300 rounded-lg text-slate-700"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
