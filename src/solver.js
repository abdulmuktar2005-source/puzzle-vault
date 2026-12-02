import {move,solved} from './board.js';

function pushDistances(board) {
  const passable=cell=>cell>=0 && !['#','x'].includes(board.tiles[cell]);
  return [...board.targets].map(target=>{
    const distances=new Int16Array(board.tiles.length).fill(-1);
    distances[target]=0;
    const queue=[target];
    for (let i=0;i<queue.length;i++) {
      const cell=queue[i];
      for(let d=0;d<4;d++) {
        const previous=board.next[cell][d];
        if (!passable(previous) || distances[previous]>=0 || !passable(board.next[previous][d])) continue;
        distances[previous]=distances[cell]+1;
        queue.push(previous);
      }
    }
    return distances;
  });
}

function estimate(board,state,distances) {
  function assign(index,used) {
    if (index===state.crates.length) return 0;
    let best=Infinity;
    for (let t=0;t<distances.length;t++) {
      const d=distances[t][state.crates[index]];
      if (d>=0 && !(used & (1<<t))) best=Math.min(best,d+assign(index+1,used|(1<<t)));
    }
    return best;
  }
  const pushes=assign(0,0);
  if (!pushes || !Number.isFinite(pushes)) return pushes;
  const x=state.player%board.width;
  const y=Math.floor(state.player/board.width);
  const approach=Math.min(...state.crates.map(cell=>
    Math.abs(cell%board.width-x)+Math.abs(Math.floor(cell/board.width)-y)));
  return pushes+Math.max(0,approach-1);
}

class Frontier {
  entries=[];
  before(a,b) { return a.f<b.f || a.f===b.f && a.g>b.g; }
  push(node) {
    const entries=this.entries;
    let i=entries.length;
    entries.push(node);
    while (i>0) {
      const parent=(i-1)>>1;
      if (!this.before(node,entries[parent])) break;
      entries[i]=entries[parent];
      i=parent;
    }
    entries[i]=node;
  }
  pop() {
    const entries=this.entries;
    const first=entries[0];
    const last=entries.pop();
    if (!entries.length) return first;
    let i=0;
    while (i*2+1<entries.length) {
      let child=i*2+1;
      if (child+1<entries.length && this.before(entries[child+1],entries[child])) child++;
      if (!this.before(entries[child],last)) break;
      entries[i]=entries[child];
      i=child;
    }
    entries[i]=last;
    return first;
  }
}

function signature(board,state) {
  const flags=Number(state.key)+2*Number(state.door)+4*Number(state.gate);
  return state.crates.slice().sort((a,b)=>a-b).reduce((key,cell)=>key*board.tiles.length+cell,state.player*8+flags);
}

export function solve(board,start=board.initial,limit=400000) {
  const distances=pushDistances(board);
  const h=estimate(board,start,distances);
  if (!Number.isFinite(h)) return {status:'impossible'};
  const frontier=new Frontier();
  const key=signature(board,start);
  const best=new Map([[key,0]]);
  frontier.push({state:start,g:0,f:h,key,parent:null});
  let visited=0;
  while (frontier.entries.length) {
    const current=frontier.pop();
    if (current.g!==best.get(current.key)) continue;
    if (solved(board,current.state)) {
      const steps=[];
      for(let node=current;node.parent;node=node.parent) steps.push(node.direction);
      return {status:'solved',steps:steps.reverse()};
    }
    if (++visited>limit) return {status:'limit'};
    for (let direction=0;direction<4;direction++) {
      const state=move(board,current.state,direction);
      if (!state) continue;
      const key=signature(board,state);
      const g=current.g+1;
      if ((best.get(key)??Infinity)<=g) continue;
      const h=estimate(board,state,distances);
      if (!Number.isFinite(h)) continue;
      best.set(key,g);
      frontier.push({state,key,g,f:g+h,parent:current,direction});
    }
  }
  return {status:'impossible'};
}
