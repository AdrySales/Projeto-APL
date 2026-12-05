import { randomBytes } from 'node:crypto';

/** Id curto, ordenável no tempo e seguro para nomes de arquivo (ex.: "m1k3x9z0a7b2c4d6"). */
export function createId(): string {
  return `m${Date.now().toString(36)}${randomBytes(6).toString('hex')}`;
}
