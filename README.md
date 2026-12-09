# Focus Session Lock Kit

Dependency-free JavaScript rules for a voluntary focus session. The functions answer when the host app should apply or release an existing, user-authorized lock. Nothing here observes a device, enumerates apps, or enforces a block.

- **Gentle:** unlock immediately on user request.
- **Delayed:** wait at least 60 seconds, rounded up to a minute boundary. Repeated requests do not extend the deadline.
- **Timed:** use the explicitly chosen ending time.
- Session-based modes stop when their session ends or the safety limit is reached. The host controls session IDs, pauses, and persistence. This is a standalone reference, not the full production implementation.

```js
import { evaluate, requestRelease } from "./index.mjs";
const policy = { mode: "delay", sessionId: "demo", startedAt: 0 };
evaluate(policy, "demo", 10_000); // "locked"
requestRelease(policy, "demo", 10_000).policy.unlockAt; // 120000
```

Run `npm test` on Node 22 or newer. No install is needed.

On iOS, a native integration needs user authorization and its own Apple distribution entitlement. Android integrations need their own platform-appropriate permission and policy review. The package includes neither adapter. Keep selection and consent on the device, honor revocation, and design a recovery path outside this policy.

## Own-app away policy (optional)

See [the away policy and adapters](away/README.md) for web and Capacitor lifecycle signals, screen-lock uncertainty and a separate seat-hold timer. It does not observe other apps.

## 한국어

공부 시작과 종료, 가벼운 해제, 지연 해제, 정해진 시각까지의 잠금 규칙만 분리한 예시입니다. 사용자 정보, 앱 목록, 서버, 실제 차단 코드는 포함하지 않습니다.

No reuse license has been selected yet.
