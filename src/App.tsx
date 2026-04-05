import { useEffect } from 'react';
import Header from './components/Header';
import ControlBar from './components/ControlBar';
import PlannerPanel from './components/PlannerPanel';
import SimulationCanvas from './canvas/SimulationCanvas';
import { useStore } from './state/store';
import { theme } from './styles/theme';

const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column' as const,
    height: '100vh',
    width: '100vw',
    background: theme.colors.base,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  canvasArea: {
    flex: 1,
    position: 'relative' as const,
    overflow: 'hidden',
  },
};

export default function App() {
  const loadCityScenario = useStore(s => s.loadCityScenario);

  useEffect(() => {
    loadCityScenario();
  }, [loadCityScenario]);

  return (
    <div style={styles.app}>
      <Header />
      <div style={styles.body}>
        <div style={styles.canvasArea}>
          <SimulationCanvas />
        </div>
        <PlannerPanel />
      </div>
      <ControlBar />
    </div>
  );
}
