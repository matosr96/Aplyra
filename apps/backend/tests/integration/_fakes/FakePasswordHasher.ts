import type { PasswordHasher } from '@application/ports/PasswordHasher.js';
import type { Password } from '@domain/value-objects/Password.js';

export class FakePasswordHasher implements PasswordHasher {
  async hashear(password: Password): Promise<string> {
    return `fake-hash:${password.valor()}`;
  }

  async verificar(password: Password, hash: string): Promise<boolean> {
    return hash === `fake-hash:${password.valor()}`;
  }
}
