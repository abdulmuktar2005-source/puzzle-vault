import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.js';
import {REFERENCES} from '../src/references.js';
import {parse,move,createRun,step,undo,solved,placed,stars} from '../src/board.js';
import {solve} from '../src/solver.js';
import {readProgress,available,recordProgress} from '../src/progress.js';

test('wall and crate collisions leave the whole state unchanged',()=>{
  const board=parse({name:'Collision test',rows:['#######','#@$$..#','#     #','#######']});
  const run=createRun(board);
  assert(!step(run,0));
  assert(!step(run,3));
  assert(!step(run,1));
  assert.equal(run.history.length,0);
  assert.deepEqual(run.state,board.initial);
  assert(!solved(board,run.state));
});

test('a hint solves the current state and detects a stranded crate',()=>{
  const board=parse(LEVELS[0]);
  const run=createRun(board);
  assert(step(run,1));
  assert.equal(placed(board,run.state),0);
  assert.deepEqual(solve(board,run.state),{status:'solved',steps:[1]});
  assert(step(run,1));
  assert(solved(board,run.state));
  assert(undo(run));
  assert.equal(run.history.length,1);
  assert(!solved(board,run.state));
  const dead=createRun(board);
  for(const d of [2,1,0]) assert(step(dead,d));
  assert.equal(solve(board,dead.state).status,'impossible');
  assert(undo(dead));
  assert.equal(solve(board,dead.state).status,'solved');
});

test('undo reverses the key, door and plate, and restart restores the starting board',()=>{
  for(const [index,flags] of [[5,['key','door']],[10,['gate']],[14,['key','door','gate']]]) {
    const board=parse(LEVELS[index]);
    const run=createRun(board);
    const steps=solve(board).steps;
    const snapshots=[];
    for(const direction of steps) {
      snapshots.push(run.state);
      assert(step(run,direction));
    }
    for (const flag of flags) assert(run.state[flag]);
    while (snapshots.length) {
      assert(undo(run));
      assert.deepEqual(run.state,snapshots.pop());
    }
    assert.equal(run.history.length,0);
    assert.deepEqual(createRun(board).state,run.state);
  }
});

test('stars, sequential unlocking and best-move persistence',()=>{
  const data=new Map();
  const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
  const progress=readProgress(storage,15);
  assert(available(progress,0));
  assert(!available(progress,1));
  assert.equal(stars(10,10),3);
  assert.equal(stars(14,10),2);
  assert.equal(stars(18,10),1);
  assert.equal(recordProgress(storage,progress,0,19,10),1);
  assert(available(progress,1));
  assert.equal(recordProgress(storage,progress,0,10,10),3);
  assert.equal(recordProgress(storage,progress,0,20,10),1);
  assert.deepEqual(readProgress(storage,15)[0],{moves:10,stars:3});
  assert(!available(progress,2));
});

for(const [index,level] of LEVELS.entries()) test(`Chamber ${index+1} · ${level.name}`,()=>{
  const board=parse(level);
  const result=solve(board);
  assert.equal(result.status,'solved');
  assert.equal(result.steps.length,REFERENCES[index]);
  let state=board.initial;
  for(const direction of result.steps) {
    assert(!solved(board,state),'reference completed before its last move');
    state=move(board,state,direction);
    assert(state,'reference attempted an illegal move');
  }
  assert(solved(board,state));
  if(index===14) assert(state.door && state.gate);
});
