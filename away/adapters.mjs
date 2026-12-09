// Map only lifecycle signals for your own app. Never send them off-device here.
export function observeWebVisibility(document, onSignal, isFloatingStudyVisible = () => false) {
  const refresh = () => onSignal(document.visibilityState === "visible" || isFloatingStudyVisible() ? "foreground" : "background");
  document.addEventListener("visibilitychange", refresh);
  refresh();
  return { refresh, stop: () => document.removeEventListener("visibilitychange", refresh) };
}

export async function observeCapacitorApp(App, onSignal) {
  let active = true, revision = 0;
  const send = (state) => {
    if (active && typeof state?.isActive === "boolean")
      onSignal(state.isActive ? "foreground" : "background");
  };
  const subscription = await App.addListener("appStateChange", state => { revision++; send(state); });
  if (typeof App.getState === "function") {
    const prior = revision;
    try { const state = await App.getState(); if (prior === revision) send(state); }
    catch { /* Without an initial signal, wait for the next event. */ }
  }
  return async () => { active = false; await subscription.remove(); };
}

/** Optional seat-display timer; not a reservation, database lock, or permission. */
export function seatHoldRemaining(awaySince, now, holdMs = 600_000) {
  if (!Number.isSafeInteger(awaySince) || !Number.isSafeInteger(now) || now < awaySince ||
      !Number.isSafeInteger(holdMs) || holdMs < 1) return null;
  return Math.max(0, holdMs - (now - awaySince));
}
