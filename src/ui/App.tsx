import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { VillageScene } from '../game/scenes/VillageScene';
import {
  addGift, DEFAULT_SETTINGS, getBrowserStorage, loadFootprints, loadGifts, loadGuestSettings,
  openGift, recordFootprint, saveGuestSettings, type Footprint, type GuestGift,
} from '../game/personal/guest-data';
import type { WeatherMode } from '../game/world/weather';

type GameMode = 'globe' | 'village' | 'interior';
type Panel = 'footprints' | 'gifts' | null;

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const [mode, setMode] = useState<GameMode>('globe');
  const [hint, setHint] = useState('A little world is waiting inside.');
  const [interiorTitle, setInteriorTitle] = useState('THE HEARTH');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>(() => {
    const storage = getBrowserStorage();
    return storage ? loadGuestSettings(storage).weather : DEFAULT_SETTINGS.weather;
  });
  const weatherRef = useRef(weatherMode);
  weatherRef.current = weatherMode;
  const [footprints, setFootprints] = useState<Footprint[]>(() => {
    const storage = getBrowserStorage();
    return storage ? loadFootprints(storage) : [];
  });
  const [gifts, setGifts] = useState<GuestGift[]>(() => {
    const storage = getBrowserStorage();
    return storage ? loadGifts(storage) : [];
  });
  const [panel, setPanel] = useState<Panel>(null);

  useEffect(() => {
    if (!hostRef.current || gameRef.current) return;
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      backgroundColor: '#172b3b',
      scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: '100%', height: '100%' },
      render: { antialias: true, pixelArt: false, roundPixels: true },
      input: { activePointers: 2 },
      scene: [VillageScene],
    });
    const onMode = (next: GameMode) => {
      setMode(next);
      if (next === 'village') game.events.emit('world:weather', weatherRef.current);
    };
    const onHint = (message: string) => setHint(message);
    const onInteriorTitle = (title: string) => setInteriorTitle(title);
    const onWeather = (next: WeatherMode) => {
      setWeatherMode(next);
      const storage = getBrowserStorage();
      if (storage) saveGuestSettings(storage, { ...loadGuestSettings(storage), weather: next });
    };
    const onFootprint = (item: Footprint) => setFootprints((current) => current.some((entry) => entry.id === item.id) ? current : [...current, item].slice(-100));
    game.events.on('world:mode', onMode);
    game.events.on('world:hint', onHint);
    game.events.on('world:interior-title', onInteriorTitle);
    game.events.on('world:weather:changed', onWeather);
    game.events.on('world:footprint', onFootprint);
    gameRef.current = game;
    return () => {
      game.events.off('world:mode', onMode);
      game.events.off('world:hint', onHint);
      game.events.off('world:interior-title', onInteriorTitle);
      game.events.off('world:weather:changed', onWeather);
      game.events.off('world:footprint', onFootprint);
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  const send = (event: string, payload?: unknown) => gameRef.current?.events.emit(event, payload);
  const cycleWeather = () => {
    const next: WeatherMode = weatherMode === 'gentle' ? 'normal' : weatherMode === 'normal' ? 'storm' : 'gentle';
    send('world:weather', next);
  };

  const createGuestGift = () => {
    const gift: GuestGift = {
      id: 'guest-gift-' + Date.now(),
      title: ['A little star', 'A peppermint parcel', 'A tiny snow globe'][gifts.length % 3],
      opened: false,
      createdAt: new Date().toISOString(),
    };
    const storage = getBrowserStorage();
    const next = storage ? addGift(storage, gift) : [...gifts, gift];
    setGifts(next);
    const footprint = { id: 'gift-wrapped-' + gift.id, title: 'A little gift', detail: 'Wrapped ' + gift.title + ' in the village.', createdAt: gift.createdAt };
    if (storage) recordFootprint(storage, footprint);
    setFootprints((current) => [...current, footprint].slice(-100));
    setHint('A little surprise has been tucked into your gift collection.');
  };

  const openGuestGift = (giftId: string) => {
    const storage = getBrowserStorage();
    const next = storage ? openGift(storage, giftId) : gifts.map((gift) => gift.id === giftId ? { ...gift, opened: true } : gift);
    setGifts(next);
    const opened = next.find((gift) => gift.id === giftId);
    if (opened) setHint('You opened ' + opened.title + '. A little Christmas joy, just for you.');
  };

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Christmas Evermore home"><span className="brand-mark">✳</span><span>CHRISTMAS <b>EVERMORE</b><small>WHERE CHRISTMAS NEVER ENDS</small></span></a>
        <div className="topbar-note"><span className="live-dot" /> A WINTER WORLD, MADE OF WONDER</div>
        <div className="topbar-actions">
          <button className="journal-button" onClick={() => setPanel(panel === 'footprints' ? null : 'footprints')}>✧ <span>Footprints</span></button>
          <button className="journal-button" onClick={() => setPanel(panel === 'gifts' ? null : 'gifts')}>🎁 <span>Gifts</span></button>
          <button className="sound-button" onClick={() => setHint('Audio controls are planned for a later milestone.')} aria-label="Audio information">♫ <span>Sound</span></button>
        </div>
      </header>
      <section className="game-frame" aria-label="Christmas Evermore game">
        <div className="game-stage" ref={hostRef} />
        {mode === 'globe' && <div className="intro-copy"><p className="eyebrow">A STORYBOOK WORLD AWAITS</p><h1>Somewhere, winter<br/><em>never ends.</em></h1><p className="intro-sub">A little village tucked inside a snow globe.<br/>A thousand tiny things to discover.</p><button className="enter-button" onClick={() => send('world:enter')}>Enter the village <span>↗</span></button><div className="intro-foot">EST. ON A WINTER'S NIGHT <span>✦</span> TAKE YOUR TIME</div></div>}
        {mode === 'village' && <div className="game-hud"><div className="hud-title"><span className="hud-sparkle">✧</span><span>EVERMORE <small>THE WINTER VILLAGE</small></span></div><div className="hud-objective">✦ &nbsp; Find the warmth of Christmas</div><div className="hud-controls"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>move</span><kbd>CLICK</kbd><span>walk</span><kbd>E</kbd><span>interact</span></div><button className="home-visit-button" onClick={() => send('world:home:visit')}>⌂ My Home</button><button className="weather-button" onClick={cycleWeather} aria-label="Change snowfall intensity">❄ {weatherMode === 'gentle' ? 'Gentle snow' : weatherMode === 'normal' ? 'Snowfall' : 'Winter storm'}</button></div>}
        {mode === 'interior' && <div className="interior-hud"><span>✧ &nbsp; {interiorTitle}</span><button onClick={() => send('world:exit')}>← Return to village</button></div>}
        {mode === 'interior' && interiorTitle === 'MY HOME' && <div className="home-tools"><span>MAKE THIS PLACE YOURS</span><button onClick={() => { setHint('Adding an armchair…'); send('world:home:add-furniture','armchair'); }}>＋ Armchair</button><button onClick={() => send('world:home:add-furniture','table')}>＋ Table</button><button onClick={() => send('world:home:add-furniture','tree')}>＋ Tree</button><button onClick={() => send('world:home:add-furniture','gift')}>＋ Gift</button><button onClick={() => send('world:home:add-furniture','bookshelf')}>＋ Bookshelf</button><button className="save-home" onClick={() => { setHint('Saving your room…'); send('world:home:save'); }}>Save room</button></div>}
        {mode === 'village' && <button className="map-button" onClick={() => send('world:home')} title="Return to the snow globe">✧</button>}
        <div className="hint-pill" aria-live="polite">{hint}</div>
        {panel === 'footprints' && <aside className="personal-panel"><div className="personal-panel-head"><div><small>YOUR LITTLE JOURNAL</small><h2>Footprints</h2></div><button onClick={() => setPanel(null)} aria-label="Close footprints">×</button></div>{footprints.length === 0 ? <p className="empty-note">Your memories will find their way here as you explore.</p> : <ul>{[...footprints].reverse().map((item) => <li key={item.id}><strong>{item.title}</strong><p>{item.detail}</p><time>{new Date(item.createdAt).toLocaleDateString()}</time></li>)}</ul>}</aside>}
        {panel === 'gifts' && <aside className="personal-panel"><div className="personal-panel-head"><div><small>A LITTLE SOMETHING</small><h2>Your gifts</h2></div><button onClick={() => setPanel(null)} aria-label="Close gifts">×</button></div><button className="create-gift" onClick={createGuestGift}>Wrap a little gift</button>{gifts.length === 0 ? <p className="empty-note">Your gift shelf is waiting for its first surprise.</p> : <ul>{[...gifts].reverse().map((gift) => <li key={gift.id}><strong>{gift.title}</strong><p>{gift.opened ? 'Already opened — keep the happy memory.' : 'A surprise is waiting inside.'}</p>{!gift.opened && <button className="open-gift" onClick={() => openGuestGift(gift.id)}>Open gift</button>}</li>)}</ul>}</aside>}
      </section>
      <footer className="bottom-bar"><span>❄ &nbsp; A QUIET PLACE TO WANDER</span><span>GUEST MODE · YOUR DATA STAYS ON THIS DEVICE</span></footer>
    </main>
  );
}
