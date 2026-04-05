import { PlannerConfig, PlannerResult, Point } from './types';
import { theme } from '../styles/theme';
import { smoothPath, toPathPoints, pathLength, computeSmoothness, resamplePath } from '../utils/interpolation';
import { isPointBlocked, segmentCollidesWithObstacles, minDistanceToObstacles, distance, isOnRoad } from '../utils/geometry';

interface RRTNode {
  x: number;
  y: number;
  parent: number;
  cost: number;
}

export function runRRTStar(config: PlannerConfig): PlannerResult {
  const startTime = performance.now();
  const { start, goal, obstacles, bounds, roads } = config;

  const stepSize = 1.5;
  const goalRadius = 2.0;
  const rewireRadius = 4.0;
  const maxIterations = 8000;
  const goalBias = 0.15;

  const nodes: RRTNode[] = [{ x: start.x, y: start.y, parent: -1, cost: 0 }];
  const tree: { from: Point; to: Point }[] = [];

  let bestGoalNode = -1;
  let bestGoalCost = Infinity;

  for (let iter = 0; iter < maxIterations; iter++) {
    let sample: Point;
    if (Math.random() < goalBias) {
      sample = { x: goal.x, y: goal.y };
    } else {
      // Sample from within bounds, but bias toward road areas
      sample = {
        x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
        y: bounds.minY + Math.random() * (bounds.maxY - bounds.minY),
      };
      // Reject off-road samples to focus exploration
      if (roads && roads.length > 0 && !isOnRoad(sample, roads)) continue;
    }

    let nearestIdx = 0;
    let nearestDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = distance(nodes[i], sample);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }

    const nearest = nodes[nearestIdx];
    const d = distance(nearest, sample);
    const newPoint: Point = d <= stepSize
      ? sample
      : {
          x: nearest.x + (sample.x - nearest.x) / d * stepSize,
          y: nearest.y + (sample.y - nearest.y) / d * stepSize,
        };

    if (isPointBlocked(newPoint, obstacles, 0.6, roads)) continue;
    if (segmentCollidesWithObstacles(nearest, newPoint, obstacles, 0.6, 5)) continue;

    const nearbyIndices: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      if (distance(nodes[i], newPoint) < rewireRadius) {
        nearbyIndices.push(i);
      }
    }

    let bestParent = nearestIdx;
    let bestCost = nearest.cost + distance(nearest, newPoint);

    for (const idx of nearbyIndices) {
      const candidateCost = nodes[idx].cost + distance(nodes[idx], newPoint);
      if (candidateCost < bestCost) {
        if (!segmentCollidesWithObstacles(nodes[idx], newPoint, obstacles, 0.6, 5)) {
          bestParent = idx;
          bestCost = candidateCost;
        }
      }
    }

    const newNode: RRTNode = {
      x: newPoint.x,
      y: newPoint.y,
      parent: bestParent,
      cost: bestCost,
    };
    const newIdx = nodes.length;
    nodes.push(newNode);
    tree.push({ from: nodes[bestParent], to: newPoint });

    for (const idx of nearbyIndices) {
      const rewireCost = bestCost + distance(newPoint, nodes[idx]);
      if (rewireCost < nodes[idx].cost) {
        if (!segmentCollidesWithObstacles(newPoint, nodes[idx], obstacles, 0.6, 5)) {
          nodes[idx].parent = newIdx;
          nodes[idx].cost = rewireCost;
        }
      }
    }

    if (distance(newPoint, goal) < goalRadius) {
      if (bestCost < bestGoalCost) {
        bestGoalCost = bestCost;
        bestGoalNode = newIdx;
      }
    }
  }

  if (bestGoalNode === -1) {
    return {
      path: [],
      metrics: {
        computeTimeMs: performance.now() - startTime,
        pathLengthMeters: 0,
        smoothness: 0,
        safetyMarginMeters: 0,
        nodesExplored: nodes.length,
        success: false,
      },
      algorithm: 'rrt',
      color: theme.colors.pathB,
      explorationTree: tree,
    };
  }

  const rawPath: Point[] = [];
  let current = bestGoalNode;
  while (current !== -1) {
    rawPath.unshift({ x: nodes[current].x, y: nodes[current].y });
    current = nodes[current].parent;
  }
  rawPath.push({ x: goal.x, y: goal.y });

  const smoothed = smoothPath(rawPath, 4);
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
      nodesExplored: nodes.length,
      success: true,
    },
    algorithm: 'rrt',
    color: theme.colors.pathB,
    explorationTree: tree,
  };
}
