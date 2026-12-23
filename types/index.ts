export type UserRole = "visitor" | "student" | "teacher" | "admin";
export type AccountRole = "student" | "teacher" | "admin";
export type UILanguage = "FR" | "EN";
export type CourseLanguage = "Français" | "English";
export type Currency = "EUR" | "USD" | "GBP";

export type CourseLevel = "Débutant" | "Intermédiaire" | "Avancé";
export type CourseFormat = "video" | "live" | "hybrid";
export type CourseStatus = "draft" | "pending" | "published" | "rejected";
export type TeacherApprovalStatus = "pending" | "approved" | "rejected";
export type LessonType = "video" | "pdf" | "live" | "quiz";

export type PaymentMethod =
  | "stripe_card"
  | "apple_pay"
  | "google_pay"
  | "paypal";

export interface User {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  avatar: string;
  initials: string;
  title?: string;
  bio?: string;
  country: string;
  city?: string;
  phoneNumber?: string;
  learningGoal?: string;
  yearsExperience?: number;
  isEmailVerified?: boolean;
  profileCompleted?: boolean;
  timezone: string;
  rating?: number;
  studentsCount?: number;
  coursesCount?: number;
  hourlyRateEur?: number;
  specialties?: string[];
  teacherStatus?: TeacherApprovalStatus;
  rejectionReason?: string;
  portfolioUrl?: string;
  joinedAt: string;
}

export interface PdfAttachment {
  id: string;
  title: string;
  fileName: string;
  fileSize: string;
  url: string;
}

export interface LessonComment {
  id: string;
  lessonId: string;
  authorId: string;
  authorName: string;
  authorRole: AccountRole;
  authorInitials: string;
  content: string;
  createdAt: string;
}

export interface LessonNote {
  id: string;
  courseSlug: string;
  lessonId: string;
  lessonTitle: string;
  content: string;
  timestampSeconds?: number;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseReview {
  id: string;
  courseSlug: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  authorCountry: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  writtenContent?: string;
  duration: string;
  type: LessonType;
  videoUrl?: string;
  bunnyVideoId?: string;
  isFreePreview: boolean;
  attachments: PdfAttachment[];
  liveSessionId?: string;
  quizQuestions?: QuizQuestion[];
  passingScorePercent?: number;
  comments: LessonComment[];
}

export interface Chapter {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface LiveSession {
  id: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  title: string;
  instructorName: string;
  scheduledAt: string;
  durationMinutes: number;
  timezone: string;
  platform: "Zoom" | "Google Meet";
  meetingUrl: string;
  attendeesCount: number;
}

export interface LightningLesson {
  id: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  category: string;
  instructor: User;
  scheduledAt: string;
  durationMinutes: number;
  timezone: string;
  platform: "Zoom" | "Google Meet";
  meetingUrl: string;
  registeredCount: number;
  relatedCourseSlug: string;
  keyTopicsFr: string[];
  keyTopicsEn: string[];
}

export interface LearningPath {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  targetRoleFr: string;
  targetRoleEn: string;
  estimatedWeeks: number;
  averageSalaryText: string;
  courseSlugs: string[];
  badgeColor: string;
}

export interface CoachingBooking {
  id: string;
  teacherId: string;
  teacherName: string;
  studentName: string;
  dateLabel: string;
  timeSlot: string;
  ScheduledIso: string;
  durationMinutes: 30 | 60;
  priceEur: number;
  topic: string;
  meetingUrl: string;
  status: "confirmed" | "completed";
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  language: CourseLanguage;
  format: CourseFormat;
  priceEur: number;
  priceUsd: number;
  originalPriceEur?: number;
  originalPriceUsd?: number;
  isPopular?: boolean;
  isFeatured?: boolean;
  thumbnail: string;
  thumbnailGradient: string;
  rating: number;
  reviewsCount: number;
  studentsCount: number;
  totalDuration: string;
  updatedAt: string;
  status: CourseStatus;
  rejectionReason?: string;
  instructor: User;
  learningObjectives: string[];
  requirements: string[];
  chapters: Chapter[];
  liveSessions: LiveSession[];
  reviews?: CourseReview[];
}

export interface Enrollment {
  courseSlug: string;
  enrolledAt: string;
  completedLessonIds: string[];
  lastAccessedLessonId?: string;
}

export interface Transaction {
  id: string;
  reference: string;
  studentName: string;
  studentEmail: string;
  studentCountry: string;
  companyName?: string;
  vatNumber?: string;
  hasOrderBump?: boolean;
  courseSlug: string;
  courseTitle: string;
  teacherName: string;
  amountEur: number;
  amountUsd: number;
  currency: Currency;
  commissionEur: number;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  status: "completed" | "refunded" | "pending";
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  active: boolean;
  usageCount: number;
  maxUsage: number;
  expiresAt: string;
  description: string;
}

export interface PayoutRequest {
  id: string;
  reference: string;
  amountEur: number;
  method: "Stripe Connect" | "IBAN SEPA / SWIFT";
  destination: string;
  status: "paid" | "processing";
  createdAt: string;
}

export interface AppNotification {
  id: string;
  targetRole: "student" | "teacher" | "admin" | "all";
  titleFr: string;
  titleEn: string;
  bodyFr: string;
  bodyEn: string;
  href: string;
  read: boolean;
  createdAt: string;
  category: "enrollment" | "moderation" | "payment" | "achievement";
}

export interface CategoryInfo {
  id: string;
  nameFr: string;
  nameEn: string;
  coursesCount: number;
  iconName: string;
  descriptionFr: string;
  descriptionEn: string;
}

export interface CourseFilters {
  query?: string;
  category?: string;
  level?: CourseLevel | "ALL";
  language?: CourseLanguage | "ALL";
  format?: CourseFormat | "ALL";
  price?: "ALL" | "free" | "paid";
  sortBy?: "popular" | "price-asc" | "price-desc" | "rating";
}
