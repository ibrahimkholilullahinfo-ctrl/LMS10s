import type { Course, CourseCategory, CourseLevel } from '../types/lms';

export type AppLanguage = 'bn' | 'en';

export const BN_DIGIT_MAP: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export function toLocalizedDigits(input: string | number, lang: AppLanguage): string {
  const str = String(input);
  if (lang === 'en') return str;
  return str.replace(/[0-9]/g, (d) => BN_DIGIT_MAP[d] ?? d);
}

export function formatLocalizedBdt(amount: number, lang: AppLanguage): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toLocaleString('en-US');
  return lang === 'bn' ? `৳${toLocalizedDigits(formatted, 'bn')}` : `৳${formatted}`;
}

export function getCategoryLabel(cat: CourseCategory | 'All', lang: AppLanguage): string {
  if (lang === 'en') return cat === 'All' ? 'All Courses' : cat;
  const map: Record<CourseCategory | 'All', string> = {
    All: 'সকল কোর্স',
    IELTS: 'IELTS',
    'Spoken English': 'স্পোকেন ইংলিশ',
    'Grammar & Writing': 'গ্রামার ও রাইটিং',
    'Academic (SSC/HSC)': 'এসএসসি / এইচএসসি',
    'Kids English': 'কিডস ইংলিশ',
    'Business English': 'বিজনেস ইংলিশ',
  };
  return map[cat] || cat;
}

export function getLevelLabel(level: CourseLevel | 'All', lang: AppLanguage): string {
  if (lang === 'en') return level === 'All' ? 'All Levels' : level;
  const map: Record<CourseLevel | 'All', string> = {
    All: 'সকল লেভেল',
    'All Levels': 'সকল লেভেল',
    Beginner: 'বেসিক (Beginner)',
    Intermediate: 'ইন্টারমিডিয়েট',
    Advanced: 'অ্যাডভান্সড',
  };
  return map[level] || level;
}

const SEED_COURSE_BN: Record<
  string,
  { title: string; subtitle: string; instructorName: string; durationLabel: string }
> = {
  'ielts-band-8-mastery': {
    title: 'IELTS একাডেমিক ও GT ব্যান্ড ৮.০ কমপ্লিট মাস্টারি',
    subtitle:
      'লিসেনিং, রিডিং, রাইটিং টাস্ক ১ ও ২ এবং স্পিকিং মক প্র্যাকটিস — এক্সামিনার ফিডব্যাকসহ সম্পূর্ণ গাইডলাইন।',
    instructorName: 'আলমগীর হোসেন',
    durationLabel: '১৮ ঘণ্টা ৩০ মি.',
  },
  'spoken-english-fluency-pro': {
    title: 'স্পোকেন ইংলিশ ও রিয়েল-লাইফ ফ্লুয়েন্সি বুটক্যাম্প',
    subtitle:
      'জড়তা কাটিয়ে সঠিক উচ্চারণ, অফিস প্রেজেন্টেশন ও দৈনন্দিন কথোপকথনে সাবলীলভাবে ইংরেজি বলুন।',
    instructorName: 'নুসরাত জাহান',
    durationLabel: '১২ ঘণ্টা ১৫ মি.',
  },
  'english-grammar-academic-writing': {
    title: 'কমপ্লিট ইংলিশ গ্রামার ও একাডেমিক রাইটিং',
    subtitle:
      'টেন্স, কন্ডিশনালস, মডিফায়ার এবং ভুলমুক্ত ফরমাল রাইটিং শিখুন বেসিক থেকে বিশ্ববিদ্যালয় লেভেল পর্যন্ত।',
    instructorName: 'আলমগীর হোসেন',
    durationLabel: '১৬ ঘণ্টা',
  },
  'kids-phonics-reading-club': {
    title: 'কিডস ফোনিক্স, ভোকাবুলারি ও স্মার্ট রিডিং',
    subtitle:
      '১ম থেকে ৫ম শ্রেণির শিক্ষার্থীদের জন্য উচ্চারণ, স্টোরিটেলিং, ছবিসহ শব্দভাণ্ডার ও স্কুল স্পিকিং।',
    instructorName: 'ফারহানা ইয়াসমিন',
    durationLabel: '৯ ঘণ্টা ৪০ মি.',
  },
  'hsc-ssc-english-a-plus': {
    title: 'HSC ও SSC ইংরেজি ১ম ও ২য় পত্র A+ ব্যাচ',
    subtitle:
      'বোর্ড পরীক্ষার প্যাসেজ, মডিফায়ার, কানেক্টরস, ন্যারেশন এবং হাই-স্কোরিং কম্পোজিশন টেমপ্লেট।',
    instructorName: 'তানভীর আহমেদ',
    durationLabel: '২২ ঘণ্টা ১০ মি.',
  },
  'corporate-business-english': {
    title: 'কর্পোরেট কমিউনিকেশন ও ইন্টারভিউ ইংলিশ',
    subtitle:
      'প্রফেশনাল ইমেইল, ক্লায়েন্ট মিটিং পরিচালনা এবং মাল্টিন্যাশনাল জব ইন্টারভিউ প্রস্তুতি।',
    instructorName: 'আলমগীর হোসেন',
    durationLabel: '১১ ঘণ্টা',
  },
};

export function getLocalizedCourseFields(course: Course, lang: AppLanguage) {
  if (lang === 'en') {
    return {
      title: course.title,
      subtitle: course.subtitle,
      instructorName: course.instructorName,
      durationLabel: course.durationLabel || 'Self-Paced',
    };
  }
  const bn = SEED_COURSE_BN[course.id];
  if (!bn) {
    return {
      title: course.title,
      subtitle: course.subtitle,
      instructorName: course.instructorName,
      durationLabel: toLocalizedDigits(course.durationLabel || 'সেলফ-পেসড', 'bn'),
    };
  }
  return bn;
}

export const UI_COPY = {
  bn: {
    brand: "Alom's English Center",
    nav: {
      courses: 'কোর্সসমূহ',
      liveClasses: 'লাইভ ক্লাস',
      myLearning: 'স্টুডেন্ট প্যানেল',
      guardian: 'অভিভাবক প্যানেল',
      branchManager: 'ব্রাঞ্চ ম্যানেজার',
      verifyCert: 'সার্টিফিকেট',
      admin: 'অ্যাডমিন',
      signIn: 'লগ-ইন',
      signingIn: 'প্রবেশ করছে...',
      signOut: 'লগ-আউট',
      adminBadge: 'সুপার অ্যাডমিন',
    },
    hero: {
      defaultAnnouncement:
        'IELTS ও স্পোকেন ইংলিশ উইন্টার ব্যাচে ভর্তি চলছে — ALOM20 কোডে ২০% ইনস্ট্যান্ট ডিসকাউন্ট',
      defaultAnnouncementCta: 'ব্যাচ দেখুন',
      codeLabel: 'কোড:',
      kicker: "আলম'স ইংলিশ সেন্টার · ঢাকা ও অনলাইন ক্লাসরুম",
      defaultHeadline: 'ইংরেজি শেখা হোক আনন্দে!',
      defaultSubheadline:
        'IELTS, Spoken English ও একাডেমিক ইংরেজির সম্পূর্ণ প্রস্তুতি এক জায়গায় — ভিডিও লেসন, লাইভ ক্লাস ও কুইজসহ।',
      searchPlaceholder: 'কোর্স খুঁজুন (IELTS, Spoken, Grammar, HSC)...',
      searchBtn: 'সার্চ করুন',
      exploreCta: 'ফ্রি ক্লাস ও সকল কোর্স দেখুন',
      trackCards: [
        { title: 'IELTS ৮.০', badge: 'IELTS', sub: 'ভর্তি চলছে' },
        { title: 'স্পোকেন প্রো', badge: 'SPEAK', sub: 'লাইভ ব্যাচ চলছে' },
        { title: 'গ্রামার ও রাইটিং', badge: 'WRITE', sub: 'অনলাইন ব্যাচ চলছে' },
        { title: 'HSC / SSC', badge: 'A+', sub: '' },
        { title: 'কিডস ফোনিক্স', badge: 'KIDS', sub: '' },
        { title: 'কর্পোরেট', badge: 'PRO', sub: '' },
      ],
    },
    centers: {
      heading: 'ক্লাসরুমে ইংরেজি শেখার নতুন আনন্দ',
      subheading:
        'শেখার সেরা সুযোগ অনলাইন ও অফলাইন সেন্টার দু’জায়গাতেই — আপনার কাছের ব্রাঞ্চে যুক্ত হোন',
      branches: [
        {
          name: 'উত্তরা ব্রাঞ্চ',
          address: 'লিফট: ৮, হাউজ: ২, রোড: ৭, সেক্টর: ৩, উত্তরা, ঢাকা',
        },
        {
          name: 'পান্থপথ ব্রাঞ্চ',
          address: 'লিফট: ২, হাউজ: ১৪৭/এ/২, গ্রীন রোড, পান্থপথ, ঢাকা',
        },
        {
          name: 'মিরপুর-১০ ব্রাঞ্চ',
          address: 'লিফট: ৭, প্লট: ১১৪, সেনপাড়া পর্বতা, মিরপুর-১০, ঢাকা',
        },
        {
          name: 'অনলাইন লাইভ স্টুডিও',
          address: 'সারাদেশের ৬৪ জেলা থেকে সরাসরি Zoom ও LMS ক্লাসরুমে অংশ নিন',
        },
      ],
      programs: [
        { title: "Kids' English", audience: 'কেজি থেকে ৫ম শ্রেণি' },
        { title: 'Spoken Junior', audience: '৬ষ্ঠ থেকে ১০ম শ্রেণি' },
        { title: 'Spoken Senior', audience: 'অফলাইন ও লাইভ' },
        { title: 'Grammar & Writing', audience: 'HSC ও বিশ্ববিদ্যালয়' },
        { title: 'IELTS Programme', audience: 'ব্যান্ড ৭.৫+ টার্গেট' },
        { title: 'Business & Abroad', audience: 'ক্যারিয়ার ও এক্সিকিউটিভ' },
      ],
      cta: 'অফলাইন ও লাইভ সেন্টারে ফ্রি ক্লাস করুন',
    },
    catalog: {
      heading: 'ঘরে বসে অনলাইনেও ইংরেজি শেখা চলুক নিরবচ্ছিন্ন',
      subheading:
        'ট্র্যাক বা লেভেল অনুযায়ী কোর্স বাছাই করুন এবং ভর্তির আগে ফ্রি লেসন প্রিভিউ দেখুন',
      levelLabel: 'লেভেল',
      showingPrefix: 'মোট',
      courseSingular: 'টি কোর্স',
      coursePlural: 'টি কোর্স',
      resetFilters: 'ফিল্টার রিসেট',
      emptyTitle: 'কোনো কোর্স পাওয়া যায়নি',
      emptyDesc: 'অন্য কীওয়ার্ড দিয়ে খুঁজুন অথবা সকল কোর্স ট্যাবে ফিরে যান।',
      lessonsUnit: 'টি লেসন',
      instructorLabel: 'মেন্টর:',
      progressLabel: 'কোর্স অগ্রগতি',
      freeLabel: 'ফ্রি',
      viewCurriculum: 'বিস্তারিত দেখুন',
      continueCourse: 'ক্লাস চালিয়ে যান',
    },
    features: {
      onlineHeading: 'অনলাইনেই শেখা হোক নিজের গতিতে!',
      onlineSubheading:
        'দেশের সেরা শিক্ষকদের ক্লাস, রেকর্ডেড লেকচার আর ডায়াগনস্টিক কুইজ — সব এক প্ল্যাটফর্মে।',
      onlineCards: [
        {
          title: 'সুপার লাইভ ও রেকর্ডেড ক্লাস',
          desc: 'IELTS স্পিকিং ক্লিনিক ও স্পোকেন প্র্যাকটিসে সরাসরি অংশ নিন অথবা রেকর্ডেড মডিউল দেখুন যেকোনো সময়।',
          cta: 'IELTS লেসন দেখুন',
        },
        {
          title: 'ডায়াগনস্টিক কুইজ ও নোটস',
          desc: 'গ্রামার, কলোকেশন ও রিডিং দক্ষতা যাচাই করুন তাৎক্ষণিক অটো-গ্রেডিং এবং ব্যাখ্যাসহ কুইজে।',
          cta: 'গ্রামার কুইজ দিন',
        },
        {
          title: 'ভেরিফাইড ডিজিটাল সার্টিফিকেট',
          desc: 'কোর্স সম্পন্ন করে অর্জন করুন আলমস ইংলিশ সেন্টারের অফিশিয়াল সার্টিফিকেট, যা অনলাইনে যাচাইযোগ্য।',
          cta: 'স্পোকেন প্রো দেখুন',
        },
      ],
      offlineHeading: 'অফলাইনে শেখা, আরও ইন্টারঅ্যাকটিভভাবে!',
      offlineSubheading:
        'বাস্তব ক্লাসরুমে শেখার আনন্দ অত্যাধুনিক মাল্টিমিডিয়া ক্লাসরুমে বসে',
      offlineCards: [
        {
          title: 'দেশসেরা টিচারদের প্যানেল',
          desc: 'অনলাইন ও অফলাইন উভয় ক্ষেত্রেই অভিজ্ঞ মেন্টর প্যানেল, যারা আপনার ইংরেজি ভীতি কাটাতে কাজ করবেন।',
        },
        {
          title: '১-টু-১ মেন্টরিং ও ফিডব্যাক',
          desc: 'শিক্ষার্থী ও অভিভাবকদের জন্য নিয়মিত কাউন্সেলিং ও প্রগ্রেস রিভিউ সেশন।',
        },
        {
          title: 'প্র্যাকটিস ও অ্যাক্টিভিটি ভিত্তিক শিক্ষা',
          desc: 'শুধু লেকচার নয়, রোল-প্লে, স্পিকিং গেম ও অ্যাক্টিভিটির মাধ্যমে কার্যকরভাবে ইংরেজি শেখা।',
        },
      ],
    },
    proof: {
      eyebrow: 'শিক্ষার্থীদের সাফল্য',
      heading: 'কেন আমরাই শিক্ষার্থী ও অভিভাবকদের প্রথম পছন্দ?',
      subheading:
        'প্রতিটি ব্যাচে বাংলা থেকে ইংরেজিতে সহজ রূপান্তর, সাপ্তাহিক প্র্যাকটিস এবং ভেরিফাইড মূল্যায়ন।',
      statLearners: '১২,৪০০+',
      statLearnersLabel: 'সক্রিয় শিক্ষার্থী',
      statRating: '৪.৯ / ৫',
      statRatingLabel: 'শিক্ষার্থী রেটিং',
      testimonials: [
        {
          quote:
            'IELTS Mastery ব্যাচে যুক্ত হওয়ার আগে আমার রাইটিং স্কোর ৬.০-তে আটকে ছিল। আলমগীর স্যারের স্ট্রাকচার অনুসরণ করে ৮ সপ্তাহে ব্যান্ড ৭.৫ পেয়েছি।',
          name: 'মাহমুদুল হাসান রাফি',
          role: 'IELTS ব্যান্ড ৭.৫ · ঢাকা বিশ্ববিদ্যালয়',
        },
        {
          quote:
            'অফিস মিটিংয়ে আগে বাংলা থেকে অনুবাদ করে ইংরেজি বলতে হতো। স্পোকেন ইংলিশ বুটক্যাম্প মাত্র তিন সপ্তাহে আমার কথা বলার জড়তা কাটিয়ে দিয়েছে।',
          name: 'তাসনিম তাবাসসুম',
          role: 'প্রোডাক্ট অ্যানালিস্ট · ঢাকা',
        },
        {
          quote:
            'আমার মেয়ে ৫ম শ্রেণিতে পড়ে। Kids Phonics ক্লাসগুলোতে খেলার ছলে শেখানো হয় বলে সে এখন নিজেই ইংরেজি গল্প পড়ে শোনায়।',
          name: 'ফারহানা আক্তার',
          role: 'অভিভাবক · উত্তরা, ঢাকা',
        },
        {
          quote:
            'HSC ইংরেজি ১ম ও ২য় পত্রের মডিফায়ার ও কানেক্টরস নিয়ে খুব ভয়ে ছিলাম। A+ ব্যাচের নোটস আর লাইভ কুইজ বোর্ড পরীক্ষায় দারুণ কাজে দিয়েছে।',
          name: 'তানজিদ করিম',
          role: 'HSC শিক্ষার্থী · মিরপুর, ঢাকা',
        },
      ],
    },
    detail: {
      back: 'সকল কোর্সে ফিরুন',
      instructor: 'মেন্টর:',
      enrolled: 'জন ভর্তি',
      rating: 'রেটিং',
      complete: 'সম্পন্ন',
      enterClassroom: 'ক্লাসরুমে প্রবেশ করুন',
      promoPlaceholder: 'প্রোমো কোড (যেমন: ALOM20)',
      apply: 'প্রয়োগ করুন',
      checking: 'যাচাই চলছে...',
      enrollNow: 'এই ব্যাচে ভর্তি হোন',
      enrolling: 'ভর্তি হচ্ছে...',
      signInToEnroll: 'ভর্তি হতে লগ-ইন করুন',
      tryPreview: 'ফ্রি প্রিভিউ লেসন দেখুন',
      syllabusTitle: 'কোর্সের সিলেবাস ও মডিউলসমূহ',
      syllabusSubtitle:
        'যেকোনো ফ্রি প্রিভিউ লেসনে ক্লিক করে ভিডিও প্লেয়ার, নোটস ও ডায়াগনস্টিক কুইজ যাচাই করুন।',
      openLesson: 'লেসন দেখুন',
      locked: 'এনরোল্ডদের জন্য',
      freePreview: 'ফ্রি প্রিভিউ',
    },
    live: {
      eyebrow: 'ইন্টারঅ্যাক্টিভ লাইভ সেশন',
      heading: 'আসন্ন লাইভ ইংলিশ ক্লাসসমূহ',
      subheading:
        "আলম'স ইংলিশ সেন্টারের মেন্টরদের সাথে সরাসরি স্পিকিং ক্লিনিক, IELTS রাইটিং ফিডব্যাক ও গ্রামার ম্যারাথনে যুক্ত হোন।",
      empty: 'এই মুহূর্তে কোনো লাইভ সেশন নির্ধারিত নেই।',
      seatsLeft: 'টি আসন বাকি',
      mentor: 'মেন্টর:',
      minutes: 'মিনিট',
      registered: 'নিবন্ধিত',
      reserved: 'আসন সংরক্ষিত ✓',
      reserve: 'ফ্রি আসন বুক করুন',
    },
    myLearning: {
      signInTitle: 'আপনার স্টুডেন্ট ক্লাসরুম',
      signInDesc:
        'আপনার ভর্তিকৃত কোর্স, লেসন প্রগ্রেস এবং ভেরিফাইড সার্টিফিকেট পেতে গুগল অ্যাকাউন্ট দিয়ে লগ-ইন করুন।',
      signInBtn: 'গুগল দিয়ে লগ-ইন করুন',
      browseBtn: 'কোর্সগুলো দেখুন',
      eyebrow: 'স্টুডেন্ট ড্যাশবোর্ড',
      welcome: 'স্বাগতম,',
      exploreMore: 'আরও কোর্স দেখুন',
      emptyTitle: 'এখনো কোনো কোর্সে ভর্তি হননি',
      emptyDesc:
        'IELTS, স্পোকেন ইংলিশ, গ্রামার বা একাডেমিক যেকোনো কোর্সে ভর্তি হয়ে শেখা শুরু করুন।',
      lessonsCompleted: 'টি লেসন সম্পন্ন',
      continueBtn: 'ক্লাসরুম চালু করুন',
    },
    cert: {
      heading: 'সার্টিফিকেট ভেরিফাই করুন',
      subheading:
        "আলম'স ইংলিশ সেন্টারের অফিশিয়াল সার্টিফিকেট আইডি লিখুন (উদাহরণ: AEC-2026-1001)।",
      placeholder: 'সার্টিফিকেট আইডি লিখুন (যেমন: AEC-2026-1001)',
      submit: 'যাচাই করুন',
      verifying: 'যাচাই চলছে...',
      notFound: 'সার্টিফিকেট পাওয়া যায়নি',
      verified: 'অফিশিয়াল সার্টিফিকেট যাচাইকৃত',
      revoked: 'সার্টিফিকেট বাতিলকৃত',
      studentName: 'শিক্ষার্থীর নাম',
      certId: 'সার্টিফিকেট আইডি',
      program: 'সম্পন্ন কোর্স',
      scoreDate: 'মূল্যায়ন স্কোর ও তারিখ',
    },
    adminGate: {
      title: 'অ্যাডমিন কন্ট্রোল প্যানেল — সংরক্ষিত প্রবেশাধিকার',
      desc: "এই প্যানেল থেকে আলম'স ইংলিশ সেন্টারের কোর্স, লেসন, শিক্ষার্থী ভর্তি, লাইভ ব্যাচ, কুপন কোড ও সাইটের ঘোষণা নিয়ন্ত্রণ করা হয়।",
      signInBtn: 'অনুমোদিত অ্যাডমিন গুগল অ্যাকাউন্টে লগ-ইন করুন',
    },
    footer: {
      tagline: 'ঢাকা, বাংলাদেশ · IELTS, Spoken English, Grammar ও Academic LMS',
      courses: 'কোর্সসমূহ',
      liveClasses: 'লাইভ ক্লাস',
      verifyCert: 'সার্টিফিকেট ভেরিফিকেশন',
      admin: 'অ্যাডমিন কন্ট্রোল',
      copyright: "স্বত্ব © ২০২৬ আলম'স ইংলিশ সেন্টার কর্তৃক সর্বস্বত্ব সংরক্ষিত",
    },
  },
  en: {
    brand: "Alom's English Center",
    nav: {
      courses: 'Courses',
      liveClasses: 'Live Classes',
      myLearning: 'Student Panel',
      guardian: 'Guardian Panel',
      branchManager: 'Branch Manager',
      verifyCert: 'Verify Cert',
      admin: 'Admin',
      signIn: 'Sign In',
      signingIn: 'Signing In...',
      signOut: 'Sign Out',
      adminBadge: 'Super Admin',
    },
    hero: {
      defaultAnnouncement:
        'IELTS & Spoken English Winter Batch Admissions Open — Use code ALOM20 for 20% instant discount',
      defaultAnnouncementCta: 'Explore Batches',
      codeLabel: 'Code:',
      kicker: "Alom's English Center · Dhaka & Online Classroom",
      defaultHeadline: 'Master English for IELTS, Career & Global Fluency',
      defaultSubheadline:
        'Structured video lessons, live interactive batches, and diagnostic quizzes built for Bangladeshi learners at Alom’s English Center.',
      searchPlaceholder: 'Search IELTS, Spoken English, Grammar, HSC...',
      searchBtn: 'Search',
      exploreCta: 'Explore All Courses & Free Lessons',
      trackCards: [
        { title: 'IELTS 8.0', badge: 'IELTS', sub: 'Admissions Open' },
        { title: 'Spoken Pro', badge: 'SPEAK', sub: 'Live Batch Open' },
        { title: 'Grammar', badge: 'WRITE', sub: 'Online Batch Open' },
        { title: 'HSC / SSC', badge: 'A+', sub: '' },
        { title: 'Kids Phonics', badge: 'KIDS', sub: '' },
        { title: 'Corporate', badge: 'PRO', sub: '' },
      ],
    },
    centers: {
      heading: 'New Joy of Learning English in the Classroom',
      subheading:
        "Learn in person at Alom's English Center campuses or join synchronized live batches from anywhere",
      branches: [
        {
          name: 'Uttara Campus',
          address: 'Lift 8, House 2, Road 7, Sector 3, Uttara, Dhaka',
        },
        {
          name: 'Panthapath Campus',
          address: 'Lift 2, House 147/A/2, Green Road, Panthapath, Dhaka',
        },
        {
          name: 'Mirpur-10 Campus',
          address: 'Lift 7, Plot 114, Senpara Parbata, Mirpur-10, Dhaka',
        },
        {
          name: 'Online Live Studio',
          address: 'Interactive Zoom & LMS Classroom across all 64 districts',
        },
      ],
      programs: [
        { title: "Kids' English", audience: 'For KG - Class 5' },
        { title: 'Spoken Junior', audience: 'For Class 6 - 10' },
        { title: 'Spoken Senior', audience: 'Offline & Live' },
        { title: 'Grammar & Writing', audience: 'For HSC & Above' },
        { title: 'IELTS Programme', audience: 'Band 7.5+ Target' },
        { title: 'Business & Abroad', audience: 'Career & Executive' },
      ],
      cta: 'Book a Free Live Trial Class',
    },
    catalog: {
      heading: 'Continuous Online English Learning from Anywhere',
      subheading:
        'Filter courses by track or proficiency level and preview lessons free before enrolling',
      levelLabel: 'Level',
      showingPrefix: 'Showing',
      courseSingular: 'course',
      coursePlural: 'courses',
      resetFilters: 'Reset filters',
      emptyTitle: 'No matching courses found',
      emptyDesc: 'Try clearing your search query or switching to All Courses.',
      lessonsUnit: 'Lessons',
      instructorLabel: 'Instructor:',
      progressLabel: 'Course Progress',
      freeLabel: 'Free',
      viewCurriculum: 'View Curriculum',
      continueCourse: 'Continue',
    },
    features: {
      onlineHeading: 'Learn Online at Your Own Pace',
      onlineSubheading:
        "Country's finest English instructors, recorded modules, and instant diagnostic quizzes in one unified LMS",
      onlineCards: [
        {
          title: 'Live & Recorded Classes',
          desc: 'Join interactive IELTS Speaking clinics and Spoken drills, or review structured HD modules anytime.',
          cta: 'Preview IELTS Lessons',
        },
        {
          title: 'Diagnostic Quizzes & Notes',
          desc: 'Test grammar, collocations, and reading accuracy with instant automated grading and detailed explanations.',
          cta: 'Try Grammar Quiz',
        },
        {
          title: 'Verified Certificates',
          desc: "Complete your syllabus to unlock an official Alom's English Center credential verifiable by any employer or university.",
          cta: 'Explore Spoken Pro',
        },
      ],
      offlineHeading: 'Interactive Classroom Learning, Reimagined',
      offlineSubheading:
        'The joy of practicing face-to-face inside modern multimedia English classrooms',
      offlineCards: [
        {
          title: 'Expert Faculty Panel',
          desc: 'Dedicated IELTS Band 8.5+ and Spoken coaches across online & offline batches who eliminate hesitation step by step.',
        },
        {
          title: '1-to-1 Mentoring & Feedback',
          desc: 'Personal writing evaluations and parent/student progress counseling so every learner hits their target band.',
        },
        {
          title: 'Practice-First Active Learning',
          desc: 'Role-play dialogues, mock interviews, and real-time pronunciation workshops instead of passive lectures.',
        },
      ],
    },
    proof: {
      eyebrow: 'Student Outcomes',
      heading: "Why Learners & Parents Choose Alom's English Center",
      subheading:
        'Every batch combines Bangla-to-English clarity, structured weekly drills, and verified assessments.',
      statLearners: '12,400+',
      statLearnersLabel: 'Active Learners',
      statRating: '4.9 / 5',
      statRatingLabel: 'Student Rating',
      testimonials: [
        {
          quote:
            "Before joining the IELTS Mastery batch, my Writing Task 2 score was stuck at 6.0. Following Alomgir Sir's paragraph blueprint helped me achieve Band 7.5 in 8 weeks.",
          name: 'Mahmudul Hasan Rafi',
          role: 'IELTS Band 7.5 · University of Dhaka',
        },
        {
          quote:
            'I used to hesitate during client meetings because I translated everything from Bangla. The Spoken English Bootcamp gave me ready-to-use conversation frames within three weeks.',
          name: 'Tasnim Tabassum',
          role: 'Product Analyst · Dhaka',
        },
        {
          quote:
            'My daughter is in Grade 5 and used to shy away from reading aloud. Kids Phonics turned pronunciation into joyful games and now she reads storybooks fluently.',
          name: 'Farhana Akter',
          role: 'Guardian · Uttara, Dhaka',
        },
        {
          quote:
            'Modifiers and connectors in HSC English used to cost me marks. The live board-pattern quizzes and clear Bangla explanations boosted my confidence completely.',
          name: 'Tanzid Karim',
          role: 'HSC Student · Mirpur, Dhaka',
        },
      ],
    },
    detail: {
      back: 'Back to All Courses',
      instructor: 'Instructor:',
      enrolled: 'Enrolled',
      rating: 'Rating',
      complete: 'Complete',
      enterClassroom: 'Enter Classroom',
      promoPlaceholder: 'Promo code (e.g. ALOM20)',
      apply: 'Apply',
      checking: 'Checking...',
      enrollNow: 'Enroll in This Batch',
      enrolling: 'Enrolling...',
      signInToEnroll: 'Sign In to Enroll',
      tryPreview: 'Try Free Preview Lessons',
      syllabusTitle: 'Course Syllabus & Modules',
      syllabusSubtitle:
        'Click any Free Preview lesson to test the video player, reading notes, or interactive diagnostic quiz.',
      openLesson: 'Open Lesson',
      locked: 'Enrolled',
      freePreview: 'Free Preview',
    },
    live: {
      eyebrow: 'Interactive Cohort Sessions',
      heading: 'Upcoming Live English Classes',
      subheading:
        "Join live speaking clinics, IELTS writing evaluations, and HSC grammar marathons hosted directly by Alom's English Center faculty.",
      empty: 'No upcoming live sessions are scheduled right now. Check back soon.',
      seatsLeft: 'seats left',
      mentor: 'Mentor:',
      minutes: 'minutes',
      registered: 'registered',
      reserved: 'Seat Reserved',
      reserve: 'Reserve Seat',
    },
    myLearning: {
      signInTitle: 'Your Student Classroom',
      signInDesc:
        'Sign in with your Google account to access enrolled courses, track lesson completion, and download verified certificates.',
      signInBtn: 'Sign In with Google',
      browseBtn: 'Browse Courses',
      eyebrow: 'Student Dashboard',
      welcome: 'Welcome back,',
      exploreMore: 'Explore More Courses',
      emptyTitle: 'No enrolled batches yet',
      emptyDesc:
        'Choose any IELTS, Spoken English, Grammar, or Academic course to start learning and tracking progress.',
      lessonsCompleted: 'lessons completed',
      continueBtn: 'Continue Classroom',
    },
    cert: {
      heading: 'Verify Certificate',
      subheading:
        "Enter an official Alom's English Center certificate ID (for example: AEC-2026-1001).",
      placeholder: 'Enter Certificate ID (e.g. AEC-2026-1001)',
      submit: 'Verify Certificate',
      verifying: 'Verifying...',
      notFound: 'Certificate Not Found',
      verified: 'Verified Official Credential',
      revoked: 'Certificate Revoked',
      studentName: 'Student Name',
      certId: 'Certificate ID',
      program: 'Completed Program',
      scoreDate: 'Assessment Score & Issue Date',
    },
    adminGate: {
      title: 'Admin Control Center — Restricted Access',
      desc: "This control panel manages courses, curriculum lessons, student enrollments, live batches, promo codes, and site announcements for Alom's English Center.",
      signInBtn: 'Sign In with Authorized Admin Google Account',
    },
    footer: {
      tagline: 'Dhaka, Bangladesh · IELTS, Spoken English, Grammar & Academic LMS',
      courses: 'Courses',
      liveClasses: 'Live Classes',
      verifyCert: 'Verify Certificate',
      admin: 'Admin Control',
      copyright: "© 2026 Alom's English Center. All rights reserved.",
    },
  },
} as const;
