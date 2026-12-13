
export interface IEncryptedPayload {
  version: number;
  iv: string;
  authTag: string;
  ciphertext: string;
}