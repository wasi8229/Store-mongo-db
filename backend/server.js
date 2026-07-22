import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import { Product, AdminSettings } from './models.js';

dotenv.config();

const app = express();
app.use(express.json({ limit: '5mb' }));

// CORS: allow your Vercel frontend (and localhost while developing).
// Set CORS_ORIGIN in Render's env vars to your exact Vercel URL, e.g.
// https://verdant-aura.vercel.app  (comma-separate multiple origins if needed).
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS: ' + origin));
    },
  })
);

// Simple shared-secret guard for write operations (admin panel).
// Set ADMIN_API_KEY in Render env vars and send it as `x-admin-key` header.
function requireAdminKey(req, res, next) {
  const key = req.header('x-admin-key');
  if (!process.env.ADMIN_API_KEY || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

function productToJson(doc) {
  const p = doc.toObject();
  return { ...p, id: p._id, _id: undefined, __v: undefined };
}

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'verdant-aura-backend (MongoDB)' });
});

app.get('/api/health', async (_req, res) => {
  try {
    await Product.countDocuments();
    res.json({ ok: true, db: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, db: 'error', message: err.message });
  }
});

// ---------- PRODUCTS ----------

app.get('/api/products', async (_req, res) => {
  try {
    const docs = await Product.find().sort({ createdAt: 1 });
    res.json(docs.map(productToJson));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk upsert (used by the Admin Panel). Protected by x-admin-key.
app.put('/api/products', requireAdminKey, async (req, res) => {
  const products = req.body;
  if (!Array.isArray(products)) {
    return res.status(400).json({ error: 'Expected an array of products' });
  }

  try {
    const ops = products.map((p) => ({
      updateOne: {
        filter: { _id: p.id },
        update: {
          $set: {
            _id: p.id,
            name: p.name,
            scientific_name: p.scientific_name ?? null,
            category: p.category ?? null,
            price: p.price ?? 0,
            original_price: p.original_price ?? null,
            rating: p.rating ?? 0,
            review_count: p.review_count ?? 0,
            images: p.images ?? [],
            video_url: p.video_url ?? null,
            mfg_video_url: p.mfg_video_url ?? null,
            three_d_image_url: p.three_d_image_url ?? null,
            benefits: p.benefits ?? [],
            ingredients: p.ingredients ?? [],
            directions: p.directions ?? null,
            nutrition_facts: p.nutrition_facts ?? {},
            is_flash_sale: !!p.is_flash_sale,
            discount_percent: p.discount_percent ?? null,
            is_best_seller: !!p.is_best_seller,
            is_trending: !!p.is_trending,
            is_new: !!p.is_new,
            availability: p.availability ?? 'in-stock',
            brand: p.brand ?? null,
          },
        },
        upsert: true,
      },
    }));
    await Product.bulkWrite(ops);
    const docs = await Product.find().sort({ createdAt: 1 });
    res.json(docs.map(productToJson));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', requireAdminKey, async (req, res) => {
  try {
    await Product.deleteOne({ _id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------- ADMIN SETTINGS ----------

app.get('/api/admin-settings', async (_req, res) => {
  try {
    const doc = await AdminSettings.findById(1);
    res.json(doc ? { ...doc.toObject(), _id: undefined } : null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin-settings', requireAdminKey, async (req, res) => {
  const s = req.body;
  try {
    const doc = await AdminSettings.findByIdAndUpdate(
      1,
      {
        $set: {
          site_name: s.site_name,
          tagline: s.tagline,
          mfg_video_url: s.mfg_video_url,
          hero_video_url: s.hero_video_url,
          banner_text: s.banner_text,
          banner_discount: s.banner_discount,
          theme_color_primary: s.theme_color_primary,
          theme_color_secondary: s.theme_color_secondary,
          theme_color_accent: s.theme_color_accent,
          enable_floating_leaves: !!s.enable_floating_leaves,
          enable_3d_rotation: !!s.enable_3d_rotation,
          enable_interactive_lights: !!s.enable_interactive_lights,
          enable_flash_sale: !!s.enable_flash_sale,
          contact_address: s.contact_address ?? null,
          contact_phone: s.contact_phone ?? null,
          contact_email: s.contact_email ?? null,
          map_office_name: s.map_office_name ?? null,
          map_coordinates: s.map_coordinates ?? null,
          map_status_text: s.map_status_text ?? null,
        },
      },
      { new: true, upsert: true }
    );
    res.json({ ...doc.toObject(), _id: undefined });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Verdant Aura backend listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[MongoDB] Connection failed:', err.message);
    process.exit(1);
  });
