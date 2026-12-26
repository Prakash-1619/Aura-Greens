# 🌿 GoAura — Fuel Your Aura
### Luxury Microgreens Storefront & Admin Studio Platform (Bangalore)

> Freshly harvested living microgreens grown sustainably in **HSR Layout, Bangalore**. Up to 40× more nutrient-dense, 100% chemical-free and pesticide-free.

---

## 🗂️ Versions & Branches

| Version | File / Branch | Description |
| :--- | :--- | :--- |
| **v2 — Enhanced Portal (Latest)** | **`goaura_v2.html`** on `main` | Stricter architectural luxury UI, dynamic Categories Manager, dual-mode Cataloger (Split Workbench + Bulk Table), Portal Customizer (theme presets, corner strictness, section toggles, hero editor), expanded **About Us** section with FAQs & inquiry form, CRM, and JSON backup/restore. |
| **v1 — Original UI App** | `index.html` on `main` *(and frozen on branch **`v1`** with `VERSION_1_SUMMARY.md`)* | The original first GoAura UI release kept intact for reference. |

---

## ✨ What's New in GoAura v2 (`goaura_v2.html`)

- **Strict Architectural Luxury Aesthetic**: Crisp hairline borders, tabular numerals (`JetBrains Mono`), Playfair Display + DM Sans typography, and three live theme presets (*Emerald Estate*, *Midnight Conservatory*, *Warm Ivory Atelier*).
- **Upgraded Admin Studio v2** (Left sidebar workspace, `aura_green` / `aura@0704`):
  - **Overview & Completeness Audit**: Live KPI cards, category distribution chart, quick actions, and automatic flags for missing product details.
  - **Dual-Mode Cataloger**: Edit items inside a rich 4-tab workbench (*Basics & Taxonomy*, *Packs & Harvest*, *Nutrition & Notes*, *Media & Story* with farm gallery presets & image upload) **or** update pricing, categories, badges, stock, featured flags, and sort order inline via the **Bulk Table** view. Supports duplicate, undo delete, and CSV export.
  - **Categories Manager**: Create, edit, reorder, hide/show, color-tag, and icon-tag categories. Products safely reassign on delete, and changes sync instantaneously across the hero, showcase, filters, and footer.
  - **Portal Customizer**: Edit brand name, tagline, logo mode, color theme, corner strictness (*Sharp / Balanced / Soft*), announcement bar, hero copy/image, and toggle every homepage section on or off.
  - **About Us, Plans & FAQ Editor**: Customize mission, origin story, founder quote, farm hub details, subscription discounts, and FAQs.
  - **CRM & Inquiries**: Manage About Us / wholesale inquiries (`New`, `Contacted`, `Converted`, `Archived`) with 1-click WhatsApp reply, plus OTP customer sessions and CSV exports.
  - **Data & Access**: Local credential editor, full portal JSON backup/import, and factory reset.
- **Enhanced Storefront**:
  - Dynamic **Shop by Category** showcase, **Gallery / Compact List / Spec Table** catalog modes, intensity & stock filters, and 40g / 80g / 150g Chef Tray pricing.
  - Expanded **About Us** section at the bottom (and dedicated `About Us` tab) with mission, impact stats, cultivation hub card, FAQ accordion, and direct inquiry form wired to Admin CRM.
  - Preserves **19-Page Field Notebook**, **Custom Tasting Box Builder** (with flavor balance meter & running total), **Green Advisor Quiz**, and **Broccy AI Concierge**.

---

## 🚀 Quick Start / Local Running

```bash
python3 -m http.server 3000
```

- **Open v2 (Enhanced Portal)**: `http://localhost:3000/goaura_v2.html`
- **Open v1 (Classic App)**: `http://localhost:3000/index.html`

---

## 🔐 Admin Studio Credentials

- **Access**: Click **`Admin Studio`** in the top navigation bar (or footer).
- **Default Username**: `aura_green`
- **Default Password**: `aura@0704`
*(Editable inside **Admin Studio v2 → Data & Access**; stored in browser `localStorage` under `goaura_v2_*` keys so v1 data remains separate.)*

---

## 📍 Brand & Cultivation Hub

- **Location**: HSR Layout, Sector 2, Bangalore 560102, India
- **WhatsApp**: `+91 9380252292`
- **Instagram**: [`@goaura.greens`](https://instagram.com/goaura.greens)

