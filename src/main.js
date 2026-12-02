import Phaser from 'phaser';
import './style.css';
import {LEVELS} from './levels.js';
import {parse,createRun,step,undo,solved,placed} from './board.js';
import {ART,AUDIO,THEMES,WIDTH,HEIGHT,asset,coordinates,chamberArt,ambient,actors} from './art.js';
import {REFERENCES} from './references.js';
import {Interface} from './ui.js';

const ui=new Interface();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const assetError=(scene,file)=>{
  scene.registry.set('assetError',true);
  console.error('Asset unavailable',file.key,file.src);
};

class Boot extends Phaser.Scene {
  constructor() { super('boot'); }
  preload() {
    this.load.on('loaderror',file=>assetError(this,file));
    for(const [key,name] of Object.entries(ART)) this.load.image(key,asset(name,'png'));
    for(const [key,name] of Object.entries(AUDIO)) this.load.audio(key,asset(name,'ogg'));
  }
  create() {
    if (this.registry.get('assetError')) return ui.failed();
    ambient(this);
    this.add.image(0,0,'ambient').setOrigin(0).setDepth(-8);
    const layout=parse({name:'Title chamber',rows:[
      '########','#      #','# @ $ .#','#      #','# x $ .#','#      #','########'
    ]});
    const size=44;
    const xy=coordinates(layout,size,584,255);
    chamberArt(this,layout,size,xy,THEMES[2]);
    const {player,crates}=actors(this,layout,xy,size);
    const seal=xy([...layout.targets][0]);
    this.add.circle(seal.x,seal.y,16,0x96d7ff,.22).setStrokeStyle(1,0xaffaff,.85);
    if (!reduced) {
      this.tweens.add({targets:player,x:player.x+size*.78,yoyo:true,repeat:-1,duration:1250,ease:'Sine.InOut'});
      this.tweens.add({targets:crates[0],x:crates[0].x+size*.78,yoyo:true,repeat:-1,duration:1250,ease:'Sine.InOut'});
    }
    ui.ready(this);
  }
}

class Chamber extends Phaser.Scene {
  constructor() { super('chamber'); }
  init({index}) {
    this.index=index;
    this.level=LEVELS[index];
    this.reference=REFERENCES[index];
    this.board=parse(this.level);
    this.run=createRun(this.board);
  }
  create() {
    this.finished=false;
    this.busy=false;
    this.pending=null;
    this.worker=null;
    this.hintMarker=null;
    this.add.image(0,0,'ambient').setOrigin(0).setDepth(-8);
    this.size=Math.min(58,Math.floor(680/this.board.width),Math.floor(410/this.board.height));
    this.xy=coordinates(this.board,this.size,400,263);
    this.theme=THEMES[Math.floor(this.index/5)];
    chamberArt(this,this.board,this.size,this.xy,this.theme);
    Object.assign(this,actors(this,this.board,this.xy,this.size));
    this.motion=null;
    this.mechanisms=new Map();
    for (let cell=0;cell<this.board.tiles.length;cell++) {
      const tile=this.board.tiles[cell];
      if (!['k','D','G','s'].includes(tile)) continue;
      const {x,y}=this.xy(cell);
      this.mechanisms.set(tile,this.mechanism(tile,x,y));
    }
    this.particles=this.add.particles(0,0,'spark',{
      emitting:false,scale:{start:.41,end:.10},speed:{min:23,max:84},
      lifespan:{min:200,max:530},alpha:{start:.85,end:0},maxParticles:95
    }).setDepth(7);
    const canvas=this.game.canvas;
    const press=event=>{
      if (event.pointerType!=='mouse' || event.button!==0 || ui.mode!=='play') return;
      const bounds=canvas.getBoundingClientRect();
      const x=(event.clientX-bounds.left)*WIDTH/bounds.width;
      const y=(event.clientY-bounds.top)*HEIGHT/bounds.height;
      const adjacent=this.board.next[this.run.state.player];
      const direction=adjacent.findIndex(cell=>{
        if (cell<0) return false;
        const target=this.xy(cell);
        return Math.abs(x-target.x)<this.size/2 && Math.abs(y-target.y)<this.size/2;
      });
      if (direction>=0) this.command(direction);
    };
    canvas.addEventListener('pointerdown',press);
    this.events.once('shutdown',()=>{
      canvas.removeEventListener('pointerdown',press);
      this.cancelHint();
    });
    ui.playing(this);
  }
  mechanism(tile,x,y) {
    const size=this.size;
    const color=tile==='D'||tile==='k'?0xffd582:0x81eafa;
    const marker=this.add.graphics().setDepth(2);
    const s=size/2;
    if (tile==='s') {
      marker.lineStyle(2,color,.85).strokeCircle(x,y,s*.64);
      marker.fillStyle(color,.32).fillCircle(x,y,s*.47);
    } else if (tile==='k') {
      marker.lineStyle(3,color,.98).strokeCircle(x-6,y,5).lineBetween(x-1,y,x+10,y).lineBetween(x+6,y,x+6,y+5);
    } else {
      marker.fillStyle(tile==='D'?0x6e4c2e:0x254052,.96).fillRoundedRect(x-s*.78,y-s*.78,s*1.56,s*1.56,5);
      marker.lineStyle(2,color,.95).strokeRoundedRect(x-s*.78,y-s*.78,s*1.56,s*1.56,5);
      if (tile==='G') for (let i=-1;i<=1;i++) marker.lineBetween(x+8*i,y-s*.60,x+8*i,y+s*.60);
      else {
        marker.lineStyle(3,color,.98).strokeCircle(x,y-3,5);
        marker.lineBetween(x,y+2,x,y+10);
      }
    }
    const texture=tile==='k'?'key':tile==='D'?'door':tile==='G'?'pillar':null;
    if (!texture) return marker;
    const sprite=this.add.image(0,0,texture).setDisplaySize(size*(tile==='k'?.70:.86),size*(tile==='k'?.70:.86)).setTint(color);
    marker.setPosition(-x,-y);
    return this.add.container(x,y,[sprite,marker]).setDepth(2);
  }
  sfx(key,volume=.25) { this.sound.play(key,{volume}); }
  burst(cell,color,count) {
    if (reduced) return;
    const {x,y}=this.xy(cell);
    this.particles.setParticleTint(color).explode(count,x,y);
  }
  refreshMechanisms(state,previous=null) {
    const stateByTile={k:state.key,D:state.door,G:state.gate,s:state.gate};
    const before={k:previous?.key,D:previous?.door,G:previous?.gate,s:previous?.gate};
    for (const [tile,sprite] of this.mechanisms) {
      const active=stateByTile[tile];
      if (tile==='s') {
        sprite.setAlpha(active?.37:1);
        if (previous && active && !before[tile]) this.burst(this.board.tiles.indexOf(tile),0x8cf8ff,14);
        continue;
      }
      this.tweens.killTweensOf(sprite);
      if (previous && active && !before[tile] && !reduced) {
        this.burst(this.board.tiles.indexOf(tile),tile==='G'?0x89ebff:0xffcd76,16);
        this.tweens.add({targets:sprite,alpha:0,duration:170,onComplete:()=>sprite.setVisible(false)});
      } else sprite.setVisible(!active).setAlpha(1);
    }
  }
  command(direction) {
    if (ui.mode!=='play' || this.finished || direction<0 || direction>3) return;
    if (this.busy) {
      this.pending=direction;
      return;
    }
    const previous=this.run.state;
    if (!step(this.run,direction)) {
      ui.status('Blocked. Try another direction, or ask for a hint.');
      return;
    }
    this.cancelHint();
    const {state}=this.run;
    const push=state.crates!==previous.crates;
    const score=placed(this.board,state);
    const completed=solved(this.board,state);
    const placedNew=score>placed(this.board,previous);
    const key=state.key&&!previous.key;
    const door=state.door&&!previous.door;
    const gate=state.gate&&!previous.gate;
    const playerTexture=['up','side','down','side'][direction];
    this.player.setTexture(playerTexture).setFlipX(direction===3).setDisplaySize(this.size*.93,this.size*.93);
    this.sfx(push?'push':'step',push?.26:.10);
    if (placedNew) {
      this.sfx('target',.31);
      const index=state.crates.findIndex((cell,i)=>cell!==previous.crates[i]&&this.board.targets.has(cell));
      this.burst(state.crates[index],this.theme.accent,12);
    }
    if (key) this.sfx('key',.42);
    if (door) this.sfx('door',.43);
    if (gate) this.sfx('plate',.39);
    ui.status(gate?'Pressure plate latched. The gate is open.':door?'Amber door opened.':key?'Amber key collected.':placedNew?'Target filled.':this.level.note);
    this.refreshMechanisms(state,previous);
    ui.refresh(this);
    this.finished=completed;
    const duration=reduced?0:105;
    this.busy=duration>0;
    this.drawActors(duration);
    const finishMove=()=>{
      this.busy=false;
      this.motion=null;
      const next=this.pending;
      this.pending=null;
      if (next!==null) this.command(next);
    };
    if (completed) this.celebrate();
    if (duration) this.motion=this.time.delayedCall(duration,finishMove);
    else finishMove();
  }
  drawActors(duration=0) {
    const entries=[[this.player,this.run.state.player],
      ...this.crates.map((image,i)=>[image,this.run.state.crates[i]])];
    for (const [image,cell] of entries) {
      const position=this.xy(cell);
      this.tweens.killTweensOf(image);
      if (duration) this.tweens.add({targets:image,...position,duration,ease:'Sine.Out'});
      else image.setPosition(position.x,position.y);
      if (image===this.player) continue;
      image.setTexture(this.board.targets.has(cell)?'sealed':'crate')
        .setDisplaySize(this.size*.83,this.size*.83);
    }
  }
  celebrate() {
    this.sfx(this.index===LEVELS.length-1?'victory':'complete',.52);
    for (const cell of this.board.targets) this.burst(cell,this.theme.accent,20);
    ui.complete(this);
  }
  togglePause() {
    if (this.finished) return;
    if (ui.mode==='pause') {
      ui.playing(this,false);
      return;
    }
    this.pending=null;
    this.cancelHint();
    ui.paused(this);
  }
  restart() {
    this.cancelHint();
    this.scene.restart({index:this.index});
  }
  undo() {
    if (!['play','complete'].includes(ui.mode) || !undo(this.run)) return;
    this.cancelHint();
    this.finished=false;
    this.pending=null;
    this.motion?.remove();
    this.motion=null;
    this.busy=false;
    this.drawActors();
    this.refreshMechanisms(this.run.state);
    if (ui.mode==='complete') ui.playing(this,false);
    ui.status('Previous move restored.');
    ui.refresh(this);
  }
  cancelHint() {
    this.worker?.terminate();
    this.worker=null;
    this.hintMarker?.destroy();
    this.hintMarker=null;
  }
  hint() {
    if (ui.mode!=='play' || this.finished || this.worker) return;
    this.cancelHint();
    ui.status('Looking for a route…');
    const worker=new Worker(new URL('./hint-worker.js',import.meta.url),{type:'module'});
    this.worker=worker;
    worker.onmessage=({data})=>{
      this.cancelHint();
      if (ui.mode!=='play') return;
      if (data.status==='impossible') {
        ui.status('No solution from this position. Undo a move or restart.');
        return;
      }
      if (data.status==='limit' || data.direction===undefined) {
        ui.status('No hint found within the search limit. Try undoing or restarting.');
        return;
      }
      ui.hint(data.direction);
      const next=this.board.next[this.run.state.player][data.direction];
      const {x,y}=this.xy(next);
      this.hintMarker=this.add.circle(x,y,this.size*.44,0xa6eeff,.22)
        .setStrokeStyle(3,0xaff7ff,.91).setDepth(8);
    };
    worker.onerror=()=>{
      this.cancelHint();
      ui.status('The hint could not load. Try again.');
    };
    worker.postMessage({level:this.level,state:this.run.state});
  }
}

const game=new Phaser.Game({
  type:Phaser.AUTO,parent:'game',width:WIDTH,height:HEIGHT,
  scale:{mode:Phaser.Scale.NONE},backgroundColor:'#101a2c',scene:[Boot,Chamber]
});
ui.connect(game);
