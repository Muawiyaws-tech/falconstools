Build a complete, modern, full-featured RTL Arabic/English E-Commerce & B2B Catalog Web Application for "Dussur Store - متجر دُسُر" (شركة دُسُر التجارية - تحت مظلة شركة أبناء وليد عبود، تأسست عام 2014).

### 1. Brand Identity & UI/UX Design
- **Visual Theme**: High-end Industrial Pro aesthetic (inspired by DeWalt/Milwaukee/Makita modern digital catalogs). Dark charcoal/obsidian headers (`#111827`), clean light-gray/white product grids, and energetic industrial accent colors (Safety Amber/Gold `#F59E0B` & Crimson Red `#DC2626`) to highlight "Falcons Tools" and "OKHR Tools".
- **RTL-First & Fully Localized**: Perfect Arabic RTL layout using Cairo/Tajawal font styling, with a seamless 1-click language switcher (العربية / English) where 100% of UI labels are translated properly.
- **Core Brands Showcase**: Dedicated interactive brand filter bar and hero banners for **Falcons Tools** and **OKHR Tools**.

### 2. Smart Product Cards & Catalog Structure
- **Categories**:
  1. العدد الكهربائية واللاسلكية (Cordless & Power Tools)
  2. صواريخ الجلخ والقص (Angle Grinders)
  3. المثاقب وكومبريسة التكسير (Drills & SDS Rotary Hammers)
  4. مفكات وفرد شد عذق (Impact Wrenches & Drivers)
  5. العدد اليدوية والأطقم المتكاملة (Hand Tools & Tool Kits)
  6. البراغي ومستلزمات التثبيت (Screws & Fasteners)
- **Rich Product Card Layout**:
  - Brand Badge (`FALCONS` or `OKHR`) + Model Code badge (e.g., `JM125X`).
  - Quick Technical Chips right on the card (e.g., `21V Li-Ion`, `Brushless`, `SDS-Plus`, `850W`).
  - Retail Price + "طلب جملة / للتجار" (Wholesale Inquiry) toggle.
  - Dual Action Buttons: "إضافة للسلة" (Add to Cart) and direct "اطلب عبر واتساب" (Order via WhatsApp) that generates a pre-formatted WhatsApp message containing Product Name, Model Code, Quantity, and Branch selection.
  - Interactive "مقارنة المعدات" (Compare Tools) drawer that compares technical specifications side-by-side.
- **Pre-load Sample Products**: Include realistic initial products from the store such as:
  - صاروخ جلخ وقص لاسلكي احترافي موديل JM125X من FALCONS
  - فرد شد عذق لاسلكي من FALCONS
  - كومبريسة تكسير وتثقيب SDS احترافية من FALCONS
  - مثقب لاسلكي احترافي وطقم أدوات كهربائية متكامل من OKHR و FALCONS

### 3. Revolutionary "Easy Product Addition" Admin Dashboard (إضافة المنتجات الذكية السريعة)
Create an accessible Admin Mode ("لوحة الإدارة السريعة") with 3 effortless ways to add and manage products without tedious manual typing:
1. **الإضافة بالصورة أو الكتالوج (AI Vision Auto-Extractor)**:
   - Admin uploads a photo of a tool, its packaging box, or a catalog page.
   - Use `@google/genai` (`gemini-2.5-flash`) to automatically analyze the image and extract: Arabic Product Name, Brand (`Falcons Tools` or `OKHR Tools`), Model Code, Category, Key Highlights, Technical Specifications Table (Voltage, RPM, Weight, Warranty), and generate a compelling Arabic marketing description. Admin reviews and clicks "نشر المنتج" in one second.
2. **الإضافة السريعة بسطر واحد (One-Line Smart Prompt)**:
   - Admin types or voice-dictates a rough note like: `"مثقب شحن فالكونز 21 فولت بدون فحمات مع بطاريتين وكفالة سنة السعر 55 دولار"`.
   - Gemini automatically structures it into a full product listing with categorized specs, SEO title, and tags.
3. **الاستيراد والتعديل الجماعي (Bulk CSV/Excel & Quick Grid Edit)**:
   - An inline spreadsheet-like table inside the dashboard where prices, stock status ("متوفر" / "نفد"), and model codes can be edited directly on the table, plus 1-click JSON/CSV export and import.

### 4. Company Info, Branches & Footer
- **About Us Section**: Highlight the heritage since 2014 in Sarmada under "شركة أبناء وليد عبود" and "شركة دُسُر التجارية", empowering engineers, technicians, and contractors with high-durability industrial solutions.
- **Interactive Branches Section**:
  - محافظة إدلب، سرمدا
  - محافظة حلب، جادة الخندق
  - محافظة طرطوس، الخريبات
- **Working Hours**: طيلة أيام الأسبوع (عدا يوم الجمعة) من 9:00 صباحاً حتى 9:00 مساءً.
- **Email**: info@dussur.store