import { prisma } from '../config/database.js';
import { Prisma } from '@prisma/client';

export class AuditRepository {
  static async log(data: Prisma.AuditLogUncheckedCreateInput) {
    return prisma.auditLog.create({ data });
  }

  static async findAll(params: { skip: number; take: number; action?: string }) {
    const { skip, take, action } = params;

    const where: Prisma.AuditLogWhereInput = {
      ...(action && { action }),
    };

    const [total, logs] = await prisma.$transaction([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { fullName: true } } },
      }),
    ]);

    return { total, logs };
  }
}
