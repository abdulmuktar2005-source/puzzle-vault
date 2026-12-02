export const DIRECTIONS=['up','right','down','left'];
const offsets=[[0,-1],[1,0],[0,1],[-1,0]];
const solid=new Set(['#','x']);
export function parse(level) {
  const width=level.rows[0].length;
  const height=level.rows.length;
  if (level.rows.some(row=>row.length!==width)) throw Error(level.name+': uneven row');
  const tiles=level.rows.join('').split('');
  const player=tiles.indexOf('@');
  const crates=tiles.flatMap((tile,i)=>tile==='$'?[i]:[]);
  const targets=new Set(tiles.flatMap((tile,i)=>tile==='.'?[i]:[]));
  if (player<0 || !targets.size || crates.length!==targets.size) throw Error(level.name+': invalid actors or targets');
  const next=tiles.map((_,i)=>offsets.map(([dx,dy])=>{
    const x=i%width+dx;
    const y=Math.floor(i/width)+dy;
    return x<0 || x>=width || y<0 || y>=height ? -1 : y*width+x;
  }));
  return {width,height,tiles,next,targets,initial:{player,crates,key:false,door:false,gate:false}};
}

const blocked=(board,cell,state)=>cell<0 || solid.has(board.tiles[cell]) ||
  (board.tiles[cell]==='G' && !state.gate);

export function move(board,state,direction) {
  const next=board.next[state.player][direction];
  if (blocked(board,next,state)) return null;
  const opens=board.tiles[next]==='D' && !state.door;
  if (opens && !state.key) return null;
  const index=state.crates.indexOf(next);
  let crates=state.crates;
  let plate=board.tiles[next]==='s';
  if (index>=0) {
    const destination=board.next[next][direction];
    if (blocked(board,destination,state) || state.crates.includes(destination) ||
      (board.tiles[destination]==='D' && !state.door)) return null;
    crates=state.crates.slice();
    crates[index]=destination;
    plate ||= board.tiles[destination]==='s';
  }
  return {
    player:next,crates,key:state.key || board.tiles[next]==='k',
    door:state.door || opens,gate:state.gate || plate
  };
}

export const placed=(board,state)=>state.crates.filter(cell=>board.targets.has(cell)).length;
export const solved=(board,state)=>state.crates.every(cell=>board.targets.has(cell));
export function createRun(board) { return {board,state:board.initial,history:[]}; }
export function step(run,direction) {
  const result=move(run.board,run.state,direction);
  if (!result) return false;
  run.history.push(run.state);
  run.state=result;
  return true;
}
export function undo(run) {
  if (!run.history.length) return false;
  run.state=run.history.pop();
  return true;
}

export function stars(moves,reference) {
  return moves<=reference ? 3 : moves<=Math.ceil(reference*1.5)+2 ? 2 : 1;
}
