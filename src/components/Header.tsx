import { useStore } from '../state/store';
import { theme } from '../styles/theme';

const styles = {
  header: {
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    background: theme.colors.surface,
    borderBottom: `1px solid ${theme.colors.border}`,
    flexShrink: 0,
  } as React.CSSProperties,
  title: {
    fontFamily: theme.fonts.display,
    fontWeight: 300,
    fontSize: 16,
    color: theme.colors.text,
    letterSpacing: '0.12em',
  } as React.CSSProperties,
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  } as React.CSSProperties,
  label: {
    fontFamily: theme.fonts.mono,
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    color: theme.colors.textSecondary,
  } as React.CSSProperties,
  scenarioBtn: {
    fontFamily: theme.fonts.mono,
    fontSize: 11,
    fontWeight: 400,
    color: theme.colors.text,
    background: theme.colors.surfaceRaised,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 2,
    padding: '4px 12px',
    cursor: 'pointer',
    transition: theme.transitions.fast,
    letterSpacing: '0.04em',
  } as React.CSSProperties,
};

export default function Header() {
  const currentScenario = useStore(s => s.currentScenario);

  return (
    <div style={styles.header}>
      <span style={styles.title}>AV PLANNER SIM</span>
      <div style={styles.right}>
        <span style={styles.label}>SCENARIO</span>
        <button
          style={styles.scenarioBtn}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = theme.colors.borderActive;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = theme.colors.border;
          }}
        >
          {currentScenario || 'Free Place'} ▾
        </button>
      </div>
    </div>
  );
}
