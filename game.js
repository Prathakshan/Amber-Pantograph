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

if (!context) {
  throw new Error("This browser does not support the Canvas 2D API.");
}

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PIVOT_X = 520;
const PIVOT_Y = 360;
const SCALE = 2;
const COVERAGE_SAMPLES = 80;
const BLUEPRINT_BOUNDS = { left: 255, right: 425, top: 285, bottom: 435 };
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
];

const state = {
  phaseIndex: 0,
  tutorialLocked: false,
  active: false,
  won: false,
  previousSample: null,
  activations: 0,
  beltReversed: false,
  pointer: { x: 290, y: 360 },
  coverage: [],
  trace: [],
  traceBreak: false,
};

function currentPhase() {
  return PHASES[state.phaseIndex];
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

function project(point) {
  return {
    x: PIVOT_X - SCALE * (point.x - PIVOT_X),
    y: PIVOT_Y - SCALE * (point.y - PIVOT_Y),
  };
}

function nearestPathSegment(point) {
  const path = currentPhase().inputPath;
  let nearest = null;

  for (let index = 0; index < path.length - 1; index += 1) {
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

    if (!nearest || distance < nearest.distance) {
      nearest = { segment: index, t, distance };
    }
  }

  return nearest;
}

function progress() {
  let covered = 0;
  for (const segment of state.coverage) {
    for (const sample of segment) covered += sample;
  }
  return covered / (state.coverage.length * COVERAGE_SAMPLES);
}

function setCoverage(segmentIndex, t1, t2) {
  const low = clamp(Math.floor(Math.min(t1, t2) * COVERAGE_SAMPLES), 0, COVERAGE_SAMPLES - 1);
  const high = clamp(Math.ceil(Math.max(t1, t2) * COVERAGE_SAMPLES), 0, COVERAGE_SAMPLES - 1);
  for (let index = low; index <= high; index += 1) state.coverage[segmentIndex][index] = 1;
}

function samplePointer() {
  const nearest = nearestPathSegment(state.pointer);
  if (nearest.distance > currentPhase().inputTolerance) {
    state.previousSample = null;
    state.traceBreak = true;
    return;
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

  const output = project(state.pointer);
  const last = state.trace[state.trace.length - 1];
  if (!last || Math.hypot(last.x - output.x, last.y - output.y) > 2) {
    state.trace.push({ ...output, breakBefore: state.traceBreak });
    state.traceBreak = false;
  }

  if (progress() >= currentPhase().completionThreshold) finishPhase();
}

function beginActivation() {
  if (!state.tutorialLocked || state.won || state.active) return;
  state.active = true;
  state.previousSample = null;
  state.traceBreak = true;
  state.activations += 1;

  if (state.activations % 3 === 0) {
    state.beltReversed = !state.beltReversed;
    setStatus(`Activation ${state.activations}: the idle conveyor reversed direction.`);
  } else {
    setStatus(`Pantograph activated (${state.activations}). Trace the miniature line.`);
  }
}

function endActivation() {
  state.active = false;
  state.previousSample = null;
}

function finishPhase() {
  if (state.won) return;
  state.won = true;
  endActivation();
  dialogEyebrow.textContent = "BLUEPRINT COMPLETE";
  if (state.phaseIndex === 0) {
    dialogTitle.textContent = "A perfect projection";
    dialogCopy.textContent =
      "You traced the miniature line onto the cavern wall. The pantograph is calibrated and the cavern remains hazard-free.";
    dialogInstructions.innerHTML =
      "<li>Continue to hinge calibration for the next tracing challenge.</li><li>Or restart to try this line again.</li>";
    dialogAction.textContent = "Continue to Phase 2";
  } else {
    dialogTitle.textContent = "Hinge calibrated";
    dialogCopy.textContent =
      "You followed both projection rays and traced the L-shaped blueprint across the wall.";
    dialogInstructions.innerHTML =
      "<li>Both calibration phases are complete.</li><li>Restart Phase 2 to practice the hinge trace again.</li>";
    dialogAction.textContent = "Replay Phase 2";
  }
  overlay.hidden = false;
  setStatus(`Blueprint complete. Phase ${currentPhase().number} cleared!`);
}

function showTutorial() {
  const phase = currentPhase();
  state.tutorialLocked = false;
  state.active = false;
  state.won = false;
  state.previousSample = null;
  state.activations = 0;
  state.beltReversed = false;
  state.pointer = { ...phase.inputPath[0] };
  state.coverage = phase.inputPath.slice(1).map(() => new Uint8Array(COVERAGE_SAMPLES));
  state.trace = [];
  state.traceBreak = false;
  document.title = `Amber Pantograph — ${phase.name}`;
  phaseTag.textContent = `PHASE 0${phase.number} · ${phase.name.toUpperCase()}`;
  dialogEyebrow.textContent = `PHASE 0${phase.number} · CALIBRATION`;
  dialogTitle.textContent = phase.name;
  dialogCopy.textContent = phase.number === 1
    ? "Learn the two-node amber pantograph. Trace the miniature straight line and watch the pivot project it onto the giant wall."
    : "Calibrate the two-node hinge by tracing an L-shaped blueprint. Follow the two faint projection rays and keep the wall stylus inside their wide tolerance.";
  dialogInstructions.innerHTML = phase.number === 1
    ? "<li><strong>Mouse:</strong> click and drag along the blueprint line.</li><li><strong>Keyboard:</strong> hold Space and use the arrow keys.</li><li>No resin drips are active in this introductory cavern.</li>"
    : "<li><strong>Mouse:</strong> click and drag around both sides of the L.</li><li><strong>Keyboard:</strong> hold Space and use the arrow keys.</li><li>The wide tolerance helps you stay inside the faint wall projection rays.</li>";
  dialogAction.textContent = "Lock tutorial & begin";
  overlay.hidden = false;
  setStatus(`${phase.name} ready. Lock in when you are ready to trace.`);
}

function lockTutorial() {
  state.tutorialLocked = true;
  overlay.hidden = true;
  canvas.focus();
  setStatus(state.phaseIndex === 0
    ? "Tutorial locked. Trace the straight blueprint line onto the wall."
    : "Hinge locked. Follow both L-shaped projection rays across the wall.");
}

function handleDialogAction() {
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
  state.pointer = {
    x: clamp(point.x, BLUEPRINT_BOUNDS.left, BLUEPRINT_BOUNDS.right),
    y: clamp(point.y, BLUEPRINT_BOUNDS.top, BLUEPRINT_BOUNDS.bottom),
  };
  if (state.active) samplePointer();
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
  const path = phase.inputPath;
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

  label("MINIATURE BLUEPRINT", 74, 235, "#b4d7dc", 15);
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(136, 213, 229, 0.12)";
  context.lineWidth = phase.inputTolerance * 2;
  drawPolyline(path);
  context.stroke();
  context.restore();

  context.save();
  context.setLineDash([7, 8]);
  context.strokeStyle = "rgba(136, 213, 229, 0.78)";
  context.lineWidth = 4;
  drawPolyline(path);
  context.stroke();
  context.restore();

  path.forEach((point, index) => {
    context.fillStyle = index === 1 && path.length > 2 ? "#f3bd61" : "#c3edf0";
    context.beginPath();
    context.arc(point.x, point.y, index === 1 && path.length > 2 ? 6 : 7, 0, Math.PI * 2);
    context.fill();
  });
  label(
    phase.number === 1 ? "TRACE THIS LINE" : "FOLLOW BOTH L-SEGMENTS",
    74,
    496,
    "#88b9c0",
    12,
  );
}

function drawWall() {
  const phase = currentPhase();
  const path = phase.inputPath.map(project);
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

  label("GIANT WALL", 672, 235, "#f1d49b", 15);
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(255, 219, 143, 0.09)";
  context.lineWidth = phase.wallTolerance * 2;
  drawPolyline(path);
  context.stroke();
  context.setLineDash([8, 9]);
  context.strokeStyle = "rgba(255, 219, 143, 0.64)";
  context.lineWidth = 4;
  drawPolyline(path);
  context.stroke();
  context.restore();

  context.fillStyle = "rgba(255, 219, 143, 0.84)";
  for (const point of path) {
    context.beginPath();
    context.arc(point.x, point.y, 7, 0, Math.PI * 2);
    context.fill();
  }
  label(
    phase.number === 1 ? "PROJECTED BLUEPRINT" : "FAINT RAYS · KEEP STYLUS INSIDE",
    672,
    496,
    "#d8c28f",
    11,
  );

  if (state.trace.length > 0) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowColor = "#ffbd4d";
    context.shadowBlur = 17;
    context.strokeStyle = "#ffbf58";
    context.lineWidth = 8;
    context.beginPath();
    context.moveTo(state.trace[0].x, state.trace[0].y);
    for (let index = 1; index < state.trace.length; index += 1) {
      if (state.trace[index].breakBefore) {
        context.moveTo(state.trace[index].x, state.trace[index].y);
      } else {
        context.lineTo(state.trace[index].x, state.trace[index].y);
      }
    }
    context.stroke();
    if (state.trace.length === 1) {
      context.fillStyle = "#ffe0a0";
      context.beginPath();
      context.arc(state.trace[0].x, state.trace[0].y, 5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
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
  const output = project(state.pointer);
  const phase = currentPhase();
  context.save();
  context.lineCap = "round";
  context.shadowColor = "rgba(255, 190, 82, 0.7)";
  context.shadowBlur = 10;
  context.strokeStyle = "rgba(230, 171, 75, 0.78)";
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(PIVOT_X, PIVOT_Y);
  context.lineTo(state.pointer.x, state.pointer.y);
  context.moveTo(PIVOT_X, PIVOT_Y);
  context.lineTo(output.x, output.y);
  context.stroke();
  context.restore();

  if (phase.number === 2) {
    context.fillStyle = "rgba(255, 224, 155, 0.12)";
    context.beginPath();
    context.arc(output.x, output.y, phase.wallTolerance, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(255, 224, 155, 0.55)";
    context.lineWidth = 2;
    context.setLineDash([4, 5]);
    context.beginPath();
    context.arc(output.x, output.y, phase.wallTolerance, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }

  context.fillStyle = "#f4bd61";
  context.beginPath();
  context.arc(PIVOT_X, PIVOT_Y, 16, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#513512";
  context.beginPath();
  context.arc(PIVOT_X, PIVOT_Y, 6, 0, Math.PI * 2);
  context.fill();

  node(state.pointer.x, state.pointer.y, "#96e2e8", state.active ? 12 : 10);
  node(output.x, output.y, "#ffe09b", state.active ? 13 : 11);
  label(phase.number === 2 ? "HINGE PIVOT" : "FIXED PIVOT", PIVOT_X - 43, 405, "#efd49c", 11);
  label("2-NODE LINKAGE · 2×", 446, 286, "#d9c18f", 11);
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

function drawConveyor() {
  const x = 778;
  const y = 595;
  const width = 342;
  const direction = state.beltReversed ? -1 : 1;
  context.fillStyle = "rgba(12, 19, 18, 0.76)";
  context.strokeStyle = "rgba(230, 186, 105, 0.44)";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(x, y, width, 46, 8);
  context.fill();
  context.stroke();

  context.strokeStyle = "rgba(177, 151, 103, 0.38)";
  context.lineWidth = 3;
  for (let tick = 0; tick < 8; tick += 1) {
    const tickX = x + 16 + tick * 43;
    context.beginPath();
    context.moveTo(tickX, y + 8);
    context.lineTo(tickX, y + 38);
    context.stroke();
  }

  context.fillStyle = "#f3bd61";
  context.beginPath();
  const centerX = x + width / 2;
  const centerY = y + 23;
  context.moveTo(centerX + direction * 24, centerY);
  context.lineTo(centerX - direction * 9, centerY - 13);
  context.lineTo(centerX - direction * 9, centerY + 13);
  context.closePath();
  context.fill();
  label(`IDLE BELT · ${state.beltReversed ? "←" : "→"}`, x + 8, y - 11, "#d6bc85", 11);
}

function drawHud() {
  context.fillStyle = "rgba(8, 15, 15, 0.56)";
  context.beginPath();
  context.roundRect(54, 40, 336, 80, 10);
  context.fill();
  const phase = currentPhase();
  label(`PHASE 0${phase.number} / ${phase.name.toUpperCase()}`, 72, 68, "#f4bd61", 12);
  context.fillStyle = "#f4eee2";
  context.font = '700 22px "Manrope", "Segoe UI", sans-serif';
  context.fillText(
    state.won ? "TRACE COMPLETE" : phase.number === 1 ? "TRACE THE WALL LINE" : "TRACE THE L-SHAPE",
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
    state.tutorialLocked
      ? `ACTIVATIONS ${state.activations} · BELT FLIP IN ${next}`
      : "BELT FLIPS EVERY 3 ACTIVATIONS",
    782,
    117,
    "#c4d0c4",
    10,
  );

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
        : "Keep the stylus inside the faint rays · trace both segments · R restarts",
    72,
    642,
  );
}

function render() {
  drawBackground();
  drawBlueprint();
  drawWall();
  drawLinkage();
  drawConveyor();
  drawHud();
  window.requestAnimationFrame(render);
}

canvas.addEventListener("pointerdown", (event) => {
  if (!state.tutorialLocked || state.won) return;
  const point = toCanvasPoint(event);
  if (point.x < 440 && point.y > 190 && point.y < 535) {
    canvas.setPointerCapture(event.pointerId);
    beginActivation();
    movePointer(point);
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

  if (!state.tutorialLocked || state.won) return;
  const moves = {
    ArrowLeft: [-5, 0],
    ArrowRight: [5, 0],
    ArrowUp: [0, -5],
    ArrowDown: [0, 5],
  };

  if (event.code === "Space") {
    event.preventDefault();
    if (!event.repeat) beginActivation();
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
restartButton.addEventListener("click", showTutorial);

showTutorial();
render();
