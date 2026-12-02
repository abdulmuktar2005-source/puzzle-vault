import {stars} from './board.js';
const storageKey='puzzle-vault-progress-v1';

export function readProgress(storage,count) {
  try {
    const data=JSON.parse(storage.getItem(storageKey));
    if (!Array.isArray(data)) return Array(count).fill(null);
    return Array.from({length:count},(_,i)=>{
      const record=data[i];
      return Number.isInteger(record?.moves) && record.moves>0 &&
        Number.isInteger(record.stars) && record.stars>=1 && record.stars<=3 ? record : null;
    });
  } catch { return Array(count).fill(null); }
}
export function available(records,index) {
  return index===0 || records.slice(0,index).every(Boolean);
}
export function recordProgress(storage,records,index,moves,reference) {
  const award=stars(moves,reference);
  if (!records[index] || moves<records[index].moves) records[index]={moves,stars:award};
  try { storage.setItem(storageKey,JSON.stringify(records)); } catch { /* Keep progress for this visit. */ }
  return award;
}
