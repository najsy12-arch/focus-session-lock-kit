/** Pure focus-lock policy. Never selects apps or controls the device. */
const MINUTE = 60_000;
const LIMIT = 12 * 60 * MINUTE;

export function evaluate(policy, sessionId, now) {
  if (!Number.isFinite(now) || !Number.isFinite(policy?.startedAt) || now < policy.startedAt) return "unlocked";
  if (policy.mode === "timed")
    return Number.isFinite(policy.endsAt) && policy.endsAt > now ? "locked" : "unlocked";
  if (!["gentle", "delay"].includes(policy.mode) || typeof sessionId !== "string" ||
      !sessionId || sessionId !== policy.sessionId || now >= policy.startedAt + LIMIT) return "unlocked";
  if (Number.isFinite(policy.unlockAt) && now >= policy.unlockAt) return "unlocked";
  return "locked";
}

export function requestRelease(policy, sessionId, now) {
  if (evaluate(policy, sessionId, now) === "unlocked") return { status: "unlocked", policy };
  if (policy.mode === "timed") return { status: "locked", policy };
  if (Number.isFinite(policy.unlockAt)) return { status: "waiting", policy };
  if (policy.mode === "gentle") return { status: "unlocked", policy: {...policy, unlockAt: now} };
  const unlockAt = Math.ceil((now + MINUTE) / MINUTE) * MINUTE;
  return { status: "waiting", policy: {...policy, unlockAt} };
}
