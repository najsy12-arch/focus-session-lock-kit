// Own-app lifecycle policy only. No inspection of other apps.
export function createAwayPolicy({ graceMs = 10_000 } = {}) {
  if (!Number.isSafeInteger(graceMs) || graceMs < 1) throw new RangeError("graceMs must be a positive integer");
  let started = false, since = null, last = -Infinity, notified = false, uncertain = false;
  const clear = () => { since = null; notified = false; };
  function update(event, now) {
    if (!Number.isSafeInteger(now) || now < last) return { status: "unknown", notify: false };
    if (!["start", "stop", "foreground", "background", "locked", "tick"].includes(event))
      return { status: "unknown", notify: false };
    last = now;
    if (event === "stop") { started = false; clear(); }
    if (event === "start") { started = true; clear(); uncertain = false; }
    if (!started) return { status: "off", notify: false };
    if (event === "foreground") { clear(); uncertain = false; }
    if (event === "locked") { clear(); uncertain = true; }
    if (uncertain) return { status: "unknown", notify: false };
    if (event === "background" && since === null) since = now;
    if (since === null) return { status: "present", notify: false };
    if (now - since < graceMs) return { status: "leaving", notify: false };
    const notify = !notified;
    notified = true;
    return { status: "away", notify };
  }
  return { update };
}
