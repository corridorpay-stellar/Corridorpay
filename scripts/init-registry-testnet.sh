#!/usr/bin/env bash
set -euo pipefail
: "${CONTRACT_ID:?Set CONTRACT_ID to the deployed Soroban contract ID}"
: "${ADMIN_IDENTITY:=corridorpay-admin}"
stellar contract invoke --id "$CONTRACT_ID" --source-account "$ADMIN_IDENTITY" --network testnet -- initialize --admin "$(stellar keys address "$ADMIN_IDENTITY")"
