import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Search,
  GraduationCap,
  Laptop,
  CheckCircle2,
  ChevronDown,
  FileText,
  Sparkles,
  PlayCircle,
  Mail,
  Globe,
  Microscope,
  ShieldCheck,
  Smile,
  Compass,
  HeartPulse,
  Music,
} from 'lucide-react';
import heroStudentImg from '../../assets/images/hero_droz_student_1797542086340.jpg';
import thumbHealthImg from '../../assets/images/thumb_health_science_1797542087484.jpg';
import thumbComputerImg from '../../assets/images/thumb_computer_academy_1797542089011.jpg';
import thumbStemImg from '../../assets/images/thumb_stem_lecture_1797542088560.jpg';
import { DrozBear } from '../common/DrozBear.tsx';
import type {
  DbAcademyPackage,
  DbCourse,
  DbEducationLevel,
  DbProgramme,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';
import { formatTZS } from '../../utils/pricing.ts';

interface PublicHomeViewProps {
  levels: DbEducationLevel[];
  programmes: DbProgramme[];
  courses: DbCourse[];
  packages: DbAcademyPackage[];
  notesCount?: number;
  language: 'EN' | 'SW';
  onSearchCourses: (query: string) => void;
  onSelectLevel: (levelSlug: string) => void;
  onOpenCourseDetails: (courseId: number) => void;
  onEnterLectureRoom: (courseId: number) => void;
  onSelectProgramme: (prog: DbProgramme) => void;
  onNavigate: (page: AppPage) => void;
  onOpenCheckout: (packageCode: string) => void;
}

export function getCourseThumbUrl(key: string): string {
  if (key === 'health') return thumbHealthImg;
  if (key === 'computer') return thumbComputerImg;
  return thumbStemImg;
}

type CompassTrackKey = 'chekechea' | 'school' | 'diploma' | 'university' | 'academy';

export const PublicHomeView: React.FC<PublicHomeViewProps> = ({
  levels,
  programmes,
  courses,
  packages,
  notesCount = 0,
  language,
  onSearchCourses,
  onSelectLevel,
  onOpenCourseDetails,
  onEnterLectureRoom,
  onSelectProgramme,
  onNavigate,
  onOpenCheckout,
}) => {
  const [heroSearch, setHeroSearch] = useState('');
  const [progTab, setProgTab] = useState<'diploma' | 'university'>('diploma');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [compassTrack, setCompassTrack] = useState<CompassTrackKey>('diploma');

  const isSw = language === 'SW';

  const diplomaProgrammes = programmes.filter((p) =>
    ['Diploma', 'Certificate'].includes(p.levelType),
  );
  const universityProgrammes = programmes.filter((p) =>
    ['Bachelor', 'Master', 'PhD'].includes(p.levelType),
  );

  const visibleProgrammes =
    progTab === 'diploma' ? diplomaProgrammes : universityProgrammes;

  const schoolCourses = courses.filter((c) => {
    const level = (c.educationLevel || '').toLowerCase();
    return level.includes('primary') || level.includes('o-level') || level.includes('a-level') || level.includes('secondary');
  });
  const diplomaCourses = courses.filter((c) => {
    const level = (c.educationLevel || '').toLowerCase();
    const auth = (c.curriculumAuthority || '').toLowerCase();
    return level.includes('diploma') || level.includes('certificate') || auth.includes('nactvet');
  });
  const universityCourses = courses.filter((c) => {
    const level = (c.educationLevel || '').toLowerCase();
    const auth = (c.curriculumAuthority || '').toLowerCase();
    return level.includes('university') || level.includes('postgraduate') || level.includes('degree') || auth.includes('tcu');
  });

  const compassTracks: Record<
    CompassTrackKey,
    {
      label: string;
      authority: string;
      headline: string;
      summary: string;
      statLabel: string;
      statValue: string;
      actionLabel: string;
      highlights: string[];
      previewCourses: DbCourse[];
      onLaunch: () => void;
    }
  > = {
    chekechea: {
      label: isSw ? 'Chekechea Studio' : 'Early Childhood',
      authority: 'TIE Chekechea · Ages 2–6',
      headline: isSw
        ? 'Studio ya Chekechea yenye Sauti, Herufi A–Z na Nyota za Motisha'
        : 'Interactive Chekechea Studio with Spoken Phonics & Star Rewards',
      summary: isSw
        ? 'Watoto wadogo hujifunza herufi za Kiingereza na Kiswahili, nambari 1–10, rangi, na wimbo wa kujifunza kwa kugusa kadi zinazotoa sauti papo hapo.'
        : 'Young learners tap alphabet cards, numbers 1–10, and shapes with instant spoken pronunciation and friendly star progress.',
      statLabel: isSw ? 'Moduli za Sauti & Rangi' : 'Audio & Star Modules',
      statValue: '3 Studios · A–Z',
      actionLabel: isSw ? 'Fungua Studio ya Chekechea' : 'Open Chekechea Studio',
      highlights: isSw
        ? ['Matamshi ya Sauti Papo Hapo', 'Nambari 1–10 & Maumbo', 'Rafiki wa Masomo Droz Bear']
        : ['Instant Spoken Phonics', 'Numbers 1–10 & Shapes', 'Droz Bear Star Counter'],
      previewCourses: [],
      onLaunch: () => onNavigate('early_learning'),
    },
    school: {
      label: isSw ? 'Msingi & Sekondari' : 'School (TIE / NECTA)',
      authority: 'TIE · NECTA Standard 1 – Form VI',
      headline: isSw
        ? 'Masomo Kamili ya Shule ya Msingi, O-Level na A-Level'
        : 'Structured Primary, O-Level & A-Level Digital Classrooms',
      summary: isSw
        ? 'Fungua madarasa ya kidijitali, pakua noti na muhtasari wa mitihani ya NECTA, na fanya majaribio ya muda halisi kwa kila mada.'
        : 'Enter topic-by-topic classrooms, read NECTA-aligned notes and exam summaries separated cleanly, and practice timed quizzes.',
      statLabel: isSw ? 'Kozi za Shule' : 'Active School Courses',
      statValue: `${schoolCourses.length || courses.length} ${isSw ? 'Kozi' : 'Courses'}`,
      actionLabel: isSw ? 'Chagua Kozi za Shule' : 'Browse School Catalogue',
      highlights: isSw
        ? ['Darasa la 1–7, Form I–IV & V–VI', 'Noti & Muhtasari Tofauti', 'Majaribio ya Kujipima']
        : ['Std 1–7, Form I–IV & V–VI', 'Full Notes & Quick Summaries', 'Interactive Topic Quizzes'],
      previewCourses: (schoolCourses.length > 0 ? schoolCourses : courses).slice(0, 2),
      onLaunch: () => {
        onSelectLevel('o-level');
        onNavigate('catalogue');
      },
    },
    diploma: {
      label: isSw ? 'Astashahada & Diploma' : 'NACTVET Diploma',
      authority: 'NACTVET · NTA Level 4–6',
      headline: isSw
        ? 'Kozi za Vyuo vya Kati ikiwemo Health Information Science'
        : 'College Programmes Organized by Academic Year & Semester',
      summary: isSw
        ? 'Kila kozi ya Diploma imepangwa kwa Muhula na Mwaka wa Masomo. Pata noti kamili bila kukatwa pamoja na muhtasari wa marudio kabla ya mitihani.'
        : 'Navigate NTA Level 4–6 courses including Health Information Science, complete with un-truncated lecture notes and separate exam revision summaries.',
      statLabel: isSw ? 'Programu za Diploma' : 'Diploma Programmes',
      statValue: `${diplomaProgrammes.length} ${isSw ? 'Programu' : 'Tracks'}`,
      actionLabel: isSw ? 'Fungua Kozi za Diploma' : 'Explore Diploma Courses',
      highlights: isSw
        ? ['Health Information Science', 'Mpangilio wa Semester I & II', 'Mwalimu wa AI wa Kutoka Noti']
        : ['Health Information Science Ready', 'Semester I & II Structure', 'Source-Cited Study Tutor'],
      previewCourses: (diplomaCourses.length > 0 ? diplomaCourses : courses).slice(0, 2),
      onLaunch: () => {
        onSelectLevel('diploma');
        onNavigate('catalogue');
      },
    },
    university: {
      label: isSw ? 'Chuo Kikuu & Uzamili' : 'University (TCU)',
      authority: 'TCU · Bachelor, Master & PhD',
      headline: isSw
        ? 'Shahada ya Kwanza, Uzamili na Rasilimali za Utafiti'
        : 'Undergraduate, Postgraduate & Seminar-Ready Lecture Rooms',
      summary: isSw
        ? 'Fikia nyenzo za mihadhara za vyuo vikuu, uliza maswali moja kwa moja kutoka kwenye nyaraka ulizopakia, na jadiliana na wanafunzi wenzako.'
        : 'Study university modules with full PDF/DOCX/PPTX notes, ask our server-side tutor questions grounded in uploaded materials, and track hours.',
      statLabel: isSw ? 'Noti Kamili Maktabani' : 'Library Notes & Summaries',
      statValue: `${notesCount} ${isSw ? 'Nyaraka' : 'Resources'}`,
      actionLabel: isSw ? 'Chunguza Vyuo Vikuu' : 'Browse University Tracks',
      highlights: isSw
        ? ['PDF, DOCX & PPTX Zisizokatwa', 'Maktaba ya Noti & Muhtasari', 'Kipima Muda cha Kusoma']
        : ['Intact Multi-Page PDFs', 'Dedicated Revision Summaries', 'Live Focus Study Timer'],
      previewCourses: (universityCourses.length > 0 ? universityCourses : courses).slice(0, 2),
      onLaunch: () => {
        onSelectLevel('university');
        onNavigate('catalogue');
      },
    },
    academy: {
      label: isSw ? 'Kompyuta & Ustawi' : 'Computer Academy',
      authority: 'Droz Computer Academy · CRDB Verified',
      headline: isSw
        ? 'Mafunzo ya Vitendo ya Kompyuta (Miezi 1, 3 & 6) + Afya ya Mwanafunzi'
        : 'Hands-On Computer Career Tracks (1, 3 & 6 Mo) & Student Wellness',
      summary: isSw
        ? 'Jifunze Word, Excel, Graphics, Database na Website kupitia madarasa ya moja kwa moja na kazi za vitendo, pamoja na zana za kupumzisha akili wakati wa masomo.'
        : 'Enroll via transparent CRDB Bank transfer (0152955268300), join Google Meet live training, submit real files, and stay sharp with Wellness Focus tools.',
      statLabel: isSw ? 'Vifurushi vya Mafunzo' : 'Configurable Packages',
      statValue: `${packages.length} ${isSw ? 'Vifurushi' : 'Packages'}`,
      actionLabel: isSw ? 'Fungua Computer Academy' : 'Open Computer Academy',
      highlights: isSw
        ? ['Ada Kuanzia TZS 40,000/mwezi', 'Uhakiki Halisi wa CRDB Bank', 'Mazoezi ya Akili & Umakini']
        : ['From TZS 40,000/month', 'Verified CRDB Bank Checkout', 'Student Wellness & Timer'],
      previewCourses: courses.filter((c) => c.thumbnailKey === 'computer').slice(0, 2),
      onLaunch: () => onNavigate('computer_training'),
    },
  };

  const activeCompass = compassTracks[compassTrack];

  const faqs = isSw
    ? [
        {
          q: 'Programu ya Health Information Science au Diploma inapangwaje?',
          a: 'Chagua Diploma (NACTVET), kisha chagua Health Information Science au kozi nyingine yoyote na ufungue mada ya mwaka na muhula wako ndani ya Darasa la Kidijitali.',
        },
        {
          q: 'Je, noti ndefu za PDF na DOCX zinahifadhiwa zikiwa kamili?',
          a: 'Ndiyo. Droz Learning huhifadhi kila PDF, DOCX, PPTX na maandishi yakiwa kamili bila kukatwa, na hutenganisha Noti Kamili dhidi ya Muhtasari wa Mitihani.',
        },
        {
          q: 'Malipo ya CRDB Bank hufunguaje mafunzo ya Kompyuta?',
          a: 'Baada ya kulipa kwenda Akaunti ya CRDB 0152955268300 (Ivan John Mwalongo) na kuwasilisha namba ya risiti, msimamizi hukagua malipo na kufungua darasa lako moja kwa moja.',
        },
        {
          q: 'Je, Msaidizi wa AI hutoa majibu kutoka kwenye noti zetu?',
          a: 'Ndiyo. Mwalimu wetu wa AI hutafuta vipande halisi ndani ya noti zilizopakiwa, hutaja chanzo cha noti husika, na kutenganisha maelezo ya ziada ya kitaaluma.',
        },
      ]
    : [
        {
          q: 'How does Health Information Science or Diploma programme organization work?',
          a: 'Select Certificate & Diploma Colleges, choose Health Information Science, Clinical Medicine, or IT, and open the exact module for your academic year and semester inside its Virtual Lecture Room.',
        },
        {
          q: 'Are large PDF and DOCX lecture notes kept complete without shortening?',
          a: 'Yes. Droz Learning preserves every uploaded PDF, DOCX, PPTX, and text document intact so learners can preview and download complete multi-page resources for offline study.',
        },
        {
          q: 'How does CRDB Bank payment verification unlock Computer Training?',
          a: 'After transferring to CRDB Account 0152955268300 (Ivan John Mwalongo) and submitting your slip reference, an administrator verifies the deposit against bank records before activating access.',
        },
        {
          q: 'Does the AI Learning Assistant cite my uploaded notes?',
          a: 'Yes. Our server-side assistant retrieves relevant chunks from full stored lecture notes, cites the matching sections, and clearly separates document-based answers from general academic explanations.',
        },
      ];

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchCourses(heroSearch);
    onNavigate('catalogue');
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950">
      {/* 1. HERO SECTION — Clean Blue-and-White Educational Campus with Warm Gold Accent */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A4A] via-[#113FA8] to-[#1D63ED] text-white droz-hero-mesh pb-14 sm:pb-20">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-16 lg:pb-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wider uppercase text-amber-300">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'SW'
                    ? 'Droz Learning · Tanzania-First Digital Campus'
                    : 'Droz Learning · Study Without Limits'}
                </span>
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-black leading-[1.06] tracking-tight text-balance">
                {language === 'SW'
                  ? 'Elimu Yako. Mustakabali Wako. Jukwaa Moja la Kujifunza.'
                  : 'Your Education. Your Future. One Learning Platform.'}
              </h1>

              <p className="text-base sm:text-lg text-sky-100/90 max-w-2xl leading-relaxed">
                {language === 'SW'
                  ? 'Gundua rasilimali bora za masomo, chunguza kozi, soma noti kamili, na jifunze kwa kasi yako — kuanzia chekechea hadi chuo kikuu.'
                  : 'Discover quality educational resources, explore courses, access lecture notes and learn at your own pace — from kindergarten to university.'}
              </p>

              {/* Search Courses Bar inside Hero */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl bg-white p-1.5 rounded-2xl shadow-xl ring-1 ring-white/25"
              >
                <div className="flex-1 flex items-center gap-2.5 px-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={
                      isSw
                        ? 'Tafuta kozi, Health Information Science, Hisabati Form 1...'
                        : 'Search courses, Health Information Science, Form 1 Math...'
                    }
                    aria-label="Search courses and lecture rooms"
                    className="w-full py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold whitespace-nowrap transition-colors"
                >
                  {isSw ? 'Tafuta' : 'Search'}
                </button>
              </form>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-sm font-extrabold shadow-lg shadow-amber-500/20 flex items-center gap-2 whitespace-nowrap transition-all hover:-translate-y-0.5"
                >
                  <span>{isSw ? 'Anza Kujifunza' : 'Start Learning'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('catalogue')}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-bold whitespace-nowrap transition-colors backdrop-blur-sm"
                >
                  {isSw ? 'Chunguza Kozi' : 'Explore Courses'}
                </button>

                {courses[0] && (
                  <button
                    type="button"
                    onClick={() => onEnterLectureRoom(courses[0].id)}
                    className="px-5 py-3 rounded-xl bg-blue-900/50 hover:bg-blue-900/70 border border-sky-300/20 text-white text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <PlayCircle className="w-4 h-4 text-amber-300" />
                    <span>{isSw ? 'Ingia Darasani' : 'Enter Lecture Room'}</span>
                  </button>
                )}
              </div>

              {/* Crisp 4-Column Academic Highlights Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/15">
                {[
                  {
                    icon: GraduationCap,
                    title: isSw ? 'Ngazi 10' : '10 Levels',
                    sub: isSw ? 'Chekechea hadi PhD' : 'Baby Class to PhD',
                  },
                  {
                    icon: FileText,
                    title: isSw ? 'Noti & Muhtasari' : 'Notes & Summaries',
                    sub: isSw ? 'Zimetenganishwa wazi' : 'Separated clearly',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'CRDB Academy',
                    sub: isSw ? 'Miezi 1, 3 & 6' : '1, 3 & 6-Mo Tracks',
                  },
                  {
                    icon: Sparkles,
                    title: isSw ? 'Mwalimu wa AI' : 'AI Study Tutor',
                    sub: isSw ? 'Kwa vyanzo vya noti' : 'Cited from notes',
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <item.icon className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-extrabold text-white leading-tight">{item.title}</p>
                      <p className="text-[11px] text-sky-200/85 leading-tight mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column Editorial Student Visual */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md animate-droz-float">
                <div className="relative rounded-3xl overflow-hidden bg-white/10 p-2.5 border border-white/25 ring-1 ring-amber-300/35 shadow-2xl backdrop-blur-sm">
                  <div className="overflow-hidden rounded-2xl">
                    <img
                      src={heroStudentImg}
                      alt="East African university student holding study notes and tablet"
                      referrerPolicy="no-referrer"
                      className="w-full h-80 sm:h-96 object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-2.5 px-4 py-3 rounded-2xl bg-white text-slate-900 flex items-center justify-between gap-4 shadow-sm">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D63ED]">
                        NECTA · NACTVET · TCU Ready
                      </p>
                      <p className="text-sm font-extrabold text-[#0B1E47]">
                        {isSw ? 'Chekechea hadi Chuo Kikuu' : 'Kindergarten to Postgraduate'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('notes')}
                      className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-xs font-extrabold whitespace-nowrap transition-colors"
                    >
                      {isSw ? 'Soma Noti' : 'Browse Notes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smooth Curved Architectural Wave Transition */}
        <div className="absolute bottom-0 inset-x-0 pointer-events-none leading-none z-10">
          <svg
            viewBox="0 0 1440 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-10 sm:h-14 text-slate-50 dark:text-slate-950"
            preserveAspectRatio="none"
          >
            <path
              d="M0 32C240 68 480 72 720 44C960 16 1200 10 1440 38V72H0V32Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </section>

      {/* 2. BROWSE BY EDUCATION LEVEL */}
      <section className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isSw ? 'Chagua Ngazi ya Elimu' : 'Browse by Education Level'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isSw
                ? 'Imeundwa kufuata mitaala ya TIE, NECTA, NACTVET na TCU pamoja na mitaala ya kimataifa.'
                : 'Structured around Tanzanian TIE, NECTA, NACTVET, and TCU pathways plus configurable international tracks.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('levels')}
            className="text-sm font-bold text-[#1D63ED] dark:text-sky-400 hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            {isSw ? 'Tazama Ngazi Zote →' : 'View All Levels →'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {levels.map((lvl, idx) => {
            const slug = lvl.slug.toLowerCase();
            const isEarly =
              slug.includes('baby') ||
              slug.includes('middle') ||
              slug.includes('nursery') ||
              slug.includes('junior') ||
              slug.includes('pre-primary');
            const isSchool = slug.includes('primary') || slug.includes('o-level') || slug.includes('a-level');
            const isComputer = slug.includes('computer') || slug.includes('veta');
            const isIntl = slug.includes('international');

            const LevelIcon = isEarly
              ? Smile
              : isComputer
              ? Laptop
              : isIntl
              ? Globe
              : isSchool
              ? BookOpen
              : slug.includes('diploma')
              ? Microscope
              : GraduationCap;

            const accentPalette = [
              { bar: 'from-amber-400 to-orange-400', box: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300' },
              { bar: 'from-[#1D63ED] to-sky-400', box: 'bg-blue-50 dark:bg-blue-950/60 text-[#1D63ED] dark:text-sky-300' },
              { bar: 'from-teal-500 to-emerald-400', box: 'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-300' },
              { bar: 'from-indigo-500 to-blue-500', box: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300' },
            ][idx % 4];

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  if (isEarly) {
                    onNavigate('early_learning');
                  } else if (isComputer) {
                    onNavigate('computer_training');
                  } else {
                    onSelectLevel(lvl.slug);
                    onNavigate('catalogue');
                  }
                }}
                className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#1D63ED] dark:hover:border-sky-400 overflow-hidden droz-card-lift flex flex-col justify-between group"
              >
                <div className={`h-1 w-full bg-gradient-to-r ${accentPalette.bar}`} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-3 w-full">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${accentPalette.box}`}>
                        <LevelIcon className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 text-right">
                        {lvl.curriculumAuthority}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                      {lvl.agesOrForms}
                    </p>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5 group-hover:text-[#1D63ED] dark:group-hover:text-sky-400 transition-colors">
                      {isSw ? lvl.nameSw : lvl.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {lvl.description}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#1D63ED] dark:text-sky-400 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>{isEarly ? (isSw ? 'Fungua Studio ya Chekechea' : 'Open Chekechea Studio') : lvl.tagline}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* SIGNATURE FEATURE: DROZ ACADEMIC COMPASS — Interactive 5-Pathway Campus Switcher */}
        <div className="mt-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#09215D] via-[#1D63ED] to-amber-400" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D63ED] dark:text-sky-400 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>{isSw ? 'Dira ya Masomo · Safari Yako ya Elimu' : 'Droz Academic Compass · Choose Your Track'}</span>
                </p>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {isSw
                    ? 'Pitia Kila Ngazi Moja kwa Moja Kabla ya Kuanza'
                    : 'Preview Every Campus Pathway with Live Database Resources'}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <span className="font-bold text-slate-900 dark:text-white">{levels.length}</span>
                <span>{isSw ? 'Ngazi' : 'Levels'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-slate-900 dark:text-white">{courses.length}</span>
                <span>{isSw ? 'Kozi' : 'Courses'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-slate-900 dark:text-white">{notesCount}</span>
                <span>{isSw ? 'Noti & Muhtasari' : 'Notes & Summaries'}</span>
              </div>
            </div>

            {/* Interactive Segmented Track Selector */}
            <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/90">
              {(Object.keys(compassTracks) as CompassTrackKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCompassTrack(key)}
                  className={`flex-1 min-w-[140px] px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap ${
                    compassTrack === key
                      ? 'bg-[#09215D] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {compassTracks[key].label}
                </button>
              ))}
            </div>

            {/* Active Track Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                  <span>{activeCompass.authority}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeCompass.statValue}</span>
                </div>
                <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {activeCompass.headline}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeCompass.summary}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {activeCompass.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D63ED] dark:text-amber-300 shrink-0" />
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={activeCompass.onLaunch}
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-xs font-extrabold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
                  >
                    <span>{activeCompass.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('wellness')}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                    <span>{isSw ? 'Ustawi & Kipima Muda' : 'Student Wellness & Timer'}</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#09215D] text-white p-5 droz-hero-mesh overflow-hidden shadow-lg">
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        {activeCompass.statLabel}
                      </p>
                      <p className="text-lg font-black tabular-nums">{activeCompass.statValue}</p>
                    </div>
                    <DrozBear size={54} withShirt withGradCap />
                  </div>

                  {activeCompass.previewCourses.length > 0 ? (
                    <div className="space-y-2.5">
                      {activeCompass.previewCourses.map((course) => (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => onEnterLectureRoom(course.id)}
                          className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-amber-300 truncate">
                              {course.code} · {course.semester}
                            </p>
                            <p className="text-xs font-extrabold text-white truncate mt-0.5">
                              {isSw ? course.titleSw : course.title}
                            </p>
                          </div>
                          <PlayCircle className="w-4 h-4 text-sky-200 shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2">
                      <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <Music className="w-3.5 h-3.5" />
                        <span>{isSw ? 'Sauti ya Kujifunza A–Z & 1–10' : 'Spoken A–Z & 1–10 Studio'}</span>
                      </p>
                      <p className="text-xs text-sky-100/90 leading-relaxed">
                        {isSw
                          ? 'Gusa herufi, nambari, na rangi katika studio maalum ya watoto na kukusanya nyota na Droz Bear.'
                          : 'Tap letters, numbers, and colors inside the Early Childhood Studio to hear pronunciation and collect stars with Droz Bear.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR & FEATURED COURSES / LECTURE ROOMS */}
      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80 py-14">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isSw ? 'Kozi Maarufu & Madarasa ya Kidijitali' : 'Featured Courses & Virtual Lecture Rooms'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {isSw
                  ? 'Ingia katika darasa lolote kusoma mada kwa mpangilio, kutazama video, na kufanya majaribio.'
                  : 'Enter any digital classroom to study topics, watch lectures, attempt quizzes, and discuss with peers.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalogue')}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-auto"
            >
              {isSw ? 'Chunguza Orodha Yote' : 'Explore Full Catalogue'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.slice(0, 4).map((course) => (
              <div
                key={course.id}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden droz-card-lift flex flex-col justify-between"
              >
                <div>
                  <div className="h-1 w-full bg-gradient-to-r from-[#1D63ED] via-sky-400 to-amber-400" />
                  <div className="overflow-hidden">
                    <img
                      src={getCourseThumbUrl(course.thumbnailKey)}
                      alt={course.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-40 object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-[#1D63ED] dark:text-sky-400 font-bold">
                      {course.code} · {course.curriculumAuthority} · {course.semester}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-[#1D63ED] dark:group-hover:text-sky-300 transition-colors">
                      {isSw ? course.titleSw : course.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {course.description}
                    </p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 pt-1">
                      {isSw ? 'Mkufunzi:' : 'Lecturer:'} {course.instructorName}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEnterLectureRoom(course.id)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-xs font-bold whitespace-nowrap transition-colors"
                  >
                    {isSw ? 'Ingia Darasani' : 'Enter Lecture Room'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCourseDetails(course.id)}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap transition-colors"
                  >
                    {isSw ? 'Maelezo' : 'Details'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. EXPLORE DIPLOMA & UNIVERSITY PROGRAMMES */}
      <section className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isSw ? 'Programu za Diploma & Chuo Kikuu' : 'Diploma & University Programmes'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isSw
                ? 'Chagua chuo au shahada yako ili kufungua kozi na noti zilizopangwa kwa muhula.'
                : 'Select your exact college or degree track to open semester-organized courses and notes.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setProgTab('diploma')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                progTab === 'diploma'
                  ? 'bg-white dark:bg-slate-900 text-[#1D63ED] dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isSw ? 'Astashahada & Diploma (NACTVET)' : 'Certificate & Diploma (NACTVET)'}
            </button>
            <button
              type="button"
              onClick={() => setProgTab('university')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                progTab === 'university'
                  ? 'bg-white dark:bg-slate-900 text-[#1D63ED] dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isSw ? 'Chuo Kikuu & Uzamili (TCU)' : 'University & Postgraduate (TCU)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleProgrammes.map((prog) => (
            <div
              key={prog.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden droz-card-lift flex flex-col justify-between hover:border-[#1D63ED]"
            >
              <div className="h-1 w-full bg-gradient-to-r from-[#0C2563] via-[#1D63ED] to-sky-400" />
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                    {prog.code} · {prog.levelType} · {prog.curriculumAuthority}
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {prog.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {prog.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium tabular-nums">
                    {prog.academicYearsCount} {isSw ? 'Miaka' : 'Years'} · {prog.semestersPerYear} {isSw ? 'Mihula/Mwaka' : 'Semesters/Yr'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProgramme(prog);
                      onNavigate('catalogue');
                    }}
                    className="font-bold text-[#1D63ED] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>{isSw ? 'Fungua Kozi' : 'Open Courses'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. COMPUTER TRAINING PACKAGES */}
      <section className="bg-gradient-to-b from-blue-50/70 to-white dark:from-slate-900 dark:to-slate-950 border-y border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D63ED] dark:text-sky-400">
              <Laptop className="w-4 h-4" />
              <span>Droz Computer Academy</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isSw
                ? 'Mafunzo ya Vitendo ya Kompyuta & Teknolojia'
                : 'Practical Computer & Digital Career Programmes'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {isSw
                ? 'Jifunze MS Office, Graphic Design, Web Development, Databases na Computer Maintenance kwa vifurushi vya mwezi 1, miezi 3, na miezi 6.'
                : 'Master MS Office, Graphic Design, Web Development, Databases, and Computer Maintenance with configurable 1, 3, and 6-month tracks.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((pkg) => {
              const total = pkg.durationMonths * pkg.monthlyFee;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-3xl p-7 flex flex-col justify-between droz-card-lift ${
                    pkg.popular
                      ? 'bg-[#0C2563] text-white shadow-2xl ring-2 ring-amber-400/80 droz-hero-mesh'
                      : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-lg font-extrabold">{pkg.name}</h3>
                      {pkg.popular && (
                        <span className="text-[11px] font-extrabold text-amber-300">
                          {isSw ? 'Pendekezwa · Uhakika wa Miezi 3' : 'Recommended · 3-Month Guarantee'}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-xs mb-4 ${
                        pkg.popular ? 'text-sky-100/85' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {pkg.description}
                    </p>
                    <div className="mb-5">
                      <span className="text-3xl font-black tabular-nums">
                        {formatTZS(total)}
                      </span>
                      <span
                        className={`block text-xs mt-1 tabular-nums ${
                          pkg.popular ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatTZS(pkg.monthlyFee)}/{isSw ? 'mwezi' : 'month rate'} · {pkg.learningMode}
                      </span>
                    </div>
                    <ul className="space-y-2.5 text-xs mb-6">
                      {pkg.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              pkg.popular ? 'text-amber-300' : 'text-[#1D63ED]'
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 relative z-10">
                    <button
                      type="button"
                      onClick={() => onOpenCheckout(pkg.code)}
                      className={`w-full py-3 rounded-xl font-extrabold text-sm transition-colors ${
                        pkg.popular
                          ? 'bg-amber-400 hover:bg-amber-300 text-[#091838] shadow-md'
                          : 'bg-[#1D63ED] text-white hover:bg-[#1550C7]'
                      }`}
                    >
                      {isSw ? 'Jiunge kupitia CRDB Bank' : 'Enroll via CRDB Transfer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('computer_training')}
                      className={`w-full py-2 text-xs font-semibold ${
                        pkg.popular
                          ? 'text-sky-200 hover:text-white'
                          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {isSw ? 'Tazama Mtaala & Sera ya Marejesho' : 'View Curriculum & Refund Policy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS + WHY DROZ LEARNING */}
      <section className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isSw ? 'Jinsi Droz Learning Inavyofanya Kazi' : 'How Droz Learning Works'}
            </h2>
            <div className="space-y-4">
              {(isSw
                ? [
                    {
                      step: '01',
                      title: 'Chagua Ngazi & Programu Yako',
                      desc: 'Chagua Chekechea, Msingi, O-Level, A-Level, Diploma (kama Health Information Science), Chuo Kikuu, au Computer Academy.',
                    },
                    {
                      step: '02',
                      title: 'Ingia Darasa la Kidijitali',
                      desc: 'Soma mada hatua kwa hatua kwa video, sauti, PDF/DOCX/PPTX zisizokatwa, na majadiliano darasani.',
                    },
                    {
                      step: '03',
                      title: 'Uliza Mwalimu wa AI & Fanya Mitihani',
                      desc: 'Fanya mazoezi ya maswali, mitihani ya muda maalumu, wasilisha kazi, na uhakiki maelezo kutoka kwenye noti.',
                    },
                    {
                      step: '04',
                      title: 'Fuatilia Saa za Masomo & Ustawi',
                      desc: 'Endelea pale ulipoishia, tumia Kipima Muda cha Kusoma, na angalia vyeti vyako vya kozi.',
                    },
                  ]
                : [
                    {
                      step: '01',
                      title: 'Choose Your Level & Programme',
                      desc: 'Select Early Childhood, Primary, O-Level, A-Level, Diploma (like Health Information Science), University, or Computer Training.',
                    },
                    {
                      step: '02',
                      title: 'Enter the Virtual Lecture Room',
                      desc: 'Study topics step by step with video lessons, audio recaps, un-truncated PDFs/DOCX/PPTX, and peer discussion.',
                    },
                    {
                      step: '03',
                      title: 'Ask the AI Tutor & Complete Assessments',
                      desc: 'Practice with quizzes, attempt timed examinations, submit assignments, and check source-cited explanations.',
                    },
                    {
                      step: '04',
                      title: 'Track Study Hours & Progress',
                      desc: 'Resume exactly where you paused, monitor course completion, and access earned internal certificates.',
                    },
                  ]
              ).map((item) => (
                <div
                  key={item.step}
                  className="flex gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 droz-card-lift"
                >
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D63ED] to-[#0E3EB0] text-white font-black text-sm flex items-center justify-center shrink-0 tabular-nums shadow-sm">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Structured Notes, Summaries & Why Choose Droz */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {isSw ? 'Kwa Nini Wanafunzi Huchagua Droz' : 'Why Learners Choose Droz'}
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D63ED] dark:text-sky-400">
                <Compass className="w-3.5 h-3.5" />
                <span>{isSw ? 'Imeundwa kwa Masomo Halisi' : 'Built for Real Study'}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  icon: FileText,
                  label: isSw ? 'Bila Kukatwa' : 'Zero Truncation',
                  detail: isSw ? 'PDF, DOCX & PPTX kamili' : 'Full PDFs, DOCX & PPTX intact',
                  color: 'text-[#1D63ED] bg-blue-50 dark:bg-blue-950/50',
                },
                {
                  icon: Sparkles,
                  label: isSw ? 'AI Yenye Vyanzo' : 'Source-Cited AI',
                  detail: isSw ? 'Mwalimu wa kutegemea noti' : 'Server-side academic tutor',
                  color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50',
                },
                {
                  icon: GraduationCap,
                  label: isSw ? 'Noti & Muhtasari' : 'Notes & Summaries',
                  detail: isSw ? 'Vimetenganishwa kwa uwazi' : 'Separated clearly per course',
                  color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50',
                },
              ].map((pillar, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 droz-card-lift"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${pillar.color}`}>
                    <pillar.icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {pillar.label}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {[
                {
                  title: isSw
                    ? 'Noti Kamili dhidi ya Muhtasari wa Marudio'
                    : 'Full Lecture Notes vs. Revision Summaries',
                  badge: isSw ? 'Kozi za Diploma & Chuo Kikuu' : 'Diploma & University Courses',
                  bar: 'from-[#1D63ED] to-sky-400',
                  body: isSw
                    ? 'Kila kozi hutenganisha noti kamili za mihadhara na muhtasari mfupi wa marudio ya mitihani ili watafutaji wazipate mara moja.'
                    : 'Every course separates complete multi-page lecture notes from concise exam revision summaries so learners find the exact material they need immediately.',
                },
                {
                  title: isSw
                    ? 'Droz Computer Academy Iliyothibitishwa na CRDB'
                    : 'CRDB Bank Verified Computer Academy',
                  badge: isSw ? 'Mafunzo ya Miezi 1 · 3 · 6' : '1 · 3 · 6-Month Practical Tracks',
                  bar: 'from-amber-400 to-orange-400',
                  body: isSw
                    ? 'Madarasa ya Google Meet moja kwa moja, kazi za Word/Excel/Database, na uhakiki halisi wa risiti za CRDB Akaunti 0152955268300.'
                    : 'Live Google Meet training, graded Word/Excel/Database assignments, and transparent administrator slip verification via CRDB Account 0152955268300.',
                },
              ].map((card, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden droz-card-lift"
                >
                  <div className={`h-1 w-full bg-gradient-to-r ${card.bar}`} />
                  <div className="p-5 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D63ED] dark:text-sky-400">
                      {card.badge}
                    </p>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {card.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ & CONTACT */}
      <section className="bg-white dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isSw ? 'Maswali Yanayoulizwa Mara kwa Mara' : 'Frequently Asked Questions'}
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      openFaqIdx === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaqIdx === idx && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-[#081A4B] via-[#0E296B] to-[#1342A8] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 droz-hero-mesh shadow-xl">
            <div className="relative z-10">
              <h3 className="text-lg font-extrabold">
                {isSw ? 'Unahitaji Mwongozo wa Kuchagua Programu?' : 'Need Guidance Choosing a Programme?'}
              </h3>
              <p className="text-xs sm:text-sm text-sky-200 mt-1">
                {isSw
                  ? 'Wasiliana na timu ya Droz Learning kupitia drozenplatin@gmail.com au fungua ukurasa wa Mawasiliano.'
                  : 'Reach Droz Learning Support directly via drozenplatin@gmail.com or open our Contact page.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="relative z-10 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#091838] text-xs font-extrabold whitespace-nowrap flex items-center gap-2 transition-colors shadow-md"
            >
              <Mail className="w-4 h-4" />
              <span>{isSw ? 'Wasiliana Nasi' : 'Contact Support'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
