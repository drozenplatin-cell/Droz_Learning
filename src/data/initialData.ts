import {
  EducationLevel,
  ProgrammeCategory,
  NoteResource,
  Course,
  LiveClass,
  PracticalTask,
  WellnessArticle,
  NotificationItem,
  SupportTicket,
  UserProfile
} from '../types/index.ts';
import { DEFAULT_ACADEMY_PACKAGES } from '../utils/pricing.ts';
import { PaymentTransaction, CourseEntitlement } from '../utils/paymentWorkflow.ts';
import { RefundRequest } from '../utils/refundPolicy.ts';

export const INITIAL_USER: UserProfile = {
  id: 'usr-juma-001',
  name: 'Juma Ally',
  email: 'juma.ally@example.com',
  role: 'learner',
  educationLevel: 'Form 1 (O-Level)',
  enrolledCourses: ['course-math-f1', 'course-cs-academy', 'course-bio-f3'],
  weeklyGoalHours: 5,
  studiedHoursThisWeek: 3,
  joinedAt: '2026-01-15'
};

export const INITIAL_EDUCATION_LEVELS: EducationLevel[] = [
  {
    id: 'baby-class',
    name: 'Baby Class',
    agesOrForms: 'Ages 2–3',
    tagline: 'Play & Learn',
    iconName: 'Baby',
    category: 'early',
    color: 'from-amber-400 to-orange-400',
    description: 'Foundational play-based sensory, speech, and motor skills activities for toddlers.'
  },
  {
    id: 'middle-class',
    name: 'Middle Class',
    agesOrForms: 'Ages 4–5',
    tagline: 'Build Basics',
    iconName: 'Sparkles',
    category: 'early',
    color: 'from-emerald-400 to-teal-500',
    description: 'Letters, counting, phonics, shapes, colors and interactive storytelling.'
  },
  {
    id: 'junior-class',
    name: 'Junior / Pre-Primary',
    agesOrForms: 'Ages 5–6',
    tagline: 'Prepare for School',
    iconName: 'GraduationCap',
    category: 'early',
    color: 'from-rose-400 to-pink-500',
    description: 'Reading readiness, writing fundamentals, social skills and school preparation.'
  },
  {
    id: 'primary-std',
    name: 'Standard 1–7',
    agesOrForms: 'Primary Education',
    tagline: 'Learn & Grow',
    iconName: 'BookOpen',
    category: 'primary',
    color: 'from-blue-400 to-indigo-500',
    description: 'Primary school subjects including Mathematics, English, Kiswahili, Science and Social Studies.'
  },
  {
    id: 'o-level',
    name: 'O-Level',
    agesOrForms: 'Form I–IV',
    tagline: 'Build Knowledge',
    iconName: 'Award',
    category: 'secondary',
    color: 'from-sky-400 to-cyan-500',
    description: 'Form 1 to Form 4 curriculum notes, past papers, exercises and national exam preparation.'
  },
  {
    id: 'a-level',
    name: 'A-Level',
    agesOrForms: 'Form V–VI',
    tagline: 'Achieve Your Goals',
    iconName: 'TrendingUp',
    category: 'advanced',
    color: 'from-purple-400 to-violet-500',
    description: 'Advanced secondary school combinations (PCB, PCM, HGL, CBG, EGM, etc.) with in-depth notes.'
  },
  {
    id: 'vocational',
    name: 'Vocational & Technical',
    agesOrForms: 'Skills for the Future',
    tagline: 'Hands-on Practice',
    iconName: 'Wrench',
    category: 'professional',
    color: 'from-teal-400 to-emerald-600',
    description: 'Practical technical modules, mechanics, electrical, trades and craftsmanship.'
  },
  {
    id: 'diploma',
    name: 'Diploma',
    agesOrForms: 'Build Your Career',
    tagline: 'Professional Diploma',
    iconName: 'Briefcase',
    category: 'higher',
    color: 'from-amber-500 to-yellow-600',
    description: 'College diploma programmes in health, computing, business and engineering.'
  },
  {
    id: 'degree',
    name: 'Degree',
    agesOrForms: 'University Level',
    tagline: 'Bachelor & Above',
    iconName: 'Building2',
    category: 'higher',
    color: 'from-indigo-400 to-blue-600',
    description: 'University degree lecture notes, course units, academic research and semester guides.'
  },
  {
    id: 'professional',
    name: 'Professional Learning',
    agesOrForms: 'Upgrade Your Skills',
    tagline: 'Career Advancement',
    iconName: 'Cpu',
    category: 'professional',
    color: 'from-cyan-400 to-blue-500',
    description: 'Modern workplace computing, cybersecurity, professional certifications and management.'
  }
];

export const INITIAL_PROGRAMMES: ProgrammeCategory[] = [
  { id: 'prog-1', name: 'Health Information Science / Health Records and Information Technology', level: 'Diploma', department: 'Health Sciences', description: 'Medical records management, clinical coding, hospital database systems and healthcare statistics.', unitsCount: 18 },
  { id: 'prog-2', name: 'Clinical Medicine', level: 'Diploma', department: 'Clinical Sciences', description: 'Diagnosis, primary health care, outpatient management, pediatric care and pharmacotherapy.', unitsCount: 24 },
  { id: 'prog-3', name: 'Nursing and Midwifery', level: 'Diploma', department: 'Nursing Sciences', description: 'Patient care, maternal and child healthcare, surgical nursing and community health nursing.', unitsCount: 22 },
  { id: 'prog-4', name: 'Pharmacy', level: 'Diploma', department: 'Pharmaceutical Sciences', description: 'Drug dispensing, pharmaceutics, pharmacology basics, toxicology and hospital pharmacy practice.', unitsCount: 20 },
  { id: 'prog-5', name: 'Medical Laboratory Sciences', level: 'Diploma', department: 'Diagnostic Sciences', description: 'Clinical biochemistry, hematology, microbiology, histopathology and laboratory quality control.', unitsCount: 22 },
  { id: 'prog-6', name: 'Public Health', level: 'Degree', department: 'Community Health', description: 'Epidemiology, biostatistics, environmental sanitation, disease surveillance and health promotion.', unitsCount: 28 },
  { id: 'prog-7', name: 'Environmental Health Sciences', level: 'Diploma', department: 'Environmental Health', description: 'Water sanitation, vector control, food hygiene, occupational health and pollution management.', unitsCount: 19 },
  { id: 'prog-8', name: 'Diagnostic Radiography / Medical Imaging', level: 'Diploma', department: 'Diagnostic Sciences', description: 'Radiation physics, X-ray imaging, ultrasound, patient positioning and radiation safety.', unitsCount: 20 },
  { id: 'prog-9', name: 'Physiotherapy', level: 'Diploma', department: 'Rehabilitation Sciences', description: 'Kinesiology, therapeutic exercise, orthopedic rehabilitation and neurological rehabilitation.', unitsCount: 21 },
  { id: 'prog-10', name: 'Occupational Therapy', level: 'Diploma', department: 'Rehabilitation Sciences', description: 'Functional rehabilitation, assistive technology, ergonomic assessment and mental health therapy.', unitsCount: 19 },
  { id: 'prog-11', name: 'Biomedical Engineering', level: 'Degree', department: 'Engineering', description: 'Medical equipment maintenance, bioinstrumentation, sensor technology and healthcare optics.', unitsCount: 30 },
  { id: 'prog-12', name: 'Health Services Management', level: 'Degree', department: 'Management', description: 'Hospital administration, health economics, healthcare human resource management and policy.', unitsCount: 24 },
  { id: 'prog-13', name: 'Nutrition and Dietetics', level: 'Diploma', department: 'Nutrition', description: 'Clinical nutrition, food composition, dietary therapy, community nutrition and infant feeding.', unitsCount: 18 },
  { id: 'prog-14', name: 'Pharmaceutical Sciences', level: 'Degree', department: 'Pharmaceutical Sciences', description: 'Medicinal chemistry, biopharmaceutics, drug formulation, regulatory affairs and industrial pharmacy.', unitsCount: 32 },
  { id: 'prog-15', name: 'Computer Science', level: 'Degree', department: 'Computing', description: 'Algorithms, data structures, software architecture, operating systems, AI and cloud systems.', unitsCount: 32 },
  { id: 'prog-16', name: 'Information Technology', level: 'Degree', department: 'Computing', description: 'Network administration, database design, cybersecurity, IT service management and web engineering.', unitsCount: 30 },
  { id: 'prog-17', name: 'Software Engineering', level: 'Degree', department: 'Computing', description: 'Agile development, software testing, requirements engineering, DevOps and mobile applications.', unitsCount: 32 },
  { id: 'prog-18', name: 'Business Administration', level: 'Degree', department: 'Business', description: 'Organizational behavior, strategic management, marketing, entrepreneurship and business law.', unitsCount: 26 },
  { id: 'prog-19', name: 'Accounting and Finance', level: 'Degree', department: 'Business', description: 'Financial accounting, auditing, taxation, managerial accounting, banking and corporate finance.', unitsCount: 28 },
  { id: 'prog-20', name: 'Education', level: 'Degree', department: 'Education', description: 'Pedagogy, educational psychology, curriculum development, instructional design and educational assessment.', unitsCount: 26 }
];

export const INITIAL_COMPUTER_ACADEMY_MODULES = [
  { id: 'mod-1', title: '1. Introduction to Computers & Hardware', lessonsCount: 4, durationHours: 6, completed: true, icon: 'Cpu' },
  { id: 'mod-2', title: '2. Operating System & Desktop Navigation', lessonsCount: 4, durationHours: 5, completed: true, icon: 'Monitor' },
  { id: 'mod-3', title: '3. Keyboard, Mouse, Typing & Shortcuts', lessonsCount: 5, durationHours: 6, completed: true, icon: 'Keyboard' },
  { id: 'mod-4', title: '4. File and Folder Management', lessonsCount: 4, durationHours: 5, completed: false, icon: 'Folder' },
  { id: 'mod-5', title: '5. USB Storage & Safe File Handling', lessonsCount: 3, durationHours: 4, completed: false, icon: 'HardDrive' },
  { id: 'mod-6', title: '6. Microsoft Word: Document Formatting & Letters', lessonsCount: 6, durationHours: 10, completed: false, icon: 'FileText' },
  { id: 'mod-7', title: '7. Microsoft Excel: Worksheets & Formulas', lessonsCount: 7, durationHours: 12, completed: false, icon: 'Table' },
  { id: 'mod-8', title: '8. PowerPoint: Presentation Software', lessonsCount: 5, durationHours: 8, completed: false, icon: 'Presentation' },
  { id: 'mod-9', title: '9. Internet Browsing & Online Research', lessonsCount: 4, durationHours: 6, completed: false, icon: 'Globe' },
  { id: 'mod-10', title: '10. Email Creation & Professional Communication', lessonsCount: 4, durationHours: 5, completed: false, icon: 'Mail' },
  { id: 'mod-11', title: '11. Downloading & Uploading Files', lessonsCount: 3, durationHours: 4, completed: false, icon: 'Download' },
  { id: 'mod-12', title: '12. Cybersecurity, Passwords & Privacy', lessonsCount: 4, durationHours: 6, completed: false, icon: 'ShieldCheck' },
  { id: 'mod-13', title: '13. Printing, Scanning & Document Preparation', lessonsCount: 3, durationHours: 4, completed: false, icon: 'Printer' },
  { id: 'mod-14', title: '14. Basic Troubleshooting & Maintenance', lessonsCount: 4, durationHours: 5, completed: false, icon: 'Wrench' },
  { id: 'mod-15', title: '15. Practical Projects & Final Assessment', lessonsCount: 5, durationHours: 10, completed: false, icon: 'Award' }
];

export const INITIAL_NOTES: NoteResource[] = [
  {
    id: 'note-math-f1',
    title: 'Algebraic Expressions & Linear Equations',
    subject: 'Mathematics',
    level: 'Form 1',
    fileType: 'PDF',
    fileSize: '1.2 MB',
    publishedDate: '12 Apr 2026',
    author: 'Droz Mathematics Faculty',
    downloadsCount: 1420,
    isFree: true,
    tags: ['Algebra', 'Form 1', 'Linear Equations', 'Variables'],
    description: 'Comprehensive Form 1 notes on algebraic variables, terms, coefficients, and step-by-step solutions for linear equations in one unknown.',
    content: `# Algebraic Expressions & Linear Equations (Form 1 Mathematics)
Teacher: Droz Mathematics Faculty

## 1. What is an Algebraic Expression?
An algebraic expression is a mathematical phrase containing numbers, operational symbols (+, -, *, /), and variables (letters such as x, y, z).
For example:
- 3x + 5
- 7y - 2
- 2(a + b)

### Key Definitions:
1. Variable: A letter that represents an unknown quantity or value.
2. Constant: A fixed number that does not change (e.g. 5, -8).
3. Coefficient: The numerical factor multiplying a variable (in 4x, 4 is the coefficient).
4. Term: A single number, variable, or product of numbers and variables separated by + or - signs.

## 2. Solving Linear Equations with One Variable
A linear equation is a statement that two algebraic expressions are equal, where the highest exponent of the variable is 1.

General standard form:
ax + b = c (where a != 0)

### Golden Rules of Equations:
1. Whatever operation is performed on the left-hand side must also be performed on the right-hand side.
2. Add or subtract constants on both sides to isolate the variable term.
3. Multiply or divide to isolate the variable completely.

### Worked Example 1:
Solve: 2x + 4 = 10
Step 1: Subtract 4 from both sides:
2x + 4 - 4 = 10 - 4
2x = 6

Step 2: Divide both sides by 2:
(2x) / 2 = 6 / 2
x = 3

Verification:
2(3) + 4 = 6 + 4 = 10 (Correct!)

### Worked Example 2:
Solve: 5x - 7 = 3x + 9
Step 1: Subtract 3x from both sides:
2x - 7 = 9

Step 2: Add 7 to both sides:
2x = 16

Step 3: Divide by 2:
x = 8

## 3. Practice Questions
1. Solve 3y + 9 = 24
2. Solve 4(x - 2) = 16
3. Solve 7m - 3 = 2m + 12
(Practice solutions provided in worksheet attachments)`
  },
  {
    id: 'note-chem-f2',
    title: 'Atomic Structure & Periodic Table',
    subject: 'Chemistry',
    level: 'Form 2',
    fileType: 'PDF',
    fileSize: '2.0 MB',
    publishedDate: '10 Apr 2026',
    author: 'Droz Science Department',
    downloadsCount: 1180,
    isFree: true,
    tags: ['Chemistry', 'Form 2', 'Atoms', 'Electrons'],
    description: 'Structure of the atom, subatomic particles, isotopes, and electron configuration across the first 20 elements.',
    content: `# Atomic Structure & Periodic Table (Form 2 Chemistry)
Prepared by Droz Science Department

## 1. The Structure of an Atom
An atom is the smallest particle of an element that can take part in a chemical reaction.
It consists of two main regions:
1. The dense central nucleus containing protons and neutrons.
2. The outer electron shells (energy levels) where electrons orbit.

### Subatomic Particles:
- Proton: Positive charge (+1), relative mass = 1 amu, located in the nucleus.
- Neutron: Neutral charge (0), relative mass = 1 amu, located in the nucleus.
- Electron: Negative charge (-1), negligible mass (1/1840 amu), located in electron shells.

## 2. Atomic Number and Mass Number
- Atomic Number (Z): The number of protons in the nucleus of an atom. Defines the chemical element.
- Mass Number (A): The total number of protons and neutrons in the nucleus (A = Z + N).

## 3. Electron Configuration (First 20 Elements)
Electrons occupy shells following the maximum capacity formula:
Shell 1 (K): Up to 2 electrons
Shell 2 (L): Up to 8 electrons
Shell 3 (M): Up to 8 electrons (for first 20 elements)

Examples:
- Hydrogen (Z=1): 1
- Helium (Z=2): 2
- Carbon (Z=6): 2, 4
- Oxygen (Z=8): 2, 6
- Sodium (Z=11): 2, 8, 1
- Chlorine (Z=17): 2, 8, 7
- Calcium (Z=20): 2, 8, 8, 2`
  },
  {
    id: 'note-bio-f3',
    title: 'Human Digestive System & Enzymes',
    subject: 'Biology',
    level: 'Form 3',
    fileType: 'PDF',
    fileSize: '2.1 MB',
    publishedDate: '8 Apr 2026',
    author: 'Droz Biology Faculty',
    downloadsCount: 960,
    isFree: true,
    tags: ['Biology', 'Form 3', 'Digestion', 'Enzymes'],
    description: 'Anatomy of the human alimentary canal, chemical digestion, role of digestive enzymes, and absorption in the small intestine.',
    content: `# Human Digestive System & Enzymes (Form 3 Biology)
Teacher: Droz Biology Faculty

## 1. Overview of Nutrition and Digestion
Digestion is the breakdown of large, complex, insoluble food molecules into small, simple, soluble molecules that can be absorbed across the intestinal wall into the bloodstream.

## 2. Organs of the Alimentary Canal
1. Mouth: Mechanical mastication by teeth; chemical digestion of starch by salivary amylase (ptyalin).
2. Esophagus: Peristaltic muscular contractions pushing bolus to the stomach.
3. Stomach: Secretion of gastric juice containing Hydrochloric Acid (pH 1.5 - 2.0) and Pepsin (converts proteins into peptones).
4. Small Intestine (Duodenum & Ileum):
   - Bile (produced by liver, stored in gallbladder) emulsifies fats.
   - Pancreatic juice contains amylase, trypsin, and lipase.
   - Ileum is lined with millions of microscopic villi for maximal absorption.`
  },
  {
    id: 'note-eng-olevel',
    title: 'Literary Devices & Poetry Analysis',
    subject: 'English',
    level: 'O-Level',
    fileType: 'PDF',
    fileSize: '1.5 MB',
    publishedDate: '6 Apr 2026',
    author: 'Language Arts Unit',
    downloadsCount: 1350,
    isFree: true,
    tags: ['English', 'Literature', 'Poetry', 'Metaphor'],
    description: 'Comprehensive guide on figures of speech, rhyme schemes, meter, symbolism, and examination techniques for Form 3 and Form 4 English Literature.',
    content: `# Literary Devices & Poetry Analysis (O-Level English)
Language Arts Department

## 1. Figures of Speech
- Simile: A comparison of two unlike things using 'like' or 'as' (e.g. "He fought like a lion").
- Metaphor: A direct comparison stating one thing IS another (e.g. "Time is a thief").
- Personification: Giving human qualities, emotions, or actions to non-human objects or ideas.
- Hyperbole: Deliberate and dramatic exaggeration used for emphasis or comic effect.
- Alliteration: The repetition of initial consonant sounds in neighboring words.`
  },
  {
    id: 'note-phy-alevel',
    title: "Newton's Laws & Classical Mechanics",
    subject: 'Physics',
    level: 'A-Level',
    fileType: 'PDF',
    fileSize: '3.4 MB',
    publishedDate: '5 Apr 2026',
    author: 'Droz Physics Faculty',
    downloadsCount: 890,
    isFree: true,
    tags: ['Physics', 'A-Level', 'Newton', 'Mechanics'],
    description: 'Detailed analysis of Newton’s three laws of motion, momentum conservation, friction dynamics, and circular motion vectors.',
    content: `# Newton's Laws & Classical Mechanics (A-Level Physics)
Droz Physics Faculty

## 1. Newton's First Law (Law of Inertia)
An object remains in a state of rest or continues in uniform motion in a straight line unless acted upon by a resultant external force.

## 2. Newton's Second Law
The rate of change of momentum of an object is directly proportional to the applied net force and takes place in the direction of the force:
F = dp/dt = d(mv)/dt = m * a (for constant mass m).

## 3. Newton's Third Law
For every action force exerted on a body, there is an equal and opposite reaction force exerted on the initiating body:
F_AB = - F_BA.`
  },
  {
    id: 'note-cs-basics',
    title: 'Microsoft Word & Professional Document Formatting',
    subject: 'Computer Studies',
    level: 'Form 1–4',
    fileType: 'DOCX',
    fileSize: '2.2 MB',
    publishedDate: '3 Apr 2026',
    author: 'Droz Computer Academy',
    downloadsCount: 1670,
    isFree: true,
    tags: ['Computer', 'Word', 'Typing', 'Formatting'],
    description: 'Practical guide to margins, font hierarchy, line spacing, headers/footers, bullet lists, page numbers, and professional table design.',
    content: `# Microsoft Word & Professional Document Formatting
Droz Computer Academy Practical Training Series

## 1. Getting Started with Microsoft Word
Microsoft Word is a word processing application used worldwide for creating letters, resumes, official reports, academic essays, and invoices.

### Essential Interface Elements:
1. Quick Access Toolbar: Save (Ctrl+S), Undo (Ctrl+Z), Redo (Ctrl+Y).
2. The Ribbon: Divided into tabs (Home, Insert, Page Layout, References, View).
3. Document Canvas & Status Bar: Shows page count, word count, and zoom level.

## 2. Essential Keyboard Shortcuts:
- Ctrl + N: New document
- Ctrl + O: Open document
- Ctrl + S: Save file
- Ctrl + P: Print preview & print dialog
- Ctrl + B: Bold text
- Ctrl + I: Italicize text
- Ctrl + U: Underline text
- Ctrl + A: Select entire document
- Ctrl + F: Find text

## 3. Formatting Standards for Academic & Official Papers:
- Margins: Standard 1 inch (2.54 cm) on all four sides.
- Font: Times New Roman 12pt or Calibri 11pt.
- Line Spacing: 1.15 to 1.5 lines with 6pt space after paragraphs.`
  },
  {
    id: 'note-hist-std7',
    title: 'East African History & Early Trade Routes',
    subject: 'History',
    level: 'Standard 7',
    fileType: 'PDF',
    fileSize: '1.3 MB',
    publishedDate: '1 Apr 2026',
    author: 'Social Studies Unit',
    downloadsCount: 1120,
    isFree: true,
    tags: ['History', 'Trade', 'East Africa', 'Standard 7'],
    description: 'Indian Ocean trade, caravan routes, trading centers of Kilwa and Bagamoyo, and cultural interactions.',
    content: `# East African History & Early Trade Routes (Standard 7)
Social Studies Department

## 1. The Indian Ocean Trade
For centuries before European colonization, East African coastal settlements traded actively with merchants from Arabia, Persia, India, and China.
Monsoon winds facilitated sea travel:
- Northeast Monsoon (November - March) brought ships to the East African coast.
- Southwest Monsoon (April - October) carried traders back home to Asia.`
  },
  {
    id: 'note-geo-olevel',
    title: 'Climate Change, Weather Elements & Meteorology',
    subject: 'Geography',
    level: 'O-Level',
    fileType: 'PDF',
    fileSize: '2.8 MB',
    publishedDate: '28 Mar 2026',
    author: 'Droz Geography Department',
    downloadsCount: 940,
    isFree: true,
    tags: ['Geography', 'Climate', 'Weather', 'Form 3'],
    description: 'Weather recording instruments, atmospheric pressure, rainfall types, greenhouse effect, and East African climate patterns.',
    content: `# Climate Change, Weather Elements & Meteorology (O-Level Geography)
Droz Geography Department

## 1. Weather vs Climate
- Weather is the atmospheric condition of a specific place at a specific time (hours to days).
- Climate is the average weather pattern of an area observed over a long duration (at least 30-35 years).`
  },
  {
    id: 'note-kisw-alevel',
    title: 'Tathmini ya Fasihi ya Kiswahili na Ushairi',
    subject: 'Kiswahili',
    level: 'A-Level',
    fileType: 'PDF',
    fileSize: '2.3 MB',
    publishedDate: '25 Mar 2026',
    author: 'Idara ya Kiswahili',
    downloadsCount: 1540,
    isFree: true,
    tags: ['Kiswahili', 'Fasihi', 'Ushairi', 'Form 5-6'],
    description: 'Misingi ya ushairi wa jadi na wa kisasa, bahari za mashairi, vina, mizani, na uchambuzi wa tamthilia na riwaya teule.',
    content: `# Tathmini ya Fasihi ya Kiswahili na Ushairi (A-Level)
Idara ya Kiswahili - Droz Learning

## 1. Maana ya Ushairi
Ushairi ni sanaa ya lugha inayotumia maneno yenye mpangilio maalum wa sauti, mahadhi, na hisia nzito ili kueleza mawazo au ujumbe fulani kuhusu maisha.

## 2. Istilahi Muhimu katika Ushairi:
- Ubeti: Kifungu cha mistari kadhaa kinachounda sehemu moja ya shairi.
- Mshororo: Mstari mmoja ndani ya ubeti.
- Vina: Silabi zenye sauti inayofanana au kurudiarudia mwishoni mwa vipande vya mistari.
- Mizani: Idadi ya silabi zinazopimika katika kila mshororo.`
  }
];

export const INITIAL_LIVE_CLASSES: LiveClass[] = [
  {
    id: 'live-cs-01',
    title: 'Computer Basics: Introduction to Windows & File Systems',
    courseTitle: 'Droz Computer Academy',
    instructor: 'Ivan John Mwalongo',
    date: 'Today',
    startTime: '10:00 AM',
    endTime: '12:00 PM',
    provider: 'Google Meet',
    meetingUrl: 'https://meet.google.com/dro-zcom-aca',
    status: 'scheduled',
    requiresPaidEntitlement: true,
    packageId: 'pkg-1-month'
  },
  {
    id: 'live-math-02',
    title: 'Mathematics Revision: Linear Equations & Graphs',
    courseTitle: 'Form 1 Mathematics',
    instructor: 'Ms. Sarah Kessy',
    date: 'Tomorrow',
    startTime: '02:00 PM',
    endTime: '04:00 PM',
    provider: 'Google Meet',
    meetingUrl: 'https://meet.google.com/dro-zmat-rev',
    status: 'scheduled',
    requiresPaidEntitlement: false
  },
  {
    id: 'live-eng-03',
    title: 'English Literature: Poetry Analysis Masterclass',
    courseTitle: 'O-Level English',
    instructor: 'Mr. David Mrema',
    date: 'Friday',
    startTime: '10:00 AM',
    endTime: '12:00 PM',
    provider: 'Google Meet',
    meetingUrl: 'https://meet.google.com/dro-zeng-mas',
    status: 'scheduled',
    requiresPaidEntitlement: false
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-math-f1',
    title: 'Mathematics - Form 1',
    subject: 'Mathematics',
    level: 'Form 1',
    totalLessons: 8,
    completedLessons: 3,
    thumbnail: '📐',
    instructor: 'Ms. Sarah Kessy',
    progressPercent: 38
  },
  {
    id: 'course-cs-academy',
    title: 'Computer Basics & Digital Skills',
    subject: 'Computer Academy',
    level: 'Beginner',
    totalLessons: 10,
    completedLessons: 4,
    thumbnail: '💻',
    instructor: 'Ivan John Mwalongo',
    progressPercent: 40
  },
  {
    id: 'course-bio-f3',
    title: 'Biology - Cell Structure & Digestion',
    subject: 'Biology',
    level: 'Form 3',
    totalLessons: 12,
    completedLessons: 3,
    thumbnail: '🔬',
    instructor: 'Dr. Joseph Massawe',
    progressPercent: 25
  },
  {
    id: 'course-eng-olevel',
    title: 'English Language & Literary Devices',
    subject: 'English',
    level: 'O-Level',
    totalLessons: 10,
    completedLessons: 2,
    thumbnail: '📚',
    instructor: 'Mr. David Mrema',
    progressPercent: 20
  }
];

export const INITIAL_PAYMENTS: PaymentTransaction[] = [
  {
    id: 'tx-001',
    referenceNumber: 'DROZ-CRDB-26A1-9281',
    userId: 'usr-aisha-002',
    userName: 'Aisha Juma',
    packageId: 'pkg-3-month',
    packageName: '3 Months Training',
    amount: 120000,
    status: 'pending_verification',
    paymentMethod: 'Bank Transfer',
    bankTransactionRef: 'CRDB-TZS-8910245',
    createdAt: '2026-04-12 09:30'
  },
  {
    id: 'tx-002',
    referenceNumber: 'DROZ-CRDB-26A1-8842',
    userId: 'usr-mohamed-003',
    userName: 'Mohamed Hassan',
    packageId: 'pkg-1-month',
    packageName: '1 Month Training',
    amount: 40000,
    status: 'verified',
    paymentMethod: 'SimBanking',
    bankTransactionRef: 'CRDB-MB-771923',
    createdAt: '2026-04-11 14:15',
    verifiedAt: '2026-04-11 15:00',
    verifiedBy: 'Ivan John Mwalongo'
  },
  {
    id: 'tx-003',
    referenceNumber: 'DROZ-CRDB-26A1-7391',
    userId: 'usr-fatuma-004',
    userName: 'Fatuma Ally',
    packageId: 'pkg-6-month',
    packageName: '6 Months Training',
    amount: 240000,
    status: 'verified',
    paymentMethod: 'CRDB Wakala',
    bankTransactionRef: 'WAKALA-DSM-99218',
    createdAt: '2026-04-10 11:20',
    verifiedAt: '2026-04-10 12:10',
    verifiedBy: 'Ivan John Mwalongo'
  },
  {
    id: 'tx-004',
    referenceNumber: 'DROZ-CRDB-26A1-6540',
    userId: 'usr-steven-005',
    userName: 'Steven Magesa',
    packageId: 'pkg-3-month',
    packageName: '3 Months Training',
    amount: 120000,
    status: 'pending_verification',
    paymentMethod: 'Bank Transfer',
    bankTransactionRef: 'CRDB-TRF-44102',
    createdAt: '2026-04-09 16:45'
  }
];

export const INITIAL_ENTITLEMENTS: CourseEntitlement[] = [
  {
    id: 'ent-001',
    userId: 'usr-juma-001',
    packageId: 'pkg-3-month',
    status: 'active',
    grantedAt: '2026-04-01T00:00:00Z',
    expiresAt: '2026-07-01T00:00:00Z',
    verifiedTransactionId: 'tx-verified-juma'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New note available',
    message: 'Chemistry Form 2: Atomic Structure has been uploaded.',
    type: 'notes',
    timestamp: '2m ago',
    read: false
  },
  {
    id: 'notif-2',
    title: 'Payment verified',
    message: 'Your payment for Computer Academy (3 Months) has been confirmed.',
    type: 'payment',
    timestamp: '1h ago',
    read: false
  },
  {
    id: 'notif-3',
    title: 'Live class reminder',
    message: 'Computer Basics class starts in 30 minutes on Google Meet.',
    type: 'live_class',
    timestamp: '2h ago',
    read: true
  },
  {
    id: 'notif-4',
    title: 'Weekly goal achieved',
    message: 'Great job! You have reached 3 hours of your 5-hour study target.',
    type: 'reminder',
    timestamp: '1d ago',
    read: true
  }
];

export const INITIAL_WELLNESS_ARTICLES: WellnessArticle[] = [
  {
    id: 'well-1',
    title: 'Affordable Brain Foods for Tanzanian Students',
    category: 'Nutrition',
    budget: 'Affordable / Low-Cost',
    summary: 'Nutritious local staples like maharage (beans), dagaa, spinach, and avocados to sustain mental clarity without high expenses.',
    content: `Studying effectively requires steady glucose and essential micro-nutrients. You do not need expensive imported supplements:
1. Maharage (Beans) & Dengu (Lentils): Excellent plant proteins and complex carbohydrates for sustained focus.
2. Dagaa wa Ziwa: Packed with omega-3 fatty acids, calcium, and phosphorus for brain health.
3. Mchicha & Sukuma Wiki: Abundant iron and vitamin K to maintain high oxygen levels in your blood during exam study.
4. Parachichi (Avocado): Healthy monounsaturated fats that stabilize energy levels.`
  },
  {
    id: 'well-2',
    title: 'Quick School & College Day Breakfast',
    category: 'Breakfast Ideas',
    preparationTime: '15 mins',
    budget: 'Affordable / Low-Cost',
    ingredients: ['Uji wa lishe (millet/sorghum porridge)', 'Peanuts or ground sesame', 'Boiled egg or banana'],
    steps: [
      'Boil water and stir lishe flour smoothly without lumps.',
      'Simmer for 8–10 minutes on moderate heat.',
      'Pair with a boiled egg or a ripe banana for immediate and long-lasting energy.'
    ],
    summary: 'A warm, highly digestible morning routine that keeps hunger away through morning lectures.',
    content: 'Skipping breakfast causes blood sugar drops that impair working memory. This traditional porridge combined with clean protein provides the ideal low-cost fuel for academic success.'
  },
  {
    id: 'well-3',
    title: 'Hydration & Study Breaks: The 50/10 Rule',
    category: 'Study Habits',
    budget: 'Affordable / Low-Cost',
    summary: 'Why drinking clean water and taking 10-minute breaks every 50 minutes prevents mental fatigue.',
    content: `Even mild dehydration (1–2%) decreases cognitive alertness and causes headaches.
- Keep a clean refillable water bottle at your study desk.
- Follow the 50/10 rule: 50 minutes of deep focus, followed by 10 minutes away from screens.
- Stretch your neck, shoulders, and eyes to prevent digital eye strain.`
  }
];
