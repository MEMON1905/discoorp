export function FluidField({ variant = 'warm' }: { variant?: 'warm' | 'sage' }) {
  return <div aria-hidden="true" className={`fluid-field fluid-${variant}`}>
    <span /><span /><span />
    <svg viewBox="0 0 500 500" className="field-lines" fill="none">
      {[0, 1, 2, 3, 4, 5, 6].map(i => <ellipse key={i} cx="330" cy="240" rx={90 + i * 26} ry={70 + i * 25} transform={`rotate(-30 330 240)`} />)}
    </svg>
  </div>;
}
