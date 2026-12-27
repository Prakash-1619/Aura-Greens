# 🌿 GoAura — Fuel Your Aura
### Multi-Portal Microgreens Platform (Customer • B2B Hospitality • Private Dual Admin)

> Freshly harvested living microgreens grown sustainably in **HSR Layout, Bangalore**. Zero chemicals, zero pesticides, harvested within 6 hours of dispatch.

---

## 🗂️ Branches & Versions

| Branch | Architecture | Description |
| :--- | :--- | :--- |
| **`main` & `v3` (Latest)** | **3 Separate Portals** (`/` • `/b2b` • `/admin-studio`) | Production-ready Vercel layout with **Glassy Customer Portal**, **Strict Architectural B2B Portal**, **Private Dual Admin Studio** (*Customer Admin* + *B2B Admin*), real-time DB layer (`shared/db.js`), Firebase Auth/Firestore wiring, `firestore.rules`, and `vercel.json`. |
| **`v2`** | Single-file `goaura_v2.html` | Strict architectural luxury single-portal v2 snapshot. |
| **`v1`** | Single-file `index.html` *(+ `VERSION_1_SUMMARY.md`)* | Original first GoAura UI app kept intact. |

---

## 🚪 The Three Portals (GoAura v3)

1. **Customer Interaction Portal** — `/` ([index.html](index.html))
   - **Glassy Botanical Luxury** design (frosted translucent surfaces, soft rounded cards, ambient glow orbs).
   - **Zero admin links, buttons, or login popups exposed.**
   - Features: 4-step **Interactive Green Quiz** (saves Green Archetype), **Broccy AI Concierge Chatbot** (multi-turn, typing dots, inline add-to-basket, order tracker), dynamic categories, Tasting Box Builder, Subscriptions Club, 19-Page Field Notebook, Customer Account Drawer, and expanded About Us + FAQ + Inquiry Form.
2. **B2B Hospitality & Wholesale Portal** — `/b2b` ([b2b/index.html](b2b/index.html))
   - **Strict Architectural Luxury** design (dark emerald estate headers, hairline borders, `JetBrains Mono` tabular numerals).
   - **Zero admin links, buttons, or login popups exposed.**
   - Features: Wholesale Spec Sheet (MOQ, `150g` / `500g` / `1kg` tiers, lead times, plating colors), automatic volume discount RFQ Sheet (5% / 10% / 15%), **B2B Menu Pairing Quiz**, **Aura Chef Desk Bot**, Partner Login & Quote Tracker.
3. **Private Dual Admin Studio** — `/admin-studio` ([admin/index.html](admin/index.html))
   - Completely separated route (`noindex, nofollow`), **never linked from public portals**.
   - **Zero hardcoded plaintext passwords**: uses Firebase Auth Google Sign-In allowlist when live, or a **SHA-256 hashed local passcode** created on first visit in local preview mode.
   - Switch instantly between **Customer Portal Admin** (Retail Cataloger, Categories, Glassy UI Customizer, Orders Pipeline, Customer Logins, Quizzes & Bot Logs, Care Inquiries) and **B2B Portal Admin** (Wholesale Tier Cataloger, RFQ & Sample CRM, Partner Logins, Menu Quiz & Bot Logs, B2B Settings).

---

## 🚀 Deploy & Connect Database

See **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** for full instructions on:
- Deploying on **Vercel** (`vercel.json` included)
- Using **separate URLs / subdomains** (`shop.`, `b2b.`, `admin.`) instead of separate IPs
- Connecting **Firebase Auth (Google Sign-In) + Cloud Firestore** (`shared/firebase-config.js` + `firestore.rules` + `firebase-blueprint.json`)

---

## 💻 Quick Local Preview

```bash
python3 -m http.server 4173
```
- Customer Portal: `http://localhost:4173/`
- B2B Portal: `http://localhost:4173/b2b/`
- Private Admin Studio: `http://localhost:4173/admin/`
