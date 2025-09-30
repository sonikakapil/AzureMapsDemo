// server.js (CommonJS)
const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Geography host for Azure Maps REST: 'us' | 'eu' | 'ap' | 'in'
const GEO = (process.env.AZURE_MAPS_GEO || 'eu').toLowerCase();
const MAPS_KEY = process.env.AZURE_MAPS_KEY || '';

// Use global fetch if available (Node 18+); otherwise lazy-load node-fetch
const fetchFn =
  (typeof fetch !== 'undefined' && fetch) ||
  ((...args) => import('node-fetch').then(({ default: f }) => f(...args)));

if (!MAPS_KEY) {
  console.warn('[WARN] AZURE_MAPS_KEY missing in .env — the map will not authenticate.');
}

// ---- health + config ----
app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/config', (_req, res) => res.json({ mapsKey: MAPS_KEY }));

// ---- static files ----
app.use(express.static(path.join(__dirname, 'public')));

// ---- Azure Maps REST helper ----
async function mapsFetch(url, params) {
  const u = new URL(url);
  u.search = new URLSearchParams({
    'api-version': '1.0',
    'subscription-key': MAPS_KEY,
    ...params
  }).toString();

  const r = await fetchFn(u.toString());
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`Azure Maps ${r.status} ${r.statusText} – ${text}`);
  }
  return r.json();
}

// ---- Live POIs (keeps your custom pins; client merges) ----
app.get('/api/pois', async (req, res) => {
  try {
    const { bbox, limit = '75', q = 'museum,restaurant' } = req.query;
    if (!bbox) return res.status(400).json({ error: 'bbox is required' });

    // Azure Maps limit is 1–100
    const n = parseInt(limit, 10);
    const cappedLimit = Number.isFinite(n) ? Math.min(Math.max(n, 1), 100) : 75;

    // Split "museum, cafe, park"
    const terms = String(q).split(',').map(s => s.trim()).filter(Boolean);
    const perTerm = Math.max(1, Math.floor(cappedLimit / Math.max(1, terms.length)));

    const seen = new Set();
    const features = [];

    for (const term of terms) {
      const data = await mapsFetch(
        `https://${GEO}.atlas.microsoft.com/search/fuzzy/json`,
        { bbox, limit: String(perTerm), query: term }
      );

      for (const r of (data.results || [])) {
        const key = r.id || `${r.position.lon},${r.position.lat}`;
        if (seen.has(key)) continue;
        seen.add(key);

        features.push({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [r.position.lon, r.position.lat] },
          properties: {
            _src: 'live',
            id: r.id || key,
            name: r.poi?.name || r.address?.freeformAddress || 'POI',
            category: (r.poi?.categories && r.poi.categories[0]) || term,
            phone: r.poi?.phone || '',
            website: r.poi?.url || '',
            rating: (3 + Math.random() * 2).toFixed(1),
            photo: `https://picsum.photos/seed/${r.id || key}/300/140`
          }
        });
      }
    }

    res.json({ type: 'FeatureCollection', features });
  } catch (err) {
    console.error('[POI ERROR]', err.stack || err);
    res.status(500).json({ error: String(err.message || err) });
  }
});

// ---- start ----
app.listen(PORT, () => {
  console.log(`✅ Server listening: http://localhost:${PORT}`);
  console.log('   Health check:   http://localhost:%s/health', PORT);
});
