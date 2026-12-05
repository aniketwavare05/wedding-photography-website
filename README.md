# WIDELENSBY AMOL — Luxury Wedding Photography & Cinematography Platform

A full-stack wedding photography, cinematography, and client booking web application built for **WIDELENSBY AMOL** (*"Capturing Love, Creating Timeless Memories."*).

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, React Hook Form, Zod, React Router
- **Backend:** Node.js, Express.js, Mongoose (MongoDB), JWT Authentication, bcryptjs, Multer, PDFKit, Nodemailer, Helmet, Express Rate Limit
- **Media Storage:** Cloudinary (`cloudinary` SDK) with automatic local `/uploads` fallback when Cloudinary credentials are not yet configured in `.env`

---

## Key Features

1. **Editorial Brand Experience**
   - Luxury palette: Warm Ivory (`#F8F5F0`), Beige (`#D8C8BC`), Champagne Gold (`#B89B72`), Charcoal Black (`#171514`), White (`#FFFFFF`)
   - Preloader curtain, sticky responsive navigation bar, animated counters, scroll-reveal choreography, floating WhatsApp & Back-to-Top buttons, cookie/privacy notice, and custom 404 page
2. **Searchable Portfolio & Media Lightbox**
   - 10 photography & film categories (`Wedding Photography`, `Pre-Wedding Photography`, `Candid Photography`, `Traditional Photography`, `Cinematography`, `Engagement`, `Haldi Ceremony`, `Mehendi Ceremony`, `Couple Portraits`, `Wedding Highlights`)
   - Responsive masonry grid with lazy loading, category filtering, keyword search, photo/video toggle, full-screen lightbox with next/prev, keyboard navigation, auto-slideshow, video playback, and social sharing
3. **Wedding Stories & Services**
   - Individual wedding chronicles with multi-photo galleries & highlight video playback
   - 10 service cards with detailed deliverables modals and direct enquiry actions
4. **Curated Wedding Packages & Dynamic Brochure PDF**
   - **Silver Package** (`₹59,999`), **Gold Package** (`₹89,999` — Most Popular), and **Platinum Package** (`₹1,29,999`)
   - Side-by-side comparison table, WhatsApp quick enquiry, custom package request, and server-generated downloadable **Package Brochure PDF** (`/api/public/brochure.pdf`)
5. **Booking System & Moderated Reviews**
   - React Hook Form + Zod validated booking form storing enquiries to MongoDB, syncing customer records, sending admin email notifications, and offering WhatsApp click-to-chat
   - Customer review submission (`pending` by default — **never** published automatically until approved by Admin)
6. **Protected Admin Dashboard (`/admin`)**
   - JWT + httpOnly cookie authentication
   - Overview analytics, multi-file photo/video upload, category CRUD, booking status workflow (`New Enquiry`, `Contacted`, `Confirmed`, `Completed`, `Cancelled`), package pricing/feature editor, review moderation (`Approve` / `Reject` / `Delete`), wedding story publisher, and live website settings editor (Hero, About Us, Statistics, Vision/Mission, Contact, Terms & Conditions)

---

## MongoDB Collections

- `Admins`
- `Users` (Customers)
- `GalleryCategories`
- `GalleryPhotos`
- `WeddingStories`
- `Services`
- `Packages`
- `Bookings`
- `Reviews`
- `ContactEnquiries`
- `NewsletterSubscribers`
- `WebsiteSettings`

---

## Setup & Running Locally

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v24)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection URI

### 2. Environment Configuration
Copy `.env.example` to `backend/.env` and update any values as needed:
```bash
cp .env.example backend/.env
```
- Leave `CLOUDINARY_*` blank during local development to automatically save uploads to `backend/uploads/`. Fill in your Cloudinary credentials for cloud media storage in production.
- Leave `SMTP_*` blank during local development to preview email alerts in the backend console, or configure SMTP credentials for live email delivery.

### 3. Install Dependencies
```bash
npm run install:all
```

### 4. Seed Database
```bash
npm run seed
```
To reset seed data completely:
```bash
cd backend && node src/seed/seedRunner.js --force
```

### 5. Run Development Servers (Backend + Frontend)
```bash
npm run dev
```
- **Public Website:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Admin Dashboard:** http://localhost:5173/admin/login

### Default Admin Credentials (Change after first login)
- **Email:** `admin@widelensbyamol.com`
- **Password:** `Amol@2026!`
*(Configured via `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`)*

---

## Production Build
```bash
npm run build
```
Compiles TypeScript and builds optimized frontend assets into `frontend/dist/`.
