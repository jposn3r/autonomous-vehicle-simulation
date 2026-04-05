# AV Planner Sim — Next Steps

## Completed

### Phase 1: Canvas + Grid + Interaction
- [x] Project scaffolding (Vite + React 18 + TypeScript + Zustand + Lucide React)
- [x] Design system: Q's Lab color palette, typography (Outfit + IBM Plex Mono), CSS variables
- [x] Zustand store with simulation state and UI state
- [x] SimulationCanvas with requestAnimationFrame render loop, DPR handling
- [x] InteractionHandler — click to place ego/goal/obstacle, drag vehicles, pan, zoom
- [x] Header, ControlBar, PlannerPanel UI components

### Phase 2: Planning Algorithms
- [x] A* grid-based planner with road-awareness (blocks off-road points)
- [x] RRT* sampling-based planner with road-biased sampling
- [x] Lattice planner with 90-degree turn primitives for city navigation
- [x] Learned planner with road-aware cost field
- [x] PlannerRunner orchestrator with web worker support + main-thread fallback
- [x] Shared utilities: path smoothing, resampling, curvature/smoothness computation

### Phase 3: Path Visualization
- [x] PathAnimator with traveling-head drawing animation + subtle glow
- [x] Static path rendering after animation completes
- [x] RRT* exploration tree visualization
- [x] Multi-path rendering with distinct colors per planner

### City View + Live Simulation
- [x] Top-down city rendering: roads, buildings, intersections, lane markings, crosswalks
- [x] Traffic signals with cycling red/yellow/green states (time-based)
- [x] City generator: configurable grid layout (currently 10×6 blocks, ~470×240m)
- [x] Car-like vehicle rendering: rounded rects, windshields, headlights, taillights, varied colors
- [x] 25 NPC vehicles placed on roads with random speeds and headings
- [x] Road-awareness for planners: `isOnRoad()` check, `RoadRect` data, off-road blocking
- [x] NPC driving controller: lane following, red light stops, intersection turns, lane changes
- [x] Ego path-following controller: follows planned path at realistic speed, stops at red lights
- [x] Simulation engine: tick-based updates for all vehicles each frame
- [x] Two-mode UX: **PLAN** (draws all paths statically) + **SIMULATE** (live animation)
- [x] Primary planner selection (click planner in sidebar to set as simulation planner)
- [x] ARRIVED state with "DESTINATION REACHED" message and stats
- [x] HUD overlay during simulation: speed (MPH), distance, elapsed time

---

## Remaining Work

### Path Quality Improvements
- [ ] Fix path cutting through buildings — ensure post-smoothing doesn't push points off-road
- [ ] Tune Lattice planner for city scale (currently fails on large cities)
- [ ] Tune Learned planner for city scale (gradient descent gets stuck in dense environments)
- [ ] A* performance: use binary heap priority queue instead of array scan (currently O(n) per pop)

### Simulation Realism
- [ ] NPC cars should avoid each other better (current car-ahead check is basic)
- [ ] NPC cars that leave the city should respawn at an edge entrance
- [ ] Ego should decelerate smoothly when approaching stopped NPC cars
- [ ] Speed display should show 0 when ego is stopped at a red light (currently shows last speed)
- [ ] Add more NPC vehicles (40-50) for denser traffic feel

### Phase 4: Scenarios (from original plan)
- [ ] Highway Lane Change scenario
- [ ] Parallel Parking scenario
- [ ] Intersection scenario (4-way with cross traffic)
- [ ] Emergency Avoidance scenario
- [ ] Scenario selector dropdown in Header

### Phase 5: PM Dashboard + Comparison View
- [ ] PM Dashboard overlay with comparison table
- [ ] Best-in-class metric highlighting
- [ ] Bar chart metric visualization
- [ ] Product recommendation generation based on metrics
- [ ] AlgorithmExplainer modal (how each planner works, PM-accessible language)
- [ ] Scenario analysis with investment recommendations

### Phase 6: Polish + Documentation
- [ ] Loading animation (staggered panel fade-in)
- [ ] Path hover interaction — brighten hovered path, dim others
- [ ] Micro-interactions (hover effects, placement ring animation)
- [ ] Responsive design (tablet, mobile layouts)
- [ ] Keyboard shortcuts (R=reset, Space=run, 1-4=scenario, Delete=remove)
- [ ] Follow ego camera mode (camera tracks ego vehicle during simulation)
- [ ] README with screenshots, architecture, learning journey
- [ ] Deploy to Vercel

---

## Known Issues
- Paths can cut through building corners after smoothing — need road-constrained smoothing
- Lattice and Learned planners fail on city-scale navigation (too many obstacles/distance)
- Web workers fall back to main thread silently
- Canvas cursor doesn't always update immediately when switching interaction modes
- NPC driving behavior is basic — no proper lane tracking, turns are heading-interpolated
