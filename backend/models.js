import mongoose from 'mongoose';

const { Schema } = mongoose;

// _id is the product's string id (e.g. "prod-1"), same value the frontend
// already uses — so no id-mapping logic is needed anywhere.
const ProductSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    scientific_name: String,
    category: String,
    price: { type: Number, default: 0 },
    original_price: { type: Number, default: null },
    rating: { type: Number, default: 0 },
    review_count: { type: Number, default: 0 },
    images: { type: [String], default: [] },
    video_url: String,
    mfg_video_url: String,
    three_d_image_url: String,
    benefits: { type: [String], default: [] },
    ingredients: { type: [String], default: [] },
    directions: String,
    nutrition_facts: { type: Schema.Types.Mixed, default: {} },
    is_flash_sale: { type: Boolean, default: false },
    discount_percent: { type: Number, default: null },
    is_best_seller: { type: Boolean, default: false },
    is_trending: { type: Boolean, default: false },
    is_new: { type: Boolean, default: false },
    availability: {
      type: String,
      enum: ['in-stock', 'low-stock', 'out-of-stock'],
      default: 'in-stock',
    },
    brand: String,
  },
  { timestamps: true, _id: false }
);

// Single-document collection (always _id: 1) holding site-wide admin settings.
const AdminSettingsSchema = new Schema(
  {
    _id: { type: Number, default: 1 },
    site_name: String,
    tagline: String,
    mfg_video_url: String,
    hero_video_url: String,
    banner_text: String,
    banner_discount: String,
    theme_color_primary: String,
    theme_color_secondary: String,
    theme_color_accent: String,
    enable_floating_leaves: { type: Boolean, default: true },
    enable_3d_rotation: { type: Boolean, default: true },
    enable_interactive_lights: { type: Boolean, default: true },
    enable_flash_sale: { type: Boolean, default: true },
    contact_address: String,
    contact_phone: String,
    contact_email: String,
    map_office_name: String,
    map_coordinates: String,
    map_status_text: String,
  },
  { _id: false }
);

export const Product = mongoose.model('Product', ProductSchema, 'products');
export const AdminSettings = mongoose.model('AdminSettings', AdminSettingsSchema, 'admin_settings');
