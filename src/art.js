export const ART={
  wall:'block_06',pillar:'block_02',floor:'ground_06',brick:'ground_01',moss:'ground_05',
  crate:'crate_02',sealed:'crate_04',door:'block_03',target:'environment_07',
  plate:'environment_09',key:'environment_11',spark:'environment_08',
  down:'player_01',up:'player_02',side:'player_11'
};
export const AUDIO={
  step:'footstep00',push:'bookPlace2',target:'metalClick',key:'handleCoins',
  door:'doorOpen_2',plate:'metalLatch',complete:'bookOpen',victory:'handleCoins2',menu:'bookFlip1'
};
export const asset=(name,extension)=>`${import.meta.env.BASE_URL}assets/${name}.${extension}`;

export const THEMES=[
 {floor:'brick',ground:0xe0c5a8,wall:0xa9b8c6,accent:0xffce7b},
 {floor:'moss',ground:0x80b5a8,wall:0x9fbfaf,accent:0x9af1bf},
 {floor:'floor',ground:0xa0b2ec,wall:0xb3c9ef,accent:0x92eaff}
];
export const WIDTH=800;
export const HEIGHT=500;

export function coordinates(board,size,centerX,centerY) {
  const left=centerX-board.width*size/2;
  const top=centerY-board.height*size/2;
  return cell=>({x:left+(cell%board.width+.5)*size,y:top+(Math.floor(cell/board.width)+.5)*size});
}

export function chamberArt(scene,board,size,xy,theme) {
  const g=scene.add.graphics().setDepth(-4);
  const a=xy(0);
  g.fillStyle(0x070d17,.54).fillRoundedRect(a.x-size*.5-8,a.y-size*.5-6,
    board.width*size+16,board.height*size+15,11);
  g.lineStyle(1,theme.accent,.31).strokeRoundedRect(a.x-size*.5-5,a.y-size*.5-5,
    board.width*size+10,board.height*size+10,9);
  for(let cell=0;cell<board.tiles.length;cell++) {
    const tag=board.tiles[cell];
    const {x,y}=xy(cell);
    const texture=tag==='#'?'wall':theme.floor;
    let tint=tag==='#'?theme.wall:theme.ground;
    if (tag!=='#' && (cell+Math.floor(cell/board.width)*2)%7===0) tint=PhaserTint(tint,.88);
    scene.add.image(x,y,texture).setDisplaySize(size+.2,size+.2).setTint(tint).setDepth(-3);
    if (tag==='x') scene.add.image(x,y,'pillar').setDisplaySize(size*.81,size*.81).setTint(theme.wall).setDepth(-1);
    if (tag==='.') {
      const halo=scene.add.circle(x,y,size*.25,theme.accent,.17).setDepth(-2);
      halo.setStrokeStyle(1.8,theme.accent,.79);
      scene.add.image(x,y,'target').setDisplaySize(size*.79,size*.79).setDepth(-1);
    }
    if (tag==='s') {
      scene.add.image(x,y,'plate').setDisplaySize(size*.89,size*.89).setDepth(-1);
      scene.add.circle(x,y,size*.26,0x99ffff,.11).setStrokeStyle(1.8,0x9aeeff,.58).setDepth(-1);
    }
  }
}

function PhaserTint(color,multiplier) {
  const r=Math.floor((color>>16 & 255)*multiplier);
  const g=Math.floor((color>>8 & 255)*multiplier);
  const b=Math.floor((color & 255)*multiplier);
  return r<<16 | g<<8 | b;
}

export function ambient(scene) {
  const canvas=scene.textures.createCanvas('ambient',WIDTH,HEIGHT);
  const ctx=canvas.getContext();
  const radial=ctx.createRadialGradient(524,265,45,524,265,550);
  radial.addColorStop(0,'#273a56');
  radial.addColorStop(1,'#0e1525');
  ctx.fillStyle=radial;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  for(let y=15;y<HEIGHT;y+=21) for(let x=15;x<WIDTH;x+=21) {
    ctx.fillStyle=(x+y)%5===0?'#657eac55':'#526b9933';
    ctx.fillRect(x,y,1,1);
  }
  canvas.refresh();
}

export function actors(scene,board,xy,size) {
  const {x,y}=xy(board.initial.player);
  const player=scene.add.image(x,y,'down').setDisplaySize(size*.93,size*.93).setDepth(5);
  const crates=board.initial.crates.map(cell=>{
    const {x,y}=xy(cell);
    return scene.add.image(x,y,'crate').setDisplaySize(size*.83,size*.83).setDepth(3);
  });
  return {player,crates};
}
