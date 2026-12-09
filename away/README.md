# Focus Away Policy

A small policy for recognizing **time away from your own app**, not whether a user opened another app or what they're doing. Inspired by a study-room timer. The host supplies lifecycle events and a monotonic integer timestamp in milliseconds (for example, `Math.floor(performance.now())` on a page). There is no tracking, app enumeration, service worker, or notification API in this package.

```js
import {createAwayPolicy} from "focus-session-lock-kit/away";
const tracker = createAwayPolicy();
tracker.update("start", 0);
tracker.update("background", 100);
tracker.update("tick", 10100); // {status:"away", notify:true}
tracker.update("tick", 15000); // no repeat notice
tracker.update("foreground", 20000);
```

A pause or end of study corresponds to `stop`. A known screen-lock event maps to `locked`, where the result stays unknown until foreground. Use this only if the host has a reliable lock signal; a page becoming hidden does not tell you whether the user locked the screen. If running in the background is suspended, check elapsed time at the next available tick; do not promise an exact background notification. The host can opt to alert only during an explicitly enabled study session. Label the state “away from this app,” not “distracted.”

`npm test` on Node 22+ runs the synthetic tests with no dependencies.

## 한국어

공부 중 앱 화면을 잠깐 벗어나면 유예 시간을 적용하고, 오래 벗어나면 한 번만 알림 후보를 돌려줍니다. 명확하게 화면이 잠겼다면 알림을 보류합니다. 다른 앱의 이름이나 사용 내역은 읽지 않습니다.

## Adapters and seat hold

- Web: call `observeWebVisibility(document, onSignal)` with an optional callback for a floating study window. Tab visibility cannot tell screen lock from switching apps.
- Android and iOS in Capacitor: call `observeCapacitorApp(App, onSignal)` with the host's official App plugin. It reports only this app's active state. This is an adapter example, not a background service. Only pass `locked` to the policy if your native host supplies a reliable device-lock event; these adapters deliberately never infer it.
- Seat hold: `seatHoldRemaining(awaySince, now)` returns the time left in a separate ten-minute display grace period. It does not lock the device or reserve seats on a backend. The host decides when a real absence begins. Pair it with a timestamp, not a background tick counter.

Adapters and policy have synthetic unit tests; native device behavior and notification permissions have not been validated in this release.

No reuse license has been selected yet.
