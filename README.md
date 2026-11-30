# Proflink — Plateforme Internationale d'Éducation en Ligne (Frontend V1)

Frontend complet développé en **Next.js (App Router)**, **TypeScript strict** et **Tailwind CSS**, prêt à être connecté au futur backend **Django REST Framework + PostgreSQL**.

## Démarrage rapide

```bash
npm install
npm run dev
```

Ouvrez ensuite `http://localhost:3000`.

## Sélecteur de Rôle (Mode Démo)
Une barre flottante en bas à droite (**Mode Démo — Rôle actif**) permet de basculer en 1 clic entre :
- **Visiteur** (`/`, `/courses`, `/courses/[slug]`, `/checkout/[slug]`, `/login`, `/register`)
- **Élève** (`/student/dashboard`, `/student/courses/[slug]/learn`)
- **Professeur** (`/teacher/dashboard`, `/teacher/courses`, `/teacher/courses/new`)
- **Admin** (`/admin/dashboard`, `/admin/moderation`, `/admin/finance`)

## Architecture & Connexion Backend (Django REST)
- `/public/logo.png` : Logo officiel Proflink.
- `/types/index.ts` : Modèles TypeScript stricts (`User`, `Course`, `Chapter`, `Lesson`, `LiveSession`, `Transaction`, `Coupon`).
- `/lib/mock-data.ts` : Données internationales réalistes (FR/EN, EUR/USD).
- `/services/api.ts` : Client HTTP générique (`NEXT_PUBLIC_API_URL`) et fonctions prêtes à cibler les endpoints `/api/v1/*` de Django REST Framework.
- `/context/AppContext.tsx` : État réactif partagé (progression temps réel, commentaires, création de cours, modération, codes promo).

