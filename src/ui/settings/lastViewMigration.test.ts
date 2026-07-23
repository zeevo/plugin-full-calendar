import { migrateAndSanitizeSettings } from './utilsSettings';
import { DEFAULT_SETTINGS } from '../../types/settings';

// Mock Obsidian modules that may be imported transitively
jest.mock('obsidian', () => ({
  Notice: class {},
  normalizePath: (p: string) => p
}));

jest.mock('../../utils/showNotice', () => ({
  showNotice: jest.fn()
}));

jest.mock('../../features/i18n/i18n', () => ({
  t: (key: string) => key
}));

describe('migrateAndSanitizeSettings - lastView', () => {
  it('defaults lastView to empty slots when absent from persisted data', () => {
    const { settings } = migrateAndSanitizeSettings({ ...DEFAULT_SETTINGS, lastView: undefined });
    expect(settings.lastView).toEqual({ desktop: '', mobile: '' });
  });

  it('preserves a persisted lastView through migration', () => {
    const { settings } = migrateAndSanitizeSettings({
      ...DEFAULT_SETTINGS,
      lastView: { desktop: 'dayGridMonth', mobile: 'listWeek' }
    });
    expect(settings.lastView).toEqual({ desktop: 'dayGridMonth', mobile: 'listWeek' });
  });
});
