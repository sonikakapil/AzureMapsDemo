# AzureMapsDemo

An Azure Maps demo that shows **custom pins**, **live POIs** fetched from Azure Maps Search, **clustering**, **tooltips**, a **Bing-style info card**, and an editable **geofence circle** (center + radius).

https://learn.microsoft.com/azure/azure-maps/

## Features

- **Custom pins** (your own data) + **Live pins** (Azure Maps Search) in the **same cluster**.
- **Hover tooltips** and **click card** (image, category, rating, actions).
- **Geofence**: click map to set **center**, slider for **radius**, “Center on geofence” to fit.
- **Search box** for live POIs (`museum,restaurant,cafe` etc).
- Toggles: **Show custom**, **Show live**, optional **cluster live**, **show fence**.
- All API calls proxied by the Node/Express server (no keys on the client).

## Requirements

- **Node.js 18+**
- **Azure Maps key** (Primary key from an Azure Maps account)

### Get an Azure Maps key (Portal)
1. Azure Portal → **Create a resource** → search **“Azure Maps”** → **Create**.
2. Choose a subscription + resource group, pick **Pricing Tier** (Gen2).
3. After it deploys: open the **Maps account** → **Authentication** → **Primary key**.
4. Save the key in `.env` as `AZURE_MAPS_KEY`.

## Quick Start

1. **Clone** the repo
2. Create **`.env`** in the project root (do **not** commit this file):
   ```ini
   AZURE_MAPS_KEY=YOUR_PRIMARY_KEY
   # Optional: 'us' | 'eu' | 'ap' | 'in' (default: eu)
   AZURE_MAPS_GEO=eu
   # Optional: change port
   # PORT=3000

# Install & Run
npm install
node server.js
# → http://localhost:3000
