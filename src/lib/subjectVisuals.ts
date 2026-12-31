import type { StudySubject } from './types';

export type SubjectCategory =
  | 'ai'
  | 'math'
  | 'code'
  | 'data'
  | 'cloud'
  | 'network'
  | 'web'
  | 'hardware'
  | 'design'
  | 'wellness'
  | 'general';

export interface SubjectVisual {
  category: SubjectCategory;
  shortLabel: string;
  chipClass: string;
  iconBgClass: string;
  accentHex: string;
}

const CATEGORY_STYLES: Record<SubjectCategory, Omit<SubjectVisual, 'shortLabel'>> = {
  ai: {
    category: 'ai',
    chipClass: 'subject-chip-ai',
    iconBgClass: 'subject-icon-ai',
    accentHex: '#7c3aed',
  },
  math: {
    category: 'math',
    chipClass: 'subject-chip-math',
    iconBgClass: 'subject-icon-math',
    accentHex: '#0369a1',
  },
  code: {
    category: 'code',
    chipClass: 'subject-chip-code',
    iconBgClass: 'subject-icon-code',
    accentHex: '#be123c',
  },
  data: {
    category: 'data',
    chipClass: 'subject-chip-data',
    iconBgClass: 'subject-icon-data',
    accentHex: '#0f766e',
  },
  cloud: {
    category: 'cloud',
    chipClass: 'subject-chip-cloud',
    iconBgClass: 'subject-icon-cloud',
    accentHex: '#1d4ed8',
  },
  network: {
    category: 'network',
    chipClass: 'subject-chip-network',
    iconBgClass: 'subject-icon-network',
    accentHex: '#4338ca',
  },
  web: {
    category: 'web',
    chipClass: 'subject-chip-web',
    iconBgClass: 'subject-icon-web',
    accentHex: '#c2410c',
  },
  hardware: {
    category: 'hardware',
    chipClass: 'subject-chip-hardware',
    iconBgClass: 'subject-icon-hardware',
    accentHex: '#b45309',
  },
  design: {
    category: 'design',
    chipClass: 'subject-chip-design',
    iconBgClass: 'subject-icon-design',
    accentHex: '#a21caf',
  },
  wellness: {
    category: 'wellness',
    chipClass: 'subject-chip-wellness',
    iconBgClass: 'subject-icon-wellness',
    accentHex: '#047857',
  },
  general: {
    category: 'general',
    chipClass: 'subject-chip-general',
    iconBgClass: 'subject-icon-general',
    accentHex: '#475569',
  },
};

function toShortLabel(name: string): string {
  const clean = name.trim();
  const upper = clean.toUpperCase();
  if (upper.includes('LINEAR ALGEBRA')) return 'LACE';
  if (upper.includes('ARTIFICIAL INTELLIGENCE')) return 'AI & ML';
  if (upper.includes('DATABASE MANAGEMENT')) return 'DBMS';
  if (upper.includes('DESIGN AND ANALYSIS OF ALGORITHMS')) return 'DAA';
  if (upper.includes('DATA STRUCTURES')) return 'Data Structures';
  if (upper.includes('DEEP LEARNING')) return 'Deep Learning';
  if (upper.includes('CLOUD INFRASTRUCTURE')) return 'Cloud';
  if (upper.includes('COMPUTER NETWORKS')) return 'Networks & Sec';
  if (upper.includes('COMPUTER ORGANIZATION')) return 'COA';
  if (upper.includes('FRONT END DEVELOPMENT')) return 'Front End Dev';
  if (upper.includes('OBJECT ORIENTED PROGRAMMING')) return 'Java OOP';
  if (upper.includes('OPERATING SYSTEMS')) return 'Operating Systems';
  if (upper.includes('PROBLEM SOLVING THROUGH C')) return 'C Programming';
  if (upper.includes('PYTHON PROGRAMMING')) return 'Python';
  if (upper.includes('DISCRETE MATHEMATICS')) return 'Discrete Math';
  if (upper.includes('MATHEMATICS FOR DATA SCIENCE')) return 'Math for DS';
  if (upper.includes('VEDIC MATHEMATICS')) return 'Vedic Math';
  if (upper.includes('BASIC ELECTRICAL')) return 'Electrical Circuits';
  if (upper.includes('DIGITAL SYSTEM DESIGN')) return 'Digital Design';
  if (upper.includes('EMBEDDED SOFTWARE')) return 'Embedded SW';
  if (upper.includes('EMBEDDED SYSTEM DESIGN')) return 'Embedded & IoT';
  if (upper.includes('FUNDAMENTALS OF IOT')) return 'IoT & Sensors';
  if (upper.includes('COMMUNICATION SKILLS')) return 'Comm Skills';
  if (upper.includes('LANGUAGE SKILLS')) return 'Language Skills';
  if (upper.includes('DESIGN THINKING')) return 'Design Thinking';
  if (upper.includes('DESIGN TOOLS WORKSHOP')) return 'Design Tools';

  const titleCased = clean
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  return titleCased.length > 22 ? `${titleCased.slice(0, 20).trim()}…` : titleCased;
}

export function getSubjectCategory(
  subject: Pick<StudySubject, 'name' | 'code' | 'slug'> | null | undefined
): SubjectCategory {
  if (!subject) return 'general';
  const text = `${subject.name} ${subject.code ?? ''} ${subject.slug}`.toLowerCase();

  if (text.includes('artificial intelligence') || text.includes('deep learning') || text.includes('machine learning')) {
    return 'ai';
  }
  if (text.includes('math') || text.includes('algebra') || text.includes('calculus') || text.includes('discrete') || text.includes('25mt')) {
    return 'math';
  }
  if (text.includes('database') || text.includes('dbms') || text.includes('data science') || text.includes('analytics')) {
    return 'data';
  }
  if (text.includes('cloud')) return 'cloud';
  if (text.includes('network') || text.includes('security')) return 'network';
  if (text.includes('front end') || text.includes('web')) return 'web';
  if (text.includes('electrical') || text.includes('digital system') || text.includes('embedded') || text.includes('iot') || text.includes('organization') || text.includes('25ec')) {
    return 'hardware';
  }
  if (text.includes('yoga') || text.includes('wellness') || text.includes('sport') || text.includes('25sp')) {
    return 'wellness';
  }
  if (text.includes('design') || text.includes('communication') || text.includes('language') || text.includes('25uc') || text.includes('25me')) {
    return 'design';
  }
  if (text.includes('java') || text.includes('python') || text.includes('data structures') || text.includes('algorithm') || text.includes('operating system') || text.includes('problem solving') || text.includes('25sc')) {
    return 'code';
  }
  return 'general';
}

export function getSubjectVisual(
  subject: Pick<StudySubject, 'name' | 'code' | 'slug'> | null | undefined
): SubjectVisual {
  const category = getSubjectCategory(subject);
  const style = CATEGORY_STYLES[category];
  return {
    ...style,
    shortLabel: subject ? toShortLabel(subject.name) : 'Study',
  };
}
