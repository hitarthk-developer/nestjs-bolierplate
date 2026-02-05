import bcrypt from 'bcryptjs';

export class HashUtil {
  /**
   * Hash a plain text password
   * @param password Plain text password
   * @param rounds Number of salt rounds (default: 10)
   * @returns Hashed password
   */
  static async hashPassword(password: string, rounds = 10) {
    return bcrypt.hash(password, rounds);
  }

  /**
   * Compare plain text password with hashed password
   * @param password Plain text password
   * @param hashedPassword Hashed password
   * @returns True if passwords match, false otherwise
   */
  static async comparePassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
