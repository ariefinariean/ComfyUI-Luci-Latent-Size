import test from 'node:test';
import assert from 'node:assert/strict';
import {fit,readState} from '../web/state.mjs';
test('locked ratio stays exact and aligned across all chips and budgets',()=>{
 for(const [a,b] of [[1,1],[4,5],[3,4],[2,3],[5,8],[9,16],[4,7],[1,2],[9,21]])for(const step of [8,16,32,64,128,256])for(const mp of [.1,.5,1,1.77,5,10,16]){
  let {width:w,height:h}=fit(a,b,step,{mp});assert.equal(w*b,h*a);assert.equal(w%step,0);assert.equal(h%step,0);assert.ok(w>=64&&h>=64&&w<=8192&&h<=8192);
 }
});
test('960 x 1280 and MP conversion are stable',()=>{assert.deepEqual(fit(3,4,32,{width:960}),{width:960,height:1280});assert.deepEqual(fit(3,4,32,{mp:1.77}),{width:1152,height:1536})});
test('unrepresentable ratio produces an explicit error',()=>assert.throws(()=>fit(99,100,256,{mp:1}),/cannot fit/));
test('state handles malformed data and retains settings for reload',()=>{assert.equal(readState('bad').width,960);let s=readState({width:1152,height:1536,batch:4,alignment:64,locked:false,ratioA:3,ratioB:4});assert.deepEqual(readState(JSON.stringify(s)),s);assert.equal(readState({batch:1000}).batch,64)});
