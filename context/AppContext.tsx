"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { apiService, getAccessToken } from "@/services/api";
import {
  AccountRole,
  AppNotification,
  CategoryInfo,
  CoachingBooking,
  Coupon,
  Course,
  CourseStatus,
  Currency,
  Enrollment,
  LearningPath,
  LessonNote,
  LightningLesson,
  LiveSession,
  PaymentMethod,
  PayoutRequest,
  TeacherApprovalStatus,
  Transaction,
  UILanguage,
  User,
  UserRole,
} from "@/types";

export interface ToastMessage {
  id: string;
  title: string;
  type: "success" | "error" | "info" | "warning";
}

export interface MonthlyRevenuePoint {
  month: string;
  grossEur: number;
  netEur: number;
}

const EMPTY_USER: User = {
  id: "",
  name: "",
  email: "",
  role: "student",
  avatar: "",
  initials: "PL",
  country: "France",
  timezone: "Europe/Paris (UTC+1)",
  joinedAt: "",
};

interface AppContextValue {
  isHydrated: boolean;
  backendConnected: boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  usersByRole: Record<AccountRole, User>;
  currentUser: User | null;
  loginWithBackend: (
    email: string,
    password: string
  ) => Promise<{
    ok: boolean;
    role?: AccountRole;
    error?: string;
    requiresVerification?: boolean;
  }>;
  loginWithGoogleBackend: (
    credential: string,
    role?: "student" | "teacher"
  ) => Promise<{
    ok: boolean;
    role?: AccountRole;
    needsProfileCompletion?: boolean;
    error?: string;
  }>;
  verifyEmailOtpBackend: (
    email: string,
    code: string
  ) => Promise<{ ok: boolean; role?: AccountRole; error?: string }>;
  registerWithBackend: (payload: {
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
  }) => Promise<{
    ok: boolean;
    requiresVerification?: boolean;
    email?: string;
    devOtpPreview?: string;
    error?: string;
  }>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  updateUserProfile: (
    targetRole: AccountRole,
    patch: Partial<User> | FormData
  ) => Promise<void>;
  lang: UILanguage;
  setLang: (lang: UILanguage) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  categories: CategoryInfo[];
  teachers: User[];
  courses: Course[];
  learningPaths: LearningPath[];
  lightningLessons: LightningLesson[];
  registeredLightningIds: string[];
  coachingBookings: CoachingBooking[];
  enrollments: Enrollment[];
  wishlistSlugs: string[];
  lessonNotes: LessonNote[];
  quizScores: Record<string, number>;
  studentXp: number;
  streakDays: number;
  weeklyGoalLessons: number;
  setWeeklyGoalLessons: (goal: number) => void;
  monthlyRevenueSeries: MonthlyRevenuePoint[];
  payouts: PayoutRequest[];
  notifications: AppNotification[];
  liveSessions: LiveSession[];
  pendingTeachers: User[];
  transactions: Transaction[];
  coupons: Coupon[];
  toasts: ToastMessage[];
  showToast: (title: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;
  isEnrolled: (courseSlug: string) => boolean;
  isWishlisted: (courseSlug: string) => boolean;
  toggleWishlist: (courseSlug: string) => void;
  getCourseProgress: (courseSlug: string) => {
    completed: number;
    total: number;
    percent: number;
  };
  toggleLessonComplete: (courseSlug: string, lessonId: string) => void;
  submitQuizScore: (
    courseSlug: string,
    lessonId: string,
    scorePercent: number,
    passed: boolean
  ) => void;
  addLessonComment: (
    courseSlug: string,
    lessonId: string,
    content: string
  ) => void;
  saveLessonNote: (
    courseSlug: string,
    lessonId: string,
    lessonTitle: string,
    content: string,
    timestampSeconds?: number
  ) => void;
  deleteLessonNote: (noteId: string) => void;
  addCourseReview: (
    courseSlug: string,
    rating: number,
    comment: string
  ) => void;
  registerLightningLesson: (lessonId: string) => void;
  bookCoachingSession: (params: {
    teacher: User;
    dateLabel: string;
    timeSlot: string;
    scheduledIso: string;
    durationMinutes: 30 | 60;
    priceEur: number;
    topic: string;
  }) => CoachingBooking;
  completeCheckout: (params: {
    course: Course;
    amountEur: number;
    amountUsd: number;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    companyName?: string;
    vatNumber?: string;
    hasOrderBump?: boolean;
  }) => Promise<Transaction | null>;
  createOrUpdateCourse: (
    course: Course,
    options?: { thumbnailFile?: File | null; pdfFilesByLessonId?: Record<string, File> }
  ) => Promise<Course | null>;
  deleteCourse: (courseId: string) => void;
  moderateTeacher: (
    teacherId: string,
    status: TeacherApprovalStatus,
    reason?: string
  ) => void;
  moderateCourse: (
    courseId: string,
    status: CourseStatus,
    reason?: string
  ) => void;
  createCoupon: (coupon: Omit<Coupon, "id" | "usageCount">) => void;
  toggleCouponActive: (couponId: string) => void;
  requestPayout: (params: {
    amountEur: number;
    method: PayoutRequest["method"];
    destination: string;
  }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);
  const [role, setRoleState] = useState<UserRole>("visitor");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lang, setLangState] = useState<UILanguage>("FR");
  const [currency, setCurrencyState] = useState<Currency>("EUR");

  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>([]);
  const [quizScores, setQuizScores] = useState<Record<string, number>>({});
  const [studentXp, setStudentXp] = useState<number>(0);
  const [streakDays] = useState<number>(1);
  const [weeklyGoalLessons, setWeeklyGoalLessons] = useState<number>(5);
  const [registeredLightningIds, setRegisteredLightningIds] = useState<string[]>([]);
  const [coachingBookings, setCoachingBookings] = useState<CoachingBooking[]>([]);
  const [monthlyRevenueSeries, setMonthlyRevenueSeries] = useState<
    MonthlyRevenuePoint[]
  >([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>([]);
  const [pendingTeachers, setPendingTeachers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (
    title: string,
    type: ToastMessage["type"] = "success"
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const syncRoleData = async (user: User) => {
    try {
      const [enr, wish, notes, notifs] = await Promise.all([
        apiService.getStudentEnrollments().catch(() => []),
        apiService.getWishlist().catch(() => []),
        apiService.getLessonNotes().catch(() => []),
        apiService.getNotifications().catch(() => []),
      ]);
      setEnrollments(enr);
      setWishlistSlugs(wish.map((w) => w.courseSlug));
      setLessonNotes(notes);
      setNotifications(notifs);
      const completedCount = enr.reduce(
        (acc, e) => acc + e.completedLessonIds.length,
        0
      );
      setStudentXp(completedCount * 50);

      if (user.role === "teacher") {
        const [tCourses, tEarnings] = await Promise.all([
          apiService.getTeacherCourses().catch(() => []),
          apiService.getTeacherEarnings().catch(() => null),
        ]);
        if (tCourses.length > 0) {
          setCourses((prev) => {
            const bySlug = new Map(prev.map((c) => [c.slug, c]));
            tCourses.forEach((tc) => bySlug.set(tc.slug, tc));
            return Array.from(bySlug.values());
          });
        }
        if (tEarnings) {
          setPayouts(tEarnings.payouts);
          setTransactions(tEarnings.transactions);
          setMonthlyRevenueSeries(tEarnings.monthly_revenue_series || []);
        }
      }

      if (user.role === "admin") {
        const [aCourses, aTeachers, aTxns, aCoupons, aPayouts] =
          await Promise.all([
            apiService.getAdminCourses().catch(() => []),
            apiService.getPendingTeachers().catch(() => []),
            apiService.getTransactions().catch(() => []),
            apiService.getCoupons().catch(() => []),
            apiService.getAdminPayouts().catch(() => []),
          ]);
        if (aCourses.length > 0) setCourses(aCourses);
        setPendingTeachers(aTeachers);
        setTransactions(aTxns);
        setCoupons(aCoupons);
        setPayouts(aPayouts);
      }
    } catch {
      // ignore non-fatal background sync error
    }
  };

  const refreshData = async () => {
    try {
      const [apiCats, apiCourses, apiLives, apiTeachers] = await Promise.all([
        apiService.getCategories().catch(() => []),
        apiService.getCourses().catch(() => []),
        apiService.getLiveSessions().catch(() => []),
        apiService.getPublicTeachers().catch(() => []),
      ]);
      setCategories(apiCats);
      setCourses(apiCourses);
      setLiveSessions(apiLives);
      setTeachers(apiTeachers);
      setBackendConnected(true);

      if (getAccessToken()) {
        try {
          const me = await apiService.fetchMe();
          setCurrentUser(me);
          setRoleState(me.role);
          const prefLang = (me as User & { preferredLanguage?: UILanguage })
            .preferredLanguage;
          const prefCurr = (me as User & { preferredCurrency?: Currency })
            .preferredCurrency;
          if (prefLang === "FR" || prefLang === "EN") setLangState(prefLang);
          if (prefCurr === "EUR" || prefCurr === "USD" || prefCurr === "GBP") {
            setCurrencyState(prefCurr);
          }
          await syncRoleData(me);
        } catch {
          setCurrentUser(null);
          setRoleState("visitor");
        }
      }
    } catch {
      setBackendConnected(false);
    } finally {
      setIsHydrated(true);
    }
  };

  useEffect(() => {
    void refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = (nextLang: UILanguage) => {
    setLangState(nextLang);
    if (currentUser) {
      void apiService
        .updateMe({ preferred_language: nextLang })
        .catch(() => {});
    }
  };

  const setCurrency = (nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
    if (currentUser) {
      void apiService
        .updateMe({ preferred_currency: nextCurrency })
        .catch(() => {});
    }
  };

  const setRole = (nextRole: UserRole) => {
    if (nextRole === "visitor") {
      void logout();
    }
  };

  const loginWithBackend = async (email: string, password: string) => {
    try {
      const auth = await apiService.loginWithJwt(email, password);
      setCurrentUser(auth.user);
      setRoleState(auth.user.role);
      setBackendConnected(true);
      await syncRoleData(auth.user);
      return { ok: true, role: auth.user.role };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Échec de connexion.";
      return {
        ok: false,
        error: message,
        requiresVerification: message.toLowerCase().includes("vérifiée"),
      };
    }
  };

  const loginWithGoogleBackend = async (
    credential: string,
    requestedRole: "student" | "teacher" = "student"
  ) => {
    try {
      const auth = await apiService.loginWithGoogle(credential, requestedRole);
      setCurrentUser(auth.user);
      setRoleState(auth.user.role);
      setBackendConnected(true);
      await syncRoleData(auth.user);
      return {
        ok: true,
        role: auth.user.role,
        needsProfileCompletion: auth.needsProfileCompletion,
      };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Échec de connexion avec Google.",
      };
    }
  };

  const verifyEmailOtpBackend = async (email: string, code: string) => {
    try {
      const auth = await apiService.verifyEmailOtp(email, code);
      setCurrentUser(auth.user);
      setRoleState(auth.user.role);
      setBackendConnected(true);
      await syncRoleData(auth.user);
      return { ok: true, role: auth.user.role };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error ? err.message : "Code de vérification invalide.",
      };
    }
  };

  const registerWithBackend = async (payload: {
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
  }) => {
    try {
      const res = await apiService.registerWithJwt(payload);
      return {
        ok: true,
        requiresVerification: res.requiresVerification,
        email: res.email,
        devOtpPreview: res.devOtpPreview,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Échec d'inscription.",
      };
    }
  };

  const logout = async () => {
    await apiService.logoutWithJwt();
    setCurrentUser(null);
    setRoleState("visitor");
    setEnrollments([]);
    setWishlistSlugs([]);
    setLessonNotes([]);
    setNotifications([]);
    setPayouts([]);
    setTransactions([]);
    setPendingTeachers([]);
    setCoupons([]);
    setMonthlyRevenueSeries([]);
  };

  const updateUserProfile = async (
    _targetRole: AccountRole,
    patch: Partial<User> | FormData
  ) => {
    try {
      const updated = await apiService.updateMe(
        patch instanceof FormData ? patch : (patch as Record<string, unknown>)
      );
      setCurrentUser(updated);
      showToast(
        lang === "FR" ? "Profil mis à jour !" : "Profile updated!",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erreur de mise à jour du profil.",
        "error"
      );
    }
  };

  const isEnrolled = (courseSlug: string) =>
    enrollments.some((e) => e.courseSlug === courseSlug);

  const isWishlisted = (courseSlug: string) =>
    wishlistSlugs.includes(courseSlug);

  const toggleWishlist = (courseSlug: string) => {
    if (!currentUser) {
      showToast(
        lang === "FR"
          ? "Connectez-vous pour enregistrer vos favoris."
          : "Sign in to save favorites.",
        "info"
      );
      return;
    }
    const exists = wishlistSlugs.includes(courseSlug);
    setWishlistSlugs((prev) =>
      exists ? prev.filter((s) => s !== courseSlug) : [courseSlug, ...prev]
    );
    void apiService
      .toggleWishlist(courseSlug)
      .then(() => {
        showToast(
          exists
            ? lang === "FR"
              ? "Retiré des favoris."
              : "Removed from wishlist."
            : lang === "FR"
            ? "Ajouté aux favoris !"
            : "Added to wishlist!",
          "info"
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur favoris",
          "error"
        );
      });
  };

  const getCourseProgress = (courseSlug: string) => {
    const course = courses.find((c) => c.slug === courseSlug);
    const total = course
      ? course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0)
      : 0;
    const enrollment = enrollments.find((e) => e.courseSlug === courseSlug);
    const completed = enrollment ? enrollment.completedLessonIds.length : 0;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percent };
  };

  const toggleLessonComplete = (courseSlug: string, lessonId: string) => {
    void apiService
      .toggleLessonComplete(lessonId)
      .then((res) => {
        setEnrollments((prev) => {
          const exists = prev.some((e) => e.courseSlug === courseSlug);
          if (!exists) return [...prev, res.enrollment];
          return prev.map((e) =>
            e.courseSlug === courseSlug ? res.enrollment : e
          );
        });
        if (res.isCompleted) {
          setStudentXp((x) => x + 50);
          showToast(
            res.progressPercentage === 100
              ? lang === "FR"
                ? "Félicitations ! Cours terminé à 100 %, attestation débloquée !"
                : "Congrats! 100% completed, certificate unlocked!"
              : lang === "FR"
              ? "Leçon marquée comme terminée (+50 XP) !"
              : "Lesson marked complete (+50 XP)!"
          );
        }
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur de progression.",
          "error"
        );
      });
  };

  const submitQuizScore = (
    courseSlug: string,
    lessonId: string,
    scorePercent: number,
    passed: boolean
  ) => {
    setQuizScores((prev) => ({
      ...prev,
      [lessonId]: Math.max(prev[lessonId] || 0, scorePercent),
    }));
    if (passed) {
      toggleLessonComplete(courseSlug, lessonId);
    }
  };

  const addLessonComment = (
    courseSlug: string,
    lessonId: string,
    content: string
  ) => {
    if (!content.trim()) return;
    void apiService
      .addLessonComment(lessonId, content.trim())
      .then((newComment) => {
        setCourses((prev) =>
          prev.map((c) => {
            if (c.slug !== courseSlug) return c;
            return {
              ...c,
              chapters: c.chapters.map((ch) => ({
                ...ch,
                lessons: ch.lessons.map((l) =>
                  l.id === lessonId
                    ? { ...l, comments: [...l.comments, newComment] }
                    : l
                ),
              })),
            };
          })
        );
        showToast(lang === "FR" ? "Commentaire publié !" : "Comment posted!");
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur lors de la publication.",
          "error"
        );
      });
  };

  const saveLessonNote = (
    _courseSlug: string,
    lessonId: string,
    _lessonTitle: string,
    content: string,
    timestampSeconds?: number
  ) => {
    if (!content.trim()) return;
    void apiService
      .createLessonNote({
        lessonId,
        content: content.trim(),
        timestampSeconds,
      })
      .then((created) => {
        setLessonNotes((prev) => [created, ...prev]);
        showToast(lang === "FR" ? "Note enregistrée !" : "Note saved!");
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Impossible d'enregistrer la note.",
          "error"
        );
      });
  };

  const deleteLessonNote = (noteId: string) => {
    void apiService
      .deleteLessonNote(noteId)
      .then(() => {
        setLessonNotes((prev) => prev.filter((n) => n.id !== noteId));
        showToast(lang === "FR" ? "Note supprimée." : "Note deleted.", "info");
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur de suppression.",
          "error"
        );
      });
  };

  const addCourseReview = (
    courseSlug: string,
    rating: number,
    comment: string
  ) => {
    void apiService
      .addCourseReview(courseSlug, rating, comment)
      .then(async () => {
        const refreshed = await apiService.getCourseBySlug(courseSlug);
        setCourses((prev) =>
          prev.map((c) => (c.slug === courseSlug ? refreshed : c))
        );
        showToast(lang === "FR" ? "Avis publié !" : "Review submitted!");
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Impossible de publier l'avis.",
          "error"
        );
      });
  };

  const registerLightningLesson = (lessonId: string) => {
    if (!registeredLightningIds.includes(lessonId)) {
      setRegisteredLightningIds((prev) => [...prev, lessonId]);
    }
    showToast(
      lang === "FR"
        ? "Inscription à la session Live confirmée !"
        : "Registered for live session!"
    );
  };

  const bookCoachingSession = (params: {
    teacher: User;
    dateLabel: string;
    timeSlot: string;
    scheduledIso: string;
    durationMinutes: 30 | 60;
    priceEur: number;
    topic: string;
  }): CoachingBooking => {
    const booking: CoachingBooking = {
      id: `coach-${Date.now()}`,
      teacherId: params.teacher.id,
      teacherName: params.teacher.name,
      studentName: currentUser?.name || "Élève",
      dateLabel: params.dateLabel,
      timeSlot: params.timeSlot,
      ScheduledIso: params.scheduledIso,
      durationMinutes: params.durationMinutes,
      priceEur: params.priceEur,
      topic: params.topic,
      meetingUrl: "https://meet.google.com/proflink-coaching",
      status: "confirmed",
    };
    setCoachingBookings((prev) => [booking, ...prev]);
    showToast(
      lang === "FR" ? "Session 1-on-1 réservée !" : "1-on-1 session booked!"
    );
    return booking;
  };

  const completeCheckout = async (params: {
    course: Course;
    amountEur: number;
    amountUsd: number;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    companyName?: string;
    vatNumber?: string;
    hasOrderBump?: boolean;
  }): Promise<Transaction | null> => {
    try {
      const res = await apiService.checkoutAndConfirm({
        courseSlug: params.course.slug,
        paymentMethod: params.paymentMethod,
        currency,
        couponCode: params.couponCode,
        companyName: params.companyName,
        vatNumber: params.vatNumber,
        hasOrderBump: params.hasOrderBump,
      });
      if (res.enrollment) {
        setEnrollments((prev) => {
          const exists = prev.some(
            (e) => e.courseSlug === res.enrollment!.courseSlug
          );
          return exists ? prev : [res.enrollment!, ...prev];
        });
      }
      setTransactions((prev) => [res.transaction, ...prev]);
      showToast(
        lang === "FR"
          ? `Paiement confirmé (${res.transaction.reference}) ! Accès au cours débloqué.`
          : `Payment confirmed (${res.transaction.reference})! Course unlocked.`
      );
      return res.transaction;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Échec du paiement.",
        "error"
      );
      return null;
    }
  };

  const createOrUpdateCourse = async (
    course: Course,
    options?: {
      thumbnailFile?: File | null;
      pdfFilesByLessonId?: Record<string, File>;
    }
  ): Promise<Course | null> => {
    try {
      const formData = new FormData();
      formData.append("title", course.title);
      formData.append("subtitle", course.subtitle || "");
      formData.append("description", course.description || course.subtitle);
      formData.append("category_name", course.category);
      formData.append("level", course.level);
      formData.append("language", course.language);
      formData.append("format", course.format);
      formData.append("price", String(course.priceEur));
      formData.append("currency", "EUR");
      formData.append("status", course.status.toUpperCase());
      formData.append(
        "learning_objectives",
        JSON.stringify(course.learningObjectives || [])
      );
      formData.append("requirements", JSON.stringify(course.requirements || []));
      if (options?.thumbnailFile) {
        formData.append("thumbnail", options.thumbnailFile);
      }

      const created = await apiService.createTeacherCourse(formData);

      for (let chIdx = 0; chIdx < course.chapters.length; chIdx++) {
        const ch = course.chapters[chIdx];
        const createdCh = await apiService.createChapter(created.id, {
          title: ch.title,
          order: chIdx + 1,
        });
        for (let lIdx = 0; lIdx < ch.lessons.length; lIdx++) {
          const les = ch.lessons[lIdx];
          const lessonForm = new FormData();
          lessonForm.append("title", les.title);
          lessonForm.append("description", les.description || "");
          lessonForm.append("written_content", les.writtenContent || "");
          lessonForm.append("order", String(lIdx + 1));
          lessonForm.append("lesson_type", les.type);
          lessonForm.append("video_url", les.videoUrl || "");
          if (les.bunnyVideoId) {
            lessonForm.append("bunny_video_id", les.bunnyVideoId);
          }
          lessonForm.append(
            "duration_minutes",
            String(parseInt(les.duration, 10) || 15)
          );
          lessonForm.append("is_free_preview", String(!!les.isFreePreview));
          if (les.quizQuestions && les.quizQuestions.length > 0) {
            lessonForm.append(
              "quiz_questions",
              JSON.stringify(les.quizQuestions)
            );
          }
          const pdfFile = options?.pdfFilesByLessonId?.[les.id];
          if (pdfFile) {
            lessonForm.append("pdf_file", pdfFile);
          }
          await apiService.createLesson(createdCh.id, lessonForm);
        }
      }

      for (const live of course.liveSessions || []) {
        await apiService.createLiveSession({
          course: created.id,
          title: live.title,
          start_datetime: live.scheduledAt,
          duration_minutes: live.durationMinutes || 60,
          timezone: live.timezone || "Europe/Paris (UTC+1)",
          meeting_url: live.meetingUrl,
          platform: live.platform === "Google Meet" ? "GOOGLE_MEET" : "ZOOM",
        });
      }

      const refreshed = await apiService.getTeacherCourses();
      setCourses((prev) => {
        const bySlug = new Map(prev.map((c) => [c.slug, c]));
        refreshed.forEach((tc) => bySlug.set(tc.slug, tc));
        return Array.from(bySlug.values());
      });
      showToast(
        course.status === "pending"
          ? lang === "FR"
            ? "Cours soumis à la modération Proflink !"
            : "Course submitted for Proflink review!"
          : lang === "FR"
          ? "Brouillon enregistré en base de données."
          : "Draft saved to database."
      );
      return created;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erreur de création du cours.",
        "error"
      );
      return null;
    }
  };

  const deleteCourse = (courseId: string) => {
    void apiService
      .deleteTeacherCourse(courseId)
      .then(() => {
        setCourses((prev) => prev.filter((c) => c.id !== courseId));
        showToast(lang === "FR" ? "Cours supprimé." : "Course deleted.", "info");
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur de suppression.",
          "error"
        );
      });
  };

  const moderateTeacher = (
    teacherId: string,
    status: TeacherApprovalStatus,
    reason?: string
  ) => {
    void apiService
      .moderateTeacherApi(teacherId, status, reason)
      .then((updated) => {
        setPendingTeachers((prev) =>
          prev.map((t) => (t.id === teacherId ? updated : t))
        );
        showToast(
          status === "approved"
            ? lang === "FR"
              ? "Professeur approuvé !"
              : "Teacher approved!"
            : lang === "FR"
            ? "Candidature refusée."
            : "Application rejected.",
          status === "approved" ? "success" : "warning"
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur de modération.",
          "error"
        );
      });
  };

  const moderateCourse = (
    courseId: string,
    status: CourseStatus,
    reason?: string
  ) => {
    void apiService
      .moderateCourseApi(courseId, status, reason)
      .then((updated) => {
        setCourses((prev) =>
          prev.map((c) => (c.id === courseId ? updated : c))
        );
        showToast(
          status === "published"
            ? lang === "FR"
              ? "Cours publié dans le catalogue !"
              : "Course published to catalog!"
            : lang === "FR"
            ? "Cours refusé et renvoyé au professeur."
            : "Course rejected.",
          status === "published" ? "success" : "warning"
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur de modération.",
          "error"
        );
      });
  };

  const createCoupon = (coupon: Omit<Coupon, "id" | "usageCount">) => {
    void apiService
      .createAdminCoupon(coupon)
      .then((created) => {
        setCoupons((prev) => [created, ...prev]);
        showToast(
          lang === "FR"
            ? `Code promo ${created.code} créé !`
            : `Promo code ${created.code} created!`
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Impossible de créer le coupon.",
          "error"
        );
      });
  };

  const toggleCouponActive = (couponId: string) => {
    void apiService
      .toggleAdminCoupon(couponId)
      .then((updated) => {
        setCoupons((prev) =>
          prev.map((c) => (c.id === couponId ? updated : c))
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur mise à jour coupon.",
          "error"
        );
      });
  };

  const requestPayout = (params: {
    amountEur: number;
    method: PayoutRequest["method"];
    destination: string;
  }) => {
    void apiService
      .requestPayout(params)
      .then((created) => {
        setPayouts((prev) => [created, ...prev]);
        showToast(
          lang === "FR"
            ? `Demande de virement ${created.reference} enregistrée !`
            : `Payout request ${created.reference} submitted!`
        );
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Erreur demande de virement.",
          "error"
        );
      });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    void apiService.markNotificationReadApi(id).catch(() => {});
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    void apiService.markAllNotificationsReadApi().catch(() => {});
  };

  const resetDemoData = () => {
    void refreshData();
  };

  const usersByRole: Record<AccountRole, User> = {
    student: currentUser?.role === "student" ? currentUser : EMPTY_USER,
    teacher: currentUser?.role === "teacher" ? currentUser : EMPTY_USER,
    admin: currentUser?.role === "admin" ? currentUser : EMPTY_USER,
  };

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        backendConnected,
        role,
        setRole,
        usersByRole,
        currentUser,
        loginWithBackend,
        loginWithGoogleBackend,
        verifyEmailOtpBackend,
        registerWithBackend,
        logout,
        refreshData,
        updateUserProfile,
        lang,
        setLang,
        currency,
        setCurrency,
        categories,
        teachers,
        courses,
        learningPaths: [],
        lightningLessons: [],
        registeredLightningIds,
        coachingBookings,
        enrollments,
        wishlistSlugs,
        lessonNotes,
        quizScores,
        studentXp,
        streakDays,
        weeklyGoalLessons,
        setWeeklyGoalLessons,
        monthlyRevenueSeries,
        payouts,
        notifications,
        liveSessions,
        pendingTeachers,
        transactions,
        coupons,
        toasts,
        showToast,
        dismissToast,
        isEnrolled,
        isWishlisted,
        toggleWishlist,
        getCourseProgress,
        toggleLessonComplete,
        submitQuizScore,
        addLessonComment,
        saveLessonNote,
        deleteLessonNote,
        addCourseReview,
        registerLightningLesson,
        bookCoachingSession,
        completeCheckout,
        createOrUpdateCourse,
        deleteCourse,
        moderateTeacher,
        moderateCourse,
        createCoupon,
        toggleCouponActive,
        requestPayout,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
