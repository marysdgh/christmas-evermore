import Phaser from 'phaser';
import {palette,world} from '../config/palette';
type Mode='globe'|'village'|'interior';
export class VillageScene extends Phaser.Scene {
 private mode:Mode='globe'; private globe!:Phaser.GameObjects.Container; private player!:Phaser.GameObjects.Arc; private layer!:Phaser.GameObjects.Container; private interiorLayer?:Phaser.GameObjects.Container; private readonly homeHandler=()=>this.scene.restart(); private cursors!:Phaser.Types.Input.Keyboard.CursorKeys; private keys!:Record<string,Phaser.Input.Keyboard.Key>; private target:Phaser.Math.Vector2|null=null; private flakes:Phaser.GameObjects.Arc[]=[];
 constructor(){super('VillageScene');}
 create(){this.cameras.main.setBackgroundColor(palette.midnight);this.drawGlobe();this.cursors=this.input.keyboard!.createCursorKeys();this.keys=this.input.keyboard!.addKeys('W,A,S,D,E') as Record<string,Phaser.Input.Keyboard.Key>;this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{if(this.mode!=='village')return;const q=this.cameras.main.getWorldPoint(p.x,p.y);this.target=new Phaser.Math.Vector2(q.x,q.y);});this.game.events.on('world:enter',this.enter,this);this.game.events.on('world:exit',this.exit,this);this.game.events.on('world:home',this.homeHandler);this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.game.events.off('world:enter',this.enter,this);this.game.events.off('world:exit',this.exit,this);this.game.events.off('world:home',this.homeHandler);});}
 private setMode(m:Mode,h:string){this.mode=m;this.game.events.emit('world:mode',m);this.game.events.emit('world:hint',h);}
 private drawGlobe(){const x=this.scale.width*.68,y=this.scale.height*.5,r=Math.min(this.scale.width*.3,this.scale.height*.4,280);this.globe=this.add.container(0,0);const g=this.add.graphics();g.fillStyle(0x674832);g.fillRoundedRect(x-r*.7,y+r*.7,r*1.4,r*.5,20);g.lineStyle(5,palette.gold);g.strokeRoundedRect(x-r*.7,y+r*.7,r*1.4,r*.5,20);g.fillStyle(0xcde6e7,.15);g.fillCircle(x,y,r);g.lineStyle(5,0xeaf5f2,.8);g.strokeCircle(x,y,r);g.fillStyle(0xe9eee5);g.fillEllipse(x,y+r*.48,r*1.5,r*.35);g.fillStyle(palette.evergreen);g.fillTriangle(x-r*.25,y+r*.35,x,y-r*.6,x+r*.25,y+r*.35);g.fillStyle(palette.cranberry);g.fillRect(x-r*.6,y, r*.35,r*.25);g.fillTriangle(x-r*.68,y,x-r*.43,y-r*.25,x-r*.18,y);g.fillStyle(palette.warm);g.fillCircle(x,y-r*.6,5);this.globe.add(g);for(let i=0;i<36;i++){const f=this.add.circle(x+Phaser.Math.Between(-r*.8,r*.8),y+Phaser.Math.Between(-r*.8,r*.7),2,0xffffff,.8);this.globe.add(f);this.tweens.add({targets:f,y:f.y+55,duration:2200,repeat:-1,yoyo:true});}this.globe.add(this.add.text(x,y+r*.92,'CHRISTMAS EVERMORE',{fontFamily:'Georgia',fontSize:'14px',color:'#f5d9a1',letterSpacing:2}).setOrigin(.5));this.setMode('globe','A little world is waiting inside.');}
 private enter=()=>{if(this.mode!=='globe')return;this.tweens.add({targets:this.globe,scale:3,alpha:0,duration:900,onComplete:()=>{this.globe.destroy();this.buildVillage();}});}
 private buildVillage(){this.layer=this.add.container(0,0);const g=this.add.graphics();g.fillStyle(0x254653);g.fillRect(0,0,world.width,world.height);g.fillStyle(0xe3e9df);g.fillEllipse(900,620,1480,940);g.lineStyle(72,0xb7c9c6);g.lineBetween(900,1000,900,740);g.lineBetween(900,740,650,550);g.lineBetween(900,740,1130,540);g.lineStyle(56,palette.snow);g.lineBetween(900,1000,900,740);g.lineBetween(900,740,650,550);g.lineBetween(900,740,1130,540);this.layer.add(g);this.tree(900,610);this.house(1120,440,'THE HEARTH',palette.cranberry);this.house(620,520,'BAKERY',0x9b7653);this.house(1250,760,'GIFT SHOP',palette.evergreen);this.house(500,830,'WORKSHOP',0x657a83);this.player=this.add.circle(world.spawn.x,world.spawn.y,14,0xa9574c).setDepth(world.spawn.y);this.layer.add(this.player);for(let i=0;i<100;i++){const f=this.add.circle(Phaser.Math.Between(0,world.width),Phaser.Math.Between(0,world.height),2,0xffffff,.65).setDepth(2000);this.flakes.push(f);}this.cameras.main.setBounds(0,0,world.width,world.height);this.cameras.main.startFollow(this.player,true,.08,.08);this.cameras.main.setZoom(Math.min(this.scale.width/1050,this.scale.height/760,1));this.setMode('village','Welcome to Evermore. Move with WASD or click to walk.');}
 private tree(x:number,y:number){const g=this.add.graphics();g.fillStyle(0x684a35);g.fillRect(x-12,y+30,24,90);for(let i=0;i<4;i++){const yy=y-100+i*55,w=55+i*18;g.fillStyle(i%2?0x315747:0x416b55);g.fillTriangle(x-w,yy+75,x,yy-25,x+w,yy+75);g.fillStyle(0xeaf0e8);g.fillTriangle(x-w*.7,yy+15,x,yy-25,x+w*.7,yy+15);}g.fillStyle(palette.gold);g.fillCircle(x,y-145,12);this.layer.add(g);this.layer.add(this.add.text(x,y+140,'THE WISHING TREE',{fontFamily:'Georgia',fontSize:'14px',color:'#405b50'}).setOrigin(.5));}
 private house(x:number,y:number,label:string,color:number){const g=this.add.graphics();g.fillStyle(color);g.fillRect(x-65,y,130,92);g.fillStyle(0x26384a);g.fillTriangle(x-84,y+5,x,y-75,x+84,y+5);g.fillStyle(0xf1e5cf);g.fillTriangle(x-68,y,x,y-62,x+68,y);g.fillStyle(0x8b6045);g.fillRect(x-16,y+42,32,50);g.fillStyle(palette.warm);g.fillRect(x-48,y+24,22,27);g.fillRect(x+27,y+24,22,27);this.layer.add(g);this.layer.add(this.add.text(x,y+110,label,{fontFamily:'Georgia',fontSize:'14px',color:'#405b50'}).setOrigin(.5));}
 update(_t:number,delta:number){if(this.mode!=='village')return;let dx=0,dy=0;if(this.cursors.left.isDown||this.keys.A.isDown)dx--;if(this.cursors.right.isDown||this.keys.D.isDown)dx++;if(this.cursors.up.isDown||this.keys.W.isDown)dy--;if(this.cursors.down.isDown||this.keys.S.isDown)dy++;if(dx||dy){this.target=null;const l=Math.hypot(dx,dy);dx/=l;dy/=l;}else if(this.target){dx=this.target.x-this.player.x;dy=this.target.y-this.player.y;const l=Math.hypot(dx,dy);if(l<8){this.target=null;dx=dy=0;}else{dx/=l;dy/=l;}}this.player.x=Phaser.Math.Clamp(this.player.x+dx*world.playerSpeed*delta/1000,20,world.width-20);this.player.y=Phaser.Math.Clamp(this.player.y+dy*world.playerSpeed*delta/1000,20,world.height-20);this.player.setDepth(this.player.y);if(Phaser.Input.Keyboard.JustDown(this.keys.E)&&Phaser.Math.Distance.Between(this.player.x,this.player.y,world.hearth.x,world.hearth.y+100)<150)this.interior();for(const f of this.flakes){f.y+=35*delta/1000;if(f.y>world.height)f.y=0;}}
 private interior(){
  if(this.mode!=='village')return;
  this.target=null;
  this.layer.setVisible(false);
  this.interiorLayer=this.add.container(0,0);
  const g=this.add.graphics();
  g.fillStyle(0xead8b9);g.fillRoundedRect(220,140,1360,850,12);
  g.fillStyle(0x6c4638);g.fillRoundedRect(690,320,420,430,18);
  g.fillStyle(0x352d2b);g.fillRoundedRect(760,390,280,320,14);
  g.fillStyle(0xffcf78,.6);g.fillEllipse(900,640,220,180);
  g.fillStyle(0xffcf78);g.fillTriangle(820,680,890,490,940,680);
  this.interiorLayer.add(g);
  this.interiorLayer.add(this.add.text(900,220,'THE HEARTH',{fontFamily:'Georgia',fontSize:'42px',color:'#513b33'}).setOrigin(.5));
  this.setMode('interior','A fire is always burning here.');
 }
 private exit=()=>{
  if(this.mode!=='interior')return;
  this.interiorLayer?.destroy(true);
  this.interiorLayer=undefined;
  this.layer.setVisible(true);
  this.player.setPosition(world.hearth.x,world.hearth.y+150);
  this.cameras.main.startFollow(this.player,true,.08,.08);
  this.setMode('village','Back beneath the falling snow.');
 }
}