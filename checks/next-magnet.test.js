import test from 'node:test';
import assert from 'node:assert/strict';
import {magneticPosition,pointPosition} from '../site/product-picker/next/model.js';
test('The circle follows the pointer between magnets without selecting an adjacent product',()=>{
 const p=magneticPosition(139,89);
 assert.equal(p.x,139);assert.equal(p.y,89);assert.equal(p.snapped,false);
 assert.deepEqual({row:p.row,col:p.col},{row:1,col:2});
});
test('All nine magnets capture the circle only inside their circular radius',()=>{
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){
  const p=pointPosition(row,col);
  assert.deepEqual(magneticPosition(p.x,p.y),{...p,row,col,snapped:true});
 }
 assert.equal(magneticPosition(110,89).snapped,true);
 assert.equal(magneticPosition(112,89).snapped,false);
 assert.equal(magneticPosition(106,106).snapped,false);
});
test('A captured circle stays attached through small finger jitter, then releases',()=>{
 const latch={row:1,col:1};
 assert.deepEqual(magneticPosition(120,89,latch),{x:89,y:89,...latch,snapped:true});
 assert.deepEqual(magneticPosition(122,89,latch),{x:122,y:89,row:1,col:1,snapped:false});
 // The same position without an existing latch is free.
 assert.equal(magneticPosition(120,89).snapped,false);
});
test('Dragging beyond an edge clamps to the usable grid and can reach every corner',()=>{
 assert.deepEqual(magneticPosition(-100,300),{x:3,y:175,row:2,col:0,snapped:true});
 assert.deepEqual(magneticPosition(300,-100),{x:175,y:3,row:0,col:2,snapped:true});
});
test('A release between magnets provides the nearest destination, including diagonals',()=>{
 const p=magneticPosition(145,140);
 assert.equal(p.snapped,false);
 assert.deepEqual(pointPosition(p.row,p.col),{x:175,y:175});
});
