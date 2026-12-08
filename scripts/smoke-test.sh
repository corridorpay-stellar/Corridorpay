#!/usr/bin/env bash
set -euo pipefail
API="${API_URL:-http://localhost:4000}"
curl --fail --silent "$API/health" | grep -q '"ok":true'
curl --fail --silent "$API/v1/markets" | grep -q '"countryCode":"NG"'
echo "CorridorPay API smoke test passed"
