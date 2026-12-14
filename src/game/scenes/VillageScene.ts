import Phaser from 'phaser';
import { palette } from '../config/palette';
import { blockedTiles, landmarks } from '../world/landmarks';
import { findPath } from '../world/pathfinding';
import { depthFor, gridToScreen, isBlocked, MAP_HEIGHT, MAP_WIDTH, screenToGrid, tileKey, type GridPoint } from '../world/isometric';

type Mode = 'globe' | 'village' | 'interior';
const SPAWN: GridPoint = { x: 8, y: 10 };
const SPEED = 3.2;

export class VillageScene extends Phaser.Scene {
  private mode: Mode = 'globe';
  private globe!: Phaser.GameObjects.Container;
  private worldLayer!: Phaser.GameObjects.Container;
  private interiorLayer?: Phaser.GameObjects.Container;
  private player!: Phaser.GameObjects.Container;
  private playerTile: GridPoint = { ...SPAWN };
  private path: GridPoint[] = [];
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private snow: Phaser.GameObjects.Arc[] = [];
  private readonly enterHandler = () => this.enterVillage();
  private readonly exitHandler = () => this.exitInterior();
  private readonly homeHandler = () => this.scene.restart();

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
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
  }

  private cleanup() {
    this.input.off('pointerdown', this.onWorldClick, this);
    this.game.events.off('world:enter', this.enterHandler);
    this.game.events.off('world:exit', this.exitHandler);
    this.game.events.off('world:home', this.homeHandler);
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
      const c=gridToScreen({x,y}),points=[new Phaser.Math.Vector2(c.x,c.y-24),new Phaser.Math.Vector2(c.x+48,c.y),new Phaser.Math.Vector2(c.x,c.y+24),new Phaser.Math.Vector2(c.x-48,c.y)];
      ground.fillStyle(shades[(x*7+y*11)%4],1);ground.fillPoints(points,true);ground.lineStyle(1,0xb9c9c4,.35);ground.strokePoints(points,true);
    }
    this.worldLayer.add(ground);this.drawRoads();this.drawWishingTree();
    landmarks.forEach(l=>this.drawHouse(l.tile,l.title,l.color));
    this.playerTile={...SPAWN};this.player=this.makePlayer();this.worldLayer.add(this.player);this.player.setDepth(depthFor(this.playerTile));
    this.spawnSnow();this.cameras.main.setBounds(110,60,1580,900);this.cameras.main.setZoom(Math.min(this.scale.width/1120,this.scale.height/700,1));this.cameras.main.centerOn(900,520);this.cameras.main.startFollow(this.player,true,.08,.08);
    this.setMode('village','Explore Evermore. Use WASD or click a snowy tile to wander.');
  }

  private drawRoads() {
    const g=this.add.graphics();
    const paths:GridPoint[][]=[
      [{x:8,y:10},{x:8,y:8},{x:8,y:6},{x:9,y:5},{x:10,y:4}],
      [{x:8,y:7},{x:7,y:6},{x:6,y:5},{x:5,y:4}],
      [{x:8,y:9},{x:9,y:10},{x:10,y:10},{x:11,y:9}],
      [{x:7,y:9},{x:6,y:9},{x:5,y:9},{x:4,y:9}],
    ];
    paths.forEach(path=>{const p=path.map(gridToScreen);g.lineStyle(25,0xc3d0cb,1);g.beginPath();g.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>g.lineTo(v.x,v.y));g.strokePath();g.lineStyle(17,0xf6f0df,1);g.beginPath();g.moveTo(p[0].x,p[0].y);p.slice(1).forEach(v=>g.lineTo(v.x,v.y));g.strokePath();});
    this.worldLayer.add(g);
  }

  private drawWishingTree() {
    const tile={x:8,y:6},p=gridToScreen(tile),tree=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x684a35);g.fillRect(-7,2,14,54);
    for(let i=0;i<4;i++){const top=-94+i*34,w=24+i*12;g.fillStyle(i%2?0x315747:0x416b55);g.fillTriangle(-w,top+50,0,top-22,w,top+50);g.fillStyle(0xeaf0e8);g.fillTriangle(-w*.72,top+5,0,top-22,w*.72,top+5);}
    g.fillStyle(palette.gold);g.fillCircle(0,-120,8);tree.add(g);tree.setDepth(depthFor(tile)+5);this.worldLayer.add(tree);
    this.worldLayer.add(this.add.text(p.x,p.y+74,'THE WISHING TREE',{fontFamily:'Georgia',fontSize:'12px',color:'#405b50',letterSpacing:2}).setOrigin(.5).setDepth(depthFor(tile)+6));
  }

  private drawHouse(tile:GridPoint,label:string,color:number) {
    const p=gridToScreen(tile),house=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x000000,.12);g.fillEllipse(0,26,132,32);g.fillStyle(color);g.fillRect(-48,-42,96,78);
    g.fillStyle(0x26384a);g.fillTriangle(-60,-38,0,-105,60,-38);g.fillStyle(0xf1e5cf);g.fillTriangle(-48,-40,0,-94,48,-40);
    g.fillStyle(0x8b6045);g.fillRect(-11,0,22,38);g.fillStyle(palette.warm);g.fillRect(-35,-24,16,20);g.fillRect(19,-24,16,20);g.fillStyle(0xeaf0e8);g.fillRect(-50,-45,100,5);
    house.add(g);house.setDepth(depthFor(tile));this.worldLayer.add(house);
    this.worldLayer.add(this.add.text(p.x,p.y+46,label,{fontFamily:'Georgia',fontSize:'11px',color:'#405b50',fontStyle:'bold',letterSpacing:1}).setOrigin(.5).setDepth(depthFor(tile)+1));
  }

  private makePlayer() {
    const p=gridToScreen(this.playerTile),c=this.add.container(p.x,p.y),g=this.add.graphics();
    g.fillStyle(0x243b49,.2);g.fillEllipse(0,4,30,12);g.fillStyle(0x9e3f3c);g.fillRoundedRect(-10,-20,20,26,6);
    g.fillStyle(0xf0d4b7);g.fillCircle(0,-27,9);g.fillStyle(0xa9574c);g.fillTriangle(-11,-30,0,-45,11,-30);
    g.fillStyle(0xf1e5cf);g.fillEllipse(0,-31,24,5);g.fillStyle(0x26384a);g.fillCircle(-3,-27,1.2);g.fillCircle(3,-27,1.2);c.add(g);return c;
  }

  private spawnSnow() {
    for(let i=0;i<75;i++){const f=this.add.circle(Phaser.Math.Between(120,1680),Phaser.Math.Between(70,960),Phaser.Math.Between(1,2),0xffffff,Phaser.Math.FloatBetween(.25,.75));f.setDepth(3000);this.snow.push(f);}
  }

  private onWorldClick(pointer: Phaser.Input.Pointer) {
    if (this.mode !== 'village') return;
    const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const tile = screenToGrid(point);
    const destination = { x: Math.round(tile.x), y: Math.round(tile.y) };
    this.path = findPath(this.playerTile, destination, blockedTiles);
    if (!this.path.length) {
      this.game.events.emit('world:hint', 'There is no clear path to that spot.');
    }
  }

  update(_time: number, delta: number) {
    if (this.mode !== 'village') return;
    const dt = Math.min(delta / 1000, 0.05);
    let dx = 0;
    let dy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) { dx -= 1; dy += 1; }
    if (this.cursors.right.isDown || this.keys.D.isDown) { dx += 1; dy -= 1; }
    if (this.cursors.up.isDown || this.keys.W.isDown) { dx -= 1; dy -= 1; }
    if (this.cursors.down.isDown || this.keys.S.isDown) { dx += 1; dy += 1; }

    if (dx || dy) {
      this.path = [];
      const length = Math.hypot(dx, dy);
      this.moveBy((dx / length) * SPEED * dt, (dy / length) * SPEED * dt);
    } else if (this.path.length) {
      const waypoint = this.path[0];
      const tx = waypoint.x - this.playerTile.x;
      const ty = waypoint.y - this.playerTile.y;
      const distance = Math.hypot(tx, ty);
      if (distance < 0.08) {
        this.playerTile = { ...waypoint };
        const point = gridToScreen(this.playerTile);
        this.player.setPosition(point.x, point.y);
        this.player.setDepth(depthFor(this.playerTile) + 2);
        this.path.shift();
      } else {
        this.moveBy((tx / distance) * SPEED * dt, (ty / distance) * SPEED * dt);
      }
    }

    this.snow.forEach((flake) => {
      flake.y += 24 * dt;
      flake.x += Math.sin(flake.y * 0.01) * 5 * dt;
      if (flake.y > 990) { flake.y = 55; flake.x = Phaser.Math.Between(120, 1680); }
    });

    const hearth = landmarks[0].tile;
    const nearHearth = Phaser.Math.Distance.Between(this.playerTile.x, this.playerTile.y, hearth.x, hearth.y) < 1.8;
    if (nearHearth) this.game.events.emit('world:hint', 'Press E to step inside The Hearth.');
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.interact();
  }

  private moveBy(dx:number,dy:number) {
    const next={x:this.playerTile.x+dx,y:this.playerTile.y+dy},rounded={x:Math.round(next.x),y:Math.round(next.y)};
    if(tileKey(rounded)!==tileKey(this.playerTile)&&isBlocked(rounded,blockedTiles))return;
    this.playerTile=next;const p=gridToScreen(next);this.player.setPosition(p.x,p.y);this.player.setDepth(depthFor(next)+2);
  }

  private interact() {
    const nearest=landmarks.map(l=>({landmark:l,distance:Phaser.Math.Distance.Between(this.playerTile.x,this.playerTile.y,l.tile.x,l.tile.y)})).sort((a,b)=>a.distance-b.distance)[0];
    if(!nearest||nearest.distance>1.8){this.game.events.emit('world:hint','Wander closer to a village building to explore it.');return;}
    if(nearest.landmark.id==='hearth')this.enterInterior();else this.game.events.emit('world:hint',nearest.landmark.subtitle);
  }

  private enterInterior() {
    if(this.mode!=='village')return;this.path=[];this.worldLayer.setVisible(false);this.interiorLayer=this.add.container(0,0);
    const g=this.add.graphics();g.fillStyle(0xead8b9);g.fillRoundedRect(120,70,1560,900,18);g.fillStyle(0x6c4638);g.fillRoundedRect(620,250,560,500,18);
    g.fillStyle(0x352d2b);g.fillRoundedRect(700,330,400,360,12);g.fillStyle(0xffcf78,.42);g.fillEllipse(900,625,300,240);
    g.fillStyle(0xffcf78);g.fillTriangle(790,675,900,430,1000,675);g.fillStyle(0xa9574c);g.fillEllipse(900,820,650,140);
    g.fillStyle(0x416b55);g.fillRoundedRect(260,550,210,170,24);g.fillRoundedRect(1330,550,210,170,24);this.interiorLayer.add(g);
    this.interiorLayer.add(this.add.text(900,160,'THE HEARTH',{fontFamily:'Georgia',fontSize:'42px',color:'#513b33',letterSpacing:8}).setOrigin(.5));
    this.interiorLayer.add(this.add.text(900,900,'A fire is always burning here.',{fontFamily:'Georgia',fontSize:'22px',color:'#70513f',fontStyle:'italic'}).setOrigin(.5));
    this.cameras.main.stopFollow();this.cameras.main.centerOn(900,520);this.setMode('interior','Welcome in. The fire is warm, and there is time to rest.');
  }

  private exitInterior() {
    if(this.mode!=='interior')return;this.interiorLayer?.destroy(true);this.interiorLayer=undefined;this.worldLayer.setVisible(true);
    this.playerTile={x:11,y:5.5};const p=gridToScreen(this.playerTile);this.player.setPosition(p.x,p.y);this.player.setDepth(depthFor(this.playerTile)+2);
    this.cameras.main.startFollow(this.player,true,.08,.08);this.setMode('village','Back beneath the falling snow.');
  }
}
