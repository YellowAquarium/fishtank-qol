/**
 * Fishtank QOL for Subway Builder
 * The quality of life parts of Fishtank All-in-One, without any trains or overlays: Strict Snap, Layer Hotkeys,
 * Rise & Run, Close Track Edit, and game and pathfinding rule changes. Each part starts on its own, so one failing does not stop
 * the others.
 */

import { initStrictSnap } from './features/strict-snap';
import { initLayerHotkeys } from './features/layer-hotkeys';
import { initRiseAndRun } from './features/rise-and-run';
import { initCloseTrackEdit } from './features/close-track-edit';

const MOD_ID = 'fishtank-qol';
const MOD_VERSION = 'v1.0.2';
const TAG = '[Fishtank QOL]';

const api = window.SubwayBuilderAPI;

if (!api) {
  console.error(`${TAG} SubwayBuilderAPI not found.`);
} else {
  console.log(`${TAG} ${MOD_VERSION} | API v${api.version}`);

  // Rise & Run registers its own map-ready hook and adds its panel then.
  try {
    initRiseAndRun();
  } catch (err) {
    console.error(`${TAG} Rise & Run failed to start:`, err);
  }

  // Close Track Edit only listens for clicks, so it starts straight away.
  try {
    initCloseTrackEdit(TAG);
  } catch (err) {
    console.error(`${TAG} Close Track Edit failed to start:`, err);
  }

  let initialized = false;
  const failed = new Set<string>();

  // Game rules are applied as soon as the mod loads, before the game restores a save, so a freshly opened save
  // uses them from the start.
  const applyRules = (): void => {
    // Late trains may cut dwell to half, stations allowed on grades up to 2.5%, station route bullet rows
    // effectively never hidden.
    if (typeof api.modifyConstants === 'function') {
      api.modifyConstants({
        DWELL: { DELAY_RECOVERY_MIN_FRACTION: 0.5 },
        STATION_MAX_GRADE_PERCENTAGE: 2.5,
        MARKER_ROUTE_BULLETS: { MAX_ROW_WIDTH_PX: 9999 },
      });
      console.log(`${TAG} Game rules applied.`);
    } else {
      console.warn(`${TAG} modifyConstants not available; game rules left at defaults.`);
    }

    // Pathfinding rules: waiting between legs is no longer weighted above riding time, and departing later
    // than requested costs nothing. MAX_TRANSFERS is left at the game default.
    if (typeof api.modifyPathfindingRules === 'function') {
      api.modifyPathfindingRules({
        PERCEIVED_TIME: { WAIT_MULTIPLIER: 1, DEPARTURE_SHIFT_MULTIPLIER: 0 },
      });
      console.log(`${TAG} Pathfinding rules applied.`);
    } else {
      console.warn(`${TAG} modifyPathfindingRules not available; pathfinding rules left at defaults.`);
    }
  };

  let earlyDone = false;
  try {
    applyRules();
    earlyDone = true;
  } catch (err) {
    console.warn(`${TAG} Early rule changes failed, retrying when the map is ready:`, err);
  }

  api.hooks.onMapReady(() => {
    if (initialized) return;
    initialized = true;

    if (!earlyDone) {
      try {
        applyRules();
      } catch (err) {
        console.error(`${TAG} Failed to apply game rules:`, err);
        failed.add('Game rules');
      }
    }

    try {
      initStrictSnap(api, TAG);
    } catch (err) {
      console.error(`${TAG} Strict Snap failed to start:`, err);
      failed.add('Strict Snap');
    }

    try {
      initLayerHotkeys(api, TAG);
    } catch (err) {
      console.error(`${TAG} Layer Hotkeys failed to start:`, err);
      failed.add('Layer Hotkeys');
    }

    if (failed.size === 0) {
      console.log(`${TAG} Initialized successfully.`);
    } else {
      api.ui.showNotification(
        `${MOD_ID}: problem loading ${[...failed].join(', ')}. Check console for details.`,
        'error'
      );
    }
  });
}
