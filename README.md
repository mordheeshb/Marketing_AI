# SIDAZ-M — Elite AI Marketing Intelligence Platform

> **The ultimate multimodal AI-powered marketing engine.** Architected for high-performance content synthesis across text, image, video, and voice, integrated with real-time social platform synchronization.

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)
![Zustand](https://img.shields.io/badge/State-Zustand-orange)
![Tailwind](https://img.shields.io/badge/CSS-Tailwind-38B2AC?logo=tailwind-css)
![NextAuth](https://img.shields.io/badge/Auth-NextAuth.js-purple)

---

## 🔑 Login Credentials (Pre-seeded)

Access the system using these pre-configured operative credentials:

### ⚡ Admin Command Center
| Field    | Value             |
|----------|-------------------|
| Email    | `admin@sidaz.ai`  |
| Password | `Sidaz@2024`      |
| Role     | **Admin** (System Control) |

### 🔍 Standard Operative
| Field    | Value             |
|----------|-------------------|
| Email    | `test@sidaz.ai`   |
| Password | `Sidaz@2024`      |
| Role     | **User** (Standard Access) |

> [!IMPORTANT]
> **Identity Hardening**: All passwords require minimum 8 characters, 1 uppercase letter, 1 number, and 1 special symbol. Credentials are stored with 12-round bcrypt salting in `data/users.json`.

---

## 🚀 Rapid Deployment

```bash
# 1. Initialize Node
git clone https://github.com/mordheeshb/Marketing_AI.git
cd Marketing_AI

# 2. Sync Dependencies
npm install

# 3. Configure Neural Keys
# Create .env.local and insert your provider keys (see 'Environment Variables')

# 4. Launch Synthesis Engine
npm run dev

# 5. Access Matrix
# Navigate to http://localhost:3000
```

---

## 🏗️ Core Architecture

```
sidaz-m/
├── src/
│   ├── app/
│   │   ├── (auth)/            # Secure Entry (Login, Signup, Recovery)
│   │   ├── (dashboard)/       # Node Center (Dashboard, Studio, Settings)
│   │   └── api/
│   │       ├── auth/          # Global Auth & OAuth Handshakes
│   │       ├── generate/      # Multimodal Synthesis (Text, Image, Video, Voice)
│   │       ├── social/        # Real-time Social Logic
│   │       └── user/          # Identity & Security Ops
│   ├── components/
│   │   ├── dashboard/         # SocialHub, Analytics, Custom UI
│   │   └── ui/                # High-fidelity primitives
│   ├── hooks/
│   │   ├── useGenerator.ts    # Synthesis State Management
│   │   └── useSocialSync.ts   # Platform Synchronization Hub
│   ├── lib/
│   │   ├── user-store.ts      # Prototype persistence (Local JSON)
│   │   └── oauth.ts           # Global Platform Logic (Instagram, Twitter, etc.)
│   └── middleware.ts          # Advanced Route Shield (JWT-only)
├── data/                      # Persistent User Data store (Gitignored)
├── .env.local                 # Secure Provider Keys (Gitignored)
└── package.json
```

---

## ✨ Features

### 🧠 Creative Synthesis Engine
- **Strategic Copywriting** — NLP-optimized hook-value-cta structures tailored for 6 major platforms.
- **Cinematic Visuals** — Hero-shot posters generated via Stability AI with FLUX fallback.
- **Scene-by-Scene Scripts** — Video storyboards with visual cues and VO scripts.
- **Vocal Synthesis** — Premium voice cloning and generation via ElevenLabs.
- **Brand Resonance** — Cross-modal color palette and logo injection for persistent identity.

### 🌐 Social Synchronization Hub
- **Command Center Dashboard** — Unified view of 6 social platforms with real-time pulse indicators.
- **Metric Aggregation** — Live tracking of followers, reach, and engagement hooks.
- **OAuth 2.0 Resilience** — Secure handshake protocols with automated token expiration detection.
- **Platform Specificity** — Native voice rules for TikTok, Instagram, LinkedIn, and more.

### 🔐 Security & Identity
- **JWT Session Protocol** — Stateless, high-security authentication via NextAuth.
- **Bcrypt Hashing** — Multi-round salted encryption for all pass-codes.
- **Route Guarding** — Global middleware blocking unshielded access.
- **Persistent Profiles** — Brand bios and notification preferences auto-synchronized to local storage.

---

## 🔌 Neural Provider Cascade

| Priority | Text Logic (NLP) | Visual Rendering | Video/Voice |
|:---:|:---:|:---:|:---:|
| **PRIMARY** | NVIDIA (Llama 3.1 70B) | Stability AI Core | Runway Gen-3 / ElevenLabs |
| **FALLBACK**| Google Gemini 2.0 | Pollinations FLUX | — |
| **EMERGENCY**| — | Picsum (Static) | — |

---

## 📋 Route Manifest

| Route | Protocol | Security Level | Purpose |
|:--- | :--- | :--- | :--- |
| `/dashboard` | HTTP | High (JWT Req) | Global Command Center |
| `/create` | HTTP | High (JWT Req) | Content Synthesis Studio |
| `/settings` | HTTP | High (JWT Req) | Identity & Node Config |
| `/analytics` | HTTP | High (JWT Req) | Tactical Intelligence |
| `/admin/*` | HTTP | Ultra (Admin Req) | System Root Controls |

---

## 📦 Tactical Stack

- **Framework**: Next.js 16.2 (Turbopack Powered)
- **State**: Zustand (Atomic Flux)
- **Styling**: Tailwind CSS (Premium Glassmorphism)
- **Animation**: Framer Motion (Fluid Interactivity)
- **Auth**: NextAuth.js (Session Hardened)
- **Persistence**: Hybrid Layer (JSON Store + LocalStorage)

---

## 📝 Operative Notes (Prototype)

1. **User Storage**: Currently utilizing `data/users.json`. For production deployment, migrate to Prisma/PostgreSQL.
2. **Key Rotation**: Ensure `.env.local` is never surfaced. Gitignore is active for protection.
3. **Session Expiry**: Sessions are JWT-based with a default 24-hour TTL.
4. **Local Sync**: Generated assets are currently cached in the user session to prevent UI storage bloat.

---

**Architected by SIDAZ Engineering — Redefining Creative Intelligence.**
