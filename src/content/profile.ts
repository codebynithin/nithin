/**
 * Profile content migrated from the previous portfolio (src/data/portfolio-page.data.ts,
 * the live codebynithin.com page, and the published resume PDF). Do not add facts here
 * that are not in those sources.
 */

export const profile = {
  name: 'Nithin V',
  positioning: 'Tech Lead / Solution Architect',
  currentRole: 'UI Team Lead',
  currentCompany: 'Sorice Solutions',
  yearsOfExperience: '13+',
  location: 'Ernakulam, Kerala, India',
  availability: 'Available for new projects',
  email: 'mails2nithin@gmail.com',
  phone: { display: '+91 94963 34758', href: 'tel:+919496334758' },
  website: 'https://codebynithin.com',
  resume: '/downloads/resume-nithin-v.pdf',
  social: {
    github: 'https://github.com/codebynithin',
    linkedin: 'https://www.linkedin.com/in/codebynithin/',
  },
} as const;

export const introduction =
  'I lead UI engineering and have spent more than 13 years building web and mobile products end to end, from interfaces and services to delivery pipelines, for e-commerce, logistics, healthcare, legal tech, and hospitality.';

/** Biography paragraphs (from the About section of the previous site, lightly edited). */
export const biography = [
  "I'm Nithin V, a UI Team Lead and full-stack developer with over 13 years of hands-on experience. I currently lead UI engineering at Sorice Solutions in Ernakulam, Kerala.",
  'My work spans web interfaces, mobile apps, scalable backend systems, and design thinking. I care about the full shape of software: experience, performance, maintainability, and business impact.',
] as const;

/** Principles derived from the responsibilities described in the experience history. */
export const approach = [
  {
    title: 'Architecture first',
    body: 'Owning end-to-end UI architecture for complex, multi-tenant platforms, and making the technical decisions that keep them scalable.',
  },
  {
    title: 'Leading and mentoring',
    body: 'Leading a UI team, mentoring developers, and delivering enterprise-grade solutions together.',
  },
  {
    title: 'Full lifecycle ownership',
    body: 'Carrying work from design to deployment, a habit built across years of client projects, design work, and enterprise delivery.',
  },
] as const;

/** Headline figures as published on the previous site. */
export const stats = [
  { value: '13+', label: 'Years of experience' },
  { value: '50+', label: 'Projects delivered' },
  { value: '15+', label: 'Technologies mastered' },
] as const;

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  start: number;
  end: number | null;
  summary: string;
  stack: string[];
  projectSlugs: string[];
  recognition?: {
    title: string;
    description: string;
    image: { src: string; webp: string; width: number; height: number; alt: string };
  };
}

export const experience: ExperienceEntry[] = [
  {
    id: 'sorice-ui-team-lead',
    role: 'UI Team Lead',
    company: 'Sorice Solutions',
    period: '2025 – Present',
    start: 2025,
    end: null,
    summary:
      'Leading a UI team in the healthcare domain: driving technical decisions, architecting scalable MEAN stack applications, mentoring developers, and delivering enterprise-grade solutions.',
    stack: ['Angular', 'NativeScript', 'NestJS', 'Node.js', 'Kubernetes', 'Azure'],
    projectSlugs: [],
    recognition: {
      title: 'Certificate of Recognition',
      description:
        'Awarded by the CEO for outstanding performance, dedication, and positive impact, recognising consistent work above and beyond the role.',
      image: {
        src: '/images/certificate-of-recognition.png',
        webp: '/images/optimized/certificate-of-recognition-1200.webp',
        width: 1200,
        height: 848,
        alt: 'Certificate of Recognition awarded to Nithin V by Sorice Solutions leadership',
      },
    },
  },
  {
    id: 'sorice-senior-software-engineer',
    role: 'Senior Software Engineer',
    company: 'Sorice Solutions',
    period: '2020 – 2024',
    start: 2020,
    end: 2024,
    summary:
      'Built scalable MEAN stack healthcare applications used by thousands of medical professionals, including the end-to-end UI architecture of the 4medica client portal and the UI development of 4Health.',
    stack: ['Angular', 'NativeScript', 'NestJS', 'Node.js', 'Kubernetes', 'Azure'],
    projectSlugs: ['4medica-portal', '4health'],
  },
  {
    id: 'skyonn-wipro',
    role: 'Senior Software Engineer',
    company: 'SkyOnn Technologies / Wipro',
    period: '2016 – 2020',
    start: 2016,
    end: 2020,
    summary:
      'Delivered UI work as a Wipro contract engineer on globally deployed enterprise products, building performant, cross-browser interfaces serving millions of users worldwide.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Grunt', 'Ajax', 'Jenkins', 'Git', 'Azure', 'RequireJS'],
    projectSlugs: ['philips-store-for-business', 'dubai-trade'],
  },
  {
    id: 'lsg-technologies',
    role: 'Senior Software Engineer',
    company: 'LSG Technologies',
    period: '2012 – 2016',
    start: 2012,
    end: 2016,
    summary:
      'Over four years, owned the full UI lifecycle, from design to deployment, across multiple client projects. Delivered responsive websites, interactive UIs, and branded digital assets.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'jQuery', 'Adobe tools'],
    projectSlugs: ['review-my-legal-bill', 'beach-plum-villa'],
  },
  {
    id: 'geojit-technologies',
    role: 'Web / Graphic Designer',
    company: 'Geojit Technologies Pvt. Ltd.',
    period: '2011 – 2012',
    start: 2011,
    end: 2012,
    summary:
      "Designed and delivered digital and print assets (websites, Flash animations, Flex UIs, and branded brochures) for one of India's leading financial services technology companies, building a strong foundation in visual communication and digital design.",
    stack: ['Flash', 'Flex', 'Web design', 'Print design'],
    projectSlugs: [],
  },
  {
    id: 'geojit-bnp-paribas',
    role: 'Junior Executive',
    company: 'Geojit BNP Paribas Financial Services Ltd.',
    period: '2007 – 2010',
    start: 2007,
    end: 2010,
    summary:
      "Gained early professional experience in back-office operations at one of India's largest retail broking firms, developing discipline, attention to detail, and a strong understanding of business operations.",
    stack: [],
    projectSlugs: [],
  },
];

export interface SkillGroup {
  id: string;
  title: string;
  layer: string;
  description: string;
  items: string[];
}

/**
 * Skills from the previous site's skill categories, tech marquee, and role descriptions,
 * regrouped by architectural layer. Nothing here is new.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    layer: 'Experience layer',
    description: 'Component architecture and application UI for web products.',
    items: [
      'React',
      'Angular',
      'Vue.js',
      'Next.js',
      'TypeScript',
      'JavaScript',
      'Redux',
      'HTML5',
      'CSS3',
      'SASS',
    ],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    layer: 'Service layer',
    description: 'Services and APIs behind MEAN stack and Node.js applications.',
    items: ['Node.js', 'NestJS', 'Express.js', 'GraphQL', 'REST APIs', 'Firebase'],
  },
  {
    id: 'data',
    title: 'Databases',
    layer: 'Data layer',
    description: 'Document and relational stores.',
    items: ['MongoDB', 'PostgreSQL'],
  },
  {
    id: 'mobile',
    title: 'Mobile',
    layer: 'Client platforms',
    description: 'Cross-platform and native-targeted mobile development.',
    items: ['Flutter', 'Dart', 'React Native', 'Expo', 'NativeScript', 'iOS', 'Android'],
  },
  {
    id: 'delivery',
    title: 'Cloud & delivery',
    layer: 'Platform & delivery',
    description: 'Containers, cloud, and build pipelines used to ship.',
    items: ['Docker', 'Kubernetes', 'Azure', 'AWS', 'CI/CD', 'Jenkins', 'Git', 'Grunt'],
  },
  {
    id: 'design',
    title: 'Design',
    layer: 'Product design',
    description: 'UX and visual design, from wireframes to brand assets.',
    items: ['UX Design', 'Figma', 'Adobe XD', 'Photoshop', 'Illustrator'],
  },
];

export const leadershipCapabilities = [
  'End-to-end UI architecture for multi-tenant platforms',
  'Technical decision-making for enterprise applications',
  'Leading and mentoring a UI team',
  'MEAN stack application architecture',
] as const;

/** From the published resume PDF, most recent first. */
export const certifications = [
  {
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10X',
    detail: 'Workshop certificate, December 2026',
  },
  { title: 'Web Designing', issuer: 'Cochin CADD Centre', detail: 'One-year certification course' },
  { title: 'Angular / Vue / Ionic', issuer: 'Udemy', detail: 'Online certification course' },
] as const;

export const education = [
  { title: 'Diploma in Polymer Technology', period: '2003 – 2006', detail: 'Three-year diploma' },
] as const;

export const languages = ['English', 'Malayalam', 'Hindi'] as const;

/** Earlier work shown on a previous version of the site (title and category only). */
export interface ArchiveItem {
  title: string;
  category: 'Website' | 'Logo';
  image: string;
}

export const archive: ArchiveItem[] = [
  { title: 'Translation Creator', category: 'Website', image: 'impex' },
  { title: 'LSG', category: 'Website', image: 'lsg' },
  { title: 'Design Factory Qatar', category: 'Website', image: 'designfactory' },
  { title: 'Vivid', category: 'Website', image: 'vivid' },
  { title: 'UniArk', category: 'Website', image: 'uniark' },
  { title: 'Dekazle', category: 'Website', image: 'dekazledesign' },
  { title: 'Patanjali Divya Yoga', category: 'Website', image: 'patanjali-divya-yoga' },
  { title: 'Its Ella', category: 'Website', image: 'itsella' },
  { title: 'Magrum Holidays', category: 'Website', image: 'magrum-holidays' },
  { title: 'Flip book', category: 'Website', image: 'newsletter' },
  { title: 'Praxiva', category: 'Logo', image: 'praxiva' },
  { title: 'ICT', category: 'Logo', image: 'ict' },
  { title: 'KP Metrix', category: 'Logo', image: 'kp-metrix-logo' },
  { title: 'Panel Partnership', category: 'Logo', image: 'panel-partnership' },
];
