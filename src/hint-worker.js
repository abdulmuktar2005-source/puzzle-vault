import {parse} from './board.js';
import {solve} from './solver.js';
globalThis.onmessage=({data})=>{
  const result=solve(parse(data.level),data.state);
  globalThis.postMessage({status:result.status,direction:result.steps?.[0]});
};
