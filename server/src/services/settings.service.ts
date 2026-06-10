import { SettingsRepository } from '../repositories/settings.repository.js';
import { AuditRepository } from '../repositories/audit.repository.js';
import { UpdateSettingsInput } from '../dtos/settings.dto.js';

export class SettingsService {
  static async get() {
    let settings = await SettingsRepository.getSettings();
    if (!settings) {
      // Return defaults if not seeded
      return { academyUrl: '', mentorsHubUrl: '', brokerUrl: '' };
    }
    return settings;
  }

  static async update(input: UpdateSettingsInput, adminId: string, ipAddress?: string) {
    const settings = await SettingsRepository.updateSettings(input);

    await AuditRepository.log({
      userId: adminId,
      action: 'UPDATE',
      entityType: 'SETTING',
      entityId: settings.id,
      newData: input,
      ipAddress,
    });

    return settings;
  }
}
