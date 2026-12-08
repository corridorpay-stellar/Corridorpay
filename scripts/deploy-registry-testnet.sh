#!/usr/bin/env bash
set -euo pipefail

IDENTITY="${STELLAR_IDENTITY:-corridorpay-admin}"
NETWORK="${STELLAR_NETWORK_ALIAS:-testnet}"
CONTRACT_DIR="$(cd "$(dirname "$0")/../contracts/payout-registry" && pwd)"

command -v stellar >/dev/null || { echo "Install stellar-cli first" >&2; exit 1; }
cd "$CONTRACT_DIR"
stellar contract build
WASM="target/wasm32v1-none/release/corridorpay_payout_registry.wasm"
[ -f "$WASM" ] || { echo "WASM not found: $WASM" >&2; exit 1; }
CONTRACT_ID="$(stellar contract deploy --wasm "$WASM" --source-account "$IDENTITY" --network "$NETWORK")"
echo "Contract ID: $CONTRACT_ID"
echo "Set SOROBAN_REGISTRY_CONTRACT_ID=$CONTRACT_ID in your API environment."
echo "Initialize the contract admin using the CLI or a reviewed deployment script before use."
