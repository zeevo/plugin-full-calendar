import { DEFAULT_SETTINGS, FullCalendarSettings } from '../../types/settings';
import { resolveInitialView } from './resolveInitialView';

function makeSettings(overrides: Partial<FullCalendarSettings> = {}): FullCalendarSettings {
  return {
    ...DEFAULT_SETTINGS,
    initialView: { desktop: 'timeGridWeek', mobile: 'timeGrid3Days' },
    lastView: { desktop: '', mobile: '' },
    ...overrides
  };
}

describe('resolveInitialView', () => {
  it('falls back to the configured initial view when nothing was remembered', () => {
    const settings = makeSettings();
    expect(resolveInitialView(settings, settings)).toEqual({
      desktop: 'timeGridWeek',
      mobile: 'timeGrid3Days'
    });
  });

  it('restores the last-used view per slot', () => {
    const settings = makeSettings({
      lastView: { desktop: 'dayGridMonth', mobile: 'listWeek' }
    });
    expect(resolveInitialView(settings, settings)).toEqual({
      desktop: 'dayGridMonth',
      mobile: 'listWeek'
    });
  });

  it('restores independently for each slot, leaving unremembered slots on the default', () => {
    const settings = makeSettings({
      lastView: { desktop: 'timeGridDay', mobile: '' }
    });
    expect(resolveInitialView(settings, settings)).toEqual({
      desktop: 'timeGridDay',
      mobile: 'timeGrid3Days'
    });
  });

  it('lets a workspace-pinned view win over the remembered view', () => {
    const settings = makeSettings({
      lastView: { desktop: 'dayGridMonth', mobile: 'dayGridMonth' }
    });
    // Simulates WorkspaceManager.getCalendarConfig() overriding initialView.
    const calendarConfig: Partial<FullCalendarSettings> = {
      ...settings,
      initialView: { desktop: 'listWeek', mobile: 'listDay' }
    };
    expect(resolveInitialView(settings, calendarConfig)).toEqual({
      desktop: 'listWeek',
      mobile: 'listDay'
    });
  });

  it('ignores a remembered timeline view when advanced categorization is disabled', () => {
    const settings = makeSettings({
      enableAdvancedCategorization: false,
      lastView: { desktop: 'resourceTimelineWeek', mobile: 'timeGrid3Days' }
    });
    expect(resolveInitialView(settings, settings).desktop).toBe('timeGridWeek');
  });

  it('restores a remembered timeline view when advanced categorization is enabled', () => {
    const settings = makeSettings({
      enableAdvancedCategorization: true,
      lastView: { desktop: 'resourceTimelineWeek', mobile: 'timeGrid3Days' }
    });
    expect(resolveInitialView(settings, settings).desktop).toBe('resourceTimelineWeek');
  });

  it('honors the advanced categorization override coming from the workspace config', () => {
    const settings = makeSettings({
      enableAdvancedCategorization: true,
      lastView: { desktop: 'resourceTimelineWeek', mobile: 'timeGrid3Days' }
    });
    const calendarConfig: Partial<FullCalendarSettings> = {
      ...settings,
      enableAdvancedCategorization: false
    };
    expect(resolveInitialView(settings, calendarConfig).desktop).toBe('timeGridWeek');
  });
});
