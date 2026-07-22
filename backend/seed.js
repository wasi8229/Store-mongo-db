// Seeds MongoDB with the site's original 6 demo products and default admin
// settings. Safe to re-run (upserts).
//
// Usage:
//   cd backend
//   npm install
//   node seed.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import { Product, AdminSettings } from './models.js';
import mongoose from 'mongoose';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf-8'));
const settings = JSON.parse(fs.readFileSync(path.join(__dirname, 'admin_settings.json'), 'utf-8'));

async function seed() {
  await connectDB();

  console.log(`Seeding ${products.length} products...`);
  for (const p of products) {
    await Product.updateOne(
      { _id: p.id },
      {
        $set: {
          _id: p.id,
          name: p.name,
          scientific_name: p.scientificName ?? null,
          category: p.category ?? null,
          price: p.price ?? 0,
          original_price: p.originalPrice ?? null,
          rating: p.rating ?? 0,
          review_count: p.reviewCount ?? 0,
          images: p.images ?? [],
          video_url: p.videoUrl ?? null,
          mfg_video_url: p.mfgVideoUrl ?? null,
          three_d_image_url: p.threeDImageUrl ?? null,
          benefits: p.benefits ?? [],
          ingredients: p.ingredients ?? [],
          directions: p.directions ?? null,
          nutrition_facts: p.nutritionFacts ?? {},
          is_flash_sale: !!p.isFlashSale,
          discount_percent: p.discountPercent ?? null,
          is_best_seller: !!p.isBestSeller,
          is_trending: !!p.isTrending,
          is_new: !!p.isNew,
          availability: p.availability ?? 'in-stock',
          brand: p.brand ?? null,
        },
      },
      { upsert: true }
    );
  }

  console.log('Seeding admin_settings...');
  await AdminSettings.updateOne(
    { _id: 1 },
    {
      $set: {
        site_name: settings.siteName,
        tagline: settings.tagline,
        mfg_video_url: settings.mfgVideoUrl,
        hero_video_url: settings.heroVideoUrl,
        banner_text: settings.bannerText,
        banner_discount: settings.bannerDiscount,
        theme_color_primary: settings.themeColorPrimary,
        theme_color_secondary: settings.themeColorSecondary,
        theme_color_accent: settings.themeColorAccent,
        enable_floating_leaves: !!settings.enableFloatingLeaves,
        enable_3d_rotation: !!settings.enable3DRotation,
        enable_interactive_lights: !!settings.enableInteractiveLights,
        enable_flash_sale: !!settings.enableFlashSale,
        contact_address: settings.contactAddress ?? null,
        contact_phone: settings.contactPhone ?? null,
        contact_email: settings.contactEmail ?? null,
        map_office_name: settings.mapOfficeName ?? null,
        map_coordinates: settings.mapCoordinates ?? null,
        map_status_text: settings.mapStatusText ?? null,
      },
    },
    { upsert: true }
  );

  console.log('Done!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
