-- IZZA ECOMMERCE (Salem): Store Settings, 3 Core Categories, 4 Homepage Showcase Cards, Coupon & 9 Women's Wear Products
-- Prices are GST-inclusive in INR paise (e.g., 149900 = Rs 1,499.00).

insert into public.store_settings (
  id,
  store_name,
  tagline,
  support_email,
  support_phone,
  store_address,
  instagram_url,
  flat_shipping_paise,
  free_shipping_threshold_paise,
  return_window_days,
  announcement_text,
  razorpay_enabled,
  hero_image_url,
  hero_eyebrow,
  hero_title,
  hero_subtitle,
  showcase_cards
)
values (
  1,
  'IZZA',
  'Love Yourself, Everyday.',
  'care@izza.shop',
  '08220847455',
  'Shuttari Complex, Junction Main Rd, Near Sona College, Salem, Tamil Nadu 636005',
  'https://www.instagram.com/izzasalemwomenswear?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==',
  0,
  0,
  7,
  'Love Yourself, Everyday. • Salem Flagship • GST-Inclusive Pricing & Razorpay Checkout',
  true,
  '/images/hero-editorial.svg',
  'Salem Flagship • Love Yourself, Everyday.',
  'Effortless Kurtis, Western Wear & Tailored Bottoms.',
  'Curated side-cut & umbrella-cut kurtis, 2-piece & 3-piece sets, unstitched chudidhar materials, western tops, co-ord sets, maxi dresses, and everyday bottom wear.',
  '[
    {
      "id": "kurtis-suits",
      "title": "Kurtis & Suits",
      "subtitle": "Side-cut, umbrella-cut, 2pc & 3pc kurti sets",
      "image_url": "/images/products/kurti-sidecut-berry.svg",
      "href": "/categories/kurtis-suits"
    },
    {
      "id": "western-casual",
      "title": "Western & Casual Wear",
      "subtitle": "Western tops, co-ord sets & maxi dresses",
      "image_url": "/images/products/coord-sand.svg",
      "href": "/categories/western-casual-wear"
    },
    {
      "id": "bottom-wear",
      "title": "Bottom Wear",
      "subtitle": "Palazzo, patiyala, straight pants, leggings, jeggings & jeans",
      "image_url": "/images/products/palazzo-ivory.svg",
      "href": "/categories/bottom-wear"
    },
    {
      "id": "chudidhar-materials",
      "title": "Unstitched & Festive Sets",
      "subtitle": "Unstitched chudidhar materials & 3-piece sets",
      "image_url": "/images/products/chudidhar-unstitched-emerald.svg",
      "href": "/categories/kurtis-suits?sub=Unstitched%20Chudidhar%20Material"
    }
  ]'::jsonb
)
on conflict (id) do update
  set tagline = excluded.tagline,
      support_phone = excluded.support_phone,
      store_address = excluded.store_address,
      instagram_url = excluded.instagram_url,
      announcement_text = excluded.announcement_text,
      hero_image_url = excluded.hero_image_url,
      hero_eyebrow = excluded.hero_eyebrow,
      hero_title = excluded.hero_title,
      hero_subtitle = excluded.hero_subtitle,
      showcase_cards = excluded.showcase_cards;

insert into public.coupons (code, description, discount_type, value, min_order_paise, max_discount_paise, is_active)
values (
  'IZZA10',
  '10% off on orders above ₹1,499 (up to ₹500)',
  'PERCENT',
  10,
  149900,
  50000,
  true
)
on conflict (code) do nothing;

insert into public.categories (name, slug, description, image_url, sort_order, is_active)
values
  ('Kurtis & Suits', 'kurtis-suits', 'Side-cut kurtis, umbrella-cut kurtis, 2-piece & 3-piece kurti sets, and unstitched chudidhar/salwar materials.', '/images/products/kurti-sidecut-berry.svg', 1, true),
  ('Western & Casual Wear', 'western-casual-wear', 'Western tops, effortless co-ord sets, and flowing maxi dresses crafted for everyday elegance.', '/images/products/coord-sand.svg', 2, true),
  ('Bottom Wear', 'bottom-wear', 'Palazzo pants, patiyala pants, straight pants, leggings, jeggings, and stretch jeans.', '/images/products/palazzo-ivory.svg', 3, true)
on conflict (slug) do update
  set name = excluded.name,
      description = excluded.description,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order;

do $$
declare
  v_kurtis uuid;
  v_western uuid;
  v_bottoms uuid;
  v_id uuid;
begin
  select id into v_kurtis from public.categories where slug = 'kurtis-suits';
  select id into v_western from public.categories where slug = 'western-casual-wear';
  select id into v_bottoms from public.categories where slug = 'bottom-wear';

  -- 1. Side-Cut Kurti
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_kurtis, 'Side-Cut Kurti', 'Aanya Modal Side-Cut Kurti', 'aanya-modal-side-cut-kurti',
    'Breathable Modal Cotton • Subtle Yoke Embroidery',
    'Tailored in soft modal-cotton with clean side slits, delicate tone-on-tone placket embroidery, and three-quarter sleeves ideal for work and everyday elegance.',
    '100% Modal Cotton. Gentle cold hand wash separately.',
    'Straight side-cut fit. Choose your regular size.',
    129900, 159900, 5.00, true, true, true,
    'Aanya Modal Side-Cut Kurti | IZZA Salem',
    'Breathable modal cotton side-cut kurti in Berry Rose and Ivory.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Berry Rose', '/images/products/kurti-sidecut-berry.svg', 'Aanya Side-Cut Kurti in Berry Rose', 1),
      (v_id, 'Ivory', '/images/products/kurti-sidecut-ivory.svg', 'Aanya Side-Cut Kurti in Ivory', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-KS-01-S-BR', 'S', 'Berry Rose', '#D82E6F', 12),
      (v_id, 'IZ-KS-01-M-BR', 'M', 'Berry Rose', '#D82E6F', 14),
      (v_id, 'IZ-KS-01-L-BR', 'L', 'Berry Rose', '#D82E6F', 10),
      (v_id, 'IZ-KS-01-XL-BR', 'XL', 'Berry Rose', '#D82E6F', 6),
      (v_id, 'IZ-KS-01-XXL-BR', 'XXL', 'Berry Rose', '#D82E6F', 4),
      (v_id, 'IZ-KS-01-M-IV', 'M', 'Ivory', '#F6F2EC', 9),
      (v_id, 'IZ-KS-01-L-IV', 'L', 'Ivory', '#F6F2EC', 8);
  end if;

  -- 2. Umbrella-Cut Kurti
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_kurtis, 'Umbrella-Cut Kurti', 'Meher Flared Umbrella-Cut Kurti', 'meher-flared-umbrella-cut-kurti',
    'Fluid Viscose Rayon • Full Kalidar Flare',
    'Cut with generous flared panels that swirl effortlessly as you walk, finished with a clean mandarin collar and subtle metallic zari piping.',
    '100% Viscose Rayon. Cold gentle wash, shade dry.',
    'Flared A-line umbrella silhouette with comfortable bust ease.',
    169900, 199900, 12.00, true, true, true,
    'Meher Flared Umbrella-Cut Kurti | IZZA Salem',
    'Flared umbrella-cut kurti in Emerald Teal and Champagne Gold.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Emerald Teal', '/images/products/kurti-umbrella-teal.svg', 'Meher Umbrella-Cut Kurti in Emerald Teal', 1),
      (v_id, 'Champagne Gold', '/images/products/kurti-umbrella-gold.svg', 'Meher Umbrella-Cut Kurti in Champagne Gold', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-KU-02-S-TL', 'S', 'Emerald Teal', '#138A72', 8),
      (v_id, 'IZ-KU-02-M-TL', 'M', 'Emerald Teal', '#138A72', 11),
      (v_id, 'IZ-KU-02-L-TL', 'L', 'Emerald Teal', '#138A72', 7),
      (v_id, 'IZ-KU-02-XL-TL', 'XL', 'Emerald Teal', '#138A72', 5),
      (v_id, 'IZ-KU-02-M-GD', 'M', 'Champagne Gold', '#E8D5B7', 6),
      (v_id, 'IZ-KU-02-L-GD', 'L', 'Champagne Gold', '#E8D5B7', 6);
  end if;

  -- 3. 3-Piece Kurti Set
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_kurtis, '3-Piece Kurti Set', 'Ruhani 3-Piece Chanderi Kurti Set', 'ruhani-3-piece-chanderi-kurti-set',
    'Kurti + Straight Pant + Organza Dupatta',
    'A complete festive 3-piece ensemble featuring a mulmul-lined Chanderi kurti with pintuck detailing, matching straight pants, and a scalloped organza dupatta.',
    'Handwoven Chanderi Silk-Cotton with 100% Cotton lining. Dry clean recommended.',
    'True to size straight kurta and ankle-length pant.',
    289900, 349900, 12.00, true, true, true,
    'Ruhani 3-Piece Chanderi Kurti Set | IZZA Salem',
    '3-piece Chanderi kurti, pant and dupatta set in Dusty Rose and Ivory.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Dusty Rose', '/images/products/kurti-3piece-rose.svg', 'Ruhani 3-Piece Kurti Set in Dusty Rose', 1),
      (v_id, 'Ivory', '/images/products/kurti-3piece-ivory.svg', 'Ruhani 3-Piece Kurti Set in Ivory', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-K3-03-S-DR', 'S', 'Dusty Rose', '#C87D8F', 6),
      (v_id, 'IZ-K3-03-M-DR', 'M', 'Dusty Rose', '#C87D8F', 9),
      (v_id, 'IZ-K3-03-L-DR', 'L', 'Dusty Rose', '#C87D8F', 8),
      (v_id, 'IZ-K3-03-XL-DR', 'XL', 'Dusty Rose', '#C87D8F', 4),
      (v_id, 'IZ-K3-03-M-IV', 'M', 'Ivory', '#EFE5D5', 5),
      (v_id, 'IZ-K3-03-L-IV', 'L', 'Ivory', '#EFE5D5', 5);
  end if;

  -- 4. Unstitched Chudidhar / Salwar Material
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_kurtis, 'Unstitched Chudidhar Material', 'Zoya Unstitched Chudidhar Material', 'zoya-unstitched-chudidhar-material',
    'Top (2.5m) + Bottom (2.25m) + Dupatta (2.25m)',
    'Pure soft cotton-silk unstitched salwar/chudidhar suit material with intricate woven border work, matching bottom fabric, and lightweight printed dupatta for custom tailoring.',
    'Cotton-Silk Top & Pure Cotton Bottom. First wash dry clean recommended.',
    'Unstitched full-length fabric set suitable for custom tailoring up to 3XL.',
    189900, 229900, 5.00, false, true, true,
    'Zoya Unstitched Chudidhar Material | IZZA Salem',
    'Unstitched chudidhar and salwar suit material in Deep Emerald and Wine.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Emerald', '/images/products/chudidhar-unstitched-emerald.svg', 'Zoya Unstitched Chudidhar Material in Emerald', 1),
      (v_id, 'Wine', '/images/products/chudidhar-unstitched-wine.svg', 'Zoya Unstitched Chudidhar Material in Wine', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-CH-04-UN-EM', 'Free Size', 'Emerald', '#1B6B5A', 15),
      (v_id, 'IZ-CH-04-UN-WN', 'Free Size', 'Wine', '#782848', 12);
  end if;

  -- 5. Western Top
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_western, 'Western Top', 'Ayla Draped Satin Western Top', 'ayla-draped-satin-western-top',
    'Matte Crepe Satin • Tailored Office-to-Dinner Top',
    'Sleek matte satin western blouse featuring pleated shoulder structure, concealed front placket, and refined cuffs that pair cleanly with jeans, jeggings, or palazzos.',
    '100% Viscose Satin. Cold gentle wash inside out.',
    'Relaxed tailored drape. Model wears size S.',
    149900, null, 12.00, true, false, true,
    'Ayla Draped Satin Western Top | IZZA Salem',
    'Minimal satin western top in Alabaster and Espresso.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Alabaster', '/images/products/western-top-alabaster.svg', 'Ayla Satin Western Top in Alabaster', 1),
      (v_id, 'Espresso', '/images/products/western-top-espresso.svg', 'Ayla Satin Western Top in Espresso', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-WT-05-XS-AL', 'XS', 'Alabaster', '#FAF8F5', 6),
      (v_id, 'IZ-WT-05-S-AL', 'S', 'Alabaster', '#FAF8F5', 10),
      (v_id, 'IZ-WT-05-M-AL', 'M', 'Alabaster', '#FAF8F5', 9),
      (v_id, 'IZ-WT-05-L-AL', 'L', 'Alabaster', '#FAF8F5', 6),
      (v_id, 'IZ-WT-05-S-ES', 'S', 'Espresso', '#4A382E', 7),
      (v_id, 'IZ-WT-05-M-ES', 'M', 'Espresso', '#4A382E', 8);
  end if;

  -- 6. Co-ord Set
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_western, 'Co-ord Set', 'Zahra Tailored Linen Co-ord Set', 'zahra-tailored-linen-co-ord-set',
    'Relaxed Shirt + Wide-Leg Trouser Two-Piece',
    'Effortless two-piece western co-ord set combining a breathable relaxed camp-collar top with high-rise wide-leg trousers featuring side pockets.',
    'Cotton-Linen Blend. Cold machine wash gentle.',
    'Relaxed modern fit with elasticated back waist.',
    269900, 319900, 12.00, true, true, true,
    'Zahra Tailored Linen Co-ord Set | IZZA Salem',
    'Two-piece linen co-ord set in Warm Sand and Royal Plum.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Warm Sand', '/images/products/coord-sand.svg', 'Zahra Linen Co-ord Set in Warm Sand', 1),
      (v_id, 'Royal Plum', '/images/products/coord-plum.svg', 'Zahra Linen Co-ord Set in Royal Plum', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-CO-06-S-SD', 'S', 'Warm Sand', '#D7C9B8', 8),
      (v_id, 'IZ-CO-06-M-SD', 'M', 'Warm Sand', '#D7C9B8', 10),
      (v_id, 'IZ-CO-06-L-SD', 'L', 'Warm Sand', '#D7C9B8', 7),
      (v_id, 'IZ-CO-06-XL-SD', 'XL', 'Warm Sand', '#D7C9B8', 4),
      (v_id, 'IZ-CO-06-S-PL', 'S', 'Royal Plum', '#5D2E5E', 6),
      (v_id, 'IZ-CO-06-M-PL', 'M', 'Royal Plum', '#5D2E5E', 7);
  end if;

  -- 7. Maxi Dress
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_western, 'Maxi Dress', 'Noor Pleated Flow Maxi Dress', 'noor-pleated-flow-maxi-dress',
    'Soft Georgette Crepe • Full-Length Tiered Drape',
    'Designed for effortless movement, the Noor Maxi Dress pairs a flattering square neckline with soft waist definition and an ankle-grazing pleated skirt.',
    'Lined Soft Crepe. Gentle cold wash or dry clean.',
    'True to size with soft elastic waist comfort.',
    239900, 289900, 12.00, true, false, true,
    'Noor Pleated Flow Maxi Dress | IZZA Salem',
    'Full-length pleated maxi dress in Obsidian Black and Sunset Coral.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Obsidian', '/images/products/maxi-dress-obsidian.svg', 'Noor Pleated Maxi Dress in Obsidian', 1),
      (v_id, 'Sunset Coral', '/images/products/maxi-dress-coral.svg', 'Noor Pleated Maxi Dress in Sunset Coral', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-MX-07-S-OB', 'S', 'Obsidian', '#1E1A1D', 9),
      (v_id, 'IZ-MX-07-M-OB', 'M', 'Obsidian', '#1E1A1D', 11),
      (v_id, 'IZ-MX-07-L-OB', 'L', 'Obsidian', '#1E1A1D', 7),
      (v_id, 'IZ-MX-07-XL-OB', 'XL', 'Obsidian', '#1E1A1D', 5),
      (v_id, 'IZ-MX-07-S-CR', 'S', 'Sunset Coral', '#E06D53', 6),
      (v_id, 'IZ-MX-07-M-CR', 'M', 'Sunset Coral', '#E06D53', 6);
  end if;

  -- 8. Palazzo Pant
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_bottoms, 'Palazzo Pant', 'Tara Wide-Leg Cotton Palazzo', 'tara-wide-leg-cotton-palazzo',
    'Breathable Cambric Cotton • Easy Elasticated Waist',
    'Wide-leg palazzos crafted to pair effortlessly with side-cut kurtis or tucked-in western tops, complete with deep side pockets and comfortable waist stretch.',
    '100% Cambric Cotton. Machine wash cold.',
    'Relaxed wide-leg fit. Length 39 inches.',
    89900, 109900, 5.00, false, true, true,
    'Tara Wide-Leg Cotton Palazzo | IZZA Salem',
    'Comfortable cotton palazzo pants in Ivory and Classic Black.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Ivory', '/images/products/palazzo-ivory.svg', 'Tara Wide-Leg Palazzo in Ivory', 1),
      (v_id, 'Black', '/images/products/palazzo-black.svg', 'Tara Wide-Leg Palazzo in Black', 2);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-BW-08-S-IV', 'S', 'Ivory', '#F3EEE6', 14),
      (v_id, 'IZ-BW-08-M-IV', 'M', 'Ivory', '#F3EEE6', 16),
      (v_id, 'IZ-BW-08-L-IV', 'L', 'Ivory', '#F3EEE6', 12),
      (v_id, 'IZ-BW-08-XL-IV', 'XL', 'Ivory', '#F3EEE6', 10),
      (v_id, 'IZ-BW-08-M-BK', 'M', 'Black', '#1A1715', 15),
      (v_id, 'IZ-BW-08-L-BK', 'L', 'Black', '#1A1715', 12);
  end if;

  -- 9. Stretch Jeans & Jeggings
  insert into public.products (
    category_id, subcategory, title, slug, subtitle, description, fabric_care, fit_notes,
    base_price_paise, compare_at_price_paise, gst_rate, is_featured, is_bestseller, is_active,
    meta_title, meta_description
  ) values (
    v_bottoms, 'Jeans', 'Kaya High-Rise Stretch Jeans', 'kaya-high-rise-stretch-jeans',
    'Soft Lycra Denim • Clean Ankle Fit',
    'Sculpted high-rise stretch denim designed for everyday movement with zero gaping at the waist—pairs cleanly with western tops and short kurtis.',
    '98% Cotton, 2% Elastane Denim. Wash inside out cold.',
    'True to size high-rise slim-straight fit.',
    159900, 189900, 12.00, true, false, true,
    'Kaya High-Rise Stretch Jeans | IZZA Salem',
    'Comfortable high-rise stretch jeans in Deep Indigo.'
  ) on conflict (slug) do nothing returning id into v_id;

  if v_id is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order) values
      (v_id, 'Deep Indigo', '/images/products/jegging-indigo.svg', 'Kaya High-Rise Stretch Jeans in Deep Indigo', 1);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock_count) values
      (v_id, 'IZ-JN-09-S-IN', 'S', 'Deep Indigo', '#273852', 10),
      (v_id, 'IZ-JN-09-M-IN', 'M', 'Deep Indigo', '#273852', 12),
      (v_id, 'IZ-JN-09-L-IN', 'L', 'Deep Indigo', '#273852', 9),
      (v_id, 'IZ-JN-09-XL-IN', 'XL', 'Deep Indigo', '#273852', 6);
  end if;
end $$;
