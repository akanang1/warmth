# ✦ Halo — A global relationship platform for serious adults

Halo is built for people who are done playing games — a verified, global community
mostly for ages 35+ (open to 18+) where intent matters more than swipes.
Built with **Next.js 14**, **Supabase** (auth + database + realtime), and TypeScript.

---

## The model

**Free plan:**
- Browse globally, filter by country/city/religion
- 20 likes per month
- 3 "Intros" (first messages) per month
- Full Verified ✓ badge eligibility

**Halo Plus ($9.99/month):**
- Unlimited likes
- Unlimited Intros
- Halo Plus badge — visible proof of seriousness
- Priority visibility in Browse
- See who liked you first

**Why this works:** the biggest complaint across every dating app is that people can't
tell who's serious. Making the first message a limited resource (an "Intro") means
nobody sends one carelessly — every conversation that starts on Halo starts with intent.

---

## Features

| Feature | Status |
|---|---|
| Email/password auth (Supabase Auth) | ✅ |
| Forgot password flow | ✅ |
| 3-step global profile creation (18+, country/city) | ✅ |
| Manual photo moderation by admin | ✅ |
| Browse global profiles with filters | ✅ |
| Like / Pass (soft decline, no notification) | ✅ |
| Monthly like cap for free users (20/mo) | ✅ |
| Mutual like → auto match + conversation (DB trigger) | ✅ |
| Intro system — first message costs 1 of 3 free Intros/mo | ✅ |
| Halo Plus subscription tier (unlimited likes + intros) | ✅ |
| Real-time messaging (Supabase Realtime) | ✅ |
| Phone number / bank detail auto-redaction in chat | ✅ |
| Safety disclaimer on every chat | ✅ |
| Report system (5 categories) + auto-restrict after 3 reports | ✅ |
| Profile editing | ✅ |
| Row Level Security on all tables | ✅ |

---

## Quick start

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → create a free project
2. Dashboard → **SQL Editor** → paste and run `supabase/migrations/001_initial_schema.sql`
3. Authentication → Providers → **Email** is on by default ✓
4. Authentication → URL Configuration → set **Site URL** to your live domain (not localhost) once deployed

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run locally

```bash
npm install
npm run dev
```

---

## Deploy to Vercel

Push to GitHub, then import the repo on [vercel.com](https://vercel.com).
Add the two environment variables above before or after the first deploy
(Project → Settings → Environment Variables → Redeploy).

---

## Project structure

```
warmth/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Routing: landing → signup → app
│   │   ├── reset-password/page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui.tsx                # Design system, locations, badges, UpgradeModal
│   │   ├── LandingPage.tsx
│   │   ├── AuthPage.tsx          # Sign in / sign up / forgot password
│   │   ├── SignupFlow.tsx        # 3-step global onboarding
│   │   ├── AppShell.tsx
│   │   ├── BrowsePage.tsx        # Browse + filter + like/pass
│   │   ├── ProfileDetail.tsx
│   │   ├── MatchesPage.tsx
│   │   ├── MessagesPage.tsx      # Real-time chat + Intro gating
│   │   ├── PlusPage.tsx          # Subscription upgrade screen
│   │   └── MyProfilePage.tsx     # Own profile + usage + verification
│   ├── hooks/
│   │   ├── useAuth.tsx
│   │   ├── useMessages.ts        # Realtime + introRequired signal
│   │   └── useProfiles.ts        # Browse + like/pass + limitReached signal
│   └── lib/
│       └── supabase.ts           # Client + all DB helpers + types
└── supabase/
    └── migrations/001_initial_schema.sql
```

---

## Database model

```
profiles      ← global: country + city, age 18+, plan (free/plus), usage counters
    │
likes / passes
    │
    └─► matches (auto, on mutual like)
            │
            └─► conversations (auto-created; intro_sent_by tracks first message)
                    │
                    └─► messages (realtime)

reports → auto-restricts a profile after 3 distinct reporters
```

---

## Verification model (v1 — manual photo review)

No NIN, no selfie SDK — simple and free to operate at launch.

```sql
-- See who's waiting
SELECT id, name, age, country, city, created_at
FROM profiles
WHERE moderator_ok = false AND is_active = true
ORDER BY created_at;

-- Approve a member
UPDATE profiles SET moderator_ok = true WHERE id = 'user-uuid-here';
```

---

## Wiring real payments (when ready)

`upgradeToPlus()` in `src/lib/supabase.ts` currently flips the plan flag directly for demo purposes.
In production, replace this with a Stripe or Paystack checkout session, and flip `plan = 'plus'`
from a webhook after successful payment — never from the client directly.

---

## Safety systems

- **Phone/account auto-redaction** in chat messages before saving
- **Safety banner** on Browse, every chat thread, and My Profile
- **Safety pledge** — 4 checkboxes required at signup
- **Pass = silent removal** — no notification either way, prevents repeat unwanted contact
- **Auto-restrict after 3 reports** — pending manual review
- **Row Level Security** on every table

---

## License

MIT
