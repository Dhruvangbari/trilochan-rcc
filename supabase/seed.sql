-- ============================================================================
-- Trilochan RCC — Phase 3 Seed Data (9 Real Categories + Verified Settings)
--
-- Notes:
--   - Uses optimized WebP product images in /public/images/products/.
--   - Contains NO invented prices, dimensions, load ratings, concrete grades,
--     certifications, reviews, or inventory counts.
--   - Third-party branded images are HELD in assets/originals/flagged-for-review/
--     and intentionally NOT seeded into public routes.
-- ============================================================================

insert into public.site_settings (
  id,
  business_name,
  business_name_mr,
  contact_person,
  phone_display,
  phone_e164,
  whatsapp_number,
  address,
  address_mr,
  address_hi,
  google_maps_url,
  hero_headline,
  hero_headline_mr,
  hero_headline_hi,
  hero_tagline_mr,
  business_intro,
  business_intro_mr,
  business_intro_hi,
  hero_image_url,
  seo_default_title,
  seo_default_description
) values (
  'default',
  'Trilochan RCC',
  'त्रिलोचन आर. सी. सी.',
  'S.K. Gharat',
  '+91 9503920884',
  '+919503920884',
  '919503920884',
  'Boisar East, Chilhar Road, Palghar, Maharashtra, India.',
  'बोईसर पूर्व, चिल्हार रोड, पालघर, महाराष्ट्र, भारत.',
  'बोईसर पूर्व, चिल्हार रोड, पालघर, महाराष्ट्र, भारत.',
  'https://www.google.com/maps/search/?api=1&query=Boisar+East+Chilhar+Road+Palghar+Maharashtra+India',
  'Precision in Concrete. Strength in Every Detail.',
  'काँक्रीटमधील अचूकता. प्रत्येक तपशिलात मजबुती.',
  'कंक्रीट में सटीकता. हर विवरण में मज़बूती.',
  'उत्तम दर्जा, वेळेत सेवा, ग्राहक समाधान हीच आमची ओळख!',
  'Trilochan RCC serves homeowners, contractors, builders, landscapers, and local businesses in Boisar East and Palghar with cement products, RCC products, and precast concrete products built around superior quality, timely service, and customer satisfaction.',
  'त्रिलोचन आर. सी. सी. बोईसर पूर्व आणि पालघर येथील घरमालक, कंत्राटदार, बिल्डर्स, लँडस्केपर्स आणि स्थानिक व्यवसायांसाठी सिमेंट उत्पादने, आर. सी. सी. उत्पादने आणि प्रीकास्ट काँक्रीट उत्पादने पुरवते.',
  'त्रिलोचन आर. सी. सी. बोईसर पूर्व और पालघर में मकान मालिकों, ठेकेदारों, बिल्डरों, लैंडस्केपर्स और स्थानीय व्यवसायों के लिए सीमेंट उत्पाद, आर. सी. सी. उत्पाद और प्रीकास्ट कंक्रीट उत्पाद उपलब्ध कराता है।',
  '/images/products/trilochan-rcc-casting-yard-planters-display.webp',
  'Trilochan RCC — Cement, RCC & Precast Concrete Products in Boisar, Palghar',
  'Trilochan RCC (त्रिलोचन आर. सी. सी.) in Boisar East, Chilhar Road, Palghar, Maharashtra supplies RCC compound walls, cement pots, pedestal planters, garden benches, chamber covers, and cement jali panels.'
)
on conflict (id) do update set
  hero_image_url = excluded.hero_image_url,
  seo_default_description = excluded.seo_default_description;

-- 9 Real Product Categories (editable from /admin/categories)
insert into public.categories (slug, name, name_mr, name_hi, description, image_url, image_alt, sort_order, is_active, is_placeholder)
values
  ('rcc-compound-walls', 'RCC Compound Walls', 'आर. सी. सी. कंपाउंड वॉल', 'आर. सी. सी. कंपाउंड वॉल', 'Precast RCC boundary wall panels and posts in plain, slotted, and decorative styles. Style references editable in Admin.', '/images/products/rcc-compound-wall-decorative-floral-woven.webp', 'Precast RCC compound wall style reference', 1, true, true),
  ('cement-pots', 'Cement Pots', 'सिमेंट कुंड्या', 'सीमेंट गमले', 'Spiral-ribbed, fluted, and round ribbed cement pots for homes, gardens, and landscapes.', '/images/products/cement-pots-spiral-and-fluted-red-set.webp', 'Terracotta-red spiral and fluted cement pots', 2, true, false),
  ('decorative-pedestal-planters', 'Decorative Pedestal Planters', 'सजावटी पेडेस्टल प्लांटर्स', 'सजावटी पेडेस्टल प्लांटर्स', 'Scalloped-rim fluted urns and chalice pedestal planters for entrances and courtyards.', '/images/products/decorative-pedestal-urn-planters-red-yellow-rack.webp', 'Red and yellow scalloped pedestal urn planters', 3, true, false),
  ('bowl-planters', 'Bowl Planters', 'बाउल / उरली प्लांटर्स', 'बाउल / उरली प्लांटर्स', 'Wide shallow cement bowl planters for courtyard greens and outdoor decor.', '/images/products/bowl-planter-wide-shallow-red.webp', 'Wide shallow red cement bowl planter', 4, true, false),
  ('rectangular-and-square-planters', 'Rectangular and Square Planters', 'आयताकृती आणि चौकोनी प्लांटर्स', 'आयताकार और चौकोर प्लांटर्स', 'Tapered square cement planters and rectangular trough planters for walkways and boundaries.', '/images/products/square-and-pedestal-planters-red-white-yard.webp', 'Square tapered red and white cement planters', 5, true, false),
  ('rcc-garden-benches', 'RCC Garden Benches', 'आर. सी. सी. गार्डन बेंच', 'आर. सी. सी. गार्डन बेंच', 'Slatted precast RCC garden benches for housing societies, parks, and campuses.', '/images/products/rcc-garden-benches-slatted-red-pair.webp', 'Pair of red-painted slatted RCC garden benches', 6, true, false),
  ('rcc-chamber-covers', 'RCC Chamber Covers', 'आर. सी. सी. चेंबर कव्हर', 'आर. सी. सी. चैंबर कवर', 'Square, rectangular, and textured precast RCC chamber covers with lifting-hook pockets.', '/images/products/rcc-chamber-covers-diamond-motif-stack.webp', 'Stack of grey rectangular RCC chamber covers', 7, true, false),
  ('cement-jali-panels', 'Cement Jali Panels', 'सिमेंट जाळी पॅनेल', 'सीमेंट जाली पैनल', 'Precast square cement jali ventilation panels featuring geometric X-pattern openings.', '/images/products/cement-jali-panels-geometric-x-pattern.webp', 'Geometric X-pattern cement jali panels', 8, true, false),
  ('other-precast-rcc-products', 'Other Precast RCC Products', 'इतर प्रीकास्ट आर. सी. सी. उत्पादने', 'अन्य प्रीकास्ट आर. सी. सी. उत्पाद', 'Precast drain slabs, six-hole concrete slabs, and general yard stock.', '/images/products/precast-rcc-drain-slab-narrow-curing.webp', 'Narrow precast RCC drain cover slabs', 9, true, false)
on conflict (slug) do nothing;
