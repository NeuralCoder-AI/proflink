import {
  AppNotification,
  CategoryInfo,
  Coupon,
  Course,
  CourseFilters,
  CourseStatus,
  Currency,
  Enrollment,
  LessonComment,
  LessonNote,
  LiveSession,
  PaymentMethod,
  PayoutRequest,
  TeacherApprovalStatus,
  Transaction,
  User,
} from "@/types";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "/api"
).replace(/\/$/, "");

const ACCESS_TOKEN_KEY = "proflink_jwt_access";
const REFRESH_TOKEN_KEY = "proflink_jwt_refresh";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens(access: string, refresh?: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export function clearAuthTokens() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  const refresh = getRefreshToken();
  if (!refresh) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) {
        clearAuthTokens();
        return null;
      }
      const data = (await res.json()) as { access: string; refresh?: string };
      setAuthTokens(data.access, data.refresh);
      return data.access;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers: extraHeaders, ...rest } = options;
  const isFormData = rest.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...((extraHeaders as Record<string, string>) || {}),
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers,
  });

  if (response.status === 401 && !skipAuth) {
    const newAccess = await tryRefreshAccessToken();
    if (newAccess) {
      headers.Authorization = `Bearer ${newAccess}`;
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...rest,
        headers,
      });
    }
  }

  if (!response.ok) {
    let detail = `Erreur serveur (${response.status})`;
    try {
      const errJson = (await response.json()) as Record<string, unknown>;
      if (typeof errJson.detail === "string") {
        detail = errJson.detail;
      } else {
        const firstVal = Object.values(errJson)[0];
        if (Array.isArray(firstVal) && typeof firstVal[0] === "string") {
          detail = firstVal[0];
        } else if (typeof firstVal === "string") {
          detail = firstVal;
        }
      }
    } catch {
      // ignore parse failure
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as unknown as T;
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

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface RegisterOtpResponse {
  requiresVerification: boolean;
  email: string;
  detail: string;
  devOtpPreview?: string;
}

export interface GoogleAuthResponse extends AuthResponse {
  isNewUser: boolean;
  needsProfileCompletion: boolean;
}

export interface PaginatedCoursesResponse {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  results: Course[];
}

export const apiService = {
  // ===== Auth JWT & Password Reset =====
  async loginWithJwt(email: string, password: string): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/auth/login/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
    setAuthTokens(data.access, data.refresh);
    return data;
  },

  async registerWithJwt(payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: "student" | "teacher";
    country: string;
    city: string;
    phoneNumber: string;
    preferredLanguage: "FR" | "EN";
    preferredCurrency: "EUR" | "USD" | "GBP";
    learningGoal?: string;
    specialty?: string;
    yearsExperience?: number;
    portfolioUrl?: string;
    bio?: string;
  }): Promise<RegisterOtpResponse> {
    return apiRequest<RegisterOtpResponse>("/auth/register/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({
        first_name: payload.firstName,
        last_name: payload.lastName,
        email: payload.email,
        password: payload.password,
        role: payload.role.toUpperCase(),
        country: payload.country,
        city: payload.city,
        phone_number: payload.phoneNumber,
        preferred_language: payload.preferredLanguage,
        preferred_currency: payload.preferredCurrency,
        learning_goal: payload.learningGoal || "",
        specialty: payload.specialty || "",
        years_experience: payload.yearsExperience || 0,
        portfolio_url: payload.portfolioUrl || "",
        bio: payload.bio || "",
      }),
    });
  },

  async verifyEmailOtp(email: string, code: string): Promise<AuthResponse> {
    const data = await apiRequest<AuthResponse>("/auth/verify-email/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, code }),
    });
    setAuthTokens(data.access, data.refresh);
    return data;
  },

  async resendEmailOtp(email: string) {
    return apiRequest<{ detail: string; devOtpPreview?: string }>(
      "/auth/resend-otp/",
      {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email }),
      }
    );
  },

  async loginWithGoogle(
    credential: string,
    role: "student" | "teacher" = "student"
  ): Promise<GoogleAuthResponse> {
    const data = await apiRequest<GoogleAuthResponse>("/auth/google/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ credential, role: role.toUpperCase() }),
    });
    setAuthTokens(data.access, data.refresh);
    return data;
  },

  async logoutWithJwt(): Promise<void> {
    const refresh = getRefreshToken();
    try {
      if (getAccessToken()) {
        await apiRequest("/auth/logout/", {
          method: "POST",
          body: JSON.stringify({ refresh }),
        });
      }
    } catch {
      // ignore if token already expired
    } finally {
      clearAuthTokens();
    }
  },

  async requestPasswordReset(email: string) {
    return apiRequest<{ detail: string }>("/auth/password-reset/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email }),
    });
  },

  async confirmPasswordReset(payload: {
    uid: string;
    token: string;
    newPassword: string;
  }) {
    return apiRequest<{ detail: string }>("/auth/password-reset/confirm/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({
        uid: payload.uid,
        token: payload.token,
        new_password: payload.newPassword,
      }),
    });
  },

  async fetchMe(): Promise<User> {
    return apiRequest<User>("/auth/me/");
  },

  async updateMe(patch: Record<string, unknown> | FormData): Promise<User> {
    const isFormData = patch instanceof FormData;
    return apiRequest<User>("/auth/me/", {
      method: "PATCH",
      body: isFormData ? patch : JSON.stringify(patch),
    });
  },

  async changePassword(oldPassword: string, newPassword: string) {
    return apiRequest<{ detail: string }>("/auth/change-password/", {
      method: "POST",
      body: JSON.stringify({
        old_password: oldPassword,
        new_password: newPassword,
      }),
    });
  },

  // ===== Public Catalog & Teachers =====
  async getCategories(): Promise<CategoryInfo[]> {
    return apiRequest<CategoryInfo[]>("/categories/", { skipAuth: true });
  },

  async getCourses(filters?: CourseFilters): Promise<Course[]> {
    const qs = new URLSearchParams();
    if (filters?.query) qs.set("q", filters.query);
    if (filters?.category && filters.category !== "ALL")
      qs.set("category", filters.category);
    if (filters?.level && filters.level !== "ALL")
      qs.set("level", filters.level);
    if (filters?.language && filters.language !== "ALL")
      qs.set("language", filters.language);
    if (filters?.format && filters.format !== "ALL")
      qs.set("format", filters.format);
    if (filters?.price && filters.price !== "ALL")
      qs.set("price", filters.price);
    if (filters?.sortBy) qs.set("sort_by", filters.sortBy);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest<Course[]>(`/courses/${suffix}`, { skipAuth: true });
  },

  async getPaginatedCourses(
    filters: CourseFilters = {},
    page = 1,
    pageSize = 12
  ): Promise<PaginatedCoursesResponse> {
    const qs = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (filters.query) qs.set("q", filters.query);
    if (filters.category && filters.category !== "ALL")
      qs.set("category", filters.category);
    if (filters.level && filters.level !== "ALL")
      qs.set("level", filters.level);
    if (filters.language && filters.language !== "ALL")
      qs.set("language", filters.language);
    if (filters.format && filters.format !== "ALL")
      qs.set("format", filters.format);
    if (filters.price && filters.price !== "ALL")
      qs.set("price", filters.price);
    if (filters.sortBy) qs.set("sort_by", filters.sortBy);
    return apiRequest<PaginatedCoursesResponse>(`/courses/?${qs.toString()}`, {
      skipAuth: true,
    });
  },

  async getCourseBySlug(slug: string): Promise<Course> {
    return apiRequest<Course>(`/courses/${slug}/`);
  },

  async getLiveSessions(): Promise<LiveSession[]> {
    return apiRequest<LiveSession[]>("/live-sessions/", { skipAuth: true });
  },

  async getPublicTeachers(): Promise<User[]> {
    return apiRequest<User[]>("/teachers/", { skipAuth: true });
  },

  async getPublicTeacher(teacherId: string) {
    return apiRequest<{ teacher: User; courses: Course[] }>(
      `/teachers/${teacherId}/`,
      { skipAuth: true }
    );
  },

  async verifyCertificate(code: string) {
    return apiRequest<{
      valid: boolean;
      certificateCode: string;
      studentName: string;
      courseTitle: string;
      courseSlug: string;
      instructorName: string;
      completedAt: string | null;
    }>(`/certificates/${code}/verify/`, { skipAuth: true });
  },

  // ===== Student Endpoints =====
  async getStudentEnrollments(): Promise<Enrollment[]> {
    return apiRequest<Enrollment[]>("/student/enrollments/");
  },

  async getStudentCoursePlayer(slug: string) {
    return apiRequest<{ course: Course; enrollment: Enrollment | null }>(
      `/student/courses/${slug}/learn/`
    );
  },

  async toggleLessonComplete(lessonId: string) {
    return apiRequest<{
      lessonId: string;
      isCompleted: boolean;
      progressPercentage: number;
      enrollment: Enrollment;
    }>(`/student/lessons/${lessonId}/complete/`, { method: "POST" });
  },

  async getLessonNotes(): Promise<LessonNote[]> {
    return apiRequest<LessonNote[]>("/student/notes/");
  },

  async createLessonNote(payload: {
    lessonId: string;
    content: string;
    timestampSeconds?: number;
  }): Promise<LessonNote> {
    return apiRequest<LessonNote>("/student/notes/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deleteLessonNote(noteId: string) {
    return apiRequest<void>(`/student/notes/${noteId}/`, { method: "DELETE" });
  },

  async addLessonComment(
    lessonId: string,
    content: string
  ): Promise<LessonComment> {
    return apiRequest<LessonComment>(`/student/lessons/${lessonId}/comments/`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  },

  async getWishlist(): Promise<{ courseSlug: string; course: Course }[]> {
    return apiRequest<{ courseSlug: string; course: Course }[]>(
      "/student/wishlist/"
    );
  },

  async toggleWishlist(courseSlug: string) {
    return apiRequest<{ wishlisted: boolean; courseSlug: string }>(
      "/student/wishlist/",
      {
        method: "POST",
        body: JSON.stringify({ course_slug: courseSlug }),
      }
    );
  },

  async addCourseReview(courseSlug: string, rating: number, comment: string) {
    return apiRequest(`/courses/${courseSlug}/reviews/`, {
      method: "POST",
      body: JSON.stringify({ rating, comment }),
    });
  },

  // ===== International Checkout (Stripe & PayPal) =====
  async validateCoupon(code: string, courseSlug?: string, amount?: number) {
    return apiRequest<{
      valid: boolean;
      coupon?: Coupon;
      discountAmount: number;
      finalAmount: number;
      messageFr: string;
      messageEn: string;
    }>("/checkout/validate-coupon/", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ code, course_slug: courseSlug, amount }),
    });
  },

  async checkoutAndConfirm(params: {
    courseSlug: string;
    paymentMethod: PaymentMethod;
    currency: Currency;
    couponCode?: string;
    companyName?: string;
    vatNumber?: string;
    hasOrderBump?: boolean;
  }) {
    const endpoint =
      params.paymentMethod === "paypal"
        ? "/checkout/paypal/create-order/"
        : "/checkout/stripe/create-session/";

    const created = await apiRequest<{
      mode: string;
      checkoutUrl?: string;
      transaction: Transaction;
      sessionId?: string;
      orderId?: string;
    }>(endpoint, {
      method: "POST",
      body: JSON.stringify({
        course_slug: params.courseSlug,
        currency: params.currency,
        coupon_code: params.couponCode,
        company_name: params.companyName,
        vat_number: params.vatNumber,
        has_order_bump: params.hasOrderBump,
      }),
    });

    if (created.checkoutUrl) {
      window.location.href = created.checkoutUrl;
      return {
        status: "redirecting",
        transaction: created.transaction,
        enrollment: null,
      };
    }

    return apiRequest<{
      status: string;
      transaction: Transaction;
      enrollment: Enrollment;
    }>("/checkout/confirm/", {
      method: "POST",
      body: JSON.stringify({ transaction_id: created.transaction.id }),
    });
  },

  // ===== Teacher Endpoints (with Multipart Upload support) =====
  async getTeacherCourses(): Promise<Course[]> {
    return apiRequest<Course[]>("/teacher/courses/");
  },

  async createTeacherCourse(payload: Record<string, unknown> | FormData): Promise<Course> {
    const isFormData = payload instanceof FormData;
    return apiRequest<Course>("/teacher/courses/", {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload),
    });
  },

  async updateTeacherCourse(
    courseId: string,
    payload: Record<string, unknown> | FormData
  ): Promise<Course> {
    const isFormData = payload instanceof FormData;
    return apiRequest<Course>(`/teacher/courses/${courseId}/`, {
      method: "PATCH",
      body: isFormData ? payload : JSON.stringify(payload),
    });
  },

  async deleteTeacherCourse(courseId: string) {
    return apiRequest<void>(`/teacher/courses/${courseId}/`, {
      method: "DELETE",
    });
  },

  async submitTeacherCourse(courseId: string): Promise<Course> {
    return apiRequest<Course>(`/teacher/courses/${courseId}/submit/`, {
      method: "POST",
    });
  },

  async createChapter(courseId: string, payload: { title: string; order: number }) {
    return apiRequest<{ id: string; title: string; order: number }>(
      `/teacher/courses/${courseId}/chapters/`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  },

  async createLesson(
    chapterId: string,
    payload: Record<string, unknown> | FormData
  ) {
    const isFormData = payload instanceof FormData;
    return apiRequest(`/teacher/chapters/${chapterId}/lessons/`, {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload),
    });
  },

  async createLiveSession(payload: {
    course: number | string;
    title: string;
    start_datetime: string;
    duration_minutes: number;
    timezone: string;
    meeting_url: string;
    platform: "ZOOM" | "GOOGLE_MEET";
  }) {
    return apiRequest<LiveSession>("/teacher/live-sessions/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async initBunnyVideoUpload(title: string) {
    return apiRequest<{
      videoId: string;
      libraryId: string;
      expirationTime: number;
      authorizationSignature: string;
      tusEndpoint: string;
    }>("/teacher/videos/init-upload/", {
      method: "POST",
      body: JSON.stringify({ title }),
    });
  },

  async getTeacherEarnings() {
    return apiRequest<{
      gross_revenue_eur: number;
      net_revenue_eur: number;
      available_balance_eur: number;
      monthly_revenue_series: { month: string; grossEur: number; netEur: number }[];
      transactions: Transaction[];
      payouts: PayoutRequest[];
    }>("/teacher/earnings/");
  },

  async requestPayout(payload: {
    amountEur: number;
    method: string;
    destination: string;
  }): Promise<PayoutRequest> {
    return apiRequest<PayoutRequest>("/teacher/payouts/", {
      method: "POST",
      body: JSON.stringify({
        amount: payload.amountEur,
        payout_method: payload.method,
        destination: payload.destination,
        currency: "EUR",
      }),
    });
  },

  // ===== Admin Endpoints =====
  async getAdminCourses(): Promise<Course[]> {
    return apiRequest<Course[]>("/admin/courses/");
  },

  async getPendingTeachers(): Promise<User[]> {
    return apiRequest<User[]>("/admin/teachers/");
  },

  async moderateTeacherApi(
    teacherId: string,
    status: TeacherApprovalStatus,
    reason?: string
  ) {
    return apiRequest<User>(`/admin/teachers/${teacherId}/moderate/`, {
      method: "POST",
      body: JSON.stringify({
        status: status.toUpperCase(),
        rejection_reason: reason || "",
      }),
    });
  },

  async moderateCourseApi(
    courseId: string,
    status: CourseStatus,
    reason?: string
  ) {
    return apiRequest<Course>(`/admin/courses/${courseId}/moderate/`, {
      method: "POST",
      body: JSON.stringify({
        status: status.toUpperCase(),
        rejection_reason: reason || "",
      }),
    });
  },

  async getTransactions(): Promise<Transaction[]> {
    return apiRequest<Transaction[]>("/admin/transactions/");
  },

  async getCoupons(): Promise<Coupon[]> {
    return apiRequest<Coupon[]>("/admin/coupons/");
  },

  async createAdminCoupon(payload: Omit<Coupon, "id" | "usageCount">) {
    return apiRequest<Coupon>("/admin/coupons/", {
      method: "POST",
      body: JSON.stringify({
        code: payload.code,
        discount_percent: payload.discountValue,
        max_uses: payload.maxUsage,
        expiresAt: payload.expiresAt,
        is_active: payload.active,
        description: payload.description,
      }),
    });
  },

  async toggleAdminCoupon(couponId: string) {
    return apiRequest<Coupon>(`/admin/coupons/${couponId}/`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
  },

  async getAdminPayouts(): Promise<PayoutRequest[]> {
    return apiRequest<PayoutRequest[]>("/admin/payouts/");
  },

  async processAdminPayout(payoutId: string, status: "PAID" | "REJECTED") {
    return apiRequest<PayoutRequest>(`/admin/payouts/${payoutId}/process/`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
  },

  // ===== Notifications =====
  async getNotifications(): Promise<AppNotification[]> {
    return apiRequest<AppNotification[]>("/notifications/");
  },

  async markNotificationReadApi(id: string) {
    return apiRequest<AppNotification>(`/notifications/${id}/read/`, {
      method: "POST",
    });
  },

  async markAllNotificationsReadApi() {
    return apiRequest<{ updated: number }>("/notifications/read-all/", {
      method: "POST",
    });
  },
};
