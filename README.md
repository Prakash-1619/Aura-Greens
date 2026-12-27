# 🌿 GoAura — Fuel Your Aura
### Multi-Portal Microgreens Platform (Customer • B2B Hospitality • Private Dual Admin)

> Freshly harvested living microgreens grown sustainably in **HSR Layout, Bangalore**. Zero chemicals, zero pesticides, harvested within 6 hours of dispatch.

---

## 🗂️ Branches & Versions

| Branch | Architecture | Description |
| :--- | :--- | :--- |
| **`main` (Latest)** | **Unified 1-Button Login + 3 Portals** (`/` • `/b2b` • `/admin`) | Single `Login` button on the main portal offering **Customer**, **Partner (B2B)**, and **Admin Studio** — each with **3 selectable UI templates**. Personalized logged-in Customer portal (loyalty points, archetype bar, recommended-for-you, repeat last order), B2B Partner **Registration → Pending → Admin Approval** workflow with **Retail vs Wholesale comparison**, and **Dual-Window Admin Studio** (`?window=customer` & `?window=b2b` pop-out windows, 3 Admin templates, CRM, packing slips, commercial quotes, activity feed, margin calculator, bulk catalog table). |
| **`v3`** | **3 Separate Portals** (`/` • `/b2b` • `/admin-studio`) | Multi-portal GoAura v3 baseline preserved as a snapshot. |
| **`v2`** | Single-file `goaura_v2.html` | Strict architectural luxury single-portal v2 snapshot. |
| **`v1`** | Single-file `index.html` *(+ `VERSION_1_SUMMARY.md`)* | Original first GoAura UI app kept intact. |

---

## 🚪 Unified Login & The Three Portals

1. **Main Customer Portal** — `/` ([index.html](index.html))
   - **Single `Login` button** opening 3 role cards (**Customer**, **Partner (B2B)**, **Admin Studio**) with **3 selectable UI templates** per role and automatic routing.
   - **Customer Templates**: *Glassy Botanical*, *Emerald Sanctuary* (dark luxury), *Minimal Crisp*.
   - **Personalized after login**: dynamic greeting, live template switcher pills, **Loyalty Points** (1 pt per ₹10 spent), saved Green Archetype, **Recommended For You** row, and **Repeat Last Order**.
   - Features: 4-step **Interactive Green Quiz**, **Broccy AI Concierge Chatbot**, Tasting Box Builder, Subscriptions Club, 19-Page Field Notebook, Account Drawer, and About Us + FAQ + Inquiry Form.
2. **B2B Hospitality & Wholesale Portal** — `/b2b/` ([b2b/index.html](b2b/index.html))
   - **Partner Templates**: *Executive Sheet* (table), *Chef Gallery* (visual cards), *Express Grid* (fast +/- ordering).
   - **Registration → Approval Workflow**: New partner registrations begin as **Pending Admin Approval** (retail reference prices stay visible while wholesale checkout unlocks instantly in real time when approved in Admin Studio).
   - **Retail vs Wholesale Comparison**: Side-by-side Retail `40g / 80g / 150g` vs Wholesale `150g / 500g / 1kg` + live **Savings %** badges across all 3 templates.
   - Features: **B2B Menu Pairing Quiz**, **Aura Chef Desk Bot**, RFQ Drawer with automatic volume tiers + approved partner floor discount, and Quote Tracker.
3. **Dual-Window Admin Studio** — `/admin/` ([admin/index.html](admin/index.html))
   - **3 Admin Templates**: *Executive Command*, *Dense Operations*, *Editorial Atelier*.
   - **Two Separate Tabs & Pop-Out Windows**: `Window 01: Customer Portal Admin` (`?window=customer`) and `Window 02: B2B Hospitality Admin` (`?window=b2b`).
   - **Multi-Admin RBAC**: Initial local Super Admin (`admin` / `admin@goaura.in`, default password `GoAura@2026` — hashed via SHA-256 on seed; change inside **Admin Users & Roles** or **Templates, DB & Security** before sharing!). Super Admins can create multiple admin accounts with scoped permissions (`Customer Admin`, `B2B Manager`, `Operations Admin`, `Super Admin`), reset passwords, disable/enable, or remove profiles. *(In Firebase mode, Google Sign-In allowlist is enforced.)*
   - **Test Partner Accounts (Local Preview)**:
     - *Approved*: `chef@verdantkitchen.example` (`Verdant Kitchen Bangalore`, 10% floor unlocked)
     - *Pending*: `rohan@roasterykitchen.example` (`Indiranagar Roastery & Kitchen`, awaiting Admin approval)
   - Comprehensive tools: KPI Dashboards, Category Distribution chart, Live Activity Feed, Catalog Completeness Audit, Split Workbench + Bulk Spreadsheet Retail Cataloger, Image Presets & Local Upload, Category/FAQ/Plan CRUD, Orders + printable Packing Slips, Customer CRM (segments, loyalty, notes, session logs), **Partner Approvals Queue** (1-click Approve/Reject/Suspend with tier discount picker), Wholesale Margin % table, RFQ Pipeline + printable Commercial Quotes, Volume Tier Editor, and CSV/JSON exports.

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
