export interface AcademyPackage {
  id: string;
  name: string;
  durationMonths: number;
  monthlyFee: number;
  totalFee: number;
  popular?: boolean;
  features: string[];
  description: string;
  learningMode: string;
}

export const BASE_MONTHLY_FEE = 40000;

export const DEFAULT_ACADEMY_PACKAGES: AcademyPackage[] = [
  {
    id: 'pkg-1-month',
    name: '1 Month Training',
    durationMonths: 1,
    monthlyFee: BASE_MONTHLY_FEE,
    totalFee: BASE_MONTHLY_FEE * 1, // TZS 40,000
    features: [
      'Windows & Computer Basics',
      'MS Office (Word Essentials)',
      'Internet, Email & Safe Browsing',
      'Basic Graphics & File Management',
      'Downloadable Practice Files',
      'Instructor-guided exercises'
    ],
    description: 'Foundational computer literacy for absolute beginners.',
    learningMode: 'Live Online & Practical Practice'
  },
  {
    id: 'pkg-3-month',
    name: '3 Months Training',
    durationMonths: 3,
    monthlyFee: BASE_MONTHLY_FEE,
    totalFee: BASE_MONTHLY_FEE * 3, // TZS 120,000
    popular: true,
    features: [
      'Full Digital Literacy Curriculum',
      'Word, Excel (Formulas & Data) & PowerPoint',
      'Cybersecurity & Safe File Handling',
      'Live Online Classes via Google Meet',
      'Real Practical Projects & Review',
      '3-Month Learning Satisfaction Guarantee',
      'Certificate of Completion'
    ],
    description: 'Our most popular comprehensive digital skills course for employment & academic productivity.',
    learningMode: 'Live Online + Recorded + Practical Tasks'
  },
  {
    id: 'pkg-6-month',
    name: '6 Months Training',
    durationMonths: 6,
    monthlyFee: BASE_MONTHLY_FEE,
    totalFee: BASE_MONTHLY_FEE * 6, // TZS 240,000
    features: [
      'Advanced Computer & Productivity Skills',
      'Advanced Excel, Data Analysis & Access Basics',
      'Introductory Coding & Web Development',
      'Printing, Hardware & Troubleshooting',
      'Portfolio Projects & Career Support',
      '1-on-1 Mentorship Sessions',
      'Verified Advanced Certificate'
    ],
    description: 'Complete professional tech fluency for careers, business, and higher education.',
    learningMode: 'In-person / Hybrid Live Online'
  }
];

export function calculateCourseFee(months: number, monthlyFee: number = BASE_MONTHLY_FEE): number {
  if (months <= 0) return 0;
  return Math.round(months * monthlyFee);
}

export function formatTZS(amount: number): string {
  return `TZS ${amount.toLocaleString('en-US')}`;
}

export function getPackageById(packageId: string, packages: AcademyPackage[] = DEFAULT_ACADEMY_PACKAGES): AcademyPackage | undefined {
  return packages.find(p => p.id === packageId);
}
