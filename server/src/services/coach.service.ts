import { UserRepository } from '../repositories/user.repository.js';
import { AuditRepository } from '../repositories/audit.repository.js';
import { hashPassword } from '../utils/password.js';
import { CreateCoachInput, UpdateCoachInput } from '../dtos/coach.dto.js';
import { Role, UserStatus } from '@prisma/client';

export class CoachService {
  static async getAll() {
    const coaches = await UserRepository.findAllCoaches();
    return coaches.map(coach => ({
      id: coach.id,
      fullName: coach.fullName,
      email: coach.email,
      status: coach.status,
      studentCount: coach._count.students,
    }));
  }

  static async create(input: CreateCoachInput, adminId: string, ipAddress?: string) {
    const existing = await UserRepository.findByEmail(input.email);
    if (existing) {
      throw new Error('User with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);

    const coach = await UserRepository.create({
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: Role.COACH,
    });

    await AuditRepository.log({
      userId: adminId,
      action: 'CREATE',
      entityType: 'COACH',
      entityId: coach.id,
      ipAddress,
    });

    return { id: coach.id, fullName: coach.fullName, email: coach.email };
  }

  static async update(id: string, input: UpdateCoachInput, adminId: string, ipAddress?: string) {
    const existing = await UserRepository.findById(id);
    if (!existing || existing.role !== Role.COACH) {
      throw new Error('Coach not found');
    }

    if (input.email && input.email !== existing.email) {
      const dup = await UserRepository.findByEmail(input.email);
      if (dup) throw new Error('Email already in use');
    }

    const coach = await UserRepository.update(id, input);

    await AuditRepository.log({
      userId: adminId,
      action: 'UPDATE',
      entityType: 'COACH',
      entityId: coach.id,
      ipAddress,
    });

    return { id: coach.id, fullName: coach.fullName, email: coach.email };
  }

  static async updateStatus(id: string, status: UserStatus, adminId: string, ipAddress?: string) {
    const coach = await UserRepository.update(id, { status });

    await AuditRepository.log({
      userId: adminId,
      action: 'UPDATE_STATUS',
      entityType: 'COACH',
      entityId: coach.id,
      newData: { status },
      ipAddress,
    });
  }

  static async resetPassword(id: string, newPassword: string, adminId: string, ipAddress?: string) {
    const passwordHash = await hashPassword(newPassword);
    await UserRepository.update(id, { passwordHash });

    await AuditRepository.log({
      userId: adminId,
      action: 'RESET_PASSWORD',
      entityType: 'COACH',
      entityId: id,
      ipAddress,
    });
  }
}
