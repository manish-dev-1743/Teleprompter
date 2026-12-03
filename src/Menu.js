import LIMITS from './limits';

function IconButton({ icon, label, onClick, active = false }) {
  return (
    <button
      type="button"
      className={`icon-button${active ? ' active' : ''}`}
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active || undefined}
    >
      <i className={`bi ${icon}`} />
    </button>
  );
}

function RangeControl({ id, label, value, unit = '', limits, onChange }) {
  return (
    <div className="form-group d-flex flex-column gap-2">
      <label htmlFor={id}>
        {label}: {value}
        {unit}
      </label>
      <input
        type="range"
        id={id}
        min={limits.min}
        max={limits.max}
        step={0.1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function Menu({
  fontSize,
  lineHeight,
  speed,
  playing,
  editing,
  fullscreen,
  onFontSizeChange,
  onLineHeightChange,
  onSpeedChange,
  onTogglePlaying,
  onToggleEditing,
  onToggleFullscreen,
  onMirrorX,
  onMirrorY,
  onReset,
}) {
  return (
    <div className={`menu-wrapper${playing ? ' dimmed' : ''}`}>
      <div className="input-wrapper d-flex gap-4 align-items-center">
        <RangeControl
          id="fontsize"
          label="Font Size"
          unit="rem"
          value={fontSize}
          limits={LIMITS.fontSize}
          onChange={onFontSizeChange}
        />
        <RangeControl
          id="lheight"
          label="Line Height"
          value={lineHeight}
          limits={LIMITS.lineHeight}
          onChange={onLineHeightChange}
        />
        <RangeControl
          id="scrollspeed"
          label="Scroll Speed"
          value={speed}
          limits={LIMITS.speed}
          onChange={onSpeedChange}
        />
        <IconButton icon="bi-symmetry-vertical" label="Mirror horizontally (;)" onClick={onMirrorX} />
        <IconButton icon="bi-symmetry-horizontal" label="Flip vertically (')" onClick={onMirrorY} />
      </div>
      <div className="play-wrapper">
        <IconButton
          icon={editing ? 'bi-check-circle' : 'bi-pencil-square'}
          label={editing ? 'Done editing (E)' : 'Edit script (E)'}
          onClick={onToggleEditing}
          active={editing}
        />
        <IconButton icon="bi-arrow-counterclockwise" label="Reset (R)" onClick={onReset} />
        <IconButton
          icon={playing ? 'bi-pause-circle-fill' : 'bi-play-circle-fill'}
          label={playing ? 'Pause (Space)' : 'Play (Space)'}
          onClick={onTogglePlaying}
        />
        <IconButton
          icon={fullscreen ? 'bi-fullscreen-exit' : 'bi-arrows-fullscreen'}
          label={fullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
          onClick={onToggleFullscreen}
        />
      </div>
    </div>
  );
}
