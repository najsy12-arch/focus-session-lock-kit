import assert from "node:assert/strict";
import {test} from "node:test";
import {observeWebVisibility,observeCapacitorApp,seatHoldRemaining} from "../away/adapters.mjs";
test("web visibility supports a floating study window and clean stop",()=>{
 const d=new EventTarget();d.visibilityState="visible";let float=false;const seen=[];
 const s=observeWebVisibility(d,x=>seen.push(x),()=>float);
 d.visibilityState="hidden";d.dispatchEvent(new Event("visibilitychange"));
 float=true;s.refresh();s.stop();d.dispatchEvent(new Event("visibilitychange"));
 assert.deepEqual(seen,["foreground","background","foreground"]);
});
test("Capacitor adapter only reports own foreground state and removes its listener",async()=>{
 let cb, removed=false;const seen=[];
 const app={async addListener(_,fn){cb=fn;return {async remove(){removed=true;}};},async getState(){return {isActive:true};}};
 const stop=await observeCapacitorApp(app,x=>seen.push(x));
 cb({isActive:false});await stop();cb({isActive:true});
 assert.deepEqual(seen,["foreground","background"]);assert.equal(removed,true);
});
test("late native bootstrap cannot overwrite a newer event",async()=>{
 let cb; const app={async addListener(_,fn){cb=fn;return {remove(){}};},async getState(){cb({isActive:false});return {isActive:true};}};
 const seen=[];await observeCapacitorApp(app,x=>seen.push(x));assert.deepEqual(seen,["background"]);
});
test("the seat-hold deadline has no effect on access or lock state",()=>{
 assert.equal(seatHoldRemaining(0,599999),1);
 assert.equal(seatHoldRemaining(0,600000),0);
 assert.equal(seatHoldRemaining(null,0),null);
});
