import { StrKey } from "@stellar/stellar-sdk";

export function assertStellarPublicKey(value: string): void {
  if (!StrKey.isValidEd25519PublicKey(value)) {
    const error = new Error("A valid Stellar public account address is required") as Error & { status?: number };
    error.status = 422;
    throw error;
  }
}

export function assertStellarIssuer(value: string): void {
  if (!StrKey.isValidEd25519PublicKey(value)) {
    throw new Error("Configured Stellar asset issuer is not a valid public key");
  }
}
