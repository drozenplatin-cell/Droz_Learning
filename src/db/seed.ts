import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  academyPackages,
  courseAnnouncements,
  courses,
  educationLevels,
  institutions,
  liveClasses,
  notifications,
  platformSettings,
  programmes,
  topics,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedIfEmpty().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const existing = await db.select({ value: count() }).from(educationLevels);
  if ((existing[0]?.value ?? 0) > 0) return;

  await db.insert(educationLevels).values([
    {
      slug: 'baby-class',
      name: 'Baby Class',
      nameSw: 'Darasa la Awali (Baby Class)',
      category: 'early_childhood',
      curriculumAuthority: 'TIE / Early Years',
      agesOrForms: 'Ages 2–3',
      tagline: 'Play, Phonics & Colours',
      description:
        'Sensory discovery, singing, colour recognition, and foundational pre-reading habits for young learners.',
      sortOrder: 1,
    },
    {
      slug: 'middle-class',
      name: 'Middle Class',
      nameSw: 'Chekechea ya Kati',
      category: 'early_childhood',
      curriculumAuthority: 'TIE / Early Years',
      agesOrForms: 'Ages 4–5',
      tagline: 'Numbers, Letters & Stories',
      description:
        'Interactive counting, Kiswahili and English phonics, drawing, and storytelling.',
      sortOrder: 2,
    },
    {
      slug: 'pre-unit',
      name: 'Pre-Unit / Kindergarten',
      nameSw: 'Darasa la Maandalizi',
      category: 'early_childhood',
      curriculumAuthority: 'TIE / Pre-Primary',
      agesOrForms: 'Ages 5–6',
      tagline: 'School Readiness',
      description:
        'Reading readiness, handwriting strokes, basic arithmetic, and joyful classroom habits.',
      sortOrder: 3,
    },
    {
      slug: 'primary-std',
      name: 'Primary School (Std 1–7)',
      nameSw: 'Elimu ya Msingi (Darasa 1–7)',
      category: 'primary',
      curriculumAuthority: 'NECTA / TIE',
      agesOrForms: 'Standard I–VII',
      tagline: 'Core Literacy & Numeracy',
      description:
        'Standard 1 through Standard 7 subjects: Mathematics, English, Kiswahili, Science, Civic & Moral Education, and Social Studies.',
      sortOrder: 4,
    },
    {
      slug: 'o-level',
      name: 'O-Level Secondary (Form 1–4)',
      nameSw: 'Sekondari O-Level (Kidato 1–4)',
      category: 'secondary',
      curriculumAuthority: 'NECTA (CSEE)',
      agesOrForms: 'Form I–IV',
      tagline: 'Complete Syllabi & Past Papers',
      description:
        'Mathematics, Physics, Chemistry, Biology, Geography, History, English, Kiswahili, Book-Keeping, and ICS.',
      sortOrder: 5,
    },
    {
      slug: 'a-level',
      name: 'A-Level Secondary (Form 5–6)',
      nameSw: 'Sekondari A-Level (Kidato 5–6)',
      category: 'secondary',
      curriculumAuthority: 'NECTA (ACSEE)',
      agesOrForms: 'Form V–VI',
      tagline: 'Combinations & Exam Prep',
      description:
        'Deep subject notes and worked past papers for PCM, PCB, EGM, HGL, and ECA combinations.',
      sortOrder: 6,
    },
    {
      slug: 'certificate-diploma',
      name: 'Certificate & Diploma Colleges',
      nameSw: 'Astashahada na Stashahada',
      category: 'certificate_diploma',
      curriculumAuthority: 'NACTVET (NTA 4–6)',
      agesOrForms: 'NTA Levels 4–6',
      tagline: 'Health, Computing & Business',
      description:
        'Structured NTA Level 4–6 modules in Health Information Science, Clinical Medicine, Nursing, Pharmacy, Lab Sciences, IT, and Accounting.',
      sortOrder: 7,
    },
    {
      slug: 'university-postgrad',
      name: 'University & Postgraduate',
      nameSw: 'Vyuo Vikuu na Uzamili',
      category: 'university_postgrad',
      curriculumAuthority: 'TCU',
      agesOrForms: 'Bachelor, Master & PhD',
      tagline: 'Higher Education & Research',
      description:
        'Semester-organized lecture notes, practical guides, thesis toolkits, and seminar modules across degree and postgraduate levels.',
      sortOrder: 8,
    },
    {
      slug: 'computer-training',
      name: 'Droz Computer Academy',
      nameSw: 'Chuo cha Kompyuta Droz',
      category: 'computer_training',
      curriculumAuthority: 'Droz Practical Curriculum',
      agesOrForms: '1, 3 & 6 Months',
      tagline: 'Hands-On Digital Mastery',
      description:
        'Practical computer literacy, MS Word, Excel, PowerPoint, Graphic Design, HTML/CSS/JS, Databases, and Hardware Maintenance.',
      sortOrder: 9,
    },
    {
      slug: 'international',
      name: 'International Programmes',
      nameSw: 'Mitaala ya Kimataifa',
      category: 'international',
      curriculumAuthority: 'Cambridge / IB / Global',
      agesOrForms: 'IGCSE, IB & Global Certs',
      tagline: 'Globally Configurable Tracks',
      description:
        'Configurable space for Cambridge IGCSE, IB Diploma, and international institutional modules managed by administrators.',
      sortOrder: 10,
    },
  ]);

  await db.insert(institutions).values([
    {
      name: 'National Secondary Track (TIE / NECTA)',
      code: 'TIE-NECTA',
      country: 'Tanzania',
      curriculumSystem: 'NECTA',
      description:
        'National primary and secondary syllabus framework covering Standard 1–7, Form 1–4, and Form 5–6.',
    },
    {
      name: 'Allied Health & Technical Colleges (NACTVET)',
      code: 'NACTVET-TZ',
      country: 'Tanzania',
      curriculumSystem: 'NACTVET',
      description:
        'Health Information Science, Clinical Medicine, Nursing, Pharmacy, Laboratory, and Computing NTA Level 4–6 modules.',
    },
    {
      name: 'Tanzania Higher Education Track (TCU)',
      code: 'TCU-UNI',
      country: 'Tanzania',
      curriculumSystem: 'TCU',
      description:
        'Bachelor, Master, and Postgraduate degree curriculum track.',
    },
    {
      name: 'Droz Computer Academy',
      code: 'DROZ-ACAD',
      country: 'Tanzania',
      curriculumSystem: 'Droz Practical Track',
      description:
        'Practical computer training school managed by Ivan John Mwalongo.',
    },
    {
      name: 'International Curriculum Hub',
      code: 'INTL-HUB',
      country: 'International',
      curriculumSystem: 'International',
      description:
        'Flexible institution slot for Cambridge, IB, and international school partners.',
    },
  ]);

  const insertedProgrammes = await db
    .insert(programmes)
    .values([
      {
        slug: 'health-information-science',
        name: 'Health Information Science',
        code: 'HIS-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Health Sciences',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Clinical coding (ICD-11), medical records management, DHIS2 health data reporting, hospital statistics, and health information privacy.',
        isDemo: false,
      },
      {
        slug: 'clinical-medicine',
        name: 'Clinical Medicine',
        code: 'CMT-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Clinical Sciences',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'History taking, clinical examination, anatomy, pathology, internal medicine, pediatrics, and primary health care.',
        isDemo: false,
      },
      {
        slug: 'nursing-and-midwifery',
        name: 'Nursing and Midwifery',
        code: 'NMW-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Nursing Sciences',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Foundations of nursing practice, obstetric care, maternal & child health, and surgical ward management.',
        isDemo: false,
      },
      {
        slug: 'pharmaceutical-sciences',
        name: 'Pharmaceutical Sciences',
        code: 'PHA-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Pharmacy',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Pharmaceutics, clinical pharmacology, essential medicines supply chain, and safe dispensing practices.',
        isDemo: false,
      },
      {
        slug: 'medical-laboratory-sciences',
        name: 'Medical Laboratory Sciences',
        code: 'MLS-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Diagnostic Sciences',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Hematology, medical microbiology, clinical chemistry, parasitology, and biosafety quality assurance.',
        isDemo: false,
      },
      {
        slug: 'information-technology-dip',
        name: 'Information Technology',
        code: 'IT-NTA6',
        levelType: 'Diploma',
        educationLevelSlug: 'certificate-diploma',
        institutionName: 'Allied Health & Technical Colleges (NACTVET)',
        department: 'Computing',
        curriculumAuthority: 'NACTVET',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Computer networking, SQL databases, web engineering, systems maintenance, and cybersecurity.',
        isDemo: false,
      },
      {
        slug: 'bsc-computer-science',
        name: 'BSc Computer Science',
        code: 'CSC-BSC',
        levelType: 'Bachelor',
        educationLevelSlug: 'university-postgrad',
        institutionName: 'Tanzania Higher Education Track (TCU)',
        department: 'Computing & Engineering',
        curriculumAuthority: 'TCU',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Algorithms, data structures, relational database architecture, software engineering, and distributed systems.',
        isDemo: false,
      },
      {
        slug: 'bba-accounting',
        name: 'Business Administration & Accounting',
        code: 'BBA-ACC',
        levelType: 'Bachelor',
        educationLevelSlug: 'university-postgrad',
        institutionName: 'Tanzania Higher Education Track (TCU)',
        department: 'Business & Finance',
        curriculumAuthority: 'TCU',
        academicYearsCount: 3,
        semestersPerYear: 2,
        description:
          'Financial accounting, management theory, Tanzanian taxation principles, auditing, and corporate strategy.',
        isDemo: false,
      },
      {
        slug: 'o-level-secondary',
        name: 'O-Level Secondary Curriculum (Form I–IV)',
        code: 'NECTA-CSEE',
        levelType: 'O-Level',
        educationLevelSlug: 'o-level',
        institutionName: 'National Secondary Track (TIE / NECTA)',
        department: 'Secondary Education',
        curriculumAuthority: 'NECTA',
        academicYearsCount: 4,
        semestersPerYear: 2,
        description:
          'Complete Form I–IV revision notes, worked mathematics examples, science experiments, and past paper preparation.',
        isDemo: false,
      },
      {
        slug: 'droz-computer-academy-prog',
        name: 'Droz Computer Training Academy',
        code: 'DCA-PRAC',
        levelType: 'Computer Training',
        educationLevelSlug: 'computer-training',
        institutionName: 'Droz Computer Academy',
        department: 'Practical Computing',
        curriculumAuthority: 'Droz Practical Curriculum',
        academicYearsCount: 1,
        semestersPerYear: 3,
        description:
          '1-Month, 3-Month (with Guarantee), and 6-Month hands-on digital productivity, Microsoft Office, Web Dev, and Hardware maintenance.',
        isDemo: false,
      },
    ])
    .returning();

  const progBySlug = new Map(insertedProgrammes.map((p) => [p.slug, p]));

  const insertedCourses = await db
    .insert(courses)
    .values([
      {
        slug: 'his-201-health-records-coding',
        code: 'HIS 201',
        title: 'Health Records Management & ICD-11 Coding',
        titleSw: 'Usimamizi wa Kumbukumbu za Afya na ICD-11',
        programmeId: progBySlug.get('health-information-science')?.id ?? null,
        programmeName: 'Health Information Science',
        educationLevel: 'Diploma (NTA Level 5)',
        curriculumAuthority: 'NACTVET',
        subject: 'Health Information Systems',
        academicYear: 'Year 2',
        semester: 'Semester 1',
        instructorName: 'Droz Allied Health Faculty',
        description:
          'Core NACTVET-aligned module covering medical record life cycles, outpatient & inpatient filing, ICD-11 morbidity coding, DHIS2 reporting, and patient confidentiality.',
        learningOutcomes: [
          'Organize paper and electronic patient medical records safely under Tanzanian confidentiality standards.',
          'Assign accurate ICD-11 diagnostic codes from clinical discharge summaries.',
          'Validate monthly facility health indicators in DHIS2 reports.',
        ],
        thumbnailKey: 'health',
        isPremium: false,
        isPublished: true,
        isDemo: false,
      },
      {
        slug: 'cmt-104-clinical-assessment',
        code: 'CMT 104',
        title: 'Clinical History Taking & Physical Examination',
        titleSw: 'Uchunguzi wa Awali wa Mgonjwa',
        programmeId: progBySlug.get('clinical-medicine')?.id ?? null,
        programmeName: 'Clinical Medicine',
        educationLevel: 'Diploma (NTA Level 4)',
        curriculumAuthority: 'NACTVET',
        subject: 'Clinical Skills',
        academicYear: 'Year 1',
        semester: 'Semester 2',
        instructorName: 'Droz Clinical Medicine Faculty',
        description:
          'Systematic history taking, vital signs interpretation, respiratory & cardiovascular examination checklists, and ethical bedside communication.',
        learningOutcomes: [
          'Conduct structured medical history interviews in English and Kiswahili.',
          'Record and interpret vital signs accurately in outpatient settings.',
          'Document clinical findings clearly for differential diagnosis.',
        ],
        thumbnailKey: 'health',
        isPremium: false,
        isPublished: true,
        isDemo: false,
      },
      {
        slug: 'mth-f1-algebra-linear',
        code: 'MTH F1',
        title: 'O-Level Mathematics: Algebra & Linear Equations',
        titleSw: 'Hisabati Kidato cha Kwanza: Aljebra',
        programmeId: progBySlug.get('o-level-secondary')?.id ?? null,
        programmeName: 'O-Level Secondary Curriculum (Form I–IV)',
        educationLevel: 'O-Level (Form I–IV)',
        curriculumAuthority: 'NECTA',
        subject: 'Mathematics',
        academicYear: 'Form 1',
        semester: 'Term 1 & 2',
        instructorName: 'Mwl. Sarah Kessy',
        description:
          'Step-by-step NECTA Form 1 Mathematics coverage from algebraic terms and simplification to linear equations, word problems, and coordinate graphs.',
        learningOutcomes: [
          'Simplify multi-term algebraic expressions accurately.',
          'Solve one-variable and simultaneous linear equations step by step.',
          'Translate real-life Tanzanian commerce word problems into mathematical equations.',
        ],
        thumbnailKey: 'stem',
        isPremium: false,
        isPublished: true,
        isDemo: false,
      },
      {
        slug: 'csc-201-databases-web',
        code: 'CSC 201',
        title: 'Relational Databases & Modern Web Architecture',
        titleSw: 'Hifadhidata na Ujenzi wa Tovuti',
        programmeId: progBySlug.get('bsc-computer-science')?.id ?? null,
        programmeName: 'BSc Computer Science',
        educationLevel: 'University (Bachelor)',
        curriculumAuthority: 'TCU',
        subject: 'Computer Science',
        academicYear: 'Year 2',
        semester: 'Semester 1',
        instructorName: 'Eng. Ivan John Mwalongo',
        description:
          'Entity-relationship modeling, normalization (1NF to BCNF), PostgreSQL querying, REST API design, and TypeScript full-stack patterns.',
        learningOutcomes: [
          'Design normalized relational schemas in PostgreSQL.',
          'Write parameterized SQL queries with safe foreign-key joins.',
          'Deploy full-stack web APIs with role-based authorization.',
        ],
        thumbnailKey: 'computer',
        isPremium: false,
        isPublished: true,
        isDemo: false,
      },
      {
        slug: 'dca-101-practical-computing',
        code: 'DCA 101',
        title: 'Droz Computer Academy: Office, Excel & Digital Skills',
        titleSw: 'Mafunzo ya Vitendo ya Kompyuta (Office & Excel)',
        programmeId: progBySlug.get('droz-computer-academy-prog')?.id ?? null,
        programmeName: 'Droz Computer Training Academy',
        educationLevel: 'Droz Computer Academy',
        curriculumAuthority: 'Droz Practical Curriculum',
        subject: 'Computer Training',
        academicYear: '2026 Cohort',
        semester: '3-Month Track',
        instructorName: 'Ivan John Mwalongo',
        description:
          'Hands-on workplace mastery covering Windows file systems, professional Microsoft Word letters, Excel SUM/IF/VLOOKUP budgets, PowerPoint slides, and cyber safety.',
        learningOutcomes: [
          'Create formatted official letters, reports, and CVs in Microsoft Word.',
          'Build automated budgets and student grade sheets using Excel formulas.',
          'Practice safe browsing, email etiquette, and phishing defence.',
        ],
        thumbnailKey: 'computer',
        isPremium: true,
        packageId: 'pkg-3-month',
        isPublished: true,
        isDemo: false,
      },
    ])
    .returning();

  const courseBySlug = new Map(insertedCourses.map((c) => [c.slug, c]));
  const hisCourse = courseBySlug.get('his-201-health-records-coding')!;
  const mthCourse = courseBySlug.get('mth-f1-algebra-linear')!;
  const dcaCourse = courseBySlug.get('dca-101-practical-computing')!;
  const cscCourse = courseBySlug.get('csc-201-databases-web')!;
  const cmtCourse = courseBySlug.get('cmt-104-clinical-assessment')!;

  await db.insert(topics).values([
    {
      courseId: hisCourse.id,
      orderIndex: 1,
      chapterLabel: 'Unit 1',
      title: 'Medical Records Life Cycle & Confidentiality',
      summary:
        'Traces patient records from registration, indexing, active clinical filing, archiving, to legal retention schedules in Tanzanian hospitals.',
      objectives: [
        'Explain the 5 stages of the medical record life cycle.',
        'Apply terminal-digit filing and patient master index conventions.',
        'Protect patient privacy under clinical ethics guidelines.',
      ],
      videoTitle: 'Lecture 1: Inside a Hospital Health Records Registry',
      videoDuration: '18:40',
      audioTitle: 'Audio Revision: Patient Privacy & Legal Retention',
      audioDuration: '09:15',
      practicalGuide:
        'Draft a Master Patient Index (MPI) template capturing MRN, full name, sex, date of birth, and next of kin.',
    },
    {
      courseId: hisCourse.id,
      orderIndex: 2,
      chapterLabel: 'Unit 2',
      title: 'ICD-11 Morbidity & Mortality Coding Rules',
      summary:
        'Applies main-condition selection principles and ICD-11 stem/extension codes from real outpatient and ward discharge sheets.',
      objectives: [
        'Identify principal diagnosis vs comorbidities on discharge summaries.',
        'Navigate ICD-11 foundation chapters for infectious and maternal conditions.',
      ],
      videoTitle: 'Lecture 2: Selecting the Main Condition in ICD-11',
      videoDuration: '22:15',
      audioTitle: 'Audio Summary: Common Coding Pitfalls',
      audioDuration: '11:00',
      practicalGuide:
        'Code 5 sample discharge summaries specifying primary condition and secondary complications.',
    },
    {
      courseId: hisCourse.id,
      orderIndex: 3,
      chapterLabel: 'Unit 3',
      title: 'DHIS2 Monthly Summary & Bed Occupancy Indicators',
      summary:
        'Computes Average Length of Stay (ALOS), Bed Occupancy Rate (BOR), and validates MTUHA monthly tally sheets before digital entry.',
      objectives: [
        'Calculate BOR and ALOS accurately from ward census logs.',
        'Perform data quality checks for completeness and timeliness.',
      ],
      videoTitle: 'Lecture 3: Calculating Hospital Performance Indicators',
      videoDuration: '16:50',
      audioTitle: 'Audio Drill: Formula Walkthrough for ALOS & BOR',
      audioDuration: '07:45',
      practicalGuide:
        'Use a spreadsheet to calculate monthly BOR for a 40-bed ward recording 960 inpatient days in June.',
    },
    {
      courseId: mthCourse.id,
      orderIndex: 1,
      chapterLabel: 'Chapter 1',
      title: 'Variables, Coefficients & Like Terms',
      summary:
        'Introduces algebraic notation, grouping like terms, and evaluating expressions when numeric values are substituted.',
      objectives: [
        'Distinguish coefficients, variables, and constants.',
        'Collect like terms with positive and negative signs.',
      ],
      videoTitle: 'Lesson 1: Understanding Algebraic Terms',
      videoDuration: '11:20',
      audioTitle: 'Quick Recap: Signs & Collecting Terms',
      audioDuration: '05:40',
      practicalGuide: 'Simplify 10 mixed expressions in your exercise notebook.',
    },
    {
      courseId: mthCourse.id,
      orderIndex: 2,
      chapterLabel: 'Chapter 2',
      title: 'Solving Linear Equations in One Unknown',
      summary:
        'Balances both sides of ax + b = c using inverse operations and verifies solutions by substitution.',
      objectives: [
        'Solve one-step and multi-step linear equations.',
        'Clear brackets and fractional coefficients safely.',
      ],
      videoTitle: 'Lesson 2: Balancing Linear Equations Step-by-Step',
      videoDuration: '12:45',
      audioTitle: 'Audio Drill: Mental Inverse Operations',
      audioDuration: '06:15',
      practicalGuide: 'Solve 8 NECTA-style linear equation problems and verify every answer.',
    },
    {
      courseId: mthCourse.id,
      orderIndex: 3,
      chapterLabel: 'Chapter 3',
      title: 'Real-World Word Problems & Coordinate Lines',
      summary:
        'Converts everyday problems involving age, perimeter, and Tanzanian Shilling budgets into linear equations.',
      objectives: [
        'Define unknown variables cleanly from word sentences.',
        'Plot y = mx + c on a Cartesian grid.',
      ],
      videoTitle: 'Lesson 3: Translating Word Problems into Algebra',
      videoDuration: '14:10',
      audioTitle: 'Story Mode: Algebra in Market Commerce',
      audioDuration: '07:10',
      practicalGuide: 'Write and solve 3 real-life shopping budget equations.',
    },
    {
      courseId: dcaCourse.id,
      orderIndex: 1,
      chapterLabel: 'Module 1–5',
      title: 'Windows OS, Typing Shortcuts & File Management',
      summary:
        'Hands-on hardware literacy, desktop navigation, organized folder hierarchies, and safe USB ejection & virus awareness.',
      objectives: [
        'Create nested project folders with clean naming conventions.',
        'Master Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, and Alt+Tab fluently.',
      ],
      videoTitle: 'Lab 1: Organizing Folders & Safe USB Practice',
      videoDuration: '16:00',
      audioTitle: 'Audio Checklist: 15 Essential Keyboard Shortcuts',
      audioDuration: '06:50',
      practicalGuide: 'Build a folder tree: DrozAcademy / 2026 / Word / Excel / Projects.',
    },
    {
      courseId: dcaCourse.id,
      orderIndex: 2,
      chapterLabel: 'Module 6–8',
      title: 'Microsoft Word, Excel Formulas & PowerPoint',
      summary:
        'Official letter formatting in Word, SUM/AVERAGE/IF formulas in Excel, and clean visual slides in PowerPoint.',
      objectives: [
        'Format A4 documents with 1-inch margins, headers, and clean tables.',
        'Calculate totals, averages, and pass/fail formulas in Excel.',
      ],
      videoTitle: 'Lab 2: Building a Live Student Budget in Excel',
      videoDuration: '24:30',
      audioTitle: 'Audio Walkthrough: Formatting Executive Letters',
      audioDuration: '08:20',
      practicalGuide: 'Submit a formatted cover letter (.docx) and monthly expense table (.xlsx).',
    },
    {
      courseId: cscCourse.id,
      orderIndex: 1,
      chapterLabel: 'Week 1–4',
      title: 'Relational Schemas, Normal Forms & PostgreSQL',
      summary:
        'Designing normalized tables with primary keys, foreign keys, and parameterized SQL queries.',
      objectives: [
        'Convert unnormalized spreadsheets into 3NF database tables.',
        'Write JOIN queries and prevent SQL injection.',
      ],
      videoTitle: 'Lecture 1: Normalization from 1NF to 3NF',
      videoDuration: '21:10',
      audioTitle: 'Audio Recap: Primary vs Foreign Keys',
      audioDuration: '08:05',
      practicalGuide: 'Draw an ER diagram for a University Student Registration system.',
    },
    {
      courseId: cmtCourse.id,
      orderIndex: 1,
      chapterLabel: 'Unit 1',
      title: 'Structured Patient History & Vital Signs',
      summary:
        'Taking presenting complaints, history of presenting illness, past medical/surgical history, and recording temperature, pulse, BP, and SpO2.',
      objectives: [
        'Elicit presenting complaints clearly with onset and duration.',
        'Identify normal adult ranges for respiratory rate and blood pressure.',
      ],
      videoTitle: 'Clinical Demo: Recording Complete Vital Signs',
      videoDuration: '17:20',
      audioTitle: 'Bedside Communication Audio Guide',
      audioDuration: '07:30',
      practicalGuide: 'Practice a 7-step vital signs log on a simulated case scenario.',
    },
  ]);

  // Notes library, assessments, discussions & payments start empty for real administrator uploads.

  await db.insert(academyPackages).values([
    {
      code: 'pkg-1-month',
      name: '1 Month Computer Essentials',
      durationMonths: 1,
      monthlyFee: 40000,
      totalFee: 40000,
      popular: false,
      features: [
        'Basic Computer Skills & Windows Desktop',
        'Microsoft Word Document Formatting',
        'Internet Browsing, Email & Cyber Hygiene',
        'Downloadable Practice Worksheets',
      ],
      description: 'Foundational workplace computing for beginners.',
      learningMode: 'Live Online (Google Meet) & Guided Self-Paced',
      isAvailable: true,
    },
    {
      code: 'pkg-3-month',
      name: '3 Months Practical Office & Data Track',
      durationMonths: 3,
      monthlyFee: 40000,
      totalFee: 120000,
      popular: true,
      features: [
        'Windows, MS Word, MS Excel (Formulas & Charts) & PowerPoint',
        'Cybersecurity, Email Etiquette & Safe File Handling',
        'Live Online Classes + Recorded Replay Archive',
        'Eligible for 3-Month Learning Satisfaction Guarantee Review',
        'Droz Completion Certificate (Admin Approved)',
      ],
      description:
        'Comprehensive 3-month office productivity and digital readiness programme.',
      learningMode: 'Live Online + Recorded Lessons + Practical Assignments',
      isAvailable: true,
    },
    {
      code: 'pkg-6-month',
      name: '6 Months Tech Career & Developer Track',
      durationMonths: 6,
      monthlyFee: 40000,
      totalFee: 240000,
      popular: false,
      features: [
        'All Office Productivity + Graphic Design Basics',
        'Web Development (HTML, CSS, JavaScript)',
        'Database Management & Computer Maintenance',
        'Portfolio Projects & 1-on-1 Instructor Review',
        'Verified Droz Advanced Completion Certificate',
      ],
      description:
        'Full practical digital fluency from office tools to web coding and databases.',
      learningMode: 'Hybrid Live Online & Instructor Mentorship',
      isAvailable: true,
    },
  ]);

  await db.insert(liveClasses).values([
    {
      title: 'Excel Formulas (SUM, AVERAGE, IF) Live Workshop',
      courseTitle: 'Droz Computer Academy (DCA 101)',
      instructorName: 'Ivan John Mwalongo',
      date: 'Every Tuesday & Thursday',
      startTime: '19:00 EAT',
      endTime: '20:30 EAT',
      provider: 'Google Meet',
      meetingUrl: 'https://meet.google.com/droz-computer-lab',
      status: 'scheduled',
      requiresPaidEntitlement: true,
      packageId: 'pkg-3-month',
    },
  ]);

  await db.insert(courseAnnouncements).values([
    {
      courseId: dcaCourse.id,
      title: 'CRDB Bank Enrollment Verification Notice',
      body: 'Computer Academy classes unlock automatically once your CRDB transfer slip is verified by Ivan John Mwalongo.',
      authorName: 'Droz Computer Academy Admin',
    },
  ]);

  await db.insert(notifications).values([
    {
      title: 'Welcome to Droz Learning',
      message:
        'Explore Baby Class through University & Diploma programmes, or enter a Virtual Lecture Room to study.',
      type: 'system',
      isRead: false,
    },
  ]);

  await db.insert(platformSettings).values([
    {
      key: 'payment_providers',
      valueJson: {
        crdbBank: {
          enabled: true,
          status: 'active_manual_verification',
          bankName: 'CRDB Bank',
          accountNumber: '0152955268300',
          accountHolder: 'Ivan John Mwalongo',
          currency: 'TZS',
        },
        mobileMoney: {
          enabled: false,
          status: 'integration_ready_not_activated',
          providers: ['M-Pesa', 'Tigo Pesa (Mixx by Yas)', 'Airtel Money', 'Halopesa'],
          note: 'Webhook verification endpoints ready; requires merchant API credentials to activate automated STK push.',
        },
        cardGateway: {
          enabled: false,
          status: 'integration_ready_not_activated',
          providers: ['Visa / Mastercard (Selcom / Flutterwave)'],
          note: 'Raw card details are never stored on Droz Learning servers.',
        },
      },
    },
    {
      key: 'academy_guarantee_policy',
      valueJson: {
        qualifyingPackageCode: 'pkg-3-month',
        minimumAttendancePercent: 75,
        minimumPracticalsCompleted: 4,
        allowExceptionalCircumstances: true,
        summary:
          '3-Month Computer Training learners who complete required practicals and attend scheduled support yet do not achieve core competencies may request an instructor reassessment or full fee review.',
      },
    },
  ]);
}
