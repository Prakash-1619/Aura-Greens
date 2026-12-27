# 🚀 GoAura v3 — Multi-Portal Deployment & Architecture Guide

GoAura v3 splits your platform into **three separate portals** sharing a single real-time database layer:

| Portal | Route / File | Visual Style | Public Access |
| :--- | :--- | :--- | :--- |
| **Customer Interaction Portal** | `/` → `index.html` *(alias `/customer`)* | **Glassy Botanical Luxury** (frosted glass, soft pills, Broccy AI, 4-step Green Quiz) | Public (NO admin button or login popup) |
| **B2B Hospitality Portal** | `/b2b` → `b2b/index.html` | **Strict Architectural Luxury** (spec sheet, MOQs, 150g/500g/1kg tiers, RFQ builder, Chef Desk bot, Menu Quiz) | Public (NO admin button or login popup) |
| **Private Dual Admin Studio** | `/admin-studio` → `admin/index.html` | **Dual Control Center** (*Customer Portal Admin* + *B2B Portal Admin* switcher) | Private route (`noindex, nofollow`), zero links from public portals |

---

## 1. Hosting on Vercel (Recommended — 2 Minutes)

This repository includes a ready-to-use `vercel.json` with clean URLs and security headers.

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**.
2. Import your GitHub repository **`Prakash-1619/Aura-Greens`** (`main` branch).
3. **Framework Preset**: Choose **`Other`** (no build command needed; Output Directory = `.`).
4. Click **Deploy**.

Your three live URLs immediately become:
- **Customer Portal**: `https://<your-project>.vercel.app/`
- **B2B Hospitality Portal**: `https://<your-project>.vercel.app/b2b`
- **Private Admin Studio**: `https://<your-project>.vercel.app/admin-studio`

*(Optional later: Use separate custom subdomains on Vercel — e.g. `shop.goaura.in`, `b2b.goaura.in`, and `admin.goaura.in` — pointing to the same repo or separate Vercel projects! You do **not** need different IP addresses; HTTPS subdomains or clean paths are the modern production standard.)*

---

## 2. Connecting a Live Cloud Database (Firebase Auth + Firestore)

Right now, GoAura v3 works out of the box in **Local Real-Time Sync Mode** (`localStorage` + `BroadcastChannel`), meaning edits you make in `/admin-studio` update `/` and `/b2b` **live across open browser tabs**.

To share real customer logins, orders, B2B RFQs, quizzes, and chat transcripts **across everyone’s phones and laptops**:

1. Create a Firebase project (free Starter Tier or standard GCP project).
2. Enable **Firebase Authentication → Google Sign-In** and add your Vercel domain (e.g. `<your-project>.vercel.app`) to **Authorized Domains**.
3. Create a **Cloud Firestore** database and deploy the included **`firestore.rules`** (review first! Currently `isAdmin()` locks admin access strictly to your single verified Google email `poojariprakash88@gmail.com`).
4. Paste your Web App SDK keys into **`shared/firebase-config.js`** (or place `firebase-applet-config.json` at the repo root) and push to `main`.
5. `shared/db.js` automatically detects your config and switches from **Local Sync Mode** to **Firebase Live**!

---

## 3. Why You Don’t Need Different IP Addresses

- Cloud platforms (Vercel, Google Cloud Run, Netlify) route traffic by **domain/subdomain (`Host` header)** and **URL path** over HTTPS rather than separate IPs.
- For **strongest production separation**, deploy the **Admin Studio** on its own subdomain (`admin.goaura.in`) protected by **Firebase Auth Admin Allowlist** + **Firestore Security Rules** (never rely on hiding a URL alone for security!).
- On `/` and `/b2b`, there is intentionally **zero Admin button, zero Admin link, and zero login popup**.

---

## 4. Branch Summary

- **`v1`** — Original first GoAura UI app (`index.html` + `VERSION_1_SUMMARY.md`)
- **`v2`** — Enhanced single-portal GoAura v2 (`goaura_v2.html`)
- **`v3`** & **`main`** — Production-structured multi-portal GoAura v3 (Customer + B2B + Private Dual Admin + `vercel.json` + `shared/` DB layer + `firestore.rules`)
