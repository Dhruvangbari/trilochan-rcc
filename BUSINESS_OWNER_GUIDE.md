# Business Owner Guide — Trilochan RCC

A simple, everyday guide for **S.K. Gharat** to manage the Trilochan RCC website without writing any code.

---

## 1. How to Open the Admin Panel

1. Open your website address followed by **`/admin/login`** (for example: `https://your-domain.example/admin/login`).
2. Enter your **Admin Email** and **Password**, then click **Sign In**.
3. You will see the **Dashboard Overview** with counts for Products, Categories, New Enquiries, Bulk Orders, and Website Activity.

> **Important:** Do not share your admin password with anyone. Only authorized accounts promoted by your developer can log in.

---

## 2. How to Add or Edit a Product

1. Click **Products** in the menu (on a phone, tap the menu button **☰** at top-left first).
2. To **add a new product**, fill in:
   - **Product Name** (English required; Marathi and Hindi optional)
   - **URL Slug** (fills in automatically — leave as lowercase words with hyphens)
   - **Category** (for example: Cement Pots, Garden Planters, Garden Benches, Chamber Covers, etc.)
   - **Availability**: choose *Available*, *Confirm on Enquiry*, or *Currently Unavailable*
   - **Dimensions / Material** (optional — only fill in confirmed details)
   - **Price INR** (leave **blank** to show *"Request a Quote"*)
   - **Published** checkbox (uncheck to save as a **Draft** hidden from customers)
   - **Featured on Homepage** checkbox (shows the product on the main page)
3. Click **Create Product** (or **Update Product** when editing).
4. To **edit** an existing item, tap the **pencil icon** on its row.
5. To **archive** (hide without deleting), tap the **box/archive icon**.
6. To **update many products at once**, tick their checkboxes and click *Publish Selected*, *Move to Draft*, *Feature*, or *Archive*.

---

## 3. How to Upload Product Photographs (Phone or Computer)

1. Inside **Products**, **Categories**, or **Images & Gallery**, tap **Upload Image / Upload Photo**.
2. On a smartphone, pick a clear, well-lit photo directly from your **Gallery** or take a new photo.
3. Supported formats: **JPG, PNG, WebP, AVIF** (maximum **5 MB** per photo).
4. Always use photos owned by Trilochan RCC. Check the **3 Held Images** notice in **Images & Gallery** before publishing any flagged third-party pictures.

---

## 4. How to Update Prices or Availability

1. Open **Products** → tap the **pencil icon** on the item.
2. Enter the updated **Price INR** (or clear it to show *"Request a Quote"*).
3. Update **Availability** (*Available*, *Confirm on Enquiry*, or *Currently Unavailable*).
4. Tap **Update Product**. Changes appear on the website immediately.

---

## 5. How to Manage Customer Enquiries & Bulk Orders

1. Open **Customer Enquiries** (for regular requests) or **Bulk Orders** (for builders, contractors, housing societies, and large orders).
2. Use the **Search box** or **Status dropdown** (*New*, *Contacted*, *Resolved*) to find an enquiry.
3. Update the follow-up status after calling or messaging the customer.
4. Use **Private Admin Notes** to write internal reminders (for example: *"Called Monday — waiting for site measurement"*). **Customers never see these notes.**
5. Click **Export CSV** anytime to download your enquiries as a spreadsheet for Excel or Google Sheets.

---

## 6. How to Create Quotations & Printable Catalogues

- Customers can add items to their **Quotation Basket** and tap **Send Enquiry on WhatsApp** — you receive a neat numbered list on `+91 9503920884`.
- To send a clean PDF catalogue to a customer:
  1. Open **`/catalogue`** (or click **Catalogue (Print)** in the admin menu).
  2. Choose **Full Catalogue** or **Selected Products**.
  3. Click **Download PDF / Print** → choose **Save as PDF**.
  4. Send the saved PDF on WhatsApp.

---

## 7. How to Change Website Content, Contact Details & Estimator Rates

- **Content, Contact & SEO** (`/admin/settings`):
  - Update business name, contact person, phone number, WhatsApp number, address, working hours, Google Maps link, social links, homepage headlines/intro (in English, Marathi & Hindi), banner photo, and search description.
  - Tap **Save All Settings**.
- **Estimator Settings** (`/admin/estimator`):
  - Optionally enter verified default panel width/height and indicative material rate per section. Leave blank if you prefer *"Request a Quote"*.

---

## 8. How to Recover a Forgotten Admin Password

Because public sign-up is disabled for security:
1. Open your **Supabase Dashboard** → **Authentication → Users**.
2. Click the three dots (`...`) next to the admin email → choose **Send Password Recovery** (or ask your developer to reset it inside Supabase).
3. Set a new strong password (at least 12 characters with letters, numbers, and symbols).
4. Log back in at `/admin/login`.


---

## 9. Digital Showroom Assets & Shop Launch Setup

Use the admin sidebar on your phone or computer to add authentic media anytime:

1. **360° Shop Panoramas (`/admin/virtual-tour`)**
   - Capture 2:1 equirectangular JPEG/WebP photos of your shop yard.
   - Upload each area, add a name, and optionally attach clickable **Hotspot Pins** linking to products or other areas.
2. **Product Videos & Drone Footage (`/admin/videos`)**
   - Upload short **MP4** or **WebM** clips (**max 25 MB**) or paste a hosted video URL. Choose *Horizontal (16:9)* or *Vertical Reel (9:16)* and link an optional product slug.
3. **Accurate 3D Models & Verified Dimensions (`/admin/3d-assets`)**
   - Upload scale-accurate **GLB / GLTF** (Android & web 3D) and optional **USDZ** (iPhone Quick Look AR) files (**max 25 MB**).
   - Enter verified **Height, Width, Depth, Diameter (cm)** and **Weight (kg)** — these power both AR placement and the `/compare` page.
   - Only enable **AR placement** once an authorized model file is attached.
4. **Manufacturing Photographs (`/admin/manufacturing`)**
   - Add factual process steps (moulds, casting, finishing, inspection) with real photos from your yard.
5. **Product Stories (`/admin/stories`)**
   - Upload circular highlight photos or short muted video clips linking straight to products.
6. **Festival Themes & Offers (`/admin/campaigns`)**
   - Set start and end dates for genuine in-store offers or festival greetings — banners hide automatically after the end date.
7. **Google Business Profile & Shop Hours (`/admin/settings`)**
   - Paste your verified **Google Review URL** and **Google Business Profile / Maps URL**.
   - Keep your verified address, phone (`+91 9503920884`), and **Working Hours** updated so customers see accurate visit details.
8. **Shop Visit Enquiries (`/admin/visits`) & Analytics (`/admin/analytics`)**
   - Follow up on customer visit notes submitted from `/visit` (remember: visit enquiries are NOT confirmed appointments until you call/message the customer).
   - Check aggregated daily/weekly/monthly views and outbound Call/WhatsApp/Directions clicks under **Analytics**.
9. **Vercel Public Access vs Preview Protection**
   - Production (`https://trilochan-rcc.vercel.app`) is publicly open to all customers without a Vercel login.
   - Preview deployments remain protected by Vercel SSO so internal test links stay private.
