import {
  DEMO_USERS,
  INITIAL_COUPONS,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_LIVE_SESSIONS,
  INITIAL_PENDING_TEACHERS,
  INITIAL_TRANSACTIONS,
} from "@/lib/mock-data";
import {
  AccountRole,
  Coupon,
  Course,
  CourseFilters,
  CourseStatus,
  Currency,
  Enrollment,
  LessonComment,
  LiveSession,
  PaymentMethod,
  TeacherApprovalStatus,
  Transaction,
  User,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API Error [${response.status}] on ${endpoint}`);
  }

  return response.json() as Promise<T>;
}

export function filterCourses(
  courses: Course[],
  filters: CourseFilters = {},
  includeUnpublished = false
): Course[] {
  let result = includeUnpublished
    ? [...courses]
    : courses.filter((c) => c.status === "published");

  if (filters.query && filters.query.trim() !== "") {
    const q = filters.query.toLowerCase().trim();
    result = result.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.name.toLowerCase().includes(q)
    );
  }

  if (filters.category && filters.category !== "ALL") {
    result = result.filter((c) => c.category === filters.category);
  }

  if (filters.level && filters.level !== "ALL") {
    result = result.filter((c) => c.level === filters.level);
  }

  if (filters.language && filters.language !== "ALL") {
    result = result.filter((c) => c.language === filters.language);
  }

  if (filters.format && filters.format !== "ALL") {
    result = result.filter((c) => c.format === filters.format);
  }

  if (filters.price === "free") {
    result = result.filter((c) => c.priceEur === 0);
  } else if (filters.price === "paid") {
    result = result.filter((c) => c.priceEur > 0);
  }

  switch (filters.sortBy) {
    case "price-asc":
      result.sort((a, b) => a.priceEur - b.priceEur);
      break;
    case "price-desc":
      result.sort((a, b) => b.priceEur - a.priceEur);
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "popular":
    default:
      result.sort((a, b) => b.studentsCount - a.studentsCount);
      break;
  }

  return result;
}

export function verifyCouponCode(
  coupons: Coupon[],
  rawCode: string,
  baseAmount: number
): {
  valid: boolean;
  coupon?: Coupon;
  discountAmount: number;
  finalAmount: number;
  messageFr: string;
  messageEn: string;
} {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      discountAmount: 0,
      finalAmount: baseAmount,
      messageFr: "Veuillez saisir un code promotionnel.",
      messageEn: "Please enter a promo code.",
    };
  }

  const found = coupons.find((c) => c.code.toUpperCase() === normalized);
  if (!found) {
    return {
      valid: false,
      discountAmount: 0,
      finalAmount: baseAmount,
      messageFr: "Code promotionnel introuvable.",
      messageEn: "Promo code not found.",
    };
  }

  if (!found.active || found.usageCount >= found.maxUsage) {
    return {
      valid: false,
      discountAmount: 0,
      finalAmount: baseAmount,
      messageFr: "Ce code promotionnel est expiré ou désactivé.",
      messageEn: "This promo code has expired or is inactive.",
    };
  }

  const rawDiscount =
    found.discountType === "percentage"
      ? (baseAmount * found.discountValue) / 100
      : found.discountValue;

  const discountAmount = Math.min(baseAmount, Number(rawDiscount.toFixed(2)));
  const finalAmount = Math.max(
    0,
    Number((baseAmount - discountAmount).toFixed(2))
  );

  return {
    valid: true,
    coupon: found,
    discountAmount,
    finalAmount,
    messageFr: `Code ${found.code} appliqué !`,
    messageEn: `Code ${found.code} applied!`,
  };
}

export const apiService = {
  async getCourses(filters?: CourseFilters): Promise<Course[]> {
    return filterCourses(INITIAL_COURSES, filters);
  },
  async getCourseBySlug(slug: string): Promise<Course | undefined> {
    return INITIAL_COURSES.find((c) => c.slug === slug);
  },
  async login(email: string, role: AccountRole = "student"): Promise<User> {
    return {
      ...DEMO_USERS[role],
      email: email || DEMO_USERS[role].email,
    };
  },
  async register(payload: {
    name: string;
    email: string;
    role: "student" | "teacher";
    country: string;
  }): Promise<User> {
    const initials = payload.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return {
      id: `usr-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      avatar: "",
      initials: initials || "PL",
      country: payload.country,
      timezone: "Europe/Paris (UTC+1)",
      teacherStatus: payload.role === "teacher" ? "pending" : undefined,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
  },
  async getStudentEnrollments(): Promise<Enrollment[]> {
    return INITIAL_ENROLLMENTS;
  },
  async getLiveSessions(): Promise<LiveSession[]> {
    return INITIAL_LIVE_SESSIONS;
  },
  async getPendingTeachers(): Promise<User[]> {
    return INITIAL_PENDING_TEACHERS;
  },
  async getTransactions(): Promise<Transaction[]> {
    return INITIAL_TRANSACTIONS;
  },
  async getCoupons(): Promise<Coupon[]> {
    return INITIAL_COUPONS;
  },
  buildTransaction(params: {
    course: Course;
    studentName: string;
    studentEmail: string;
    studentCountry: string;
    companyName?: string;
    vatNumber?: string;
    hasOrderBump?: boolean;
    amountEur: number;
    amountUsd: number;
    currency: Currency;
    paymentMethod: PaymentMethod;
    couponCode?: string;
  }): Transaction {
    return {
      id: `txn-${Date.now()}`,
      reference: `PRF-2026-${Math.floor(10000 + Math.random() * 89999)}`,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      studentCountry: params.studentCountry,
      companyName: params.companyName,
      vatNumber: params.vatNumber,
      hasOrderBump: params.hasOrderBump,
      courseSlug: params.course.slug,
      courseTitle: params.course.title,
      teacherName: params.course.instructor.name,
      amountEur: params.amountEur,
      amountUsd: params.amountUsd,
      currency: params.currency,
      commissionEur: Number((params.amountEur * 0.15).toFixed(2)),
      paymentMethod: params.paymentMethod,
      couponCode: params.couponCode,
      status: "completed",
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
  },
  buildComment(params: {
    lessonId: string;
    author: User;
    content: string;
  }): LessonComment {
    return {
      id: `cmt-${Date.now()}`,
      lessonId: params.lessonId,
      authorId: params.author.id,
      authorName: params.author.name,
      authorRole: params.author.role,
      authorInitials: params.author.initials,
      content: params.content,
      createdAt: "À l'instant",
    };
  },
  moderateTeacherStatus(
    teachers: User[],
    teacherId: string,
    status: TeacherApprovalStatus,
    rejectionReason?: string
  ): User[] {
    return teachers.map((t) =>
      t.id === teacherId
        ? { ...t, teacherStatus: status, rejectionReason }
        : t
    );
  },
  moderateCourseStatus(
    courses: Course[],
    courseId: string,
    status: CourseStatus,
    rejectionReason?: string
  ): Course[] {
    return courses.map((c) =>
      c.id === courseId ? { ...c, status, rejectionReason } : c
    );
  },
};
