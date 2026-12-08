import * as StellarSdk from "@stellar/stellar-sdk";

const NETWORK_PASSPHRASE = process.env.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE ?? StellarSdk.Networks.TESTNET;
const HORIZON_URL = process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";

export interface WithdrawalPaymentInstructions {
  sourceAsset: "XLM" | "USDC" | "EURC";
  sourceAmount: string;
  destination: string;
  memo?: string;
  memoType?: string;
}

function resolveAsset(sourceAsset: WithdrawalPaymentInstructions["sourceAsset"]): StellarSdk.Asset {
  if (sourceAsset === "XLM") return StellarSdk.Asset.native();
  const issuer = sourceAsset === "USDC"
    ? process.env.NEXT_PUBLIC_STELLAR_USDC_ISSUER
    : process.env.NEXT_PUBLIC_STELLAR_EURC_ISSUER;
  if (!issuer || !StellarSdk.StrKey.isValidEd25519PublicKey(issuer)) {
    throw new Error(`${sourceAsset} issuer is not configured as a valid public key for this network`);
  }
  return new StellarSdk.Asset(sourceAsset, issuer);
}

function resolveMemo(memo?: string, memoType?: string) {
  if (!memo) return undefined;
  if (memoType === "text") return StellarSdk.Memo.text(memo);
  if (memoType === "id") return StellarSdk.Memo.id(memo);
  throw new Error(`Anchor requested memo type "${memoType ?? "unknown"}". This starter supports text and id memos; do not send without reviewing the anchor instructions.`);
}

export async function submitWithdrawalPayment(sourceAccount: string, instructions: WithdrawalPaymentInstructions): Promise<string> {
  if (!StellarSdk.StrKey.isValidEd25519PublicKey(sourceAccount)) throw new Error("Connected wallet account is not a valid Stellar public key");
  if (!StellarSdk.StrKey.isValidEd25519PublicKey(instructions.destination)) throw new Error("Anchor withdrawal destination is not a valid classic Stellar account");
  const amount = Number(instructions.sourceAmount);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Anchor returned an invalid Stellar payment amount");

  const server = new StellarSdk.Horizon.Server(HORIZON_URL);
  const account = await server.loadAccount(sourceAccount);
  let builder = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE
  }).addOperation(StellarSdk.Operation.payment({
    destination: instructions.destination,
    asset: resolveAsset(instructions.sourceAsset),
    amount: instructions.sourceAmount,
    source: sourceAccount
  }));
  const memo = resolveMemo(instructions.memo, instructions.memoType);
  if (memo) builder = builder.addMemo(memo);
  const unsigned = builder.setTimeout(180).build();

  const freighter = await import("@stellar/freighter-api");
  const signed = await freighter.signTransaction(unsigned.toXdr(), { networkPassphrase: NETWORK_PASSPHRASE, address: sourceAccount });
  if (signed.error) throw new Error(String(signed.error));
  if (!signed.signedTxXdr) throw new Error("Freighter returned no signed payment transaction");

  const transaction = StellarSdk.TransactionBuilder.fromXdr(signed.signedTxXdr, NETWORK_PASSPHRASE);
  const result = await server.submitTransaction(transaction);
  return result.hash;
}
