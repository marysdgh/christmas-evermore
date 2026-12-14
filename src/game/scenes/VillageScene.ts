import Phaser from 'phaser';
import { palette } from '../config/palette';
import { blockedTiles, landmarks, type Landmark } from '../world/landmarks';
import { findPath } from '../world/pathfinding';
import { advanceRoute, TRAIN_ROUTE } from '../world/railway';
import { depthFor, gridToScreen, isBlocked, MAP_HEIGHT, MAP_WIDTH, screenToGrid, tileKey, type GridPoint } from '../world/isometric';
import { isWeatherMode, weatherPresets, type WeatherMode } from '../world/weather';
import { addFurniture, canPlaceFurniture, DEFAULT_HOME, getBrowserStorage, loadHomeLayout, recordFootprint, saveHomeLayout, type FurnitureKind, type HomeLayout } from '../personal/guest-data';

type Mode = 'globe' | 'village' | 'interior';
const SPAWN: GridPoint = { x: 11, y: 15 };
const SPEED = 3.2;

export class VillageScene extends Phaser.Scene {
  private mode: Mode = 'globe';
  private globe!: Phaser.GameObjects.Container;
  private worldLayer!: Phaser.GameObjects.Container;
  private interiorLayer?: Phaser.GameObjects.Container;
  private nightOverlay?: Phaser.GameObjects.Graphics;
  private player!: Phaser.GameObjects.Container;
  private playerTile: GridPoint = { ...SPAWN };
  private returnTile: GridPoint = { ...SPAWN };
  private path: GridPoint[] = [];
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private snow: Phaser.GameObjects.Arc[] = [];
  private weatherMode: WeatherMode = 'normal';
  private dayNightClock = 0;
  private train!: Phaser.GameObjects.Container;
  private trainSegment = 0;
  private trainProgress = 0;
  private trainPause = 0;
  private activeInterior?: Landmark;
  private homeLayout: HomeLayout = { ...DEFAULT_HOME, items: [] };
  private homeFurniture: Phaser.GameObjects.Container[] = [];
  private readonly enterHandler = () => this.enterVillage();
  private readonly exitHandler = () => this.exitInterior();
  private readonly homeHandler = () => this.scene.restart();
  private readonly visitHomeHandler = () => {
    const home = landmarks.find((landmark) => landmark.id === 'my-home');
    if (home) this.enterInterior(home);
  };
  private readonly homeAddHandler = (kind: string) => this.addHomeFurniture(kind);
  private readonly homeSaveHandler = () => this.saveHomeFurniture();
  private readonly weatherHandler = (value: string) => {
    if (isWeatherMode(value)) this.setWeather(value);
  };

  constructor() { super('VillageScene'); }

  create() {
    this.cameras.main.setBackgroundColor(palette.midnight);
    this.drawGlobe();
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,E') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown', this.onWorldClick, this);
    this.game.events.on('world:enter', this.enterHandler);
    this.game.events.on('world:exit', this.exitHandler);
    this.game.events.on('world:home', this.homeHandler);
    this.game.events.on('world:home:visit', this.visitHomeHandler);
    this.game.events.on('world:weather', this.weatherHandler);
    this.game.events.on('world:home:add-furniture', this.homeAddHandler);
    this.game.events.on('world:home:save', this.homeSaveHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  private cleanup() {
    this.input.off('pointerdown', this.onWorldClick, this);
    this.game.events.off('world:enter', this.enterHandler);
    this.game.events.off('world:exit', this.exitHandler);
    this.game.events.off('world:home', this.homeHandler);
    this.game.events.off('world:home:visit', this.visitHomeHandler);
    this.game.events.off('world:weather', this.weatherHandler);
    this.game.events.off('world:home:add-furniture', this.homeAddHandler);
    this.game.events.off('world:home:save', this.homeSaveHandler);
  }

  private setMode(mode: Mode, hint: string) {
    this.mode = mode;
    this.game.events.emit('world:mode', mode);
    this.game.events.emit('world:hint', hint);
  }

  private drawGlobe() {
    const x = this.scale.width * 0.68, y = this.scale.height * 0.48;
    const radius = Math.min(this.scale.width * 0.29, this.scale.height * 0.39, 270);
    this.globe = this.add.container(0, 0);
    const art = this.add.graphics();
    art.fillStyle(0x674832); art.fillRoundedRect(x-radius*.72,y+radius*.68,radius*1.44,radius*.48,20);
    art.lineStyle(5,palette.gold); art.strokeRoundedRect(x-radius*.72,y+radius*.68,radius*1.44,radius*.48,20);
    art.fillStyle(0xcde6e7,.14); art.fillCircle(x,y,radius);
    art.lineStyle(5,0xeaf5f2,.85); art.strokeCircle(x,y,radius);
    art.fillStyle(0xe9eee5); art.fillEllipse(x,y+radius*.46,radius*1.48,radius*.34);
    art.fillStyle(palette.evergreen); art.fillTriangle(x-radius*.25,y+radius*.34,x,y-radius*.62,x+radius*.25,y+radius*.34);
    art.fillStyle(palette.cranberry); art.fillRect(x-radius*.6,y,radius*.34,radius*.25);
    art.fillStyle(palette.warm); art.fillCircle(x,y-radius*.62,6);
    this.globe.add(art);
    for(let i=0;i<38;i++){const flake=this.add.circle(x+Phaser.Math.Between(-radius*.8,radius*.8),y+Phaser.Math.Between(-radius*.8,radius*.7),2,0xffffff,.8);this.globe.add(flake);this.tweens.add({targets:flake,y:flake.y+48,duration:Phaser.Math.Between(1600,2800),repeat:-1,yoyo:true});}
    this.globe.add(this.add.text(x,y+radius*.9,'CHRISTMAS EVERMORE',{fontFamily:'Georgia',fontSize:'13px',color:'#f5d9a1',letterSpacing:2}).setOrigin(.5));
    this.setMode('globe','A little world is waiting inside.');
  }

  private enterVillage() {
    if(this.mode!=='globe')return;
    this.tweens.add({targets:this.globe,scale:3,alpha:0,duration:850,ease:'Cubic.in',onComplete:()=>{this.globe.destroy();this.buildVillage();}});
  }

  private buildVillage() {
    this.worldLayer=this.add.container(0,0);
    const ground=this.add.graphics();
    const shades=[0xe8eee7,0xe0e9e3,0xd9e4df,0xeef0e7];
    for(let y=0;y<MAP_HEIGHT;y++)for(let x=0;x<MAP_WIDTH;x++){
      const c=gridToScreen({x,y});
      const points=[new Phaser.Math.Vector2(c.x,c.y-22),new Phaser.Math.Vector2(c.x+44,c.y),new Phaser.Math.Vector2(c.x,c.y+22),new Phaser.Math.Vector2(c.x-44,c.y)];
      ground.fillStyle(shades[(x*7+y*11)%4],1);ground.fillPoints(points,true);ground.lineStyle(1,0xb9c9c4,.32);ground.strokePoints(points,true);
    }
    this.worldLayer.add(ground);
    this.nightOverlay=this.add.graphics();this.nightOverlay.fillStyle(0x15283a,1);this.nightOverlay.fillRect(300,40,1800,1050);this.nightOverlay.setAlpha(.07);this.worldLayer.add(this.nightOverlay);
    this.drawRoads();
    this.drawFrozenLake();
    this.drawRailway();
    this.drawWishingTree();
    this.drawResidentialDistrict();
    landmarks.forEach((landmark)=>{
      if(landmark.kind==='building')this.drawHouse(landmark.tile,landmark.title,landmark.color);
      if(landmark.kind==='forest')this.drawEnchantedForest(landmark.tile);
      if(landmark.kind==='npc')this.drawSanta(landmark.tile);
    });
    this.playerTile={...SPAWN};this.player=this.makePlayer();this.worldLayer.add(this.player);this.player.setDepth(depthFor(this.playerTile)+2);
    this.drawTrain();
    this.spawnSnow();
    this.cameras.main.setBounds(300,40,1800,1050);
    this.cameras.main.setZoom(Math.min(this.scale.width/1350,this.scale.height/800,1));
    this.cameras.main.centerOn(1100,570);
    this.cameras.main.startFollow(this.player,true,.08,.08);
    this.setMode('village','Evermore is alive tonight. Follow the lanterns and discover the village.');
  }

  private drawRoads() {
    const g=this.add.graphics();
    const paths:GridPoint[][]=[
      [{x:11,y:15},{x:11,y:12},{x:11,y:10},{x:11,y:8}],
      [{x:11,y:8},{x:10,y:8},{x:9,y:8},{x:8,y:8},{x:8,y:9}],
      [{x:11,y:8},{x:12,y:8},{x:13,y:7},{x:13,y:8}],
      [{x:11,y:8},{x:13,y:9},{x:15,y:10},{x:15,y:11}],
      [{x:11,y:9},{x:9,y:11},{x:8,y:12},{x:8,y:14}],
      [{x:11,y:7},{x:11,y:5},{x:11,y:4},{x:12,y:4}],
      [{x:15,y:10},{x:16,y:12},{x:16,y:14}],
      [{x:14,y:6},{x:16,y:5},{x:18,y:5},{x:19,y:5}],
      [{x:16,y:8},{x:18,y:9},{x:20,y:9}],
      [{x:11,y:8},{x:8,y:10},{x:6,y:11},{x:3,y:13}],
    ];
    paths.forEach(path=>{const p=path.map(gridToScreen);g.lineStyle(25,0xc3d0cb,1);g.beginPath();g.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>g.lineTo(v.x,v.y));g.strokePath();g.lineStyle(17,0xf6f0df,1);g.beginPath();g.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>g.lineTo(v.x,v.y));g.strokePath();});
    this.worldLayer.add(g);
  }

  private drawRailway() {
    const track=this.add.graphics();
    for(let i=0;i<TRAIN_ROUTE.length-1;i++){
      const a=gridToScreen(TRAIN_ROUTE[i]),b=gridToScreen(TRAIN_ROUTE[i+1]);
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
      track.lineStyle(5,0x765d4a,1);track.lineBetween(a.x+nx*7,a.y+ny*7,b.x+nx*7,b.y+ny*7);track.lineBetween(a.x-nx*7,a.y-ny*7,b.x-nx*7,b.y-ny*7);
      track.lineStyle(3,0xb28a5d,1);
      for(let step=0.12;step<1;step+=0.18){const x=a.x+dx*step,y=a.y+dy*step;track.lineBetween(x-nx*12,y-ny*12,x+nx*12,y+ny*12);}
    }
    track.setDepth(2);this.worldLayer.add(track);
    const station=gridToScreen({x:11,y:3});
    this.worldLayer.add(this.add.text(station.x,station.y+80,'EVERMORE STATION',{fontFamily:'Georgia',fontSize:'11px',color:'#405b50',letterSpacing:2}).setOrigin(.5).setDepth(depthFor({x:11,y:3})+2));
  }

  private drawTrain() {
    const p=gridToScreen(TRAIN_ROUTE[0]);this.train=this.add.container(p.x,p.y);
    const g=this.add.graphics();
    g.fillStyle(0x26384a,.2);g.fillEllipse(0,20,104,24);
    g.fillStyle(0x9e3f3c);g.fillRoundedRect(-42,-20,84,38,9);
    g.fillStyle(0x26384a);g.fillRoundedRect(-24,-43,48,28,6);
    g.fillStyle(0xf5c77b);g.fillRect(-18,-36,12,12);g.fillRect(6,-36,12,12);
    g.fillStyle(0xead8b9);g.fillRoundedRect(28,-9,24,27,5);
    g.fillStyle(0xf5c77b);g.fillCircle(45,0,6);
    g.fillStyle(0x26384a);g.fillCircle(-25,20,7);g.fillCircle(25,20,7);
    this.train.add(g);this.train.setDepth(depthFor(TRAIN_ROUTE[0])+10);this.worldLayer.add(this.train);
  }

  private updateTrain(dt:number) {
    if(this.trainPause>0){this.trainPause-=dt;return;}
    const next=advanceRoute(TRAIN_ROUTE,this.trainSegment,this.trainProgress,dt*.85);
    if(next.segment!==this.trainSegment&&next.segment===1)this.trainPause=2.4;
    this.trainSegment=next.segment;this.trainProgress=next.progress;
    const p=gridToScreen(next.point),from=gridToScreen(TRAIN_ROUTE[next.segment]),to=gridToScreen(TRAIN_ROUTE[next.segment+1]);
    this.train.setPosition(p.x,p.y);this.train.setRotation(Math.atan2(to.y-from.y,to.x-from.x));this.train.setDepth(depthFor(next.point)+10);
  }

  private drawFrozenLake() {
    const tile={x:18,y:14},p=gridToScreen(tile),lake=this.add.graphics();
    lake.fillStyle(0x8a9ba8,.55);lake.fillEllipse(p.x,p.y+6,310,150);
    lake.fillStyle(0x83b8c5,1);lake.fillEllipse(p.x,p.y,286,126);
    lake.lineStyle(5,0xe7f0e9,.9);lake.strokeEllipse(p.x,p.y,286,126);
    lake.lineStyle(2,0xffffff,.55);lake.lineBetween(p.x-95,p.y-22,p.x+55,p.y-42);lake.lineBetween(p.x-35,p.y+18,p.x+110,p.y+2);
    lake.fillStyle(0xffffff,.7);lake.fillEllipse(p.x-60,p.y-18,54,9);lake.fillEllipse(p.x+65,p.y+22,42,7);
    lake.setDepth(depthFor(tile)-10);this.worldLayer.add(lake);
    for(let i=0;i<6;i++){const lamp=this.add.circle(p.x-125+i*50,p.y+72,4,palette.warm,.85).setDepth(depthFor(tile)+4);this.worldLayer.add(lamp);this.tweens.add({targets:lamp,alpha:.25,duration:900+i*120,repeat:-1,yoyo:true});}
    this.worldLayer.add(this.add.text(p.x,p.y+112,'FROZEN LAKE',{fontFamily:'Georgia',fontSize:'13px',color:'#405b50',letterSpacing:3}).setOrigin(.5).setDepth(depthFor(tile)+5));
  }

  private drawEnchantedForest(center:GridPoint) {
    const trees:GridPoint[]=[
      {x:18,y:3},{x:20,y:3},{x:18,y:5},{x:20,y:5},{x:21,y:7},{x:17,y:7},{x:20,y:8},
    ];
    trees.forEach((tile,index)=>{
      const p=gridToScreen(tile),tree=this.add.container(p.x,p.y),g=this.add.graphics(),scale=.72+(index%3)*.14;
      g.fillStyle(0x684a35);g.fillRect(-5,5,10,38*scale);
      for(let layer=0;layer<3;layer++){const w=(20+layer*11)*scale,y=-55*scale+layer*26*scale;g.fillStyle((index+layer)%2?0x315747:0x416b55);g.fillTriangle(-w,y+38*scale,0,y-18*scale,w,y+38*scale);g.fillStyle(0xeaf0e8,.92);g.fillTriangle(-w*.68,y+3*scale,0,y-18*scale,w*.68,y+3*scale);}
      tree.add(g);tree.setDepth(depthFor(tile));this.worldLayer.add(tree);
      if(index%2===0){const glow=this.add.circle(p.x+12,p.y-32,4,palette.warm,.95).setDepth(depthFor(tile)+2);this.worldLayer.add(glow);this.tweens.add({targets:glow,alpha:.15,scale:.7,duration:1100+index*130,repeat:-1,yoyo:true});}
    });
    const label=gridToScreen(center);this.worldLayer.add(this.add.text(label.x,label.y+115,'THE ENCHANTED FOREST',{fontFamily:'Georgia',fontSize:'12px',color:'#405b50',letterSpacing:2}).setOrigin(.5).setDepth(depthFor(center)+8));
  }

  private drawResidentialDistrict() {
    this.drawHouse({x:3,y:10},'SNOWDROP COTTAGE',0x6b7d83);
    this.drawHouse({x:4,y:14},'PINECONE HOUSE',0x9b7653);
    this.drawHouse({x:8,y:16},'LANTERN LODGE',0x58745f);
  }

  private drawWishingTree() {
    const tile={x:11,y:8},p=gridToScreen(tile),tree=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x684a35);g.fillRect(-10,5,20,72);
    for(let i=0;i<5;i++){const top=-145+i*42,w=34+i*15;g.fillStyle(i%2?0x315747:0x416b55);g.fillTriangle(-w,top+62,0,top-30,w,top+62);g.fillStyle(0xeaf0e8);g.fillTriangle(-w*.7,top+8,0,top-30,w*.7,top+8);}
    g.fillStyle(palette.gold);g.fillCircle(0,-178,12);
    for(let i=0;i<26;i++){const a=i*2.399,r=24+(i%5)*12;g.fillStyle(i%3?palette.warm:palette.cranberry);g.fillCircle(Math.cos(a)*r,-70+(i%7)*24,3);}
    tree.add(g);tree.setDepth(depthFor(tile)+5);this.worldLayer.add(tree);
    this.worldLayer.add(this.add.text(p.x,p.y+94,'THE WISHING TREE',{fontFamily:'Georgia',fontSize:'13px',color:'#405b50',letterSpacing:2}).setOrigin(.5).setDepth(depthFor(tile)+6));
    for(let i=0;i<8;i++){const gift=this.add.rectangle(p.x-64+i*18,p.y+78,13,13,[0xa9574c,0x416b55,0xb98b52][i%3]).setDepth(depthFor(tile)+4);this.worldLayer.add(gift);}
  }

  private drawHouse(tile:GridPoint,label:string,color:number) {
    const p=gridToScreen(tile),house=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x000000,.12);g.fillEllipse(0,28,142,34);g.fillStyle(color);g.fillRect(-50,-44,100,82);
    g.fillStyle(0x26384a);g.fillTriangle(-63,-40,0,-112,63,-40);g.fillStyle(0xf1e5cf);g.fillTriangle(-51,-42,0,-100,51,-42);
    g.fillStyle(0x8b6045);g.fillRect(-12,-1,24,40);g.fillStyle(palette.warm);g.fillRect(-36,-26,17,21);g.fillRect(20,-26,17,21);
    g.fillStyle(0xeaf0e8);g.fillRect(-53,-47,106,6);g.fillStyle(0x26384a);g.fillRect(-18,-44,36,5);
    house.add(g);house.setDepth(depthFor(tile));this.worldLayer.add(house);
    this.worldLayer.add(this.add.text(p.x,p.y+52,label,{fontFamily:'Georgia',fontSize:'10px',color:'#405b50',fontStyle:'bold',letterSpacing:1}).setOrigin(.5).setDepth(depthFor(tile)+1));
  }

  private drawSanta(tile:GridPoint) {
    const p=gridToScreen(tile),santa=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x243b49,.2);g.fillEllipse(0,6,36,14);g.fillStyle(0x9e3f3c);g.fillRoundedRect(-13,-23,26,34,8);
    g.fillStyle(0xf0d4b7);g.fillCircle(0,-34,13);g.fillStyle(0xffffff);g.fillEllipse(0,-27,24,13);
    g.fillStyle(0xa9574c);g.fillTriangle(-16,-40,0,-60,16,-40);g.fillStyle(0xf1e5cf);g.fillEllipse(0,-42,34,7);
    g.fillStyle(0xffffff);g.fillCircle(-5,-35,2);g.fillCircle(5,-35,2);
    santa.add(g);santa.setDepth(depthFor(tile)+3);this.worldLayer.add(santa);
    this.worldLayer.add(this.add.text(p.x,p.y+18,'SANTA',{fontFamily:'Georgia',fontSize:'10px',color:'#405b50',letterSpacing:2}).setOrigin(.5).setDepth(depthFor(tile)+4));
  }

  private makePlayer() {
    const p=gridToScreen(this.playerTile),c=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x243b49,.2);g.fillEllipse(0,4,30,12);g.fillStyle(0x9e3f3c);g.fillRoundedRect(-10,-20,20,26,6);
    g.fillStyle(0xf0d4b7);g.fillCircle(0,-27,9);g.fillStyle(0xa9574c);g.fillTriangle(-11,-30,0,-45,11,-30);
    g.fillStyle(0xf1e5cf);g.fillEllipse(0,-31,24,5);g.fillStyle(0x26384a);g.fillCircle(-3,-27,1.2);g.fillCircle(3,-27,1.2);c.add(g);return c;
  }

  private spawnSnow() {
    const preset=weatherPresets[this.weatherMode];
    for(let i=0;i<preset.count;i++){
      const f=this.add.circle(Phaser.Math.Between(320,2050),Phaser.Math.Between(50,1080),Phaser.Math.Between(preset.minRadius,preset.maxRadius),0xffffff,preset.alpha);
      f.setData('speed',preset.speed*Phaser.Math.FloatBetween(.65,1.35));
      f.setData('wind',preset.wind*Phaser.Math.FloatBetween(-.7,.7));
      f.setDepth(3000);this.snow.push(f);
    }
  }

  private setWeather(mode:WeatherMode) {
    this.weatherMode=mode;this.snow.forEach(f=>f.destroy());this.snow=[];
    this.spawnSnow();this.game.events.emit('world:weather:changed',mode);
    const labels:Record<WeatherMode,string>={gentle:'Gentle snow is drifting through Evermore.',normal:'The village is wrapped in a soft snowfall.',storm:'A winter storm is sweeping across the village.'};
    this.game.events.emit('world:hint',labels[mode]);
  }

  private onWorldClick(pointer:Phaser.Input.Pointer) {
    if(this.mode!=='village')return;
    const point=this.cameras.main.getWorldPoint(pointer.x,pointer.y),tile=screenToGrid(point),destination={x:Math.round(tile.x),y:Math.round(tile.y)};
    this.path=findPath(this.playerTile,destination,blockedTiles);
    if(!this.path.length)this.game.events.emit('world:hint','There is no clear path to that spot.');
  }

  update(_time:number,delta:number) {
    if(this.mode!=='village')return;
    const dt=Math.min(delta/1000,.05);let dx=0,dy=0;
    if(this.cursors.left.isDown||this.keys.A.isDown){dx--;dy++;}
    if(this.cursors.right.isDown||this.keys.D.isDown){dx++;dy--;}
    if(this.cursors.up.isDown||this.keys.W.isDown){dx--;dy--;}
    if(this.cursors.down.isDown||this.keys.S.isDown){dx++;dy++;}
    if(dx||dy){this.path=[];const length=Math.hypot(dx,dy);this.moveBy(dx/length*SPEED*dt,dy/length*SPEED*dt);}
    else if(this.path.length){
      const waypoint=this.path[0],tx=waypoint.x-this.playerTile.x,ty=waypoint.y-this.playerTile.y,distance=Math.hypot(tx,ty);
      if(distance<.08){this.playerTile={...waypoint};const p=gridToScreen(this.playerTile);this.player.setPosition(p.x,p.y);this.player.setDepth(depthFor(this.playerTile)+2);this.path.shift();}
      else this.moveBy(tx/distance*SPEED*dt,ty/distance*SPEED*dt);
    }
    this.snow.forEach(f=>{f.y+=f.getData('speed')*dt;f.x+=f.getData('wind')*dt;if(f.y>1100){f.y=45;f.x=Phaser.Math.Between(320,2050);}});
    this.updateTrain(dt);
    this.dayNightClock+=dt;this.nightOverlay?.setAlpha(.05+(Math.sin(this.dayNightClock/55)+1)*.11);
    const hearth=landmarks.find(l=>l.id==='hearth')!;
    if(Phaser.Math.Distance.Between(this.playerTile.x,this.playerTile.y,hearth.tile.x,hearth.tile.y)<1.8)this.game.events.emit('world:hint','Press E to step inside The Hearth.');
    if(Phaser.Input.Keyboard.JustDown(this.keys.E))this.interact();
  }

  private moveBy(dx:number,dy:number) {
    const next={x:this.playerTile.x+dx,y:this.playerTile.y+dy},rounded={x:Math.round(next.x),y:Math.round(next.y)};
    if(tileKey(rounded)!==tileKey(this.playerTile)&&isBlocked(rounded,blockedTiles))return;
    this.playerTile=next;const p=gridToScreen(next);this.player.setPosition(p.x,p.y);this.player.setDepth(depthFor(next)+2);
  }

  private interact() {
    const nearest=landmarks.map(landmark=>({landmark,distance:Phaser.Math.Distance.Between(this.playerTile.x,this.playerTile.y,landmark.tile.x,landmark.tile.y)})).sort((a,b)=>a.distance-b.distance)[0];
    if(!nearest||nearest.distance>2.1){this.game.events.emit('world:hint','Wander closer to a landmark to discover it.');return;}
    const {landmark}=nearest;
    if(landmark.kind==='building'){this.enterInterior(landmark);return;}
    if(landmark.id==='santa'){this.game.events.emit('world:hint',landmark.subtitle);return;}
    this.game.events.emit('world:hint',landmark.subtitle);
  }

  private enterInterior(landmark:Landmark) {
    if(this.mode!=='village')return;
    this.returnTile={...this.playerTile};this.activeInterior=landmark;this.path=[];this.worldLayer.setVisible(false);
    if(landmark.id==='my-home'){const storage=getBrowserStorage();this.homeLayout=storage?loadHomeLayout(storage):{...DEFAULT_HOME,items:[]};}
    this.interiorLayer=this.add.container(0,0);
    const g=this.add.graphics();
    g.fillStyle(0x5a493e);g.fillRect(0,0,2200,1200);g.fillStyle(0xead8b9);g.fillRoundedRect(220,90,1760,980,20);
    g.fillStyle(0xd8c19c);g.fillRect(260,130,1680,90);g.lineStyle(5,0x9b7653,.7);g.strokeRoundedRect(220,90,1760,980,20);
    g.fillStyle(0x8b6045);g.fillRect(280,950,1640,22);
    if(landmark.id==='hearth'){
      g.fillStyle(0x6c4638);g.fillRoundedRect(800,300,600,520,20);g.fillStyle(0x352d2b);g.fillRoundedRect(890,390,420,360,12);
      g.fillStyle(0xffcf78,.5);g.fillEllipse(1100,710,310,220);g.fillStyle(0xffcf78);g.fillTriangle(990,770,1100,510,1210,770);
      g.fillStyle(0x416b55);g.fillRoundedRect(390,590,270,190,28);g.fillRoundedRect(1540,590,270,190,28);
      g.fillStyle(0xa9574c);g.fillEllipse(1100,900,660,110);
    }else if(landmark.id==='bakery'){
      g.fillStyle(0x9b7653);g.fillRoundedRect(470,520,1260,250,20);g.fillStyle(0x6d4937);g.fillRoundedRect(580,280,340,260,18);
      g.fillStyle(0x352d2b);g.fillRoundedRect(650,350,200,150,12);g.fillStyle(0xf5c77b);g.fillEllipse(1120,620,130,45);g.fillEllipse(1320,620,130,45);
      for(let i=0;i<7;i++){g.fillStyle(i%2?0xa9574c:0xd9b77b);g.fillCircle(1080+i*48,740,15);}
    }else if(landmark.id==='gifts'){
      for(let row=0;row<3;row++){g.fillStyle(0x76513d);g.fillRect(400,350+row*190,1400,24);for(let i=0;i<8;i++){g.fillStyle([0xa9574c,0x416b55,0xb98b52][(i+row)%3]);g.fillRoundedRect(450+i*160,270+row*190,90,75,8);g.fillStyle(0xf1e5cf);g.fillRect(490+i*160,270+row*190,10,75);}}
    }else if(landmark.id==='workshop'){
      g.fillStyle(0x76513d);g.fillRoundedRect(400,650,1400,130,12);for(let i=0;i<6;i++){g.fillStyle(i%2?0x9b7653:0x657a83);g.fillRoundedRect(470+i*210,400,150,210,10);g.fillStyle(0xf5c77b);g.fillCircle(545+i*210,470,28);}
      g.fillStyle(0xa9574c);g.fillRoundedRect(760,830,580,80,12);
    }else if(landmark.id==='station'){
      g.fillStyle(0x76513d);g.fillRoundedRect(420,570,1360,180,16);g.fillStyle(0x26384a);g.fillRoundedRect(720,260,760,220,16);
      g.fillStyle(0xf1e5cf);g.fillRect(790,320,620,100);this.interiorLayer.add(this.add.text(1100,365,'NEXT TRAIN: EVERMORE EXPRESS',{fontFamily:'Georgia',fontSize:'28px',color:'#405b50',letterSpacing:2}).setOrigin(.5));
      g.fillStyle(0x416b55);g.fillRoundedRect(520,800,320,100,18);g.fillRoundedRect(1360,800,320,100,18);
    }else if(landmark.id==='my-home'){
      g.fillStyle(0x9b7653);g.fillRoundedRect(470,760,1260,100,16);g.fillStyle(0x416b55);g.fillTriangle(1450,820,1560,430,1670,820);
      g.fillStyle(0xa9574c);g.fillRoundedRect(520,510,340,190,24);g.fillStyle(0xf5c77b);g.fillEllipse(1100,480,250,90);
    }else if(landmark.id==='santa-residence'){
      g.fillStyle(0x6c4638);g.fillRoundedRect(780,380,640,420,18);g.fillStyle(0xffcf78,.55);g.fillEllipse(1100,700,280,210);
      g.fillStyle(0xffcf78);g.fillTriangle(1000,760,1100,500,1200,760);g.fillStyle(0x416b55);g.fillTriangle(350,820,470,500,590,820);
      g.fillStyle(0xa9574c);g.fillRoundedRect(1450,650,300,180,22);
    }
    this.interiorLayer.add(g);
    if(landmark.id==='my-home')this.drawHomeFurniture();
    this.interiorLayer.add(this.add.text(1100,205,landmark.title,{fontFamily:'Georgia',fontSize:'42px',color:'#513b33',letterSpacing:6}).setOrigin(.5));
    this.interiorLayer.add(this.add.text(1100,1000,landmark.subtitle,{fontFamily:'Georgia',fontSize:'21px',color:'#70513f',fontStyle:'italic'}).setOrigin(.5));
    this.cameras.main.stopFollow();this.cameras.main.centerOn(1100,580);
    this.game.events.emit('world:interior-title',landmark.title);
    const footprint={id:'visit-'+landmark.id+'-'+Date.now(),title:landmark.title,detail:landmark.subtitle,createdAt:new Date().toISOString()};
    const storage=getBrowserStorage();if(storage)recordFootprint(storage,footprint);
    this.game.events.emit('world:footprint',footprint);
    this.setMode('interior',landmark.subtitle);
  }

  private addHomeFurniture(kindValue: string) {
    if(this.mode!=='interior'||this.activeInterior?.id!=='my-home'){this.game.events.emit('world:hint','Open My Home before adding furniture.');return;}
    const kinds: FurnitureKind[]=['armchair','table','tree','gift','bookshelf'];
    if(!kinds.includes(kindValue as FurnitureKind))return;
    const spots=[{x:2,y:2},{x:4,y:2},{x:6,y:2},{x:8,y:2},{x:2,y:4},{x:4,y:4},{x:6,y:4},{x:8,y:4},{x:2,y:6},{x:4,y:6},{x:6,y:6},{x:8,y:6}];
    const id='furniture-'+Date.now()+'-'+this.homeLayout.items.length;
    const spot=spots.find(point=>addFurniture(this.homeLayout,{id,kind:kindValue as FurnitureKind,...point})!==null);
    if(!spot){this.game.events.emit('world:hint','There is no more room for that furniture.');return;}
    const next=addFurniture(this.homeLayout,{id,kind:kindValue as FurnitureKind,...spot});
    if(!next)return;
    this.homeLayout=next;this.drawHomeFurniture();
    this.game.events.emit('world:hint','Placed a new piece. Save your room to keep the arrangement.');
  }

  private drawHomeFurniture() {
    this.homeFurniture.forEach(item=>item.destroy(true));this.homeFurniture=[];
    if(!this.interiorLayer)return;
    this.homeLayout.items.forEach(item=>{
      const x=390+item.x*145,y=350+item.y*82,object=this.add.container(x,y),g=this.add.graphics();
      if(item.kind==='armchair'){
        g.fillStyle(0x416b55);g.fillRoundedRect(-42,-25,84,62,15);g.fillStyle(0xead8b9);g.fillRoundedRect(-28,-17,56,35,10);g.fillStyle(0x684a35);g.fillRect(-34,30,8,12);g.fillRect(26,30,8,12);
      }else if(item.kind==='table'){
        g.fillStyle(0x76513d);g.fillRoundedRect(-48,-24,96,42,10);g.fillStyle(0x684a35);g.fillRect(-38,14,9,30);g.fillRect(29,14,9,30);g.fillStyle(palette.gold);g.fillCircle(0,-29,8);
      }else if(item.kind==='tree'){
        g.fillStyle(0x684a35);g.fillRect(-6,15,12,35);for(let i=0;i<3;i++){const w=18+i*12,top=-55+i*23;g.fillStyle(i%2?0x315747:0x416b55);g.fillTriangle(-w,top+40,0,top-12,w,top+40);}g.fillStyle(palette.gold);g.fillCircle(0,-68,6);
      }else if(item.kind==='gift'){
        g.fillStyle(0xa9574c);g.fillRoundedRect(-32,-24,64,52,7);g.fillStyle(0xf1e5cf);g.fillRect(-5,-24,10,52);g.fillStyle(palette.gold);g.fillRect(-32,-4,64,8);
      }else{
        g.fillStyle(0x76513d);g.fillRect(-40,-45,80,90);g.fillStyle(0xead8b9);for(let i=0;i<3;i++)g.fillRect(-32,-34+i*27,64,6);g.fillStyle(0xa9574c);g.fillRect(-22,-25,20,18);g.fillStyle(0x416b55);g.fillRect(6,2,20,18);
      }
      object.add(g);
      object.setInteractive(new Phaser.Geom.Rectangle(-52,-52,104,104),Phaser.Geom.Rectangle.Contains);
      this.input.setDraggable(object);
      object.on('drag',(_pointer:Phaser.Input.Pointer,dragX:number,dragY:number)=>object.setPosition(dragX,dragY));
      object.on('dragend',()=>{
        const x=Phaser.Math.Clamp(Math.round((object.x-390)/145),0,9),y=Phaser.Math.Clamp(Math.round((object.y-350)/82),0,7);
        const current=this.homeLayout.items.find(entry=>entry.id===item.id);
        if(!current)return;
        const moved={...current,x,y};
        const remaining={version:1 as const,items:this.homeLayout.items.filter(entry=>entry.id!==item.id)};
        if(canPlaceFurniture(remaining,moved)){this.homeLayout={version:1,items:[...remaining.items,moved]};this.game.events.emit('world:hint','Furniture moved. Save your room to keep the arrangement.');}
        else this.game.events.emit('world:hint','That spot is already occupied. The furniture was returned.');
        this.drawHomeFurniture();
      });
      this.interiorLayer!.add(object);this.homeFurniture.push(object);
    });
  }

  private saveHomeFurniture() {
    if(this.mode!=='interior'||this.activeInterior?.id!=='my-home'){this.game.events.emit('world:hint','Open My Home before saving your room.');return;}
    const storage=getBrowserStorage();
    if(!storage){this.game.events.emit('world:hint','Browser storage is unavailable; this layout cannot be saved.');return;}
    saveHomeLayout(storage,this.homeLayout);
    const footprint={id:'home-saved-'+Date.now(),title:'MY HOME',detail:'Saved a new room arrangement.',createdAt:new Date().toISOString()};
    recordFootprint(storage,footprint);this.game.events.emit('world:footprint',footprint);
    this.game.events.emit('world:hint','Your home arrangement has been saved on this device.');
  }

  private exitInterior() {
    if(this.mode!=='interior')return;
    this.interiorLayer?.destroy(true);this.interiorLayer=undefined;this.homeFurniture=[];this.activeInterior=undefined;this.worldLayer.setVisible(true);
    this.playerTile={...this.returnTile};const p=gridToScreen(this.playerTile);this.player.setPosition(p.x,p.y);this.player.setDepth(depthFor(this.playerTile)+2);
    this.cameras.main.startFollow(this.player,true,.08,.08);this.setMode('village','Back beneath the falling snow.');
  }
}
