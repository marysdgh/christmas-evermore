import Phaser from 'phaser';
import { palette, world } from '../config/palette';

type Mode = 'globe' | 'village' | 'interior';
type Snowflake = { shape: Phaser.GameObjects.Arc; speed: number; drift: number };

export class VillageScene extends Phaser.Scene {
  private mode: Mode = 'globe';
  private player!: Phaser.GameObjects.Container;
  private playerBody!: Phaser.GameObjects.Arc;
  private worldLayer!: Phaser.GameObjects.Container;
  private snow: Snowflake[] = [];
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private destination: Phaser.Math.Vector2 | null = null;
  private obstacles: Phaser.Geom.Rectangle[] = [];
  private hintText?: Phaser.GameObjects.Text;
  private globe!: Phaser.GameObjects.Container;
  private enterZone!: Phaser.GameObjects.Zone;
  private lastHint = '';

  constructor() { super('VillageScene'); }

  create() {
    this.cameras.main.setBackgroundColor(palette.ink);
    this.drawGlobe();
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,E') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.onPointer(pointer));
    this.game.events.on('world:enter', this.enterVillage, this);
    this.game.events.on('world:exit', this.exitInterior, this);
    this.game.events.on('world:home', this.returnToGlobe, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off('world:enter', this.enterVillage, this);
      this.game.events.off('world:exit', this.exitInterior, this);
      this.game.events.off('world:home', this.returnToGlobe, this);
    });
  }

  private setMode(mode: Mode) {
    this.mode = mode;
    this.game.events.emit('world:mode', mode);
  }

  private say(message: string) {
    if (message !== this.lastHint) { this.lastHint = message; this.game.events.emit('world:hint', message); }
  }

  private drawGlobe() {
    this.globe = this.add.container(0, 0).setDepth(20);
    const cx = this.scale.width * 0.68;
    const cy = this.scale.height * 0.52;
    const size = Math.min(this.scale.width * 0.31, this.scale.height * 0.43, 285);
    const g = this.add.graphics();
    g.fillStyle(0x0b1722, 0.25); g.fillEllipse(cx, cy + size * 1.03, size * 2.0, size * 0.34);
    g.fillStyle(0x5b3e31); g.fillRoundedRect(cx - size * .72, cy + size * .72, size * 1.44, size * .52, 28);
    g.lineStyle(5, palette.gold, 0.9); g.strokeRoundedRect(cx - size * .72, cy + size * .72, size * 1.44, size * .52, 28);
    g.fillStyle(0x9a6b45); g.fillEllipse(cx, cy + size * .76, size * 1.48, size * .24);
    g.fillStyle(0xc8e6e9, 0.11); g.fillCircle(cx, cy, size);
    g.lineStyle(5, 0xd8eff0, 0.72); g.strokeCircle(cx, cy, size);
    g.lineStyle(2, 0xffffff, 0.36); g.strokeArc(cx - size * .08, cy - size * .07, size * 1.72, size * 1.72, 3.8, 5.2, false);
    g.fillStyle(palette.snow, 0.95); g.fillEllipse(cx, cy + size * .48, size * 1.55, size * .38);
    this.globe.add(g);
    this.drawMiniature(cx, cy, size);
    const plaque = this.add.text(cx, cy + size * .99, 'CHRISTMAS  EVERMORE', { fontFamily: 'Georgia', fontSize: Math.max(10, size * .065) + 'px', color: '#f5d9a1', letterSpacing: 2 }).setOrigin(.5);
    this.globe.add(plaque);
    this.enterZone = this.add.zone(cx, cy, size * 2.2, size * 2.2).setInteractive({ useHandCursor: true });
    this.enterZone.on('pointerover', () => this.say('The snow is swirling. Your story is waiting.'));
    this.enterZone.on('pointerout', () => this.say('A little world is waiting inside.'));
    this.globe.setAlpha(1);
    this.cameras.main.setZoom(1);
    this.say('A little world is waiting inside.');
  }

  private drawMiniature(cx: number, cy: number, size: number) {
    const g = this.add.graphics();
    const s = size / 240;
    const house = (x: number, y: number, scale: number, color: number) => {
      g.fillStyle(0x314454); g.fillRect(x - 20 * scale, y - 2 * scale, 40 * scale, 28 * scale);
      g.fillStyle(color); g.fillTriangle(x - 26 * scale, y, x, y - 24 * scale, x + 26 * scale, y);
      g.fillStyle(0xf8e8d2); g.fillRect(x - 12 * scale, y + 6 * scale, 8 * scale, 10 * scale); g.fillRect(x + 5 * scale, y + 6 * scale, 8 * scale, 10 * scale);
      g.fillStyle(palette.warm, .8); g.fillRect(x - 11 * scale, y + 7 * scale, 6 * scale, 8 * scale);
    };
    house(cx - 65 * s, cy + 10 * s, s * .9, palette.cranberry);
    house(cx + 68 * s, cy + 4 * s, s, palette.evergreen);
    g.fillStyle(0x2d5948); g.fillTriangle(cx - 35 * s, cy + 34 * s, cx, cy - 75 * s, cx + 35 * s, cy + 34 * s);
    g.fillStyle(0x416f58); g.fillTriangle(cx - 29 * s, cy + 8 * s, cx, cy - 62 * s, cx + 29 * s, cy + 8 * s);
    g.fillStyle(palette.gold); g.fillCircle(cx, cy - 73 * s, 5 * s);
    for (let i = 0; i < 12; i++) { const a = i * 2.4; g.fillStyle(i % 2 ? palette.warm : palette.cranberry); g.fillCircle(cx + Math.cos(a) * 22 * s, cy - 5 * s + Math.sin(a) * 39 * s, 3 * s); }
    g.fillStyle(0xe6f4f3, .2); g.fillCircle(cx - size * .28, cy - size * .35, size * .11);
    this.globe.add(g);
    for (let i = 0; i < 35; i++) {
      const flake = this.add.circle(cx + Phaser.Math.Between(-size * .72, size * .72), cy + Phaser.Math.Between(-size * .75, size * .7), Phaser.Math.Between(1, 3), 0xffffff, Phaser.Math.FloatBetween(.35, .9));
      this.globe.add(flake);
      this.tweens.add({ targets: flake, y: flake.y + Phaser.Math.Between(20, 70), x: flake.x + Phaser.Math.Between(-12, 12), duration: Phaser.Math.Between(1800, 4200), repeat: -1, yoyo: true });
    }
  }

  private enterVillage() {
    if (this.mode !== 'globe') return;
    this.tweens.add({ targets: this.globe, scale: 2.8, alpha: 0, duration: 1100, ease: 'Cubic.in', onComplete: () => {
      this.globe.destroy(); this.enterZone.destroy(); this.createVillage();
    }});
  }

  private createVillage() {
    this.worldLayer = this.add.container(0, 0);
    const g = this.add.graphics();
    g.fillStyle(0x203d4b); g.fillRect(0, 0, world.width, world.height);
    // Snowy ground and winding village lanes.
    g.fillStyle(0xe5e8dc); g.fillEllipse(900, 620, 1500, 940);
    g.fillStyle(0xc7d7d6, .35); g.fillEllipse(900, 630, 1330, 810);
    g.lineStyle(82, 0xb4c8c8, 1); g.lineBetween(900, 1000, 900, 770); g.lineBetween(900, 770, 690, 590); g.lineBetween(900, 770, 1130, 590);
    g.lineStyle(68, 0xf1e5cf, 1); g.lineBetween(900, 1000, 900, 770); g.lineBetween(900, 770, 690, 590); g.lineBetween(900, 770, 1130, 590);
    this.worldLayer.add(g);
    this.drawTree(900, 625, 1.45);
    this.drawHouse(1120, 440, 'THE HEARTH', palette.cranberry, true);
    this.drawHouse(610, 540, 'BAKERY', 0x9b7653, false);
    this.drawHouse(1250, 760, 'GIFT SHOP', palette.evergreen, false);
    this.drawHouse(500, 830, 'WORKSHOP', 0x657a83, false);
    this.drawForest(250, 300); this.drawForest(1460, 300); this.drawForest(1470, 970); this.drawForest(280, 1040);
    this.drawLamp(760, 760); this.drawLamp(1035, 760); this.drawLamp(1000, 470); this.drawLamp(700, 500);
    this.obstacles = [
      new Phaser.Geom.Rectangle(1060, 385, 120, 115),
      new Phaser.Geom.Rectangle(550, 495, 120, 105),
      new Phaser.Geom.Rectangle(1190, 715, 120, 105),
      new Phaser.Geom.Rectangle(440, 785, 120, 105),
    ];
    this.player = this.makePlayer(world.spawn.x, world.spawn.y);
    this.worldLayer.add(this.player);
    this.createSnow();
    this.cameras.main.setBounds(0, 0, world.width, world.height);
    this.cameras.main.startFollow(this.player, true, .08, .08);
    this.cameras.main.setZoom(Math.min(this.scale.width / 1050, this.scale.height / 760, 1));
    this.setMode('village');
    this.say('Welcome to Evermore. Follow the lantern-lit paths.');
    this.tweens.add({ targets: this.worldLayer, alpha: { from: 0, to: 1 }, duration: 650 });
  }

  private drawTree(x: number, y: number, scale: number) {
    const g = this.add.graphics();
    g.fillStyle(0x536a6b, .3); g.fillEllipse(x, y + 95 * scale, 145 * scale, 38 * scale);
    g.fillStyle(0x684a35); g.fillRect(x - 13 * scale, y + 32 * scale, 26 * scale, 75 * scale);
    for (let i = 0; i < 4; i++) {
      const yy = y - 100 * scale + i * 53 * scale, w = (54 + i * 15) * scale;
      g.fillStyle(i % 2 ? 0x315747 : 0x3e6a55);
      g.fillTriangle(x - w, yy + 70 * scale, x, yy - 25 * scale, x + w, yy + 70 * scale);
      g.fillStyle(0xeaf0e8, .9);
      g.fillTriangle(x - w * .75, yy + 13 * scale, x, yy - 25 * scale, x + w * .75, yy + 13 * scale);
    }
    for (let i = 0; i < 34; i++) {
      const yy = y - 105 * scale + (i % 9) * 24 * scale;
      const xx = x + Math.sin(i * 12.2) * (22 + (i % 4) * 12) * scale;
      g.fillStyle(i % 4 === 0 ? palette.cranberry : palette.warm); g.fillCircle(xx, yy, (3 + i % 3) * scale);
    }
    g.fillStyle(palette.gold); g.fillPoints([{x, y:y-145*scale},{x:x+10*scale,y:y-126*scale},{x:x+29*scale,y:y-123*scale},{x:x+14*scale,y:y-110*scale},{x:x+18*scale,y:y-91*scale},{x,y:y-102*scale},{x:x-18*scale,y:y-91*scale},{x:x-14*scale,y:y-110*scale},{x:x-29*scale,y:y-123*scale},{x:x-10*scale,y:y-126*scale}], true);
    this.worldLayer.add(g);
    const label = this.add.text(x, y + 135 * scale, 'THE WISHING TREE', { fontFamily: 'Georgia', fontSize: '13px', color: '#526b68', letterSpacing: 2 }).setOrigin(.5);
    this.worldLayer.add(label);
  }

  private drawHouse(x: number, y: number, name: string, color: number, large: boolean) {
    const s = large ? 1.25 : 1;
    const g = this.add.graphics();
    g.fillStyle(0x6d7f7d, .25); g.fillEllipse(x, y + 105 * s, 175 * s, 38 * s);
    g.fillStyle(color); g.fillRect(x - 65 * s, y, 130 * s, 92 * s);
    g.fillStyle(0x26384a); g.fillTriangle(x - 83 * s, y + 4 * s, x, y - 74 * s, x + 83 * s, y + 4 * s);
    g.fillStyle(0xf1e5cf); g.fillTriangle(x - 69 * s, y - 2 * s, x, y - 65 * s, x + 69 * s, y - 2 * s);
    g.fillStyle(0x8b6045); g.fillRect(x - 16 * s, y + 40 * s, 32 * s, 52 * s);
    g.fillStyle(palette.warm); g.fillRect(x - 49 * s, y + 23 * s, 22 * s, 27 * s); g.fillRect(x + 27 * s, y + 23 * s, 22 * s, 27 * s);
    g.lineStyle(3, 0x714e37); g.strokeRect(x - 49 * s, y + 23 * s, 22 * s, 27 * s); g.strokeRect(x + 27 * s, y + 23 * s, 22 * s, 27 * s);
    g.fillStyle(0xe7eeea); g.fillRect(x + 39 * s, y - 76 * s, 15 * s, 37 * s);
    this.worldLayer.add(g);
    const tag = this.add.text(x, y + 119 * s, name, { fontFamily: 'Georgia', fontSize: large ? '17px' : '14px', color: '#405b50', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(.5);
    this.worldLayer.add(tag);
  }

  private drawForest(x: number, y: number) {
    for (let i = 0; i < 5; i++) {
      const xx = x + i * 42, yy = y + (i % 2) * 34;
      const g = this.add.graphics();
      g.fillStyle(0x315747); g.fillTriangle(xx - 31, yy + 48, xx, yy - 48, xx + 31, yy + 48);
      g.fillStyle(0xf1e5cf); g.fillTriangle(xx - 22, yy + 13, xx, yy - 48, xx + 22, yy + 13);
      g.fillStyle(0x684a35); g.fillRect(xx - 5, yy + 40, 10, 23);
      this.worldLayer.add(g);
    }
  }

  private drawLamp(x: number, y: number) {
    const g = this.add.graphics();
    g.fillStyle(0x3c4b4d); g.fillRect(x - 3, y - 37, 6, 48); g.fillStyle(palette.warm, .24); g.fillCircle(x, y - 30, 25);
    g.fillStyle(palette.warm); g.fillRoundedRect(x - 7, y - 43, 14, 18, 4); g.fillStyle(0x3c4b4d); g.fillRect(x - 12, y - 47, 24, 4);
    this.worldLayer.add(g);
  }

  private makePlayer(x: number, y: number) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x243b49, .24); g.fillEllipse(0, 17, 40, 15);
    g.fillStyle(0x9e3f3c); g.fillRoundedRect(-13, -9, 26, 29, 8);
    g.fillStyle(0xf0d4b7); g.fillCircle(0, -17, 11);
    g.fillStyle(0xa9574c); g.fillTriangle(-14, -23, 0, -43, 14, -23);
    g.fillStyle(0xf1e5cf); g.fillEllipse(0, -23, 31, 7);
    g.fillStyle(0x26384a); g.fillCircle(-4, -18, 1.5); g.fillCircle(4, -18, 1.5);
    c.add(g); c.setDepth(y);
    this.playerBody = this.add.circle(x, y, world.playerRadius, 0xffffff, 0);
    return c;
  }

  private createSnow() {
    for (let i = 0; i < 95; i++) {
      const shape = this.add.circle(Phaser.Math.Between(0, world.width), Phaser.Math.Between(0, world.height), Phaser.Math.Between(1, 3), 0xffffff, Phaser.Math.FloatBetween(.25, .75));
      shape.setDepth(2000); this.snow.push({ shape, speed: Phaser.Math.Between(18, 55), drift: Phaser.Math.FloatBetween(-12, 12) });
    }
  }

  private onPointer(pointer: Phaser.Input.Pointer) {
    if (this.mode !== 'village') return;
    const p = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const hearth = world.hearth;
    if (Phaser.Math.Distance.Between(p.x, p.y, hearth.x, hearth.y) < hearth.radius) {
      this.destination = new Phaser.Math.Vector2(hearth.x, hearth.y + 105);
      this.say('The Hearth — a warm light glows behind the door.');
      return;
    }
    if (p.x > 0 && p.y > 0 && p.x < world.width && p.y < world.height) {
      this.destination = new Phaser.Math.Vector2(p.x, p.y);
      this.say('Following your footsteps…');
    }
  }

  private updatePlayer(delta: number) {
    if (this.mode !== 'village') return;
    const dt = delta / 1000;
    let dx = 0, dy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1;
    if (dx || dy) {
      this.destination = null;
      const length = Math.hypot(dx, dy); dx /= length; dy /= length;
    } else if (this.destination) {
      dx = this.destination.x - this.player.x; dy = this.destination.y - this.player.y;
      const length = Math.hypot(dx, dy);
      if (length < 8) { this.destination = null; dx = 0; dy = 0; }
      else { dx /= length; dy /= length; }
    }
    const nx = Phaser.Math.Clamp(this.player.x + dx * world.playerSpeed * dt, 35, world.width - 35);
    const ny = Phaser.Math.Clamp(this.player.y + dy * world.playerSpeed * dt, 35, world.height - 35);
    const blocked = this.obstacles.some(r => Phaser.Geom.Rectangle.Contains(r, nx, ny));
    if (!blocked) { this.player.setPosition(nx, ny); this.player.setDepth(ny); }
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.tryInteract();
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, world.hearth.x, world.hearth.y + 105);
    if (distance < 95) this.say('Press E to step inside The Hearth.');
  }

  private tryInteract() {
    if (this.mode !== 'village') return;
    const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, world.hearth.x, world.hearth.y + 105);
    if (d < 120) this.enterInterior();
    else this.say('There is more to discover along the snowy paths.');
  }

  private enterInterior() {
    this.destination = null;
    this.tweens.add({ targets: this.player, alpha: 0, duration: 240, onComplete: () => {
      this.worldLayer.setVisible(false);
      this.cameras.main.stopFollow();
      this.drawInterior();
    }});
  }

  private drawInterior() {
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0x493b36); g.fillRect(0, 0, world.width, world.height);
    g.fillStyle(0x795b48); g.fillRect(180, 130, 1440, 900);
    g.fillStyle(0xead8b9); g.fillRect(220, 170, 1360, 820);
    g.fillStyle(0x513b33); g.fillRect(180, 130, 1440, 45);
    // Fireplace and mantel.
    g.fillStyle(0x6c4638); g.fillRoundedRect(700, 320, 390, 430, 18);
    g.fillStyle(0x352d2b); g.fillRoundedRect(760, 390, 270, 320, 14);
    g.fillStyle(0xf5a34d, .35); g.fillEllipse(895, 640, 210, 170);
    g.fillStyle(0xffcf78); g.fillTriangle(820, 680, 885, 490, 935, 680); g.fillTriangle(880, 680, 960, 535, 1000, 680);
    g.fillStyle(0x8e674e); g.fillRect(650, 310, 490, 35);
    // Rug, armchairs, shelves, garlands.
    g.fillStyle(0xa9574c); g.fillEllipse(900, 840, 620, 160);
    g.fillStyle(0x3f6655); g.fillRoundedRect(370, 570, 210, 180, 28); g.fillRoundedRect(1220, 570, 210, 180, 28);
    g.fillStyle(0xf1e5cf); g.fillRect(405, 605, 140, 80); g.fillRect(1255, 605, 140, 80);
    g.lineStyle(12, 0x405b50); g.lineBetween(310, 260, 1490, 260);
    for (let i = 0; i < 22; i++) { g.fillStyle(i % 2 ? palette.cranberry : palette.gold); g.fillCircle(340 + i * 54, 260 + Math.sin(i * .6) * 15, 9); }
    this.add.text(900, 220, 'THE HEARTH', { fontFamily: 'Georgia', fontSize: '42px', color: '#513b33', letterSpacing: 8 }).setOrigin(.5).setDepth(6);
    this.add.text(900, 930, 'A fire is always burning here.', { fontFamily: 'Georgia', fontSize: '23px', color: '#70513f', fontStyle: 'italic' }).setOrigin(.5).setDepth(6);
    this.setMode('interior');
    this.say('Welcome in. The fire is warm, and there is time to rest.');
  }

  private exitInterior() {
    if (this.mode !== 'interior') return;
    this.children.list.filter(o => o.depth === 5 || o.depth === 6).forEach(o => o.destroy());
    this.worldLayer.setVisible(true);
    this.player.setAlpha(1);
    this.player.setPosition(world.hearth.x, world.hearth.y + 130);
    this.player.setDepth(this.player.y);
    this.cameras.main.startFollow(this.player, true, .08, .08);
    this.setMode('village');
    this.say('Back beneath the falling snow.');
  }

  private returnToGlobe() {
    // The globe is a deliberate restart, not a fake in-world portal.
    this.scene.restart();
  }

  update(_time: number, delta: number) {
    this.updatePlayer(delta);
    if (this.mode === 'village') {
      for (const flake of this.snow) {
        flake.shape.y += flake.speed * delta / 1000;
        flake.shape.x += flake.drift * delta / 1000;
        if (flake.shape.y > world.height) { flake.shape.y = -5; flake.shape.x = Phaser.Math.Between(0, world.width); }
      }
    }
  }
}