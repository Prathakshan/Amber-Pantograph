"use strict";

const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const overlay = document.getElementById("tutorial-overlay");
const dialogEyebrow = document.getElementById("dialog-eyebrow");
const dialogTitle = document.getElementById("dialog-title");
const dialogCopy = document.getElementById("dialog-copy");
const dialogInstructions = document.getElementById("dialog-instructions");
const dialogAction = document.getElementById("dialog-action");
const statusText = document.getElementById("game-status");
const restartButton = document.getElementById("restart-button");
const phaseTag = document.getElementById("phase-tag");
const scaleToggle = document.getElementById("scale-toggle");
const nodeToggle = document.getElementById("node-toggle");

if (!context) {
  throw new Error("This browser does not support the Canvas 2D API.");
}

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PIVOT_X = 520;
const PIVOT_Y = 360;
const SCALE = 2;
const SCALE_MULTIPLIERS = [1.5, 2.5];
const COVERAGE_SAMPLES = 80;
const TRACE_DECAY_GRACE_MS = 550;
const TRACE_DECAY_INTERVAL_MS = 140;
const TENSION_RISE_PER_SECOND = 40;
const TENSION_RECOVERY_PER_SECOND = 24;
const RESIN_FIRST_DELAY_MS = 2200;
const RESIN_WARNING_MS = 1500;
const RESIN_DRIP_INTERVAL_MS = 3600;
const RESIN_DRIP_SPEED = 68;
const RESIN_DRIP_RADIUS = 18;
const RESIN_LANES = [770, 860, 950];
const BELT_TAX_NODE_Y = 330;
const BELT_TAX_NODE_MIN_X = 325;
const BELT_TAX_NODE_MAX_X = 360;
const BELT_TAX_NODE_SPEED = 20;
const BELT_TAX_DRIP_X = 860;
const BELT_TAX_DRIP_FIRST_DELAY_MS = 1400;
const BELT_TAX_DRIP_WARNING_MS = 1300;
const BELT_TAX_DRIP_INTERVAL_MS = 6000;
const BELT_TAX_DRIP_SPEED = 48;
const BELT_TAX_INTEGRITY_DAMAGE = 35;
const CRUSTED_FIRST_DRIP_MS = 1400;
const CRUSTED_DRIP_WARNING_MS = 1100;
const CRUSTED_DRIP_INTERVAL_MS = 9000;
const CRUSTED_DRIP_SPEED = 55;
const CRUSTED_BLOCK_DURATION_MS = 5200;
const CRUSTED_BLOCK_RADIUS = 28;
const ZIGZAG_FIRST_DRIP_MS = 1600;
const ZIGZAG_DRIP_INTERVAL_MS = 2600;
const ZIGZAG_DRIP_SPEED = 68;
const ZIGZAG_DRIP_DAMAGE = 25;
const ZIGZAG_DRIP_LANES = [750, 830, 910, 990];
const ZIGZAG_WARNING_DURATIONS = [1300, 900, 1500, 1050];
const COUNTER_FIRST_DRIP_MS = 1800;
const COUNTER_DRIP_WARNING_MS = 1300;
const COUNTER_DRIP_INTERVAL_MS = 3000;
const COUNTER_DRIP_SPEED = 70;
const COUNTER_DRIP_LANES = [920, 840, 760, 1000];
const LATCH_SPLATTER_FIRST_DELAY_MS = 1600;
const LATCH_SPLATTER_WARNING_MS = 1000;
const LATCH_SPLATTER_INTERVAL_MS = 6500;
const LATCH_SPLATTER_SPEED = 58;
const PENDULUM_SCALE = 3;
const PENDULUM_FIRST_DRIP_MS = 1700;
const PENDULUM_DRIP_INTERVAL_MS = 2900;
const PENDULUM_DRIP_SPEED = 80;
const PENDULUM_DRIP_DAMAGE = 35;
const PENDULUM_DRIP_LANES = [1080, 1015, 955, 880];
const PENDULUM_WARNING_DURATIONS = [1200, 900, 1450, 1000];
const SPLIT_CRUST_FIRST_DRIP_MS = 1800;
const SPLIT_CRUST_WARNING_MS = 1000;
const SPLIT_CRUST_INTERVAL_MS = 6500;
const SPLIT_CRUST_DRIP_SPEED = 65;
const SPLIT_CRUST_LANE_X = 860;
const SLOW_CURE_FIRST_DRIP_MS = 1800;
const SLOW_CURE_WARNING_MS = 1100;
const SLOW_CURE_INTERVAL_MS = 17000;
const SLOW_CURE_DRIP_SPEED = 70;
const SLOW_CURE_BLOCK_DURATION_MS = 9500;
const FRACTURE_FIRST_DRIP_MS = 1200;
const FRACTURE_DRIP_WARNING_MS = 850;
const FRACTURE_DRIP_BEAT_MS = 1050;
const FRACTURE_DRIP_CYCLE_PAUSE_MS = 3600;
const FRACTURE_DRIP_SPEED = 96;
const FRACTURE_DRIP_DAMAGE = 25;
const FRACTURE_REVERSAL_GUARD_MS = 900;
const FRACTURE_DRIP_LANES = [740, 850, 960];
const FINALE_FIRST_DRIP_MS = 1450;
const FINALE_DRIP_WARNING_MS = 950;
const FINALE_DRIP_BEAT_MS = 1700;
const FINALE_DRIP_CYCLE_PAUSE_MS = 3000;
const FINALE_DRIP_SPEED = 88;
const FINALE_DRIFT_SPEED = 50;
const FINALE_DRIFT_DISTANCE = 130;
const FINALE_DRIP_DAMAGE = 25;
const FINALE_DRIP_LANES = [760, 870, 1000];
const FINALE_DRIP_DIRECTIONS = [1, -1, 1];
const TWIN_DRIFT_FIRST_WAVE_MS = 1600;
const TWIN_DRIFT_WARNING_MS = 1050;
const TWIN_DRIFT_INTERVAL_MS = 6000;
const TWIN_DRIFT_FALL_SPEED = 100;
const TWIN_DRIFT_SWEEP_SPEED = 44;
const TWIN_DRIFT_SWEEP_DISTANCE = 120;
const TWIN_DRIFT_DAMAGE = 25;
const TWIN_DRIFT_LANES = [
  { startX: 740, direction: 1 },
  { startX: 1050, direction: -1 },
];
const VISCOUS_SCALE = 2.2;
const VISCOUS_FIRST_DRIP_MS = 1400;
const VISCOUS_DRIP_WARNING_MS = 900;
const VISCOUS_DRIP_INTERVAL_MS = 4000;
const VISCOUS_DRIP_SPEED = 110;
const VISCOUS_DRIP_DAMAGE = 25;
const VISCOUS_SLOW_DURATION_MS = 2200;
const VISCOUS_SLOWED_SPEED = 70;
const VISCOUS_DRIP_LANES = [760, 850, 960];
const RAZOR_SCALE = 4;
const RAZOR_BLUEPRINT_CENTER = { x: 340, y: 360 };
const RAZOR_WALL_CENTER = { x: 895, y: 368 };
const RAZOR_FIRST_WAVE_MS = 1400;
const RAZOR_DRIP_WARNING_MS = 900;
const RAZOR_WAVE_INTERVAL_MS = 4600;
const RAZOR_SWEEP_DURATION_MS = 2200;
const RAZOR_DRIP_DAMAGE = 25;
const RAZOR_CORNER_RAILS = [
  { label: "NW", startX: 660, startY: 226, endX: 730, endY: 310 },
  { label: "NE", startX: 1130, startY: 226, endX: 1060, endY: 310 },
  { label: "SE", startX: 1130, startY: 426, endX: 1060, endY: 510 },
  { label: "SW", startX: 660, startY: 426, endX: 730, endY: 510 },
];
const RAZOR_WAVE_PAIRS = [
  [0, 2],
  [1, 3],
];
const CASCADE_FIRST_WAVE_MS = 1350;
const CASCADE_DRIP_WARNING_MS = 750;
const CASCADE_DRIP_STAGGER_MS = 450;
const CASCADE_WAVE_INTERVAL_MS = 4800;
const CASCADE_DRIP_SPEED = 118;
const CASCADE_DRIFT_SPEED = 24;
const CASCADE_DRIP_DAMAGE = 15;
const CASCADE_PATCH_DURATION_MS = 4800;
const CASCADE_PATCH_RADIUS = 22;
const CASCADE_MAX_PATCHES = 2;
const CASCADE_STALL_GRACE_MS = 1800;
const CASCADE_DRAIN_PER_SECOND = 6;
const CASCADE_REVERSAL_GUARD_MS = 1400;
const CASCADE_REVERSAL_INTEGRITY_GAIN = 10;
const CASCADE_LANES = [760, 845, 930, 1015];
const CASCADE_PATCH_SITES = [
  { edge: "outer top", x: 875, y: 264 },
  { edge: "mid right", x: 1000, y: 344 },
  { edge: "outer base", x: 890, y: 456 },
  { edge: "mid left", x: 796, y: 360 },
];
const INVERSION_ACTIVATION_WINDOW_MS = 2800;
const INVERSION_STALL_DRAIN_PER_SEC = 10;
const INVERSION_DRIP_DAMAGE = 25;
const INVERSION_HIT_COOLDOWN_MS = 900;
const INVERSION_FLIP_FLASH_MS = 700;
const INVERSION_TRACKS = [
  { label: "A", startX: 690, startY: 284, endX: 1070, endY: 324, speed: 0.36 },
  { label: "B", startX: 1070, startY: 432, endX: 690, endY: 392, speed: 0.40 },
];
const MAELSTROM_FIRST_DRIP_MS = 1200;
const MAELSTROM_DRIP_WARNING_MS = 580;
const MAELSTROM_DRIP_INTERVAL_MS = 2300;
const MAELSTROM_DRIP_SPEED = 175;
const MAELSTROM_DRIFT_SPEED = 68;
const MAELSTROM_DRIP_DAMAGE = 25;
const MAELSTROM_BLOCK_DURATION_MS = 8500;
const MAELSTROM_BLOCK_RADIUS = 24;
const MAELSTROM_MAX_BLOCKS = 2;
const MAELSTROM_REVERSAL_THAW_MS = 3000;
const MAELSTROM_LANES = [760, 890, 1010];
const MAELSTROM_BLOCK_SITES = [
  { edge: "Zone A west", x: 830, y: 427.5 },
  { edge: "Zone A east", x: 950, y: 427.5 },
  { edge: "Zone B west", x: 790, y: 265 },
  { edge: "Zone B east", x: 990, y: 265 },
];
const HEART_FIRST_DRIP_MS = 1000;
const HEART_DRIP_WARNING_MS = 560;
const HEART_DRIP_INTERVAL_MS = 1950;
const HEART_DRIP_SPEED = 165;
const HEART_DRIFT_SPEED = 46;
const HEART_DRIP_DAMAGE = 34;
const HEART_HIT_COOLDOWN_MS = 850;
const HEART_FLIP_FLASH_MS = 650;
const HEART_DRIP_LANES = [750, 840, 930, 1020];
const HEART_HAZARDS = [
  { label: "U", startX: 690, endX: 1070, y: 316, speed: 0.44 },
  { label: "L", startX: 1070, endX: 690, y: 408, speed: 0.48 },
];
const PRESSURE_SCALE = 2.5;
const PRESSURE_FIRST_DRIP_MS = 1350;
const PRESSURE_DRIP_WARNING_MS = 650;
const PRESSURE_DRIP_INTERVAL_MS = 3100;
const PRESSURE_DRIP_SPEED = 180;
const PRESSURE_DRIP_DAMAGE = 25;
const PRESSURE_CLUSTER_DURATION_MS = 4500;
const PRESSURE_CLUSTER_RADIUS = 24;
const CRUSTED_PERIMETER = [
  { edge: "upper", x: 820, y: 240 },
  { edge: "right", x: 920, y: 360 },
  { edge: "lower", x: 820, y: 480 },
  { edge: "left", x: 720, y: 360 },
];
const AMBER_LATCH_SPLATTERS = [
  { edge: "crossing", x: 850, y: 360 },
  { edge: "upper arm", x: 850, y: 260 },
  { edge: "lower arm", x: 850, y: 460 },
  { edge: "side arm", x: 800, y: 320 },
];
const SPLIT_CHECKPOINT_SPLATTERS = [
  { edge: "first path", x: SPLIT_CRUST_LANE_X, y: 435 },
  { edge: "second path", x: SPLIT_CRUST_LANE_X, y: 285 },
];
const SLOW_CURE_SPLATTERS = [
  { edge: "checkpoint 1", x: 900, y: 450 },
  { edge: "checkpoint 2", x: 870, y: 390 },
  { edge: "checkpoint 3", x: 810, y: 420 },
  { edge: "checkpoint 4", x: 780, y: 360 },
  { edge: "checkpoint 5", x: 740, y: 390 },
];
const PRESSURE_CLUSTER_SITES = [
  { edge: "upper shoulder", x: 895, y: 472.5 },
  { edge: "east turn", x: 807.5, y: 460 },
  { edge: "left hook", x: 770, y: 397.5 },
  { edge: "lower point", x: 845, y: 285 },
  { edge: "west bend", x: 920, y: 310 },
];
const BLUEPRINT_BOUNDS = { left: 255, right: 425, top: 285, bottom: 435 };
const CAVERN_BOUNDS = { left: 670, right: 1120, top: 240, bottom: 495 };
const PHASES = [
  {
    number: 1,
    name: "Cavern Entry",
    inputPath: [
      { x: 290, y: 360 },
      { x: 410, y: 360 },
    ],
    inputTolerance: 20,
    wallTolerance: 40,
    completionThreshold: 0.94,
  },
  {
    number: 2,
    name: "Hinge Calibration",
    inputPath: [
      { x: 340, y: 300 },
      { x: 340, y: 380 },
      { x: 420, y: 380 },
    ],
    inputTolerance: 24,
    wallTolerance: 48,
    completionThreshold: 0.9,
  },
  {
    number: 3,
    name: "Dual Ratios",
    inputPath: [
      { x: 330, y: 315 },
      { x: 370, y: 400 },
      { x: 410, y: 315 },
    ],
    inputTolerance: 18,
    wallTolerance: 36,
    completionThreshold: 0.9,
  },
  {
    number: 4,
    name: "Pivot Drift",
    inputPath: [
      { x: 280, y: 400 },
      { x: 315, y: 389 },
      { x: 350, y: 378 },
      { x: 385, y: 367 },
      { x: 415, y: 358 },
    ],
    inputTolerance: 11,
    wallTolerance: 22,
    checkpointRadius: 12,
    completionThreshold: 0.88,
  },
  {
    number: 5,
    name: "Resin Ghost",
    inputPath: [
      { x: 350, y: 300 },
      { x: 410, y: 410 },
      { x: 290, y: 410 },
      { x: 350, y: 300 },
    ],
    inputTolerance: 16,
    wallTolerance: 32,
    completionThreshold: 0.9,
  },
  {
    number: 6,
    name: "Node Swap",
    inputPath: [
      { x: 280, y: 335 },
      { x: 340, y: 335 },
      { x: 360, y: 390 },
      { x: 420, y: 390 },
    ],
    nodeSequence: [0, 1, 0],
    armReach: 255,
    inputTolerance: 17,
    wallTolerance: 34,
    completionThreshold: 0.88,
  },
  {
    number: 7,
    name: "Twin Loops",
    inputPath: [
      { x: 350, y: 360 },
      { x: 380, y: 330 },
      { x: 350, y: 305 },
      { x: 320, y: 330 },
      { x: 350, y: 360 },
      { x: 380, y: 390 },
      { x: 350, y: 415 },
      { x: 320, y: 390 },
      { x: 350, y: 360 },
    ],
    scaleZoneSequence: [0, 0, 0, 0, 1, 1, 1, 1],
    wallCrossing: { x: 860, y: 360 },
    inputTolerance: 14,
    wallTolerance: 28,
    completionThreshold: 0.88,
  },
  {
    number: 8,
    name: "Narrow Throat",
    inputPath: [
      { x: 295, y: 315 },
      { x: 330, y: 315 },
      { x: 330, y: 345 },
      { x: 365, y: 345 },
      { x: 365, y: 375 },
      { x: 400, y: 375 },
      { x: 400, y: 405 },
    ],
    inputTolerance: 5,
    wallTolerance: 9,
    completionThreshold: 0.92,
  },
  {
    number: 9,
    name: "Stepped Arc",
    inputPath: [
      { x: 285, y: 320 },
      { x: 325, y: 320 },
      { x: 325, y: 350 },
      { x: 355, y: 350 },
      { x: 355, y: 380 },
      { x: 385, y: 380 },
      { x: 385, y: 410 },
      { x: 415, y: 410 },
    ],
    inputTolerance: 8,
    wallTolerance: 16,
    checkpointRadius: 11,
    completionThreshold: 0.88,
  },
  {
    number: 10,
    name: "Vault Seal",
    inputPath: [
      { x: 350, y: 360 },
      { x: 350, y: 300 },
      { x: 385, y: 340 },
      { x: 305, y: 325 },
      { x: 350, y: 360 },
      { x: 350, y: 420 },
      { x: 315, y: 380 },
      { x: 395, y: 395 },
      { x: 350, y: 360 },
    ],
    scaleZoneSequence: [0, 0, 0, 0, 1, 1, 1, 1],
    wallCrossing: { x: 860, y: 360 },
    inputTolerance: 12,
    wallTolerance: 24,
    completionThreshold: 0.88,
  },
  {
    number: 11,
    name: "First Drip",
    inputPath: [
      { x: 290, y: 330 },
      { x: 350, y: 385 },
      { x: 410, y: 330 },
      { x: 350, y: 305 },
    ],
    inputTolerance: 16,
    wallTolerance: 30,
    completionThreshold: 0.9,
  },
  {
    number: 12,
    name: "Belt Tax",
    inputPath: [
      { x: 285, y: 400 },
      { x: 325, y: 380 },
      { x: 385, y: 400 },
      { x: 415, y: 375 },
    ],
    inputTolerance: 16,
    wallTolerance: 30,
    completionThreshold: 0.9,
  },
  {
    number: 13,
    name: "Crusted Sill",
    inputPath: [
      { x: 320, y: 300 },
      { x: 420, y: 300 },
      { x: 420, y: 420 },
      { x: 320, y: 420 },
      { x: 320, y: 300 },
    ],
    inputTolerance: 14,
    wallTolerance: 26,
    completionThreshold: 0.92,
  },
  {
    number: 14,
    name: "Zigzag Sap",
    inputPath: [
      { x: 280, y: 330 },
      { x: 330, y: 400 },
      { x: 380, y: 320 },
      { x: 420, y: 390 },
    ],
    inputTolerance: 15,
    wallTolerance: 30,
    completionThreshold: 0.9,
  },
  {
    number: 15,
    name: "Counter-Current",
    inputPath: [
      { x: 280, y: 390 },
      { x: 320, y: 320 },
      { x: 360, y: 390 },
      { x: 400, y: 320 },
      { x: 420, y: 390 },
    ],
    inputTolerance: 14,
    wallTolerance: 28,
    checkpointRadius: 12,
    completionThreshold: 0.9,
  },
  {
    number: 16,
    name: "Amber Latch",
    inputPath: [
      { x: 300, y: 310 },
      { x: 410, y: 410 },
      { x: 300, y: 410 },
      { x: 410, y: 310 },
      { x: 300, y: 310 },
    ],
    inputTolerance: 14,
    wallTolerance: 28,
    completionThreshold: 0.9,
  },
  {
    number: 17,
    name: "Pendulum Reach",
    inputPath: [
      { x: 325, y: 330 },
      { x: 345, y: 340 },
      { x: 365, y: 325 },
      { x: 385, y: 360 },
      { x: 405, y: 335 },
      { x: 395, y: 385 },
    ],
    inputTolerance: 9,
    wallTolerance: 28,
    completionThreshold: 0.9,
  },
  {
    number: 18,
    name: "Split Checkpoints",
    inputPaths: [
      [
        { x: 290, y: 330 },
        { x: 330, y: 315 },
        { x: 370, y: 330 },
        { x: 410, y: 315 },
      ],
      [
        { x: 290, y: 405 },
        { x: 330, y: 390 },
        { x: 370, y: 405 },
        { x: 410, y: 390 },
      ],
    ],
    inputTolerance: 12,
    wallTolerance: 28,
    completionThreshold: 0.9,
  },
  {
    number: 19,
    name: "Slow Cure",
    inputPath: [
      { x: 300, y: 330 },
      { x: 330, y: 315 },
      { x: 345, y: 345 },
      { x: 375, y: 330 },
      { x: 390, y: 360 },
      { x: 410, y: 345 },
      { x: 400, y: 390 },
    ],
    inputTolerance: 10,
    wallTolerance: 12,
    checkpointRadius: 9,
    completionThreshold: 0.9,
  },
  {
    number: 20,
    name: "Fracture Gate",
    inputPath: [
      { x: 330, y: 300 },
      { x: 365, y: 295 },
      { x: 395, y: 315 },
      { x: 410, y: 345 },
      { x: 390, y: 365 },
      { x: 410, y: 395 },
      { x: 380, y: 420 },
      { x: 350, y: 405 },
      { x: 320, y: 420 },
      { x: 290, y: 395 },
      { x: 300, y: 365 },
      { x: 280, y: 340 },
      { x: 300, y: 315 },
      { x: 330, y: 300 },
    ],
    inputTolerance: 12,
    wallTolerance: 28,
    completionThreshold: 0.9,
  },
  {
    number: 21,
    name: "Finale Breach",
    inputPath: [
      { x: 300, y: 310 },
      { x: 350, y: 305 },
      { x: 395, y: 315 },
      { x: 420, y: 350 },
      { x: 385, y: 365 },
      { x: 410, y: 415 },
      { x: 365, y: 390 },
      { x: 345, y: 365 },
      { x: 310, y: 400 },
      { x: 280, y: 370 },
      { x: 300, y: 340 },
      { x: 300, y: 310 },
    ],
    inputTolerance: 6,
    wallTolerance: 18,
    completionThreshold: 0.9,
  },
  {
    number: 22,
    name: "Pressurized Sap",
    inputPath: [
      { x: 350, y: 320 },
      { x: 370, y: 315 },
      { x: 405, y: 320 },
      { x: 420, y: 345 },
      { x: 400, y: 360 },
      { x: 420, y: 382 },
      { x: 390, y: 390 },
      { x: 360, y: 380 },
      { x: 340, y: 350 },
      { x: 350, y: 320 },
    ],
    inputTolerance: 6,
    wallTolerance: 10,
    completionThreshold: 0.9,
  },
  {
    number: 23,
    name: "Twin Drifts",
    inputPath: [
      { x: 340, y: 360 },
      { x: 395, y: 397.5 },
      { x: 350, y: 410 },
      { x: 275, y: 397.5 },
      { x: 340, y: 360 },
      { x: 255, y: 360 },
      { x: 280, y: 325 },
      { x: 350, y: 312.5 },
      { x: 340, y: 360 },
      { x: 400, y: 325 },
      { x: 417.5, y: 360 },
      { x: 395, y: 397.5 },
    ],
    inputTolerance: 11,
    wallTolerance: 24,
    completionThreshold: 0.9,
  },
  {
    number: 24,
    name: "Viscous Lock",
    inputPath: [
      { x: 340, y: 360 },
      { x: 300, y: 330 },
      { x: 275, y: 360 },
      { x: 300, y: 390 },
      { x: 340, y: 410 },
      { x: 380, y: 390 },
      { x: 405, y: 360 },
      { x: 380, y: 330 },
      { x: 340, y: 310 },
      { x: 340, y: 360 },
    ],
    inputTolerance: 10,
    wallTolerance: 22,
    completionThreshold: 0.9,
  },
  {
    number: 26,
    name: "Razor Scale",
    inputPath: [
      { x: 340, y: 360 },
      { x: 390, y: 385 },
      { x: 340, y: 386 },
      { x: 290, y: 385 },
      { x: 290, y: 335 },
      { x: 340, y: 334 },
      { x: 390, y: 335 },
      { x: 390, y: 385 },
    ],
    inputTolerance: 5,
    wallTolerance: 20,
    completionThreshold: 0.9,
  },
  {
    number: 27,
    name: "Amber Cascade",
    inputPath: [
      { x: 265, y: 312 },
      { x: 405, y: 312 },
      { x: 405, y: 408 },
      { x: 280, y: 408 },
      { x: 280, y: 330 },
      { x: 382, y: 330 },
      { x: 382, y: 390 },
      { x: 302, y: 390 },
      { x: 302, y: 344 },
      { x: 340, y: 360 },
    ],
    inputTolerance: 9,
    wallTolerance: 22,
    completionThreshold: 0.9,
  },
  {
    number: 28,
    name: "Inversion Core",
    inputPath: [
      { x: 340, y: 312 },
      { x: 400, y: 334 },
      { x: 400, y: 386 },
      { x: 340, y: 408 },
      { x: 280, y: 386 },
      { x: 280, y: 334 },
      { x: 340, y: 312 },
    ],
    inputTolerance: 10,
    wallTolerance: 22,
    checkpointRadius: 12,
    completionThreshold: 0.9,
  },
  {
    number: 29,
    name: "Fossil Maelstrom",
    inputPath: [
      { x: 340, y: 360 },
      { x: 300, y: 315 },
      { x: 340, y: 305 },
      { x: 380, y: 315 },
      { x: 340, y: 360 },
      { x: 300, y: 398 },
      { x: 340, y: 400 },
      { x: 380, y: 398 },
      { x: 340, y: 360 },
    ],
    wallCrossing: { x: 890, y: 360 },
    scaleZoneSequence: [0, 0, 0, 0, 1, 1, 1, 1],
    inputTolerance: 6,
    wallTolerance: 14,
    completionThreshold: 0.9,
  },
  {
    number: 30,
    name: "Heart of Amber",
    inputPaths: [
      [
        { x: 340, y: 408 },
        { x: 268, y: 382 },
        { x: 280, y: 326 },
        { x: 340, y: 312 },
        { x: 400, y: 326 },
        { x: 412, y: 382 },
        { x: 340, y: 408 },
      ],
      [
        { x: 340, y: 388 },
        { x: 300, y: 360 },
        { x: 340, y: 332 },
        { x: 380, y: 360 },
        { x: 340, y: 388 },
      ],
    ],
    inputTolerance: 8,
    wallTolerance: 18,
    completionThreshold: 0.9,
  },
];

const state = {
  phaseIndex: 0,
  checkpointIndex: 0,
  driftEpoch: 0,
  scaleIndex: 0,
  scaleChanged: false,
  activeNode: 0,
  burstSegmentIndex: 0,
  carrierOffset: { x: 0, y: 0 },
  lastTraceMoveAt: 0,
  lastDecayAt: 0,
  lastCoveredSegment: 0,
  lastCoveredIndex: 0,
  traceDecaying: false,
  tension: 0,
  lastTensionAt: 0,
  lost: false,
  tutorialLocked: false,
  active: false,
  won: false,
  previousSample: null,
  activations: 0,
  beltReversed: false,
  activationPips: 0,
  resinDrips: [],
  resinBlocks: [],
  resinBlocksCreated: 0,
  nextDripAt: 0,
  nextDripLane: 0,
  fractureCycle: 1,
  phase20ReversalGuardUntil: 0,
  finaleCycle: 1,
  twinDriftWaves: 0,
  twinDriftWavesCleared: 0,
  effectorSlowUntil: 0,
  lastEffectorMoveAt: 0,
  viscousDripsPassed: 0,
  razorWaves: 0,
  razorWavesCleared: 0,
  cascadeWaves: 0,
  cascadeWavesCleared: 0,
  cascadeReversalGuardUntil: 0,
  lastCascadeProgressAt: 0,
  lastCascadeDrainAt: 0,
  inversionProgress: [0.1, 0.25],
  inversionCooldowns: [0, 0],
  lastInversionActivationAt: 0,
  lastInversionUpdateAt: 0,
  inversionFlipFlashUntil: 0,
  maelstromBlocksCreated: 0,
  heartHazardProgress: [0.15, 0.35],
  heartHazardCooldowns: [0, 0],
  lastHeartUpdateAt: 0,
  heartFlipFlashUntil: 0,
  heartRestarts: 0,
  integrity: 100,
  nodeLatched: false,
  nodeLocks: 0,
  splitPathIndex: 0,
  splitCoverage: [],
  splitTrace: [],
  beltNodeX: BELT_TAX_NODE_MIN_X,
  lastBeltNodeUpdateAt: 0,
  overshooting: false,
  armClamped: false,
  pointer: { x: 290, y: 360 },
  coverage: [],
  coverageByScale: [],
  trace: [],
  traceByScale: [],
  traceBreak: false,
};

function currentPhase() {
  return PHASES[state.phaseIndex];
}

function currentInputPath() {
  const phase = currentPhase();
  if ([18, 30].includes(phase.number)) return phase.inputPaths[state.splitPathIndex];
  if (phase.number !== 8) return phase.inputPath;
  return phase.inputPath.map((point) => ({
    x: point.x + state.carrierOffset.x,
    y: point.y + state.carrierOffset.y,
  }));
}

function currentScale() {
  if (currentPhase().number === 17) return PENDULUM_SCALE;
  if (currentPhase().number === 22) return PRESSURE_SCALE;
  if (currentPhase().number === 24) return VISCOUS_SCALE;
  if (currentPhase().number === 26) return RAZOR_SCALE;
  return [3, 7, 10, 29].includes(currentPhase().number)
    ? SCALE_MULTIPLIERS[state.scaleIndex]
    : SCALE;
}

function currentPivot(scale = currentScale()) {
  const phase = currentPhase();
  if ([7, 10, 29].includes(phase.number)) {
    const crossing = phase.inputPath[0];
    return {
      x: (phase.wallCrossing.x + scale * crossing.x) / (1 + scale),
      y: (phase.wallCrossing.y + scale * crossing.y) / (1 + scale),
    };
  }
  if (phase.number === 26) {
    return {
      x: (RAZOR_WALL_CENTER.x + scale * RAZOR_BLUEPRINT_CENTER.x) / (1 + scale),
      y: (RAZOR_WALL_CENTER.y + scale * RAZOR_BLUEPRINT_CENTER.y) / (1 + scale),
    };
  }
  if (phase.number !== 4) return { x: PIVOT_X, y: PIVOT_Y };
  const elapsed = (performance.now() - state.driftEpoch) / 1000;
  return {
    x: PIVOT_X + Math.sin(elapsed * 0.65) * 8,
    y: PIVOT_Y + Math.cos(elapsed * 0.48) * 5,
  };
}

function setStatus(message) {
  statusText.textContent = message;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function toCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * WIDTH,
    y: ((event.clientY - bounds.top) / bounds.height) * HEIGHT,
  };
}

function project(point, scale = currentScale(), pivot = currentPivot(scale)) {
  return {
    x: pivot.x - scale * (point.x - pivot.x),
    y: pivot.y - scale * (point.y - pivot.y),
  };
}

function nearestPathSegment(point) {
  const phase = currentPhase();
  const path = currentInputPath();
  let nearest = null;

  const firstSegment = phase.number === 8 ? state.burstSegmentIndex : 0;
  const endSegment = phase.number === 8 ? firstSegment + 1 : path.length - 1;
  for (let index = firstSegment; index < endSegment; index += 1) {
    const start = path[index];
    const end = path[index + 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const t = clamp(
      ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared,
      0,
      1,
    );
    const projectedPoint = { x: start.x + t * dx, y: start.y + t * dy };
    const distance = Math.hypot(point.x - projectedPoint.x, point.y - projectedPoint.y);

    const tiedNodePrefersCandidate =
      phase.number === 6 &&
      nearest &&
      Math.abs(distance - nearest.distance) < 0.001 &&
      phase.nodeSequence[index] === state.activeNode &&
      phase.nodeSequence[nearest.segment] !== state.activeNode;
    const previousSegment = state.previousSample ? state.previousSample.segment : null;
    const tiedTracePrefersCandidate =
      [7, 10, 23, 24, 26, 27, 28, 29, 30].includes(phase.number) &&
      nearest &&
      Math.abs(distance - nearest.distance) < 0.001 &&
      previousSegment !== null &&
      Math.abs(index - previousSegment) === 1 &&
      Math.abs(nearest.segment - previousSegment) !== 1;
    const tiedZonePrefersCandidate =
      [7, 10, 29].includes(phase.number) &&
      nearest &&
      Math.abs(distance - nearest.distance) < 0.001 &&
      phase.scaleZoneSequence[index] === state.scaleIndex &&
      phase.scaleZoneSequence[nearest.segment] !== state.scaleIndex;
    if (
      !nearest ||
      distance < nearest.distance ||
      tiedNodePrefersCandidate ||
      tiedTracePrefersCandidate ||
      tiedZonePrefersCandidate
    ) {
      nearest = { segment: index, t, distance };
    }
  }

  return nearest;
}

function progress() {
  let covered = 0;
  if ([18, 30].includes(currentPhase().number)) {
    const sampleCount = state.splitCoverage.reduce((count, path) =>
      count + path.length * COVERAGE_SAMPLES,
    0);
    for (const path of state.splitCoverage) {
      for (const segment of path) {
        for (const sample of segment) covered += sample;
      }
    }
    return sampleCount === 0 ? 0 : covered / sampleCount;
  }
  if ([7, 10, 29].includes(currentPhase().number)) {
    for (let index = 0; index < currentPhase().scaleZoneSequence.length; index += 1) {
      const zone = currentPhase().scaleZoneSequence[index];
      for (const sample of state.coverageByScale[zone][index]) covered += sample;
    }
    return covered / (currentPhase().scaleZoneSequence.length * COVERAGE_SAMPLES);
  }
  for (const segment of state.coverage) {
    for (const sample of segment) covered += sample;
  }
  return covered / (state.coverage.length * COVERAGE_SAMPLES);
}

function segmentProgress(segment) {
  let covered = 0;
  for (const sample of segment) covered += sample;
  return covered / COVERAGE_SAMPLES;
}

function phaseComplete() {
  const phase = currentPhase();
  if (phase.number === 12) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      progress() >= phase.completionThreshold
    );
  }
  if (phase.number === 24) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.viscousDripsPassed > 0 &&
      state.resinDrips.length === 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 26) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.razorWavesCleared >= 1 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 27) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.cascadeWavesCleared >= 1 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 28) {
    return (
      state.activations >= 6 &&
      state.checkpointIndex === phase.inputPath.length - 2 &&
      state.integrity > 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 29) {
    return (
      state.scaleChanged &&
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.maelstromBlocksCreated > 0 &&
      phase.scaleZoneSequence.every((zone, index) =>
        segmentProgress(state.coverageByScale[zone][index]) >= phase.completionThreshold,
      )
    );
  }
  if (phase.number === 30) {
    return (
      state.splitPathIndex === 1 &&
      state.activations >= 6 &&
      state.integrity > 0 &&
      state.splitCoverage.every((path) =>
        path.every((segment) => segmentProgress(segment) >= phase.completionThreshold),
      )
    );
  }
  if (phase.number === 16) {
    return (
      state.activations >= 3 &&
      state.nodeLocks > 0 &&
      !state.nodeLatched &&
      state.resinBlocksCreated > 0 &&
      state.resinBlocks.length === 0 &&
      progress() >= phase.completionThreshold
    );
  }
  if (phase.number === 18) {
    return (
      state.activations >= 3 &&
      state.splitPathIndex === 1 &&
      state.resinBlocksCreated > 0 &&
      state.resinBlocks.length === 0 &&
      state.splitCoverage.every((path) =>
        path.every((segment) => segmentProgress(segment) >= phase.completionThreshold),
      )
    );
  }
  if (phase.number === 19) {
    return (
      state.activations >= 3 &&
      state.checkpointIndex === phase.inputPath.length - 2 &&
      state.resinBlocksCreated > 0 &&
      state.resinBlocks.length === 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 20) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 21) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 22) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.resinBlocksCreated > 0 &&
      state.resinBlocks.length === 0 &&
      state.resinDrips.length === 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 23) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      state.twinDriftWavesCleared >= 2 &&
      state.resinDrips.length === 0 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if (phase.number === 13) {
    return (
      state.activations >= 3 &&
      state.resinBlocksCreated > 0 &&
      state.resinBlocks.length === 0 &&
      progress() >= phase.completionThreshold
    );
  }
  if ([14, 17].includes(phase.number)) {
    return (
      state.activations >= 3 &&
      state.integrity > 0 &&
      progress() >= phase.completionThreshold
    );
  }
  if (phase.number === 15) {
    return (
      state.activations >= 3 &&
      state.checkpointIndex === phase.inputPath.length - 2 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if ([4, 9, 15].includes(phase.number)) {
    return (
      state.checkpointIndex === phase.inputPath.length - 2 &&
      state.tension < 100 &&
      state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
    );
  }
  if ([7, 10].includes(phase.number)) {
    return phase.scaleZoneSequence.every((zone, index) =>
      segmentProgress(state.coverageByScale[zone][index]) >= phase.completionThreshold,
    );
  }
  if (phase.number !== 3) return progress() >= phase.completionThreshold;
  return state.scaleChanged && state.coverageByScale.some((scaleCoverage) =>
    scaleCoverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold),
  );
}

function setCoverage(segmentIndex, t1, t2) {
  const low = clamp(Math.floor(Math.min(t1, t2) * COVERAGE_SAMPLES), 0, COVERAGE_SAMPLES - 1);
  const high = clamp(Math.ceil(Math.max(t1, t2) * COVERAGE_SAMPLES), 0, COVERAGE_SAMPLES - 1);
  let gained = false;
  for (let index = low; index <= high; index += 1) {
    if (state.coverage[segmentIndex][index] === 0) gained = true;
    state.coverage[segmentIndex][index] = 1;
  }
  if (gained && currentPhase().number === 27) {
    state.lastCascadeProgressAt = performance.now();
  }
}

function samplePointer() {
  const phase = currentPhase();
  if (state.won || state.lost) return;
  if (phase.number === 6 && state.armClamped) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus("Maximum arm reach reached. The linkage remains attached to the fossilized pivot.");
    return;
  }
  const nearest = nearestPathSegment(state.pointer);
  if (nearest.distance > phase.inputTolerance) {
    state.previousSample = null;
    state.traceBreak = true;
    if (phase.number === 8 && state.active) {
      setStatus("Narrow corridor missed. Release, reposition, and start a fresh burst at the corner.");
    } else if (phase.number === 9) {
      state.overshooting = true;
      setStatus("Wall overshoot! Steer back into the projection corridor before tension maxes out.");
    }
    return;
  }
  if ([19, 22, 26, 29, 30].includes(phase.number) && nearest.distance * currentScale() > phase.wallTolerance) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus(
      phase.number === 22
        ? "Pressure trace overshot the wall corridor. Release the clamp and re-center before tracing."
        : phase.number === 26
          ? "Razor scale slip: micro-adjust back into the narrow 4.0× corridor."
          : phase.number === 29
            ? "Maelstrom tolerance exceeded! Center inside the tight dual-scale corridor."
            : phase.number === 30
              ? "Heart corridor slipped! Re-center inside the amber master blueprint."
              : "Stylus angle left the narrow wall corridor. Feather back onto the highlighted checkpoint line.",
    );
    return;
  }

  if (phase.number === 9 && state.overshooting) {
    state.overshooting = false;
    setStatus(`Overshoot recovered at ${Math.round(state.tension)}% tension. Continue to the next checkpoint.`);
  }

  if (phase.number === 6 && phase.nodeSequence[nearest.segment] !== state.activeNode) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus(`Switch to linkage node ${phase.nodeSequence[nearest.segment] === 0 ? "A" : "B"} to trace this segment.`);
    return;
  }

  if ([7, 10, 29].includes(phase.number) && phase.scaleZoneSequence[nearest.segment] !== state.scaleIndex) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus(
      phase.number === 10
        ? `Switch to Zone ${phase.scaleZoneSequence[nearest.segment] === 0 ? "A" : "B"} to trace this seal arm.`
        : phase.number === 29
          ? `Press T to swap to Zone ${phase.scaleZoneSequence[nearest.segment] === 0 ? "A (1.5×)" : "B (2.5×)"} for this wing.`
          : `Switch to Zone ${phase.scaleZoneSequence[nearest.segment] === 0 ? "A" : "B"} to trace this loop.`,
    );
    return;
  }

  const output = project(state.pointer);
  if (
    [21, 26].includes(phase.number) &&
    (output.x < CAVERN_BOUNDS.left ||
      output.x > CAVERN_BOUNDS.right ||
      output.y < CAVERN_BOUNDS.top ||
      output.y > CAVERN_BOUNDS.bottom)
  ) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus("Stylus exceeded wall reach. Steer the projected tip back inside the amber boundary before tracing.");
    return;
  }
  if (
    phase.number === 19 &&
    state.resinBlocks.some(
      (block) => Math.hypot(output.x - block.x, output.y - block.y) <= block.radius,
    )
  ) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus("Slow-cure resin blocks this checkpoint. Trace open segments and wait for the crust to clear.");
    return;
  }

  if ([4, 9, 15, 19, 28].includes(phase.number)) {
    const path = currentInputPath();
    const checkpointCount = phase.inputPath.length - 2;
    const checkpoint = state.checkpointIndex < checkpointCount
      ? path[state.checkpointIndex + 1]
      : null;
    if (
      [4, 9, 19, 28].includes(phase.number) &&
      checkpoint &&
      Math.hypot(state.pointer.x - checkpoint.x, state.pointer.y - checkpoint.y) <= phase.checkpointRadius
    ) {
      state.checkpointIndex += 1;
      setStatus(
        state.checkpointIndex === checkpointCount
          ? phase.number === 19
            ? "All seal checkpoints matched. The cavern seal is ready to break."
            : phase.number === 28
              ? "All five core checkpoints locked! Finish the final segment."
              : "All checkpoints matched. The final wall stroke is unlocked."
          : phase.number === 19
            ? `Seal checkpoint ${state.checkpointIndex}/${checkpointCount} matched. Plan the next activation before the reversal chime.`
            : phase.number === 28
              ? `Core checkpoint ${state.checkpointIndex}/${checkpointCount} locked. Keep pulsing through the inversions!`
              : `Checkpoint ${state.checkpointIndex} matched. Feather toward checkpoint ${state.checkpointIndex + 1}.`,
      );
    }
    if (nearest.segment > state.checkpointIndex) {
      state.previousSample = null;
      state.traceBreak = true;
      setStatus(`Match checkpoint ${state.checkpointIndex + 1} before tracing the next segment.`);
      return;
    }
  }

  if (
    [13, 16, 18, 22, 27, 29].includes(phase.number) &&
    state.resinBlocks.some(
      (block) => Math.hypot(output.x - block.x, output.y - block.y) <= block.radius,
    )
  ) {
    state.previousSample = null;
    state.traceBreak = true;
    setStatus(
      phase.number === 16
        ? "Hardened wall splatter blocks this stroke. Trace the clear hourglass arms until it thaws."
        : phase.number === 18
          ? "Hardened resin blocks this split-path segment. Trace the open path, then return after it thaws."
          : phase.number === 22
            ? "Hardened sap blocks this clamp. Release and trace open segments until the cluster thaws."
            : phase.number === 27
              ? "Hardened cascade patch blocks the spiral. Trigger a third-activation reversal to clear it fast."
              : phase.number === 29
                ? "Lingering maelstrom block seals this wing. Swap zones or trigger a reversal to thaw it faster."
                : "Hardened resin blocks this edge. Trace the clear perimeter and return after it thaws.",
    );
    return;
  }
  if (
    currentPhase().number === 3 &&
    (output.x < CAVERN_BOUNDS.left ||
      output.x > CAVERN_BOUNDS.right ||
      output.y < CAVERN_BOUNDS.top ||
      output.y > CAVERN_BOUNDS.bottom)
  ) {
    state.overshooting = true;
    state.previousSample = null;
    state.traceBreak = true;
    setStatus(`Stylus beyond cavern bounds at ${currentScale().toFixed(1)}×. Switch scale or return to the V.`);
    return;
  }
  state.overshooting = false;
  if (phase.number === 7) {
    if (state.traceDecaying) setStatus("Steady tracing restored. Wall progress is stable.");
    state.traceDecaying = false;
    state.lastTraceMoveAt = performance.now();
    state.lastDecayAt = 0;
  }

  const previous = state.previousSample;
  if (!previous) {
    setCoverage(nearest.segment, nearest.t, nearest.t);
  } else if (previous.segment === nearest.segment) {
    setCoverage(nearest.segment, previous.t, nearest.t);
  } else if (nearest.segment === previous.segment + 1) {
    setCoverage(previous.segment, previous.t, 1);
    setCoverage(nearest.segment, 0, nearest.t);
  } else if (nearest.segment === previous.segment - 1) {
    setCoverage(previous.segment, previous.t, 0);
    setCoverage(nearest.segment, 1, nearest.t);
  }
  state.previousSample = { segment: nearest.segment, t: nearest.t };
  if ([7, 10, 29].includes(phase.number)) {
    state.lastCoveredSegment = nearest.segment;
    state.lastCoveredIndex = clamp(
      Math.round(nearest.t * (COVERAGE_SAMPLES - 1)),
      0,
      COVERAGE_SAMPLES - 1,
    );
  }

  const last = state.trace[state.trace.length - 1];
  if (!last || Math.hypot(last.x - output.x, last.y - output.y) > 2) {
    state.trace.push({ ...output, breakBefore: state.traceBreak });
    state.traceBreak = false;
  }

  if (phaseComplete()) finishPhase();
}

function registerActivation() {
  state.activations += 1;
  state.activationPips = state.activations % 3 || 3;
  if (state.activations % 3 !== 0) return false;

  state.beltReversed = !state.beltReversed;
  if (currentPhase().number === 8) shiftBlueprintCarrier();
  return true;
}

function feedSecondSplitPath() {
  const phase = currentPhase();
  if (
    ![18, 30].includes(phase.number) ||
    state.splitPathIndex !== 0 ||
    !state.coverage.every((segment) => segmentProgress(segment) >= phase.completionThreshold)
  ) {
    return false;
  }

  state.splitPathIndex = 1;
  state.coverage = state.splitCoverage[1];
  state.trace = state.splitTrace[1];
  state.pointer = { ...phase.inputPaths[1][0] };
  state.previousSample = null;
  state.traceBreak = true;
  return true;
}

function beginActivation() {
  if (!state.tutorialLocked || state.won || state.lost || state.active) return;
  state.active = true;
  state.previousSample = null;
  state.traceBreak = true;
  const reversalTriggered = registerActivation();
  if (currentPhase().number === 28) {
    state.lastInversionActivationAt = performance.now();
  }
  const splitPathFed = reversalTriggered && feedSecondSplitPath();
  if (currentPhase().number === 7) {
    state.traceDecaying = false;
    state.lastTraceMoveAt = performance.now();
    state.lastDecayAt = 0;
  }

  if (reversalTriggered) {
    if (currentPhase().number === 8) {
      setStatus(`Activation ${state.activations}: both belts reversed and the blueprint carrier shifted gently.`);
    } else if (currentPhase().number === 12) {
      setStatus(
        state.beltReversed
          ? "Activation 3: both belts reversed and the blueprint node is moving away from the drip lane."
          : `Activation ${state.activations}: both belts reversed; the node is moving toward the drip lane.`,
      );
    } else if (currentPhase().number === 17) {
      setStatus(`Activation ${state.activations}: both flanking belts reversed. Watch the active trace corridor.`);
    } else if (currentPhase().number === 18) {
      setStatus(
        splitPathFed
          ? "Third activation reversed both belts and fed the stylus to Path 2."
          : state.splitPathIndex === 0
            ? "Both belts reversed. Finish Path 1; the next third activation will feed Path 2."
            : "Both belts reversed. Continue tracing Path 2 around the single drip lane.",
      );
    } else if (currentPhase().number === 19) {
      setStatus(`Activation ${state.activations}: both flanking belts reversed. Checkpoint ${state.checkpointIndex}/5 remains in order.`);
    } else if (currentPhase().number === 20) {
      state.phase20ReversalGuardUntil = performance.now() + FRACTURE_REVERSAL_GUARD_MS;
      setStatus(`Activation ${state.activations}: both belts reversed. Counterflow shields the stylus for one beat.`);
    } else if (currentPhase().number === 22) {
      setStatus(`Activation ${state.activations}: both adjacent conveyors whip into reverse. Release the clamp at the next corner.`);
    } else if (currentPhase().number === 23) {
      setStatus(`Activation ${state.activations}: both conveyors reversed. Trace during the clear beat between opposing drifts.`);
    } else if (currentPhase().number === 24) {
      state.effectorSlowUntil = 0;
      state.lastEffectorMoveAt = 0;
      setStatus(`Activation ${state.activations}: both belts reversed and effector momentum restored.`);
    } else if (currentPhase().number === 26) {
      setStatus(`Activation ${state.activations}: adjacent conveyors reversed; the next corner-drip wave flips direction.`);
    } else if (currentPhase().number === 27) {
      const now = performance.now();
      state.cascadeReversalGuardUntil = now + CASCADE_REVERSAL_GUARD_MS;
      state.lastCascadeProgressAt = now;
      state.integrity = clamp(state.integrity + CASCADE_REVERSAL_INTEGRITY_GAIN, 0, 100);
      const clearedPatch = state.resinBlocks.length > 0;
      if (clearedPatch) state.resinBlocks.shift();
      setStatus(
        clearedPatch
          ? `Activation ${state.activations}: reversal beat cleared a hardened patch and stabilized the spiral (+${CASCADE_REVERSAL_INTEGRITY_GAIN}% integrity).`
          : `Activation ${state.activations}: reversal beat reversed both conveyors and centered cavern stability (+${CASCADE_REVERSAL_INTEGRITY_GAIN}% integrity).`,
      );
    } else if (currentPhase().number === 28) {
      state.inversionFlipFlashUntil = performance.now() + INVERSION_FLIP_FLASH_MS;
      setStatus(
        `Activation ${state.activations}: belts inverted! Both moving drip trajectories reversed direction.`,
      );
    } else if (currentPhase().number === 29) {
      for (const block of state.resinBlocks) {
        block.thawsAt -= MAELSTROM_REVERSAL_THAW_MS;
      }
      state.resinBlocks = state.resinBlocks.filter((block) => block.thawsAt > performance.now());
      setStatus(
        `Activation ${state.activations}: maelstrom reversed! Drift flipped and lingering blocks thawed 3s faster.`,
      );
    } else if (currentPhase().number === 30) {
      state.heartFlipFlashUntil = performance.now() + HEART_FLIP_FLASH_MS;
      setStatus(
        splitPathFed
          ? `Activation ${state.activations}: Heart shell complete! Belts reversed and Inner Core unlocked.`
          : `Activation ${state.activations}: Heart reversal! Conveyors, drips, and moving hazards inverted.`,
      );
    } else if ([3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 21, 22].includes(currentPhase().number)) {
      setStatus(`Activation ${state.activations}: both adjacent belts reversed. All three pips lit.`);
    } else {
      setStatus(`Activation ${state.activations}: the idle conveyor reversed direction.`);
    }
    if (currentPhase().number === 12 && phaseComplete()) finishPhase();
  } else {
    setStatus(
      currentPhase().number === 7
        ? `Pantograph activated (${state.activations}). Keep a steady pace through the loops.`
        : currentPhase().number === 10
          ? `Pantograph activated (${state.activations}). Trace the star seal; switch zones at the hub.`
          : currentPhase().number === 11
            ? `Pantograph activated (${state.activations}). Read the glowing cracks and watch for falling resin.`
            : currentPhase().number === 12
              ? `Pantograph activated (${state.activations}). Track the node and time the third-activation reversal.`
            : currentPhase().number === 13
              ? `Pantograph activated (${state.activations}). Trace an open edge; both belts reverse on activation three.`
            : currentPhase().number === 14
              ? `Pantograph activated (${state.activations}). Watch the staggered cracks; pause during falling drips.`
            : currentPhase().number === 15
              ? `Pantograph activated (${state.activations}). Reach the next checkpoint before the third-activation shortcut.`
            : currentPhase().number === 16
              ? `Pantograph activated (${state.activations}). Node locks also count toward the reversal beat.`
            : currentPhase().number === 18
              ? `Activation ${state.activations}. Trace Path ${state.splitPathIndex + 1}; plan the third activation to feed Path 2.`
            : currentPhase().number === 19
              ? `Activation ${state.activations}. Checkpoint ${state.checkpointIndex}/5; plan the next step before the 3-pip chime.`
            : currentPhase().number === 20
              ? `Activation ${state.activations}. Read the drip rhythm; reserve the reversal beat for a falling lane.`
            : currentPhase().number === 21
              ? `Activation ${state.activations}. Track the moving resin and stay inside wall reach.`
            : currentPhase().number === 22
              ? `Clamp engaged (${state.activations}). Trace a short segment, then release before the next fast drip.`
            : currentPhase().number === 23
              ? `Activation ${state.activations}. Track both drifts and reserve the clear beat for your next trace.`
            : currentPhase().number === 24
              ? `Activation ${state.activations}. Trace through the hardening drips; the third reversal restores momentum.`
            : currentPhase().number === 26
              ? `Activation ${state.activations}. Micro-adjust at ${RAZOR_SCALE.toFixed(1)}× and watch the outer wall corners.`
            : currentPhase().number === 27
              ? `Activation ${state.activations}. Keep tracing the spiral; ride the third reversal to clear patches and stabilize.`
            : currentPhase().number === 28
              ? `Core pulse ${state.activations}. Track A & B flip on the next third-activation beat.`
            : currentPhase().number === 29
              ? `Activation ${state.activations}. Swap zones (T) around lingering blocks; 3rd flip thaws them faster.`
            : currentPhase().number === 30
              ? `Activation ${state.activations}. Part ${state.splitPathIndex + 1}/2 — brace for the next conveyor flip!`
            : currentPhase().number === 8
              ? `Short burst ${state.activations}. Trace one corridor segment, then release at the corner.`
              : `Pantograph activated (${state.activations}). Trace the miniature line.`,
    );
  }
}

function useCounterCurrentShortcut() {
  const phase = currentPhase();
  if (phase.number !== 15 || state.activations % 3 !== 0) return;

  const checkpointCount = phase.inputPath.length - 2;
  if (state.checkpointIndex >= checkpointCount) {
    setStatus(`Activation ${state.activations}: both belts reversed. Finish the final wall stroke.`);
    return;
  }

  const segmentIndex = state.checkpointIndex;
  const path = currentInputPath();
  const start = path[segmentIndex];
  const checkpoint = path[segmentIndex + 1];
  state.coverage[segmentIndex].fill(1);
  state.trace.push(
    { ...project(start), breakBefore: true },
    { ...project(checkpoint), breakBefore: false },
  );
  state.checkpointIndex += 1;
  state.pointer = { ...checkpoint };
  state.previousSample = null;
  state.traceBreak = true;
  setStatus(
    `Activation ${state.activations}: both belts reversed; counter-current shortcut reached checkpoint ${state.checkpointIndex}/${checkpointCount}.`,
  );
}

function updateBeltTaxNode() {
  if (
    currentPhase().number !== 12 ||
    !state.tutorialLocked ||
    state.won ||
    state.lost
  ) return;

  const now = performance.now();
  if (!state.lastBeltNodeUpdateAt) {
    state.lastBeltNodeUpdateAt = now;
    return;
  }
  const elapsed = clamp((now - state.lastBeltNodeUpdateAt) / 1000, 0, 0.1);
  state.lastBeltNodeUpdateAt = now;
  const direction = state.beltReversed ? -1 : 1;
  state.beltNodeX = clamp(
    state.beltNodeX + direction * BELT_TAX_NODE_SPEED * elapsed,
    BELT_TAX_NODE_MIN_X,
    BELT_TAX_NODE_MAX_X,
  );
}

function updateResinDrips() {
  const phase = currentPhase();
  if (![11, 12].includes(phase.number) || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  const beltTax = phase.number === 12;
  const firstDelay = beltTax ? BELT_TAX_DRIP_FIRST_DELAY_MS : RESIN_FIRST_DELAY_MS;
  const warningDuration = beltTax ? BELT_TAX_DRIP_WARNING_MS : RESIN_WARNING_MS;
  const dripInterval = beltTax ? BELT_TAX_DRIP_INTERVAL_MS : RESIN_DRIP_INTERVAL_MS;
  const dripSpeed = beltTax ? BELT_TAX_DRIP_SPEED : RESIN_DRIP_SPEED;
  if (!state.nextDripAt) state.nextDripAt = now + firstDelay;
  if (now >= state.nextDripAt) {
    state.resinDrips.push({
      lane: beltTax ? 0 : state.nextDripLane,
      x: beltTax ? BELT_TAX_DRIP_X : RESIN_LANES[state.nextDripLane],
      y: 205,
      startedAt: now,
      falling: false,
      hitNode: false,
    });
    if (!beltTax) state.nextDripLane = (state.nextDripLane + 1) % RESIN_LANES.length;
    state.nextDripAt = now + dripInterval;
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  const blueprintNode = beltTax
    ? project({ x: state.beltNodeX, y: BELT_TAX_NODE_Y })
    : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= warningDuration;
    drip.y = drip.falling
      ? 205 + ((elapsed - warningDuration) / 1000) * dripSpeed
      : 205;
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      !beltTax &&
      state.active &&
      drip.falling &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      losePhase();
      return;
    }
    if (
      beltTax &&
      drip.falling &&
      !drip.hitNode &&
      Math.hypot(blueprintNode.x - drip.x, blueprintNode.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitNode = true;
      state.integrity = clamp(state.integrity - BELT_TAX_INTEGRITY_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      setStatus(
        `Resin struck the blueprint node. Integrity ${state.integrity}%; reverse the belt to pull it clear.`,
      );
    }
  }
  state.resinDrips = activeDrops;
}

function updateCrustedBlocks() {
  const phase = currentPhase();
  if (![13, 16, 18, 19, 22].includes(phase.number) || !state.tutorialLocked || state.won || state.lost) return;

  const amberLatch = phase.number === 16;
  const splitCheckpoints = phase.number === 18;
  const slowCure = phase.number === 19;
  const pressureSap = phase.number === 22;
  const splatterSites = amberLatch
    ? AMBER_LATCH_SPLATTERS
    : splitCheckpoints
      ? SPLIT_CHECKPOINT_SPLATTERS
      : slowCure
        ? SLOW_CURE_SPLATTERS
        : pressureSap
          ? PRESSURE_CLUSTER_SITES
          : CRUSTED_PERIMETER;
  const firstDelay = amberLatch
    ? LATCH_SPLATTER_FIRST_DELAY_MS
    : splitCheckpoints
      ? SPLIT_CRUST_FIRST_DRIP_MS
      : slowCure
        ? SLOW_CURE_FIRST_DRIP_MS
        : pressureSap
          ? PRESSURE_FIRST_DRIP_MS
          : CRUSTED_FIRST_DRIP_MS;
  const warningDuration = amberLatch
    ? LATCH_SPLATTER_WARNING_MS
    : splitCheckpoints
      ? SPLIT_CRUST_WARNING_MS
      : slowCure
        ? SLOW_CURE_WARNING_MS
        : pressureSap
          ? PRESSURE_DRIP_WARNING_MS
          : CRUSTED_DRIP_WARNING_MS;
  const interval = amberLatch
    ? LATCH_SPLATTER_INTERVAL_MS
    : splitCheckpoints
      ? SPLIT_CRUST_INTERVAL_MS
      : slowCure
        ? SLOW_CURE_INTERVAL_MS
        : pressureSap
          ? PRESSURE_DRIP_INTERVAL_MS
          : CRUSTED_DRIP_INTERVAL_MS;
  const dripSpeed = amberLatch
    ? LATCH_SPLATTER_SPEED
    : splitCheckpoints
      ? SPLIT_CRUST_DRIP_SPEED
      : slowCure
        ? SLOW_CURE_DRIP_SPEED
        : pressureSap
          ? PRESSURE_DRIP_SPEED
          : CRUSTED_DRIP_SPEED;
  const blockDuration = slowCure
    ? SLOW_CURE_BLOCK_DURATION_MS
    : pressureSap
      ? PRESSURE_CLUSTER_DURATION_MS
      : CRUSTED_BLOCK_DURATION_MS;
  const blockRadius = pressureSap ? PRESSURE_CLUSTER_RADIUS : CRUSTED_BLOCK_RADIUS;
  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + firstDelay;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    const target = splatterSites[lane];
    state.resinDrips.push({
      lane,
      x: target.x,
      y: 205,
      targetY: target.y,
      startedAt: now,
      falling: false,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % splatterSites.length;
    state.nextDripAt = now + interval;
    setStatus(
      amberLatch
        ? `The ${target.edge} crack is glowing. Avoid this wall splatter until it thaws.`
        : splitCheckpoints
          ? `The single drip lane is warning over ${target.edge}. This segment will crust briefly.`
          : slowCure
            ? `Slow-cure crack ${lane + 1} glows at ${target.edge}. Plan your next checkpoint activation.`
            : pressureSap
              ? `Pressure crack ${lane + 1} flashes at ${target.edge}. Clamp briefly before the fast drip hardens.`
          : `The crack above the ${target.edge} sill is glowing. A drip is coming next.`,
    );
  }

  const previousBlockCount = state.resinBlocks.length;
  const fallingDrips = [];
  const stylus = pressureSap && state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= warningDuration;
    drip.y = drip.falling
      ? 205 + ((elapsed - warningDuration) / 1000) * dripSpeed
      : 205;
    if (
      pressureSap &&
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - PRESSURE_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / PRESSURE_DRIP_DAMAGE);
      setStatus(`Fast resin struck the stylus: ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left.`);
    }
    if (drip.y >= drip.targetY) {
      const hardenedSite = splatterSites[drip.lane];
      state.resinBlocks.push({
        x: drip.x,
        y: drip.targetY,
        radius: blockRadius,
        thawsAt: now + blockDuration,
      });
      state.resinBlocksCreated += 1;
      state.previousSample = null;
      state.traceBreak = true;
      setStatus(
        amberLatch
          ? "Resin splattered and hardened on the hourglass. Trace around it until it thaws."
          : splitCheckpoints
            ? `Resin hardened on ${hardenedSite.edge}. Finish the open segments and wait for this block to thaw.`
            : slowCure
              ? `Slow-cure resin sealed ${hardenedSite.edge} for ${Math.ceil(blockDuration / 1000)} seconds.`
            : pressureSap
              ? `Pressurized sap hardened at the ${hardenedSite.edge}. Release the clamp until this cluster thaws.`
              : "A drip hardened on the sill. Route around the amber block until it thaws.",
      );
    } else {
      fallingDrips.push(drip);
    }
  }
  state.resinDrips = fallingDrips;
  state.resinBlocks = state.resinBlocks.filter((block) => block.thawsAt > now);

  if (state.resinBlocks.length < previousBlockCount) {
    setStatus(
      amberLatch
        ? "The wall splatter thawed. That hourglass stroke is clear again."
        : splitCheckpoints
          ? "The hardened split-path segment cleared. Re-enter that trace when ready."
          : slowCure
            ? "Slow-cure crust released the checkpoint. The seal trace can continue."
          : pressureSap
            ? "The sap cluster softened. Re-clamp this segment when ready."
          : "An amber block thawed. That perimeter edge is clear again.",
    );
  }
  if (phaseComplete()) finishPhase();
}

function updateZigzagDrips() {
  if (currentPhase().number !== 14 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + ZIGZAG_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    state.resinDrips.push({
      lane,
      x: ZIGZAG_DRIP_LANES[lane],
      y: 205,
      startedAt: now,
      warningDuration: ZIGZAG_WARNING_DURATIONS[lane],
      falling: false,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % ZIGZAG_DRIP_LANES.length;
    state.nextDripAt = now + ZIGZAG_DRIP_INTERVAL_MS;
    setStatus(`Ceiling crack ${lane + 1} is glowing. Pause activation before its staggered drip crosses.`);
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= drip.warningDuration;
    drip.y = drip.falling
      ? 205 + ((elapsed - drip.warningDuration) / 1000) * ZIGZAG_DRIP_SPEED
      : 205;
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - ZIGZAG_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      setStatus(`Resin struck the active stylus. Hull integrity ${state.integrity}%; release activation during the next fall.`);
    }
  }
  state.resinDrips = activeDrops;
}

function updatePendulumDrips() {
  if (currentPhase().number !== 17 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + PENDULUM_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    state.resinDrips.push({
      lane,
      x: PENDULUM_DRIP_LANES[lane],
      y: 205,
      startedAt: now,
      warningDuration: PENDULUM_WARNING_DURATIONS[lane],
      falling: false,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % PENDULUM_DRIP_LANES.length;
    state.nextDripAt = now + PENDULUM_DRIP_INTERVAL_MS;
    setStatus(`Crack ${lane + 1} is glowing. Release the stylus before its drip crosses the high-scale trace.`);
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= drip.warningDuration;
    drip.y = drip.falling
      ? 205 + ((elapsed - drip.warningDuration) / 1000) * PENDULUM_DRIP_SPEED
      : 205;
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - PENDULUM_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      setStatus(`Resin struck the active stylus. Hull integrity ${state.integrity}%; release activation during the next fall.`);
    }
  }
  state.resinDrips = activeDrops;
}

function updateFractureDrips() {
  if (currentPhase().number !== 20 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + FRACTURE_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    const cycle = state.fractureCycle;
    state.resinDrips.push({
      lane,
      x: FRACTURE_DRIP_LANES[lane],
      y: 205,
      startedAt: now,
      falling: false,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % FRACTURE_DRIP_LANES.length;
    if (state.nextDripLane === 0) state.fractureCycle += 1;
    const nextDelay = lane === FRACTURE_DRIP_LANES.length - 1
      ? FRACTURE_DRIP_CYCLE_PAUSE_MS
      : FRACTURE_DRIP_BEAT_MS;
    state.nextDripAt = now + nextDelay;
    setStatus(`Fracture cycle ${cycle}: drip ${lane + 1}/3 is telegraphed. Count the falling beats.`);
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= FRACTURE_DRIP_WARNING_MS;
    drip.y = drip.falling
      ? 205 + ((elapsed - FRACTURE_DRIP_WARNING_MS) / 1000) * FRACTURE_DRIP_SPEED
      : 205;
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      now > state.phase20ReversalGuardUntil &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - FRACTURE_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / FRACTURE_DRIP_DAMAGE);
      setStatus(`Amber impact: hull integrity ${state.integrity}%, ${remainingPips} pip${remainingPips === 1 ? "" : "s"} left.`);
    }
  }
  state.resinDrips = activeDrops;
  if (phaseComplete()) finishPhase();
}

function updateFinaleDrips() {
  if (currentPhase().number !== 21 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + FINALE_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    const cycle = state.finaleCycle;
    const x = FINALE_DRIP_LANES[lane];
    state.resinDrips.push({
      lane,
      x,
      startX: x,
      y: 205,
      startedAt: now,
      falling: false,
      direction: FINALE_DRIP_DIRECTIONS[lane],
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % FINALE_DRIP_LANES.length;
    if (state.nextDripLane === 0) state.finaleCycle += 1;
    const nextDelay = lane === FINALE_DRIP_LANES.length - 1
      ? FINALE_DRIP_CYCLE_PAUSE_MS
      : FINALE_DRIP_BEAT_MS;
    state.nextDripAt = now + nextDelay;
    setStatus(`Finale cycle ${cycle}: rail ${lane + 1}/3 is glowing. Track its diagonal drift.`);
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= FINALE_DRIP_WARNING_MS;
    const fallSeconds = Math.max(0, (elapsed - FINALE_DRIP_WARNING_MS) / 1000);
    drip.y = drip.falling ? 205 + fallSeconds * FINALE_DRIP_SPEED : 205;
    drip.x = drip.startX + drip.direction * Math.min(
      FINALE_DRIFT_DISTANCE,
      fallSeconds * FINALE_DRIFT_SPEED,
    );
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - FINALE_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / FINALE_DRIP_DAMAGE);
      setStatus(`Drifting resin hit the stylus: ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left.`);
    }
  }
  state.resinDrips = activeDrops;
  if (phaseComplete()) finishPhase();
}

function updateTwinDriftDrips() {
  if (currentPhase().number !== 23 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + TWIN_DRIFT_FIRST_WAVE_MS;
  if (now >= state.nextDripAt) {
    const wave = state.twinDriftWaves + 1;
    for (let lane = 0; lane < TWIN_DRIFT_LANES.length; lane += 1) {
      const rail = TWIN_DRIFT_LANES[lane];
      state.resinDrips.push({
        lane,
        wave,
        x: rail.startX,
        startX: rail.startX,
        y: 205,
        startedAt: now,
        falling: false,
        direction: rail.direction,
        hitStylus: false,
      });
    }
    state.twinDriftWaves = wave;
    state.nextDripAt = now + TWIN_DRIFT_INTERVAL_MS;
    setStatus(`Twin drift wave ${wave}: opposite wall halves are sweeping. Trace between the crossing drops.`);
  }

  const activeDrops = [];
  const previousWaves = new Set(state.resinDrips.map((drip) => drip.wave));
  const wavesClearedBeforeUpdate = state.twinDriftWavesCleared;
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= TWIN_DRIFT_WARNING_MS;
    const fallSeconds = Math.max(0, (elapsed - TWIN_DRIFT_WARNING_MS) / 1000);
    drip.y = drip.falling ? 205 + fallSeconds * TWIN_DRIFT_FALL_SPEED : 205;
    drip.x = drip.startX + drip.direction * Math.min(
      TWIN_DRIFT_SWEEP_DISTANCE,
      fallSeconds * TWIN_DRIFT_SWEEP_SPEED,
    );
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - TWIN_DRIFT_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / TWIN_DRIFT_DAMAGE);
      setStatus(`A twin drift struck the active stylus: ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left.`);
    }
  }
  state.resinDrips = activeDrops;
  const activeWaves = new Set(activeDrops.map((drip) => drip.wave));
  for (const wave of previousWaves) {
    if (!activeWaves.has(wave)) {
      state.twinDriftWavesCleared = Math.max(state.twinDriftWavesCleared, wave);
    }
  }
  if (state.twinDriftWavesCleared > wavesClearedBeforeUpdate) {
    setStatus(
      `Twin drift wave ${state.twinDriftWavesCleared} cleared. Trace during the gap before the next sweep.`,
    );
  }
  if (phaseComplete()) finishPhase();
}

function updateViscousDrips() {
  if (currentPhase().number !== 24 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + VISCOUS_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    state.resinDrips.push({
      lane,
      x: VISCOUS_DRIP_LANES[lane],
      y: 205,
      startedAt: now,
      falling: false,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % VISCOUS_DRIP_LANES.length;
    state.nextDripAt = now + VISCOUS_DRIP_INTERVAL_MS;
    setStatus(`Hardening drip ${lane + 1}/3 is telegraphed. Release before it crosses the projected tip.`);
  }

  if (state.effectorSlowUntil && now >= state.effectorSlowUntil) {
    state.effectorSlowUntil = 0;
    state.lastEffectorMoveAt = now;
    setStatus("Viscous drag released. Effector speed restored.");
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= VISCOUS_DRIP_WARNING_MS;
    drip.y = drip.falling
      ? 205 + ((elapsed - VISCOUS_DRIP_WARNING_MS) / 1000) * VISCOUS_DRIP_SPEED
      : 205;
    if (drip.y > 520) {
      state.viscousDripsPassed += 1;
      continue;
    }
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - VISCOUS_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      state.effectorSlowUntil = now + VISCOUS_SLOW_DURATION_MS;
      state.lastEffectorMoveAt = now;
      const remainingPips = Math.ceil(state.integrity / VISCOUS_DRIP_DAMAGE);
      setStatus(
        `Hardening resin hit: movement slowed for ${(VISCOUS_SLOW_DURATION_MS / 1000).toFixed(1)}s. ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left; activation three restores momentum.`,
      );
    }
  }
  state.resinDrips = activeDrops;
  if (phaseComplete()) finishPhase();
}

function updateRazorDrips() {
  if (currentPhase().number !== 26 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + RAZOR_FIRST_WAVE_MS;
  if (now >= state.nextDripAt) {
    const pairIndex = state.razorWaves % RAZOR_WAVE_PAIRS.length;
    const wave = state.razorWaves + 1;
    const reversedSweep = state.beltReversed;
    const pair = RAZOR_WAVE_PAIRS[pairIndex];
    for (const lane of pair) {
      const rail = RAZOR_CORNER_RAILS[lane];
      state.resinDrips.push({
        lane,
        wave,
        x: reversedSweep ? rail.endX : rail.startX,
        y: reversedSweep ? rail.endY : rail.startY,
        fromX: reversedSweep ? rail.endX : rail.startX,
        fromY: reversedSweep ? rail.endY : rail.startY,
        toX: reversedSweep ? rail.startX : rail.endX,
        toY: reversedSweep ? rail.startY : rail.endY,
        startedAt: now,
        falling: false,
        hitStylus: false,
      });
    }
    state.razorWaves = wave;
    state.nextDripLane = (pairIndex + 1) % RAZOR_WAVE_PAIRS.length;
    state.nextDripAt = now + RAZOR_WAVE_INTERVAL_MS;
    const corners = pair.map((lane) => RAZOR_CORNER_RAILS[lane].label).join(" & ");
    setStatus(
      `Corner wave ${wave}: moving drips pressuring ${corners}${reversedSweep ? " (reversed)" : ""}.`,
    );
  }

  const activeDrops = [];
  const previousWaves = new Set(state.resinDrips.map((drip) => drip.wave));
  const clearedBefore = state.razorWavesCleared;
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= RAZOR_DRIP_WARNING_MS;
    const t = drip.falling
      ? (elapsed - RAZOR_DRIP_WARNING_MS) / RAZOR_SWEEP_DURATION_MS
      : 0;
    if (t >= 1) continue;
    drip.x = drip.fromX + (drip.toX - drip.fromX) * t;
    drip.y = drip.fromY + (drip.toY - drip.fromY) * t;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 6
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - RAZOR_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / RAZOR_DRIP_DAMAGE);
      setStatus(
        `Corner drip hit the razor stylus: ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left.`,
      );
    }
  }
  state.resinDrips = activeDrops;
  const activeWaves = new Set(activeDrops.map((drip) => drip.wave));
  for (const wave of previousWaves) {
    if (!activeWaves.has(wave)) {
      state.razorWavesCleared = Math.max(state.razorWavesCleared, wave);
    }
  }
  if (state.razorWavesCleared > clearedBefore) {
    setStatus(`Corner wave ${state.razorWavesCleared} cleared. Keep connecting the outer wall nodes.`);
  }
  if (phaseComplete()) finishPhase();
}

function updateAmberCascade() {
  if (currentPhase().number !== 27 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.lastCascadeProgressAt) state.lastCascadeProgressAt = now;
  if (!state.lastCascadeDrainAt) state.lastCascadeDrainAt = now;
  const elapsedDrain = clamp((now - state.lastCascadeDrainAt) / 1000, 0, 0.1);
  state.lastCascadeDrainAt = now;

  // Thaw expired hardened patches
  state.resinBlocks = state.resinBlocks.filter((block) => block.thawsAt > now);

  // Deplete cavern integrity if player stalls without making trace progress
  const guarded = state.cascadeReversalGuardUntil > now;
  if (!guarded && now - state.lastCascadeProgressAt > CASCADE_STALL_GRACE_MS) {
    state.integrity = clamp(state.integrity - CASCADE_DRAIN_PER_SECOND * elapsedDrain, 0, 100);
    if (state.integrity === 0) {
      losePhase();
      return;
    }
  }

  // Spawn staggered moving cascade waves
  if (!state.nextDripAt) state.nextDripAt = now + CASCADE_FIRST_WAVE_MS;
  if (now >= state.nextDripAt) {
    const wave = state.cascadeWaves + 1;
    const driftDirection = state.beltReversed ? -1 : 1;
    const order = state.beltReversed ? [3, 2, 1, 0] : [0, 1, 2, 3];
    order.forEach((lane, staggerIndex) => {
      const startX = CASCADE_LANES[lane];
      const patchSite = CASCADE_PATCH_SITES[(lane + wave) % CASCADE_PATCH_SITES.length];
      state.resinDrips.push({
        lane,
        wave,
        x: startX,
        startX,
        y: 205,
        startedAt: now + staggerIndex * CASCADE_DRIP_STAGGER_MS,
        falling: false,
        direction: driftDirection,
        hitStylus: false,
        patchSite,
      });
    });
    state.cascadeWaves = wave;
    state.nextDripLane = (state.nextDripLane + 1) % CASCADE_LANES.length;
    state.nextDripAt = now + CASCADE_WAVE_INTERVAL_MS;
    setStatus(
      `Cascade wave ${wave}: staggered drips drifting ${driftDirection > 0 ? "right" : "left"}. Keep tracing the spiral!`,
    );
  }

  const activeDrops = [];
  const previousWaves = new Set(state.resinDrips.map((drip) => drip.wave));
  const clearedBefore = state.cascadeWavesCleared;
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    if (elapsed < 0) {
      activeDrops.push(drip);
      continue;
    }
    drip.falling = elapsed >= CASCADE_DRIP_WARNING_MS;
    const fallSeconds = Math.max(0, (elapsed - CASCADE_DRIP_WARNING_MS) / 1000);
    drip.y = drip.falling ? 205 + fallSeconds * CASCADE_DRIP_SPEED : 205;
    drip.x = clamp(
      drip.startX + drip.direction * fallSeconds * CASCADE_DRIFT_SPEED,
      CAVERN_BOUNDS.left + 12,
      CAVERN_BOUNDS.right - 12,
    );
    if (drip.y > 520) {
      if (
        drip.lane === (drip.wave % CASCADE_LANES.length) &&
        state.resinBlocks.length < CASCADE_MAX_PATCHES &&
        !state.resinBlocks.some((b) => Math.hypot(b.x - drip.patchSite.x, b.y - drip.patchSite.y) < 12)
      ) {
        state.resinBlocks.push({
          ...drip.patchSite,
          radius: CASCADE_PATCH_RADIUS,
          thawsAt: now + CASCADE_PATCH_DURATION_MS,
        });
        state.resinBlocksCreated += 1;
        setStatus(`Hardened patch formed on ${drip.patchSite.edge}. Third activation clears it fast!`);
      }
      continue;
    }
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      !guarded &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 6
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - CASCADE_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      setStatus(
        `Cascade drip struck the active stylus! Cavern integrity ${Math.ceil(state.integrity)}%.`,
      );
    }
  }
  state.resinDrips = activeDrops;
  const activeWaves = new Set(activeDrops.map((drip) => drip.wave));
  for (const wave of previousWaves) {
    if (!activeWaves.has(wave)) {
      state.cascadeWavesCleared = Math.max(state.cascadeWavesCleared, wave);
    }
  }
  if (state.cascadeWavesCleared > clearedBefore) {
    setStatus(`Cascade wave ${state.cascadeWavesCleared} cleared. Maintain spiral progress before integrity drains!`);
  }
  if (phaseComplete()) finishPhase();
}

function updateInversionCore() {
  if (currentPhase().number !== 28 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.lastInversionUpdateAt) state.lastInversionUpdateAt = now;
  if (!state.lastInversionActivationAt) state.lastInversionActivationAt = now;
  const dt = clamp((now - state.lastInversionUpdateAt) / 1000, 0, 0.05);
  state.lastInversionUpdateAt = now;

  // Enforce rapid activation cadence
  if (now - state.lastInversionActivationAt > INVERSION_ACTIVATION_WINDOW_MS) {
    state.integrity = clamp(state.integrity - INVERSION_STALL_DRAIN_PER_SEC * dt, 0, 100);
    if (state.integrity === 0) {
      losePhase();
      return;
    }
  }

  // Advance both opposing drip trajectories coupled directly to belt direction
  const dir = state.beltReversed ? -1 : 1;
  const stylus = state.active ? project(state.pointer) : null;
  for (let index = 0; index < INVERSION_TRACKS.length; index += 1) {
    const track = INVERSION_TRACKS[index];
    let t = state.inversionProgress[index] + dir * track.speed * dt;
    while (t > 1) t -= 1;
    while (t < 0) t += 1;
    state.inversionProgress[index] = t;

    const x = track.startX + (track.endX - track.startX) * t;
    const y = track.startY + (track.endY - track.startY) * t;
    if (
      state.active &&
      now >= state.inversionCooldowns[index] &&
      Math.hypot(stylus.x - x, stylus.y - y) <= RESIN_DRIP_RADIUS + 6
    ) {
      state.inversionCooldowns[index] = now + INVERSION_HIT_COOLDOWN_MS;
      state.integrity = clamp(state.integrity - INVERSION_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / INVERSION_DRIP_DAMAGE);
      setStatus(
        `Trajectory ${track.label} hit the active stylus! ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} left.`,
      );
    }
  }
  if (phaseComplete()) finishPhase();
}

function updateFossilMaelstrom() {
  if (currentPhase().number !== 29 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  state.resinBlocks = state.resinBlocks.filter((block) => block.thawsAt > now);

  if (!state.nextDripAt) state.nextDripAt = now + MAELSTROM_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    const startX = MAELSTROM_LANES[lane];
    const driftDirection = state.beltReversed ? -1 : 1;
    const site = MAELSTROM_BLOCK_SITES[state.maelstromBlocksCreated % MAELSTROM_BLOCK_SITES.length];
    state.resinDrips.push({
      lane,
      x: startX,
      startX,
      y: 205,
      startedAt: now,
      falling: false,
      direction: driftDirection,
      hitStylus: false,
      site,
    });
    state.nextDripLane = (lane + 1) % MAELSTROM_LANES.length;
    state.nextDripAt = now + MAELSTROM_DRIP_INTERVAL_MS;
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= MAELSTROM_DRIP_WARNING_MS;
    const fallSeconds = Math.max(0, (elapsed - MAELSTROM_DRIP_WARNING_MS) / 1000);
    drip.y = drip.falling ? 205 + fallSeconds * MAELSTROM_DRIP_SPEED : 205;
    drip.x = clamp(
      drip.startX + drip.direction * fallSeconds * MAELSTROM_DRIFT_SPEED,
      CAVERN_BOUNDS.left + 12,
      CAVERN_BOUNDS.right - 12,
    );
    if (drip.y > 520) {
      if (
        state.resinBlocks.length < MAELSTROM_MAX_BLOCKS &&
        !state.resinBlocks.some((b) => Math.hypot(b.x - drip.site.x, b.y - drip.site.y) < 12)
      ) {
        state.resinBlocks.push({
          ...drip.site,
          radius: MAELSTROM_BLOCK_RADIUS,
          thawsAt: now + MAELSTROM_BLOCK_DURATION_MS,
        });
        state.maelstromBlocksCreated += 1;
        setStatus(`Lingering block hardened on ${drip.site.edge}. Swap zones or reverse belts to thaw faster!`);
      }
      continue;
    }
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 6
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - MAELSTROM_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        losePhase();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / MAELSTROM_DRIP_DAMAGE);
      setStatus(
        `High-speed maelstrom drip hit! ${remainingPips} hull pip${remainingPips === 1 ? "" : "s"} remaining.`,
      );
    }
  }
  state.resinDrips = activeDrops;
  if (phaseComplete()) finishPhase();
}

function instantRestartHeartOfAmber() {
  const phase = currentPhase();
  const now = performance.now();
  state.heartRestarts += 1;
  state.active = false;
  state.previousSample = null;
  state.traceBreak = true;
  state.activations = 0;
  state.activationPips = 0;
  state.beltReversed = false;
  state.integrity = 100;
  state.resinDrips = [];
  state.nextDripAt = now + HEART_FIRST_DRIP_MS;
  state.nextDripLane = 0;
  state.heartHazardProgress = [0.15, 0.35];
  state.heartHazardCooldowns = [0, 0];
  state.lastHeartUpdateAt = now;
  state.heartFlipFlashUntil = 0;
  state.splitPathIndex = 0;
  state.splitCoverage = phase.inputPaths.map((p) =>
    p.slice(1).map(() => new Uint8Array(COVERAGE_SAMPLES)),
  );
  state.splitTrace = phase.inputPaths.map(() => []);
  state.coverage = state.splitCoverage[0];
  state.trace = state.splitTrace[0];
  state.pointer = { ...phase.inputPaths[0][0] };
  setStatus(
    `Heart of Amber breached — instant restart #${state.heartRestarts}! Dodge drips and moving hazards.`,
  );
}

function updateHeartOfAmber() {
  if (currentPhase().number !== 30 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.lastHeartUpdateAt) state.lastHeartUpdateAt = now;
  const dt = clamp((now - state.lastHeartUpdateAt) / 1000, 0, 0.05);
  state.lastHeartUpdateAt = now;

  // Max-pressure staggered dripping rain coupled to belt reversal
  if (!state.nextDripAt) state.nextDripAt = now + HEART_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    const startX = HEART_DRIP_LANES[lane];
    const driftDirection = state.beltReversed ? -1 : 1;
    state.resinDrips.push({
      lane,
      x: startX,
      startX,
      y: 205,
      startedAt: now,
      falling: false,
      direction: driftDirection,
      hitStylus: false,
    });
    state.nextDripLane = (lane + 1) % HEART_DRIP_LANES.length;
    state.nextDripAt = now + HEART_DRIP_INTERVAL_MS;
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= HEART_DRIP_WARNING_MS;
    const fallSeconds = Math.max(0, (elapsed - HEART_DRIP_WARNING_MS) / 1000);
    drip.y = drip.falling ? 205 + fallSeconds * HEART_DRIP_SPEED : 205;
    drip.x = clamp(
      drip.startX + drip.direction * fallSeconds * HEART_DRIFT_SPEED,
      CAVERN_BOUNDS.left + 12,
      CAVERN_BOUNDS.right - 12,
    );
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      !drip.hitStylus &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 6
    ) {
      drip.hitStylus = true;
      state.integrity = clamp(state.integrity - HEART_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        instantRestartHeartOfAmber();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / HEART_DRIP_DAMAGE);
      setStatus(
        `Amber surge hit the stylus! ${remainingPips} pip${remainingPips === 1 ? "" : "s"} left — breach instant-restarts.`,
      );
    }
  }
  state.resinDrips = activeDrops;

  // Two moving hazards synchronized with conveyor direction
  const dir = state.beltReversed ? -1 : 1;
  for (let index = 0; index < HEART_HAZARDS.length; index += 1) {
    const hazard = HEART_HAZARDS[index];
    let t = state.heartHazardProgress[index] + dir * hazard.speed * dt;
    while (t > 1) t -= 1;
    while (t < 0) t += 1;
    state.heartHazardProgress[index] = t;

    const x = hazard.startX + (hazard.endX - hazard.startX) * t;
    if (
      state.active &&
      now >= state.heartHazardCooldowns[index] &&
      Math.hypot(stylus.x - x, stylus.y - hazard.y) <= RESIN_DRIP_RADIUS + 6
    ) {
      state.heartHazardCooldowns[index] = now + HEART_HIT_COOLDOWN_MS;
      state.integrity = clamp(state.integrity - HEART_DRIP_DAMAGE, 0, 100);
      if (state.integrity === 0) {
        instantRestartHeartOfAmber();
        return;
      }
      const remainingPips = Math.ceil(state.integrity / HEART_DRIP_DAMAGE);
      setStatus(
        `Moving hazard ${hazard.label} hit the stylus! ${remainingPips} pip${remainingPips === 1 ? "" : "s"} left.`,
      );
    }
  }
  if (phaseComplete()) finishPhase();
}

function updateCounterCurrentDrips() {
  if (currentPhase().number !== 15 || !state.tutorialLocked || state.won || state.lost) return;

  const now = performance.now();
  if (!state.nextDripAt) state.nextDripAt = now + COUNTER_FIRST_DRIP_MS;
  if (now >= state.nextDripAt) {
    const lane = state.nextDripLane;
    state.resinDrips.push({
      lane,
      x: COUNTER_DRIP_LANES[lane],
      y: 205,
      startedAt: now,
      falling: false,
    });
    state.nextDripLane = (lane + 1) % COUNTER_DRIP_LANES.length;
    state.nextDripAt = now + COUNTER_DRIP_INTERVAL_MS;
    setStatus(`Resin shadow ${lane + 1} is forming. Pause activation before the drip crosses.`);
  }

  const activeDrops = [];
  const stylus = state.active ? project(state.pointer) : null;
  for (const drip of state.resinDrips) {
    const elapsed = now - drip.startedAt;
    drip.falling = elapsed >= COUNTER_DRIP_WARNING_MS;
    drip.y = drip.falling
      ? 205 + ((elapsed - COUNTER_DRIP_WARNING_MS) / 1000) * COUNTER_DRIP_SPEED
      : 205;
    if (drip.y > 520) continue;
    activeDrops.push(drip);

    if (
      state.active &&
      drip.falling &&
      Math.hypot(stylus.x - drip.x, stylus.y - drip.y) <= RESIN_DRIP_RADIUS + 8
    ) {
      losePhase();
      return;
    }
  }
  state.resinDrips = activeDrops;
}

function updateTension() {
  if (currentPhase().number !== 9 || state.won || state.lost) {
    state.lastTensionAt = 0;
    return;
  }
  const now = performance.now();
  if (!state.lastTensionAt) {
    state.lastTensionAt = now;
    return;
  }
  const elapsed = clamp((now - state.lastTensionAt) / 1000, 0, 0.1);
  state.lastTensionAt = now;
  const change = state.overshooting
    ? state.active ? TENSION_RISE_PER_SECOND * elapsed : 0
    : -TENSION_RECOVERY_PER_SECOND * elapsed;
  state.tension = clamp(state.tension + change, 0, 100);
  if (state.tension >= 100) losePhase();
}

function losePhase() {
  if (state.won || state.lost) return;
  state.lost = true;
  endActivation();
  if (currentPhase().number === 11) {
    dialogEyebrow.textContent = "RESIN IMPACT";
    dialogTitle.textContent = "Stylus caught in the drip";
    dialogCopy.textContent =
      "A falling resin drop struck the projected stylus. Watch the glowing crack, wait for its drip to pass, then resume the three-segment trace.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 11 and read the bright crack before tracing near its lane.</li><li>The stylus is safe while inactive; avoid the falling drop while activating it.</li>";
    dialogAction.textContent = "Retry Phase 11";
    setStatus("Resin drip struck the active stylus. Phase 11 failed.");
  } else if (currentPhase().number === 12) {
    dialogEyebrow.textContent = "NODE INTEGRITY LOST";
    dialogTitle.textContent = "Blueprint node hardened";
    dialogCopy.textContent =
      "The resin drip struck the moving blueprint node too many times. Reverse the conveyor on its third activation to pull the node away from the lane.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 12 with a full integrity meter.</li><li>Watch the node approach the glowing lane, then use the third activation to reverse its belt.</li>";
    dialogAction.textContent = "Retry Phase 12";
    setStatus("Blueprint node integrity depleted. Phase 12 failed.");
  } else if (currentPhase().number === 14) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "The sap breached the hull";
    dialogCopy.textContent =
      "Repeated resin impacts overwhelmed the hull. Pause the active stylus when the staggered ceiling cracks begin to glow.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 14 with a full hull integrity meter.</li><li>Watch each crack, release the activation during a falling drip, then resume the zigzag trace.</li>";
    dialogAction.textContent = "Retry Phase 14";
    setStatus("Hull integrity depleted by resin impacts. Phase 14 failed.");
  } else if (currentPhase().number === 15) {
    dialogEyebrow.textContent = "RESIN SHADOW IMPACT";
    dialogTitle.textContent = "Current caught the stylus";
    dialogCopy.textContent =
      "A falling resin drip swept through the active wall stylus. Watch its shadow, pause activation while it crosses, and use the belt reversal to skip to checkpoints.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 15 and keep the stylus inactive when a resin shadow darkens.</li><li>Use every third-activation reversal to shortcut to the next checkpoint.</li>";
    dialogAction.textContent = "Retry Phase 15";
    setStatus("Falling resin struck the active stylus. Phase 15 failed.");
  } else if (currentPhase().number === 17) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "Pendulum reach overwhelmed";
    dialogCopy.textContent =
      "Repeated resin drips struck the active high-scale stylus. Read each crack warning and release before the drop crosses the projected corridor.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 17 with full hull integrity.</li><li>Pause tracing while the warned lane is falling, then resume with small blueprint nudges.</li>";
    dialogAction.textContent = "Retry Phase 17";
    setStatus("Hull integrity depleted by pendulum drips. Phase 17 failed.");
  } else if (currentPhase().number === 20) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "The fracture gate collapsed";
    dialogCopy.textContent =
      "Repeated amber impacts emptied the hull. Watch the three-drip rhythm and time the third-activation counterflow to protect your last integrity pip.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 20 with four hull pips.</li><li>Pause the active stylus through falling drips; the third-activation reversal shields it briefly.</li><li>Trace every loop segment and finish with at least one pip remaining.</li>";
    dialogAction.textContent = "Retry Phase 20";
    setStatus("Hull integrity depleted by fracture-gate drips. Phase 20 failed.");
  } else if (currentPhase().number === 21) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "The finale breach collapsed";
    dialogCopy.textContent =
      "Lateral resin sweeps overwhelmed the hull. Watch each rail's direction, keep the projected stylus within wall reach, and pause through crossings.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 21 with four hull pips.</li><li>Follow each glowing rail to predict where its drip will drift.</li><li>Trace the polygon only while the stylus is inside the amber wall boundary.</li>";
    dialogAction.textContent = "Retry Phase 21";
    setStatus("Hull integrity depleted by drifting resin. Phase 21 failed.");
  } else if (currentPhase().number === 22) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "Pressurized sap breached the clamp";
    dialogCopy.textContent =
      "Fast resin emptied the hull. Release the linkage clamp before a falling drip reaches the stylus, and route around hardened clusters until they soften.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 22 with four hull pips.</li><li>Use short clamps at the fixed 2.5× ratio; the narrow wall corridor rejects overshoots.</li><li>Watch fast-drip warnings and wait for hardened clusters to thaw.</li>";
    dialogAction.textContent = "Retry Phase 22";
    setStatus("Hull integrity depleted by pressurized sap. Phase 22 failed.");
  } else if (currentPhase().number === 23) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "The twin drifts overwhelmed the trace";
    dialogCopy.textContent =
      "Repeated resin sweeps emptied the hull. Watch both opposing arrows, release the active stylus as the drops cross, and trace during the clear beat between waves.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 23 with four hull pips.</li><li>Two drops sweep opposite wall halves; pause the trace while either crosses the stylus.</li><li>Use the gap between waves to finish the multi-arm blueprint.</li>";
    dialogAction.textContent = "Retry Phase 23";
    setStatus("Twin drifts depleted the hull. Phase 23 failed.");
  } else if (currentPhase().number === 24) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "Viscous resin locked the linkage";
    dialogCopy.textContent =
      "Repeated hardening drips emptied the hull. Avoid the projected tip while the drops fall, and use each third-activation reversal to restore effector momentum.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 24 with four hull pips and a fresh 2.2× trace.</li><li>A falling hardening drip hit the active stylus; release during its warning and crossing.</li><li>Use every third-activation reversal to clear viscous drag and recover movement speed.</li>";
    dialogAction.textContent = "Retry Phase 24";
    setStatus("Hardening drips depleted the hull. Phase 24 failed.");
  } else if (currentPhase().number === 26) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "Corner drips breached the razor trace";
    dialogCopy.textContent =
      "Moving drips caught the active stylus on the outer wall corners. Use fine blueprint micro-adjustments at 4.0× and release while a warned corner wave crosses.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 26 with four hull pips and a fresh 4.0× corner trace.</li><li>Arrow keys step 2 px at a time for micro-adjustments inside the razor corridor.</li><li>Every third activation reverses both adjacent conveyors and flips the next wave direction.</li>";
    dialogAction.textContent = "Retry Phase 26";
    setStatus("Corner drips depleted the hull. Phase 26 failed.");
  } else if (currentPhase().number === 27) {
    dialogEyebrow.textContent = "CAVERN INTEGRITY LOST";
    dialogTitle.textContent = "The amber cascade sealed the spiral";
    dialogCopy.textContent =
      "Cavern integrity depleted before the spiral trace finished. Keep tracing steadily, dodge staggered moving drips, and ride every third-activation reversal to clear hardened patches fast.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 27 with 100% cavern integrity and a fresh spiral blueprint.</li><li>Stalling for more than 1.8 seconds drains cavern integrity.</li><li>Every third activation clears a hardened patch, flips drift direction, and adds +10% stability.</li>";
    dialogAction.textContent = "Retry Phase 27";
    setStatus("Cavern integrity depleted during the amber cascade. Phase 27 failed.");
  } else if (currentPhase().number === 28) {
    dialogEyebrow.textContent = "CORE INTEGRITY LOST";
    dialogTitle.textContent = "Inversion core destabilized";
    dialogCopy.textContent =
      "Either the opposing trajectories struck the active stylus or activations fell behind the rapid pulse window. Read both moving rails and every third-activation flip together.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 28 with four hull pips and all five checkpoints reset.</li><li>Activate at least once every 2.8 seconds to prevent stability drain.</li><li>Every third activation flips both belts AND instantly reverses both drip trajectories.</li>";
    dialogAction.textContent = "Retry Phase 28";
    setStatus("Inversion core integrity depleted. Phase 28 failed.");
  } else if (currentPhase().number === 29) {
    dialogEyebrow.textContent = "HULL INTEGRITY LOST";
    dialogTitle.textContent = "The fossil maelstrom overwhelmed the trace";
    dialogCopy.textContent =
      "High-speed moving drips drained your hull while lingering blocks sealed the compound wings. Swap zones with T around blocked wings and use third-activation reversals to speed thawing.";
    dialogInstructions.innerHTML =
      "<li>Retry Phase 29 with four hull pips and both scaling zones reset.</li><li>Zone A uses 1.5× and Zone B uses 2.5× inside a tight 14 px wall corridor.</li><li>Every third activation flips drip drift and shaves 3.0 seconds off lingering blocks.</li>";
    dialogAction.textContent = "Retry Phase 29";
    setStatus("Fossil maelstrom depleted the hull. Phase 29 failed.");
  } else {
    dialogEyebrow.textContent = "LINKAGE OVERLOAD";
    dialogTitle.textContent = "Tension maxed out";
    dialogCopy.textContent =
      "The stylus stayed outside the projected corridor too long. Recover by steering back inside before the linkage reaches its limit.";
    dialogInstructions.innerHTML =
      "<li>Restart Phase 9 and trace the staircase checkpoints in order.</li><li>Short corrections bring tension down; prolonged overshoots fill the meter.</li>";
    dialogAction.textContent = "Retry Phase 9";
    setStatus("Linkage tension maxed out. Phase 9 failed.");
  }
  overlay.hidden = false;
}

function shiftBlueprintCarrier() {
  const nextOffset = state.beltReversed ? { x: 3, y: -2 } : { x: -3, y: 2 };
  const shiftX = nextOffset.x - state.carrierOffset.x;
  const shiftY = nextOffset.y - state.carrierOffset.y;
  state.carrierOffset = nextOffset;
  for (const point of state.trace) {
    point.x -= SCALE * shiftX;
    point.y -= SCALE * shiftY;
  }
  state.previousSample = null;
  state.traceBreak = true;
}

function updateTraceDecay() {
  if (currentPhase().number !== 7 || !state.active || state.won) {
    state.lastDecayAt = 0;
    return;
  }

  const now = performance.now();
  if (now - state.lastTraceMoveAt <= TRACE_DECAY_GRACE_MS) return;
  if (!state.lastDecayAt) state.lastDecayAt = now;
  if (now - state.lastDecayAt < TRACE_DECAY_INTERVAL_MS) return;
  state.lastDecayAt = now;

  const segment = state.coverage[state.lastCoveredSegment];
  const center = state.lastCoveredIndex;
  for (let offset = 0; offset < segment.length; offset += 1) {
    const candidates = offset === 0 ? [center] : [center - offset, center + offset];
    const index = candidates.find((candidate) =>
      candidate >= 0 && candidate < segment.length && segment[candidate],
    );
    if (index === undefined) continue;
    segment[index] = 0;
    if (state.trace.length > 0) state.trace.pop();
    state.traceBreak = true;
    if (!state.traceDecaying) {
      state.traceDecaying = true;
      setStatus(
        `Tracing paused. ${Math.round(progress() * 100)}% wall coverage remains; keep moving before it hardens away.`,
      );
    }
    break;
  }
}

function endActivation() {
  if (currentPhase().number === 8 && state.active && !state.won) {
    const phase = currentPhase();
    const segmentIndex = state.burstSegmentIndex;
    const path = currentInputPath();
    const endpoint = path[segmentIndex + 1];
    if (
      state.coverage[segmentIndex] &&
      segmentProgress(state.coverage[segmentIndex]) >= phase.completionThreshold &&
      Math.hypot(state.pointer.x - endpoint.x, state.pointer.y - endpoint.y) <= phase.inputTolerance + 2
    ) {
      state.burstSegmentIndex += 1;
      setStatus(
        `Corner ${state.burstSegmentIndex}/${phase.inputPath.length - 1} reached. Start a short burst for the next corridor.`,
      );
    }
  }
  const releasedPressureClamp = currentPhase().number === 22 && state.active;
  state.active = false;
  state.previousSample = null;
  if (releasedPressureClamp && !state.won && !state.lost) {
    setStatus("Linkage clamp released. Check the glowing cluster and choose a clear segment.");
  }
}

function finishPhase() {
  if (state.won || state.lost) return;
  state.won = true;
  endActivation();
  const phase = currentPhase();
  dialogEyebrow.textContent = "BLUEPRINT COMPLETE";
  if (phase.number === 1) {
    dialogTitle.textContent = "A perfect projection";
    dialogCopy.textContent =
      "You traced the miniature line onto the cavern wall. The pantograph is calibrated and the cavern remains hazard-free.";
    dialogInstructions.innerHTML =
      "<li>Continue to hinge calibration for the next tracing challenge.</li><li>Or restart to try this line again.</li>";
  } else if (phase.number === 2) {
    dialogTitle.textContent = "Hinge calibrated";
    dialogCopy.textContent =
      "You followed both projection rays and traced the L-shaped blueprint across the wall.";
    dialogInstructions.innerHTML =
      "<li>Continue to dual ratios for the two-scale tracing challenge.</li><li>Or restart Phase 2 to practice the hinge trace again.</li>";
  } else if (phase.number === 3) {
    dialogTitle.textContent = "Dual ratios mastered";
    dialogCopy.textContent =
      "You switched scale ratios, traced both arms of the V, and kept the stylus inside the cavern bounds.";
    dialogInstructions.innerHTML =
      "<li>Continue to pivot drift for the checkpoint tracing challenge.</li><li>Or restart Phase 3 to practice the dual-ratio trace again.</li>";
  } else if (phase.number === 4) {
    dialogTitle.textContent = "Pivot stabilized";
    dialogCopy.textContent =
      "You feathered the drifting pivot, matched every checkpoint in order, and unlocked the final wall stroke.";
    dialogInstructions.innerHTML =
      "<li>Continue to Resin Ghost for the inactive drip warning lesson.</li><li>Or restart Phase 4 to practice the drifting pivot again.</li>";
  } else if (phase.number === 5) {
    dialogTitle.textContent = "Warnings understood";
    dialogCopy.textContent =
      "You traced the rounded triangle, read the inactive resin warnings, and tracked the three-pip belt cycle.";
    dialogInstructions.innerHTML =
      "<li>Continue to Node Swap to learn active linkage handoffs.</li><li>Or restart Phase 5 to practice the warning-glow trace again.</li>";
  } else if (phase.number === 6) {
    dialogTitle.textContent = "Linkage bridged";
    dialogCopy.textContent =
      "You switched between linkage nodes, kept each arm attached to the fossilized pivot, and traced the offset blueprint.";
    dialogInstructions.innerHTML =
      "<li>Continue to Twin Loops to trace through two scaling zones.</li><li>Or replay Phase 6 to practice the node handoffs again.</li>";
  } else if (phase.number === 7) {
    dialogTitle.textContent = "Twin loops traced";
    dialogCopy.textContent =
      "You closed both figure-eight loops across the two scale zones while keeping the wall trace moving.";
    dialogInstructions.innerHTML =
      "<li>Continue to Narrow Throat for the tight-corridor challenge.</li><li>Or replay Phase 7 to practice the twin-loop trace again.</li>";
  } else if (phase.number === 8) {
    dialogTitle.textContent = "Throat traversed";
    dialogCopy.textContent =
      "You stepped through every narrow corridor corner with short bursts and adapted to the shifting blueprint carrier.";
    dialogInstructions.innerHTML =
      "<li>Continue to Stepped Arc for the checkpoint and tension challenge.</li><li>Or replay Phase 8 to practice the narrow-throat trace again.</li>";
  } else if (phase.number === 9) {
    dialogTitle.textContent = "Stepped Arc stabilized";
    dialogCopy.textContent =
      "You recovered wall overshoots, completed each checkpoint, and kept linkage tension below its limit.";
    dialogInstructions.innerHTML =
      "<li>Continue to Vault Seal for the final calibration.</li><li>Or replay Phase 9 to practice the staircase again.</li>";
  } else if (phase.number === 10) {
    dialogTitle.textContent = "Vault Seal calibrated";
    dialogCopy.textContent =
      "You traced the star-like seal across both scale ratios, kept control through the hub handoff, and reversed both conveyors on the three-activation beat.";
    dialogInstructions.innerHTML =
      "<li>Continue to First Drip to learn active resin hazards.</li><li>Replay Phase 10 to master the Vault Seal again.</li>";
  } else if (phase.number === 11) {
    dialogTitle.textContent = "First drip dodged";
    dialogCopy.textContent =
      "You read the glowing crack warnings, traced all three blueprint segments, and kept the stylus clear of the falling amber resin.";
    dialogInstructions.innerHTML =
      "<li>Continue to Belt Tax and protect the moving blueprint node.</li><li>Replay Phase 11 to practice the resin timing.</li>";
  } else if (phase.number === 12) {
    dialogTitle.textContent = "Node integrity preserved";
    dialogCopy.textContent =
      "You reversed the conveyor at the right moment, protected the blueprint node, and traced every wall segment.";
    dialogInstructions.innerHTML =
      "<li>Continue to Crusted Sill and route around hardened resin.</li><li>Replay Phase 12 to practice the belt timing.</li>";
  } else if (phase.number === 13) {
    dialogTitle.textContent = "Crusted sill cleared";
    dialogCopy.textContent =
      "You traced the wall perimeter around temporary amber crusts, waited for them to thaw, and kept the conveyor reversals on their three-activation beat.";
    dialogInstructions.innerHTML =
      "<li>All thirteen calibration phases are complete.</li><li>Replay Phase 13 to practice routing around the crusted sill.</li>";
  } else if (phase.number === 14) {
    dialogTitle.textContent = "Zigzag sealed";
    dialogCopy.textContent =
      "You traced the four-point zigzag, paused through staggered resin falls, protected the hull, and reversed both conveyors on every third activation.";
    dialogInstructions.innerHTML =
      "<li>All fourteen calibration phases are complete.</li><li>Replay Phase 14 to practice the staggered drip timing.</li>";
  } else if (phase.number === 15) {
    dialogTitle.textContent = "Current mastered";
    dialogCopy.textContent =
      "You used the opposing belts to shortcut through the checkpoints, dodged the resin shadows, and finished the wall trace.";
    dialogInstructions.innerHTML =
      "<li>All fifteen calibration phases are complete.</li><li>Replay Phase 15 to practice the counter-current timing.</li>";
  } else if (phase.number === 16) {
    dialogTitle.textContent = "Amber latch secured";
    dialogCopy.textContent =
      "You latched the linkage at the right time, counted node locks toward each conveyor reversal, traced the hourglass around hardening splatters, and released the node to finish.";
    dialogInstructions.innerHTML =
      "<li>Continue to Pendulum Reach to master high-scale tracing under active drips.</li><li>Replay Phase 16 to practice the latch and splatter timing.</li>";
  } else if (phase.number === 17) {
    dialogTitle.textContent = "Pendulum reach mastered";
    dialogCopy.textContent =
      "You steered small blueprint nudges across the wide wall at 3× scale, kept falling resin off the active trace, and reversed both flanking belts on the three-activation beat.";
    dialogInstructions.innerHTML =
      "<li>Continue to Split Checkpoints and align the third activation to feed the second path.</li><li>Replay Phase 17 to practice the high-scale drip timing.</li>";
  } else if (phase.number === 18) {
    dialogTitle.textContent = "Split checkpoints cleared";
    dialogCopy.textContent =
      "You traced both parallel blueprints in order, used the third-activation reversal to feed Path 2, and returned to hardened segments only after the resin cleared.";
    dialogInstructions.innerHTML =
      "<li>Continue to Slow Cure and break the cavern seal through five ordered checkpoints.</li><li>Replay Phase 18 to practice the split-path timing.</li>";
  } else if (phase.number === 19) {
    dialogTitle.textContent = "Cavern seal broken";
    dialogCopy.textContent =
      "You cleared every seal checkpoint, kept the projected stylus inside its narrow angle corridor, and planned around the long-lived resin and three-pip belt reversals.";
    dialogInstructions.innerHTML =
      "<li>All nineteen calibration phases are complete.</li><li>Replay Phase 19 to practice the slow-cure seal trace.</li>";
  } else if (phase.number === 20) {
    dialogTitle.textContent = "Fracture gate traversed";
    dialogCopy.textContent =
      `You traced the dense amber loop through the three-drip rhythm and broke the gate with ${Math.ceil(state.integrity / FRACTURE_DRIP_DAMAGE)} hull pip${Math.ceil(state.integrity / FRACTURE_DRIP_DAMAGE) === 1 ? "" : "s"} remaining.`;
    dialogInstructions.innerHTML =
      "<li>All twenty calibration phases are complete.</li><li>Replay Phase 20 to practice the fracture-gate reversal timing.</li>";
  } else if (phase.number === 21) {
    dialogTitle.textContent = "Finale breach sealed";
    dialogCopy.textContent =
      `You traced the sharp polygon inside the wall's reach, read the lateral resin rails, and reversed both belts every third activation with ${Math.ceil(state.integrity / FINALE_DRIP_DAMAGE)} hull pip${Math.ceil(state.integrity / FINALE_DRIP_DAMAGE) === 1 ? "" : "s"} remaining.`;
    dialogInstructions.innerHTML =
      "<li>All twenty-one calibration phases are complete.</li><li>Replay Phase 21 to practice tracking the drifting resin rails.</li>";
  } else if (phase.number === 22) {
    dialogTitle.textContent = "Pressurized sap routed";
    dialogCopy.textContent =
      `You traced the tight polygon at ${currentScale().toFixed(1)}×, used brief linkage clamps around hardened clusters, and reversed both adjacent conveyors every third activation with ${Math.ceil(state.integrity / PRESSURE_DRIP_DAMAGE)} hull pip${Math.ceil(state.integrity / PRESSURE_DRIP_DAMAGE) === 1 ? "" : "s"} remaining.`;
    dialogInstructions.innerHTML =
      "<li>All twenty-two calibration phases are complete.</li><li>Replay Phase 22 to practice the fast-drip clamp timing.</li>";
  } else if (phase.number === 23) {
    dialogTitle.textContent = "Twin drifts outrun";
    dialogCopy.textContent =
      `You traced every arm, timed your activations between two opposing wall sweeps, and survived with ${Math.ceil(state.integrity / TWIN_DRIFT_DAMAGE)} hull pip${Math.ceil(state.integrity / TWIN_DRIFT_DAMAGE) === 1 ? "" : "s"} remaining.`;
    dialogInstructions.innerHTML =
      "<li>All twenty-three calibration phases are complete.</li><li>Replay Phase 23 to practice the twin-drift timing.</li>";
  } else if (phase.number === 24) {
    dialogTitle.textContent = "Viscous lock released";
    dialogCopy.textContent =
      `You completed the scaled wall trace at ${VISCOUS_SCALE.toFixed(1)}×, kept the hull intact, and recovered effector momentum through the third-activation conveyor reversals.`;
    dialogInstructions.innerHTML =
      "<li>All twenty-four calibration phases are complete.</li><li>Replay Phase 24 to practice the hardening-drip timing.</li>";
  } else if (phase.number === 26) {
    dialogTitle.textContent = "Razor scale mastered";
    dialogCopy.textContent =
      `You micro-adjusted through the ${RAZOR_SCALE.toFixed(1)}× projection, connected every outer corner node between moving drips, and survived with ${Math.ceil(state.integrity / RAZOR_DRIP_DAMAGE)} hull pip${Math.ceil(state.integrity / RAZOR_DRIP_DAMAGE) === 1 ? "" : "s"} remaining.`;
    dialogInstructions.innerHTML =
      "<li>Phase 26 — Razor Scale complete.</li><li>Replay Phase 26 to sharpen your extreme-ratio micro-adjustments.</li>";
  } else if (phase.number === 27) {
    dialogTitle.textContent = "Amber cascade weathered";
    dialogCopy.textContent =
      `You traced the spiral through staggered cascade waves, cleared hardened patches on the reversal beats, and finished with ${Math.ceil(state.integrity)}% cavern integrity remaining.`;
    dialogInstructions.innerHTML =
      "<li>Phase 27 — Amber Cascade complete.</li><li>Replay Phase 27 to master the spiral rhythm.</li>";
  } else if (phase.number === 28) {
    dialogTitle.textContent = "Inversion core stabilized";
    dialogCopy.textContent =
      `You kept up the rapid activations, read both reversing drip trajectories alongside the belt flips, and locked all five core checkpoints with ${Math.ceil(state.integrity)}% integrity remaining.`;
    dialogInstructions.innerHTML =
      "<li>Phase 28 — Inversion Core complete.</li><li>Replay Phase 28 to sharpen your inversion rhythm.</li>";
  } else if (phase.number === 29) {
    dialogTitle.textContent = "Fossil maelstrom conquered";
    dialogCopy.textContent =
      `You chained both scaling zones through high-speed moving drips and lingering amber blocks, holding the tight corridor with ${Math.ceil(state.integrity / MAELSTROM_DRIP_DAMAGE)} hull pip${Math.ceil(state.integrity / MAELSTROM_DRIP_DAMAGE) === 1 ? "" : "s"} left.`;
    dialogInstructions.innerHTML =
      "<li>Phase 29 — Fossil Maelstrom complete. The finale awaits!</li><li>Replay Phase 29 to master the dual-scale maelstrom.</li>";
  } else if (phase.number === 30) {
    dialogTitle.textContent = "Heart of Amber ignited";
    dialogCopy.textContent =
      `You mastered the climax cavern—tracing both parts of the master blueprint under max drip pressure, moving hazards, and constant third-activation conveyor flips with ${Math.ceil(state.integrity / HEART_DRIP_DAMAGE)} pip${Math.ceil(state.integrity / HEART_DRIP_DAMAGE) === 1 ? "" : "s"} left${state.heartRestarts ? ` (${state.heartRestarts} instant restart${state.heartRestarts === 1 ? "" : "s"})` : " on the first run"}!`;
    dialogInstructions.innerHTML =
      "<li><strong>Expedition Complete!</strong> All thirty phases of Amber Pantograph conquered.</li><li>Replay Phase 30 to chase a zero-restart run.</li>";
  }
  dialogAction.textContent = state.phaseIndex < PHASES.length - 1
    ? `Continue to Phase ${PHASES[state.phaseIndex + 1].number}`
    : `Replay Phase ${phase.number}`;
  overlay.hidden = false;
  setStatus(`Blueprint complete. Phase ${phase.number} cleared!`);
}

function showTutorial() {
  const phase = currentPhase();
  state.tutorialLocked = false;
  state.active = false;
  state.won = false;
  state.previousSample = null;
  state.activations = 0;
  state.beltReversed = false;
  state.activationPips = 0;
  state.resinDrips = [];
  state.resinBlocks = [];
  state.resinBlocksCreated = 0;
  state.nextDripAt = 0;
  state.nextDripLane = 0;
  state.fractureCycle = 1;
  state.phase20ReversalGuardUntil = 0;
  state.finaleCycle = 1;
  state.twinDriftWaves = 0;
  state.twinDriftWavesCleared = 0;
  state.effectorSlowUntil = 0;
  state.lastEffectorMoveAt = 0;
  state.viscousDripsPassed = 0;
  state.razorWaves = 0;
  state.razorWavesCleared = 0;
  state.cascadeWaves = 0;
  state.cascadeWavesCleared = 0;
  state.cascadeReversalGuardUntil = 0;
  state.lastCascadeProgressAt = 0;
  state.lastCascadeDrainAt = 0;
  state.inversionProgress = [0.1, 0.25];
  state.inversionCooldowns = [0, 0];
  state.lastInversionActivationAt = 0;
  state.lastInversionUpdateAt = 0;
  state.inversionFlipFlashUntil = 0;
  state.maelstromBlocksCreated = 0;
  state.heartHazardProgress = [0.15, 0.35];
  state.heartHazardCooldowns = [0, 0];
  state.lastHeartUpdateAt = 0;
  state.heartFlipFlashUntil = 0;
  state.heartRestarts = 0;
  state.integrity = 100;
  state.nodeLatched = false;
  state.nodeLocks = 0;
  state.beltNodeX = BELT_TAX_NODE_MIN_X;
  state.lastBeltNodeUpdateAt = 0;
  state.scaleIndex = 0;
  state.scaleChanged = false;
  state.activeNode = 0;
  state.burstSegmentIndex = 0;
  state.carrierOffset = { x: 0, y: 0 };
  state.lastTraceMoveAt = 0;
  state.lastDecayAt = 0;
  state.lastCoveredSegment = 0;
  state.lastCoveredIndex = 0;
  state.traceDecaying = false;
  state.tension = 0;
  state.lastTensionAt = 0;
  state.lost = false;
  state.checkpointIndex = 0;
  state.splitPathIndex = 0;
  state.splitCoverage = [];
  state.splitTrace = [];
  state.driftEpoch = performance.now();
  state.overshooting = false;
  state.armClamped = false;
  state.pointer = { ...currentInputPath()[0] };
  const freshCoverage = (path = currentInputPath()) =>
    path.slice(1).map(() => new Uint8Array(COVERAGE_SAMPLES));
  if ([18, 30].includes(phase.number)) {
    state.splitCoverage = phase.inputPaths.map((path) => freshCoverage(path));
    state.splitTrace = phase.inputPaths.map(() => []);
    state.coverageByScale = [];
    state.traceByScale = [];
    state.coverage = state.splitCoverage[0];
    state.trace = state.splitTrace[0];
  } else if ([3, 7, 10, 29].includes(phase.number)) {
    state.coverageByScale = SCALE_MULTIPLIERS.map(() => freshCoverage());
    state.traceByScale = SCALE_MULTIPLIERS.map(() => []);
    state.coverage = state.coverageByScale[state.scaleIndex];
    state.trace = state.traceByScale[state.scaleIndex];
  } else {
    state.coverageByScale = [];
    state.traceByScale = [];
    state.coverage = freshCoverage();
    state.trace = [];
  }
  state.traceBreak = false;
  document.title = `Amber Pantograph — ${phase.name}`;
  const phaseLabel = String(phase.number).padStart(2, "0");
  phaseTag.textContent = `PHASE ${phaseLabel} · ${phase.name.toUpperCase()}`;
  dialogEyebrow.textContent = `PHASE ${phaseLabel} · CALIBRATION`;
  dialogTitle.textContent = phase.name;
  if (phase.number === 1) {
    dialogCopy.textContent =
      "Learn the two-node amber pantograph. Trace the miniature straight line and watch the pivot project it onto the giant wall.";
    dialogInstructions.innerHTML =
      "<li><strong>Mouse:</strong> click and drag along the blueprint line.</li><li><strong>Keyboard:</strong> hold Space and use the arrow keys.</li><li>No resin drips are active in this introductory cavern.</li>";
  } else if (phase.number === 2) {
    dialogCopy.textContent =
      "Calibrate the two-node hinge by tracing an L-shaped blueprint. Follow the two faint projection rays and keep the wall stylus inside their wide tolerance.";
    dialogInstructions.innerHTML =
      "<li><strong>Mouse:</strong> click and drag around both sides of the L.</li><li><strong>Keyboard:</strong> hold Space and use the arrow keys.</li><li>The wide tolerance helps you stay inside the faint wall projection rays.</li>";
  } else if (phase.number === 3) {
    dialogCopy.textContent =
      "Toggle between 1.5× and 2.5×, then trace both arms of the V without letting the wall stylus cross the cavern bounds.";
    dialogInstructions.innerHTML =
      "<li><strong>Scale:</strong> use the scale button or press T to switch ratios.</li><li><strong>Trace:</strong> drag both V arms at one selected ratio; Space + arrows also works.</li><li>Three activation pips fill before both adjacent belts reverse.</li>";
  } else if (phase.number === 4) {
    dialogCopy.textContent =
      "Follow the shallow diagonal while the hinge drifts. Feather your input, match each checkpoint in order, then trace the final wall stroke.";
    dialogInstructions.innerHTML =
      "<li><strong>Mouse:</strong> drag slowly along the diagonal.</li><li><strong>Keyboard:</strong> hold Space and use arrows for small 2-pixel steps.</li><li>Match all three checkpoints to unlock the final stroke. Belts flip harmlessly; no drips are active.</li>";
  } else if (phase.number === 5) {
    dialogCopy.textContent =
      "Ceiling cracks and amber glows mark where resin drips could fall, but every drip is inactive. Trace the rounded triangle and watch the three-pip belt counter.";
    dialogInstructions.innerHTML =
      "<li><strong>Trace:</strong> drag around the complete triangle with the mouse, or hold Space and use the arrows.</li><li>The amber warning glows are visual telegraphs only; no drips are active.</li><li>Three filled pips reverse both adjacent belts, then the cycle begins again.</li>";
  } else if (phase.number === 6) {
    dialogCopy.textContent =
      "Trace the offset blueprint by switching between linkage nodes A and B at each bend. The arm stays clamped to the fossilized pivot, and every third activation reverses both side conveyors.";
    dialogInstructions.innerHTML =
      "<li><strong>Node swap:</strong> press N or use the node button to switch A/B while tracing.</li><li>Each segment requires its marked node; the arm cannot extend beyond its pivot reach.</li><li>Three filled pips reverse both adjacent conveyors.</li>";
  } else if (phase.number === 7) {
    dialogCopy.textContent =
      "Trace the closed figure-eight across two pantograph scaling zones. Keep moving while the stylus is active: pauses let the wall progress harden away.";
    dialogInstructions.innerHTML =
      "<li><strong>Trace:</strong> drag with the mouse or hold Space and use the arrows to follow the figure-eight.</li><li><strong>Zones:</strong> trace the upper loop in Zone A at 1.5×, then press T at the crossing for Zone B at 2.5×.</li><li>Keep a steady pace; pauses during an active trace let wall progress decay. Both side conveyors reverse every third activation.</li>";
  } else if (phase.number === 10) {
    dialogCopy.textContent =
      "Complete the star-like Vault Seal by tracing its upper and lower arms at different scale ratios. Switch zones at the shared hub; both adjacent conveyors reverse every third activation.";
    dialogInstructions.innerHTML =
      "<li><strong>Zones:</strong> trace the upper seal in Zone A at 1.5×, then press T at the hub to switch to Zone B at 2.5×.</li><li><strong>Trace:</strong> drag the complete path or hold Space and use the arrows; each segment accepts only its assigned zone.</li><li>No resin drips are active. Both adjacent conveyors reverse every third activation.</li>";
  } else if (phase.number === 11) {
    dialogCopy.textContent =
      "Trace the three-segment blueprint while slow amber resin drips fall from the ceiling. Glowing cracks warn which lane will drip next.";
    dialogInstructions.innerHTML =
      "<li><strong>Read the cracks:</strong> a bright glow gives you time to wait before that lane starts dripping.</li><li><strong>Trace:</strong> click and drag or hold Space with the arrow keys; the stylus is safe while inactive.</li><li>A falling drop hitting the active wall stylus ends the phase. Both adjacent conveyors reverse every third activation.</li>";
  } else if (phase.number === 12) {
    dialogCopy.textContent =
      "Trace the three-segment blueprint while a short conveyor carries its node toward a slow resin lane. The node takes damage when a drip reaches it.";
    dialogInstructions.innerHTML =
      "<li>Watch the node ride toward the glowing lane and keep an eye on its integrity meter.</li><li>Time your third activation to reverse the belt and pull the node away from danger.</li><li>Trace every wall segment and keep integrity above zero; both adjacent belts reverse every third activation.</li>";
  } else if (phase.number === 13) {
    dialogCopy.textContent =
      "Trace the closed wall perimeter while slow drips harden into temporary amber blocks. Work on open edges, then return to blocked segments after the crust thaws.";
    dialogInstructions.innerHTML =
      "<li>Glowing ceiling cracks telegraph each drip before it falls onto the wall sill.</li><li>A hardened block briefly rejects stylus tracing; continue on clear edges and return when it thaws.</li><li>Both adjacent conveyors reverse strictly on every third activation.</li>";
  } else if (phase.number === 14) {
    dialogCopy.textContent =
      "Trace the alternating four-point zigzag while staggered resin drips fall across the wall. A drop striking the active stylus damages hull integrity, so pause briefly when a ceiling crack glows.";
    dialogInstructions.innerHTML =
      "<li>Staggered crack glows warn which drip is about to fall; an inactive stylus cannot be hit.</li><li>Release the mouse or Space activation during a falling drip, then resume tracing when the lane clears.</li><li>Protect hull integrity and complete the zigzag; both paired conveyors reverse every third activation.</li>";
  } else if (phase.number === 15) {
    dialogCopy.textContent =
      "Follow the checkpointed wall zigzag between two opposing conveyors. Every third activation reverses both belts and shortcuts the stylus to the next checkpoint; resin shadows warn where falling drips will cross.";
    dialogInstructions.innerHTML =
      "<li>Trace each segment in order; checkpoints must be cleared sequentially.</li><li>Use activations one and two to position, then let the third-activation reversal carry you to the next checkpoint.</li><li>Pause activation when a resin shadow darkens over the wall. A falling drip hitting the active stylus ends the phase.</li>";
  } else if (phase.number === 16) {
    dialogCopy.textContent =
      "Trace the closed hourglass around temporary hardening wall splatters. Locking the linkage node pauses its stylus and consumes one activation toward the conveyor reversal beat.";
    dialogInstructions.innerHTML =
      "<li>Press N or use the node button to latch the stylus safely; unlocking it resumes tracing without consuming an activation.</li><li>Each node lock counts toward the third-activation reversal, which flips both adjacent conveyors.</li><li>Route around hardened splatters until they thaw, then complete the hourglass trace.</li>";
  } else if (phase.number === 17) {
    dialogCopy.textContent =
      "At 3× scale, small blueprint nudges sweep the wall stylus across a wide cavern. Read each glowing crack and keep falling resin off the active trace corridor.";
    dialogInstructions.innerHTML =
      "<li>Use short mouse or arrow-key nudges; the high-scale ratio is fixed at 3×.</li><li>Release the mouse or Space activation before a warned drip crosses the wall trace; impacts drain hull integrity.</li><li>Every third activation reverses both flanking belts.</li>";
  } else if (phase.number === 18) {
    dialogCopy.textContent =
      "Trace the two parallel blueprints in order. A single drip lane can harden either path, so clear resin before returning to blocked segments; the third activation feeds the second path.";
    dialogInstructions.innerHTML =
      "<li>Finish Path 1 before the third-activation belt reversal; that reversal moves the stylus to Path 2.</li><li>Follow the one glowing drip lane and route around any temporary hardened blocks until they thaw.</li><li>Complete both paths in order; paired belts flip every third activation.</li>";
  } else if (phase.number === 19) {
    dialogCopy.textContent =
      "Trace the sharp-turn seal through five ordered checkpoints. Slow-cure resin blocks wall segments for longer, and the narrow projected corridor rewards precise stylus angles.";
    dialogInstructions.innerHTML =
      "<li>Trace each checkpoint in order; blocked checkpoints do not count until their crust thaws.</li><li>Plan several short activations ahead and watch the three pips before both flanking belts reverse.</li><li>Keep the projected stylus inside the narrow wall corridor and clear every segment to break the cavern seal.</li>";
  } else if (phase.number === 20) {
    dialogCopy.textContent =
      "Trace the dense closed loop while three amber drip lanes cycle in rhythm. Every third activation reverses both belts and creates a brief counterflow guard for the active stylus.";
    dialogInstructions.innerHTML =
      "<li>Watch the three glowing cracks and pause tracing as each drip crosses the wall.</li><li>Count the activation pips; the third-activation reversal protects the stylus for one beat.</li><li>Complete every loop segment with at least one of your four hull pips remaining.</li>";
  } else if (phase.number === 21) {
    dialogCopy.textContent =
      "Trace the sharp-sided polygon inside the marked wall reach while ceiling resin drifts laterally along three telegraph rails.";
    dialogInstructions.innerHTML =
      "<li>Follow each rail's glowing arrow to predict the drop's sideways path as it falls.</li><li>Keep the projected stylus inside the amber wall boundary; leaving reach breaks the trace.</li><li>Protect your hull and reverse both adjacent conveyors every third activation.</li>";
  } else if (phase.number === 22) {
    dialogCopy.textContent =
      "Trace the sharp polygon at a fixed 2.5× scale while pressurized drips harden temporary clusters across the wall. Short clamp strokes help control the tight projection corridor.";
    dialogInstructions.innerHTML =
      "<li>Hold the mouse or Space briefly to clamp and trace a short segment; release at each sharp turn.</li><li>Fast amber drips harden into wall clusters. Trace open segments and return after each cluster softens.</li><li>Stay inside the narrow 2.5× wall corridor, protect the hull, and count the third-activation conveyor flips.</li>";
  } else if (phase.number === 23) {
    dialogCopy.textContent =
      "Trace the multi-arm blueprint while two resin drops sweep opposite halves of the cavern wall. The arrows telegraph each wave, leaving a short clear beat between sweeps.";
    dialogInstructions.innerHTML =
      "<li>Follow the opposing arrows and release the active stylus before either drop crosses its projected position.</li><li>Trace during the clear beat between the two required waves; each impact removes one hull pip.</li><li>Complete every arm with at least one pip remaining. Both conveyors reverse strictly on every third activation.</li>";
  } else if (phase.number === 24) {
    dialogCopy.textContent =
      `Trace the scaled wall pattern at a fixed ${VISCOUS_SCALE.toFixed(1)}× ratio while hardening resin falls through the cavern. Contact slows effector movement and drains hull integrity.`;
    dialogInstructions.innerHTML =
      "<li>Follow each glowing crack; release activation before its drip crosses the projected stylus.</li><li>A hit costs one hull pip and limits effector movement for 2.2 seconds.</li><li>Every third activation reverses both conveyors and restores momentum. Finish every segment with hull integrity remaining.</li>";
  } else if (phase.number === 26) {
    dialogCopy.textContent =
      `Extreme ${RAZOR_SCALE.toFixed(1)}× ratio demands micro-adjustments on the blueprint tracer. Moving drips pressure the outer wall corners while you connect nodes.`;
    dialogInstructions.innerHTML =
      `<li><strong>Micro-adjust:</strong> every 1 px on the blueprint projects ${RAZOR_SCALE.toFixed(0)} px onto the wall; arrow keys step 2 px for precision.</li><li><strong>Corner drips:</strong> alternating waves sweep diagonally across the NW/SE and NE/SW outer corners; release before impact.</li><li><strong>Conveyors:</strong> every third activation reverses both adjacent conveyors and flips the next corner wave direction.</li>`;
  } else if (phase.number === 27) {
    dialogCopy.textContent =
      "Staggered moving drips rain in waves over a spiral blueprint. Clear hardened patches fast and ride reversal beats to stay centered before cavern integrity depletes.";
    dialogInstructions.innerHTML =
      "<li><strong>Cascade waves:</strong> four staggered moving drips drift across the spiral wall; their drift flips with conveyor reversals.</li><li><strong>Hardened patches &amp; reversals:</strong> every third activation clears the oldest hardened patch, grants a brief stability shield, and restores +10% integrity.</li><li><strong>Cavern integrity:</strong> maintain steady trace progress; pausing longer than 1.8 seconds slowly drains integrity.</li>";
  } else if (phase.number === 28) {
    dialogCopy.textContent =
      "Rapid activations are required to keep the core stable, making third-activation reversals hard to ignore. Read both moving drip trajectories and belt flips together to lock all five wall checkpoints.";
    dialogInstructions.innerHTML =
      "<li><strong>Rapid cadence:</strong> activate at least once every 2.8 seconds or core integrity drains; completing requires at least 6 activations (2 reversals).</li><li><strong>Coupled trajectories:</strong> Track A and Track B sweep in opposite directions and instantly reverse whenever the third activation flips both belts.</li><li><strong>Ordered checkpoints:</strong> lock checkpoints 1–5 on the giant wall and close the loop without losing the run.</li>";
  } else if (phase.number === 29) {
    dialogCopy.textContent =
      "High-speed moving drips, lingering amber blocks, and tight tolerances guard the final compound blueprint. Chain Zone A/B scale swaps and third-activation conveyor reversals with precision.";
    dialogInstructions.innerHTML =
      "<li><strong>Compound dual-scale:</strong> trace Zone A (lower wing) at 1.5× and press T at the shared hub for Zone B (upper wing) at 2.5×.</li><li><strong>Lingering blocks:</strong> fast drifting drips harden into 8.5 s blocks; swap zones to stay productive while waiting.</li><li><strong>Reversal thaw:</strong> every third activation flips both conveyors, reverses drip drift, and shaves 3.0 s off every lingering block.</li>";
  } else if (phase.number === 30) {
    dialogCopy.textContent =
      "Climax cavern combining max drip pressure, moving horizontal hazards, and full paired belts. Trace the two-part master blueprint under constant reversals—any full breach instant-restarts the run.";
    dialogInstructions.innerHTML =
      "<li><strong>Master blueprint:</strong> trace Part 1 (Outer Shell); the third activation after finishing unlocks Part 2 (Inner Core).</li><li><strong>Coupled chaos:</strong> every third activation flips both adjacent belts, the staggered drip drift, and both moving hazard orbs (U &amp; L).</li><li><strong>Instant restart:</strong> three hull pips guard against surges—losing all pips instantly resets Phase 30 without closing the cavern.</li>";
  } else if (phase.number === 8) {
    dialogCopy.textContent =
      "Follow the tight projected corridor one short activation burst at a time. Release at every corner before starting the next segment.";
    dialogInstructions.innerHTML =
      "<li><strong>Mouse:</strong> drag one corridor segment, then release at its corner.</li><li><strong>Keyboard:</strong> hold Space, feather the arrows through one segment, then release Space.</li><li>The corridor is narrow. Every third activation reverses both conveyors and gently shifts the blueprint carrier.</li>";
  } else {
    dialogCopy.textContent =
      "Trace the staircase through its checkpoints while recovering any wall overshoots. Overshooting raises linkage tension; return to the projection corridor before the meter fills.";
    dialogInstructions.innerHTML =
      "<li>Checkpoints must be reached in order; the tension meter drains while the stylus is back in the corridor.</li><li>Hold an activation away from the path too long and tension maxes out, ending the phase.</li><li>Both adjacent conveyors alternate direction every third activation.</li>";
  }
  scaleToggle.hidden = ![3, 7, 10, 29].includes(phase.number);
  nodeToggle.hidden = ![6, 16].includes(phase.number);
  updateScaleControl();
  updateNodeControl();
  dialogAction.textContent = "Lock tutorial & begin";
  overlay.hidden = false;
  setStatus(`${phase.name} ready. Lock in when you are ready to trace.`);
}

function updateScaleControl() {
  const multiplier = currentScale();
  if ([7, 10, 29].includes(currentPhase().number)) {
    const zoneName = state.scaleIndex === 0 ? "A" : "B";
    scaleToggle.textContent = `Zone ${zoneName} · ${multiplier.toFixed(1)}× · T to swap`;
    scaleToggle.setAttribute("aria-label", `Zone ${zoneName} active at ${multiplier.toFixed(1)} times. Activate to switch zones.`);
    return;
  }
  scaleToggle.textContent = `Scale ${multiplier.toFixed(1)}× · T to toggle`;
  scaleToggle.setAttribute("aria-label", `Current scale ${multiplier.toFixed(1)} times. Activate to switch scale.`);
}

function toggleScale() {
  const phase = currentPhase();
  if (![3, 7, 10, 29].includes(phase.number) || state.won) return;
  state.scaleIndex = (state.scaleIndex + 1) % SCALE_MULTIPLIERS.length;
  state.scaleChanged = true;
  state.coverage = state.coverageByScale[state.scaleIndex];
  state.trace = state.traceByScale[state.scaleIndex];
  state.previousSample = null;
  state.traceBreak = true;
  state.overshooting = false;
  updateScaleControl();
  setStatus(
    phase.number === 7
      ? `Zone ${state.scaleIndex === 0 ? "A" : "B"} active at ${currentScale().toFixed(1)}×. Keep tracing steadily.`
      : phase.number === 10
        ? `Zone ${state.scaleIndex === 0 ? "A" : "B"} active at ${currentScale().toFixed(1)}×. Continue the seal trace.`
      : phase.number === 29
        ? `Zone ${state.scaleIndex === 0 ? "A" : "B"} active at ${currentScale().toFixed(1)}×. Mind the lingering blocks and fast drips.`
      : `Scale set to ${currentScale().toFixed(1)}×. Keep the wall stylus inside the cavern bounds.`,
  );
  if (state.active) samplePointer();
}

function updateNodeControl() {
  if (currentPhase().number === 16) {
    nodeToggle.textContent = state.nodeLatched ? "Node latched · N to unlock" : "Latch node · N to lock";
    nodeToggle.setAttribute(
      "aria-label",
      state.nodeLatched ? "Node latched. Activate to unlock it." : "Node free. Activate to lock it and count an activation.",
    );
    return;
  }
  const nodeName = state.activeNode === 0 ? "A" : "B";
  nodeToggle.textContent = `Node ${nodeName} · N to swap`;
  nodeToggle.setAttribute("aria-label", `Linkage node ${nodeName} active. Activate to switch nodes.`);
}

function toggleNode() {
  const phase = currentPhase();
  if (!state.tutorialLocked || state.won || state.lost) return;
  if (phase.number === 16) {
    toggleNodeLatch();
    return;
  }
  if (phase.number !== 6) return;
  state.activeNode = 1 - state.activeNode;
  state.previousSample = null;
  state.traceBreak = true;
  updateNodeControl();
  setStatus(`Linkage node ${state.activeNode === 0 ? "A" : "B"} active. Continue tracing the offset blueprint.`);
}

function toggleNodeLatch() {
  if (state.nodeLatched) {
    state.nodeLatched = false;
    updateNodeControl();
    setStatus("Node released. Resume tracing the hourglass.");
    if (phaseComplete()) finishPhase();
    return;
  }

  endActivation();
  state.nodeLatched = true;
  state.nodeLocks += 1;
  state.previousSample = null;
  state.traceBreak = true;
  const reversed = registerActivation();
  updateNodeControl();
  setStatus(
    reversed
      ? `Node latched: activation ${state.activations} reversed both conveyors.`
      : `Node latched: activation ${state.activations} counted toward the reversal beat.`,
  );
}

function lockTutorial() {
  state.tutorialLocked = true;
  overlay.hidden = true;
  canvas.focus();
  const phase = currentPhase();
  if (phase.number === 11) state.nextDripAt = performance.now() + RESIN_FIRST_DELAY_MS;
  if (phase.number === 12) {
    state.nextDripAt = performance.now() + BELT_TAX_DRIP_FIRST_DELAY_MS;
    state.lastBeltNodeUpdateAt = performance.now();
  }
  if (phase.number === 13) state.nextDripAt = performance.now() + CRUSTED_FIRST_DRIP_MS;
  if (phase.number === 14) state.nextDripAt = performance.now() + ZIGZAG_FIRST_DRIP_MS;
  if (phase.number === 15) state.nextDripAt = performance.now() + COUNTER_FIRST_DRIP_MS;
  if (phase.number === 16) state.nextDripAt = performance.now() + LATCH_SPLATTER_FIRST_DELAY_MS;
  if (phase.number === 17) state.nextDripAt = performance.now() + PENDULUM_FIRST_DRIP_MS;
  if (phase.number === 18) state.nextDripAt = performance.now() + SPLIT_CRUST_FIRST_DRIP_MS;
  if (phase.number === 19) state.nextDripAt = performance.now() + SLOW_CURE_FIRST_DRIP_MS;
  if (phase.number === 20) state.nextDripAt = performance.now() + FRACTURE_FIRST_DRIP_MS;
  if (phase.number === 21) state.nextDripAt = performance.now() + FINALE_FIRST_DRIP_MS;
  if (phase.number === 22) state.nextDripAt = performance.now() + PRESSURE_FIRST_DRIP_MS;
  if (phase.number === 23) state.nextDripAt = performance.now() + TWIN_DRIFT_FIRST_WAVE_MS;
  if (phase.number === 24) state.nextDripAt = performance.now() + VISCOUS_FIRST_DRIP_MS;
  if (phase.number === 26) state.nextDripAt = performance.now() + RAZOR_FIRST_WAVE_MS;
  if (phase.number === 27) {
    const now = performance.now();
    state.nextDripAt = now + CASCADE_FIRST_WAVE_MS;
    state.lastCascadeProgressAt = now;
    state.lastCascadeDrainAt = now;
  }
  if (phase.number === 28) {
    const now = performance.now();
    state.lastInversionActivationAt = now;
    state.lastInversionUpdateAt = now;
  }
  if (phase.number === 29) {
    state.nextDripAt = performance.now() + MAELSTROM_FIRST_DRIP_MS;
  }
  if (phase.number === 30) {
    const now = performance.now();
    state.nextDripAt = now + HEART_FIRST_DRIP_MS;
    state.lastHeartUpdateAt = now;
  }
  setStatus(
    phase.number === 1
      ? "Tutorial locked. Trace the straight blueprint line onto the wall."
      : phase.number === 2
        ? "Hinge locked. Follow both L-shaped projection rays across the wall."
        : phase.number === 3
          ? "Dual ratios locked. Toggle a scale, then trace both V-shaped arms inside the wall bounds."
          : phase.number === 4
            ? "Pivot drifting. Match checkpoints 1, 2, and 3 in order to unlock the final wall stroke."
            : phase.number === 5
              ? "Resin warnings are inactive. Watch the three pips before the harmless belts reverse."
              : phase.number === 6
                ? "Node A active. Switch nodes at each offset bend; the paired conveyors reverse every third activation."
                : phase.number === 7
                  ? "Zone A active. Keep tracing steadily and press T at the crossing to switch scaling zones."
                  : phase.number === 8
                    ? "Trace one narrow corridor segment per activation; release at each corner."
                    : phase.number === 9
                      ? "Follow the checkpoints; return to the wall corridor to bleed off tension."
                      : phase.number === 10
                        ? "Zone A active. Trace the upper seal; switch to Zone B at the hub. Belts reverse every third activation."
                        : phase.number === 11
                          ? "Read the glowing cracks; wait for a drip to pass before tracing that lane."
                          : phase.number === 12
                            ? "Watch the node approach the glowing drip lane; reverse the belt on activation three."
                            : phase.number === 13
                              ? "Trace open wall edges around temporary resin crusts; every third activation reverses both belts."
                              : phase.number === 14
                                ? "Trace the zigzag; release during glowing drip warnings to protect hull integrity."
                                : phase.number === 15
                                  ? "Trace ordered checkpoints; the third-activation reversal shortcuts to the next."
                                  : phase.number === 16
                                    ? "Latch the node to pause safely and count an activation toward reversal."
                                    : phase.number === 17
                                      ? `High-scale ratio ${PENDULUM_SCALE.toFixed(1)}×. Pause your active trace through warned drips; both flanking belts reverse every third activation.`
                                        : phase.number === 18
                                          ? "Trace both paths in order; activation three feeds Path 2 and hardened blocks thaw on the wall."
                                        : phase.number === 20
                                          ? "Trace the dense loop; read the three-drip rhythm and time the reversal guard."
                                        : phase.number === 21
                                          ? "Trace inside wall reach; follow lateral drips and reverse both belts every third activation."
                                        : phase.number === 22
                                          ? "Fixed 2.5× ratio · brief clamps · fast resin clusters thaw in 4.5s · belt flip every 3"
                                        : phase.number === 23
                                          ? "Twin drifts locked: trace between opposing sweeps · paired belts reverse every 3"
                                        : phase.number === 24
                                          ? `Viscous Lock · ${VISCOUS_SCALE.toFixed(1)}× · third reversal restores momentum`
                                        : phase.number === 26
                                          ? `Razor Scale · ${RAZOR_SCALE.toFixed(1)}× · micro-adjust around moving corner drips`
                                        : phase.number === 27
                                          ? "Amber Cascade · trace the spiral · ride reversal beats to clear patches & restore stability"
                                        : phase.number === 28
                                          ? "Inversion Core · rapid activations · read both trajectories & belt flips together"
                                        : phase.number === 29
                                          ? "Fossil Maelstrom · Zone A 1.5× / Zone B 2.5× · fast drips & lingering blocks"
                                        : phase.number === 30
                                          ? "Heart of Amber · 2-part master blueprint · max drip pressure · instant-restart on breach"
                                          : "Trace all five checkpoints through the narrow corridor; plan around long-lived crusts and the third-activation reversal.",
  );
}

function handleDialogAction() {
  if (state.lost) {
    showTutorial();
    return;
  }
  if (!state.won) {
    lockTutorial();
    return;
  }
  if (state.phaseIndex < PHASES.length - 1) {
    state.phaseIndex += 1;
  }
  showTutorial();
}

function movePointer(point) {
  if (currentPhase().number === 16 && state.nodeLatched) return;
  const bounded = {
    x: clamp(point.x, BLUEPRINT_BOUNDS.left, BLUEPRINT_BOUNDS.right),
    y: clamp(point.y, BLUEPRINT_BOUNDS.top, BLUEPRINT_BOUNDS.bottom),
  };
  const previousArmClamped = state.armClamped;
  const phase = currentPhase();
  if (phase.number === 24) {
    const now = performance.now();
    if (state.effectorSlowUntil > now) {
      const elapsed = state.lastEffectorMoveAt
        ? clamp((now - state.lastEffectorMoveAt) / 1000, 0, 0.05)
        : 1 / 60;
      const dx = bounded.x - state.pointer.x;
      const dy = bounded.y - state.pointer.y;
      const distance = Math.hypot(dx, dy);
      const maximumDistance = VISCOUS_SLOWED_SPEED * elapsed;
      if (distance > maximumDistance && distance > 0) {
        bounded.x = state.pointer.x + (dx / distance) * maximumDistance;
        bounded.y = state.pointer.y + (dy / distance) * maximumDistance;
      }
    }
    state.lastEffectorMoveAt = now;
  }
  if (phase.armReach) {
    const pivot = currentPivot();
    const dx = bounded.x - pivot.x;
    const dy = bounded.y - pivot.y;
    const distance = Math.hypot(dx, dy);
    state.armClamped = distance > phase.armReach;
    state.pointer = state.armClamped
      ? {
          x: pivot.x + (dx / distance) * phase.armReach,
          y: pivot.y + (dy / distance) * phase.armReach,
        }
      : bounded;
    if (!previousArmClamped && state.armClamped) {
      setStatus("Maximum arm reach reached. The linkage remains attached to the fossilized pivot.");
    } else if (previousArmClamped && !state.armClamped) {
      setStatus("Arm returned within the fossilized pivot's reach.");
    }
  } else {
    state.armClamped = false;
    state.pointer = bounded;
  }
  if (state.active) {
    samplePointer();
  } else if (phase.number === 9) {
    const nearest = nearestPathSegment(state.pointer);
    if (state.overshooting && nearest.distance <= phase.inputTolerance) {
      state.overshooting = false;
      setStatus(`Overshoot recovered at ${Math.round(state.tension)}% tension. Tension is draining.`);
    } else if (nearest.distance > phase.inputTolerance) {
      state.overshooting = true;
    }
  }
}

function drawBackground() {
  const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#24332d");
  gradient.addColorStop(0.52, "#1b2824");
  gradient.addColorStop(1, "#111a1a");
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "rgba(9, 16, 16, 0.34)";
  context.beginPath();
  context.moveTo(0, 145);
  context.lineTo(120, 103);
  context.lineTo(218, 133);
  context.lineTo(305, 91);
  context.lineTo(430, 126);
  context.lineTo(510, 94);
  context.lineTo(620, 125);
  context.lineTo(730, 81);
  context.lineTo(852, 120);
  context.lineTo(980, 93);
  context.lineTo(1110, 126);
  context.lineTo(WIDTH, 95);
  context.lineTo(WIDTH, 0);
  context.lineTo(0, 0);
  context.closePath();
  context.fill();

  context.fillStyle = "rgba(7, 13, 13, 0.55)";
  context.beginPath();
  context.moveTo(0, 590);
  context.lineTo(0, 541);
  context.lineTo(110, 567);
  context.lineTo(230, 535);
  context.lineTo(365, 573);
  context.lineTo(490, 539);
  context.lineTo(620, 571);
  context.lineTo(755, 538);
  context.lineTo(900, 572);
  context.lineTo(1050, 536);
  context.lineTo(WIDTH, 558);
  context.lineTo(WIDTH, HEIGHT);
  context.lineTo(0, HEIGHT);
  context.closePath();
  context.fill();

  for (let index = 0; index < 8; index += 1) {
    const x = 48 + index * 157;
    const length = 22 + ((index * 29) % 45);
    context.fillStyle = index % 2 ? "rgba(243, 183, 79, 0.14)" : "rgba(120, 150, 126, 0.13)";
    context.beginPath();
    context.moveTo(x, 108);
    context.lineTo(x + 17, 108);
    context.lineTo(x + 9, 108 + length);
    context.closePath();
    context.fill();
  }

  context.fillStyle = "rgba(243, 183, 79, 0.12)";
  context.beginPath();
  context.ellipse(850, 156, 240, 70, 0, 0, Math.PI * 2);
  context.fill();
}

function drawPanel(x, y, width, height, fill, stroke) {
  context.fillStyle = fill;
  context.strokeStyle = stroke;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(x, y, width, height, 12);
  context.fill();
  context.stroke();
}

function drawPolyline(points) {
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index].x, points[index].y);
  }
}

function drawBlueprint() {
  const phase = currentPhase();
  const path = currentInputPath();
  drawPanel(54, 202, 370, 326, "rgba(14, 25, 27, 0.82)", "rgba(119, 177, 194, 0.55)");
  context.save();
  context.beginPath();
  context.roundRect(54, 202, 370, 326, 12);
  context.clip();

  context.strokeStyle = "rgba(108, 159, 173, 0.14)";
  context.lineWidth = 1;
  for (let x = 74; x < 424; x += 24) {
    context.beginPath();
    context.moveTo(x, 214);
    context.lineTo(x, 516);
    context.stroke();
  }
  for (let y = 220; y < 528; y += 24) {
    context.beginPath();
    context.moveTo(65, y);
    context.lineTo(414, y);
    context.stroke();
  }
  context.restore();

  label(
    phase.number === 18
      ? "TWIN BLUEPRINTS · TRACE IN ORDER"
      : phase.number === 20
        ? "DENSE FRACTURE LOOP · THREE-DRIP RHYTHM"
        : phase.number === 21
          ? "FINAL POLYGON · FOLLOW THE DRIFT RAILS"
          : phase.number === 22
            ? "PRESSURIZED SAP · CLAMP EACH TIGHT POLYGON TURN"
          : phase.number === 23
            ? "TWIN DRIFTS · TIME THE MULTI-ARM TRACE"
          : phase.number === 24
            ? "VISCOUS LOCK · TRACE THROUGH THE HARDENING DRIPS"
          : phase.number === 26
            ? `RAZOR SCALE · ${RAZOR_SCALE.toFixed(1)}× MICRO-ADJUSTMENT`
          : phase.number === 27
            ? "AMBER CASCADE · SPIRAL BLUEPRINT"
          : phase.number === 28
            ? "INVERSION CORE · RAPID PULSE CHECKPOINTS"
          : phase.number === 29
            ? "FOSSIL MAELSTROM · COMPOUND DUAL-SCALE"
          : phase.number === 30
            ? "HEART OF AMBER · MASTER BLUEPRINT"
        : "MINIATURE BLUEPRINT",
    74,
    235,
    "#b4d7dc",
    15,
  );
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  if ([18, 30].includes(phase.number)) {
    phase.inputPaths.forEach((miniPath, index) => {
      context.strokeStyle = index === state.splitPathIndex
        ? "rgba(136, 213, 229, 0.18)"
        : "rgba(136, 213, 229, 0.07)";
      context.lineWidth = phase.inputTolerance * 2;
      drawPolyline(miniPath);
      context.stroke();
    });
  } else {
    context.strokeStyle = "rgba(136, 213, 229, 0.12)";
    context.lineWidth = phase.inputTolerance * 2;
    drawPolyline(path);
    context.stroke();
  }
  context.restore();

  context.save();
  context.setLineDash([7, 8]);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(136, 213, 229, 0.78)";
  context.lineWidth = 4;
  if ([18, 30].includes(phase.number)) {
    phase.inputPaths.forEach((miniPath, index) => {
      context.strokeStyle = index === state.splitPathIndex
        ? "rgba(136, 213, 229, 0.9)"
        : "rgba(136, 213, 229, 0.42)";
      drawPolyline(miniPath);
      context.stroke();
    });
  } else if ([7, 10, 29].includes(phase.number)) {
    for (let index = 0; index < phase.scaleZoneSequence.length; index += 1) {
      context.strokeStyle = phase.scaleZoneSequence[index] === 0
        ? "rgba(136, 213, 229, 0.9)"
        : "rgba(255, 191, 88, 0.9)";
      context.beginPath();
      context.moveTo(path[index].x, path[index].y);
      context.lineTo(path[index + 1].x, path[index + 1].y);
      context.stroke();
    }
  } else {
    drawPolyline(path);
    context.stroke();
  }
  context.restore();

  if ([18, 30].includes(phase.number)) {
    phase.inputPaths.forEach((miniPath, pathIndex) => {
      miniPath.forEach((point, index) => {
        context.fillStyle = pathIndex === state.splitPathIndex
          ? index === 0 ? "#f3bd61" : "#c3edf0"
          : "rgba(195, 237, 240, 0.5)";
        context.beginPath();
        context.arc(point.x, point.y, index === 0 && pathIndex === state.splitPathIndex ? 7 : 5, 0, Math.PI * 2);
        context.fill();
      });
    });
  } else if ([4, 9, 19, 28].includes(phase.number)) {
    path.slice(1, -1).forEach((point, index) => {
      const matched = index < state.checkpointIndex;
      context.fillStyle = matched ? "#f3bd61" : "#172522";
      context.strokeStyle = matched ? "#ffe0a0" : "#a9c9bd";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(point.x, point.y, 11, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.fillStyle = matched ? "#281d0f" : "#d8ece1";
      context.font = '700 11px "DM Mono", Consolas, monospace';
      context.fillText(String(index + 1), point.x - 3.5, point.y + 4);
    });
    for (const point of [path[0], path[path.length - 1]]) {
      context.fillStyle = "#c3edf0";
      context.beginPath();
      context.arc(point.x, point.y, 6, 0, Math.PI * 2);
      context.fill();
    }
  } else {
    path.forEach((point, index) => {
      context.fillStyle = index === 1 && path.length > 2 ? "#f3bd61" : "#c3edf0";
      context.beginPath();
      context.arc(point.x, point.y, index === 1 && path.length > 2 ? 6 : 7, 0, Math.PI * 2);
      context.fill();
    });
  }
  if (phase.number === 12) {
    const direction = state.beltReversed ? -1 : 1;
    drawBelt(275, 312, 145, direction, "NODE CARRIER");
    const nodeColor = state.integrity > 50 ? "#f3bd61" : "#ff6258";
    node(state.beltNodeX, BELT_TAX_NODE_Y, nodeColor, 8);
    label("THIRD ACTIVATION REVERSES THE CARRIER", 75, 366, "#edc27c", 9);
  }
  if (phase.number === 15) {
    const direction = state.beltReversed ? -1 : 1;
    drawBelt(76, 253, 145, direction, "CURRENT A");
    drawBelt(260, 253, 145, -direction, "CURRENT B");
    label("THIRD ACTIVATION SHORTCUTS TO THE NEXT CHECKPOINT", 75, 462, "#edc27c", 9);
  }
  if (phase.number === 16) {
    label(
      state.nodeLatched ? "NODE LATCHED · N TO RELEASE" : "NODE FREE · N TO LATCH (COUNTS AS AN ACTIVATION)",
      75,
      462,
      state.nodeLatched ? "#f3bd61" : "#edc27c",
      9,
    );
  } else if (phase.number === 17) {
    label("FIXED 3× SCALE · SMALL NUDGES SPAN THE WALL", 75, 462, "#edc27c", 9);
  } else if (phase.number === 18) {
    label(
      `PATH ${state.splitPathIndex + 1}/2 · THIRD ACTIVATION FEEDS PATH 2`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 19) {
    label(
      `SEAL CHECKPOINT ${state.checkpointIndex}/5 · PLAN BEFORE THE CHIME`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 20) {
    label(
      `FRACTURE CYCLE ${state.fractureCycle} · DRIP BEAT ${state.nextDripLane + 1}/3`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 21) {
    label(
      `FINALE CYCLE ${state.finaleCycle} · TRACK ALL THREE RAILS`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 22) {
    label(
      `PRESSURE CLAMP ${state.active ? "ENGAGED" : "RELEASED"} · CLUSTER ${state.nextDripLane + 1}/5`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 23) {
    label(
      `OPPOSING SWEEPS · ${Math.min(state.twinDriftWavesCleared, 2)}/2 WAVES CLEARED`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 24) {
    const slowed = state.effectorSlowUntil > performance.now();
    label(
      slowed
        ? `VISCOSITY DRAG · ${((state.effectorSlowUntil - performance.now()) / 1000).toFixed(1)}s · THIRD FLIP RESTORES`
        : `SCALED TRACE · ${state.viscousDripsPassed} DRIP${state.viscousDripsPassed === 1 ? "" : "S"} CLEARED`,
      75,
      462,
      slowed ? "#ffb178" : "#edc27c",
      9,
    );
  } else if (phase.number === 26) {
    label(
      `EXTREME ${RAZOR_SCALE.toFixed(1)}× · 1 PX = 4 PX WALL · CORNER WAVES CLEARED: ${state.razorWavesCleared}`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 27) {
    const guarded = state.cascadeReversalGuardUntil > performance.now();
    label(
      guarded
        ? "REVERSAL BEAT ACTIVE · STABILITY SHIELDED"
        : `CASCADE WAVES CLEARED: ${state.cascadeWavesCleared} · PATCHES: ${state.resinBlocks.length}/${CASCADE_MAX_PATCHES}`,
      75,
      462,
      guarded ? "#83dacc" : "#edc27c",
      9,
    );
  } else if (phase.number === 28) {
    const now = performance.now();
    const timeLeft = Math.max(0, (INVERSION_ACTIVATION_WINDOW_MS - (now - state.lastInversionActivationAt)) / 1000);
    label(
      state.tutorialLocked
        ? `CHECKPOINTS ${state.checkpointIndex}/5 · PULSE WINDOW ${timeLeft.toFixed(1)}s · ACT ${state.activations}/6+`
        : "ACTIVATE EVERY 2.8s · TRACK A & B FLIP WITH BELTS",
      75,
      462,
      timeLeft < 0.9 && state.tutorialLocked ? "#ff8759" : "#edc27c",
      9,
    );
  } else if (phase.number === 29) {
    label(
      `ZONE ${state.scaleIndex === 0 ? "A (1.5×)" : "B (2.5×)"} · BLOCKS ${state.resinBlocks.length}/${MAELSTROM_MAX_BLOCKS} · T TO SWAP`,
      75,
      462,
      "#edc27c",
      9,
    );
  } else if (phase.number === 30) {
    label(
      `PART ${state.splitPathIndex + 1}/2 (${state.splitPathIndex === 0 ? "SHELL" : "CORE"}) · RESTARTS: ${state.heartRestarts}`,
      75,
      462,
      "#ffcf76",
      9,
    );
  }
  label(
    phase.number === 1
      ? "TRACE THIS LINE"
      : phase.number === 2
        ? "FOLLOW BOTH L-SEGMENTS"
        : phase.number === 3
          ? "FOLLOW BOTH V-ARMS"
          : phase.number === 4
            ? `CHECKPOINTS ${state.checkpointIndex}/3 · FEATHER STEADILY`
            : phase.number === 5
              ? "TRACE THE ROUNDED TRIANGLE"
              : phase.number === 6
                ? "NODE A/B SWITCH AT EACH OFFSET BEND"
                : phase.number === 7
                  ? "ZONE A: UPPER · ZONE B: LOWER · SWAP AT CROSSING"
                  : phase.number === 10
                    ? "VAULT SEAL · TRACE UPPER THEN LOWER ARMS · SWAP AT HUB"
                    : phase.number === 11
                      ? "THREE SEGMENTS · WATCH THE GLOWING CRACKS"
                    : phase.number === 12
                      ? "TRACE ALL SEGMENTS · PROTECT THE MOVING NODE"
                    : phase.number === 13
                      ? "CLOSED WALL PERIMETER · ROUTE AROUND TEMPORARY CRUSTS"
                    : phase.number === 14
                      ? "FOUR-POINT ZIGZAG · PAUSE DURING FALLING DRIPS"
                    : phase.number === 15
                      ? `COUNTER-CURRENT · CHECKPOINTS ${state.checkpointIndex}/3`
                    : phase.number === 16
                      ? "HOURGLASS · TRACE OPEN ARMS AROUND AMBER SPLATTERS"
                      : phase.number === 17
                        ? "PENDULUM TRACE · 3× REACH · PAUSE FOR DRIPS"
                        : phase.number === 18
                          ? `SPLIT PATH ${state.splitPathIndex + 1}/2 · TRACE THE ACTIVE LINE`
                  : phase.number === 8
                    ? "SHORT BURSTS · STOP AT EACH CORNER"
                    : phase.number === 19
                      ? `SEAL CHECKPOINT ${state.checkpointIndex}/5 · NARROW STYLUS CORRIDOR`
                      : phase.number === 20
                        ? "DENSE LOOP · TRACE EVERY SEGMENT · SURVIVE THE DRIP CYCLE"
                        : phase.number === 21
                          ? "SHARP POLYGON · STAY WITHIN WALL REACH"
                          : phase.number === 22
                            ? "SHORT CLAMPS · AVOID HARDENED CLUSTERS · 2.5×"
                          : phase.number === 23
                            ? "MULTI-ARM BLUEPRINT · TRACE BETWEEN OPPOSING DRIFTS"
                          : phase.number === 24
                            ? "2.2× WALL TRACE · RELEASE DURING WARNED DRIPS"
                          : phase.number === 26
                            ? "4.0× MICRO-TRACE · CONNECT OUTER CORNER NODES"
                          : phase.number === 27
                            ? "SPIRAL TRACE · RIDE REVERSALS TO CLEAR PATCHES"
                          : phase.number === 28
                            ? `CORE CHECKPOINTS ${state.checkpointIndex}/5 · RAPID ACTIVATIONS`
                          : phase.number === 29
                            ? "ZONE A 1.5× · ZONE B 2.5× · SWAP AT HUB (T)"
                          : phase.number === 30
                            ? "MASTER BLUEPRINT · PART 1 SHELL · PART 2 CORE"
                      : `CHECKPOINTS ${state.checkpointIndex}/6 · RECOVER WALL OVERSHOOTS`,
    74,
    496,
    "#88b9c0",
    [7, 8].includes(phase.number) ? 10 : 12,
  );
}

function drawResinTelegraphs() {
  const phase = currentPhase();
  if (phase.number === 30) {
    const now = performance.now();
    const dir = state.beltReversed ? -1 : 1;
    const flashing = state.heartFlipFlashUntil > now;
    context.save();
    for (let lane = 0; lane < HEART_DRIP_LANES.length; lane += 1) {
      const startX = HEART_DRIP_LANES[lane];
      const active = state.resinDrips.some((d) => d.lane === lane);
      context.strokeStyle = active
        ? "rgba(255, 165, 75, 0.92)"
        : "rgba(223, 166, 91, 0.28)";
      context.lineWidth = active ? 2.5 : 1.25;
      context.setLineDash([4, 7]);
      context.beginPath();
      context.moveTo(startX, 196);
      context.lineTo(
        clamp(startX + dir * 88, CAVERN_BOUNDS.left + 12, CAVERN_BOUNDS.right - 12),
        516,
      );
      context.stroke();
      context.setLineDash([]);
    }
    for (let index = 0; index < HEART_HAZARDS.length; index += 1) {
      const hazard = HEART_HAZARDS[index];
      const fromX = dir > 0 ? hazard.startX : hazard.endX;
      const toX = dir > 0 ? hazard.endX : hazard.startX;
      context.strokeStyle = flashing
        ? "rgba(255, 226, 158, 0.98)"
        : "rgba(255, 128, 80, 0.6)";
      context.shadowColor = flashing ? "#ffe29e" : "rgba(255, 108, 60, 0.45)";
      context.shadowBlur = flashing ? 18 : 6;
      context.lineWidth = flashing ? 3.5 : 2;
      context.beginPath();
      context.moveTo(fromX, hazard.y);
      context.lineTo(toX, hazard.y);
      context.stroke();
      const t = state.heartHazardProgress[index];
      const x = hazard.startX + (hazard.endX - hazard.startX) * t;
      const cooling = now < state.heartHazardCooldowns[index];
      context.fillStyle = cooling ? "#ffe0a0" : "#ff6b44";
      context.shadowColor = "#ff5b35";
      context.shadowBlur = 18;
      context.beginPath();
      context.arc(x, hazard.y, 11, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#1c0e09";
      context.font = '700 10px "Manrope", "Segoe UI", sans-serif';
      context.fillText(hazard.label, x - 3.5, hazard.y + 3.5);
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 174, 80, 0.5)";
      context.lineWidth = drip.falling ? 4.5 : 2;
      context.beginPath();
      context.moveTo(drip.startX, 196);
      context.lineTo(drip.x, drip.y - 6);
      context.stroke();
      context.fillStyle = drip.falling ? "#ff9e42" : "#d8953c";
      context.shadowColor = "#ff8d2e";
      context.shadowBlur = drip.falling ? 16 : 9;
      context.beginPath();
      context.arc(drip.x, drip.y, drip.falling ? 10 : 7, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label(
      flashing
        ? "HEART REVERSAL! BELTS, DRIPS & HAZARDS INVERTED"
        : `HEART OF AMBER · DRIFT ${dir > 0 ? "→" : "←"} · U & L HAZARDS ACTIVE`,
      690,
      192,
      flashing ? "#ffe6ad" : "#ffb274",
      10,
    );
    return;
  }
  if (phase.number === 29) {
    const driftDirection = state.beltReversed ? -1 : 1;
    context.save();
    for (let lane = 0; lane < MAELSTROM_LANES.length; lane += 1) {
      const startX = MAELSTROM_LANES[lane];
      const active = state.resinDrips.some((d) => d.lane === lane);
      context.strokeStyle = active
        ? "rgba(255, 160, 72, 0.94)"
        : "rgba(223, 166, 91, 0.34)";
      context.shadowColor = active ? "rgba(255, 140, 56, 0.8)" : "transparent";
      context.shadowBlur = active ? 14 : 0;
      context.lineWidth = active ? 2.5 : 1.5;
      context.setLineDash([4, 6]);
      context.beginPath();
      context.moveTo(startX, 196);
      context.lineTo(
        clamp(startX + driftDirection * 120, CAVERN_BOUNDS.left + 12, CAVERN_BOUNDS.right - 12),
        516,
      );
      context.stroke();
      context.setLineDash([]);
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 162, 74, 0.55)";
      context.lineWidth = drip.falling ? 5 : 2;
      context.beginPath();
      context.moveTo(drip.startX, 196);
      context.lineTo(drip.x, drip.y - 6);
      context.stroke();
      context.fillStyle = drip.falling ? "#ff8b40" : "#d8953c";
      context.shadowColor = "#ff7d30";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.arc(drip.x, drip.y, drip.falling ? 10 : 7, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label(
      `FOSSIL MAELSTROM · FAST DRIFT ${driftDirection > 0 ? "→" : "←"} · 3RD FLIP THAWS -3s`,
      695,
      192,
      "#ffb274",
      10,
    );
    return;
  }
  if (phase.number === 28) {
    const now = performance.now();
    const dir = state.beltReversed ? -1 : 1;
    const flashing = state.inversionFlipFlashUntil > now;
    context.save();
    for (let index = 0; index < INVERSION_TRACKS.length; index += 1) {
      const track = INVERSION_TRACKS[index];
      const fromX = dir > 0 ? track.startX : track.endX;
      const fromY = dir > 0 ? track.startY : track.endY;
      const toX = dir > 0 ? track.endX : track.startX;
      const toY = dir > 0 ? track.endY : track.startY;
      context.strokeStyle = flashing
        ? "rgba(255, 224, 155, 0.98)"
        : "rgba(255, 184, 78, 0.62)";
      context.shadowColor = flashing ? "rgba(255, 198, 92, 0.95)" : "rgba(255, 165, 56, 0.35)";
      context.shadowBlur = flashing ? 18 : 6;
      context.lineWidth = flashing ? 3.5 : 2;
      context.setLineDash([6, 6]);
      context.beginPath();
      context.moveTo(fromX, fromY);
      context.lineTo(toX, toY);
      context.stroke();
      context.setLineDash([]);

      const angle = Math.atan2(toY - fromY, toX - fromX);
      context.fillStyle = flashing ? "#ffe6ad" : "#f3bd61";
      context.beginPath();
      context.moveTo(toX, toY);
      context.lineTo(toX - Math.cos(angle - 0.5) * 11, toY - Math.sin(angle - 0.5) * 11);
      context.lineTo(toX - Math.cos(angle + 0.5) * 11, toY - Math.sin(angle + 0.5) * 11);
      context.closePath();
      context.fill();

      const t = state.inversionProgress[index];
      const x = track.startX + (track.endX - track.startX) * t;
      const y = track.startY + (track.endY - track.startY) * t;
      const cooling = now < state.inversionCooldowns[index];
      context.fillStyle = cooling ? "#ffe0a0" : "#ff9b3e";
      context.shadowColor = cooling ? "#ffe0a0" : "#ff7e29";
      context.shadowBlur = 18;
      context.beginPath();
      context.arc(x, y, 11, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#1c1509";
      context.font = '700 10px "Manrope", "Segoe UI", sans-serif';
      context.fillText(track.label, x - 3.5, y + 3.5);
    }
    context.restore();
    label(
      flashing
        ? "INVERSION FLIP! BOTH TRAJECTORIES REVERSED"
        : `TRAJECTORIES A & B · ${state.beltReversed ? "INVERTED ←/→" : "STANDARD →/←"}`,
      695,
      192,
      flashing ? "#ffe6ad" : "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 27) {
    const now = performance.now();
    const driftDirection = state.beltReversed ? -1 : 1;
    const guarded = state.cascadeReversalGuardUntil > now;
    context.save();
    for (let lane = 0; lane < CASCADE_LANES.length; lane += 1) {
      const startX = CASCADE_LANES[lane];
      const activeInLane = state.resinDrips.some((d) => d.lane === lane && now >= d.startedAt);
      const glow = context.createLinearGradient(startX, 184, startX + driftDirection * 65, 520);
      glow.addColorStop(0, activeInLane ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.03)");
      glow.addColorStop(1, activeInLane ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.015)");
      context.strokeStyle = activeInLane
        ? "rgba(255, 194, 91, 0.9)"
        : "rgba(223, 166, 91, 0.3)";
      context.shadowColor = activeInLane ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = activeInLane ? 12 : 0;
      context.lineWidth = activeInLane ? 2.5 : 1.5;
      context.setLineDash([5, 7]);
      context.beginPath();
      context.moveTo(startX, 196);
      context.lineTo(
        clamp(startX + driftDirection * 64, CAVERN_BOUNDS.left + 12, CAVERN_BOUNDS.right - 12),
        516,
      );
      context.stroke();
      context.setLineDash([]);
    }
    if (guarded) {
      context.strokeStyle = "rgba(131, 218, 204, 0.85)";
      context.shadowColor = "rgba(131, 218, 204, 0.75)";
      context.shadowBlur = 18;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(880, 360, 44, 0, Math.PI * 2);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      if (now < drip.startedAt) continue;
      context.strokeStyle = "rgba(255, 195, 91, 0.45)";
      context.lineWidth = drip.falling ? 4 : 2;
      context.beginPath();
      context.moveTo(drip.startX, 196);
      context.lineTo(drip.x, drip.y - 6);
      context.stroke();
      context.fillStyle = drip.falling ? "#ffb248" : "#d8953c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 16 : 9;
      context.beginPath();
      context.arc(drip.x, drip.y, drip.falling ? 10 : 7, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label(
      guarded
        ? "REVERSAL BEAT · STABILITY PULSE & PATCH CLEARED"
        : `AMBER CASCADE · DRIFT ${driftDirection > 0 ? "→" : "←"} · KEEP TRACING`,
      700,
      192,
      guarded ? "#83dacc" : "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 26) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    const nextPair = RAZOR_WAVE_PAIRS[state.nextDripLane % RAZOR_WAVE_PAIRS.length];
    const reversedSweep = state.beltReversed;
    context.save();
    for (let lane = 0; lane < RAZOR_CORNER_RAILS.length; lane += 1) {
      const rail = RAZOR_CORNER_RAILS[lane];
      const fromX = reversedSweep ? rail.endX : rail.startX;
      const fromY = reversedSweep ? rail.endY : rail.startY;
      const toX = reversedSweep ? rail.startX : rail.endX;
      const toY = reversedSweep ? rail.startY : rail.endY;
      const isWarning = warningLanes.has(lane) || (state.resinDrips.length === 0 && nextPair.includes(lane));
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.96)"
        : "rgba(223, 166, 91, 0.34)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = isWarning ? 3 : 2;
      context.setLineDash([5, 6]);
      context.beginPath();
      context.moveTo(fromX, fromY);
      context.lineTo(toX, toY);
      context.stroke();
      context.setLineDash([]);
      const angle = Math.atan2(toY - fromY, toX - fromX);
      context.fillStyle = isWarning ? "#ffcf76" : "rgba(223, 166, 91, 0.48)";
      context.beginPath();
      context.moveTo(toX, toY);
      context.lineTo(toX - Math.cos(angle - 0.5) * 10, toY - Math.sin(angle - 0.5) * 10);
      context.lineTo(toX - Math.cos(angle + 0.5) * 10, toY - Math.sin(angle + 0.5) * 10);
      context.closePath();
      context.fill();
      const midX = (rail.startX + rail.endX) / 2;
      const midY = (rail.startY + rail.endY) / 2;
      context.strokeStyle = isWarning
        ? "rgba(255, 145, 78, 0.72)"
        : "rgba(255, 210, 128, 0.28)";
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(midX, midY, 16, 0, Math.PI * 2);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.42)";
      context.lineWidth = drip.falling ? 4 : 2;
      context.beginPath();
      context.moveTo(drip.fromX, drip.fromY);
      context.lineTo(drip.x, drip.y);
      context.stroke();
      context.fillStyle = drip.falling ? "#ff9f43" : "#d8953c";
      context.shadowColor = "#ff9f43";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.arc(drip.x, drip.y, drip.falling ? 10 : 7, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label(
      `CORNER DRIPS · ${nextPair.map((l) => RAZOR_CORNER_RAILS[l].label).join("/")} NEXT · ${reversedSweep ? "REVERSE" : "FORWARD"} SWEEP`,
      700,
      192,
      "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 24) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const warningLane = warningDrip ? warningDrip.lane : state.nextDripLane;
    const now = performance.now();
    context.save();
    for (let lane = 0; lane < VISCOUS_DRIP_LANES.length; lane += 1) {
      const x = VISCOUS_DRIP_LANES[lane];
      const isWarning = lane === warningLane;
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.22)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.1)" : "rgba(255, 180, 70, 0.02)");
      context.fillStyle = glow;
      context.fillRect(x - 15, 184, 30, 339);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.96)"
        : "rgba(223, 166, 91, 0.4)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = isWarning ? 13 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.stroke();
      context.setLineDash([4, 6]);
      context.beginPath();
      context.ellipse(x, 518, 19, 6, 0, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.5)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = drip.falling ? "#ffb64e" : "#d8953c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.moveTo(drip.x, drip.y - 13);
      context.lineTo(drip.x + 8, drip.y - 3);
      context.lineTo(drip.x + 5, drip.y + 7);
      context.lineTo(drip.x - 4, drip.y + 11);
      context.lineTo(drip.x - 9, drip.y + 1);
      context.closePath();
      context.fill();
    }
    if (state.effectorSlowUntil > now) {
      const stylus = project(state.pointer);
      context.strokeStyle = "rgba(255, 137, 84, 0.95)";
      context.shadowColor = "rgba(255, 105, 62, 0.85)";
      context.shadowBlur = 17;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(stylus.x, stylus.y, 22, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
    label(
      state.effectorSlowUntil > now
        ? `VISCOSITY LOCK · MOMENTUM RECOVERY IN ${((state.effectorSlowUntil - now) / 1000).toFixed(1)}s`
        : `HARDENING DRIPS · LANE ${warningLane + 1}/3 · RELEASE BEFORE CONTACT`,
      700,
      192,
      state.effectorSlowUntil > now ? "#ffb178" : "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 23) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < TWIN_DRIFT_LANES.length; lane += 1) {
      const rail = TWIN_DRIFT_LANES[lane];
      const endX = rail.startX + rail.direction * TWIN_DRIFT_SWEEP_DISTANCE;
      const isWarning = state.resinDrips.length === 0 || warningLanes.has(lane);
      const glow = context.createLinearGradient(rail.startX, 205, endX, 520);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.09)" : "rgba(255, 180, 70, 0.015)");
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.96)"
        : "rgba(223, 166, 91, 0.34)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = isWarning ? 3 : 2;
      context.setLineDash([6, 7]);
      context.beginPath();
      context.moveTo(rail.startX, 205);
      context.lineTo(endX, 520);
      context.stroke();
      context.setLineDash([6, 6]);
      context.beginPath();
      context.moveTo(rail.startX, 184);
      context.lineTo(endX, 184);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(endX - rail.direction * 9, 179);
      context.lineTo(endX, 184);
      context.lineTo(endX - rail.direction * 9, 189);
      context.stroke();
      context.beginPath();
      context.moveTo(rail.startX - 13, 133);
      context.lineTo(rail.startX - 6, 141);
      context.lineTo(rail.startX - 10, 149);
      context.lineTo(rail.startX + 2, 156);
      context.lineTo(rail.startX - 1, 164);
      context.lineTo(rail.startX + 12, 174);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.5)";
      context.lineWidth = drip.falling ? 5 : 2;
      context.beginPath();
      context.moveTo(drip.startX, 205);
      context.lineTo(drip.x, drip.y - 7);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label(
      `TWIN DRIFTS · ${Math.min(state.twinDriftWavesCleared, 2)}/2 WAVES CLEARED`,
      700,
      192,
      "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 22) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const warningLane = warningDrip ? warningDrip.lane : state.nextDripLane;
    context.save();
    for (let lane = 0; lane < PRESSURE_CLUSTER_SITES.length; lane += 1) {
      const target = PRESSURE_CLUSTER_SITES[lane];
      const isWarning = lane === warningLane;
      const glow = context.createLinearGradient(target.x, 184, target.x, target.y);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.24)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.1)" : "rgba(255, 180, 70, 0.02)");
      context.fillStyle = glow;
      context.fillRect(target.x - 12, 184, 24, target.y - 184);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.98)"
        : "rgba(223, 166, 91, 0.4)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = isWarning ? 13 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(target.x - 13, 133);
      context.lineTo(target.x - 6, 141);
      context.lineTo(target.x - 10, 149);
      context.lineTo(target.x + 2, 156);
      context.lineTo(target.x - 1, 164);
      context.lineTo(target.x + 12, 174);
      context.stroke();
      context.setLineDash([4, 5]);
      context.beginPath();
      context.arc(target.x, target.y, PRESSURE_CLUSTER_RADIUS, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.5)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("PRESSURIZED SAP · FAST WARNINGS · CLUSTERS THAW AFTER 4.5s", 700, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 21) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < FINALE_DRIP_LANES.length; lane += 1) {
      const startX = FINALE_DRIP_LANES[lane];
      const direction = FINALE_DRIP_DIRECTIONS[lane];
      const endX = startX + direction * FINALE_DRIFT_DISTANCE;
      const isWarning =
        warningLanes.has(lane) ||
        (state.resinDrips.length === 0 && lane === state.nextDripLane);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.92)"
        : "rgba(223, 166, 91, 0.28)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.72)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = isWarning ? 3 : 2;
      context.setLineDash([6, 6]);
      context.beginPath();
      context.moveTo(startX, 184);
      context.lineTo(endX, 184);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(endX - direction * 9, 179);
      context.lineTo(endX, 184);
      context.lineTo(endX - direction * 9, 189);
      context.stroke();
      context.setLineDash([4, 8]);
      context.lineWidth = isWarning ? 3 : 1;
      context.beginPath();
      context.moveTo(startX, 205);
      context.lineTo(endX, 520);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(startX - 13, 133);
      context.lineTo(startX - 6, 141);
      context.lineTo(startX - 10, 149);
      context.lineTo(startX + 2, 156);
      context.lineTo(startX - 1, 164);
      context.lineTo(startX + 12, 174);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.5)";
      context.lineWidth = drip.falling ? 5 : 2;
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(drip.startX, 205);
      context.lineTo(drip.x, drip.y - 7);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label(
      `LATERAL RESIN RAILS · CYCLE ${state.finaleCycle} · FOLLOW ARROWS`,
      700,
      192,
      "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 20) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    const now = performance.now();
    context.save();
    for (let lane = 0; lane < FRACTURE_DRIP_LANES.length; lane += 1) {
      const x = FRACTURE_DRIP_LANES[lane];
      const isWarning =
        warningLanes.has(lane) ||
        (state.resinDrips.length === 0 && lane === state.nextDripLane);
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.24)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(0.5, isWarning ? "rgba(255, 177, 61, 0.1)" : "rgba(255, 177, 61, 0.015)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.09)" : "rgba(255, 180, 70, 0.025)");
      context.fillStyle = glow;
      context.fillRect(x - 15, 184, 30, 339);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.98)"
        : "rgba(223, 166, 91, 0.42)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.75)" : "transparent";
      context.shadowBlur = isWarning ? 15 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.48)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    const guardRemaining = state.phase20ReversalGuardUntil - now;
    if (state.active && guardRemaining > 0) {
      const stylus = project(state.pointer);
      context.strokeStyle = "rgba(124, 229, 216, 0.9)";
      context.shadowColor = "rgba(124, 229, 216, 0.9)";
      context.shadowBlur = 16;
      context.lineWidth = 3;
      context.beginPath();
      context.arc(stylus.x, stylus.y, 22, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
    label(
      state.active && guardRemaining > 0
        ? `COUNTERFLOW GUARD · ${(guardRemaining / 1000).toFixed(1)}s · CYCLE ${state.fractureCycle}`
        : `THREE-DRIP CYCLE ${state.fractureCycle} · NEXT BEAT ${state.nextDripLane + 1}/3`,
      700,
      192,
      "#edc27c",
      10,
    );
    return;
  }
  if (phase.number === 19) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < SLOW_CURE_SPLATTERS.length; lane += 1) {
      const target = SLOW_CURE_SPLATTERS[lane];
      const isWarning = warningLanes.has(lane) || (state.resinDrips.length === 0 && lane === state.nextDripLane);
      const glow = context.createLinearGradient(target.x, 184, target.x, target.y);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.02)");
      context.fillStyle = glow;
      context.fillRect(target.x - 13, 184, 26, target.y - 184);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.48)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.7)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(target.x - 13, 133);
      context.lineTo(target.x - 6, 141);
      context.lineTo(target.x - 10, 149);
      context.lineTo(target.x + 2, 156);
      context.lineTo(target.x - 1, 164);
      context.lineTo(target.x + 12, 174);
      context.stroke();
    }
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(drip.x, drip.y, drip.falling ? 8 : 5, drip.falling ? 13 : 7, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label("SLOW CURE · BLOCKED CHECKPOINTS THAW AFTER 9.5s", 700, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 18) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const laneActive = warningDrip || state.resinDrips.some((drip) => drip.falling);
    const x = SPLIT_CRUST_LANE_X;
    const glow = context.createLinearGradient(x, 184, x, 523);
    glow.addColorStop(0, laneActive ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.03)");
    glow.addColorStop(0.5, laneActive ? "rgba(255, 177, 61, 0.09)" : "rgba(255, 177, 61, 0.015)");
    glow.addColorStop(1, laneActive ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.025)");
    context.save();
    context.fillStyle = glow;
    context.fillRect(x - 15, 184, 30, 339);
    context.strokeStyle = laneActive
      ? "rgba(255, 194, 91, 0.95)"
      : "rgba(223, 166, 91, 0.48)";
    context.shadowColor = laneActive ? "rgba(255, 171, 56, 0.7)" : "transparent";
    context.shadowBlur = laneActive ? 13 : 0;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x - 13, 133);
    context.lineTo(x - 6, 141);
    context.lineTo(x - 10, 149);
    context.lineTo(x + 2, 156);
    context.lineTo(x - 1, 164);
    context.lineTo(x + 12, 174);
    context.stroke();
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(drip.x, drip.y, drip.falling ? 8 : 5, drip.falling ? 13 : 7, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label("ONE DRIP LANE · HARDENED BLOCKS TEMPORARILY CLOSE PATH SEGMENTS", 680, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 17) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < PENDULUM_DRIP_LANES.length; lane += 1) {
      const x = PENDULUM_DRIP_LANES[lane];
      const isWarning = warningLanes.has(lane) || (state.resinDrips.length === 0 && lane === state.nextDripLane);
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(0.5, isWarning ? "rgba(255, 177, 61, 0.09)" : "rgba(255, 177, 61, 0.012)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.025)");
      context.fillStyle = glow;
      context.fillRect(x - 14, 184, 28, 339);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.42)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.75)" : "transparent";
      context.shadowBlur = isWarning ? 14 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("3× REACH · GLOWING CRACK = DRIP ACROSS TRACE", 710, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 16) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const warningLane = warningDrip ? warningDrip.lane : -1;
    context.save();
    for (let lane = 0; lane < AMBER_LATCH_SPLATTERS.length; lane += 1) {
      const target = AMBER_LATCH_SPLATTERS[lane];
      const isWarning = lane === warningLane;
      const glow = context.createLinearGradient(target.x, 184, target.x, target.y);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.17)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.02)");
      context.fillStyle = glow;
      context.fillRect(target.x - 14, 184, 28, target.y - 184);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.48)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.7)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(target.x - 13, 133);
      context.lineTo(target.x - 6, 141);
      context.lineTo(target.x - 10, 149);
      context.lineTo(target.x + 2, 156);
      context.lineTo(target.x - 1, 164);
      context.lineTo(target.x + 12, 174);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.48)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("GLOWING CRACKS · HARDENING HOURGLASS SPLATTERS", 684, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 15) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < COUNTER_DRIP_LANES.length; lane += 1) {
      const x = COUNTER_DRIP_LANES[lane];
      const isWarning = warningLanes.has(lane);
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.19)" : "rgba(255, 180, 70, 0.02)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.025)");
      context.fillStyle = glow;
      context.fillRect(x - 13, 184, 26, 339);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.42)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.75)" : "transparent";
      context.shadowBlur = isWarning ? 13 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      const fallProgress = clamp((drip.y - 205) / (520 - 205), 0, 1);
      context.fillStyle = drip.falling
        ? "rgba(42, 25, 12, 0.45)"
        : "rgba(42, 25, 12, 0.2)";
      context.beginPath();
      context.ellipse(drip.x, 508, 7 + fallProgress * 12, 3 + fallProgress * 3, 0, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("DARK SHADOW = FALL ZONE · PAUSE TO DODGE", 700, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 14) {
    const warningLanes = new Set(
      state.resinDrips.filter((drip) => !drip.falling).map((drip) => drip.lane),
    );
    context.save();
    for (let lane = 0; lane < ZIGZAG_DRIP_LANES.length; lane += 1) {
      const x = ZIGZAG_DRIP_LANES[lane];
      const isWarning = warningLanes.has(lane);
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(0.5, isWarning ? "rgba(255, 177, 61, 0.09)" : "rgba(255, 177, 61, 0.012)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.025)");
      context.fillStyle = glow;
      context.fillRect(x - 14, 184, 28, 339);
      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.42)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.75)" : "transparent";
      context.shadowBlur = isWarning ? 14 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.moveTo(x - 6, 141);
      context.lineTo(x + 5, 137);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("STAGGERED CRACKS · RELEASE STYLUS DURING FALLS", 685, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 13) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const warningLane = warningDrip ? warningDrip.lane : -1;
    context.save();
    for (let lane = 0; lane < CRUSTED_PERIMETER.length; lane += 1) {
      const target = CRUSTED_PERIMETER[lane];
      const isWarning = lane === warningLane;
      const glow = context.createLinearGradient(target.x, 184, target.x, target.y);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.16)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(1, isWarning ? "rgba(255, 180, 70, 0.08)" : "rgba(255, 180, 70, 0.02)");
      context.fillStyle = glow;
      context.fillRect(target.x - 14, 184, 28, target.y - 184);

      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.5)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.7)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(target.x - 13, 133);
      context.lineTo(target.x - 6, 141);
      context.lineTo(target.x - 10, 149);
      context.lineTo(target.x + 2, 156);
      context.lineTo(target.x - 1, 164);
      context.lineTo(target.x + 12, 174);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("GLOWING CRACKS TELEGRAPH TEMPORARY WALL CRUSTS", 682, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 12) {
    const x = BELT_TAX_DRIP_X;
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    context.save();
    const glow = context.createLinearGradient(x, 184, x, 523);
    glow.addColorStop(0, warningDrip ? "rgba(255, 180, 70, 0.2)" : "rgba(255, 180, 70, 0.08)");
    glow.addColorStop(0.55, "rgba(255, 177, 61, 0.035)");
    glow.addColorStop(1, "rgba(255, 180, 70, 0.08)");
    context.fillStyle = glow;
    context.fillRect(x - 15, 184, 30, 339);
    context.strokeStyle = "#ffc45e";
    context.shadowColor = "#ffae3d";
    context.shadowBlur = warningDrip ? 14 : 6;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x - 13, 133);
    context.lineTo(x - 6, 141);
    context.lineTo(x - 10, 149);
    context.lineTo(x + 2, 156);
    context.lineTo(x - 1, 164);
    context.lineTo(x + 12, 174);
    context.stroke();
    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.5)";
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.beginPath();
      context.ellipse(drip.x, drip.y, 8, 13, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
    label("SLOW DRIP LANE · NODE IMPACT REDUCES INTEGRITY", 680, 192, "#edc27c", 10);
    return;
  }
  if (phase.number === 11) {
    const warningDrip = state.resinDrips.find((drip) => !drip.falling);
    const warningLane = warningDrip ? warningDrip.lane : state.nextDripLane;

    context.save();
    for (let lane = 0; lane < RESIN_LANES.length; lane += 1) {
      const x = RESIN_LANES[lane];
      const isWarning = lane === warningLane;
      const glow = context.createLinearGradient(x, 184, x, 523);
      glow.addColorStop(0, isWarning ? "rgba(255, 180, 70, 0.15)" : "rgba(255, 180, 70, 0.025)");
      glow.addColorStop(0.45, isWarning ? "rgba(255, 177, 61, 0.08)" : "rgba(255, 177, 61, 0.015)");
      glow.addColorStop(1, "rgba(255, 180, 70, 0.04)");
      context.fillStyle = glow;
      context.fillRect(x - 14, 184, 28, 339);

      context.strokeStyle = isWarning
        ? "rgba(255, 194, 91, 0.95)"
        : "rgba(223, 166, 91, 0.5)";
      context.shadowColor = isWarning ? "rgba(255, 171, 56, 0.7)" : "transparent";
      context.shadowBlur = isWarning ? 12 : 0;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x - 13, 133);
      context.lineTo(x - 6, 141);
      context.lineTo(x - 10, 149);
      context.lineTo(x + 2, 156);
      context.lineTo(x - 1, 164);
      context.lineTo(x + 12, 174);
      context.moveTo(x - 6, 141);
      context.lineTo(x + 5, 137);
      context.stroke();
    }

    for (const drip of state.resinDrips) {
      context.strokeStyle = "rgba(255, 195, 91, 0.46)";
      context.lineWidth = drip.falling ? 6 : 2;
      context.beginPath();
      context.moveTo(drip.x, 190);
      context.lineTo(drip.x, drip.y - 8);
      context.stroke();
      context.fillStyle = "#ffc65c";
      context.shadowColor = "#ffae3d";
      context.shadowBlur = drip.falling ? 18 : 10;
      context.beginPath();
      context.ellipse(
        drip.x,
        drip.y,
        drip.falling ? 8 : 5,
        drip.falling ? 13 : 7,
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    context.restore();
    label("BRIGHT CRACK = NEXT DRIP · WAIT FOR THE LANE TO CLEAR", 690, 192, "#edc27c", 10);
    return;
  }
  if (phase.number !== 5) return;

  context.save();
  for (const x of [710, 890, 1070]) {
    const glow = context.createLinearGradient(x, 184, x, 523);
    glow.addColorStop(0, "rgba(255, 180, 70, 0.02)");
    glow.addColorStop(0.35, "rgba(255, 177, 61, 0.08)");
    glow.addColorStop(0.78, "rgba(255, 180, 70, 0.035)");
    glow.addColorStop(1, "rgba(255, 180, 70, 0.1)");
    context.fillStyle = glow;
    context.fillRect(x - 19, 184, 38, 339);

    context.strokeStyle = "rgba(255, 188, 91, 0.48)";
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(x, 516, 19, 5, 0, 0, Math.PI * 2);
    context.stroke();

    context.strokeStyle = "rgba(223, 166, 91, 0.78)";
    context.shadowColor = "rgba(255, 171, 56, 0.55)";
    context.shadowBlur = 5;
    context.beginPath();
    context.moveTo(x - 17, 133);
    context.lineTo(x - 8, 141);
    context.lineTo(x - 12, 149);
    context.lineTo(x + 1, 156);
    context.lineTo(x - 3, 164);
    context.lineTo(x + 14, 174);
    context.moveTo(x - 8, 141);
    context.lineTo(x + 5, 137);
    context.stroke();
  }
  context.restore();
  label("CEILING CRACKS · INACTIVE DRIP ZONES", 755, 192, "#edc27c", 10);
}

function drawCorridorWalls(path, halfWidth, wallColor = "rgba(255, 150, 112, 0.84)") {
  context.save();
  context.lineWidth = 2;
  context.strokeStyle = wallColor;
  for (let index = 0; index < path.length - 1; index += 1) {
    const start = path[index];
    const end = path[index + 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const offsetX = (-dy / length) * halfWidth;
    const offsetY = (dx / length) * halfWidth;
    for (const direction of [-1, 1]) {
      context.beginPath();
      context.moveTo(start.x + offsetX * direction, start.y + offsetY * direction);
      context.lineTo(end.x + offsetX * direction, end.y + offsetY * direction);
      context.stroke();
    }
  }
  context.restore();
}

function drawWall() {
  const phase = currentPhase();
  const pivot = currentPivot();
  const path = currentInputPath().map((point) => project(point, currentScale(), pivot));
  const wallPaths = [18, 30].includes(phase.number)
    ? phase.inputPaths.map((miniPath) =>
        miniPath.map((point) => project(point, currentScale(), pivot)),
      )
    : [7, 10, 29].includes(phase.number)
    ? [
        phase.inputPath.slice(0, 5).map((point) =>
          project(point, SCALE_MULTIPLIERS[0], currentPivot(SCALE_MULTIPLIERS[0])),
        ),
        phase.inputPath.slice(4).map((point) =>
          project(point, SCALE_MULTIPLIERS[1], currentPivot(SCALE_MULTIPLIERS[1])),
        ),
      ]
    : [path];
  drawPanel(646, 202, 500, 326, "rgba(63, 55, 39, 0.78)", "rgba(243, 183, 79, 0.42)");
  context.save();
  context.beginPath();
  context.roundRect(646, 202, 500, 326, 12);
  context.clip();
  for (let row = 0; row < 8; row += 1) {
    const y = 224 + row * 37;
    context.strokeStyle = "rgba(224, 182, 112, 0.09)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(650, y);
    context.lineTo(1140, y);
    context.stroke();
    const offset = row % 2 ? 40 : 0;
    for (let x = 650 + offset; x < 1150; x += 82) {
      context.beginPath();
      context.moveTo(x, y - 18);
      context.lineTo(x, y + 18);
      context.stroke();
    }
  }
  context.restore();

  drawResinTelegraphs();
  label("GIANT WALL", 672, 235, "#f1d49b", 15);
  if (phase.number === 3) {
    context.save();
    context.setLineDash([5, 7]);
    context.strokeStyle = state.overshooting
      ? "rgba(255, 94, 82, 0.92)"
      : "rgba(255, 224, 155, 0.46)";
    context.lineWidth = 2;
    context.strokeRect(
      CAVERN_BOUNDS.left,
      CAVERN_BOUNDS.top,
      CAVERN_BOUNDS.right - CAVERN_BOUNDS.left,
      CAVERN_BOUNDS.bottom - CAVERN_BOUNDS.top,
    );
    context.restore();
    label("CAVERN BOUNDS", CAVERN_BOUNDS.left + 8, CAVERN_BOUNDS.top + 18, "#f2d49a", 10);
  }
  if ([21, 26].includes(phase.number)) {
    context.save();
    context.setLineDash([6, 7]);
    context.strokeStyle = "rgba(115, 222, 207, 0.82)";
    context.lineWidth = 2;
    context.strokeRect(
      CAVERN_BOUNDS.left,
      CAVERN_BOUNDS.top,
      CAVERN_BOUNDS.right - CAVERN_BOUNDS.left,
      CAVERN_BOUNDS.bottom - CAVERN_BOUNDS.top,
    );
    context.restore();
    label("SAFE WALL REACH · KEEP THE PROJECTED TIP INSIDE", CAVERN_BOUNDS.left + 8, CAVERN_BOUNDS.top + 18, "#83dacc", 10);
  }
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  if (phase.number === 4) {
    context.strokeStyle = "rgba(255, 219, 143, 0.1)";
    context.lineWidth = phase.wallTolerance * 2;
    drawPolyline(path.slice(0, -1));
    context.stroke();
    context.strokeStyle = state.checkpointIndex === 3
      ? "rgba(255, 219, 143, 0.22)"
      : "rgba(151, 135, 112, 0.12)";
    context.lineWidth = state.checkpointIndex === 3 ? phase.wallTolerance * 2 : 10;
    drawPolyline(path.slice(-2));
    context.stroke();
    context.setLineDash([8, 9]);
    context.strokeStyle = state.checkpointIndex === 3
      ? "rgba(255, 219, 143, 0.78)"
      : "rgba(161, 145, 120, 0.38)";
    context.lineWidth = 4;
    drawPolyline(path.slice(-2));
    context.stroke();
  } else {
    wallPaths.forEach((wallPath, index) => {
      context.strokeStyle = [7, 10, 29].includes(phase.number)
        ? index === 0 ? "rgba(136, 213, 229, 0.12)" : "rgba(255, 191, 88, 0.12)"
        : [18, 30].includes(phase.number)
          ? index === state.splitPathIndex ? "rgba(136, 213, 229, 0.18)" : "rgba(255, 191, 88, 0.07)"
        : phase.number === 9 && state.overshooting
          ? "rgba(255, 94, 82, 0.18)"
          : "rgba(255, 219, 143, 0.09)";
      context.lineWidth = phase.wallTolerance * 2;
      drawPolyline(wallPath);
      context.stroke();
      context.setLineDash([8, 9]);
      context.strokeStyle = [7, 10, 29].includes(phase.number)
        ? index === 0 ? "rgba(136, 213, 229, 0.68)" : "rgba(255, 191, 88, 0.68)"
        : [18, 30].includes(phase.number)
          ? index === state.splitPathIndex ? "rgba(136, 213, 229, 0.9)" : "rgba(255, 191, 88, 0.42)"
        : phase.number === 9 && state.overshooting
          ? "rgba(255, 94, 82, 0.92)"
          : "rgba(255, 219, 143, 0.64)";
      context.lineWidth = 4;
      drawPolyline(wallPath);
      context.stroke();
    });
  }
  if (phase.number === 8) drawCorridorWalls(path, phase.wallTolerance);
  if (phase.number === 9) {
    drawCorridorWalls(
      path,
      phase.wallTolerance,
      state.overshooting ? "rgba(255, 82, 74, 0.98)" : "rgba(255, 190, 109, 0.78)",
    );
  }
  if (phase.number === 19) {
    drawCorridorWalls(path, phase.wallTolerance, "rgba(255, 190, 109, 0.84)");
  }
  if (phase.number === 22) {
    drawCorridorWalls(path, phase.wallTolerance, "rgba(255, 142, 84, 0.9)");
  }
  if (phase.number === 26) {
    drawCorridorWalls(path, phase.wallTolerance, "rgba(131, 218, 204, 0.85)");
  }
  if (phase.number === 29) {
    drawCorridorWalls(path, phase.wallTolerance, "rgba(255, 138, 78, 0.9)");
  }
  if (phase.number === 30) {
    drawCorridorWalls(path, phase.wallTolerance, "rgba(255, 200, 96, 0.9)");
  }
  context.restore();

  for (const wallPath of wallPaths) {
    wallPath.forEach((point, index) => {
      if ([9, 15, 19, 28].includes(phase.number) && index > 0 && index < wallPath.length - 1) {
        const matched = index <= state.checkpointIndex;
        context.fillStyle = matched ? "#f3bd61" : "#172522";
        context.strokeStyle = matched ? "#ffe0a0" : "#a9c9bd";
        context.lineWidth = 2;
        context.beginPath();
        context.arc(point.x, point.y, 9, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      } else {
        context.fillStyle = "rgba(255, 219, 143, 0.84)";
        context.beginPath();
        context.arc(point.x, point.y, 7, 0, Math.PI * 2);
        context.fill();
      }
    });
  }
  label(
    phase.number === 1
      ? "PROJECTED BLUEPRINT"
      : phase.number === 2
        ? "FAINT RAYS · KEEP STYLUS INSIDE"
        : phase.number === 3
          ? "V RAYS · STAY INSIDE CAVERN BOUNDS"
            : phase.number === 4
              ? state.checkpointIndex === 3
                ? "FINAL WALL STROKE UNLOCKED"
                : `CHECKPOINTS ${state.checkpointIndex}/3 · FINAL STROKE LOCKED`
              : phase.number === 5
                ? "AMBER GLOW · DRIPS INACTIVE"
                : phase.number === 6
                  ? `OFFSET TRACE · NODE ${state.activeNode === 0 ? "A" : "B"} ACTIVE`
                  : phase.number === 7
                    ? "TWIN LOOPS · ZONE A 1.5× · ZONE B 2.5×"
                    : phase.number === 10
                      ? "VAULT SEAL · ZONE A 1.5× · ZONE B 2.5× · NO ACTIVE DRIPS"
                      : phase.number === 11
                        ? "ACTIVE RESIN DRIPS · KEEP THE STYLUS CLEAR"
                        : phase.number === 12
                          ? `BLUEPRINT NODE · INTEGRITY ${state.integrity}%`
                            : phase.number === 13
                              ? "TEMPORARY AMBER CRUST · OPEN EDGES REMAIN TRACEABLE"
                              : phase.number === 14
                                ? `ZIGZAG · HULL INTEGRITY ${state.integrity}%`
                                : phase.number === 15
                                  ? `RESIN SHADOWS · CHECKPOINTS ${state.checkpointIndex}/3`
                                  : phase.number === 16
                                    ? `${state.nodeLatched ? "NODE LATCHED" : "NODE FREE"} · HARDENED SPLATTERS BLOCK TRACE`
                                      : phase.number === 17
                                        ? `PENDULUM REACH · HULL INTEGRITY ${state.integrity}% · ${currentScale().toFixed(1)}×`
                                        : phase.number === 18
                                          ? `SPLIT PATH ${state.splitPathIndex + 1}/2 · SINGLE DRIP LANE · WAIT FOR CRUST TO CLEAR`
                                          : phase.number === 19
                                            ? `SLOW CURE · SEAL CHECKPOINT ${state.checkpointIndex}/5 · NARROW SAFE CORRIDOR`
                                              : phase.number === 20
                                                ? `FRACTURE GATE · HULL ${Math.ceil(state.integrity / FRACTURE_DRIP_DAMAGE)}/4 PIPS · THREE-DRIP CYCLE`
                                                : phase.number === 21
                                                  ? `FINALE BREACH · HULL ${Math.ceil(state.integrity / FINALE_DRIP_DAMAGE)}/4 PIPS · RAIL ${state.nextDripLane + 1}/3`
                                                    : phase.number === 22
                                                      ? `PRESSURE SAP · ${Math.ceil(state.integrity / PRESSURE_DRIP_DAMAGE)}/4 HULL PIPS · CLUSTER ${state.nextDripLane + 1}/5`
                                                          : phase.number === 23
                                                            ? `TWIN DRIFTS · ${Math.ceil(state.integrity / TWIN_DRIFT_DAMAGE)}/4 HULL PIPS · ${Math.min(state.twinDriftWavesCleared, 2)}/2 WAVES`
                                                          : phase.number === 24
                                                            ? `VISCOUS LOCK · ${Math.ceil(state.integrity / VISCOUS_DRIP_DAMAGE)}/4 HULL PIPS · ${state.viscousDripsPassed} DRIP${state.viscousDripsPassed === 1 ? "" : "S"} CLEARED`
                                                          : phase.number === 26
                                                            ? `RAZOR SCALE · ${Math.ceil(state.integrity / RAZOR_DRIP_DAMAGE)}/4 HULL PIPS · ${state.razorWavesCleared} WAVE${state.razorWavesCleared === 1 ? "" : "S"} CLEARED`
                                                          : phase.number === 27
                                                            ? `AMBER CASCADE · ${Math.ceil(state.integrity)}% INTEGRITY · ${state.cascadeWavesCleared} WAVE${state.cascadeWavesCleared === 1 ? "" : "S"} CLEARED`
                                                          : phase.number === 28
                                                            ? `INVERSION CORE · CP ${state.checkpointIndex}/5 · ${Math.ceil(state.integrity)}% INTEGRITY`
                                                          : phase.number === 29
                                                            ? `FOSSIL MAELSTROM · ZONE ${state.scaleIndex === 0 ? "A" : "B"} · ${Math.ceil(state.integrity / MAELSTROM_DRIP_DAMAGE)}/4 PIPS`
                                                          : phase.number === 30
                                                            ? `HEART OF AMBER · PART ${state.splitPathIndex + 1}/2 · ${Math.ceil(state.integrity / HEART_DRIP_DAMAGE)}/3 PIPS`
                    : phase.number === 8
                      ? "NARROW CORRIDOR · RELEASE AT EACH CORNER"
                      : `CHECKPOINTS ${state.checkpointIndex}/6 · TENSION ${Math.round(state.tension)}%`,
    672,
    [21, 22, 23, 24, 26, 27, 28, 29, 30].includes(phase.number) ? 514 : 496,
    "#d8c28f",
    11,
  );

  const traces = [18, 30].includes(phase.number)
    ? state.splitTrace
    : [7, 10, 29].includes(phase.number)
      ? state.traceByScale
      : [state.trace];
  traces.forEach((trace, traceIndex) => {
    if (trace.length === 0) return;
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowColor = [18, 30].includes(phase.number)
      ? traceIndex === 0 ? "#96e2e8" : "#ffbf58"
      : [7, 10, 29].includes(phase.number) && traceIndex === 1
        ? "#96e2e8"
        : "#ffbd4d";
    context.shadowBlur = 17;
    context.strokeStyle = [18, 30].includes(phase.number)
      ? traceIndex === 0 ? "#96e2e8" : "#ffbf58"
      : [7, 10, 29].includes(phase.number) && traceIndex === 1
        ? "#96e2e8"
        : "#ffbf58";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(trace[0].x, trace[0].y);
    for (let index = 1; index < trace.length; index += 1) {
      if (trace[index].breakBefore) {
        context.moveTo(trace[index].x, trace[index].y);
      } else {
        context.lineTo(trace[index].x, trace[index].y);
      }
    }
    context.stroke();
    if (trace.length === 1) {
      context.fillStyle = "#ffe0a0";
      context.beginPath();
      context.arc(trace[0].x, trace[0].y, 5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  });
  if (phase.number === 12) {
    const projectedNode = project({ x: state.beltNodeX, y: BELT_TAX_NODE_Y });
    drawBelt(830, 402, 100, state.beltReversed ? 1 : -1, "CARRIER");
    node(
      projectedNode.x,
      projectedNode.y,
      state.integrity > 50 ? "#f3bd61" : "#ff6258",
      8,
    );
  }
  if ([13, 16, 18, 19, 22, 27, 29].includes(phase.number)) {
    const now = performance.now();
    for (const block of state.resinBlocks) {
      const secondsLeft = Math.ceil(Math.max(0, block.thawsAt - now) / 1000);
      context.save();
      context.shadowColor = "rgba(255, 156, 38, 0.85)";
      context.shadowBlur = 18;
      const crust = context.createRadialGradient(
        block.x - 8,
        block.y - 9,
        2,
        block.x,
        block.y,
        block.radius,
      );
      crust.addColorStop(0, "#ffe19a");
      crust.addColorStop(0.45, "#e99734");
      crust.addColorStop(1, "#815018");
      context.fillStyle = crust;
      context.strokeStyle = "#ffd07a";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(block.x, block.y, block.radius, block.radius * 0.72, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.shadowBlur = 0;
      context.fillStyle = "#36220e";
      context.font = '700 10px "DM Mono", Consolas, monospace';
      context.textAlign = "center";
      context.fillText(`${secondsLeft}s`, block.x, block.y + 4);
      context.restore();
    }
  }
}

function label(text, x, y, color, size) {
  context.fillStyle = color;
  context.font = `500 ${size}px "DM Mono", Consolas, monospace`;
  context.letterSpacing = "1px";
  context.fillText(text, x, y);
  context.letterSpacing = "0px";
}

function drawLinkage() {
  const phase = currentPhase();
  const pivot = currentPivot();
  const output = project(state.pointer, currentScale(), pivot);
  context.save();
  context.lineCap = "round";
  context.shadowColor = "rgba(255, 190, 82, 0.7)";
  context.shadowBlur = 10;
  context.strokeStyle = "rgba(230, 171, 75, 0.78)";
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(pivot.x, pivot.y);
  context.lineTo(state.pointer.x, state.pointer.y);
  context.moveTo(pivot.x, pivot.y);
  context.lineTo(output.x, output.y);
  context.stroke();
  context.restore();

  if (phase.number >= 2) {
    context.fillStyle = phase.number === 9 && state.overshooting
      ? "rgba(255, 82, 74, 0.16)"
      : "rgba(255, 224, 155, 0.12)";
    context.beginPath();
    context.arc(output.x, output.y, phase.wallTolerance, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = phase.number === 9 && state.overshooting
      ? "rgba(255, 82, 74, 0.9)"
      : "rgba(255, 224, 155, 0.55)";
    context.lineWidth = 2;
    context.setLineDash([4, 5]);
    context.beginPath();
    context.arc(output.x, output.y, phase.wallTolerance, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }

  context.fillStyle = "#f4bd61";
  context.beginPath();
  context.arc(pivot.x, pivot.y, 16, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#513512";
  context.beginPath();
  context.arc(pivot.x, pivot.y, 6, 0, Math.PI * 2);
  context.fill();

  const pointerColor = phase.number === 16 && state.nodeLatched
    ? "#f3bd61"
    : phase.number === 24 && state.effectorSlowUntil > performance.now()
      ? "#ff8759"
    : phase.number === 22 && state.active
      ? "#ffbf58"
    : phase.number === 6 && state.activeNode === 1
      ? "#e1a8ff"
    : phase.number === 9 && state.overshooting
      ? "#ff6258"
    : [7, 10, 29].includes(phase.number) && state.scaleIndex === 1
      ? "#ffbf58"
      : "#96e2e8";
  node(state.pointer.x, state.pointer.y, pointerColor, state.active ? 12 : 10);
  node(
    output.x,
    output.y,
    phase.number === 9 && state.overshooting ? "#ff6258" : "#ffe09b",
    state.active ? 13 : 11,
  );
  if (phase.number === 6) {
    label(
      `NODE ${state.activeNode === 0 ? "A" : "B"}`,
      state.pointer.x + 15,
      state.pointer.y - 12,
      state.activeNode === 0 ? "#96e2e8" : "#e1a8ff",
      10,
    );
  } else if (phase.number === 16) {
    label(
      state.nodeLatched ? "NODE LATCHED" : "NODE FREE · N TO LATCH",
      state.pointer.x + 15,
      state.pointer.y - 12,
      pointerColor,
      10,
    );
  } else if ([7, 10, 29].includes(phase.number)) {
    label(
      `ZONE ${state.scaleIndex === 0 ? "A" : "B"}`,
      state.pointer.x + 15,
      state.pointer.y - 12,
      pointerColor,
      10,
    );
  } else if (phase.number === 22) {
    label(
      state.active ? "CLAMP ENGAGED · SHORT STROKE" : "CLAMP RELEASED",
      state.pointer.x + 15,
      state.pointer.y - 12,
      pointerColor,
      10,
    );
  } else if (phase.number === 24 && state.effectorSlowUntil > performance.now()) {
    label(
      `VISCOSITY DRAG · ${((state.effectorSlowUntil - performance.now()) / 1000).toFixed(1)}s`,
      state.pointer.x + 15,
      state.pointer.y - 12,
      pointerColor,
      10,
    );
  }
  label(
    phase.number === 2
      ? "HINGE PIVOT"
      : phase.number === 3
        ? "DUAL-RATIO PIVOT"
        : phase.number === 4
          ? "DRIFTING PIVOT"
          : phase.number === 6
            ? "FOSSILIZED PIVOT"
            : [7, 10, 29].includes(phase.number)
              ? `ZONE ${state.scaleIndex === 0 ? "A" : "B"} PIVOT`
            : phase.number === 9
              ? "TENSION LINKAGE"
              : "FIXED PIVOT",
    pivot.x - 43,
    pivot.y + 45,
    "#efd49c",
    11,
  );
  label(
    phase.number === 6
      ? `NODE ${state.activeNode === 0 ? "A" : "B"} ACTIVE · N TO SWAP`
      : [7, 10, 29].includes(phase.number)
        ? `ZONE ${state.scaleIndex === 0 ? "A" : "B"} · ${currentScale().toFixed(1)}× · T TO SWAP`
        : phase.number === 9
          ? `TENSION ${Math.round(state.tension)}% · RECOVER OVERSHOOTS`
          : phase.number === 17
            ? `HIGH-SCALE LINKAGE · ${currentScale().toFixed(1)}×`
              : phase.number === 18
                ? `SPLIT PATH ${state.splitPathIndex + 1}/2 · ${currentScale().toFixed(1)}×`
                : phase.number === 19
                  ? `SEAL LINKAGE · ${currentScale().toFixed(1)}×`
                  : phase.number === 22
                    ? `PRESSURE CLAMP · FIXED ${currentScale().toFixed(1)}×`
                  : phase.number === 24
                    ? `VISCOUS TRACE · FIXED ${currentScale().toFixed(1)}×`
                  : phase.number === 26
                    ? `RAZOR SCALE · FIXED ${currentScale().toFixed(1)}×`
                  : phase.number === 27
                    ? `CASCADE SPIRAL · ${currentScale().toFixed(1)}×`
                  : phase.number === 28
                    ? `INVERSION CORE · ${currentScale().toFixed(1)}×`
          : `2-NODE LINKAGE · ${currentScale().toFixed(1)}×`,
    446,
    286,
    "#d9c18f",
    11,
  );
}

function node(x, y, color, radius) {
  context.save();
  context.shadowColor = color;
  context.shadowBlur = 15;
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.strokeStyle = "#1b2522";
  context.lineWidth = 3;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.stroke();
}

function drawBelt(x, y, width, direction, beltLabel) {
  context.fillStyle = "rgba(12, 19, 18, 0.76)";
  context.strokeStyle = "rgba(230, 186, 105, 0.44)";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(x, y, width, 38, 8);
  context.fill();
  context.stroke();

  context.strokeStyle = "rgba(177, 151, 103, 0.38)";
  context.lineWidth = 3;
  const tickCount = Math.floor(width / 38);
  for (let tick = 0; tick < tickCount; tick += 1) {
    const tickX = x + 16 + tick * 35;
    context.beginPath();
    context.moveTo(tickX, y + 6);
    context.lineTo(tickX, y + 32);
    context.stroke();
  }

  context.fillStyle = "#f3bd61";
  context.beginPath();
  const centerX = x + width / 2;
  const centerY = y + 19;
  context.moveTo(centerX + direction * 24, centerY);
  context.lineTo(centerX - direction * 9, centerY - 13);
  context.lineTo(centerX - direction * 9, centerY + 13);
  context.closePath();
  context.fill();
  label(beltLabel, x + 8, y + 25, "#d6bc85", 10);
}

function drawActivationPips() {
  label("BELT CYCLE", 782, 550, "#d6bc85", 10);
  for (let index = 0; index < 3; index += 1) {
    context.fillStyle = index < state.activationPips ? "#ffc45e" : "rgba(233, 213, 170, 0.18)";
    context.strokeStyle = index < state.activationPips ? "#ffe0a0" : "rgba(233, 213, 170, 0.45)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(900 + index * 28, 546, 7, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  label(`${state.activationPips}/3`, 994, 550, "#f4e7cb", 10);
}

function drawConveyor() {
  const direction = state.beltReversed ? -1 : 1;
  if ([3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30].includes(currentPhase().number)) {
    drawActivationPips();
    drawBelt(680, 572, 210, direction, `BELT A · ${direction > 0 ? "→" : "←"}`);
    drawBelt(912, 572, 210, -direction, `BELT B · ${direction > 0 ? "←" : "→"}`);
    return;
  }
  drawBelt(
    778,
    572,
    342,
    direction,
    `IDLE BELT · ${state.beltReversed ? "←" : "→"}`,
  );
}

function drawHud() {
  context.fillStyle = "rgba(8, 15, 15, 0.56)";
  context.beginPath();
  context.roundRect(54, 40, 336, 80, 10);
  context.fill();
  const phase = currentPhase();
  label(`PHASE ${String(phase.number).padStart(2, "0")} / ${phase.name.toUpperCase()}`, 72, 68, "#f4bd61", 12);
  context.fillStyle = "#f4eee2";
  context.font = '700 22px "Manrope", "Segoe UI", sans-serif';
  context.fillText(
    state.lost
      ? phase.number === 11
        ? "RESIN IMPACT"
        : phase.number === 12
          ? "NODE INTEGRITY LOST"
          : phase.number === 14
            ? "HULL INTEGRITY LOST"
            : phase.number === 15
              ? "RESIN SHADOW IMPACT"
              : phase.number === 16
                ? "HARDENED SPLATTER IMPACT"
                : phase.number === 17
                  ? "PENDULUM HULL BREACH"
                    : phase.number === 20
                      ? "FRACTURE HULL BREACH"
                      : phase.number === 21
                        ? "FINALE HULL BREACH"
                        : phase.number === 22
                          ? "PRESSURE HULL BREACH"
                      : phase.number === 23
                        ? "TWIN DRIFT HULL BREACH"
                      : phase.number === 24
                        ? "VISCOUS HULL BREACH"
                      : phase.number === 26
                        ? "RAZOR HULL BREACH"
                      : phase.number === 27
                        ? "CAVERN INTEGRITY LOST"
                      : phase.number === 28
                        ? "CORE DESTABILIZED"
                      : phase.number === 29
                        ? "MAELSTROM HULL BREACH"
          : "LINKAGE OVERLOAD"
      : state.won
        ? "TRACE COMPLETE"
      : phase.number === 1
        ? "TRACE THE WALL LINE"
        : phase.number === 2
          ? "TRACE THE L-SHAPE"
          : phase.number === 3
            ? "TRACE THE V-SHAPE"
            : phase.number === 4
              ? "MATCH CHECKPOINTS"
                : phase.number === 5
                  ? "TRACE THE TRIANGLE"
                  : phase.number === 6
                    ? "SWAP LINKAGE NODES"
                    : phase.number === 7
                      ? "TRACE TWIN LOOPS"
                      : phase.number === 8
                        ? "STEP THROUGH THE THROAT"
                        : phase.number === 9
                          ? "TRACE THE STEPPED ARC"
                          : phase.number === 10
                            ? "TRACE THE VAULT SEAL"
                            : phase.number === 11
                              ? "DODGE THE FIRST DRIPS"
                              : phase.number === 12
                                ? "PROTECT THE BLUEPRINT NODE"
                                : phase.number === 13
                                  ? "ROUTE AROUND TEMPORARY CRUSTS"
                                  : phase.number === 14
                                    ? "PROTECT HULL INTEGRITY DURING DRIPS"
                                  : phase.number === 15
                                    ? "USE THE REVERSAL TO SHORTCUT CHECKPOINTS"
                                    : phase.number === 16
                                      ? "LATCH NODE · COUNT ACTIVATIONS · DODGE SPLATTERS"
                                      : phase.number === 17
                                        ? "PENDULUM REACH · DODGE DRIPS"
                                        : phase.number === 18
                                          ? `TRACE PATH ${state.splitPathIndex + 1} OF 2`
                                          : phase.number === 19
                                            ? "BREAK THE CAVERN SEAL"
                                            : phase.number === 20
                                              ? "SURVIVE THE FRACTURE GATE"
                                              : phase.number === 21
                                                ? "BREACH THE FINALE"
                                              : phase.number === 22
                                                ? "CLAMP THROUGH PRESSURIZED SAP"
                                                : phase.number === 23
                                                  ? "TIME THE TWIN DRIFTS"
                                                  : phase.number === 24
                                                    ? "RECOVER VISCOUS MOMENTUM"
                                                    : phase.number === 26
                                                      ? "MICRO-ADJUST THE RAZOR SCALE"
                                                      : phase.number === 27
                                                        ? "RIDE THE AMBER CASCADE"
                                                        : phase.number === 28
                                                          ? "STABILIZE THE INVERSION CORE"
                                                          : phase.number === 29
                                                            ? "CONQUER THE FOSSIL MAELSTROM"
                                                            : "HEART OF AMBER · FINALE",
    72,
    99,
  );

  const percent = Math.round(progress() * 100);
  label(`TRACE ${percent}%`, 922, 62, "#f4e7cb", 12);
  context.fillStyle = "rgba(240, 225, 192, 0.2)";
  context.beginPath();
  context.roundRect(922, 77, 192, 9, 5);
  context.fill();
  context.fillStyle = "#f3b74f";
  context.beginPath();
  context.roundRect(922, 77, 192 * (percent / 100), 9, 5);
  context.fill();

  const next = 3 - (state.activations % 3 || 0);
  label(
    [3, 10].includes(phase.number)
      ? `RATIO ${currentScale().toFixed(1)}× · PRESS T TO TOGGLE`
      : phase.number === 17
        ? `FIXED HIGH-SCALE RATIO ${currentScale().toFixed(1)}× · BELT FLIP IN ${next}`
      : phase.number === 18
        ? `PATH ${state.splitPathIndex + 1}/2 · BELT FLIP IN ${next}`
        : phase.number === 20
          ? `DRIP CYCLE ${state.fractureCycle} · BEAT ${state.nextDripLane + 1}/3 · REVERSAL IN ${next}`
          : phase.number === 21
            ? `DRIFT CYCLE ${state.finaleCycle} · RAIL ${state.nextDripLane + 1}/3 · REVERSAL IN ${next}`
            : phase.number === 22
              ? `FIXED ${currentScale().toFixed(1)}× · CLUSTER ${state.nextDripLane + 1}/5 · REVERSAL IN ${next}`
          : phase.number === 23
            ? `TWIN SWEEPS ${Math.min(state.twinDriftWavesCleared, 2)}/2 CLEARED · REVERSAL IN ${next}`
          : phase.number === 24
            ? `${state.effectorSlowUntil > performance.now() ? "DRAG ACTIVE" : "MOMENTUM READY"} · REVERSAL IN ${next}`
          : phase.number === 26
            ? `FIXED ${RAZOR_SCALE.toFixed(1)}× · WAVE ${state.razorWavesCleared} CLEARED · REVERSAL IN ${next}`
          : phase.number === 27
            ? `WAVE ${state.cascadeWavesCleared} CLEARED · PATCHES ${state.resinBlocks.length}/${CASCADE_MAX_PATCHES} · REVERSAL IN ${next}`
          : phase.number === 28
            ? `CP ${state.checkpointIndex}/5 · ACT ${state.activations}/6+ · FLIP IN ${next}`
          : phase.number === 29
            ? `ZONE ${state.scaleIndex === 0 ? "A 1.5×" : "B 2.5×"} · BLOCKS ${state.resinBlocks.length}/${MAELSTROM_MAX_BLOCKS} · FLIP IN ${next}`
          : phase.number === 30
            ? `PART ${state.splitPathIndex + 1}/2 · ACT ${state.activations}/6+ · FLIP IN ${next}`
        : phase.number === 19
          ? `SEAL CHECKPOINT ${state.checkpointIndex}/5 · REVERSAL IN ${next}`
      : state.tutorialLocked
        ? `ACTIVATIONS ${state.activations} · BELT FLIP IN ${next}`
        : "BELT FLIPS EVERY 3 ACTIVATIONS",
    782,
    117,
    "#c4d0c4",
    10,
  );
  if (phase.number === 9) {
    const tensionColor = state.tension >= 70 ? "#ff6258" : "#f3bd61";
    label(`LINKAGE TENSION ${Math.round(state.tension)}%`, 922, 145, tensionColor, 10);
    context.fillStyle = "rgba(240, 225, 192, 0.2)";
    context.beginPath();
    context.roundRect(922, 154, 192, 8, 4);
    context.fill();
    context.fillStyle = tensionColor;
    context.beginPath();
    context.roundRect(922, 154, 192 * (state.tension / 100), 8, 4);
    context.fill();
  }
  if ([12, 14, 17, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30].includes(phase.number)) {
    const integrityColor = state.integrity <= 35 ? "#ff6258" : "#f3bd61";
    label(
      phase.number === 12
        ? `NODE INTEGRITY ${state.integrity}%`
        : phase.number === 20
          ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / FRACTURE_DRIP_DAMAGE)}/4 PIPS`
          : phase.number === 21
            ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / FINALE_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 22
              ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / PRESSURE_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 23
              ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / TWIN_DRIFT_DAMAGE)}/4 PIPS`
            : phase.number === 24
              ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / VISCOUS_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 26
              ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / RAZOR_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 27
              ? `CAVERN INTEGRITY ${Math.ceil(state.integrity)}%`
            : phase.number === 28
              ? `CORE ${Math.ceil(state.integrity)}% · ${Math.ceil(state.integrity / INVERSION_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 29
              ? `HULL ${state.integrity}% · ${Math.ceil(state.integrity / MAELSTROM_DRIP_DAMAGE)}/4 PIPS`
            : phase.number === 30
              ? `HEART ${state.integrity}% · ${Math.ceil(state.integrity / HEART_DRIP_DAMAGE)}/3 PIPS`
          : `HULL INTEGRITY ${state.integrity}%`,
      922,
      145,
      integrityColor,
      10,
    );
    context.fillStyle = "rgba(240, 225, 192, 0.2)";
    context.beginPath();
    context.roundRect(922, 154, 192, 8, 4);
    context.fill();
    context.fillStyle = integrityColor;
    context.beginPath();
    context.roundRect(922, 154, 192 * (state.integrity / 100), 8, 4);
    context.fill();
  }

  context.fillStyle = "rgba(7, 13, 13, 0.48)";
  context.beginPath();
  context.roundRect(54, 612, 680, 50, 9);
  context.fill();
  context.fillStyle = "#c2cec5";
  context.font = '500 13px "Manrope", "Segoe UI", sans-serif';
  context.fillText(
    !state.tutorialLocked
      ? "Lock the tutorial to activate the pantograph"
      : phase.number === 1
        ? "Drag along the miniature line · Space + arrows also works · R restarts"
        : phase.number === 2
          ? "Keep the stylus inside the faint rays · trace both segments · R restarts"
          : phase.number === 3
            ? "Switch ratios, then trace both V-arms at one scale · stay inside bounds"
            : phase.number === 4
              ? "Feather 2 px at a time · match checkpoints in order · finish the wall stroke"
              : phase.number === 5
                ? "Read the amber warning glow · three pips cue harmless belt reversals"
                : phase.number === 6
                  ? "Press N at each bend to swap nodes · keep the arm within pivot reach"
                  : phase.number === 7
                    ? "Trace steadily; press T at the crossing to swap zones · progress decays during pauses"
                    : phase.number === 8
                        ? "One short activation per segment · release at corners · carriers shift every third"
                        : phase.number === 9
                          ? "Recover overshoots before tension maxes · clear checkpoints in order · flips every 3"
                          : phase.number === 10
                            ? "Trace both scale zones · switch at the hub · no active drips · paired belts flip every 3"
                            : phase.number === 11
                              ? "Read the crack glow · dodge falling resin while tracing · paired belts flip every 3"
                              : phase.number === 12
                                ? "Protect the moving node · reverse at activation 3 · keep integrity above zero"
                                : phase.number === 13
                                  ? "Route around hardened wall resin until it thaws · paired belts flip every 3"
                                  : phase.number === 14
                                    ? "Release during glowing drip warnings to protect hull integrity · paired belts flip every 3"
                                    : phase.number === 15
                                      ? "Shortcut checkpoints on every third activation · dodge falling resin shadows"
                                    : phase.number === 16
                                      ? "Node lock counts as an activation · avoid hardened wall splatters"
                                      : phase.number === 17
                                        ? "Use small nudges at 3× · release during warned drips · flanking belts flip every 3"
                                        : phase.number === 18
                                          ? `Trace Path ${state.splitPathIndex + 1}/2 · third activation feeds Path 2 · wait for crusts to thaw`
                                        : phase.number === 20
                                          ? "Trace the dense loop · dodge each three-drip burst · time the reversal guard"
                                        : phase.number === 21
                                          ? "Trace inside wall reach · follow the moving rail arrows · paired belts flip every 3"
                                        : phase.number === 22
                                          ? "Fixed 2.5× · brief clamps · route around hardened clusters · paired belts flip every 3"
                                        : phase.number === 23
                                          ? "Two drops sweep opposite wall halves · trace between waves · paired belts flip every 3"
                                        : phase.number === 24
                                          ? "Drip contact slows the effector · third belt reversal restores momentum · protect hull integrity"
                                        : phase.number === 26
                                          ? "Extreme 4.0× micro-adjustments · moving drips pressure outer corners · paired belts flip every 3"
                                        : phase.number === 27
                                          ? "Staggered cascade over spiral · keep tracing to hold integrity · third flip clears a patch (+10%)"
                                        : phase.number === 28
                                          ? "Rapid activations (<2.8s) · both drip tracks flip on every 3rd activation · lock all 5 checkpoints"
                                        : phase.number === 29
                                          ? "Chain Zone A/B swaps (T) · fast drifting drips · lingering blocks thaw -3s on 3rd flip"
                                        : phase.number === 30
                                          ? "Max drip pressure · U & L hazards flip with belts · Part 1→2 on 3rd flip · instant-restart on breach"
                                          : "Trace checkpoints in order · narrow projected corridor · slow-cure blocks last 9.5s",
    72,
    642,
  );
}

function render() {
  updateTraceDecay();
  updateTension();
  updateBeltTaxNode();
  updateResinDrips();
  updateCrustedBlocks();
  updateZigzagDrips();
  updateCounterCurrentDrips();
  updatePendulumDrips();
  updateFractureDrips();
  updateFinaleDrips();
  updateTwinDriftDrips();
  updateViscousDrips();
  updateRazorDrips();
  updateAmberCascade();
  updateInversionCore();
  updateFossilMaelstrom();
  updateHeartOfAmber();
  drawBackground();
  drawBlueprint();
  drawWall();
  drawLinkage();
  drawConveyor();
  drawHud();
  window.requestAnimationFrame(render);
}

canvas.addEventListener("pointerdown", (event) => {
  if (!state.tutorialLocked || state.won || state.lost) return;
  if (currentPhase().number === 16 && state.nodeLatched) return;
  const point = toCanvasPoint(event);
  if (point.x < 440 && point.y > 190 && point.y < 535) {
    canvas.setPointerCapture(event.pointerId);
    const splitPathBefore = state.splitPathIndex;
    beginActivation();
    if (![18, 30].includes(currentPhase().number) || state.splitPathIndex === splitPathBefore) {
      movePointer(point);
    }
    useCounterCurrentShortcut();
  }
});

canvas.addEventListener("pointermove", (event) => {
  const point = toCanvasPoint(event);
  if (state.active || (point.x < 440 && point.y > 190 && point.y < 535)) {
    movePointer(point);
  }
});

canvas.addEventListener("pointerup", endActivation);
canvas.addEventListener("pointercancel", endActivation);

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "r") {
    showTutorial();
    return;
  }

  if (
    event.key.toLowerCase() === "t" &&
    [3, 7, 10, 29].includes(currentPhase().number) &&
    !state.won &&
    !state.lost
  ) {
    event.preventDefault();
    toggleScale();
    return;
  }

  if ([6, 16].includes(currentPhase().number) && event.key.toLowerCase() === "n" && !state.won && !state.lost) {
    event.preventDefault();
    toggleNode();
    return;
  }

  if (!state.tutorialLocked || state.won || state.lost) return;
  const step = [4, 8, 26].includes(currentPhase().number) ? 2 : 5;
  const moves = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };

  if (event.code === "Space") {
    event.preventDefault();
    if (currentPhase().number === 16 && state.nodeLatched) return;
    if (!event.repeat) {
      beginActivation();
      useCounterCurrentShortcut();
      if (currentPhase().number === 9) samplePointer();
    }
    return;
  }

  const movement = moves[event.key];
  if (movement) {
    event.preventDefault();
    movePointer({
      x: state.pointer.x + movement[0],
      y: state.pointer.y + movement[1],
    });
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "Space") endActivation();
});

dialogAction.addEventListener("click", handleDialogAction);
scaleToggle.addEventListener("click", toggleScale);
nodeToggle.addEventListener("click", toggleNode);
restartButton.addEventListener("click", showTutorial);

showTutorial();
render();
