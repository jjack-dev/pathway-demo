// ─────────────────────────────────────────────────────────────────
// RGV Pathways — Type Definitions
// Aligned with Prisma schema (prisma/schema.prisma)
// ─────────────────────────────────────────────────────────────────

// ── Enums ─────────────────────────────────────────────────────────

export type UserRole = 'job_seeker' | 'employer' | 'training_provider' | 'admin';

export type OrgType = 'employer' | 'training_provider' | 'event_facilitator';

export type OrgMemberRole = 'owner' | 'admin' | 'recruiter' | 'manager' | 'poster' | 'member';

export type JobType = 'full_time' | 'part_time' | 'contract' | 'internship' | 'temporary';

export type WorkSetting = 'on_site' | 'hybrid' | 'remote';

export type JobStatus = 'draft' | 'published' | 'closed' | 'archived';

export type SalaryPeriod = 'hourly' | 'yearly';

export type SkillCategory = 'technical' | 'soft' | 'certification' | 'language' | 'tool';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type TrainingMode = 'online' | 'in_person' | 'hybrid';

export type DurationUnit = 'days' | 'weeks' | 'months';

export type TrainingProviderStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type EventCategory = 'networking' | 'career_fair' | 'workshop' | 'seminar' | 'meetup';

export type PathwayStepType = 'foundation' | 'training' | 'job' | 'goal';

export type PathwayStepStatus = 'completed' | 'current' | 'upcoming' | 'goal';

export type UserPathwayStatus = 'active' | 'paused' | 'completed' | 'archived';

export type ApplicationStatus = 'submitted' | 'reviewed' | 'interview' | 'offered' | 'rejected' | 'withdrawn';

export type NotificationType = 'job_match' | 'event' | 'pathway' | 'message' | 'application' | 'system';

export type SavedItemType = 'job' | 'event' | 'training' | 'pathway';

export type PostVisibility = 'public' | 'private' | 'connections';

export type OnboardingStatus = 'required' | 'in_progress' | 'completed' | 'skipped';

// ── Core Entities ─────────────────────────────────────────────────

export interface Profile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  onboardingStatus: OnboardingStatus;
  profileCompletion: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobSeekerProfile {
  profileId: string;
  headline?: string;
  bio?: string;
  locationCity?: string;
  locationState?: string;
  locationZip?: string;
  currentGoal?: string;
  goalSalary?: string;
}

export interface UserPreferences {
  profileId: string;
  preferredCities: string[];
  preferredZips: string[];
  industries: string[];
  goals: string[];
  roleInterests: string[];
}

export interface NotificationSettings {
  profileId: string;
  jobMatches: boolean;
  eventReminders: boolean;
  pathwayUpdates: boolean;
  messages: boolean;
  marketing: boolean;
}


// ── Skills ────────────────────────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description?: string;
  parentId?: string;
}

export interface UserSkill {
  profileId: string;
  skillId: string;
  level: SkillLevel;
  verified: boolean;
  skill?: Skill; // populated via join
}

// ── Experience / Education / Certifications ───────────────────────

export interface Experience {
  id: string;
  profileId: string;
  title: string;
  company: string;
  locationCity?: string;
  locationState?: string;
  startDate?: Date;
  endDate?: Date;
  isCurrent: boolean;
  description?: string;
}

export interface Education {
  id: string;
  profileId: string;
  institution: string;
  degree: string;
  field: string;
  startDate?: Date;
  endDate?: Date;
  isCurrent: boolean;
}

export interface Certification {
  id: string;
  profileId: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expirationDate?: Date;
  credentialId?: string;
}

// ── Organizations ─────────────────────────────────────────────────

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  website?: string;
  industry?: string;
  locationCity?: string;
  locationState?: string;
  locationZip?: string;
  verified: boolean;
  orgTypes: OrgType[];
  enableInAppApplications: boolean;
  trainingProviderStatus?: TrainingProviderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrganizationMember {
  orgId: string;
  profileId: string;
  role: OrgMemberRole;
  createdAt: Date;
}

// ── Jobs ──────────────────────────────────────────────────────────

export interface Job {
  id: string;
  orgId: string;
  createdById: string;
  title: string;
  description: string;
  locationCity?: string;
  locationState?: string;
  locationZip?: string;
  type: JobType;
  workSetting: WorkSetting;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod?: SalaryPeriod;
  salaryCurrency: string;
  status: JobStatus;
  requirements: string[];
  benefits: string[];
  isRemote: boolean;
  applicantCount: number;
  postedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  // Populated via joins
  organization?: Organization;
  skills?: Skill[];
  matchScore?: number;
  isSaved?: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  profileId: string;
  status: ApplicationStatus;
  coverLetter?: string;
  resumeUrl?: string;
  matchScore?: number;
  appliedAt: Date;
  updatedAt: Date;
}

// ── Training Programs ─────────────────────────────────────────────

export interface TrainingProgram {
  id: string;
  orgId: string;
  title: string;
  description: string;
  durationValue: number;
  durationUnit: DurationUnit;
  costAmount: number;
  costCurrency: string;
  isFree: boolean;
  financialAid: boolean;
  mode: TrainingMode;
  image?: string;
  careerOutcome?: string;
  prerequisites: string[];
  curriculum: string[];
  rating?: number;
  enrolled: number;
  completionRate?: number;
  createdAt: Date;
  updatedAt: Date;
  // Populated via joins
  organization?: Organization;
  skills?: Skill[];
}

// ── Events ────────────────────────────────────────────────────────

export interface Event {
  id: string;
  orgId: string;
  title: string;
  description?: string;
  category: EventCategory;
  startAt: Date;
  endAt?: Date;
  timeDisplay?: string;
  venueName?: string;
  address?: string;
  locationCity?: string;
  locationState?: string;
  lat?: number;
  lng?: number;
  isVirtual: boolean;
  virtualUrl?: string;
  image?: string;
  maxAttendees?: number;
  attendeeCount: number;
  createdAt: Date;
  updatedAt: Date;
  // Populated via joins
  organization?: Organization;
  isRSVPd?: boolean;
}

// ── Pathways ──────────────────────────────────────────────────────

export interface PathwayTemplate {
  id: string;
  title: string;
  description?: string;
  targetSalary?: string;
  timelineText?: string;
  openingsCount?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  steps?: PathwayTemplateStep[];
}

export interface PathwayTemplateStep {
  id: string;
  templateId: string;
  orderIndex: number;
  type: PathwayStepType;
  title: string;
  subtitle?: string;
}

export interface UserPathway {
  id: string;
  profileId: string;
  templateId: string;
  status: UserPathwayStatus;
  startedAt: Date;
  updatedAt: Date;
  template?: PathwayTemplate;
  stepProgress?: UserPathwayStepProgress[];
}

export interface UserPathwayStepProgress {
  id: string;
  userPathwayId: string;
  stepTitle: string;
  stepSubtitle?: string;
  orderIndex: number;
  status: PathwayStepStatus;
  completed: boolean;
  completedAt?: Date;
}

// ── Messaging ─────────────────────────────────────────────────────

export interface Conversation {
  id: string;
  participantAId: string;
  participantBId: string;
  createdAt: Date;
  updatedAt: Date;
  // Populated
  participantA?: Profile;
  participantB?: Profile;
  lastMessage?: Message;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  text: string;
  readAt?: Date;
  createdAt: Date;
}

// ── Notifications ─────────────────────────────────────────────────

export interface Notification {
  id: string;
  profileId: string;
  type: NotificationType;
  title: string;
  body?: string;
  referenceId?: string;
  readAt?: Date;
  createdAt: Date;
}

// ── Saved Items ───────────────────────────────────────────────────

export interface SavedItem {
  id: string;
  profileId: string;
  itemType: SavedItemType;
  itemId: string;
  createdAt: Date;
}

// ── Posts ──────────────────────────────────────────────────────────

export interface Post {
  id: string;
  profileId: string;
  content: string;
  visibility: PostVisibility;
  createdAt: Date;
  updatedAt: Date;
}

// ── Profile Insights ──────────────────────────────────────────────

export interface ProfileView {
  id: string;
  viewedProfileId: string;
  viewerId?: string;
  viewedAt: Date;
}

// ── Legacy Compatibility Types ────────────────────────────────────
// These preserve the shapes the existing UI components expect.
// They map from the normalized DB schema to the flat shapes
// the current pages render. Remove once pages are refactored.

/** Flat location used by existing components */
export interface Location {
  city: string;
  state: string;
  zipCode: string;
  coordinates?: { lat: number; lng: number };
}

/** Company shape used by JobCard and detail pages */
export interface Company {
  id: string;
  name: string;
  logo?: string;
  description?: string;
  website?: string;
  verified: boolean;
}

export interface SalaryRange {
  min: number;
  max: number;
  period: SalaryPeriod;
  currency: string;
}

export interface Duration {
  value: number;
  unit: DurationUnit;
}

export interface Cost {
  amount: number;
  currency: string;
  isFree: boolean;
  financialAid?: boolean;
}

export interface TrainingProvider {
  id: string;
  name: string;
  logo?: string;
  location?: Location;
  verified: boolean;
}

/** Pathway step shape used by PathwayVisualization component */
export interface PathwayStep {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  type: 'current' | 'training' | 'job' | 'goal';
  status: 'completed' | 'in_progress' | 'upcoming';
  relatedJobId?: string;
  relatedTrainingId?: string;
  estimatedDuration?: Duration;
  completedAt?: Date;
}

export interface UserProfile extends Profile {
  bio?: string;
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  goalRole?: string;
  industries: string[];
  savedJobs: string[];
  savedPrograms: string[];
  savedEvents: string[];
  pathway?: {
    id: string;
    userId: string;
    goalRole: string;
    goalSalary: SalaryRange;
    steps: PathwayStep[];
    createdAt: Date;
    updatedAt: Date;
  };
}

// ── Filter Types ──────────────────────────────────────────────────

export interface JobFilters {
  query?: string;
  location?: string;
  radius?: number;
  salaryMin?: number;
  salaryMax?: number;
  type?: JobType[];
  remote?: boolean;
  industries?: string[];
  experienceLevel?: 'entry' | 'mid' | 'senior';
  sortBy?: 'relevance' | 'date' | 'salary' | 'distance';
}

export interface TrainingFilters {
  query?: string;
  provider?: string[];
  mode?: TrainingMode[];
  duration?: 'short' | 'medium' | 'long';
  cost?: 'free' | 'paid' | 'financial_aid';
  skills?: string[];
}

// ── Component Prop Types ──────────────────────────────────────────

export interface CardProps {
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  onClick?: () => void;
  children: React.ReactNode;
}

export interface InputProps {
  label?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  required?: boolean;
}

// ── Theme Types ───────────────────────────────────────────────────

export type Theme = 'light' | 'dark' | 'system';

export interface ThemeContextType {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}
