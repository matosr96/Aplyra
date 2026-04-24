import bcrypt from 'bcrypt';
import type { PasswordHasher } from '../../application/ports/PasswordHasher.js';
import type { Password } from '../../domain/value-objects/Password.js';

const COST_FACTOR = 10;

export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly costFactor: number = COST_FACTOR) {}

  async hashear(password: Password): Promise<string> {
    return bcrypt.hash(password.valor(), this.costFactor);
  }

  async verificar(password: Password, hash: string): Promise<boolean> {
    return bcrypt.compare(password.valor(), hash);
  }
}
