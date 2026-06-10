import { prisma } from '../config/database.js';
import { Prisma, Role, UserStatus } from '@prisma/client';

export class UserRepository {
  static async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  static async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  static async findAllCoaches() {
    return prisma.user.findMany({
      where: { role: Role.COACH },
      include: {
        _count: {
          select: { students: { where: { deletedAt: null } } },
        },
      },
    });
  }

  static async create(data: Prisma.UserCreateInput) {
    return prisma.user.create({ data });
  }

  static async update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  static async countCoaches() {
    return prisma.user.count({ where: { role: Role.COACH } });
  }
}
