import { StudentRepository } from '../repositories/student.repository.js';
import { Role } from '@prisma/client';

export class DashboardService {
  static async getStats(userRole: Role, userId: string) {
    const coachId = userRole === Role.COACH ? userId : undefined;
    const stats = await StudentRepository.getStats(coachId);

    const chartData = stats.byTrack.map(t => ({
      track: t.track,
      count: t._count,
    }));

    // Find specific counts
    const getCount = (trackName: string) => 
      chartData.find(t => t.track === trackName)?.count || 0;

    return {
      totalStudents: stats.total,
      newThisMonth: stats.newThisMonth,
      tradingCount: getCount('TRADING'),
      aiCount: getCount('AI'),
      cybersecurityCount: getCount('CYBERSECURITY'),
    };
  }

  static async getChartData(userRole: Role, userId: string) {
    const coachId = userRole === Role.COACH ? userId : undefined;
    const stats = await StudentRepository.getStats(coachId);

    return stats.byTrack.map(t => {
      let color = '#74C0FC'; // Default blue
      if (t.track === 'TRADING') color = '#51CF66'; // Green
      if (t.track === 'AI') color = '#74C0FC'; // Blue
      if (t.track === 'CYBERSECURITY') color = '#FFC078'; // Orange

      return {
        name: t.track,
        value: t._count,
        color,
      };
    });
  }
}
