from datetime import timedelta
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone

from courses.models import Category, Chapter, Course, Lesson, LiveSession
from enrollments.models import (
    Enrollment,
    LessonComment,
    LessonNote,
    LessonProgress,
    Review,
    Wishlist,
)
from notifications.models import Notification
from payments.models import Coupon, PayoutRequest, Transaction
from users.models import User


SAMPLE_PDF_BYTES = (
    b"%PDF-1.4\n"
    b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"
    b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"
    b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
    b"/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n"
    b"4 0 obj << /Length 68 >> stream\n"
    b"BT /F1 18 Tf 72 720 Td (Proflink - Guide Pedagogique Officiel PDF) Tj ET\n"
    b"endstream endobj\n"
    b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
    b"xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n"
    b"0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n"
    b"0000000359 00000 n \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n429\n%%EOF\n"
)


class Command(BaseCommand):
    help = "Peuple la base PostgreSQL proflink_db avec des données réalistes (idempotent)."

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Seeding Proflink PostgreSQL database..."))
        now = timezone.now()

        # 1. Users (1 Admin, 3 Verified Teachers, 1 Pending Teacher, 2 Students)
        admin_user, created = User.objects.get_or_create(
            email="admin@proflink.io",
            defaults={
                "username": "admin@proflink.io",
                "first_name": "Nadia",
                "last_name": "Benali",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "is_verified_teacher": True,
                "teacher_status": User.TeacherStatus.APPROVED,
                "country": "France",
                "timezone": "Europe/Paris (UTC+1)",
                "bio": "Directrice des Opérations & Modération Internationale Proflink.",
                "preferred_currency": "EUR",
                "preferred_language": "FR",
            },
        )
        if created:
            admin_user.set_password("Admin123!")
            admin_user.save()

        teachers_specs = [
            {
                "email": "marc.mercier@proflink.io",
                "first_name": "Marc",
                "last_name": "Mercier",
                "specialty": "Principal Full-Stack Architect (Next.js & Django)",
                "specialties": ["Next.js", "Django REST", "PostgreSQL", "TypeScript"],
                "country": "France",
                "timezone": "Europe/Paris (UTC+1)",
                "hourly_rate_eur": Decimal("95.00"),
                "bio": "12 ans d'expérience en architecture web internationale, formateur de plus de 14 000 développeurs en Europe, Afrique et Amérique du Nord.",
                "is_verified_teacher": True,
                "teacher_status": User.TeacherStatus.APPROVED,
                "preferred_language": "FR",
            },
            {
                "email": "sarah.chen@proflink.io",
                "first_name": "Sarah",
                "last_name": "Chen",
                "specialty": "Staff Product Designer & Design Systems Lead",
                "specialties": ["Figma", "Design Systems", "UX Research", "Accessibility"],
                "country": "Canada",
                "timezone": "America/Toronto (UTC-5)",
                "hourly_rate_eur": Decimal("110.00"),
                "bio": "Ex-Design Lead en SaaS B2B à Toronto. J'aide les designers à bâtir des interfaces internationales accessibles et mesurables.",
                "is_verified_teacher": True,
                "teacher_status": User.TeacherStatus.APPROVED,
                "preferred_language": "EN",
            },
            {
                "email": "amina.diallo@proflink.io",
                "first_name": "Dr. Amina",
                "last_name": "Diallo",
                "specialty": "Lead Data Scientist & Applied AI Researcher",
                "specialties": ["Python", "LLMs", "Machine Learning", "Data Engineering"],
                "country": "Sénégal",
                "timezone": "Africa/Dakar (UTC+0)",
                "hourly_rate_eur": Decimal("120.00"),
                "bio": "Docteure en Intelligence Artificielle, consultante internationale en déploiement de modèles RAG et analytique cloud.",
                "is_verified_teacher": True,
                "teacher_status": User.TeacherStatus.APPROVED,
                "preferred_language": "FR",
            },
            {
                "email": "lucas.bernard@proflink.io",
                "first_name": "Lucas",
                "last_name": "Bernard",
                "specialty": "Growth & B2B International Marketing Strategist",
                "specialties": ["SEO", "Paid Acquisition", "SaaS Growth"],
                "country": "Belgique",
                "timezone": "Europe/Brussels (UTC+1)",
                "hourly_rate_eur": Decimal("75.00"),
                "bio": "Candidature professeur en attente de validation par l'équipe Proflink.",
                "is_verified_teacher": False,
                "teacher_status": User.TeacherStatus.PENDING,
                "preferred_language": "FR",
            },
        ]
        teachers = {}
        for spec in teachers_specs:
            email = spec["email"]
            u, was_created = User.objects.get_or_create(
                email=email,
                defaults={
                    "username": email,
                    "role": User.Role.TEACHER,
                    **{k: v for k, v in spec.items() if k != "email"},
                },
            )
            if was_created:
                u.set_password("Teacher123!")
                u.save()
            teachers[email] = u

        students_specs = [
            {
                "email": "camille.laurent@proflink.io",
                "first_name": "Camille",
                "last_name": "Laurent",
                "country": "France",
                "timezone": "Europe/Paris (UTC+1)",
                "bio": "Product Builder en reconversion Full-Stack & IA.",
                "preferred_currency": "EUR",
                "preferred_language": "FR",
            },
            {
                "email": "daniel.okafor@proflink.io",
                "first_name": "Daniel",
                "last_name": "Okafor",
                "country": "United Kingdom",
                "timezone": "Europe/London (UTC+0)",
                "bio": "Software Engineer exploring distributed architectures and UX design.",
                "preferred_currency": "GBP",
                "preferred_language": "EN",
            },
        ]
        students = {}
        for spec in students_specs:
            email = spec["email"]
            u, was_created = User.objects.get_or_create(
                email=email,
                defaults={
                    "username": email,
                    "role": User.Role.STUDENT,
                    **{k: v for k, v in spec.items() if k != "email"},
                },
            )
            if was_created:
                u.set_password("Student123!")
                u.save()
            students[email] = u

        # 2. Categories
        categories_specs = [
            ("Développement & IA", "Development & AI", "dev-ia", "Code2", "Architectures web modernes, Python, Django et IA générative.", "Modern web architectures, Python, Django and Generative AI."),
            ("Design & UI/UX", "Design & UI/UX", "design-ui-ux", "Palette", "Design systems, Figma avancé et recherche utilisateur.", "Design systems, advanced Figma and UX research."),
            ("Data Science & Cloud", "Data Science & Cloud", "data-cloud", "Database", "Machine Learning, PostgreSQL, analytics et déploiement cloud.", "Machine Learning, PostgreSQL, analytics and cloud deployment."),
            ("Business & Finance", "Business & Finance", "business-finance", "TrendingUp", "Stratégie SaaS, finance d'entreprise et levée de fonds.", "SaaS strategy, corporate finance and fundraising."),
            ("Langues & Communication", "Languages & Communication", "langues-comm", "Globe2", "Anglais professionnel, prise de parole et leadership international.", "Business English, public speaking and global leadership."),
            ("Marketing Digital", "Digital Marketing", "marketing-digital", "Megaphone", "Acquisition internationale, SEO technique et analytics.", "Global acquisition, technical SEO and analytics."),
        ]
        categories = {}
        for name, name_en, slug, icon, desc, desc_en in categories_specs:
            cat, _ = Category.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "name_en": name_en,
                    "icon": icon,
                    "description": desc,
                    "description_en": desc_en,
                },
            )
            categories[slug] = cat

        # 3. Six complete courses (FR + EN, 5 published + 1 pending)
        courses_specs = [
            {
                "slug": "architecture-fullstack-nextjs-django-production",
                "title": "Architecture Full-Stack Next.js 15 & Django REST en Production",
                "subtitle": "Construisez, sécurisez et déployez une plateforme SaaS internationale avec PostgreSQL, JWT et Stripe.",
                "description": "Maîtrisez la stack hybride la plus demandée en entreprise : un frontend Next.js App Router ultra-rapide connecté à une API Django REST Framework robuste, sécurisée par JWT et sauvegardée sur PostgreSQL.",
                "teacher": teachers["marc.mercier@proflink.io"],
                "category": categories["dev-ia"],
                "level": Course.Level.INTERMEDIATE,
                "language": Course.Language.FR,
                "format": Course.Format.HYBRID,
                "price": Decimal("149.00"),
                "original_price": Decimal("199.00"),
                "status": Course.Status.PUBLISHED,
                "is_popular": True,
                "is_featured": True,
                "thumbnail_gradient": "from-navy via-[#0F2356] to-electric",
                "learning_objectives": [
                    "Concevoir un schéma PostgreSQL normalisé et performant avec Django ORM",
                    "Sécuriser une API REST avec SimpleJWT, CORS et permissions par rôle",
                    "Intégrer Stripe & PayPal pour la monétisation internationale",
                    "Connecter proprement Next.js TypeScript à Django REST Framework",
                ],
                "requirements": [
                    "Bases en Python et JavaScript/TypeScript",
                    "Un ordinateur avec Python 3.11+ et Node.js 20+",
                ],
                "chapters": [
                    (
                        "Fondations Django REST & PostgreSQL",
                        [
                            ("Architecture modulaire & CustomUser par e-mail", "Mise en place du projet Django, settings via .env et modèle utilisateur personnalisé.", 18, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, True),
                            ("Modélisation relationnelle & Migrations PostgreSQL", "Conception des relations ForeignKey, JSONField et indexation PostgreSQL.", 24, "pdf", "", False, True),
                        ],
                    ),
                    (
                        "Sécurité JWT, Paiements Internationaux & Live Q&A",
                        [
                            ("Authentification JWT & Permissions strictes DRF", "Protection des endpoints Élève, Professeur et Admin avec SimpleJWT.", 28, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", False, False),
                            ("Quiz de validation Architecture Full-Stack", "Vérifiez vos acquis sur les permissions DRF et le flux Stripe.", 12, "quiz", "", False, False),
                        ],
                    ),
                ],
                "live": ("Code Review Live : Déploiement Django + Next.js", "ZOOM", "https://zoom.us/j/98412005511", 3),
            },
            {
                "slug": "design-systems-international-figma-ui-ux",
                "title": "Scalable Design Systems & Accessible UI/UX in Figma",
                "subtitle": "Build multi-brand component libraries, design tokens, and developer-ready specs for global products.",
                "description": "Learn how top international product teams structure Figma variables, color contrast, responsive typography, and handoff workflows with Tailwind CSS.",
                "teacher": teachers["sarah.chen@proflink.io"],
                "category": categories["design-ui-ux"],
                "level": Course.Level.INTERMEDIATE,
                "language": Course.Language.EN,
                "format": Course.Format.RECORDED,
                "price": Decimal("119.00"),
                "original_price": Decimal("159.00"),
                "status": Course.Status.PUBLISHED,
                "is_popular": True,
                "is_featured": True,
                "thumbnail_gradient": "from-[#1E1B4B] via-[#312E81] to-electric",
                "learning_objectives": [
                    "Architect semantic design tokens for light and multi-currency interfaces",
                    "Build WCAG AA accessible component libraries in Figma",
                    "Streamline designer-to-developer handoff with Tailwind CSS",
                ],
                "requirements": ["Basic familiarity with Figma"],
                "chapters": [
                    (
                        "Token Architecture & Typography",
                        [
                            ("Foundations of Global Design Tokens", "Structuring spacing, color roles, and responsive grids.", 20, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, True),
                            ("Accessible Component Variants & Auto-Layout", "Hands-on workbook to build production-ready UI kits.", 32, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", False, True),
                        ],
                    ),
                ],
                "live": None,
            },
            {
                "slug": "ia-generative-rag-python-production",
                "title": "IA Générative, Agents & Systèmes RAG avec Python",
                "subtitle": "Passez du prototype notebook au déploiement d'assistants IA fiables, évalués et connectés à vos données.",
                "description": "Concevez des pipelines RAG performants, maîtrisez le chunking sémantique, les bases vectorielles et l'évaluation automatique des réponses LLM.",
                "teacher": teachers["amina.diallo@proflink.io"],
                "category": categories["data-cloud"],
                "level": Course.Level.ADVANCED,
                "language": Course.Language.FR,
                "format": Course.Format.HYBRID,
                "price": Decimal("179.00"),
                "original_price": Decimal("229.00"),
                "status": Course.Status.PUBLISHED,
                "is_popular": True,
                "is_featured": False,
                "thumbnail_gradient": "from-navy via-[#0E3A5D] to-[#0284C7]",
                "learning_objectives": [
                    "Concevoir un pipeline RAG complet avec embeddings et reranking",
                    "Réduire les hallucinations grâce aux métriques d'évaluation",
                    "Déployer une API IA scalable et monitorée",
                ],
                "requirements": ["Bonne maîtrise de Python 3"],
                "chapters": [
                    (
                        "Architecture RAG & Embeddings",
                        [
                            ("Comment fonctionne un pipeline RAG moderne", "De l'indexation documentaire à la génération augmentée.", 22, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, True),
                            ("Évaluation & Guardrails en production", "Guide complet des métriques de fidélité et de latence.", 26, "pdf", "", False, True),
                        ],
                    ),
                ],
                "live": ("Atelier Live : Débugger un pipeline RAG en temps réel", "GOOGLE_MEET", "https://meet.google.com/prf-rag-live", 5),
            },
            {
                "slug": "business-english-global-tech-leaders",
                "title": "Executive Business English for Global Tech & Product Teams",
                "subtitle": "Lead international meetings, pitch investors, and negotiate contracts with clarity and confidence.",
                "description": "Designed for non-native professionals working across Europe, North America, and Africa. Master crisp executive communication through live roleplay sessions.",
                "teacher": teachers["sarah.chen@proflink.io"],
                "category": categories["langues-comm"],
                "level": Course.Level.BEGINNER,
                "language": Course.Language.EN,
                "format": Course.Format.LIVE,
                "price": Decimal("0.00"),
                "original_price": None,
                "status": Course.Status.PUBLISHED,
                "is_popular": False,
                "is_featured": True,
                "thumbnail_gradient": "from-[#0F172A] via-[#1E3A8A] to-[#2563EB]",
                "learning_objectives": [
                    "Present product roadmaps clearly in 5 minutes",
                    "Handle tough stakeholder Q&A diplomatically",
                    "Write concise async updates for distributed teams",
                ],
                "requirements": ["A2/B1 English level"],
                "chapters": [
                    (
                        "High-Impact Executive Presentations",
                        [
                            ("The Pyramid Principle for Tech Pitches", "Lead with the conclusion and structure supporting data.", 16, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, False),
                            ("Async Communication Playbook", "Templates for Slack, PR reviews, and executive memos.", 15, "pdf", "", True, True),
                        ],
                    ),
                ],
                "live": ("Live Speaking Workshop: Pitch Your Product in 3 Minutes", "ZOOM", "https://zoom.us/j/98412008899", 2),
            },
            {
                "slug": "finance-saas-modelisation-international",
                "title": "Finance SaaS, Unit Economics & Expansion Internationale",
                "subtitle": "Pilotez votre MRR, LTV/CAC, TVA internationale et préparez votre levée de fonds Seed/Series A.",
                "description": "Un programme concret pour fondateurs et CFO : modélisation financière multi-devises (EUR/USD/GBP), gestion Stripe/PayPal et tableaux de bord investisseurs.",
                "teacher": teachers["marc.mercier@proflink.io"],
                "category": categories["business-finance"],
                "level": Course.Level.INTERMEDIATE,
                "language": Course.Language.FR,
                "format": Course.Format.RECORDED,
                "price": Decimal("99.00"),
                "original_price": Decimal("129.00"),
                "status": Course.Status.PUBLISHED,
                "is_popular": False,
                "is_featured": False,
                "thumbnail_gradient": "from-[#08163A] via-[#1E293B] to-[#0F766E]",
                "learning_objectives": [
                    "Calculer et optimiser le ratio LTV/CAC et le payback period",
                    "Structurer la facturation multi-devises EUR/USD/GBP",
                    "Construire un modèle financier 36 mois convaincant",
                ],
                "requirements": ["Notions de base sur tableur"],
                "chapters": [
                    (
                        "Métriques SaaS & Pricing International",
                        [
                            ("Comprendre MRR, Churn net et Unit Economics", "Les KPIs observés par les fonds internationaux.", 21, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, True),
                        ],
                    ),
                ],
                "live": None,
            },
            {
                "slug": "growth-marketing-b2b-international-2026",
                "title": "Growth Marketing B2B & Acquisition Internationale",
                "subtitle": "Stratégies SEO, LinkedIn Ads et funnels de conversion pour acquérir des clients sur 3 continents.",
                "description": "Cours complet en attente de validation par l'équipe de modération Proflink (démonstration du workflow Professeur -> Admin).",
                "teacher": teachers["lucas.bernard@proflink.io"],
                "category": categories["marketing-digital"],
                "level": Course.Level.BEGINNER,
                "language": Course.Language.FR,
                "format": Course.Format.RECORDED,
                "price": Decimal("89.00"),
                "original_price": None,
                "status": Course.Status.PENDING,
                "is_popular": False,
                "is_featured": False,
                "thumbnail_gradient": "from-[#08163A] via-[#1D4ED8] to-[#F59E0B]",
                "learning_objectives": [
                    "Construire un funnel d'acquisition B2B mesurable",
                    "Optimiser ses pages de vente pour la conversion internationale",
                ],
                "requirements": ["Aucun prérequis"],
                "chapters": [
                    (
                        "Acquisition & Positionnement",
                        [
                            ("Définir son ICP international", "Segmenter ses marchés cibles en Europe et Amérique du Nord.", 15, "video", "https://www.youtube.com/embed/dQw4w9WgXcQ", True, False),
                        ],
                    ),
                ],
                "live": None,
            },
        ]

        created_courses = {}
        for spec in courses_specs:
            course, _ = Course.objects.get_or_create(
                slug=spec["slug"],
                defaults={
                    "title": spec["title"],
                    "subtitle": spec["subtitle"],
                    "description": spec["description"],
                    "teacher": spec["teacher"],
                    "category": spec["category"],
                    "level": spec["level"],
                    "language": spec["language"],
                    "format": spec["format"],
                    "price": spec["price"],
                    "original_price": spec["original_price"],
                    "currency": "EUR",
                    "status": spec["status"],
                    "is_popular": spec["is_popular"],
                    "is_featured": spec["is_featured"],
                    "thumbnail_gradient": spec["thumbnail_gradient"],
                    "learning_objectives": spec["learning_objectives"],
                    "requirements": spec["requirements"],
                },
            )
            created_courses[spec["slug"]] = course

            if not course.chapters.exists():
                for ch_idx, (ch_title, lessons_list) in enumerate(spec["chapters"], start=1):
                    chapter = Chapter.objects.create(
                        course=course, title=ch_title, order=ch_idx
                    )
                    for l_idx, (
                        l_title,
                        l_desc,
                        l_dur,
                        l_type,
                        l_vid,
                        l_free,
                        has_pdf,
                    ) in enumerate(lessons_list, start=1):
                        quiz_data = []
                        if l_type == "quiz":
                            quiz_data = [
                                {
                                    "id": f"q-{chapter.id}-1",
                                    "question": "Quel header HTTP transporte le token d'accès SimpleJWT ?",
                                    "options": [
                                        "Authorization: Bearer <token>",
                                        "X-Session-Cookie: <token>",
                                        "Content-Type: jwt/token",
                                    ],
                                    "correctIndex": 0,
                                    "explanation": "SimpleJWT utilise par défaut le schéma standard Authorization: Bearer <access_token>.",
                                },
                                {
                                    "id": f"q-{chapter.id}-2",
                                    "question": "Quelle base de données relationnelle alimente le backend Proflink ?",
                                    "options": ["SQLite", "PostgreSQL", "MongoDB"],
                                    "correctIndex": 1,
                                    "explanation": "Proflink utilise PostgreSQL (proflink_db) pour l'intégrité transactionnelle.",
                                },
                            ]
                        lesson = Lesson.objects.create(
                            chapter=chapter,
                            title=l_title,
                            description=l_desc,
                            written_content=(
                                f"## {l_title}\n\n"
                                f"{l_desc}\n\n"
                                "### Points clés à retenir\n"
                                "- Structurez votre code de manière modulaire et maintenable.\n"
                                "- Vérifiez toujours les permissions et la validation côté serveur.\n"
                                "- Appliquez les exercices pratiques fournis dans le support PDF."
                            ),
                            order=l_idx,
                            lesson_type=l_type,
                            video_url=l_vid,
                            duration_minutes=l_dur,
                            is_free_preview=l_free,
                            quiz_questions=quiz_data,
                        )
                        if has_pdf:
                            pdf_name = f"{course.slug[:30]}-l{lesson.id}.pdf"
                            lesson.pdf_file.save(
                                pdf_name, ContentFile(SAMPLE_PDF_BYTES), save=True
                            )

            if spec["live"] and not course.live_sessions.exists():
                live_title, platform, url, days_ahead = spec["live"]
                LiveSession.objects.create(
                    course=course,
                    title=live_title,
                    start_datetime=now + timedelta(days=days_ahead, hours=17),
                    duration_minutes=60,
                    timezone=course.teacher.timezone,
                    meeting_url=url,
                    platform=platform,
                )

        # 4. Coupons
        coupons_specs = [
            ("WELCOME20", 20, 500, "Remise de bienvenue internationale (-20%)"),
            ("PROFLINK30", 30, 200, "Offre lancement partenaires Proflink (-30%)"),
            ("GLOBAL15", 15, 1000, "Code fidélité communauté (-15%)"),
        ]
        for code, pct, max_uses, desc in coupons_specs:
            Coupon.objects.get_or_create(
                code=code,
                defaults={
                    "discount_percent": pct,
                    "valid_until": now + timedelta(days=180),
                    "max_uses": max_uses,
                    "is_active": True,
                    "description": desc,
                },
            )

        # 5. Enrollments, Progress, Notes, Comments, Reviews, Wishlist
        camille = students["camille.laurent@proflink.io"]
        daniel = students["daniel.okafor@proflink.io"]
        c_fullstack = created_courses["architecture-fullstack-nextjs-django-production"]
        c_design = created_courses["design-systems-international-figma-ui-ux"]
        c_ai = created_courses["ia-generative-rag-python-production"]

        enr1, _ = Enrollment.objects.get_or_create(student=camille, course=c_fullstack)
        first_lesson = Lesson.objects.filter(chapter__course=c_fullstack).first()
        if first_lesson:
            LessonProgress.objects.get_or_create(
                enrollment=enr1,
                lesson=first_lesson,
                defaults={"is_completed": True, "completed_at": now},
            )
            enr1.recalculate_progress()
            LessonNote.objects.get_or_create(
                student=camille,
                lesson=first_lesson,
                defaults={
                    "content": "Penser à toujours définir AUTH_USER_MODEL avant la première migration Django.",
                    "timestamp_seconds": 320,
                },
            )
            if not LessonComment.objects.filter(lesson=first_lesson).exists():
                q_comment = LessonComment.objects.create(
                    user=camille,
                    lesson=first_lesson,
                    content="Super clair ! Est-ce que SimpleJWT fonctionne aussi avec le refresh silencieux côté Next.js ?",
                )
                LessonComment.objects.create(
                    user=c_fullstack.teacher,
                    lesson=first_lesson,
                    parent=q_comment,
                    content="Oui Camille ! Il suffit d'appeler /api/auth/refresh/ lorsque le token access expire.",
                )

        enr2, _ = Enrollment.objects.get_or_create(student=daniel, course=c_design)
        for les in Lesson.objects.filter(chapter__course=c_design):
            LessonProgress.objects.get_or_create(
                enrollment=enr2,
                lesson=les,
                defaults={"is_completed": True, "completed_at": now},
            )
        enr2.recalculate_progress()

        Wishlist.objects.get_or_create(student=camille, course=c_ai)

        Review.objects.get_or_create(
            student=camille,
            course=c_fullstack,
            defaults={
                "rating": 5,
                "comment": "Formation exceptionnelle, très concrète et immédiatement applicable sur un vrai projet SaaS.",
            },
        )
        Review.objects.get_or_create(
            student=daniel,
            course=c_design,
            defaults={
                "rating": 5,
                "comment": "Best Figma Design Systems course I have taken. Super structured and practical.",
            },
        )

        # 6. International Transactions (Stripe & PayPal) & Payouts
        if not Transaction.objects.exists():
            Transaction.objects.create(
                student=camille,
                course=c_fullstack,
                amount_paid=Decimal("149.00"),
                currency="EUR",
                payment_provider=Transaction.Provider.STRIPE,
                provider_transaction_id="cs_test_seed_001",
                status=Transaction.Status.COMPLETED,
            )
            Transaction.objects.create(
                student=daniel,
                course=c_design,
                amount_paid=Decimal("119.00"),
                currency="EUR",
                payment_provider=Transaction.Provider.PAYPAL,
                provider_transaction_id="PAYPAL-SEED-002",
                status=Transaction.Status.COMPLETED,
            )

        if not PayoutRequest.objects.exists():
            PayoutRequest.objects.create(
                teacher=teachers["marc.mercier@proflink.io"],
                amount=Decimal("100.00"),
                currency="EUR",
                payout_method="IBAN SEPA / SWIFT",
                destination="FR76 3000 6000 0112 3456 7890 189",
                status=PayoutRequest.Status.PAID,
                processed_at=now - timedelta(days=2),
            )

        # 7. Notifications
        if not Notification.objects.exists():
            Notification.objects.create(
                user=camille,
                title="Bienvenue sur Proflink !",
                title_en="Welcome to Proflink!",
                message="Votre cours « Architecture Full-Stack Next.js 15 & Django REST » est prêt.",
                message_en="Your course 'Full-Stack Next.js 15 & Django REST' is ready.",
                type=Notification.Type.ENROLLMENT,
                href=f"/student/courses/{c_fullstack.slug}/learn",
            )
            Notification.objects.create(
                user=teachers["marc.mercier@proflink.io"],
                title="Nouvelle inscription Stripe",
                title_en="New Stripe enrollment",
                message="Camille Laurent s'est inscrite à votre cours Full-Stack (+126.65 € net).",
                message_en="Camille Laurent enrolled in your Full-Stack course (+126.65 € net).",
                type=Notification.Type.PAYMENT,
                href="/teacher/earnings",
            )
            Notification.objects.create(
                user=admin_user,
                title="1 cours et 1 professeur en attente de validation",
                title_en="1 course and 1 teacher pending approval",
                message="Lucas Bernard a soumis un profil professeur et un nouveau cours à modérer.",
                message_en="Lucas Bernard submitted a teacher profile and a new course for review.",
                type=Notification.Type.MODERATION,
                href="/admin/moderation",
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Seed Proflink terminé avec succès ! "
                f"Users={User.objects.count()}, Categories={Category.objects.count()}, "
                f"Courses={Course.objects.count()}, Lessons={Lesson.objects.count()}, "
                f"Coupons={Coupon.objects.count()}."
            )
        )

