# Autonomous Vehicle Path Planning Simulator

A browser-based interactive AV path planning simulator. Place a vehicle in a top-down city, set a destination, and watch different planning algorithms find routes through city streets — then simulate the drive in real-time with live NPC traffic.

## What It Does

**Plan mode:** Runs up to 4 path planning algorithms simultaneously on the same scenario and compares their results side-by-side with metrics (path length, compute time, smoothness, safety margin).

**Simulate mode:** Select a planner, then watch the ego vehicle drive the planned route at ~30 mph through a live city with 25+ NPC cars that follow traffic laws — lane driving, stopping at red lights, turning at intersections, and changing lanes.

### Planning Algorithms

| Algorithm | Approach | Strengths |
|-----------|----------|-----------|
| **A*** | Grid-based search with Euclidean heuristic | Fast, optimal path length |
| **RRT*** | Sampling-based random tree with rewiring | Handles complex environments, probabilistically optimal |
| **Lattice** | Pre-computed motion primitives (straights + 90-degree turns) | Kinematically feasible paths |
| **Learned** | Cost field gradient descent mimicking neural planner behavior | Natural driving lines, fast |

### City Environment

- 10x6 block grid (~470m x 240m) with 14m-wide roads (2 lanes each direction)
- Procedurally generated buildings with varied block layouts
- Traffic signals at every intersection with cycling red/yellow/green states
- Lane markings (solid edges, dashed dividers, crosswalks)

### Simulation Features

- NPC vehicles drive at 25-35 mph with reactive behavior (stop at red lights, turn at intersections, lane changes)
- Ego vehicle follows its planned path, obeys traffic signals, and stops for vehicles ahead
- Real-time HUD: speed (MPH), distance traveled, elapsed time
- "Destination Reached" indicator with trip stats on arrival

## How to Run

```bash
cd av-planner-sim
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Usage

1. The app loads with a pre-built city scenario (ego vehicle bottom-left, goal top-right)
2. Click **PLAN** to run all enabled planners — paths draw on the map
3. Click a planner name in the right panel to select it as primary
4. Click **SIMULATE** to start the live simulation
5. Watch the ego navigate through traffic to the destination
6. Click **STOP** to end simulation, **RESET** to start over

You can also manually place vehicles: click **EGO**, **GOAL**, or **OBSTACLE** in the toolbar, then click on a road. Right-click anywhere to quick-place an obstacle. Scroll to zoom, drag to pan.

## Tech Stack

- React 18 + TypeScript + Vite
- HTML5 Canvas 2D (no game engine)
- Zustand for state management
- Lucide React for icons
- Web Workers for parallel planner execution

## Architecture

```
src/
  canvas/          # Canvas renderers (city, vehicles, paths, signals)
  city/            # City data model and procedural generation
  components/      # React UI (Header, ControlBar, PlannerPanel)
  planners/        # A*, RRT*, Lattice, Learned algorithms + runner
  simulation/      # SimEngine, NPC controller, ego controller, traffic utils
  state/           # Zustand store
  styles/          # Theme tokens and global CSS
  utils/           # Geometry, interpolation, performance helpers
  workers/         # Web worker for planner execution
```
