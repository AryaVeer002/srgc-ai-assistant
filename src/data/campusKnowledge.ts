export type Language = 'hi' | 'en';
export type TopicId = 'Courses' | 'Admissions' | 'Placements' | 'Contact';

export interface CourseGroup {
  school: { en: string; hi: string };
  programs: string[];
  duration: string;
}

export interface AdmissionStep {
  step: string;
  title: { en: string; hi: string };
  detail: { en: string; hi: string };
}

export interface ContactItem {
  label: { en: string; hi: string };
  value: string;
  icon: string;
  href?: string;
}

export interface TopicGuide {
  id: TopicId;
  label: { en: string; hi: string };
  icon: string;
  summary: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  suggestedQuestions: { en: string[]; hi: string[] };
}

export const UI_COPY = {
  hi: {
    greeting: 'Main aapki college sahayak hun',
    idleStatus: '',
    listeningStatus: 'Sun rahi hoon... Shri Ram Group of Colleges ke baare mein apna sawal bolein.',
    thinkingStatus: 'SRGC campus guide mein jaankari dhoondh rahi hoon...',
    placeholder: 'Type your question',
    sendAria: 'Send question',
    micStartAria: 'Start voice question',
    micStopAria: 'Stop listening',
    muteAria: 'Mute voice assistant',
    unmuteAria: 'Unmute voice assistant',
    campusSubtitle: 'Muzaffarnagar • NAAC Grade A++',
    viewGuide: 'Poori jaankari dekhein',
    askMore: 'Isse jude sawal',
    listenAnswer: 'Sunein',
    stopSpeaking: 'Rokein',
    historyLabel: 'Baatcheet',
    historyTitle: 'Aaj ki Baatcheet',
    clearHistory: 'Saaf karein',
    close: 'Band karein',
    noSpeechSupport: 'Is browser mein voice typing uplabdh nahi hai. Kripya neeche apna sawal type karein.',
    micDenied: 'Microphone ki anumati nahi mili. Kripya browser settings mein allow karein ya type karein.',
  },
  en: {
    greeting: 'I am your college assistant',
    idleStatus: '',
    listeningStatus: 'Listening... Speak your question about Shri Ram Group of Colleges.',
    thinkingStatus: 'Checking the SRGC campus guide for you...',
    placeholder: 'Type your question',
    sendAria: 'Send question',
    micStartAria: 'Start voice question',
    micStopAria: 'Stop listening',
    muteAria: 'Mute voice assistant',
    unmuteAria: 'Unmute voice assistant',
    campusSubtitle: 'Muzaffarnagar • NAAC Grade A++',
    viewGuide: 'Open full guide',
    askMore: 'Ask a follow-up',
    listenAnswer: 'Listen',
    stopSpeaking: 'Stop',
    historyLabel: 'History',
    historyTitle: 'Recent Questions',
    clearHistory: 'Clear',
    close: 'Close',
    noSpeechSupport: 'Voice input is not supported in this browser. Please type your question below.',
    micDenied: 'Microphone access was denied. Please allow access in your browser settings or type below.',
  },
};

export const TOPIC_GUIDES: Record<TopicId, TopicGuide> = {
  Courses: {
    id: 'Courses',
    label: { en: 'Courses', hi: 'Courses' },
    icon: 'school',
    summary: {
      en: 'SRGC offers B.Tech, M.Tech, MBA, MCA, BBA, BCA, B.Pharm, D.Pharm, Polytechnic, and Law programs.',
      hi: 'SRGC mein B.Tech, M.Tech, MBA, MCA, BBA, BCA, B.Pharm, D.Pharm, Polytechnic aur Law courses uplabdh hain.',
    },
    subtitle: {
      en: 'Undergraduate, postgraduate, and diploma programs across multiple disciplines.',
      hi: 'Engineering, Management, Pharmacy, Law aur Education ke mukhya programs.',
    },
    suggestedQuestions: {
      en: [
        'Which B.Tech specializations are available?',
        'Tell me about MBA and MCA programs.',
        'Is hostel facility available for students?',
      ],
      hi: [
        'B.Tech mein kaun si branches hain?',
        'MBA aur BCA ki details batayein.',
        'Kya campus mein hostel ki suvidha hai?',
      ],
    },
  },
  Admissions: {
    id: 'Admissions',
    label: { en: 'Admissions', hi: 'Admissions' },
    icon: 'how_to_reg',
    summary: {
      en: 'Admissions are open for 2026–27! Visit the Admission Cell in Academic Block A or apply online.',
      hi: '2026–27 admissions shuru hain! Academic Block A ke Admission Cell mein milein ya online apply karein.',
    },
    subtitle: {
      en: 'Simple four-step admission workflow for the 2026–27 academic session.',
      hi: '2026–27 session mein admission lene ki asaan 4-step prakriya.',
    },
    suggestedQuestions: {
      en: [
        'What documents are required for admission?',
        'Are scholarships available at SRGC?',
        'What are the Admission Cell timings?',
      ],
      hi: [
        'Admission ke liye kaun se documents chahiye?',
        'Kya scholarship uplabdh hai?',
        'Admission Cell kis samay khula rehta hai?',
      ],
    },
  },
  Placements: {
    id: 'Placements',
    label: { en: 'Placements', hi: 'Placements' },
    icon: 'work',
    summary: {
      en: 'Our Training & Placement Cell connects students with 180+ recruiters across IT, Core, and Management.',
      hi: 'Hamara Training & Placement Cell 180+ recruiters ke saath IT, Core aur Management sector mein placement dilata hai.',
    },
    subtitle: {
      en: 'Dedicated career training, industry drives, and placement readiness.',
      hi: 'Career guidance, mock interviews aur campus placement drives.',
    },
    suggestedQuestions: {
      en: [
        'Which companies visit SRGC for placements?',
        'How does the Training & Placement Cell prepare students?',
        'Are internships offered before final year?',
      ],
      hi: [
        'Placement ke liye kaun si companies aati hain?',
        'Placement Cell students ko kaise taiyar karta hai?',
        'Kya internships ki madad milti hai?',
      ],
    },
  },
  Contact: {
    id: 'Contact',
    label: { en: 'Contact', hi: 'Contact' },
    icon: 'call',
    summary: {
      en: 'Shri Ram Group of Colleges, Parikrama Marg, Muzaffarnagar (UP) • Helpline: +91-131-2620400',
      hi: 'Shri Ram Group of Colleges, Parikrama Marg, Muzaffarnagar (UP) • Helpline: +91-131-2620400',
    },
    subtitle: {
      en: 'Campus address, helpline desk, email support, and visiting hours.',
      hi: 'Campus ka pata, helpline number, email aur milne ka samay.',
    },
    suggestedQuestions: {
      en: [
        'Where is SRGC located in Muzaffarnagar?',
        'Is college bus transport available?',
        'What are the campus visiting hours?',
      ],
      hi: [
        'SRGC Muzaffarnagar mein kahan sthit hai?',
        'Kya college bus ki suvidha uplabdh hai?',
        'Campus visit karne ka samay kya hai?',
      ],
    },
  },
};

export const COURSE_GROUPS: CourseGroup[] = [
  {
    school: { en: 'Engineering & Technology', hi: 'Engineering & Technology' },
    programs: ['B.Tech (CSE, AI & ML, Data Science, ECE, ME, CE)', 'M.Tech', 'Polytechnic Diploma'],
    duration: '3–4 Years',
  },
  {
    school: { en: 'Management & Computer Apps', hi: 'Management & Computer Apps' },
    programs: ['MBA', 'MCA', 'BBA', 'BCA'],
    duration: '2–3 Years',
  },
  {
    school: { en: 'Pharmacy', hi: 'Pharmacy' },
    programs: ['B.Pharm', 'D.Pharm'],
    duration: '2–4 Years',
  },
  {
    school: { en: 'Law', hi: 'Law' },
    programs: ['LL.B', 'B.A. LL.B (Integrated)'],
    duration: '3–5 Years',
  },
  {
    school: { en: 'Education, Sciences & Arts', hi: 'Education, Sciences & Arts' },
    programs: ['B.Ed', 'M.Ed', 'B.Com', 'B.Sc', 'B.A.', 'MJMC', 'BFA'],
    duration: '2–4 Years',
  },
];

export const ADMISSION_STEPS: AdmissionStep[] = [
  {
    step: '01',
    title: { en: 'Choose Your Program', hi: 'Apna Course Chunein' },
    detail: {
      en: 'Review eligibility criteria for Engineering, Management, Pharmacy, Law, or Undergraduate programs.',
      hi: 'Engineering, Management, Pharmacy, Law ya UG courses ki eligibility check karein.',
    },
  },
  {
    step: '02',
    title: { en: 'Counseling & Application', hi: 'Counseling aur Form' },
    detail: {
      en: 'Visit the Admission Cell at Academic Block A (Ground Floor) or submit your inquiry online.',
      hi: 'Academic Block A ke Admission Cell mein milein ya online aavedan karein.',
    },
  },
  {
    step: '03',
    title: { en: 'Document Verification', hi: 'Document Verification' },
    detail: {
      en: 'Bring Class 10 & 12 marksheets, transfer certificate, ID proof, and passport-size photographs.',
      hi: '10th/12th marksheet, TC, ID proof aur passport size photo saath laayein.',
    },
  },
  {
    step: '04',
    title: { en: 'Scholarship & Enrollment', hi: 'Scholarship aur Admission' },
    detail: {
      en: 'Explore merit scholarships and UP Government scholarship guidance before confirming your seat.',
      hi: 'Seat confirm karne se pehle merit aur UP Govt scholarship ki jaankari lein.',
    },
  },
];

export const PLACEMENT_HIGHLIGHTS = [
  { label: { en: 'Recruiting Partners', hi: 'Recruiting Partners' }, value: '180+' },
  { label: { en: 'Core Sectors', hi: 'Sectors' }, value: 'IT, Core, Pharma, Finance' },
  { label: { en: 'Preparation', hi: 'Taiyari' }, value: 'Aptitude & Mock Interviews' },
];

export const TOP_RECRUITERS = [
  'TCS',
  'Infosys',
  'Wipro',
  'Tech Mahindra',
  'HCL',
  'Capgemini',
  'ICICI Bank',
  'HDFC Bank',
  'Cipla',
];

export const CONTACT_ITEMS: ContactItem[] = [
  {
    label: { en: 'Campus Address', hi: 'Campus ka Pata' },
    value: 'Shri Ram Group of Colleges, Parikrama Marg, Muzaffarnagar, UP – 251001',
    icon: 'location_on',
  },
  {
    label: { en: 'Helpline Phone', hi: 'Helpline Number' },
    value: '+91-131-2620400',
    icon: 'call',
    href: 'tel:+911312620400',
  },
  {
    label: { en: 'Email Support', hi: 'Email' },
    value: 'info@srgcmzn.com',
    icon: 'mail',
    href: 'mailto:info@srgcmzn.com',
  },
  {
    label: { en: 'Office Hours', hi: 'Khulne ka Samay' },
    value: 'Monday – Saturday, 9:00 AM – 5:00 PM',
    icon: 'schedule',
  },
  {
    label: { en: 'Admission Desk', hi: 'Admission Cell' },
    value: 'Academic Block A, Ground Floor',
    icon: 'apartment',
  },
];

export const TOPIC_ORDER: TopicId[] = ['Courses', 'Admissions', 'Placements', 'Contact'];

export interface CampusGuideMatch {
  answer: string;
  topic?: TopicId;
}

const GUIDE_ENTRIES: Array<{
  keywords: string[];
  topic?: TopicId;
  answer: { en: string; hi: string };
}> = [
  {
    keywords: ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'hii', 'pranam'],
    answer: {
      en: 'Hello! I am SRGC Sahayak. Ask me about courses, admissions, placements, hostels, transport, scholarships, or contact details.',
      hi: 'Namaste! Main SRGC Sahayak hoon. Aap mujhse courses, admissions, placements, hostel, bus, scholarship ya contact details pooch sakte hain.',
    },
  },
  {
    keywords: ['course', 'courses', 'btech', 'b.tech', 'mtech', 'mba', 'mca', 'bba', 'bca', 'pharm', 'llb', 'law', 'polytechnic', 'diploma', 'bed', 'b.ed', 'degree', 'program', 'branch', 'padhai', 'kya padhate'],
    topic: 'Courses',
    answer: {
      en: 'SRGC offers B.Tech (CSE, AI & ML, Data Science, ECE, ME, CE), M.Tech, Polytechnic Diploma, MBA, MCA, BBA, BCA, B.Pharm, D.Pharm, LL.B, B.A. LL.B, B.Ed, B.Com, B.Sc, B.A., MJMC, and BFA.',
      hi: 'SRGC mein B.Tech (CSE, AI & ML, Data Science, ECE, ME, CE), M.Tech, Polytechnic, MBA, MCA, BBA, BCA, B.Pharm, D.Pharm, LL.B, B.A. LL.B, B.Ed, B.Com, B.Sc, B.A., MJMC aur BFA courses uplabdh hain.',
    },
  },
  {
    keywords: ['admission', 'apply', 'enroll', 'eligibility', 'document', 'form', 'seat', 'join', 'dakhila', 'process', 'fee', 'fees', 'kitni'],
    topic: 'Admissions',
    answer: {
      en: 'Admissions are open for 2026–27 at the Admission Cell, Academic Block A (Ground Floor). Bring your Class 10 & 12 marksheets, TC, ID proof, and photos. For exact program fees, call +91-131-2620400.',
      hi: '2026–27 admissions shuru hain! Academic Block A ke Admission Cell mein 10th/12th marksheet, TC, ID proof aur photos ke saath milein. Exact fees ke liye +91-131-2620400 par call karein.',
    },
  },
  {
    keywords: ['placement', 'job', 'package', 'company', 'companies', 'recruiter', 'salary', 'internship', 'career', 'naukri', 'tcs', 'infosys', 'wipro'],
    topic: 'Placements',
    answer: {
      en: 'The Training & Placement Cell connects students with 180+ recruiters including TCS, Infosys, Wipro, Tech Mahindra, HCL, Capgemini, ICICI Bank, HDFC Bank, and Cipla, alongside aptitude and interview training.',
      hi: 'Training & Placement Cell 180+ recruiters jaise TCS, Infosys, Wipro, Tech Mahindra, HCL, Capgemini, ICICI Bank, HDFC Bank aur Cipla ke saath placement drives, aptitude aur mock interviews karata hai.',
    },
  },
  {
    keywords: ['hostel', 'room', 'mess', 'stay', 'accommodation', 'boys hostel', 'girls hostel', 'rehna'],
    answer: {
      en: 'Yes, SRGC provides separate Boys and Girls hostels on campus with mess facilities, Wi-Fi connectivity, and campus security. Contact the Admission Cell for current hostel charges and availability.',
      hi: 'Ji haan, SRGC mein ladke aur ladkiyon ke liye alag hostel, mess, Wi-Fi aur security ki suvidha uplabdh hai. Fees aur seat availability ke liye Admission Cell se sampark karein.',
    },
  },
  {
    keywords: ['bus', 'transport', 'conveyance', 'route', 'vehicle', 'aane jane'],
    topic: 'Contact',
    answer: {
      en: 'SRGC operates a college bus fleet covering Muzaffarnagar and nearby towns for daily commuters. Call +91-131-2620400 for exact route timings.',
      hi: 'SRGC ki college bus suvidha Muzaffarnagar aur aas-paas ke shehron se students ke liye uplabdh hai. Route aur timing ke liye +91-131-2620400 par sampark karein.',
    },
  },
  {
    keywords: ['scholarship', 'financial', 'discount', 'merit', 'up government'],
    topic: 'Admissions',
    answer: {
      en: 'SRGC offers merit scholarships for high-scoring students and guides eligible candidates through UP Government scholarship schemes during admission.',
      hi: 'SRGC mein acche marks wale students ke liye merit scholarship aur UP Government scholarship schemes ka guidance uplabdh hai.',
    },
  },
  {
    keywords: ['library', 'lab', 'wifi', 'sports', 'canteen', 'cafeteria', 'facility', 'facilities', 'auditorium', 'campus', 'suvidha'],
    answer: {
      en: 'The campus features a Central Library, Computer & Innovation Labs, Wi-Fi access, Sports Complex, Cafeteria, Medical Room, Auditorium, Hostels, and Bus Transport.',
      hi: 'Campus mein Central Library, Computer & Innovation Labs, Wi-Fi, Sports Complex, Cafeteria, Medical Room, Auditorium, Hostel aur Bus ki suvidha uplabdh hai.',
    },
  },
  {
    keywords: ['contact', 'phone', 'number', 'call', 'email', 'address', 'location', 'where', 'map', 'timing', 'time', 'open', 'kahan', 'pata', 'samay', 'helpline'],
    topic: 'Contact',
    answer: {
      en: 'Shri Ram Group of Colleges is located at Parikrama Marg, Muzaffarnagar, UP – 251001. Helpline: +91-131-2620400 | Email: info@srgcmzn.com | Hours: Mon–Sat, 9:00 AM – 5:00 PM.',
      hi: 'Pata: Shri Ram Group of Colleges, Parikrama Marg, Muzaffarnagar, UP – 251001. Helpline: +91-131-2620400 | Email: info@srgcmzn.com | Samay: Somvar–Shanivar, 9:00 AM – 5:00 PM.',
    },
  },
];

export function matchLocalCampusGuide(
  rawQuery: string,
  language: Language
): CampusGuideMatch | null {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return null;

  for (const entry of GUIDE_ENTRIES) {
    if (entry.keywords.some((kw) => q.includes(kw))) {
      return {
        answer: entry.answer[language],
        topic: entry.topic,
      };
    }
  }
  return null;
}
