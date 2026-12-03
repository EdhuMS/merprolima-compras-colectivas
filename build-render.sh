#!/usr/bin/env bash
set -euo pipefail

python -m pip install -r api/requirements.lock.txt
npm ci --include=dev
export VITE_SUPABASE_URL="${SUPABASE_URL:?}"
export VITE_SUPABASE_PUBLISHABLE_KEY="${SUPABASE_PUBLISHABLE_KEY:?}"
export VITE_FORECAST_API_URL="${RENDER_EXTERNAL_URL:?}"
npm run build
