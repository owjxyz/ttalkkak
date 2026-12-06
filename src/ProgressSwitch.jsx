/** @param {{ checked: boolean, onToggle: () => void }} props */
// eslint-disable-next-line react/prop-types -- The component's props are documented above.
export default function ProgressSwitch({ checked, onToggle }) {
  return (
    <button id="toggle-progress" type="button" role="switch" aria-checked={checked} onClick={onToggle}>
      진행 표시줄
      <span className="progress-switch-indicator" aria-hidden="true">
        {checked ? 'ON' : 'OFF'}
        <span className="progress-switch-track" />
      </span>
    </button>
  )
}
