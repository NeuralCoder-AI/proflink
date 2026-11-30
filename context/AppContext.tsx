"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEMO_USERS,
  INITIAL_COACHING_BOOKINGS,
  INITIAL_COUPONS,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_LEARNING_PATHS,
  INITIAL_LESSON_NOTES,
  INITIAL_LIGHTNING_LESSONS,
  INITIAL_LIVE_SESSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYOUTS,
  INITIAL_PENDING_TEACHERS,
  INITIAL_TRANSACTIONS,
  INITIAL_WISHLIST_SLUGS,
} from "@/lib/mock-data";
import { apiService } from "@/services/api";
import {
  AccountRole,
  AppNotification,
  CoachingBooking,
  Coupon,
  Course,
  CourseReview,
  CourseStatus,
  Currency,
  Enrollment,
  LearningPath,
  Lesson,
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

const STORAGE_KEY = "proflink_platform_state_v3";

interface PersistedState {
  role: UserRole;
  lang: UILanguage;
  currency: Currency;
  usersByRole: Record<AccountRole, User>;
  courses: Course[];
  enrollments: Enrollment[];
  wishlistSlugs: string[];
  lessonNotes: LessonNote[];
  quizScores: Record<string, number>;
  studentXp: number;
  streakDays: number;
  weeklyGoalLessons: number;
  registeredLightningIds: string[];
  lightningLessons: LightningLesson[];
  coachingBookings: CoachingBooking[];
  payouts: PayoutRequest[];
  notifications: AppNotification[];
  liveSessions: LiveSession[];
  pendingTeachers: User[];
  transactions: Transaction[];
  coupons: Coupon[];
}

interface AppContextValue {
  isHydrated: boolean;
  role: UserRole;
  setRole: (role: UserRole) => void;
  usersByRole: Record<AccountRole, User>;
  currentUser: User | null;
  updateUserProfile: (targetRole: AccountRole, patch: Partial<User>) => void;
  lang: UILanguage;
  setLang: (lang: UILanguage) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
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
  }) => Transaction;
  createOrUpdateCourse: (course: Course) => void;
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
  const [role, setRoleState] = useState<UserRole>("visitor");
  const [lang, setLang] = useState<UILanguage>("FR");
  const [currency, setCurrency] = useState<Currency>("EUR");

  const [usersByRole, setUsersByRole] =
    useState<Record<AccountRole, User>>(DEMO_USERS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [enrollments, setEnrollments] =
    useState<Enrollment[]>(INITIAL_ENROLLMENTS);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>(
    INITIAL_WISHLIST_SLUGS
  );
  const [lessonNotes, setLessonNotes] =
    useState<LessonNote[]>(INITIAL_LESSON_NOTES);
  const [quizScores, setQuizScores] = useState<Record<string, number>>({});
  const [studentXp, setStudentXp] = useState<number>(285);
  const [streakDays, setStreakDays] = useState<number>(7);
  const [weeklyGoalLessons, setWeeklyGoalLessons] = useState<number>(5);
  const [lightningLessons, setLightningLessons] = useState<LightningLesson[]>(
    INITIAL_LIGHTNING_LESSONS
  );
  const [registeredLightningIds, setRegisteredLightningIds] = useState<
    string[]
  >(["ll-1"]);
  const [coachingBookings, setCoachingBookings] = useState<CoachingBooking[]>(
    INITIAL_COACHING_BOOKINGS
  );
  const [payouts, setPayouts] = useState<PayoutRequest[]>(INITIAL_PAYOUTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [liveSessions, setLiveSessions] =
    useState<LiveSession[]>(INITIAL_LIVE_SESSIONS);
  const [pendingTeachers, setPendingTeachers] = useState<User[]>(
    INITIAL_PENDING_TEACHERS
  );
  const [transactions, setTransactions] =
    useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw =
        window.localStorage.getItem(STORAGE_KEY) ||
        window.localStorage.getItem("proflink_platform_state_v2");
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.role) setRoleState(parsed.role);
        if (parsed.lang) setLang(parsed.lang);
        if (parsed.currency) setCurrency(parsed.currency);
        if (parsed.usersByRole) setUsersByRole(parsed.usersByRole);

        if (parsed.courses) {
          // Ensure newly added lessons (like quizzes) & writtenContent from INITIAL_COURSES are merged in
          const defaultLessonsByCourseId = new Map<string, Lesson[]>();
          const defaultWrittenByLessonId = new Map<string, Lesson>();
          INITIAL_COURSES.forEach((ic) => {
            ic.chapters.forEach((ch) => {
              defaultLessonsByCourseId.set(ch.id, ch.lessons);
              ch.lessons.forEach((les) => {
                defaultWrittenByLessonId.set(les.id, les);
              });
            });
          });

          const hydratedCourses = parsed.courses.map((c) => ({
            ...c,
            chapters: c.chapters.map((ch) => {
              const existingIds = new Set(ch.lessons.map((l) => l.id));
              const defaultsForChapter =
                defaultLessonsByCourseId.get(ch.id) || [];
              const missingDefaultLessons = defaultsForChapter.filter(
                (dl) => !existingIds.has(dl.id)
              );
              return {
                ...ch,
                lessons: [
                  ...ch.lessons.map((les) => {
                    const def = defaultWrittenByLessonId.get(les.id);
                    return {
                      ...les,
                      writtenContent:
                        les.writtenContent ?? def?.writtenContent,
                      quizQuestions: les.quizQuestions ?? def?.quizQuestions,
                    };
                  }),
                  ...missingDefaultLessons,
                ],
              };
            }),
          }));
          setCourses(hydratedCourses);
        }

        if (parsed.enrollments) setEnrollments(parsed.enrollments);
        if (parsed.wishlistSlugs) setWishlistSlugs(parsed.wishlistSlugs);
        if (parsed.lessonNotes) setLessonNotes(parsed.lessonNotes);
        if (parsed.quizScores) setQuizScores(parsed.quizScores);
        if (typeof parsed.studentXp === "number")
          setStudentXp(parsed.studentXp);
        if (typeof parsed.streakDays === "number")
          setStreakDays(parsed.streakDays);
        if (typeof parsed.weeklyGoalLessons === "number")
          setWeeklyGoalLessons(parsed.weeklyGoalLessons);
        if (parsed.lightningLessons)
          setLightningLessons(parsed.lightningLessons);
        if (parsed.registeredLightningIds)
          setRegisteredLightningIds(parsed.registeredLightningIds);
        if (parsed.coachingBookings)
          setCoachingBookings(parsed.coachingBookings);
        if (parsed.payouts) setPayouts(parsed.payouts);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.liveSessions) setLiveSessions(parsed.liveSessions);
        if (parsed.pendingTeachers) setPendingTeachers(parsed.pendingTeachers);
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.coupons) setCoupons(parsed.coupons);
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const snapshot: PersistedState = {
        role,
        lang,
        currency,
        usersByRole,
        courses,
        enrollments,
        wishlistSlugs,
        lessonNotes,
        quizScores,
        studentXp,
        streakDays,
        weeklyGoalLessons,
        registeredLightningIds,
        lightningLessons,
        coachingBookings,
        payouts,
        notifications,
        liveSessions,
        pendingTeachers,
        transactions,
        coupons,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Storage quota full
    }
  }, [
    isHydrated,
    role,
    lang,
    currency,
    usersByRole,
    courses,
    enrollments,
    wishlistSlugs,
    lessonNotes,
    quizScores,
    studentXp,
    streakDays,
    weeklyGoalLessons,
    registeredLightningIds,
    lightningLessons,
    coachingBookings,
    payouts,
    notifications,
    liveSessions,
    pendingTeachers,
    transactions,
    coupons,
  ]);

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

  const pushNotification = (
    notif: Omit<AppNotification, "id" | "read" | "createdAt">
  ) => {
    const item: AppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      read: false,
      createdAt: lang === "FR" ? "À l'instant" : "Just now",
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const setRole = (nextRole: UserRole) => {
    setRoleState(nextRole);
  };

  const currentUser: User | null =
    role === "visitor" ? null : usersByRole[role];

  const updateUserProfile = (targetRole: AccountRole, patch: Partial<User>) => {
    setUsersByRole((prev) => {
      const updatedUser: User = {
        ...prev[targetRole],
        ...patch,
        initials:
          patch.name
            ?.split(" ")
            .filter(Boolean)
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || prev[targetRole].initials,
      };

      if (targetRole === "teacher") {
        setCourses((currCourses) =>
          currCourses.map((c) =>
            c.instructor.id === updatedUser.id
              ? { ...c, instructor: updatedUser }
              : c
          )
        );
      }

      return { ...prev, [targetRole]: updatedUser };
    });

    showToast(
      lang === "FR"
        ? "Profil mis à jour et sauvegardé."
        : "Profile updated and saved."
    );
  };

  const isEnrolled = (courseSlug: string): boolean => {
    return enrollments.some((e) => e.courseSlug === courseSlug);
  };

  const isWishlisted = (courseSlug: string): boolean => {
    return wishlistSlugs.includes(courseSlug);
  };

  const toggleWishlist = (courseSlug: string) => {
    const exists = wishlistSlugs.includes(courseSlug);
    setWishlistSlugs((prev) =>
      exists ? prev.filter((s) => s !== courseSlug) : [courseSlug, ...prev]
    );
    showToast(
      exists
        ? lang === "FR"
          ? "Cours retiré de vos favoris."
          : "Course removed from wishlist."
        : lang === "FR"
        ? "Cours ajouté à vos favoris ♥"
        : "Course saved to your wishlist ♥",
      exists ? "info" : "success"
    );
  };

  const getCourseProgress = (courseSlug: string) => {
    const course = courses.find((c) => c.slug === courseSlug);
    if (!course) return { completed: 0, total: 0, percent: 0 };
    const allLessonIds = course.chapters.flatMap((ch) =>
      ch.lessons.map((l) => l.id)
    );
    const total = allLessonIds.length;
    if (total === 0) return { completed: 0, total: 0, percent: 0 };

    const enrollment = enrollments.find((e) => e.courseSlug === courseSlug);
    const completed = enrollment
      ? enrollment.completedLessonIds.filter((id) =>
          allLessonIds.includes(id)
        ).length
      : 0;
    const percent = Math.round((completed / total) * 100);
    return { completed, total, percent };
  };

  const toggleLessonComplete = (courseSlug: string, lessonId: string) => {
    const course = courses.find((c) => c.slug === courseSlug);
    const allLessonIds = course
      ? course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id))
      : [];

    let unlockedCertificate = false;
    let newlyCompleted = false;

    setEnrollments((prev) => {
      const exists = prev.find((e) => e.courseSlug === courseSlug);
      if (!exists) {
        newlyCompleted = true;
        if (allLessonIds.length === 1) unlockedCertificate = true;
        return [
          ...prev,
          {
            courseSlug,
            enrolledAt: new Date().toISOString().slice(0, 10),
            completedLessonIds: [lessonId],
            lastAccessedLessonId: lessonId,
          },
        ];
      }
      const alreadyDone = exists.completedLessonIds.includes(lessonId);
      if (!alreadyDone) newlyCompleted = true;

      const nextCompleted = alreadyDone
        ? exists.completedLessonIds.filter((id) => id !== lessonId)
        : [...exists.completedLessonIds, lessonId];

      const completedValidCount = nextCompleted.filter((id) =>
        allLessonIds.includes(id)
      ).length;

      if (
        !alreadyDone &&
        allLessonIds.length > 0 &&
        completedValidCount === allLessonIds.length
      ) {
        unlockedCertificate = true;
      }

      return prev.map((e) =>
        e.courseSlug === courseSlug
          ? {
              ...e,
              completedLessonIds: nextCompleted,
              lastAccessedLessonId: lessonId,
            }
          : e
      );
    });

    if (newlyCompleted) {
      setStudentXp((xp) => xp + 25);
    }

    if (unlockedCertificate && course) {
      setStudentXp((xp) => xp + 100);
      showToast(
        lang === "FR"
          ? "Félicitations ! Cours complété à 100 % (+100 XP) — Attestation débloquée 🎓"
          : "Congratulations! 100% completed (+100 XP) — Certificate unlocked 🎓"
      );
      pushNotification({
        targetRole: "student",
        titleFr: "Attestation de réussite débloquée 🎓",
        titleEn: "Certificate of Completion Unlocked 🎓",
        bodyFr: `Vous avez terminé « ${course.title} ». Vérifiez ou partagez-la sur LinkedIn.`,
        bodyEn: `You completed "${course.title}". Share it on LinkedIn.`,
        href: `/student/courses/${course.slug}/learn`,
        category: "achievement",
      });
    }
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
      const existing = enrollments.find((e) => e.courseSlug === courseSlug);
      const alreadyDone = existing?.completedLessonIds.includes(lessonId);
      if (!alreadyDone) {
        toggleLessonComplete(courseSlug, lessonId);
        setStudentXp((xp) => xp + 50);
      }
      showToast(
        lang === "FR"
          ? `Quiz réussi (${scorePercent}%) ! Leçon validée et +50 XP attribués.`
          : `Quiz passed (${scorePercent}%)! Lesson completed & +50 XP earned.`
      );
    } else {
      showToast(
        lang === "FR"
          ? `Score : ${scorePercent}% — Consultez les explications et réessayez pour atteindre 70%.`
          : `Score: ${scorePercent}% — Review the explanations and retry to reach 70%.`,
        "warning"
      );
    }
  };

  const addLessonComment = (
    courseSlug: string,
    lessonId: string,
    content: string
  ) => {
    const author = currentUser || usersByRole.student;
    const newComment = apiService.buildComment({
      lessonId,
      author,
      content,
    });

    setCourses((prev) =>
      prev.map((c) => {
        if (c.slug !== courseSlug) return c;
        return {
          ...c,
          chapters: c.chapters.map((ch) => ({
            ...ch,
            lessons: ch.lessons.map((les) =>
              les.id === lessonId
                ? { ...les, comments: [newComment, ...les.comments] }
                : les
            ),
          })),
        };
      })
    );
    setStudentXp((xp) => xp + 10);
    showToast(
      lang === "FR"
        ? "Votre commentaire a été publié (+10 XP)."
        : "Your comment has been posted (+10 XP)."
    );
  };

  const saveLessonNote = (
    courseSlug: string,
    lessonId: string,
    lessonTitle: string,
    content: string,
    timestampSeconds?: number
  ) => {
    const nowLabel = new Intl.DateTimeFormat(
      lang === "FR" ? "fr-FR" : "en-US",
      {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }
    ).format(new Date());

    setLessonNotes((prev) => [
      {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        courseSlug,
        lessonId,
        lessonTitle,
        content,
        timestampSeconds,
        updatedAt: nowLabel,
      },
      ...prev,
    ]);

    setStudentXp((xp) => xp + 10);
    showToast(
      lang === "FR"
        ? "Note personnelle enregistrée (+10 XP)."
        : "Personal note saved (+10 XP)."
    );
  };

  const deleteLessonNote = (noteId: string) => {
    setLessonNotes((prev) => prev.filter((n) => n.id !== noteId));
    showToast(lang === "FR" ? "Note supprimée." : "Note deleted.", "info");
  };

  const addCourseReview = (
    courseSlug: string,
    rating: number,
    comment: string
  ) => {
    const author = currentUser || usersByRole.student;
    const newReview: CourseReview = {
      id: `rev-${Date.now()}`,
      courseSlug,
      authorId: author.id,
      authorName: author.name,
      authorInitials: author.initials,
      authorCountry: author.country,
      rating,
      comment,
      createdAt: lang === "FR" ? "Aujourd'hui" : "Today",
      verified: true,
    };

    setCourses((prev) =>
      prev.map((c) => {
        if (c.slug !== courseSlug) return c;
        const existingReviews = c.reviews || [];
        const nextCount = c.reviewsCount + 1;
        const weightedTotal = c.rating * c.reviewsCount + rating;
        const nextRating = Number((weightedTotal / nextCount).toFixed(2));
        return {
          ...c,
          rating: nextRating,
          reviewsCount: nextCount,
          reviews: [newReview, ...existingReviews],
        };
      })
    );

    showToast(
      lang === "FR"
        ? "Merci ! Votre avis vérifié a été publié."
        : "Thank you! Your verified review has been published."
    );
  };

  const registerLightningLesson = (lessonId: string) => {
    if (registeredLightningIds.includes(lessonId)) return;
    setRegisteredLightningIds((prev) => [...prev, lessonId]);
    setLightningLessons((prev) =>
      prev.map((ll) =>
        ll.id === lessonId
          ? { ...ll, registeredCount: ll.registeredCount + 1 }
          : ll
      )
    );
    showToast(
      lang === "FR"
        ? "Place réservée gratuitement ! Pensez à l'ajouter à votre calendrier."
        : "Free spot reserved! Add it to your calendar."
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
    const student = currentUser || usersByRole.student;
    const booking: CoachingBooking = {
      id: `coach-${Date.now()}`,
      teacherId: params.teacher.id,
      teacherName: params.teacher.name,
      studentName: student.name,
      dateLabel: params.dateLabel,
      timeSlot: params.timeSlot,
      ScheduledIso: params.scheduledIso,
      durationMinutes: params.durationMinutes,
      priceEur: params.priceEur,
      topic: params.topic,
      meetingUrl: `https://meet.google.com/prf-1on1-${params.teacher.initials.toLowerCase()}`,
      status: "confirmed",
    };

    setCoachingBookings((prev) => [booking, ...prev]);
    pushNotification({
      targetRole: "teacher",
      titleFr: "Nouvelle réservation Coaching 1-to-1",
      titleEn: "New 1-on-1 Coaching Booking",
      bodyFr: `${student.name} a réservé ${params.durationMinutes} min le ${params.dateLabel} (${params.timeSlot}).`,
      bodyEn: `${student.name} booked ${params.durationMinutes} min on ${params.dateLabel}.`,
      href: "/teacher/dashboard",
      category: "enrollment",
    });

    showToast(
      lang === "FR"
        ? `Session 1-to-1 confirmée avec ${params.teacher.name} !`
        : `1-on-1 coaching confirmed with ${params.teacher.name}!`
    );

    return booking;
  };

  const completeCheckout = (params: {
    course: Course;
    amountEur: number;
    amountUsd: number;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    companyName?: string;
    vatNumber?: string;
    hasOrderBump?: boolean;
  }): Transaction => {
    const buyer = currentUser || usersByRole.student;
    const txn = apiService.buildTransaction({
      course: params.course,
      studentName: buyer.name,
      studentEmail: buyer.email,
      studentCountry: buyer.country,
      companyName: params.companyName,
      vatNumber: params.vatNumber,
      hasOrderBump: params.hasOrderBump,
      amountEur: params.amountEur,
      amountUsd: params.amountUsd,
      currency,
      paymentMethod: params.paymentMethod,
      couponCode: params.couponCode,
    });

    setTransactions((prev) => [txn, ...prev]);

    setCourses((prev) =>
      prev.map((c) =>
        c.slug === params.course.slug
          ? { ...c, studentsCount: c.studentsCount + 1 }
          : c
      )
    );

    if (params.hasOrderBump) {
      const bumpBooking: CoachingBooking = {
        id: `coach-bump-${Date.now()}`,
        teacherId: params.course.instructor.id,
        teacherName: params.course.instructor.name,
        studentName: buyer.name,
        dateLabel: lang === "FR" ? "Jeu. 3 déc. 2026" : "Thu, Dec 3, 2026",
        timeSlot: "18:00 – 18:30 CET",
        ScheduledIso: "2026-12-03T18:00:00+01:00",
        durationMinutes: 30,
        priceEur: 29,
        topic: `Session 1-to-1 incluse (Order Bump) — ${params.course.title}`,
        meetingUrl: "https://meet.google.com/prf-vip-bump",
        status: "confirmed",
      };
      setCoachingBookings((prev) => [bumpBooking, ...prev]);
    }

    if (params.couponCode) {
      setCoupons((prev) =>
        prev.map((cpn) =>
          cpn.code.toUpperCase() === params.couponCode?.toUpperCase()
            ? { ...cpn, usageCount: cpn.usageCount + 1 }
            : cpn
        )
      );
    }

    setEnrollments((prev) => {
      if (prev.some((e) => e.courseSlug === params.course.slug)) return prev;
      const firstLessonId = params.course.chapters[0]?.lessons[0]?.id;
      return [
        {
          courseSlug: params.course.slug,
          enrolledAt: new Date().toISOString().slice(0, 10),
          completedLessonIds: [],
          lastAccessedLessonId: firstLessonId,
        },
        ...prev,
      ];
    });

    setWishlistSlugs((prev) => prev.filter((s) => s !== params.course.slug));

    pushNotification({
      targetRole: "teacher",
      titleFr: "Nouvel élève inscrit !",
      titleEn: "New student enrolled!",
      bodyFr: `${buyer.name} s'est inscrit à « ${params.course.title} ».`,
      bodyEn: `${buyer.name} enrolled in "${params.course.title}".`,
      href: "/teacher/earnings",
      category: "payment",
    });

    pushNotification({
      targetRole: "admin",
      titleFr: `Paiement ${txn.reference} reçu`,
      titleEn: `Payment ${txn.reference} received`,
      bodyFr: `${buyer.name} (${buyer.country}) · ${params.course.title}`,
      bodyEn: `${buyer.name} (${buyer.country}) · ${params.course.title}`,
      href: "/admin/finance",
      category: "payment",
    });

    if (role === "visitor") {
      setRoleState("student");
    }

    return txn;
  };

  const createOrUpdateCourse = (newCourse: Course) => {
    setCourses((prev) => {
      const exists = prev.some((c) => c.id === newCourse.id);
      if (exists) {
        return prev.map((c) => (c.id === newCourse.id ? newCourse : c));
      }
      return [newCourse, ...prev];
    });

    if (newCourse.liveSessions.length > 0) {
      setLiveSessions((prev) => {
        const existingIds = new Set(prev.map((s) => s.id));
        const toAdd = newCourse.liveSessions.filter(
          (s) => !existingIds.has(s.id)
        );
        return [...toAdd, ...prev];
      });
    }

    if (newCourse.status === "pending") {
      pushNotification({
        targetRole: "admin",
        titleFr: "Nouveau cours soumis à validation",
        titleEn: "New course submitted for review",
        bodyFr: `${newCourse.instructor.name} a soumis « ${newCourse.title} ».`,
        bodyEn: `${newCourse.instructor.name} submitted "${newCourse.title}".`,
        href: "/admin/moderation?tab=courses",
        category: "moderation",
      });
    }
  };

  const deleteCourse = (courseId: string) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    showToast(
      lang === "FR"
        ? `Le cours « ${target?.title || ""} » a été supprimé.`
        : `Course "${target?.title || ""}" was deleted.`,
      "info"
    );
  };

  const moderateTeacher = (
    teacherId: string,
    status: TeacherApprovalStatus,
    reason?: string
  ) => {
    const target = pendingTeachers.find((t) => t.id === teacherId);
    setPendingTeachers((prev) =>
      apiService.moderateTeacherStatus(prev, teacherId, status, reason)
    );
    showToast(
      status === "approved"
        ? lang === "FR"
          ? `Profil de ${target?.name || "ce professeur"} approuvé !`
          : `${target?.name || "Instructor"} approved!`
        : lang === "FR"
        ? `Candidature de ${target?.name || "ce professeur"} refusée.`
        : `${target?.name || "Instructor"} rejected.`,
      status === "approved" ? "success" : "warning"
    );
  };

  const moderateCourse = (
    courseId: string,
    status: CourseStatus,
    reason?: string
  ) => {
    const target = courses.find((c) => c.id === courseId);
    setCourses((prev) =>
      apiService.moderateCourseStatus(prev, courseId, status, reason)
    );

    if (target) {
      pushNotification({
        targetRole: "teacher",
        titleFr:
          status === "published"
            ? "Votre cours est approuvé et publié !"
            : "Cours refusé par la modération",
        titleEn:
          status === "published"
            ? "Your course is approved & live!"
            : "Course requires changes",
        bodyFr:
          status === "published"
            ? `« ${target.title} » est désormais visible dans le Catalogue public.`
            : `« ${target.title} » : ${reason || "Modifications demandées."}`,
        bodyEn:
          status === "published"
            ? `"${target.title}" is now live in the public Catalog.`
            : `"${target.title}": ${reason || "Changes requested."}`,
        href:
          status === "published"
            ? `/courses/${target.slug}`
            : "/teacher/courses",
        category: "moderation",
      });
    }

    showToast(
      status === "published"
        ? lang === "FR"
          ? "Cours approuvé et immédiatement publié dans le Catalogue !"
          : "Course approved and published in the Catalog!"
        : lang === "FR"
        ? "Cours refusé avec motif transmis au professeur."
        : "Course rejected and feedback sent to instructor.",
      status === "published" ? "success" : "warning"
    );
  };

  const createCoupon = (couponData: Omit<Coupon, "id" | "usageCount">) => {
    const newCoupon: Coupon = {
      ...couponData,
      id: `cpn-${Date.now()}`,
      code: couponData.code.trim().toUpperCase(),
      usageCount: 0,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    showToast(
      lang === "FR"
        ? `Code promotionnel ${newCoupon.code} créé et activé !`
        : `Promo code ${newCoupon.code} created and activated!`
    );
  };

  const toggleCouponActive = (couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, active: !c.active } : c))
    );
  };

  const requestPayout = (params: {
    amountEur: number;
    method: PayoutRequest["method"];
    destination: string;
  }) => {
    const newPayout: PayoutRequest = {
      id: `pay-${Date.now()}`,
      reference: `VIR-2026-${Math.floor(4100 + Math.random() * 5000)}`,
      amountEur: params.amountEur,
      method: params.method,
      destination: params.destination,
      status: "processing",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setPayouts((prev) => [newPayout, ...prev]);
    showToast(
      lang === "FR"
        ? `Demande de virement (${newPayout.reference}) enregistrée avec succès !`
        : `Payout request (${newPayout.reference}) submitted!`
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    const target = role === "visitor" ? "student" : role;
    setNotifications((prev) =>
      prev.map((n) =>
        n.targetRole === target || n.targetRole === "all"
          ? { ...n, read: true }
          : n
      )
    );
  };

  const resetDemoData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("proflink_platform_state_v2");
    } catch {
      // ignore
    }
    setUsersByRole(DEMO_USERS);
    setCourses(INITIAL_COURSES);
    setEnrollments(INITIAL_ENROLLMENTS);
    setWishlistSlugs(INITIAL_WISHLIST_SLUGS);
    setLessonNotes(INITIAL_LESSON_NOTES);
    setQuizScores({});
    setStudentXp(285);
    setStreakDays(7);
    setWeeklyGoalLessons(5);
    setLightningLessons(INITIAL_LIGHTNING_LESSONS);
    setRegisteredLightningIds(["ll-1"]);
    setCoachingBookings(INITIAL_COACHING_BOOKINGS);
    setPayouts(INITIAL_PAYOUTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setLiveSessions(INITIAL_LIVE_SESSIONS);
    setPendingTeachers(INITIAL_PENDING_TEACHERS);
    setTransactions(INITIAL_TRANSACTIONS);
    setCoupons(INITIAL_COUPONS);
    showToast(
      lang === "FR"
        ? "Données de démonstration réinitialisées."
        : "Demo data reset to defaults.",
      "info"
    );
  };

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        role,
        setRole,
        usersByRole,
        currentUser,
        updateUserProfile,
        lang,
        setLang,
        currency,
        setCurrency,
        courses,
        learningPaths: INITIAL_LEARNING_PATHS,
        lightningLessons,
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
