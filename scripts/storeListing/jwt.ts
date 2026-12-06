import { createSign } from 'node:crypto';

const base64url = (value: string | Buffer) =>
  Buffer.from(value).toString('base64url');

/** A signed JWT: RS256 for Google's service accounts, ES256 for App Store Connect keys. */
export function signJwt(
  header: Record<string, string>,
  payload: Record<string, unknown>,
  privateKey: string,
): string {
  const input = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}`;
  const signer = createSign('SHA256');
  signer.update(input);
  // ES256 wants the raw r||s signature, not DER.
  const signature = signer.sign({ key: privateKey, dsaEncoding: 'ieee-p1363' });
  return `${input}.${base64url(signature)}`;
}
