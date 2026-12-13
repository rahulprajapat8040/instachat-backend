import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'crypto';
import { IEncryptedPayload } from '../interfaces/crypto.interface.js';

const ALGORITHM = 'aes-256-gcm';
const ENCRYPTION_KEY = Buffer.from(
  process.env.DATA_ENCRYPTION_KEY!,
  "hex",
);
const LOOKUP_KEY = Buffer.from(process.env.DATA_LOOKUP_KEY!, 'hex');

export const encrypt = (value: string): IEncryptedPayload => {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  const ciphertext = Buffer.concat([
    cipher.update(value, 'utf-8'),
    cipher.final(),
  ]);

  return {
    version: 1,
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  };
};

export const decrypt = (payload: IEncryptedPayload): string => {
  if (
    payload.version !== 1 ||
    !payload.iv ||
    !payload.authTag ||
    !payload.ciphertext
  ) {
    throw new Error('Invalid ecrypted payload');
  }

  const decipher = createDecipheriv(
    ALGORITHM,
    ENCRYPTION_KEY,
    Buffer.from(payload.iv, 'base64'),
  );

  decipher.setAuthTag(Buffer.from(payload.authTag, 'base64'));

  return Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');
};

export const createLookupHash = (value: string): string => {
  return createHmac('sha256', LOOKUP_KEY).update(value, 'utf8').digest('hex');
};

export const verifyLookupHash = (
  value: string,
  storedHash: string,
): boolean => {
  const calculatedHash = Buffer.from(createLookupHash(value), 'hex');

  const existingHash = Buffer.from(storedHash, 'hex');

  if (calculatedHash.length !== existingHash.length) {
    return false;
  }

  return timingSafeEqual(calculatedHash, existingHash);
};

export const generatedSecureToken = (bytes = 32): string => {
  return randomBytes(bytes).toString('hex');
};
