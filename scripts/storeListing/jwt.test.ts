import { createVerify, generateKeyPairSync } from 'node:crypto';

import { signJwt } from './jwt';

const verify = (
  token: string,
  publicKey: string,
  dsaEncoding?: 'ieee-p1363',
) => {
  const [header, payload, signature] = token.split('.');
  const verifier = createVerify('SHA256');
  verifier.update(`${header}.${payload}`);
  return verifier.verify(
    { key: publicKey, dsaEncoding },
    Buffer.from(signature, 'base64url'),
  );
};

const decode = (part: string) =>
  JSON.parse(Buffer.from(part, 'base64url').toString());

describe('signJwt', () => {
  it('signs ES256 the way App Store Connect checks it (raw r||s)', () => {
    const { privateKey, publicKey } = generateKeyPairSync('ec', {
      namedCurve: 'P-256',
    });
    const token = signJwt(
      { alg: 'ES256', kid: 'KEY', typ: 'JWT' },
      { iss: 'issuer', aud: 'appstoreconnect-v1' },
      privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    );
    const [header, payload, signature] = token.split('.');
    expect(decode(header)).toEqual({ alg: 'ES256', kid: 'KEY', typ: 'JWT' });
    expect(decode(payload)).toEqual({
      iss: 'issuer',
      aud: 'appstoreconnect-v1',
    });
    expect(Buffer.from(signature, 'base64url')).toHaveLength(64);
    expect(
      verify(
        token,
        publicKey.export({ type: 'spki', format: 'pem' }).toString(),
        'ieee-p1363',
      ),
    ).toBe(true);
  });

  it('signs RS256 the way Google checks a service account', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
    });
    const token = signJwt(
      { alg: 'RS256', typ: 'JWT' },
      { iss: 'robot@example.iam.gserviceaccount.com' },
      privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    );
    expect(
      verify(
        token,
        publicKey.export({ type: 'spki', format: 'pem' }).toString(),
      ),
    ).toBe(true);
  });
});
