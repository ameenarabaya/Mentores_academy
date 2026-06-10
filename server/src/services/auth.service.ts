import { UserRepository } from '../repositories/user.repository.js';
import { AuditRepository } from '../repositories/audit.repository.js';
import { comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import { LoginInput } from '../dtos/auth.dto.js';
import { UserStatus } from '@prisma/client';

export class AuthService {
  static async login(input: LoginInput, ipAddress?: string) {
    const user = await UserRepository.findByEmail(input.email);

    if (!user || user.status === UserStatus.DISABLED) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await comparePassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const payload = { id: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Audit log
    await AuditRepository.log({
      userId: user.id,
      action: 'LOGIN',
      entityType: 'USER',
      entityId: user.id,
      ipAddress,
    });

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  static async getMe(userId: string) {
    const user = await UserRepository.findById(userId);
    if (!user) throw new Error('User not found');
    
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }
}
