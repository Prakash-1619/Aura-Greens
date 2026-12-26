# GoAura — Version 1 (`v1`) Summary

> **This is the first UI app** built for **GoAura — Fuel Your Aura** (Ultra-Luxury Microgreens & Living Superfoods Platform, Bangalore).

This branch (`v1`) preserves the exact initial release (`afb0831`) of the GoAura web application as a frozen historical snapshot before the enhanced Version 2 portal was introduced on `main`.

---

## Overview

The v1 UI app is a zero-build, single-page React 18 storefront and admin studio designed around a botanical luxury aesthetic (deep forest green `#0B3D20`, botanical green `#1F6B3A`, fresh leaf `#8DBF45`, warm ivory `#F8F7F0`, and gold foil `#B79B58` accents with Playfair Display and DM Sans typography).

## What Is Included in Version 1

### Dedicated Customer Views
1. **Story & Home** — Full brand narrative, hero section, trust marquee, microgreen science overview, seed-to-table growing steps, lifestyle personas, catalog preview, culinary recipes, freshness guarantee, wellness journal, and final CTA.
2. **Products Pantry** — 17 curated microgreen varieties (Broccoli, Radish, Sunflower, Wheatgrass, Beetroot, Pea Shoot, Fenugreek, Mustard, Cabbage, Carrot, Spinach, Coriander, Basil, Red Amaranth, Kale, Mung Bean, and Chia) with live search, category filters, Grid/List view toggle, and 40g/80g pack ordering.
3. **Subscriptions Club & Custom Tasting Box Builder** — Interactive selection tray for building custom boxes alongside Weekly, Fortnightly, and Monthly WhatsApp-linked subscription plans.
4. **Field Notebook** — 19-page digital flipbook viewer backed by `booklet_pages/`, a Master Nutrition Index table, and downloadable PDF guidebook (`Booklet - i1.pdf`).
5. **Interactive Assistants** — 60-second Green Advisor quiz modal and the floating **Broccy AI** concierge mascot widget.
6. **Customer OTP Flow & WhatsApp Checkout** — Simulated 4-digit OTP login with Bangalore area selection / geolocation and WhatsApp order handoff.

### Admin Studio (v1)
- Accessible from the **`Admin`** navigation tab (`aura_green` / `aura@0704`).
- Basic CRUD **Catalog Inventory** with local image upload (Data URL) and pricing edits.
- **Global Settings & Socials** for editing Instagram handle, WhatsApp number, email, address, and top announcement banner.
- **Customer CRM** table tracking verified OTP sessions, session duration, cart items, CSV export, and JSON backup.

## Key Files on `v1`
- `index.html` — Primary single-file React 18 + Babel Standalone + Tailwind CSS application (3,583 lines).
- `GoAura — Fuel Your Aura.html` — Identical archived copy of `index.html`.
- `greens_photos/` — Authentic tray, card, cutout, plating, and mascot imagery.
- `booklet_pages/` & `Booklet - i1.pdf` — 19-page digital field notebook assets.
- `aura_greens/` — Additional brand assets (transparent logo, SVGs, QR codes, mirrored app files).

## Running Version 1 Locally

```bash
python3 -m http.server 3000
# Open http://localhost:3000/index.html
```

## Notes
- All data persistence in v1 uses browser `localStorage` (`goaura_*_v4` keys) and `sessionStorage` (`goaura_admin_session`).
- For the enhanced v2 portal (customizable categories, cataloger workspace, richer Admin Studio, stricter luxury styling, and expanded About Us section), switch to the `main` branch and open `goaura_v2.html`.
