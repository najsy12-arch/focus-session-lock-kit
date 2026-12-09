import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, requestRelease } from "../index.mjs";
const base = {mode:"delay", sessionId:"demo", startedAt:0};
test("an active matching session locks", ()=>assert.equal(evaluate(base,"demo",50),"locked"));
test("another or ended session does not inherit a lock", ()=>assert.equal(evaluate(base,"new",50),"unlocked"));
test("gentle mode releases now and stays released for the session", ()=>{
  const r=requestRelease({...base,mode:"gentle"},"demo",50);
  assert.equal(r.status,"unlocked"); assert.equal(evaluate(r.policy,"demo",60),"unlocked");
});
test("delay waits at least a minute and uses the next minute boundary", ()=>{
  const r=requestRelease(base,"demo",10_000);
  assert.equal(r.policy.unlockAt,120_000);
  assert.equal(evaluate(r.policy,"demo",119_999),"locked");
  assert.equal(evaluate(r.policy,"demo",120_000),"unlocked");
});
test("repeat requests don't extend the wait", ()=>{
  const r=requestRelease(base,"demo",10_000); assert.deepEqual(requestRelease(r.policy,"demo",20_000),r);
});
test("timed mode ends at its explicit expiry", ()=>{
  const p={mode:"timed",startedAt:0,endsAt:120_000};
  assert.equal(requestRelease(p,null,60_000).status,"locked");
  assert.equal(evaluate(p,null,120_000),"unlocked");
});
test("ordinary lock expires after the safety cap", ()=>assert.equal(evaluate(base,"demo",43_200_000),"unlocked"));
test("invalid or rolled-back time fails open", ()=>{
  assert.equal(evaluate(base,"demo",-1),"unlocked");
  assert.equal(evaluate(base,"demo",NaN),"unlocked");
});
