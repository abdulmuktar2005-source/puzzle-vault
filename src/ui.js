import {LEVELS,STAGES} from './levels.js';
import {placed,DIRECTIONS} from './board.js';
import {available,readProgress,recordProgress} from './progress.js';

const byId=id=>document.getElementById(id);
const starText=score=>'★'.repeat(score)+'☆'.repeat(3-score);
const keys={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3};
const storage={
  getItem(key){ return window.localStorage.getItem(key); },
  setItem(key,value){ window.localStorage.setItem(key,value); }
};

export class Interface {
  constructor() {
    this.records=readProgress(storage,LEVELS.length);
    this.mode='title';
    this.muted=false;
  }
  connect(game) {
    this.game=game;
    const on=(id,handler)=>{ byId(id).onclick=handler; };
    on('begin',()=>this.selection());
    on('levels',()=>this.selection());
    on('back',()=>this.back());
    on('pause',()=>this.scene?.togglePause());
    on('mute',()=>this.mute());
    on('undo',()=>this.scene?.undo());
    on('restart',()=>this.scene?.restart());
    on('hint',()=>this.scene?.hint());
    for (const button of document.querySelectorAll('#dpad button')) {
      button.onclick=()=>this.scene?.command(Number(button.dataset.direction));
    }
    window.addEventListener('keydown',event=>{
      const code=event.code;
      if (this.mode==='play' && (Object.hasOwn(keys,code) || code==='Space' && event.target===document.body)) {
        event.preventDefault();
      }
      if (event.repeat) return;
      if (code==='KeyM' && this.game.sound) this.mute();
      if (code==='Escape') {
        if (this.mode==='selection') this.back();
        else if (this.mode==='play' || this.mode==='pause') this.scene?.togglePause();
      }
      if (this.mode==='play' || this.mode==='complete') {
        if (code==='KeyZ' || code==='KeyU') this.scene?.undo();
        if (code==='KeyR') this.scene?.restart();
      }
      if (this.mode==='play' && Object.hasOwn(keys,code)) this.scene?.command(keys[code]);
    });
  }
  ready(boot) {
    this.boot=boot;
    byId('begin').disabled=false;
    byId('begin').textContent='Enter the vault';
    byId('levels').disabled=false;
    byId('mute').disabled=false;
    byId('begin').focus({preventScroll:true});
  }
  failed() { byId('begin').textContent='Assets unavailable'; }
  mute() {
    this.muted=!this.muted;
    this.game.sound.setMute(this.muted);
    byId('mute').textContent=this.muted?'Sound off':'Sound on';
    byId('mute').setAttribute('aria-pressed',String(this.muted));
  }
  panel(mode,focus) {
    this.mode=mode;
    const inRoom=['play','pause','complete'].includes(mode);
    byId('overlay').hidden=mode==='play';
    byId('overlay').classList.toggle('modal',mode!=='title');
    byId('title').hidden=mode!=='title';
    byId('selection').hidden=mode!=='selection';
    byId('dialog').hidden=!['pause','complete'].includes(mode);
    byId('hud').hidden=!inRoom;
    byId('tools').hidden=!inRoom;
    byId('controls').hidden=!inRoom;
    byId('pause').disabled=mode!=='play' && mode!=='pause';
    byId('pause').textContent=mode==='pause'?'Resume':'Pause';
    for (const button of document.querySelectorAll('#tools button')) button.disabled=mode!=='play';
    if (focus) byId(focus).focus({preventScroll:true});
  }
  selection() {
    if (!this.boot) return;
    if (this.mode!=='selection') this.returnMode=this.mode;
    this.scene?.cancelHint();
    if (this.game.sound.locked) this.game.sound.unlock();
    this.game.sound.play('menu',{volume:.24});
    const groups=STAGES.map((name,stage)=>{
      const group=document.createElement('section');
      group.className='level-group';
      const label=document.createElement('strong');
      label.textContent=name;
      const list=document.createElement('div');
      list.className='level-grid';
      for(let index=stage*5;index<stage*5+5;index++) {
        const button=document.createElement('button');
        const record=this.records[index];
        const open=available(this.records,index);
        button.id='level-'+(index+1);
        button.disabled=!open;
        button.setAttribute('aria-label',`Chamber ${index+1} · ${LEVELS[index].name} · ${open?(record?record.stars+' stars':'Unlocked'):'Locked'}`);
        button.title=record?`Best: ${record.moves} moves`:LEVELS[index].name;
        button.append(document.createTextNode(String(index+1).padStart(2,'0')));
        const status=document.createElement('span');
        status.textContent=record?starText(record.stars):open?'Open':'Locked';
        button.append(status);
        button.onclick=()=>this.open(index);
        list.append(button);
      }
      group.append(label,list);
      return group;
    });
    byId('chambers').replaceChildren(...groups);
    const next=this.records.findIndex(entry=>!entry);
    this.panel('selection','level-'+(next<0?LEVELS.length:next+1));
  }
  open(index) {
    if (!available(this.records,index)) return;
    this.game.sound.play('menu',{volume:.20});
    if (this.scene) this.scene.scene.restart({index});
    else this.boot.scene.start('chamber',{index});
  }
  back() {
    if (!this.scene) this.panel('title','begin');
    else if (this.returnMode==='complete' && this.scene.finished) this.complete(this.scene,false);
    else if (this.returnMode==='pause') this.paused(this.scene);
    else this.playing(this.scene,false);
  }
  playing(scene,reset=true) {
    this.scene=scene;
    this.panel('play');
    byId('chapter').textContent=STAGES[Math.floor(scene.index/5)];
    byId('chamber').textContent=`${scene.index+1} / ${LEVELS.length} · ${scene.level.name}`;
    byId('key-status').hidden=!scene.board.tiles.includes('k');
    if (reset) this.status(scene.level.note);
    this.refresh(scene);
    document.activeElement?.blur();
  }
  refresh(scene) {
    const {run}=scene;
    byId('moves').value=run.history.length;
    byId('targets').value=`${placed(run.board,run.state)} / ${run.board.targets.size}`;
    byId('key').value=run.state.door?'Door open':run.state.key?'Collected':'Missing';
    byId('undo').disabled=!run.history.length || this.mode!=='play';
  }
  status(text) { if (byId('status').textContent!==text) byId('status').textContent=text; }
  hint(direction) { this.status('Try moving '+DIRECTIONS[direction]+'.'); }
  dialog(mode,label,heading,details,first,primary,second,secondary,award) {
    byId('caption').textContent=label;
    byId('heading').textContent=heading;
    byId('details').textContent=details;
    byId('stars').hidden=award===undefined;
    byId('stars').textContent=award===undefined?'':starText(award);
    byId('primary').textContent=first;
    byId('primary').onclick=primary;
    byId('secondary').hidden=!second;
    byId('secondary').textContent=second||'';
    byId('secondary').onclick=secondary||null;
    this.panel(mode,'primary');
  }
  paused(scene) {
    this.dialog('pause',scene.level.name,'Paused','Your chamber is ready when you are.',
      'Resume',()=>scene.togglePause(),'Restart',()=>scene.restart());
  }
  complete(scene,save=true) {
    const {index,run}=scene;
    const moves=run.history.length;
    const reference=scene.reference;
    if (save) scene.award=recordProgress(storage,this.records,index,moves,reference);
    const final=index===LEVELS.length-1;
    this.dialog('complete',scene.level.name,final?'Vault mastered':'Chamber opened',
      `${moves} moves · Reference ${reference} · Best ${this.records[index].moves}`,
      final?'Chambers':'Next chamber',()=>final?this.selection():this.open(index+1),
      'Replay',()=>scene.restart(),scene.award);
  }
}
