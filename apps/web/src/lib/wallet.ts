export async function connectFreighter(): Promise<string> {
  // Dynamic import prevents the wallet extension SDK from being evaluated during Next.js SSR.
  const freighter = await import("@stellar/freighter-api");
  const connection = await freighter.isConnected();
  if (connection.error) throw new Error(String(connection.error));
  if (!connection.isConnected) throw new Error("Freighter is not installed or is unavailable in this browser");

  const access = await freighter.requestAccess();
  if (access.error) throw new Error(String(access.error));
  const address = access.address ?? (await freighter.getAddress()).address;
  if (!address) throw new Error("Freighter did not return a Stellar public key");
  return address;
}

export async function signSep10Challenge(xdr: string, networkPassphrase: string): Promise<string> {
  const freighter = await import("@stellar/freighter-api");
  const result = await freighter.signTransaction(xdr, { networkPassphrase });
  if (result.error) throw new Error(String(result.error));
  if (!result.signedTxXdr) throw new Error("Freighter returned no signed transaction XDR");
  return result.signedTxXdr;
}
