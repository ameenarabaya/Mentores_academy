import { prisma } from '../config/database.js';

export class SettingsRepository {
  static async getSettings() {
    return prisma.systemSetting.findFirst();
  }

  static async updateSettings(data: { academyUrl: string; mentorsHubUrl: string; brokerUrl: string }) {
    const existing = await this.getSettings();
    if (existing) {
      return prisma.systemSetting.update({
        where: { id: existing.id },
        data,
      });
    } else {
      return prisma.systemSetting.create({
        data,
      });
    }
  }
}
