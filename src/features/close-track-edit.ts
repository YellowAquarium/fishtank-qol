/**
 * Close Track Edit: the X on the "Track edit mode: service paused" popup ends the track edit session instead of
 * hiding the popup in the bottom bar. The game stays paused either way.
 *
 * - Every affected route still has a path: the game's own commit runs, so your track changes are kept, the undo
 *   snapshot is dropped and everything the game does when you press Resume service happens, except resuming.
 * - Some routes have no path: after a confirmation, those routes are left suspended (no path) and the rest of the
 *   session is committed the same way.
 *
 * The bottom bar chip still hides and reopens the popup as before. If anything this relies on is missing (for
 * example after a game update), the X keeps its normal behaviour.
 */

const BANNER_SELECTOR = '[data-mod-id="track-edit-session-banner"]';

type Route = { id: string; tempParentId?: string | null; disruption?: unknown; bullet?: string };
type Session = { affectedRouteIds: string[]; previousPauseState: boolean };
type StoreState = {
  trackEditSession: Session | null;
  routes: Route[];
  commitTrackEditSession?: (opts?: { resume?: boolean }) => void;
};
type CloseWindow = typeof globalThis & {
  __subwayBuilder_storeCallbacks__?: { getState?: () => StoreState };
  __closeTrackEditListener__?: (e: MouseEvent) => void;
};

export function initCloseTrackEdit(tag: string): void {
  const g = globalThis as CloseWindow;
  const label = tag.includes("Close Track Edit") ? tag : `${tag} [Close Track Edit]`;

  // The store access point is not part of the documented mod API.
  const getState = (): StoreState | null => {
    try {
      return g.__subwayBuilder_storeCallbacks__?.getState?.() ?? null;
    } catch {
      return null;
    }
  };

  // The X is the button beside the popup's title.
  const isCloseButton = (target: EventTarget | null): boolean => {
    const el = target instanceof Element ? target : null;
    const button = el?.closest('button');
    if (!button) return false;
    const banner = button.closest(BANNER_SELECTOR);
    if (!banner) return false;
    const header = button.parentElement;
    return !!header && header.parentElement === banner && !!header.querySelector('h3');
  };

  const closeSession = (): boolean => {
    const state = getState();
    const session = state?.trackEditSession;
    if (!state || !session || typeof state.commitTrackEditSession !== 'function') return false;
    if (!Array.isArray(session.affectedRouteIds) || !Array.isArray(state.routes)) return false;

    // Routes the game would refuse to resume: affected, not a temporary route, and suspended (no path).
    const affected = new Set(session.affectedRouteIds);
    const suspended = state.routes.filter(r => affected.has(r.id) && r.tempParentId == null && r.disruption);

    if (suspended.length > 0) {
      const names = suspended.map(r => r.bullet || r.id).join(', ');
      const ok = window.confirm(
        `${suspended.length === 1 ? '1 route has' : `${suspended.length} routes have`} no path (${names}).\n\n` +
          'Close track edit mode anyway? Your track changes are kept, these routes stay suspended until you rebuild ' +
          'their track or delete them, and undo for this edit is no longer available.'
      );
      if (!ok) return true; // handled: the player chose to keep the session
      const skip = new Set(suspended.map(r => r.id));
      session.affectedRouteIds = session.affectedRouteIds.filter(id => !skip.has(id));
    }

    // The commit restores the pause state from before the edit; keep the game paused instead.
    session.previousPauseState = true;
    state.commitTrackEditSession();

    if (getState()?.trackEditSession) {
      console.warn(`${label} The game kept the session open; see any message it showed.`);
    } else {
      console.log(`${label} Track edit session closed${suspended.length ? `, ${suspended.length} route(s) left suspended` : ''}.`);
    }
    return true;
  };

  const onClick = (e: MouseEvent): void => {
    if (e.button !== 0 || !isCloseButton(e.target)) return;
    let handled = false;
    try {
      handled = closeSession();
    } catch (err) {
      console.error(`${label} Failed to close the session; using the game's normal X instead:`, err);
    }
    if (!handled) return; // fall back to the game's own X (hide the popup)
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  // Remove the previous listener on hot reload. Capture on window runs before the game sees the click.
  if (g.__closeTrackEditListener__) window.removeEventListener('click', g.__closeTrackEditListener__, true);
  g.__closeTrackEditListener__ = onClick;
  window.addEventListener('click', onClick, true);

  console.log(`${label} ready: the X on the track edit popup now ends the session.`);
}
