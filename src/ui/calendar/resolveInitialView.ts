/**
 * @file resolveInitialView.ts
 * @brief Decides which calendar view to open with.
 *
 * @description
 * Restores the last-used view so the calendar reopens where the user left off,
 * while respecting two constraints:
 *   1. An active workspace that pins a specific view for a slot always wins over
 *      the remembered view.
 *   2. A remembered `resourceTimeline*` view is ignored when advanced
 *      categorization is disabled, because that view type is not registered with
 *      FullCalendar and would otherwise throw.
 *
 * The result is computed per slot (desktop/mobile) so the renderer can pick the
 * appropriate one using its own responsive detection.
 *
 * @license See LICENSE.md
 */

import { FullCalendarSettings } from '../../types/settings';

type ViewSlot = 'desktop' | 'mobile';

const DEFAULT_VIEW: Record<ViewSlot, string> = {
  desktop: 'timeGridWeek',
  mobile: 'timeGrid3Days'
};

/**
 * Resolves the initial view to render for both slots.
 *
 * @param globalSettings The plugin's global settings (source of `lastView`).
 * @param calendarConfig The workspace-merged config for this render. When an
 *   active workspace pins a view, its `initialView` differs from the global one.
 * @returns The `{ desktop, mobile }` view identifiers to open with.
 */
export function resolveInitialView(
  globalSettings: FullCalendarSettings,
  calendarConfig: Partial<FullCalendarSettings>
): { desktop: string; mobile: string } {
  const advancedCategorizationEnabled =
    calendarConfig.enableAdvancedCategorization !== undefined
      ? calendarConfig.enableAdvancedCategorization
      : globalSettings.enableAdvancedCategorization;

  const baseInitialView = calendarConfig.initialView ?? globalSettings.initialView;

  const resolveSlot = (slot: ViewSlot): string => {
    const baseValue = baseInitialView?.[slot] || globalSettings.initialView[slot] || DEFAULT_VIEW[slot];

    // A workspace pins this slot when its resolved view differs from the global setting.
    const workspacePinned = baseValue !== globalSettings.initialView[slot];
    if (workspacePinned) {
      return baseValue;
    }

    const remembered = globalSettings.lastView?.[slot];
    if (
      remembered &&
      !(remembered.startsWith('resourceTimeline') && !advancedCategorizationEnabled)
    ) {
      return remembered;
    }

    return baseValue;
  };

  return {
    desktop: resolveSlot('desktop'),
    mobile: resolveSlot('mobile')
  };
}
