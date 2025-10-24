export interface Skill {
  name: string;
  level: 'Expert' | 'Advanced' | 'Intermediate';
}

export interface Testimonial {
  quote: string;
  authorName: string;
  authorTitle: string;
  authorCompany: string;
  rating: number;
}

export type RateType = 'hourly' | 'monthly';

export interface Rate {
  type: RateType;
  amount: number;
}

export interface Education {
  school: string;
  degree: string;
  field: string;
  startYear: number;
  endYear: number | 'Present';
}

export interface WorkExperience {
  company: string;
  title: string;
  startDate: string; // "YYYY-MM"
  endDate: string; // "YYYY-MM" or "Present"
  description: string;
  isPlatformProject?: boolean;
  projectName?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year: number;
}

export interface Review {
  id: number;
  reviewerName: string;
  reviewerTitle: string;
  reviewerCompany: string;
  projectName: string;
  rating: number; // 1-5
  comment: string;
}

export interface Commitment {
  type: 'weekly' | 'monthly';
  hours: number;
}

export interface Professional {
  id: number;
  name: string;
  headline: string;
  imageUrl: string;
  bio: string;
  email: string;
  phone: string;
  address: string;
  skills: Skill[];
  experienceYears: number;
  commitment: Commitment;
  testimonials?: Testimonial[];
  desiredRate?: Rate;
  education: Education[];
  workHistory: WorkExperience[];
  certifications: Certification[];
  reviews?: Review[];
  referrerId?: number;
}

export interface Company {
  id: number;
  name: string;
  logoUrl: string;
  industry: string;
  description: string;
}

export interface Project {
  id: number;
  title: string;
  company: Company;
  description:string;
  requiredSkills: Skill[];
  duration: string; // e.g., "3-6 months"
  commitment: Commitment;
  offeredRate?: Rate;
  teamMemberIds?: number[];
  isCompleted?: boolean;
  status?: '募集中' | '選考中' | '充足済み';
}

export interface MatchAnalysis {
  matchScore: number;
  summary: string;
  strengths: string[];
  potentialGaps: string[];
}

export type UserRole = 'professional' | 'client';

export interface ClientUser {
  id: number;
  name: string;
  company: Company;
  email: string;
  projectIds: number[];
}

export interface Application {
  id: number;
  projectId: number;
  professionalId: number;
  status: '応募済み' | '面接中' | '内定' | '稼働中' | '不採用';
  appliedDate: string; // YYYY-MM-DD
}

export interface Message {
  id: number;
  conversationId: string; // e.g., `client-1_prof-2`
  senderId: string; // e.g., `client-1` or `prof-2`
  text: string;
  timestamp: string;
}