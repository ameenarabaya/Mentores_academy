import { StudentRepository } from '../repositories/student.repository.js';
import * as xlsx from 'xlsx';
import { Role } from '@prisma/client';

export class ExportService {
  static async exportStudents(userRole: Role, userId: string): Promise<Buffer> {
    const coachId = userRole === Role.COACH ? userId : undefined;
    
    // Fetch all students without pagination
    const result = await StudentRepository.findAll({
      skip: 0,
      take: 1000000, // practically all
      coachId,
      deleted: false,
    });

    const students = result.students.map(s => ({
      'Full Name (الاسم الكامل)': s.fullName,
      'Phone (رقم الهاتف)': s.phone,
      'Email (البريد الإلكتروني)': s.email || 'N/A',
      'Residence (الإقامة)': s.residence,
      'Track (المسار)': s.track,
      'Registration Date (تاريخ التسجيل)': s.registrationDate.toISOString().split('T')[0],
      'Payment Completed (الدفع مكتمل)': s.paymentCompleted ? 'Yes / نعم' : 'No / لا',
      'Coach Name (اسم المدرب)': s.coach.fullName,
    }));

    // Create a new workbook and add the worksheet
    const worksheet = xlsx.utils.json_to_sheet(students);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Students');

    // Generate buffer
    // Type 'buffer' is valid in Node environments
    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    return buffer as Buffer;
  }
}
