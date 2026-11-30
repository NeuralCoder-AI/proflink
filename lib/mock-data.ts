import {
  AppNotification,
  CategoryInfo,
  CoachingBooking,
  Coupon,
  Course,
  Enrollment,
  LearningPath,
  LessonNote,
  LightningLesson,
  LiveSession,
  PayoutRequest,
  Transaction,
  User,
} from "@/types";

export const DEMO_USERS: Record<"student" | "teacher" | "admin", User> = {
  student: {
    id: "usr-student-1",
    name: "Camille Laurent",
    email: "camille.laurent@proflink.io",
    role: "student",
    avatar: "",
    initials: "CL",
    title: "Product Designer & Développeuse Frontend",
    bio: "Passionnée par le design d'interfaces et le développement web moderne entre Paris et Montréal.",
    country: "France",
    timezone: "Europe/Paris (UTC+1)",
    joinedAt: "2026-02-14",
  },
  teacher: {
    id: "usr-teacher-1",
    name: "Dr. Marc-Antoine Mercier",
    email: "ma.mercier@proflink.io",
    role: "teacher",
    avatar: "",
    initials: "MM",
    title: "Principal Software Architect & Formateur International",
    bio: "Docteur en informatique (EPFL), 14 ans d'expérience dans la conception d'architectures distribuées Next.js, Python/Django et Cloud en Europe et Amérique du Nord.",
    country: "Suisse",
    timezone: "Europe/Zurich (UTC+1)",
    rating: 4.9,
    studentsCount: 4820,
    coursesCount: 4,
    specialties: [
      "Next.js",
      "Django REST",
      "Architecture Cloud",
      "Finance Tech",
    ],
    teacherStatus: "approved",
    portfolioUrl: "https://mercier-tech.ch",
    joinedAt: "2025-09-01",
  },
  admin: {
    id: "usr-admin-1",
    name: "Nadia Mansouri",
    email: "admin@proflink.io",
    role: "admin",
    avatar: "",
    initials: "NM",
    title: "Head of Global Operations & Trust",
    bio: "Responsable des opérations internationales, de la conformité pédagogique et de la qualité des formations Proflink.",
    country: "France",
    timezone: "Europe/Paris (UTC+1)",
    joinedAt: "2025-06-01",
  },
};

export const INSTRUCTORS: Record<string, User> = {
  mercier: DEMO_USERS.teacher,
  chen: {
    id: "usr-teacher-2",
    name: "David Chen",
    email: "david.chen@proflink.io",
    role: "teacher",
    avatar: "",
    initials: "DC",
    title: "Staff AI Research Engineer (Ex-Silicon Valley)",
    bio: "AI systems engineer specializing in production LLM agents, retrieval architectures, and scalable inference pipelines across North America, Europe, and Asia.",
    country: "United States",
    timezone: "America/Los_Angeles (UTC-8)",
    rating: 4.95,
    studentsCount: 6390,
    coursesCount: 3,
    specialties: ["Generative AI", "Python", "LLM Agents", "RAG"],
    teacherStatus: "approved",
    portfolioUrl: "https://davidchen-ai.dev",
    joinedAt: "2025-10-12",
  },
  rostova: {
    id: "usr-teacher-3",
    name: "Elena Rostova",
    email: "elena.rostova@proflink.io",
    role: "teacher",
    avatar: "",
    initials: "ER",
    title: "Lead Design Systems Architect",
    bio: "10+ ans en direction artistique produit et création de Design Systems multi-marques sur Figma, Tokens Studio et React.",
    country: "Canada",
    timezone: "America/Toronto (UTC-5)",
    rating: 4.85,
    studentsCount: 3150,
    coursesCount: 2,
    specialties: ["Figma", "UI/UX", "Design Systems", "Accessibilité"],
    teacherStatus: "approved",
    portfolioUrl: "https://elenarostova.design",
    joinedAt: "2025-11-05",
  },
  jenkins: {
    id: "usr-teacher-4",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@proflink.io",
    role: "teacher",
    avatar: "",
    initials: "SJ",
    title: "Executive Communication Coach (Cambridge Certified)",
    bio: "Former London executive coach helping international founders, engineers, and managers master high-stakes English communication.",
    country: "United Kingdom",
    timezone: "Europe/London (UTC+0)",
    rating: 4.92,
    studentsCount: 5210,
    coursesCount: 3,
    specialties: ["Business English", "Public Speaking", "Leadership"],
    teacherStatus: "approved",
    portfolioUrl: "https://sarahjenkins-coaching.co.uk",
    joinedAt: "2025-08-20",
  },
  diallo: {
    id: "usr-teacher-5",
    name: "Prof. Amadou Diallo",
    email: "amadou.diallo@proflink.io",
    role: "teacher",
    avatar: "",
    initials: "AD",
    title: "Professeur Agrégé de Mathématiques & Data Science",
    bio: "Enseignant-chercheur passionné par la pédagogie active, la science des données avec Python et la démocratisation du savoir numérique.",
    country: "Sénégal",
    timezone: "Africa/Dakar (UTC+0)",
    rating: 4.88,
    studentsCount: 8940,
    coursesCount: 5,
    specialties: ["Python", "Data Science", "Statistiques"],
    teacherStatus: "approved",
    portfolioUrl: "https://amadoudiallo-data.org",
    joinedAt: "2025-07-15",
  },
};

export const INITIAL_PENDING_TEACHERS: User[] = [
  {
    id: "usr-pending-1",
    name: "Sofia Benali",
    email: "sofia.benali@cloudcraft.io",
    role: "teacher",
    avatar: "",
    initials: "SB",
    title: "Senior Cloud & Kubernetes Architect (CKA)",
    bio: "Architecte Cloud certifiée CNCF avec 9 ans d'expérience sur AWS/GCP. Souhaite enseigner des bootcamps DevOps hybrides en français et anglais.",
    country: "Maroc",
    timezone: "Africa/Casablanca (UTC+1)",
    specialties: ["Kubernetes", "Docker", "CI/CD", "Terraform"],
    teacherStatus: "pending",
    portfolioUrl: "https://linkedin.com/in/sofiabenali-cloud",
    joinedAt: "2026-11-22",
  },
  {
    id: "usr-pending-2",
    name: "Lucas Meyer",
    email: "l.meyer@quantzurich.ch",
    role: "teacher",
    avatar: "",
    initials: "LM",
    title: "Quantitative Portfolio Manager, CFA",
    bio: "Spécialiste en gestion quantitative et valorisation d'actifs à Zurich. Propose un cursus complet sur Python appliqué aux marchés financiers.",
    country: "Suisse",
    timezone: "Europe/Zurich (UTC+1)",
    specialties: ["Quantitative Finance", "Risk Modeling", "Python"],
    teacherStatus: "pending",
    portfolioUrl: "https://quantzurich.ch/lucas-meyer",
    joinedAt: "2026-11-23",
  },
  {
    id: "usr-pending-3",
    name: "Hannah Brooks",
    email: "hannah@uxdublin.ie",
    role: "teacher",
    avatar: "",
    initials: "HB",
    title: "Principal UX Researcher",
    bio: "Lead UX Researcher in Dublin with 11 years conducting international user studies for SaaS products across Europe and North America.",
    country: "Ireland",
    timezone: "Europe/Dublin (UTC+0)",
    specialties: ["UX Research", "Product Discovery", "Usability Testing"],
    teacherStatus: "pending",
    portfolioUrl: "https://uxdublin.ie",
    joinedAt: "2026-11-24",
  },
];

export const CATEGORIES: CategoryInfo[] = [
  {
    id: "Développement & IA",
    nameFr: "Développement & IA",
    nameEn: "Development & AI",
    coursesCount: 48,
    iconName: "Code2",
    descriptionFr: "Next.js, Python, Django, Agents IA & Cloud",
    descriptionEn: "Next.js, Python, Django, AI Agents & Cloud",
  },
  {
    id: "Design & UI/UX",
    nameFr: "Design & UI/UX",
    nameEn: "Design & UI/UX",
    coursesCount: 29,
    iconName: "Palette",
    descriptionFr: "Figma, Design Systems, Recherche Utilisateur",
    descriptionEn: "Figma, Design Systems, User Research",
  },
  {
    id: "Business & Finance",
    nameFr: "Business & Finance",
    nameEn: "Business & Finance",
    coursesCount: 34,
    iconName: "TrendingUp",
    descriptionFr: "Modélisation financière, Stratégie, Startups",
    descriptionEn: "Financial Modeling, Strategy, Startups",
  },
  {
    id: "Langues & Communication",
    nameFr: "Langues & Communication",
    nameEn: "Languages & Communication",
    coursesCount: 41,
    iconName: "Globe2",
    descriptionFr: "Business English, Pitch, Négociation en direct",
    descriptionEn: "Business English, Pitching, Live Negotiation",
  },
  {
    id: "Data Science & Cloud",
    nameFr: "Data Science & Cloud",
    nameEn: "Data Science & Cloud",
    coursesCount: 26,
    iconName: "Database",
    descriptionFr: "Machine Learning, SQL, PostgreSQL, DevOps",
    descriptionEn: "Machine Learning, SQL, PostgreSQL, DevOps",
  },
  {
    id: "Marketing Digital",
    nameFr: "Marketing Digital",
    nameEn: "Digital Marketing",
    coursesCount: 19,
    iconName: "Megaphone",
    descriptionFr: "Growth B2B, SEO International, Acquisition",
    descriptionEn: "B2B Growth, Global SEO, Acquisition",
  },
];

export const INITIAL_LIVE_SESSIONS: LiveSession[] = [
  {
    id: "live-1",
    courseId: "crs-1",
    courseSlug: "architecture-nextjs-django-fullstack",
    courseTitle:
      "Architecture Full-Stack Moderne : Next.js, TypeScript & Django REST",
    title:
      "Revue d'architecture API & Authentification JWT multi-rôles (Q&A Live)",
    instructorName: "Dr. Marc-Antoine Mercier",
    scheduledAt: "2026-11-27T18:00:00+01:00",
    durationMinutes: 90,
    timezone: "Europe/Paris (UTC+1)",
    platform: "Zoom",
    meetingUrl: "https://zoom.us/j/94820194821",
    attendeesCount: 64,
  },
  {
    id: "live-2",
    courseId: "crs-2",
    courseSlug: "mastering-generative-ai-production",
    courseTitle: "Mastering Generative AI & LLM Agents in Production",
    title:
      "Live Lab: Evaluating Multi-Agent Tool Calling & Latency Optimization",
    instructorName: "David Chen",
    scheduledAt: "2026-11-28T19:30:00+01:00",
    durationMinutes: 120,
    timezone: "UTC+1 (10:30 PST / 13:30 EST)",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/prf-aiag-lab",
    attendeesCount: 112,
  },
  {
    id: "live-3",
    courseId: "crs-4",
    courseSlug: "business-english-executive-live",
    courseTitle:
      "Executive Business English : Négociation & Pitch International",
    title:
      "Interactive Roleplay: Defending Pricing & Closing Global Enterprise Deals",
    instructorName: "Sarah Jenkins",
    scheduledAt: "2026-11-30T17:30:00+01:00",
    durationMinutes: 75,
    timezone: "Europe/London (16:30 GMT / 17:30 CET)",
    platform: "Zoom",
    meetingUrl: "https://zoom.us/j/98112340912",
    attendeesCount: 28,
  },
  {
    id: "live-4",
    courseId: "crs-6",
    courseSlug: "corporate-finance-valuation-modeling",
    courseTitle: "Financial Modeling & Startup Valuation Masterclass",
    title: "Live Case Study: SaaS Series B DCF & Multiples Tear-Down",
    instructorName: "Dr. Marc-Antoine Mercier",
    scheduledAt: "2026-12-02T18:30:00+01:00",
    durationMinutes: 90,
    timezone: "Europe/Zurich (UTC+1)",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/prf-fin-dcf",
    attendeesCount: 47,
  },
];

const SAMPLE_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export const INITIAL_COURSES: Course[] = [
  {
    id: "crs-1",
    slug: "architecture-nextjs-django-fullstack",
    title:
      "Architecture Full-Stack Moderne : Next.js, TypeScript & Django REST",
    subtitle:
      "Concevez, sécurisez et déployez une plateforme SaaS internationale avec Next.js App Router, Django REST Framework et PostgreSQL.",
    description:
      "Ce cursus hybride combine des modules vidéo haute précision et des sessions d'architecture en direct chaque semaine. Vous apprendrez à structurer un frontend Next.js en TypeScript strict, à modéliser une API REST robuste sous Django & PostgreSQL, à gérer les paiements internationaux Stripe/PayPal et à industrialiser vos déploiements.",
    category: "Développement & IA",
    level: "Intermédiaire",
    language: "Français",
    format: "hybrid",
    priceEur: 89,
    priceUsd: 99,
    originalPriceEur: 129,
    originalPriceUsd: 145,
    isPopular: true,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#0D2B6B] to-[#0057FF]",
    rating: 4.9,
    reviewsCount: 342,
    studentsCount: 1840,
    totalDuration: "18h 30m",
    updatedAt: "Novembre 2026",
    status: "published",
    instructor: INSTRUCTORS.mercier,
    learningObjectives: [
      "Structurer une application Next.js App Router maintenable en TypeScript strict",
      "Concevoir des endpoints Django REST Framework performants avec PostgreSQL",
      "Implémenter l'authentification JWT, les rôles (Élève, Prof, Admin) et permissions",
      "Intégrer les paiements internationaux Stripe (Apple Pay / Google Pay) et PayPal",
    ],
    requirements: [
      "Bases solides en JavaScript/TypeScript et React",
      "Notions fondamentales de Python et des requêtes HTTP/REST",
    ],
    liveSessions: [INITIAL_LIVE_SESSIONS[0]],
    reviews: [
      {
        id: "rev-1",
        courseSlug: "architecture-nextjs-django-fullstack",
        authorId: "usr-rev-1",
        authorName: "Chloé Tremblay",
        authorInitials: "CT",
        authorCountry: "Canada",
        rating: 5,
        comment:
          "Le meilleur cours francophone sur le duo Next.js App Router + Django REST. Les sessions Live du vendredi permettent de débloquer des cas concrets d'architecture SaaS.",
        createdAt: "14 nov. 2026",
        verified: true,
      },
      {
        id: "rev-2",
        courseSlug: "architecture-nextjs-django-fullstack",
        authorId: "usr-rev-2",
        authorName: "Youssef El Amrani",
        authorInitials: "YE",
        authorCountry: "Maroc",
        rating: 5,
        comment:
          "Approche très rigoureuse : pas de code brouillon, tous les patterns PostgreSQL, JWT et webhooks Stripe sont prêts pour la production.",
        createdAt: "08 nov. 2026",
        verified: true,
      },
      {
        id: "rev-3",
        courseSlug: "architecture-nextjs-django-fullstack",
        authorId: "usr-rev-3",
        authorName: "Julien Vandenberghe",
        authorInitials: "JV",
        authorCountry: "Belgique",
        rating: 4,
        comment:
          "Contenu extrêmement dense et supports PDF impeccables. J'ai pu déployer notre plateforme interne en 3 semaines.",
        createdAt: "29 oct. 2026",
        verified: true,
      },
    ],
    chapters: [
      {
        id: "ch-101",
        title: "Chapitre 1 — Fondations & Design System Scalable",
        lessons: [
          {
            id: "les-101-1",
            title: "Vision d'architecture & découplage Next.js / Django REST",
            description:
              "Présentation complète de l'architecture cible, conventions de typage partagées et organisation des dossiers orientée domaine.",
            writtenContent: `## Pourquoi découpler Next.js (App Router) et Django REST Framework ?
Dans une plateforme éducative internationale moderne, séparer strictement le **frontend applicatif** (Next.js + TypeScript) et l'**API métier** (Django REST Framework + PostgreSQL) offre trois avantages décisifs :
- **Scalabilité indépendante :** le rendu React Server/Client absorbe les pics de trafic catalogue sur CDN tandis que PostgreSQL sécurise les transactions financières.
- **Contrat d'interface typé :** chaque serializer Django correspond exactement à une interface dans \`/types/index.ts\`.
- **Évolutivité mobile :** la même API REST \`/api/v1/\` pourra alimenter demain une application iOS/Android sans réécrire la logique métier.

\`\`\`typescript
// Exemple d'appel typé prêt pour un ViewSet Django REST Framework
export async function getCourseDetail(slug: string): Promise<Course> {
  return apiRequest<Course>(\`/courses/\${slug}/\`);
}
\`\`\`

[!ASTUCE]
Centralisez systématiquement vos appels réseau dans \`/services/api.ts\`. Ne placez jamais d'URL codée en dur directement dans vos composants React afin de faciliter la gestion des tokens JWT et du rafraîchissement automatique.

[!RETENIR]
Un bon découplage repose sur 3 piliers : **des types stricts côté Next.js**, **des serializers explicites côté Django**, et **une couche de service unique** qui isole l'état UI de la couche HTTP.`,
            duration: "16 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-1",
                title: "Schéma d'Architecture Cible Next.js + DRF (PDF)",
                fileName: "proflink-architecture-blueprint.pdf",
                fileSize: "2.4 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [
              {
                id: "cmt-1",
                lessonId: "les-101-1",
                authorId: "usr-student-9",
                authorName: "Thomas Girard",
                authorRole: "student",
                authorInitials: "TG",
                content:
                  "Excellente clarté sur la séparation entre la couche services/api.ts et les composants Server/Client ! Recommandez-vous d'utiliser OpenAPI pour générer les types ?",
                createdAt: "Il y a 2 jours",
              },
              {
                id: "cmt-2",
                lessonId: "les-101-1",
                authorId: "usr-teacher-1",
                authorName: "Dr. Marc-Antoine Mercier",
                authorRole: "teacher",
                authorInitials: "MM",
                content:
                  "Merci Thomas ! Tout à fait : avec drf-spectacular côté Django, vous pouvez générer le schéma OpenAPI 3 et synchroniser vos interfaces TypeScript automatiquement.",
                createdAt: "Il y a 1 jour",
              },
            ],
          },
          {
            id: "les-101-2",
            title: "Configuration Tailwind CSS & Tokens Typographiques",
            description:
              "Mise en place d'un système de design accessible, responsive mobile-first et fidèle à l'identité visuelle.",
            writtenContent: `## Construire des Design Tokens sémantiques
Plutôt que de disperser des codes hexadécimaux dans des dizaines de fichiers, définissez vos **tokens de marque** directement dans \`app/globals.css\` :
- **Couleur structurante (\`--color-navy: #08163A\`) :** dédiée aux titres \`Plus Jakarta Sans\`, à la navigation latérale et aux textes à fort contraste.
- **Couleur d'action (\`--color-electric: #0057FF\`) :** réservée aux CTA principaux, états actifs et barres de progression.
- **Couleur d'accentuation (\`--color-amber: #F59E0B\`) :** signale immédiatement les sessions **Live**, les notes étoilées et les badges clés.

[!RETENIR]
Respectez toujours un ratio de contraste minimum **WCAG AA (4.5:1)** entre vos textes courants et vos surfaces claires (\`#FFFFFF\` et \`#F8FAFC\`).`,
            duration: "24 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-2",
                title: "Checklist UI/UX & Tokens Design System",
                fileName: "design-tokens-checklist.pdf",
                fileSize: "1.1 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-101-3",
            title: "Guide de référence : Structure PostgreSQL & Indexation",
            description:
              "Support écrit complet sur la modélisation relationnelle des utilisateurs, cours, chapitres et transactions.",
            writtenContent: `## Modélisation relationnelle PostgreSQL d'une plateforme LMS
Ce module combine ce **cours écrit détaillé** et le **diagramme ERD téléchargeable en PDF** (onglet *Supports PDF*). Voici l'organisation des tables principales dans Django :
- **Table \`users_user\` :** stocke le rôle (\`student\`, \`teacher\`, \`admin\`), le fuseau horaire IANA et le statut de validation professeur.
- **Tables \`courses_course\`, \`courses_chapter\`, \`courses_lesson\` :** hiérarchie ordonnée via un champ \`position\` indexé et un \`slug\` unique pour le SEO.
- **Table \`billing_transaction\` :** trace chaque paiement Stripe / PayPal de façon immuable avec la devise d'origine et la commission calculée.

\`\`\`sql
CREATE INDEX idx_course_published_cat
ON courses_course (status, category, created_at DESC);
\`\`\`

[!ASTUCE]
Ajoutez une contrainte d'unicité composite \`UNIQUE(student_id, course_id)\` sur la table \`enrollments\` afin d'empêcher toute double inscription lors de webhooks Stripe concurrents.

[!RETENIR]
Téléchargez le PDF joint à cette leçon pour conserver sous les yeux l'ensemble des clés étrangères et index recommandés.`,
            duration: "15 min",
            type: "pdf",
            isFreePreview: false,
            attachments: [
              {
                id: "att-3",
                title: "Modèle Physique de Données PostgreSQL (ERD)",
                fileName: "postgresql-erd-schema.pdf",
                fileSize: "3.8 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
        ],
      },
      {
        id: "ch-102",
        title: "Chapitre 2 — API REST, Sécurité JWT & Paiements Internationaux",
        lessons: [
          {
            id: "les-102-1",
            title:
              "Serializers imbriqués & Optimisation select_related / prefetch_related",
            description:
              "Évitez le piège des requêtes N+1 sur le catalogue et les sommaires de cours complexes.",
            writtenContent: `## Éliminer définitivement le problème des requêtes N+1
Lorsqu'un élève charge la fiche d'un cours contenant **5 chapitres et 30 leçons**, un serializer naïf exécute des dizaines de requêtes SQL successives.

\`\`\`python
queryset = (
    Course.objects.filter(status="published")
    .select_related("instructor")
    .prefetch_related("chapters__lessons__attachments")
)
\`\`\`

[!RETENIR]
Utilisez **\`select_related\`** pour les relations \`ForeignKey\` / \`OneToOne\`, et **\`prefetch_related\`** pour les collections inversées (\`chapters\`, \`lessons\`, \`reviews\`).`,
            duration: "32 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [
              {
                id: "att-4",
                title: "Snippets d'optimisation ORM Django",
                fileName: "django-orm-optimization.pdf",
                fileSize: "1.6 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-102-2",
            title:
              "Webhooks Stripe & PayPal : Gestion multi-devises (EUR / USD / GBP)",
            description:
              "Implémentation idempotente des paiements par carte, Apple Pay, Google Pay et PayPal.",
            writtenContent: `## Sécuriser l'encaissement international par Webhooks
Ne débloquez jamais définitivement un cours sur la seule redirection navigateur : c'est le **webhook signé** (\`checkout.session.completed\` chez Stripe ou \`PAYMENT.CAPTURE.COMPLETED\` chez PayPal) qui fait foi côté serveur.
- Vérifiez systématiquement la signature cryptographique \`Stripe-Signature\`.
- Stockez l'\`event_id\` pour garantir l'**idempotence** si Stripe renvoie deux fois la notification.
- Calculez automatiquement la part professeur (**85 %**) et la commission plateforme (**15 %**).

[!ASTUCE]
Activez Apple Pay et Google Pay directement dans votre PaymentIntent Stripe : aucun code spécifique supplémentaire n'est requis côté backend.`,
            duration: "38 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [],
            comments: [],
          },
          {
            id: "les-102-3",
            title: "Session Live Hebdomadaire : Revue de code & Architecture Q&A",
            description:
              "Session interactive en direct sur Zoom avec correction de vos architectures et questions-réponses.",
            writtenContent: `## Guide de préparation à la Session Live sur Zoom
Cette session en direct de **90 minutes** est dédiée à l'analyse de vos propres dépôts de code et à vos questions d'architecture.

### Programme détaillé du Live
- **00:00 – 20:00 :** Audit en direct de deux architectures proposées par les élèves de la promotion.
- **20:00 – 60:00 :** Implémentation live du middleware JWT multi-rôles (Élève / Professeur / Admin).
- **60:00 – 90:00 :** Session ouverte Questions / Réponses au micro et partage d'écran.

[!ASTUCE]
Préparez vos questions à l'avance dans l'onglet **Questions** ou téléchargez la fiche PDF de préparation afin de suivre le codage en direct dans les meilleures conditions !`,
            duration: "90 min",
            type: "live",
            isFreePreview: false,
            liveSessionId: "live-1",
            attachments: [
              {
                id: "att-5",
                title: "Support de préparation Session Live #4",
                fileName: "live-qa-preparation.pdf",
                fileSize: "950 KB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-102-4",
            title: "Quiz d'évaluation — Architecture API, ORM & Webhooks",
            description:
              "Validez vos acquis sur le découplage Next.js/DRF, l'optimisation PostgreSQL et les webhooks Stripe.",
            writtenContent: `## Évaluation de fin de module
Obtenez un score minimum de **70 %** à ce quiz autocorrigé pour valider officiellement ce chapitre et gagner **+50 XP**.

[!ASTUCE]
Relisez les encadrés « À retenir » des leçons précédentes si vous hésitez sur la différence entre \`select_related\` et \`prefetch_related\`.`,
            duration: "10 min",
            type: "quiz",
            isFreePreview: false,
            passingScorePercent: 70,
            quizQuestions: [
              {
                id: "qz-101",
                question:
                  "Quelle méthode ORM Django permet d'éviter les requêtes N+1 sur une collection inversée (ex: chapters__lessons) ?",
                options: [
                  "only()",
                  "select_related()",
                  "prefetch_related()",
                  "defer()",
                ],
                correctIndex: 2,
                explanation:
                  "prefetch_related() exécute une requête séparée optimisée et effectue la jointure en Python pour les relations ManyToMany et ForeignKey inversées.",
              },
              {
                id: "qz-102",
                question:
                  "Quel mécanisme garantit de façon fiable côté serveur qu'un paiement international Stripe ou PayPal a bien abouti ?",
                options: [
                  "La simple redirection vers l'URL de succès navigateur",
                  "La vérification cryptographique d'un Webhook signé et idempotent",
                  "Un paramètre ?paid=true dans l'URL",
                  "Le localStorage du navigateur",
                ],
                correctIndex: 1,
                explanation:
                  "Seul un webhook signé (Stripe-Signature) traité de manière idempotente côté backend garantit l'authenticité du règlement.",
              },
              {
                id: "qz-103",
                question:
                  "Pourquoi isoler tous les appels HTTP dans /services/api.ts côté Next.js ?",
                options: [
                  "Pour centraliser le typage strict, l'authentification JWT et la gestion d'erreurs",
                  "Parce que React interdit fetch() ailleurs",
                  "Uniquement pour le CSS",
                  "Pour désactiver TypeScript",
                ],
                correctIndex: 0,
                explanation:
                  "Centraliser les appels dans /services/api.ts découple les composants UI des endpoints REST et simplifie l'ajout des headers JWT.",
              },
            ],
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-2",
    slug: "mastering-generative-ai-production",
    title: "Mastering Generative AI & LLM Agents in Production",
    subtitle:
      "Build reliable RAG pipelines, tool-calling AI agents, evaluation suites, and low-latency streaming UX with live engineering labs.",
    description:
      "Designed for software engineers and technical leads across the globe, this live cohort course goes far beyond toy prompts. Every week combines deep technical walkthroughs and hands-on Google Meet engineering labs covering structured outputs, hybrid vector search, guardrails, and cost telemetry.",
    category: "Développement & IA",
    level: "Avancé",
    language: "English",
    format: "live",
    priceEur: 129,
    priceUsd: 139,
    originalPriceEur: 179,
    originalPriceUsd: 195,
    isPopular: true,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#1E3A8A] to-[#0057FF]",
    rating: 4.95,
    reviewsCount: 418,
    studentsCount: 2150,
    totalDuration: "16h 00m",
    updatedAt: "November 2026",
    status: "published",
    instructor: INSTRUCTORS.chen,
    learningObjectives: [
      "Architect deterministic tool-calling and multi-step LLM agent workflows",
      "Build hybrid semantic + lexical RAG pipelines with automated eval benchmarks",
      "Deploy streaming Next.js AI interfaces with sub-second time-to-first-token",
      "Monitor token economics, latency budgets, and safety guardrails in production",
    ],
    requirements: [
      "Intermediate proficiency in Python or TypeScript",
      "Familiarity with REST APIs and async programming",
    ],
    liveSessions: [INITIAL_LIVE_SESSIONS[1]],
    reviews: [
      {
        id: "rev-201",
        courseSlug: "mastering-generative-ai-production",
        authorId: "usr-rev-201",
        authorName: "Liam O'Connor",
        authorInitials: "LO",
        authorCountry: "Ireland",
        rating: 5,
        comment:
          "Hands down the most practical LLM engineering course online. David's live debugging sessions saved our team months of trial and error on agent evals.",
        createdAt: "Nov 18, 2026",
        verified: true,
      },
      {
        id: "rev-202",
        courseSlug: "mastering-generative-ai-production",
        authorId: "usr-rev-202",
        authorName: "Kenji Takahashi",
        authorInitials: "KT",
        authorCountry: "Japan",
        rating: 5,
        comment:
          "Crystal clear architecture patterns for RAG and deterministic tool routing.",
        createdAt: "Nov 04, 2026",
        verified: true,
      },
    ],
    chapters: [
      {
        id: "ch-201",
        title: "Module 1 — Production LLM Foundations & Structured Outputs",
        lessons: [
          {
            id: "les-201-1",
            title: "From Prototype Prompts to Deterministic Systems",
            description:
              "Free preview lecture: Why 85% of LLM demos fail in production and the 4 pillars of reliable AI engineering.",
            writtenContent: `## Why Prototype Prompts Break in Production
Most proof-of-concept AI demos rely on unconstrained free-text outputs. At scale, even a **2% formatting failure rate** breaks downstream APIs and user trust.

### The 4 Pillars of Production AI Systems
- **Strict Schema Validation:** enforce JSON schemas on every model call before executing business logic.
- **Latency Budgeting:** separate time-to-first-token (streaming UX) from background verification jobs.
- **Deterministic Fallbacks:** pair primary frontier models with fast retry/routing policies.
- **Continuous Evals:** run automated golden-dataset checks on every prompt PR.

\`\`\`typescript
const result = await generateStructuredOutput({
  schema: AgentActionSchema,
  temperature: 0.1,
  maxRetries: 2,
});
\`\`\`

[!TAKEAWAY]
Treat prompts and tool schemas like versioned production code: **type them, benchmark them, and monitor every failure mode**.`,
            duration: "21 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-201",
                title: "Production AI Systems Workbook (PDF)",
                fileName: "ai-engineering-workbook.pdf",
                fileSize: "3.1 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [
              {
                id: "cmt-201",
                lessonId: "les-201-1",
                authorId: "usr-student-1",
                authorName: "Camille Laurent",
                authorRole: "student",
                authorInitials: "CL",
                content:
                  "The latency breakdown between prompt prefill and token decoding made everything click. Super practical!",
                createdAt: "3 days ago",
              },
            ],
          },
          {
            id: "les-201-2",
            title: "Schema Enforcement, Retries & Tool Routing Patterns",
            description:
              "Designing resilient tool declarations and fallback strategies under strict SLA constraints.",
            duration: "29 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [],
            comments: [],
          },
        ],
      },
      {
        id: "ch-202",
        title: "Module 2 — Live Engineering Labs & Agent Evaluations",
        lessons: [
          {
            id: "les-202-1",
            title:
              "Live Lab: Multi-Agent Tool Calling & Latency Optimization",
            description:
              "Hands-on interactive Google Meet workshop with live coding and architecture reviews.",
            duration: "120 min",
            type: "live",
            isFreePreview: false,
            liveSessionId: "live-2",
            attachments: [
              {
                id: "att-202",
                title: "Lab Starter Kit & Evaluation Rubric (PDF)",
                fileName: "agent-eval-rubric.pdf",
                fileSize: "1.9 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-202-2",
            title: "Automated Golden Datasets & LLM-as-a-Judge Pipelines",
            description:
              "Ship prompt and model upgrades safely using CI-integrated regression benchmarks.",
            duration: "34 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-3",
    slug: "design-system-figma-ui-ux",
    title: "Design Systems & UI/UX International avec Figma",
    subtitle:
      "Maîtrisez les variables Figma, l'auto-layout avancé, l'accessibilité WCAG AA et le handoff développeur parfait.",
    description:
      "Un parcours 100 % vidéo structuré étape par étape pour concevoir des interfaces numériques d'excellence. Idéal pour les designers, développeurs frontend et product managers souhaitant créer des produits cohérents, lisibles et adaptés au multilingue.",
    category: "Design & UI/UX",
    level: "Débutant",
    language: "Français",
    format: "video",
    priceEur: 59,
    priceUsd: 65,
    originalPriceEur: 89,
    originalPriceUsd: 99,
    isPopular: false,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#0057FF] via-[#1D4ED8] to-[#08163A]",
    rating: 4.85,
    reviewsCount: 198,
    studentsCount: 1290,
    totalDuration: "12h 15m",
    updatedAt: "Octobre 2026",
    status: "published",
    instructor: INSTRUCTORS.rostova,
    learningObjectives: [
      "Structurer une librairie de tokens (couleurs, typographie, espacements) dans Figma",
      "Créer des composants responsives avec Variants et Auto-Layout v5",
      "Garantir les contrastes WCAG AA et préparer le passage au code Tailwind CSS",
      "Documenter un Design System complet pour des équipes internationales",
    ],
    requirements: [
      "Aucun prérequis : un compte Figma gratuit suffit pour suivre l'intégralité du cours",
    ],
    liveSessions: [],
    reviews: [
      {
        id: "rev-301",
        courseSlug: "design-system-figma-ui-ux",
        authorId: "usr-rev-301",
        authorName: "Inès Benjelloun",
        authorInitials: "IB",
        authorCountry: "Maroc",
        rating: 5,
        comment:
          "Elena explique merveilleusement bien les Variables Figma et la nomenclature des tokens avec les développeurs Tailwind.",
        createdAt: "19 nov. 2026",
        verified: true,
      },
    ],
    chapters: [
      {
        id: "ch-301",
        title: "Chapitre 1 — Fondamentaux Visuels, Grille & Typographie",
        lessons: [
          {
            id: "les-301-1",
            title:
              "Anatomie d'une interface épurée : Hiérarchie, Espace blanc & Couleurs",
            description:
              "Aperçu gratuit : Comment extraire une palette équilibrée à partir d'une identité de marque.",
            writtenContent: `## La règle 60 – 30 – 10 appliquée aux interfaces modernes
Une interface lisible et internationale ne repose jamais sur la multiplication des couleurs, mais sur la maîtrise de **l'espace blanc** et de la hiérarchie visuelle :
- **60 % Surfaces neutres (\`#FFFFFF\` et \`#F8FAFC\`) :** laissent respirer le contenu pédagogique et réduisent la fatigue cognitive.
- **30 % Structure & Typographie (\`#08163A\`) :** ancrent les titres, la navigation et la lisibilité.
- **10 % Couleurs d'action et d'accent (\`#0057FF\` & \`#F59E0B\`) :** guident immédiatement l'œil vers l'action principale ou l'information clé.

[!ASTUCE]
Sur Figma, commencez toujours votre maquette en niveaux de gris pour valider la hiérarchie des tailles et des espacements avant d'appliquer la couleur !

[!RETENIR]
L'espace blanc n'est pas du « vide » : c'est l'outil principal qui sépare visuellement les idées sans surcharger l'écran de bordures.`,
            duration: "19 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-301",
                title: "Grille Typographique & Échelle Modulaire (PDF)",
                fileName: "figma-typography-scale.pdf",
                fileSize: "2.1 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-301-2",
            title: "Variables Figma & Architecture de Design Tokens",
            description:
              "Organisation sémantique des couleurs de surface, bordures, états hover/focus et badges.",
            duration: "27 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [],
            comments: [],
          },
        ],
      },
      {
        id: "ch-302",
        title: "Chapitre 2 — Composants Complexes & Handoff Frontend",
        lessons: [
          {
            id: "les-302-1",
            title: "Cartes, Tableaux de bord & Navigation Mobile-First",
            description:
              "Conception complète d'un dashboard responsive du mobile 375px à l'écran large 1440px.",
            duration: "35 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: false,
            attachments: [
              {
                id: "att-302",
                title: "Checklist Handoff Designer -> Développeur Next.js",
                fileName: "handoff-dev-checklist.pdf",
                fileSize: "1.4 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-4",
    slug: "business-english-executive-live",
    title:
      "Executive Business English : Négociation & Pitch International",
    subtitle:
      "Gain fluency, executive presence, and persuasive clarity in international meetings, investor pitches, and client negotiations.",
    description:
      "Taught live in small interactive groups by Cambridge-certified executive coach Sarah Jenkins, this program transforms passive English knowledge into confident leadership communication across European, North American, and Asian business cultures.",
    category: "Langues & Communication",
    level: "Intermédiaire",
    language: "English",
    format: "live",
    priceEur: 75,
    priceUsd: 82,
    isPopular: true,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#0F2963] to-[#F59E0B]",
    rating: 4.92,
    reviewsCount: 276,
    studentsCount: 1620,
    totalDuration: "10h 00m",
    updatedAt: "November 2026",
    status: "published",
    instructor: INSTRUCTORS.jenkins,
    learningObjectives: [
      "Structure crisp executive updates and investor pitches in natural English",
      "Handle tough Q&A, pricing objections, and cross-cultural negotiations diplomatically",
      "Eliminate common false friends and hesitation markers during live video calls",
      "Practice real-world scenarios live on Zoom with personalized pronunciation feedback",
    ],
    requirements: [
      "Intermediate reading/listening level (B1/B2 minimum recommended)",
      "Microphone and webcam recommended for live practice rooms",
    ],
    liveSessions: [INITIAL_LIVE_SESSIONS[2]],
    reviews: [
      {
        id: "rev-401",
        courseSlug: "business-english-executive-live",
        authorId: "usr-rev-401",
        authorName: "Antoine Delacroix",
        authorInitials: "AD",
        authorCountry: "France",
        rating: 5,
        comment:
          "Sarah corrige nos tournures en direct avec énormément de bienveillance et de précision. Idéal avant une levée de fonds internationale.",
        createdAt: "15 nov. 2026",
        verified: true,
      },
    ],
    chapters: [
      {
        id: "ch-401",
        title: "Part 1 — Executive Framing & High-Impact Openings",
        lessons: [
          {
            id: "les-401-1",
            title:
              "The Pyramid Principle: Sounding Clear & Senior in 60 Seconds",
            description:
              "Free preview lesson: Replace rambling explanations with structured executive framing.",
            duration: "15 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-401",
                title: "120 High-Impact Executive Phrases Cheat Sheet (PDF)",
                fileName: "executive-english-phrases.pdf",
                fileSize: "1.5 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-401-2",
            title: "Live Workshop: Defending Pricing & Closing Global Deals",
            description:
              "Live Zoom roleplay session in breakout trios with direct feedback from Sarah Jenkins.",
            duration: "75 min",
            type: "live",
            isFreePreview: false,
            liveSessionId: "live-3",
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-5",
    slug: "fondamentaux-python-data-science",
    title: "Fondamentaux Python & Analyse de Données par la Pratique",
    subtitle:
      "Démarrez gratuitement votre parcours en programmation Python, Pandas et visualisation de données avec des cas réels.",
    description:
      "Un cours d'introduction 100 % gratuit, conçu par le Prof. Amadou Diallo pour rendre la programmation Python et la Data Science accessibles à tous, sans prérequis. Chaque concept est illustré par des exercices concrets et des fiches PDF téléchargeables.",
    category: "Data Science & Cloud",
    level: "Débutant",
    language: "Français",
    format: "video",
    priceEur: 0,
    priceUsd: 0,
    isPopular: true,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#0A367E] to-[#0057FF]",
    rating: 4.88,
    reviewsCount: 612,
    studentsCount: 5430,
    totalDuration: "8h 45m",
    updatedAt: "Novembre 2026",
    status: "published",
    instructor: INSTRUCTORS.diallo,
    learningObjectives: [
      "Écrire des scripts Python propres (variables, fonctions, structures de données)",
      "Manipuler et nettoyer des jeux de données CSV/Excel avec Pandas",
      "Construire vos premiers graphiques analytiques clairs et interprétables",
    ],
    requirements: [
      "Aucun prérequis en programmation, accessible aux grands débutants",
    ],
    liveSessions: [],
    reviews: [
      {
        id: "rev-501",
        courseSlug: "fondamentaux-python-data-science",
        authorId: "usr-student-1",
        authorName: "Camille Laurent",
        authorInitials: "CL",
        authorCountry: "France",
        rating: 5,
        comment:
          "Incroyable qu'un cours d'une telle qualité pédagogique soit offert gratuitement. Merci Professeur Diallo !",
        createdAt: "25 oct. 2026",
        verified: true,
      },
    ],
    chapters: [
      {
        id: "ch-501",
        title: "Chapitre 1 — Premiers pas avec Python 3",
        lessons: [
          {
            id: "les-501-1",
            title:
              "Installer son environnement & écrire son premier programme",
            description:
              "Découverte guidée de Python, Jupyter et des types de base.",
            writtenContent: `## Bien démarrer avec Python 3 pour la Data Science
Python s'est imposé comme la langue universelle de l'analyse de données et de l'intelligence artificielle grâce à sa syntaxe claire et lisible, très proche de l'anglais courant.

### Vos 4 types de variables fondamentaux
- **\`int\` et \`float\` :** nombres entiers (\`42\`) et nombres décimaux (\`19.99\`).
- **\`str\` :** chaînes de caractères (\`"Bonjour Proflink"\`).
- **\`bool\` :** valeurs logiques (\`True\` ou \`False\`) essentielles pour filtrer des tableaux.

\`\`\`python
cours = "Python & Data Science"
nb_eleves = 5430
note_moyenne = 4.88
print(f"{cours} réunit {nb_eleves} élèves ({note_moyenne}/5)")
\`\`\`

[!ASTUCE]
Privilégiez toujours les **f-strings** (\`f"..."\`) introduites en Python 3.6 : elles sont plus lisibles et plus rapides que la concaténation avec \`+\`.

[!RETENIR]
Exécutez chaque bloc de code par vous-même dans un notebook Jupyter et téléchargez le **Mémo Syntaxe Python 3 (PDF)** juste à côté de cet onglet.`,
            duration: "18 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-501",
                title: "Mémo Syntaxe Python 3 en 2 pages (PDF)",
                fileName: "memo-python3.pdf",
                fileSize: "880 KB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-501-2",
            title: "Listes, Dictionnaires et Boucles appliqués aux données",
            description:
              "Structurer et parcourir efficacement des collections d'informations.",
            duration: "25 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [],
            comments: [],
          },
        ],
      },
      {
        id: "ch-502",
        title: "Chapitre 2 — Exploration de données avec Pandas",
        lessons: [
          {
            id: "les-502-1",
            title:
              "DataFrames, filtres conditionnels et agrégations statistiques",
            description:
              "Analyse complète d'un jeu de données e-commerce international.",
            duration: "31 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-502",
                title: "Cahier d'exercices corrigés Pandas (PDF)",
                fileName: "exercices-pandas-corriges.pdf",
                fileSize: "2.2 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-6",
    slug: "corporate-finance-valuation-modeling",
    title: "Financial Modeling & Startup Valuation Masterclass",
    subtitle:
      "Build institutional-grade 3-statement models, DCF valuations, and SaaS unit economics in Excel & Python.",
    description:
      "Master the exact financial modeling methodologies used by venture capital funds, investment banks, and CFOs. Combines self-paced technical modules with live valuation tear-downs on Google Meet.",
    category: "Business & Finance",
    level: "Avancé",
    language: "English",
    format: "hybrid",
    priceEur: 149,
    priceUsd: 165,
    originalPriceEur: 199,
    originalPriceUsd: 219,
    isPopular: false,
    isFeatured: true,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#172554] to-[#0057FF]",
    rating: 4.91,
    reviewsCount: 154,
    studentsCount: 980,
    totalDuration: "14h 20m",
    updatedAt: "October 2026",
    status: "published",
    instructor: INSTRUCTORS.mercier,
    learningObjectives: [
      "Build dynamic 3-statement financial models from scratch without circularity errors",
      "Value high-growth SaaS & marketplace companies using DCF and market multiples",
      "Analyze CAC, LTV, cohort retention, burn multiples, and dilution cap tables",
    ],
    requirements: [
      "Working knowledge of spreadsheets and basic accounting concepts",
    ],
    liveSessions: [INITIAL_LIVE_SESSIONS[3]],
    reviews: [],
    chapters: [
      {
        id: "ch-601",
        title: "Module 1 — SaaS Unit Economics & 3-Statement Architecture",
        lessons: [
          {
            id: "les-601-1",
            title: "ARR Bridges, Net Revenue Retention & Cohort Dynamics",
            description:
              "Free preview: How top-tier investors dissect recurring revenue quality.",
            duration: "22 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [
              {
                id: "att-601",
                title: "SaaS Valuation Metrics Reference Guide (PDF)",
                fileName: "saas-valuation-guide.pdf",
                fileSize: "2.7 MB",
                url: "/resources/guide-cours.pdf",
              },
            ],
            comments: [],
          },
          {
            id: "les-601-2",
            title: "Live Case Study: SaaS Series B DCF & Multiples Tear-Down",
            description:
              "Interactive live session reviewing a real-world Series B data room.",
            duration: "90 min",
            type: "live",
            isFreePreview: false,
            liveSessionId: "live-4",
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-7",
    slug: "growth-marketing-acquisition-b2b",
    title: "Growth Marketing & Acquisition Internationale B2B / SaaS",
    subtitle:
      "Construisez un moteur d'acquisition prévisible combinant SEO multilingue, LinkedIn Outbound et Product-Led Growth.",
    description:
      "Cours soumis à validation par l'équipe pédagogique Proflink. Ce programme détaille les frameworks d'acquisition utilisés pour scaler des offres B2B en Europe et en Amérique du Nord.",
    category: "Marketing Digital",
    level: "Intermédiaire",
    language: "Français",
    format: "video",
    priceEur: 69,
    priceUsd: 75,
    thumbnail: "",
    thumbnailGradient: "from-[#0057FF] via-[#0B3B9E] to-[#08163A]",
    rating: 0,
    reviewsCount: 0,
    studentsCount: 0,
    totalDuration: "9h 30m",
    updatedAt: "Novembre 2026",
    status: "pending",
    instructor: INSTRUCTORS.mercier,
    learningObjectives: [
      "Définir son ICP international et son positionnement différenciant",
      "Automatiser des campagnes d'acquisition B2B éthiques et à fort taux de réponse",
    ],
    requirements: ["Connaissance de base du marketing digital"],
    liveSessions: [],
    reviews: [],
    chapters: [
      {
        id: "ch-701",
        title: "Chapitre 1 — Positionnement ICP & Funnel AARRR",
        lessons: [
          {
            id: "les-701-1",
            title: "Cartographier son Ideal Customer Profile sur 3 marchés",
            description:
              "Méthodologie d'entretiens clients et matrice de segmentation.",
            duration: "20 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-8",
    slug: "cloud-devops-kubernetes-bootcamp",
    title: "Cloud Native DevOps : Docker, Kubernetes & CI/CD Live",
    subtitle:
      "Deploy resilient containerized microservices with GitHub Actions, Helm, Kubernetes, and Prometheus observability.",
    description:
      "Pending moderation bootcamp combining structured video labs and live cluster troubleshooting sessions.",
    category: "Data Science & Cloud",
    level: "Avancé",
    language: "English",
    format: "hybrid",
    priceEur: 119,
    priceUsd: 129,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#1E40AF] to-[#0057FF]",
    rating: 0,
    reviewsCount: 0,
    studentsCount: 0,
    totalDuration: "15h 00m",
    updatedAt: "November 2026",
    status: "pending",
    instructor: INITIAL_PENDING_TEACHERS[0],
    learningObjectives: [
      "Containerize multi-service applications with production Dockerfiles",
      "Operate Kubernetes clusters, Ingress controllers, and Horizontal Pod Autoscalers",
    ],
    requirements: ["Linux command line basics"],
    liveSessions: [],
    reviews: [],
    chapters: [
      {
        id: "ch-801",
        title: "Module 1 — Container Internals & Multi-Stage Builds",
        lessons: [
          {
            id: "les-801-1",
            title: "Linux Namespaces, Cgroups & Minimal Distroless Images",
            description: "Deep dive into secure container builds.",
            duration: "26 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
  {
    id: "crs-9",
    slug: "typescript-patterns-avances-frontend",
    title: "TypeScript Strict : Patterns Avancés pour Équipes Frontend",
    subtitle:
      "Génériques, inférence conditionnelle, validation d'API et architecture zéro-any pour applications critiques.",
    description:
      "Brouillon en cours de préparation par Dr. Marc-Antoine Mercier.",
    category: "Développement & IA",
    level: "Intermédiaire",
    language: "Français",
    format: "video",
    priceEur: 49,
    priceUsd: 55,
    thumbnail: "",
    thumbnailGradient: "from-[#08163A] via-[#0F2356] to-[#0057FF]",
    rating: 0,
    reviewsCount: 0,
    studentsCount: 0,
    totalDuration: "6h 40m",
    updatedAt: "Novembre 2026",
    status: "draft",
    instructor: INSTRUCTORS.mercier,
    learningObjectives: [
      "Maîtriser les types utilitaires avancés et les unions discriminées",
    ],
    requirements: ["Connaissance de base de TypeScript"],
    liveSessions: [],
    reviews: [],
    chapters: [
      {
        id: "ch-901",
        title: "Chapitre 1 — Modélisation par les types",
        lessons: [
          {
            id: "les-901-1",
            title: "Rendre les états impossibles non représentables",
            description: "Application concrète aux machines à états UI.",
            duration: "17 min",
            type: "video",
            videoUrl: SAMPLE_VIDEO_URL,
            isFreePreview: true,
            attachments: [],
            comments: [],
          },
        ],
      },
    ],
  },
];

export const INITIAL_ENROLLMENTS: Enrollment[] = [
  {
    courseSlug: "architecture-nextjs-django-fullstack",
    enrolledAt: "2026-11-02",
    completedLessonIds: ["les-101-1", "les-101-2", "les-101-3", "les-102-1"],
    lastAccessedLessonId: "les-102-2",
  },
  {
    courseSlug: "mastering-generative-ai-production",
    enrolledAt: "2026-11-12",
    completedLessonIds: ["les-201-1"],
    lastAccessedLessonId: "les-201-2",
  },
  {
    courseSlug: "fondamentaux-python-data-science",
    enrolledAt: "2026-10-18",
    completedLessonIds: ["les-501-1", "les-501-2", "les-502-1"],
    lastAccessedLessonId: "les-502-1",
  },
];

export const INITIAL_WISHLIST_SLUGS: string[] = [
  "design-system-figma-ui-ux",
  "business-english-executive-live",
];

export const INITIAL_LESSON_NOTES: LessonNote[] = [
  {
    id: "note-1",
    courseSlug: "architecture-nextjs-django-fullstack",
    lessonId: "les-101-1",
    lessonTitle: "Vision d'architecture & découplage Next.js / Django REST",
    content:
      "• Toujours isoler les appels HTTP dans /services/api.ts pour faciliter le passage aux ViewSets Django REST.\n• Utiliser drf-spectacular pour générer le contrat OpenAPI.",
    updatedAt: "24 nov. 2026 · 15:10",
  },
];

export const INITIAL_PAYOUTS: PayoutRequest[] = [
  {
    id: "pay-1",
    reference: "VIR-2026-4091",
    amountEur: 3450,
    method: "Stripe Connect",
    destination: "CH93 •••• •••• 4812 (UBS Genève)",
    status: "paid",
    createdAt: "2026-11-01",
  },
  {
    id: "pay-2",
    reference: "VIR-2026-3812",
    amountEur: 2890,
    method: "IBAN SEPA / SWIFT",
    destination: "CH93 •••• •••• 4812 (UBS Genève)",
    status: "paid",
    createdAt: "2026-10-01",
  },
  {
    id: "pay-3",
    reference: "VIR-2026-3490",
    amountEur: 2610,
    method: "Stripe Connect",
    destination: "CH93 •••• •••• 4812 (UBS Genève)",
    status: "paid",
    createdAt: "2026-09-01",
  },
];

export const MONTHLY_REVENUE_SERIES = [
  { monthFr: "Juin", monthEn: "Jun", videoEur: 2150, liveEur: 1240 },
  { monthFr: "Juil.", monthEn: "Jul", videoEur: 2480, liveEur: 1520 },
  { monthFr: "Août", monthEn: "Aug", videoEur: 2290, liveEur: 1380 },
  { monthFr: "Sept.", monthEn: "Sep", videoEur: 3120, liveEur: 1940 },
  { monthFr: "Oct.", monthEn: "Oct", videoEur: 3560, liveEur: 2310 },
  { monthFr: "Nov.", monthEn: "Nov", videoEur: 4190, liveEur: 2680 },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    targetRole: "student",
    titleFr: "Attestation officielle disponible 🎓",
    titleEn: "Certificate unlocked 🎓",
    bodyFr:
      "Vous avez complété 100 % du cours Fondamentaux Python & Analyse de Données.",
    bodyEn:
      "You completed 100% of Python & Data Science Fundamentals.",
    href: "/student/dashboard?tab=certificates",
    read: false,
    createdAt: "Il y a 15 min",
    category: "achievement",
  },
  {
    id: "notif-2",
    targetRole: "student",
    titleFr: "Rappel Session Live demain à 18:00",
    titleEn: "Live Session Tomorrow at 18:00",
    bodyFr:
      "Dr. Marc-Antoine Mercier anime la revue d'architecture API sur Zoom.",
    bodyEn:
      "Dr. Marc-Antoine Mercier hosts the API Architecture Review on Zoom.",
    href: "/student/dashboard",
    read: false,
    createdAt: "Il y a 2 h",
    category: "enrollment",
  },
  {
    id: "notif-3",
    targetRole: "teacher",
    titleFr: "Nouvel élève inscrit (Stripe)",
    titleEn: "New student enrolled (Stripe)",
    bodyFr:
      "Camille Laurent a rejoint Architecture Full-Stack Moderne (+75,65 € net).",
    bodyEn:
      "Camille Laurent joined Modern Full-Stack Architecture (+€75.65 net).",
    href: "/teacher/earnings",
    read: false,
    createdAt: "Il y a 28 min",
    category: "payment",
  },
  {
    id: "notif-4",
    targetRole: "teacher",
    titleFr: "Cours en cours de modération",
    titleEn: "Course pending moderation",
    bodyFr:
      "Votre cours « Growth Marketing & Acquisition B2B » est en cours de revue par l'Admin.",
    bodyEn:
      "Your course 'B2B Growth Marketing' is currently under Admin review.",
    href: "/teacher/courses",
    read: false,
    createdAt: "Hier",
    category: "moderation",
  },
  {
    id: "notif-5",
    targetRole: "admin",
    titleFr: "2 cours & 3 professeurs à modérer",
    titleEn: "2 courses & 3 instructors awaiting review",
    bodyFr:
      "Sofia Benali et Dr. Marc-Antoine Mercier ont soumis des contenus en attente.",
    bodyEn:
      "Sofia Benali and Dr. Marc-Antoine Mercier have pending submissions.",
    href: "/admin/moderation",
    read: false,
    createdAt: "Il y a 10 min",
    category: "moderation",
  },
  {
    id: "notif-6",
    targetRole: "admin",
    titleFr: "Paiement international Apple Pay reçu",
    titleEn: "International Apple Pay payment received",
    bodyFr:
      "Transaction PRF-2026-88409 validée (Liam O'Connor · Irlande).",
    bodyEn:
      "Transaction PRF-2026-88409 confirmed (Liam O'Connor · Ireland).",
    href: "/admin/finance",
    read: true,
    createdAt: "Il y a 3 h",
    category: "payment",
  },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "txn-1001",
    reference: "PRF-2026-88412",
    studentName: "Camille Laurent",
    studentEmail: "camille.laurent@proflink.io",
    studentCountry: "France",
    courseSlug: "architecture-nextjs-django-fullstack",
    courseTitle:
      "Architecture Full-Stack Moderne : Next.js, TypeScript & Django REST",
    teacherName: "Dr. Marc-Antoine Mercier",
    amountEur: 89,
    amountUsd: 99,
    currency: "EUR",
    commissionEur: 13.35,
    paymentMethod: "stripe_card",
    status: "completed",
    createdAt: "2026-11-24 14:22",
  },
  {
    id: "txn-1002",
    reference: "PRF-2026-88409",
    studentName: "Liam O'Connor",
    studentEmail: "liam.oconnor@dublintech.ie",
    studentCountry: "Ireland",
    courseSlug: "mastering-generative-ai-production",
    courseTitle: "Mastering Generative AI & LLM Agents in Production",
    teacherName: "David Chen",
    amountEur: 103.2,
    amountUsd: 111.2,
    currency: "USD",
    commissionEur: 15.48,
    paymentMethod: "apple_pay",
    couponCode: "WELCOME20",
    status: "completed",
    createdAt: "2026-11-24 11:08",
  },
  {
    id: "txn-1003",
    reference: "PRF-2026-88397",
    studentName: "Chloé Tremblay",
    studentEmail: "c.tremblay@umontreal.ca",
    studentCountry: "Canada",
    courseSlug: "corporate-finance-valuation-modeling",
    courseTitle: "Financial Modeling & Startup Valuation Masterclass",
    teacherName: "Dr. Marc-Antoine Mercier",
    amountEur: 149,
    amountUsd: 165,
    currency: "USD",
    commissionEur: 22.35,
    paymentMethod: "paypal",
    status: "completed",
    createdAt: "2026-11-23 19:45",
  },
  {
    id: "txn-1004",
    reference: "PRF-2026-88385",
    studentName: "Kenji Takahashi",
    studentEmail: "kenji.t@tokyolabs.jp",
    studentCountry: "Japan",
    courseSlug: "business-english-executive-live",
    courseTitle:
      "Executive Business English : Négociation & Pitch International",
    teacherName: "Sarah Jenkins",
    amountEur: 75,
    amountUsd: 82,
    currency: "GBP",
    commissionEur: 11.25,
    paymentMethod: "google_pay",
    status: "completed",
    createdAt: "2026-11-23 09:14",
  },
  {
    id: "txn-1005",
    reference: "PRF-2026-88362",
    studentName: "Inès Benjelloun",
    studentEmail: "ines.b@studio-casa.ma",
    studentCountry: "Maroc",
    courseSlug: "design-system-figma-ui-ux",
    courseTitle: "Design Systems & UI/UX International avec Figma",
    teacherName: "Elena Rostova",
    amountEur: 53.1,
    amountUsd: 58.5,
    currency: "EUR",
    commissionEur: 7.97,
    paymentMethod: "stripe_card",
    couponCode: "PROFLINK10",
    status: "completed",
    createdAt: "2026-11-22 16:30",
  },
  {
    id: "txn-1006",
    reference: "PRF-2026-88340",
    studentName: "Jonas Lindqvist",
    studentEmail: "jonas@nordicscale.se",
    studentCountry: "Sweden",
    courseSlug: "architecture-nextjs-django-fullstack",
    courseTitle:
      "Architecture Full-Stack Moderne : Next.js, TypeScript & Django REST",
    teacherName: "Dr. Marc-Antoine Mercier",
    amountEur: 89,
    amountUsd: 99,
    currency: "EUR",
    commissionEur: 13.35,
    paymentMethod: "paypal",
    status: "refunded",
    createdAt: "2026-11-20 10:05",
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: "cpn-1",
    code: "WELCOME20",
    discountType: "percentage",
    discountValue: 20,
    active: true,
    usageCount: 142,
    maxUsage: 500,
    expiresAt: "2027-03-31",
    description: "Offre de bienvenue nouveaux élèves (-20%)",
  },
  {
    id: "cpn-2",
    code: "PROFLINK10",
    discountType: "percentage",
    discountValue: 10,
    active: true,
    usageCount: 89,
    maxUsage: 1000,
    expiresAt: "2027-06-30",
    description: "Code partenaire international permanent (-10%)",
  },
  {
    id: "cpn-3",
    code: "GLOBAL15",
    discountType: "fixed",
    discountValue: 15,
    active: true,
    usageCount: 34,
    maxUsage: 200,
    expiresAt: "2027-01-31",
    description: "Réduction fixe sur les bootcamps Live (-15 € / $ / £)",
  },
  {
    id: "cpn-4",
    code: "SUMMER25",
    discountType: "percentage",
    discountValue: 25,
    active: false,
    usageCount: 250,
    maxUsage: 250,
    expiresAt: "2026-09-01",
    description: "Campagne estivale expirée (-25%)",
  },
];

export function getAllKnownInstructors(
  courses: Course[],
  teacherOverride?: User
): User[] {
  const byId = new Map<string, User>();
  Object.values(INSTRUCTORS).forEach((inst) => byId.set(inst.id, inst));
  courses.forEach((c) => byId.set(c.instructor.id, c.instructor));
  if (teacherOverride) {
    byId.set(teacherOverride.id, teacherOverride);
  }
  return Array.from(byId.values());
}

export const INITIAL_LIGHTNING_LESSONS: LightningLesson[] = [
  {
    id: "ll-1",
    titleFr: "Construire une API Django REST prête pour 100k utilisateurs en 30 min",
    titleEn: "Architecting a 100k-User Django REST API in 30 Minutes",
    subtitleFr:
      "Mini-atelier Live gratuit : indexation PostgreSQL, cache Redis et erreurs fatales à éviter.",
    subtitleEn:
      "Free 30-min live teardown: PostgreSQL indexing, caching, and production pitfalls.",
    category: "Développement & IA",
    instructor: INSTRUCTORS.mercier,
    scheduledAt: "2026-11-26T18:30:00+01:00",
    durationMinutes: 30,
    timezone: "Europe/Paris (UTC+1)",
    platform: "Zoom",
    meetingUrl: "https://zoom.us/j/9910023812",
    registeredCount: 318,
    relatedCourseSlug: "architecture-nextjs-django-fullstack",
    keyTopicsFr: [
      "Audit en direct d'une requête SQL lente",
      "Structuration JWT + Permissions multi-rôles",
      "Q&A ouvert de 10 minutes avec Dr. Mercier",
    ],
    keyTopicsEn: [
      "Live slow SQL query teardown",
      "Multi-role JWT permission architecture",
      "10-minute live Q&A with Dr. Mercier",
    ],
  },
  {
    id: "ll-2",
    titleFr: "Pourquoi 85 % des Agents IA échouent en production (et comment les fiabiliser)",
    titleEn: "Why 85% of AI Agents Fail in Production (& How to Fix Them)",
    subtitleFr:
      "Session Lightning gratuite animée depuis San Francisco par David Chen.",
    subtitleEn:
      "Free live engineering lightning session hosted by David Chen.",
    category: "Développement & IA",
    instructor: INSTRUCTORS.chen,
    scheduledAt: "2026-11-28T17:00:00+01:00",
    durationMinutes: 30,
    timezone: "UTC+1 (08:00 PST / 11:00 EST)",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/prf-light-ai",
    registeredCount: 492,
    relatedCourseSlug: "mastering-generative-ai-production",
    keyTopicsFr: [
      "Évaluations automatisées (Golden Datasets)",
      "Réduire la latence perçue sous 400ms",
      "Patterns de routage d'outils déterministes",
    ],
    keyTopicsEn: [
      "Automated Golden Dataset evaluations",
      "Cutting perceived latency below 400ms",
      "Deterministic tool-routing patterns",
    ],
  },
  {
    id: "ll-3",
    titleFr: "Défendre ses tarifs en anglais face à un client international",
    titleEn: "Defending Your Pricing in High-Stakes International Calls",
    subtitleFr:
      "5 structures de phrases exécutives immédiates pour ne plus jamais céder sur vos marges.",
    subtitleEn:
      "5 executive English frameworks to handle budget pushback with poise.",
    category: "Langues & Communication",
    instructor: INSTRUCTORS.jenkins,
    scheduledAt: "2026-11-29T18:00:00+01:00",
    durationMinutes: 30,
    timezone: "Europe/London (17:00 GMT / 18:00 CET)",
    platform: "Zoom",
    meetingUrl: "https://zoom.us/j/9731192019",
    registeredCount: 245,
    relatedCourseSlug: "business-english-executive-live",
    keyTopicsFr: [
      "Remplacer les excuses par un cadrage de valeur",
      "Jeu de rôle en direct sur 2 cas réels",
      "Fiche mémo PDF offerte aux inscrits",
    ],
    keyTopicsEn: [
      "Replacing apologetic phrasing with value framing",
      "Live roleplay on 2 enterprise scenarios",
      "Free cheat-sheet PDF for attendees",
    ],
  },
];

export const INITIAL_LEARNING_PATHS: LearningPath[] = [
  {
    id: "path-1",
    slug: "architecte-fullstack-ia-international",
    titleFr: "Parcours Architecte Full-Stack & IA Générative",
    titleEn: "Full-Stack & Generative AI Architect Career Path",
    subtitleFr:
      "De la maîtrise de Python jusqu'au déploiement d'applications Next.js, Django REST et d'Agents LLM en production.",
    subtitleEn:
      "Progress from Python fundamentals to production Next.js, Django REST, and LLM Agent systems.",
    targetRoleFr: "Staff / Senior Full-Stack & AI Engineer",
    targetRoleEn: "Senior Full-Stack & AI Engineer",
    estimatedWeeks: 10,
    averageSalaryText: "75 000 € – 135 000 € / an",
    courseSlugs: [
      "fondamentaux-python-data-science",
      "architecture-nextjs-django-fullstack",
      "mastering-generative-ai-production",
    ],
    badgeColor: "from-[#08163A] via-[#0D2B6B] to-[#0057FF]",
  },
  {
    id: "path-2",
    slug: "product-design-leadership-global",
    titleFr: "Parcours Product Design & Communication Exécutive",
    titleEn: "Global Product Design & Executive Communication Path",
    subtitleFr:
      "Concevez des Design Systems scalables sur Figma et présentez vos décisions produit en anglais à des comités internationaux.",
    subtitleEn:
      "Build multi-brand Figma Design Systems and pitch product strategy fluently in international settings.",
    targetRoleFr: "Lead Product Designer / Design Manager",
    targetRoleEn: "Lead Product Designer",
    estimatedWeeks: 7,
    averageSalaryText: "65 000 € – 115 000 € / an",
    courseSlugs: [
      "design-system-figma-ui-ux",
      "business-english-executive-live",
    ],
    badgeColor: "from-[#0057FF] via-[#1D4ED8] to-[#08163A]",
  },
  {
    id: "path-3",
    slug: "data-finance-quantitative-cfo",
    titleFr: "Parcours Data Analytics & Modélisation Financière",
    titleEn: "Data Analytics & Startup Financial Modeling Path",
    subtitleFr:
      "Combinez l'analyse de données Python/Pandas avec la valorisation DCF et le pilotage financier SaaS.",
    subtitleEn:
      "Combine Python/Pandas analytics with institutional-grade 3-statement and DCF startup valuation.",
    targetRoleFr: "FP&A Lead / Startup CFO / VC Analyst",
    targetRoleEn: "FP&A Lead / VC Analyst",
    estimatedWeeks: 8,
    averageSalaryText: "70 000 € – 140 000 € / an",
    courseSlugs: [
      "fondamentaux-python-data-science",
      "corporate-finance-valuation-modeling",
    ],
    badgeColor: "from-[#08163A] via-[#0F2963] to-[#F59E0B]",
  },
];

export const INITIAL_COACHING_BOOKINGS: CoachingBooking[] = [
  {
    id: "coach-1",
    teacherId: "usr-teacher-1",
    teacherName: "Dr. Marc-Antoine Mercier",
    studentName: "Camille Laurent",
    dateLabel: "Lun. 30 nov. 2026",
    timeSlot: "17:00 – 17:30 CET",
    ScheduledIso: "2026-11-30T17:00:00+01:00",
    durationMinutes: 30,
    priceEur: 45,
    topic: "Revue personnalisée du schéma PostgreSQL & endpoints Django REST",
    meetingUrl: "https://meet.google.com/prf-1on1-mercier",
    status: "confirmed",
  },
];
