/** Unsigned 32-bit seed from the platform CSPRNG. */
export const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** Unguessable id for invite links: 20 chars from 32 symbols is 100 bits. */
export function randomId(length = 20): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) => ALPHABET[b % ALPHABET.length]).join('');
}
