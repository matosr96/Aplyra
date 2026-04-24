import type { Password } from '../../domain/value-objects/Password.js';

export interface PasswordHasher {
  hashear(password: Password): Promise<string>;
  verificar(password: Password, hash: string): Promise<boolean>;
}
