import { StudentRepository } from '../repositories/student.repository.js';
import { AuditRepository } from '../repositories/audit.repository.js';
import { encrypt, decrypt } from '../config/encryption.js';
import { CreateStudentInput, UpdateStudentInput, StudentQueryInput } from '../dtos/student.dto.js';
import { Role } from '@prisma/client';

export class StudentService {
  static async getAll(params: StudentQueryInput, userRole: Role, userId: string) {
    const skip = (params.page - 1) * params.limit;
    
    // Coaches only see their own students
    const coachId = userRole === Role.COACH ? userId : undefined;

    const result = await StudentRepository.findAll({
      skip,
      take: params.limit,
      search: params.search,
      track: params.track,
      dateFrom: params.dateFrom ? new Date(params.dateFrom) : undefined,
      dateTo: params.dateTo ? new Date(params.dateTo) : undefined,
      coachId,
      deleted: false,
    });

    return {
      data: result.students,
      meta: {
        total: result.total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(result.total / params.limit),
      },
    };
  }

  static async getById(id: string, userRole: Role, userId: string) {
    const student = await StudentRepository.findById(id);
    if (!student || student.deletedAt) throw new Error('Student not found');
    
    // Coaches can only view their own students
    if (userRole === Role.COACH && student.coachId !== userId) {
      throw new Error('Forbidden');
    }

    // Decrypt passwords if they exist
    if (student.accounts) {
      if (student.accounts.academyPasswordEncrypted) {
        student.accounts.academyPasswordEncrypted = decrypt(student.accounts.academyPasswordEncrypted);
      }
      if (student.accounts.hubPasswordEncrypted) {
        student.accounts.hubPasswordEncrypted = decrypt(student.accounts.hubPasswordEncrypted);
      }
      if (student.accounts.brokerPasswordEncrypted) {
        student.accounts.brokerPasswordEncrypted = decrypt(student.accounts.brokerPasswordEncrypted);
      }
    }

    return student;
  }

  static async create(input: CreateStudentInput, coachId: string, ipAddress?: string) {
    // Check duplicates
    const existing = await StudentRepository.findByPhoneOrEmail(input.phone, input.email);
    if (existing) {
      throw new Error('Student already exists with this phone or email. Please update the existing profile instead.');
    }

    const { 
      academyUsername, academyPassword,
      hubUsername, hubPassword,
      brokerUsername, brokerPassword,
      ...studentData 
    } = input;

    const student = await StudentRepository.create({
      ...studentData,
      coachId,
      registrationDate: studentData.registrationDate ? new Date(studentData.registrationDate) : undefined,
      accounts: {
        create: {
          academyUsername,
          academyPasswordEncrypted: academyPassword ? encrypt(academyPassword) : undefined,
          hubUsername,
          hubPasswordEncrypted: hubPassword ? encrypt(hubPassword) : undefined,
          brokerUsername,
          brokerPasswordEncrypted: brokerPassword ? encrypt(brokerPassword) : undefined,
        }
      }
    });

    await AuditRepository.log({
      userId: coachId,
      action: 'CREATE',
      entityType: 'STUDENT',
      entityId: student.id,
      ipAddress,
    });

    return student;
  }

  static async update(id: string, input: UpdateStudentInput, userId: string, userRole: Role, ipAddress?: string) {
    const existing = await StudentRepository.findById(id);
    if (!existing || existing.deletedAt) throw new Error('Student not found');

    if (userRole === Role.COACH && existing.coachId !== userId) {
      throw new Error('Forbidden');
    }

    // Check duplicate if phone/email changed
    if ((input.phone && input.phone !== existing.phone) || (input.email && input.email !== existing.email)) {
      const dup = await StudentRepository.findByPhoneOrEmail(input.phone || existing.phone, input.email || existing.email || undefined);
      if (dup && dup.id !== id) {
        throw new Error('Another student already uses this phone or email.');
      }
    }

    const { 
      academyUsername, academyPassword,
      hubUsername, hubPassword,
      brokerUsername, brokerPassword,
      ...studentData 
    } = input;

    // Handle passwords - encrypt only if provided and not empty
    const accountsData: any = {};
    if (academyUsername !== undefined) accountsData.academyUsername = academyUsername;
    if (academyPassword) accountsData.academyPasswordEncrypted = encrypt(academyPassword);
    
    if (hubUsername !== undefined) accountsData.hubUsername = hubUsername;
    if (hubPassword) accountsData.hubPasswordEncrypted = encrypt(hubPassword);
    
    if (brokerUsername !== undefined) accountsData.brokerUsername = brokerUsername;
    if (brokerPassword) accountsData.brokerPasswordEncrypted = encrypt(brokerPassword);

    const student = await StudentRepository.update(id, {
      ...studentData,
      registrationDate: studentData.registrationDate ? new Date(studentData.registrationDate) : undefined,
      accounts: Object.keys(accountsData).length > 0 ? {
        upsert: {
          create: accountsData,
          update: accountsData,
        }
      } : undefined
    });

    await AuditRepository.log({
      userId,
      action: 'UPDATE',
      entityType: 'STUDENT',
      entityId: student.id,
      ipAddress,
    });

    return student;
  }

  static async archive(id: string, userId: string, userRole: Role, ipAddress?: string) {
    const existing = await StudentRepository.findById(id);
    if (!existing || existing.deletedAt) throw new Error('Student not found');

    if (userRole === Role.COACH && existing.coachId !== userId) {
      throw new Error('Forbidden');
    }

    await StudentRepository.softDelete(id, userId);

    await AuditRepository.log({
      userId,
      action: 'ARCHIVE',
      entityType: 'STUDENT',
      entityId: id,
      ipAddress,
    });
  }

  static async restore(id: string, userId: string, ipAddress?: string) {
    await StudentRepository.restore(id);

    await AuditRepository.log({
      userId,
      action: 'RESTORE',
      entityType: 'STUDENT',
      entityId: id,
      ipAddress,
    });
  }

  static async transfer(studentIds: string[], targetCoachId: string, adminId: string, ipAddress?: string) {
    await StudentRepository.transfer(studentIds, targetCoachId);

    await AuditRepository.log({
      userId: adminId,
      action: 'TRANSFER',
      entityType: 'STUDENT',
      newData: { studentIds, targetCoachId },
      ipAddress,
    });
  }

  static async getArchived(params: StudentQueryInput) {
    const skip = (params.page - 1) * params.limit;
    
    const result = await StudentRepository.findAll({
      skip,
      take: params.limit,
      search: params.search,
      deleted: true,
    });

    return {
      data: result.students,
      meta: {
        total: result.total,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(result.total / params.limit),
      },
    };
  }
}
