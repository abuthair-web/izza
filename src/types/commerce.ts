export type UserRole = "customer" | "admin";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type FulfillmentStatus =
  | "NEW"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  color_name: string | null;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color_name: string;
  color_hex: string;
  price_paise: number | null;
  stock_count: number;
  low_stock_threshold: number;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string | null;
  subcategory: string | null;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  fabric_care: string | null;
  fit_notes: string | null;
  base_price_paise: number;
  compare_at_price_paise: number | null;
  gst_rate: number;
  is_featured: boolean;
  is_bestseller: boolean;
  is_active: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at?: string;
}

export interface ProductWithDetails extends Product {
  category: Pick<Category, "id" | "name" | "slug"> | null;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface ShowcaseCard {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  href: string;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  support_email: string;
  support_phone: string;
  store_address: string;
  instagram_url: string;
  gstin: string | null;
  flat_shipping_paise: number;
  free_shipping_threshold_paise: number;
  return_window_days: number;
  announcement_text: string;
  razorpay_enabled: boolean;
  hero_image_url: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  showcase_cards: ShowcaseCard[];
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: "PERCENT" | "FLAT";
  value: number;
  min_order_paise: number;
  max_discount_paise: number | null;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export interface CartItemView {
  id: string;
  variant_id: string;
  quantity: number;
  product_id: string;
  product_title: string;
  product_slug: string;
  size: string;
  color_name: string;
  color_hex: string;
  sku: string;
  unit_price_paise: number;
  compare_at_price_paise: number | null;
  gst_rate: number;
  stock_count: number;
  image_url: string;
  line_total_paise: number;
}

export interface CartSummary {
  cart_id: string | null;
  items: CartItemView[];
  item_count: number;
  subtotal_paise: number;
  coupon_code: string | null;
  discount_paise: number;
  shipping_paise: number;
  included_tax_paise: number;
  total_paise: number;
  free_shipping_threshold_paise: number;
  amount_to_free_shipping_paise: number;
}

export interface ShippingAddressSnapshot {
  full_name: string;
  email: string;
  phone: string;
  address_type?: "Home" | "Work";
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  title_snapshot: string;
  size_snapshot: string;
  color_snapshot: string;
  sku_snapshot: string;
  image_snapshot: string | null;
  unit_price_paise: number;
  gst_rate_snapshot: number;
  quantity: number;
  line_total_paise: number;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  method: string | null;
  amount_paise: number;
  currency: string;
  status: string;
  refund_id: string | null;
  refund_amount_paise: number;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  access_token: string;
  user_id: string | null;
  guest_email: string;
  guest_phone: string;
  shipping_address: ShippingAddressSnapshot;
  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  included_tax_paise: number;
  total_paise: number;
  coupon_code: string | null;
  payment_method: "RAZORPAY";
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  courier_name: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItemRecord[];
  payments?: PaymentRecord[];
}
