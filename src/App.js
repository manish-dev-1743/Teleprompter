import './App.css';
import { Container } from 'react-bootstrap';
import { useCallback, useEffect, useRef, useState } from 'react';
import Menu from './Menu';
import LIMITS from './limits';

const STORAGE_KEY = 'teleprompter-script';

const DEFAULT_SCRIPT = `Welcome to the teleprompter.

Click the pencil icon (or press E) to paste or type your own script. It is saved in your browser automatically.

Press Space to start and pause scrolling. Use the comma and period keys to change the scroll speed, the left and right arrows to change the font size, and the up and down arrows to change the line height.

Press ; to mirror the text horizontally and ' to flip it vertically, F for fullscreen and R to go back to the top.`;

// Pixels scrolled per second for each step of the speed slider.
const PX_PER_SPEED_UNIT = 30;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round1 = (value) => Math.round(value * 10) / 10;

function loadScript() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SCRIPT;
  } catch {
    return DEFAULT_SCRIPT;
  }
}

function App() {
  const [script, setScript] = useState(loadScript);
  const [editing, setEditing] = useState(false);
  const [fontSize, setFontSize] = useState(3);
  const [lineHeight, setLineHeight] = useState(1.5);
  const [speed, setSpeed] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [mirrorX, setMirrorX] = useState(false);
  const [mirrorY, setMirrorY] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  // The animation loop reads the latest speed from a ref, so changing the
  // speed while playing takes effect immediately without restarting the loop.
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, script);
    } catch {
      // Storage may be unavailable (private mode); the script still works for this session.
    }
  }, [script]);

  useEffect(() => {
    if (!playing) return undefined;

    let frameId;
    let lastTime = null;
    // Track position as a float: browsers round scrollBy() to whole pixels,
    // so tiny per-frame steps would otherwise never move the page.
    let position = window.scrollY;

    const step = (time) => {
      if (lastTime !== null) {
        const seconds = (time - lastTime) / 1000;
        position += speedRef.current * PX_PER_SPEED_UNIT * seconds;
        window.scrollTo(0, position);

        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (position >= maxScroll) {
          setPlaying(false);
          return;
        }
      }
      lastTime = time;
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [playing]);

  useEffect(() => {
    document.body.classList.toggle('overlay', playing);
    return () => document.body.classList.remove('overlay');
  }, [playing]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const togglePlaying = useCallback(() => {
    setEditing(false);
    setPlaying((p) => !p);
  }, []);

  const toggleEditing = useCallback(() => {
    setPlaying(false);
    setEditing((e) => !e);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const request = document.fullscreenElement
      ? document.exitFullscreen?.()
      : document.documentElement.requestFullscreen?.();
    request?.catch((err) => console.error(`Fullscreen error: ${err.message}`));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setMirrorX(false);
    setMirrorY(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const changeFontSize = useCallback((value) => {
    const { min, max } = LIMITS.fontSize;
    setFontSize(round1(clamp(Number(value), min, max)));
  }, []);

  const changeLineHeight = useCallback((value) => {
    const { min, max } = LIMITS.lineHeight;
    setLineHeight(round1(clamp(Number(value), min, max)));
  }, []);

  const changeSpeed = useCallback((value) => {
    const { min, max } = LIMITS.speed;
    setSpeed(round1(clamp(Number(value), min, max)));
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = event.target.tagName;
      // Let people type normally in the script editor and form controls.
      if (tag === 'TEXTAREA' || (tag === 'INPUT' && event.target.type !== 'range')) {
        if (event.code === 'Escape') setEditing(false);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const actions = {
        Space: togglePlaying,
        ArrowRight: () => changeFontSize(fontSize + LIMITS.fontSize.step),
        ArrowLeft: () => changeFontSize(fontSize - LIMITS.fontSize.step),
        ArrowUp: () => changeLineHeight(lineHeight + LIMITS.lineHeight.step),
        ArrowDown: () => changeLineHeight(lineHeight - LIMITS.lineHeight.step),
        Period: () => changeSpeed(speed + LIMITS.speed.step),
        Comma: () => changeSpeed(speed - LIMITS.speed.step),
        KeyF: toggleFullscreen,
        KeyR: reset,
        KeyE: toggleEditing,
        Semicolon: () => setMirrorX((m) => !m),
        Quote: () => setMirrorY((m) => !m),
      };

      const action = actions[event.code];
      if (action) {
        event.preventDefault();
        action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    fontSize,
    lineHeight,
    speed,
    togglePlaying,
    toggleEditing,
    toggleFullscreen,
    reset,
    changeFontSize,
    changeLineHeight,
    changeSpeed,
  ]);

  const transform =
    [mirrorX && 'scaleX(-1)', mirrorY && 'scaleY(-1)'].filter(Boolean).join(' ') || undefined;

  return (
    <div className="App bg-dark">
      <Container>
        <div className="text-wrapper">
          <Menu
            fontSize={fontSize}
            lineHeight={lineHeight}
            speed={speed}
            playing={playing}
            editing={editing}
            fullscreen={fullscreen}
            onFontSizeChange={changeFontSize}
            onLineHeightChange={changeLineHeight}
            onSpeedChange={changeSpeed}
            onTogglePlaying={togglePlaying}
            onToggleEditing={toggleEditing}
            onToggleFullscreen={toggleFullscreen}
            onMirrorX={() => setMirrorX((m) => !m)}
            onMirrorY={() => setMirrorY((m) => !m)}
            onReset={reset}
          />
          {editing ? (
            <textarea
              className="script-editor"
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Paste or type your script here…"
              aria-label="Script"
              autoFocus
            />
          ) : (
            <div
              className="text-content"
              data-testid="script"
              style={{ fontSize: `${fontSize}rem`, lineHeight, transform }}
            >
              {script}
            </div>
          )}
        </div>
      </Container>
      {playing && (
        <button
          type="button"
          className="floating-pause"
          onClick={togglePlaying}
          aria-label="Pause"
          title="Pause (Space)"
        >
          <i className="bi bi-pause-circle-fill" />
        </button>
      )}
    </div>
  );
}

export default App;
