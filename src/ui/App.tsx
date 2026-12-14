import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { VillageScene } from '../game/scenes/VillageScene';
import type { WeatherMode } from '../game/world/weather';

type GameMode = 'globe' | 'village' | 'interior';

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const [mode, setMode] = useState<GameMode>('globe');
  const [hint, setHint] = useState('A little world is waiting inside.');
  const [interiorTitle, setInteriorTitle] = useState('THE HEARTH');
  const [weatherMode, setWeatherMode] = useState<WeatherMode>('normal');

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
    const onMode = (next: GameMode) => setMode(next);
    const onHint = (message: string) => setHint(message);
    const onInteriorTitle = (title: string) => setInteriorTitle(title);
    const onWeather = (next: WeatherMode) => setWeatherMode(next);
    game.events.on('world:mode', onMode);
    game.events.on('world:hint', onHint);
    game.events.on('world:interior-title', onInteriorTitle);
    game.events.on('world:weather:changed', onWeather);
    gameRef.current = game;
    return () => {
      game.events.off('world:mode', onMode);
      game.events.off('world:hint', onHint);
      game.events.off('world:interior-title', onInteriorTitle);
      game.events.off('world:weather:changed', onWeather);
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  const send = (event: string, payload?: string) => gameRef.current?.events.emit(event, payload);
  const cycleWeather = () => {
    const next: WeatherMode = weatherMode === 'gentle' ? 'normal' : weatherMode === 'normal' ? 'storm' : 'gentle';
    send('world:weather', next);
  };

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#" aria-label="Christmas Evermore home"><span className="brand-mark">✳</span><span>CHRISTMAS <b>EVERMORE</b><small>WHERE CHRISTMAS NEVER ENDS</small></span></a>
        <div className="topbar-note"><span className="live-dot" /> A WINTER WORLD, MADE OF WONDER</div>
        <button className="sound-button" onClick={() => setHint('Ambient audio is planned for a later milestone.')} aria-label="Audio information">♫ <span>Sound</span></button>
      </header>
      <section className="game-frame" aria-label="Christmas Evermore game">
        <div className="game-stage" ref={hostRef} />
        {mode === 'globe' && <div className="intro-copy"><p className="eyebrow">A STORYBOOK WORLD AWAITS</p><h1>Somewhere, winter<br/><em>never ends.</em></h1><p className="intro-sub">A little village tucked inside a snow globe.<br/>A thousand tiny things to discover.</p><button className="enter-button" onClick={() => send('world:enter')}>Enter the village <span>↗</span></button><div className="intro-foot">EST. ON A WINTER'S NIGHT <span>✦</span> TAKE YOUR TIME</div></div>}
        {mode === 'village' && <div className="game-hud"><div className="hud-title"><span className="hud-sparkle">✧</span><span>EVERMORE <small>THE WINTER VILLAGE</small></span></div><div className="hud-objective">✦ &nbsp; Find the warmth of Christmas</div><div className="hud-controls"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>move</span><kbd>CLICK</kbd><span>walk</span><kbd>E</kbd><span>interact</span></div><button className="weather-button" onClick={cycleWeather} aria-label="Change snowfall intensity">❄ {weatherMode === 'gentle' ? 'Gentle snow' : weatherMode === 'normal' ? 'Snowfall' : 'Winter storm'}</button></div>}
        {mode === 'interior' && <div className="interior-hud"><span>✧ &nbsp; {interiorTitle}</span><button onClick={() => send('world:exit')}>← Return to village</button></div>}
        {mode === 'village' && <button className="map-button" onClick={() => send('world:home')} title="Return to the snow globe">✧</button>}
        <div className="hint-pill" aria-live="polite">{hint}</div>
      </section>
      <footer className="bottom-bar"><span>❄ &nbsp; A QUIET PLACE TO WANDER</span><span>MADE WITH WONDER &nbsp; · &nbsp; CHRISTMAS EVERMORE</span></footer>
    </main>
  );
}
