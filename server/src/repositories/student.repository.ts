import { prisma } from '../config/database.js';
import { Prisma, Track } from '@prisma/client';

export class StudentRepository {
  static async findAll(params: {
    skip: number;
    take: number;
    search?: string;
    track?: Track;
    dateFrom?: Date;
    dateTo?: Date;
    coachId?: string;
    deleted?: boolean;
  }) {
    const { skip, take, search, track, dateFrom, dateTo, coachId, deleted } = params;

    const where: Prisma.StudentWhereInput = {
      deletedAt: deleted ? { not: null } : null,
      ...(track && { track }),
      ...(coachId && { coachId }),
    };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (dateFrom || dateTo) {
      where.registrationDate = {};
      if (dateFrom) where.registrationDate.gte = dateFrom;
      if (dateTo) where.registrationDate.lte = dateTo;
    }

    const [total, students] = await prisma.$transaction([
      prisma.student.count({ where }),
      prisma.student.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { coach: { select: { id: true, fullName: true } } },
      }),
    ]);

    return { total, students };
  }

  static async findById(id: string) {
    return prisma.student.findUnique({
      where: { id },
      include: {
        accounts: true,
        coach: { select: { id: true, fullName: true } },
      },
    });
  }

  static async findByPhoneOrEmail(phone: string, email?: string) {
    const conditions: Prisma.StudentWhereInput[] = [{ phone }];
    if (email) {
      conditions.push({ email });
    }
    return prisma.student.findFirst({
      where: {
        OR: conditions,
        deletedAt: null,
      },
    });
  }

  static async create(data: Prisma.StudentCreateInput) {
    return prisma.student.create({
      data,
      include: { accounts: true },
    });
  }

  static async update(id: string, data: Prisma.StudentUpdateInput) {
    return prisma.student.update({
      where: { id },
      data,
      include: { accounts: true },
    });
  }

  static async softDelete(id: string, deletedBy: string) {
    return prisma.student.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        deletedBy,
      },
    });
  }

  static async restore(id: string) {
    return prisma.student.update({
      where: { id },
      data: {
        deletedAt: null,
        deletedBy: null,
      },
    });
  }

  static async transfer(studentIds: string[], targetCoachId: string) {
    return prisma.student.updateMany({
      where: { id: { in: studentIds } },
      data: { coachId: targetCoachId },
    });
  }

  static async getStats(coachId?: string) {
    const where: Prisma.StudentWhereInput = {
      deletedAt: null,
      ...(coachId && { coachId }),
    };

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [total, newThisMonth, byTrack] = await prisma.$transaction([
      prisma.student.count({ where }),
      prisma.student.count({
        where: {
          ...where,
          createdAt: { gte: startOfMonth },
        },
      }),
      prisma.student.groupBy({
        by: ['track'],
        where,
        _count: true,
      }),
    ]);

    return { total, newThisMonth, byTrack };
  }
}
