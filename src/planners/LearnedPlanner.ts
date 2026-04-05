import { PlannerConfig, PlannerResult, Point } from './types';
import { theme } from '../styles/theme';
import { toPathPoints, pathLength, computeSmoothness, resamplePath, smoothPath } from '../utils/interpolation';
import { isPointBlocked, minDistanceToObstacles, distance, isOnRoad } from '../utils/geometry';

/**
 * Simplified "learned" planner — uses a cost field approach that mimics
 * what a neural network planner would produce. Road-aware: prefers staying
 * on road surfaces and penalizes off-road positions heavily.
 */

function computeCostField(
  point: Point,
  goal: Point,
  config: PlannerConfig,
): number {
  const { obstacles, roads } = config;

  // Goal attraction
  const goalDist = distance(point, goal);
  const goalCost = goalDist * 0.5;

  // Obstacle repulsion
  let obstacleCost = 0;
  for (const obs of obstacles) {
    const d = distance(point, obs);
    const minDist = Math.max(obs.length, obs.width) / 2 + 1.5;
    if (d < minDist * 3) {
      obstacleCost += 50 * Math.exp(-d / minDist);
    }
  }

  // Road awareness — heavy penalty for being off-road
  let roadCost = 0;
  if (roads && roads.length > 0) {
    if (!isOnRoad(point, roads)) {
      roadCost = 100; // very high off-road penalty
    }
  }

  return goalCost + obstacleCost + roadCost;
}

export function runLearnedPlanner(config: PlannerConfig): PlannerResult {
  const startTime = performance.now();
  const { start, goal, obstacles, roads } = config;

  const stepSize = 0.8;
  const maxSteps = 800;
  const goalThreshold = 2.0;

  const rawPath: Point[] = [{ x: start.x, y: start.y }];
  let current = { x: start.x, y: start.y };
  let nodesExplored = 0;
  const epsilon = 0.4;

  for (let step = 0; step < maxSteps; step++) {
    nodesExplored++;

    if (distance(current, goal) < goalThreshold) {
      rawPath.push({ x: goal.x, y: goal.y });
      break;
    }

    // Compute gradient numerically
    const cx = computeCostField(current, goal, config);
    const gx = (computeCostField({ x: current.x + epsilon, y: current.y }, goal, config) - cx) / epsilon;
    const gy = (computeCostField({ x: current.x, y: current.y + epsilon }, goal, config) - cx) / epsilon;

    // Directional bias toward goal
    const toGoal = {
      x: goal.x - current.x,
      y: goal.y - current.y,
    };
    const toGoalDist = Math.sqrt(toGoal.x * toGoal.x + toGoal.y * toGoal.y);
    if (toGoalDist > 0) {
      toGoal.x /= toGoalDist;
      toGoal.y /= toGoalDist;
    }

    // Blend gradient descent with goal direction
    const gradMag = Math.sqrt(gx * gx + gy * gy);
    let dx: number, dy: number;
    if (gradMag > 0.001) {
      dx = -gx / gradMag * 0.7 + toGoal.x * 0.3;
      dy = -gy / gradMag * 0.7 + toGoal.y * 0.3;
    } else {
      dx = toGoal.x;
      dy = toGoal.y;
    }

    const mag = Math.sqrt(dx * dx + dy * dy);
    if (mag > 0) {
      dx /= mag;
      dy /= mag;
    }

    const next = {
      x: current.x + dx * stepSize,
      y: current.y + dy * stepSize,
    };

    if (isPointBlocked(next, obstacles, 0.8, roads)) {
      // Try perpendicular directions
      const perp1 = { x: current.x - dy * stepSize, y: current.y + dx * stepSize };
      const perp2 = { x: current.x + dy * stepSize, y: current.y - dx * stepSize };

      if (!isPointBlocked(perp1, obstacles, 0.8, roads)) {
        current = perp1;
      } else if (!isPointBlocked(perp2, obstacles, 0.8, roads)) {
        current = perp2;
      } else {
        // Try diagonal escapes
        const diag1 = { x: current.x + dx * stepSize * 0.5 - dy * stepSize * 0.5, y: current.y + dy * stepSize * 0.5 + dx * stepSize * 0.5 };
        const diag2 = { x: current.x + dx * stepSize * 0.5 + dy * stepSize * 0.5, y: current.y + dy * stepSize * 0.5 - dx * stepSize * 0.5 };
        if (!isPointBlocked(diag1, obstacles, 0.8, roads)) {
          current = diag1;
        } else if (!isPointBlocked(diag2, obstacles, 0.8, roads)) {
          current = diag2;
        } else {
          break; // stuck
        }
      }
    } else {
      current = next;
    }

    rawPath.push({ x: current.x, y: current.y });
  }

  const success = distance(rawPath[rawPath.length - 1], goal) < goalThreshold * 2;

  if (!success) {
    return {
      path: [],
      metrics: {
        computeTimeMs: performance.now() - startTime,
        pathLengthMeters: 0,
        smoothness: 0,
        safetyMarginMeters: 0,
        nodesExplored,
        success: false,
      },
      algorithm: 'learned',
      color: theme.colors.pathD,
    };
  }

  const smoothed = smoothPath(rawPath, 5);
  const resampled = resamplePath(smoothed, 0.3);
  const pathPoints = toPathPoints(resampled);
  const len = pathLength(resampled);
  const smoothness = computeSmoothness(pathPoints);

  let minSafety = Infinity;
  for (const p of resampled) {
    const d = minDistanceToObstacles(p, obstacles);
    if (d < minSafety) minSafety = d;
  }

  return {
    path: pathPoints,
    metrics: {
      computeTimeMs: performance.now() - startTime,
      pathLengthMeters: len,
      smoothness,
      safetyMarginMeters: minSafety === Infinity ? 0 : minSafety,
      nodesExplored,
      success: true,
    },
    algorithm: 'learned',
    color: theme.colors.pathD,
  };
}
