import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lock,
  Mail,
  PlayCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type {
  DbCourse,
  DbEducationLevel,
  DbNoteResource,
  DbProgramme,
  DbTopic,
} from '../../types/platform.ts';
import type { AppPage } from '../layout/Navbar.tsx';
import { getCourseThumbUrl } from './PublicHomeView.tsx';

interface DiscoveryPagesProps {
  page:
    | 'levels'
    | 'catalogue'
    | 'course_details'
    | 'about'
    | 'contact'
    | 'privacy'
    | 'terms';
  levels: DbEducationLevel[];
  programmes: DbProgramme[];
  courses: DbCourse[];
  topics: DbTopic[];
  notes: DbNoteResource[];
  selectedCourseId: number | null;
  initialSearch: string;
  initialLevelFilter: string;
  initialProgrammeFilter: string;
  enrolledCourseIds: number[];
  hasAcademyEntitlement: boolean;
  onSelectCourseDetails: (courseId: number) => void;
  onEnterLectureRoom: (courseId: number) => void;
  onEnrollCourse: (courseId: number) => void;
  onOpenCheckout: (pkgCode: string) => void;
  onNavigate: (page: AppPage) => void;
}

export const DiscoveryAndInfoPages: React.FC<DiscoveryPagesProps> = ({
  page,
  levels,
  programmes,
  courses,
  topics,
  notes,
  selectedCourseId,
  initialSearch,
  initialLevelFilter,
  initialProgrammeFilter,
  enrolledCourseIds,
  hasAcademyEntitlement,
  onSelectCourseDetails,
  onEnterLectureRoom,
  onEnrollCourse,
  onOpenCheckout,
  onNavigate,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [levelFilter, setLevelFilter] = useState(initialLevelFilter || 'all');
  const [progFilter, setProgFilter] = useState(initialProgrammeFilter || 'all');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSentMsg, setContactSentMsg] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setLevelFilter(initialLevelFilter || 'all');
  }, [initialLevelFilter]);

  useEffect(() => {
    setProgFilter(initialProgrammeFilter || 'all');
  }, [initialProgrammeFilter]);

  if (page === 'levels') {
    return (
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#1D63ED] uppercase tracking-wider">
              Tanzania-First & International Architecture
            </p>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              Education Levels & Curricula
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              From Baby Class and Standard 1–7 to NECTA O-Level/A-Level, NACTVET Certificate & Diploma colleges, TCU University degrees, and configurable International tracks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalogue')}
            className="px-4 py-2.5 rounded-xl bg-[#1D63ED] text-white text-xs font-bold whitespace-nowrap self-start"
          >
            Browse All Courses
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {levels.map((lvl) => {
            const matchingProgs = programmes.filter(
              (p) => p.educationLevelSlug === lvl.slug,
            );
            return (
              <div
                key={lvl.id}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4 droz-card-lift"
              >
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    {lvl.curriculumAuthority} · {lvl.agesOrForms}
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {lvl.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lvl.description}
                  </p>
                  {matchingProgs.length > 0 && (
                    <div className="pt-2 space-y-1">
                      <p className="text-[11px] font-bold text-slate-500 uppercase">
                        Programmes Included
                      </p>
                      <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
                        {matchingProgs.slice(0, 4).map((p) => (
                          <li key={p.id}>· {p.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLevelFilter(lvl.slug);
                    onNavigate('catalogue');
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-[#1D63ED] dark:text-sky-400 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <span>Explore {lvl.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (page === 'catalogue') {
    const filtered = courses.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.programmeName.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q);
      const matchesProg =
        progFilter === 'all' ||
        c.programmeName.toLowerCase() === progFilter.toLowerCase();
      const matchedLevelObj = levels.find((l) => l.slug === levelFilter);
      const matchesLevel =
        levelFilter === 'all' ||
        c.educationLevel
          .toLowerCase()
          .includes((matchedLevelObj?.name || levelFilter).slice(0, 6).toLowerCase()) ||
        (levelFilter === 'certificate-diploma' &&
          c.educationLevel.toLowerCase().includes('diploma')) ||
        (levelFilter === 'computer-training' && c.isPremium);
      return matchesQ && matchesProg && matchesLevel;
    });

    return (
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Course & Programme Catalogue
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Dynamically loaded from PostgreSQL across Tanzania & international curricula.
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-500 tabular-nums">
            Showing {filtered.length} of {courses.length} active modules
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course code, title, HIS 201, Algebra..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="all">All Education Levels</option>
              {levels.map((l) => (
                <option key={l.id} value={l.slug}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={progFilter}
              onChange={(e) => setProgFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="all">All Programmes</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLevelFilter('all');
              setProgFilter('all');
            }}
            className="md:col-span-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Reset
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white">
              No matching courses found
            </h3>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setLevelFilter('all');
                setProgFilter('all');
              }}
              className="px-4 py-2 rounded-xl bg-[#1D63ED] text-white text-xs font-bold"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => {
              const topicCount = topics.filter((t) => t.courseId === course.id).length;
              const enrolled = enrolledCourseIds.includes(course.id);
              return (
                <div
                  key={course.id}
                  className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between droz-card-lift"
                >
                  <div>
                    <div className="h-1 w-full bg-gradient-to-r from-[#1D63ED] via-sky-400 to-amber-400" />
                    <div className="overflow-hidden">
                      <img
                        src={getCourseThumbUrl(course.thumbnailKey)}
                        alt={course.title}
                        className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="text-xs text-slate-500 font-medium">
                        {course.code} · {course.programmeName} · {course.semester}
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {course.description}
                      </p>
                      <div className="text-xs text-slate-500 pt-1 tabular-nums">
                        {topicCount} Topics · {course.instructorName}
                        {course.isPremium ? ' · Computer Training' : ' · Free Access'}
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEnterLectureRoom(course.id)}
                      className="flex-1 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>{enrolled ? 'Resume Room' : 'Enter Lecture Room'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCourseDetails(course.id)}
                      className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    >
                      Syllabus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (page === 'course_details') {
    const course = courses.find((c) => c.id === selectedCourseId) || courses[0];
    if (!course) return null;
    const courseTopics = topics.filter((t) => t.courseId === course.id);
    const courseNotes = notes.filter((n) => n.courseId === course.id);
    const isEnrolled = enrolledCourseIds.includes(course.id);
    const lockedPremium = course.isPremium && !hasAcademyEntitlement;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('catalogue')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#1D63ED] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Course Catalogue</span>
        </button>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <img
            src={getCourseThumbUrl(course.thumbnailKey)}
            alt={course.title}
            className="w-full h-56 sm:h-72 object-cover"
          />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                {course.code} · {course.programmeName} · {course.academicYear} · {course.semester} · {course.curriculumAuthority}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {course.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {course.description}
              </p>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Instructor / Author: {course.instructorName}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {lockedPremium ? (
                <button
                  type="button"
                  onClick={() => onOpenCheckout(course.packageId || 'pkg-3-month')}
                  className="px-6 py-3 rounded-xl bg-[#1D63ED] text-white text-sm font-bold flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>Enroll via CRDB Verification</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onEnterLectureRoom(course.id)}
                    className="px-6 py-3 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold flex items-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Enter Virtual Lecture Room</span>
                  </button>
                  {!isEnrolled && (
                    <button
                      type="button"
                      onClick={() => onEnrollCourse(course.id)}
                      className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold"
                    >
                      Add to My Courses
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="space-y-3">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#1D63ED]" />
                  <span>Learning Outcomes</span>
                </h2>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {course.learningOutcomes.map((o, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#1D63ED]" />
                  <span>Topics & Chapters ({courseTopics.length})</span>
                </h2>
                <div className="space-y-2">
                  {courseTopics.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-xs"
                    >
                      <span className="font-bold text-[#1D63ED]">
                        {t.chapterLabel}:
                      </span>{' '}
                      <span className="font-bold text-slate-900 dark:text-white">
                        {t.title}
                      </span>
                    </div>
                  ))}
                </div>
                {courseNotes.length > 0 && (
                  <p className="text-xs text-slate-500">
                    Includes {courseNotes.length} full downloadable notes document(s).
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Static / Governance Pages: About, Contact, Privacy, Terms
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-5">
        {page === 'about' && (
          <>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              About Droz Learning
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Droz Learning — Study Without Limits, built by <strong>Droz_Developer</strong>, is a Tanzania-first and internationally expandable digital school platform designed to give learners structured classrooms, complete un-truncated notes, practical computer skills, and AI-guided revision in one unified workspace.
            </p>
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-xs text-slate-700 dark:text-slate-200 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1D63ED]" />
                <span>Transparency & Academic Honesty</span>
              </p>
              <p>
                Every published syllabus, lecture note, and revision summary is uploaded directly by authorized Droz Learning educators and separated cleanly by education level, programme, course code, and semester.
              </p>
            </div>
          </>
        )}

        {page === 'contact' && (
          <>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Contact Droz Learning
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Email us anytime at{' '}
              <a
                href="mailto:drozenplatin@gmail.com"
                className="font-bold text-[#1D63ED] underline"
              >
                drozenplatin@gmail.com
              </a>{' '}
              for institutional partnerships, Computer Academy admissions, or technical support.
            </p>
            {contactSentMsg ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-200 space-y-2">
                <p className="font-bold">{contactSentMsg}</p>
                <button
                  type="button"
                  onClick={() => setContactSentMsg(null)}
                  className="text-xs font-extrabold underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setContactSending(true);
                  setContactError(null);
                  try {
                    const res = await fetch('/api/contact', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        name: contactName,
                        email: contactEmail,
                        message: contactMessage,
                      }),
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to send inquiry.');
                    setContactSentMsg(data.message);
                    setContactName('');
                    setContactEmail('');
                    setContactMessage('');
                  } catch (err: unknown) {
                    setContactError(
                      err instanceof Error ? err.message : 'Unable to submit message.',
                    );
                  } finally {
                    setContactSending(false);
                  }
                }}
                className="space-y-4 pt-2"
              >
                {contactError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                    {contactError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your Full Name"
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                  <input
                    required
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Your Email"
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="How can Droz Learning support your studies or institution?"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <button
                  type="submit"
                  disabled={contactSending}
                  className="px-6 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1550C7] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>{contactSending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </>
        )}

        {page === 'privacy' && (
          <>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Privacy Policy
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Droz Learning stores student profile data, course enrolments, quiz attempts, and payment verification references securely in PostgreSQL solely to deliver educational functionality. We never store raw payment card numbers, never sell student data, and enforce role-based access verification on server routes.
            </p>
          </>
        )}

        {page === 'terms' && (
          <>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              Terms, Verification & Learning Guarantee Policy
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Computer Training enrolments require verified settlement into official CRDB Bank Account 0152955268300 (Ivan John Mwalongo) before premium entitlements unlock. Internal Droz Completion Certificates confirm mastery inside Droz practical courses and do not claim external national state accreditation without explicit authorization. Learners enrolled in the 3-Month package may submit a structured Guarantee Review request if stated practical outcomes are not achieved after completing assigned exercises.
            </p>
          </>
        )}
      </div>
    </div>
  );
};
