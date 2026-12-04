"use strict";

function setupNavigation() {
  const button = document.querySelector(".menu-button");
  const nav = document.querySelector("#site-nav");
  const smallScreen = window.matchMedia("(max-width: 640px)");

  function setMenu(open) {
    button.setAttribute("aria-expanded", String(open));
    nav.dataset.open = String(open);
  }

  function updateViewport() {
    button.hidden = !smallScreen.matches;
    setMenu(!smallScreen.matches ? true : false);
  }

  button.addEventListener("click", () => setMenu(button.getAttribute("aria-expanded") === "false"));
  nav.addEventListener("click", event => {
    if (event.target.closest("a") && smallScreen.matches) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && smallScreen.matches && nav.dataset.open === "true") {
      setMenu(false);
      button.focus();
    }
  });
  smallScreen.addEventListener("change", updateViewport);
  updateViewport();
}

function setupModuleGallery() {
  const tabs = document.querySelectorAll(".module-tab");
  const image = document.querySelector("#screen-image");
  const description = document.querySelector("#screen-description");
  const openBtn = document.querySelector("#screen-open");
  const expandBtn = document.querySelector("#screen-expand");
  const dialog = document.querySelector("#screen-dialog");
  const dialogImg = document.querySelector("#dialog-image");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogClose = document.querySelector("#dialog-close");
  let selected = document.querySelector(".module-tab.active");
  let lastTrigger = expandBtn;

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      if (tab === selected) return;
      if (selected) {
        selected.classList.remove("active");
        selected.setAttribute("aria-pressed", "false");
      }
      selected = tab;
      tab.classList.add("active");
      tab.setAttribute("aria-pressed", "true");

      const title = tab.dataset.title;
      const src = tab.dataset.screen;
      const alt = "SmartFlow Desktop — " + title + " workspace";
      image.src = src;
      image.alt = alt;
      description.textContent = tab.dataset.desc;
      openBtn.setAttribute("aria-label", "Inspect full-size " + title + " screenshot");
      dialogImg.src = src;
      dialogImg.alt = alt;
      dialogTitle.textContent = title;
    });
  }

  function openLightbox(trigger) {
    lastTrigger = trigger;
    if (typeof dialog.showModal === "function") dialog.showModal();
  }

  openBtn.addEventListener("click", () => openLightbox(openBtn));
  expandBtn.addEventListener("click", () => openLightbox(expandBtn));
  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (lastTrigger) lastTrigger.focus();
  });
}

function setupInstallHelpers() {
  const copyBtn = document.querySelector("#copy-link-btn");
  const installerLink = document.querySelector("#installer-link");
  const feedback = document.querySelector("#copy-feedback");
  if (!copyBtn || !installerLink || !feedback) return;

  copyBtn.addEventListener("click", async () => {
    const url = installerLink.href;
    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }
    feedback.hidden = false;
    feedback.textContent = copied
      ? "Copied installer link for your Windows 11 PC."
      : "Installer link: " + url;
  });

  const troubleshooting = document.querySelector("#troubleshooting");
  const openTroubleshooting = () => {
    if (window.location.hash === "#troubleshooting") troubleshooting.open = true;
  };
  window.addEventListener("hashchange", openTroubleshooting);
  openTroubleshooting();
}

function measurePath(coordinates) {
  const points = coordinates.filter(([x, y], i) =>
    i === 0 || x !== coordinates[i - 1][0] || y !== coordinates[i - 1][1]);
  const distanceAt = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [x, y] = points[i];
    const [px, py] = points[i - 1];
    distanceAt.push(distanceAt[i - 1] + Math.hypot(x - px, y - py));
  }
  return { points, distanceAt, length: distanceAt.at(-1) };
}

function positionOnPath(path, distance) {
  const clamped = Math.max(0, Math.min(path.length, distance));
  const endIndex = path.distanceAt.findIndex((value, i) => i > 0 && value >= clamped);
  const i = endIndex === -1 ? path.points.length - 1 : endIndex;
  const [ax, ay] = path.points[i - 1];
  const [bx, by] = path.points[i];
  const span = path.distanceAt[i] - path.distanceAt[i - 1] || 1;
  const fraction = (clamped - path.distanceAt[i - 1]) / span;
  return {
    point: [ax + (bx - ax) * fraction, ay + (by - ay) * fraction],
    heading: Math.atan2(ay - by, bx - ax),
  };
}

function matchingDistance(from, to) {
  let matching = 0;
  const count = Math.min(from.points.length, to.points.length);
  while (matching < count) {
    const [x, y] = from.points[matching];
    const [ox, oy] = to.points[matching];
    if (x !== ox || y !== oy) break;
    matching += 1;
  }
  return from.distanceAt[Math.max(0, matching - 1)];
}

function buildAmbientCorridors(data) {
  const corridors = [];
  const laneSamples = [
    [[325, 22], [266, 4.2], [9, 3.3], [-9, 0.5], [-217, 12.2], [-309, 17.9]],
    [[-309, 11.3], [-217, 5.6], [-9, -2.8], [9, -3.3], [266, -2.4], [326, 15.5]],
    [[4.1, 8.7], [8.7, 58], [10.4, 123], [12, 233], [13.1, 318]],
    [[5.4, 233], [3.8, 123], [2.1, 58.6], [0.2, -9], [-0.3, -153], [-0.1, -235]],
    [[-211, 80], [-3, 64.7], [-2.5, 71.2], [-211, 86.6]],
    [[-2, 117], [-208, 124], [-226, 126], [-265, 134], [-275, 212]],
    [[328, 34], [219, 205], [223, 212], [364, 209]],
  ];
  for (const pts of laneSamples) {
    corridors.push(measurePath(pts));
  }
  return corridors;
}

const VEHICLE_CLASSES = [
  { kind: "car", len: 12.5, wid: 5.6, color: "#f2a93b", light: "rgba(242, 169, 59, 0.16)" },
  { kind: "tricycle", len: 8.8, wid: 5.4, color: "#f3ede2", light: "rgba(243, 237, 226, 0.13)" },
  { kind: "motorcycle", len: 6.4, wid: 2.6, color: "#f6cf78", light: "rgba(246, 207, 120, 0.16)" },
  { kind: "bus", len: 21.5, wid: 6.8, color: "#3dc985", light: "rgba(61, 201, 133, 0.15)" },
  { kind: "truck", len: 18.0, wid: 6.6, color: "#e5894b", light: "rgba(229, 137, 75, 0.14)" },
];

function setupRoutePreview(data) {
  const canvas = document.querySelector("#route-map");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const base = document.createElement("canvas");
  const background = base.getContext("2d", { alpha: false });
  if (!background) return;

  const hero = document.querySelector(".hero");
  const layout = hero.querySelector(".hero-layout");
  const frame = canvas.parentElement;
  const still = document.querySelector("#route-still");
  const roadStatus = document.querySelector("#road-status");
  const routeSummary = document.querySelector("#route-summary");
  const routeDesc = document.querySelector("#route-description");
  const signalModeLabel = document.querySelector("#signal-mode-label");
  const signalPhaseText = document.querySelector("#signal-phase-text");
  const toggleRoad = document.querySelector("#road-toggle");
  const heroClosureCta = document.querySelector("#hero-closure-cta");
  const toggleSignal = document.querySelector("#signal-toggle");
  const motionBtn = document.querySelector("#route-motion");
  const mapActions = document.querySelector("#map-actions");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const direct = measurePath(data.routes.direct);
  const detour = measurePath(data.routes.detour);
  const closure = measurePath(data.closedRoadShape);
  const sharedStart = matchingDistance(direct, detour);
  const sharedEnd = matchingDistance(
    measurePath([...direct.points].reverse()),
    measurePath([...detour.points].reverse()),
  );
  const ambientCorridors = buildAmbientCorridors(data);

  const junctionStopDirect = 212;
  const routeSpeed = 42;

  let activeRoute = direct;
  let rlEnabled = true;
  let paused = false;
  let visible = true;
  let animationFrame = null;
  let previousTime = null;
  let reveal = 1;

  // Signal state machine at study junction (0, 0)
  // phases: "ns-green", "ns-yellow", "ew-green", "ew-yellow"
  let phase = "ns-green";
  let phaseTimer = 14;

  function phaseDuration(nextPhase) {
    if (nextPhase === "ns-yellow" || nextPhase === "ew-yellow") return 2.5;
    if (!rlEnabled) return 14;
    if (activeRoute === detour) {
      return nextPhase === "ns-green" ? 18 : 9;
    }
    return nextPhase === "ew-green" ? 16 : 12;
  }

  const routeVehicles = [
    { route: direct, distance: 42, spec: VEHICLE_CLASSES[0], speed: routeSpeed, braking: false },
    { route: direct, distance: 128, spec: VEHICLE_CLASSES[3], speed: routeSpeed * 0.88, braking: false },
    { route: direct, distance: 262, spec: VEHICLE_CLASSES[1], speed: routeSpeed * 0.95, braking: false },
    { route: direct, distance: 396, spec: VEHICLE_CLASSES[4], speed: routeSpeed * 0.85, braking: false },
  ];

  const ambientVehicles = ambientCorridors.flatMap((corridor, idx) => [
    {
      corridorIndex: idx,
      corridor,
      distance: (corridor.length * 0.24) % corridor.length,
      spec: VEHICLE_CLASSES[idx % VEHICLE_CLASSES.length],
      speed: 26 + (idx % 3) * 7,
      opacity: 0.72,
    },
    {
      corridorIndex: idx,
      corridor,
      distance: (corridor.length * 0.68) % corridor.length,
      spec: VEHICLE_CLASSES[(idx + 2) % VEHICLE_CLASSES.length],
      speed: 29 + (idx % 2) * 8,
      opacity: 0.62,
    },
  ]);

  let nextRouteSpawn = 2.4;
  let nextClassIdx = 0;
  let width = 0;
  let height = 0;
  let scale = 1;
  let junctionX = 0;
  let junctionY = 0;

  function project([x, y]) {
    return [junctionX + x * scale, junctionY - y * scale];
  }

  function drawPath(target, points, loop = false) {
    const [sx, sy] = project(points[0]);
    target.moveTo(sx, sy);
    for (const pt of points.slice(1)) target.lineTo(...project(pt));
    if (loop) target.closePath();
  }

  function fillPolygons(target, polygons, fill, outline) {
    target.beginPath();
    for (const polygon of polygons) drawPath(target, polygon, true);
    target.fillStyle = fill;
    target.fill();
    if (outline) {
      target.strokeStyle = outline;
      target.lineWidth = 1;
      target.stroke();
    }
  }

  function drawStreetLabel(text, point, rotation = 0, color = "#b5aea3") {
    background.save();
    background.translate(...project(point));
    background.rotate(rotation);
    background.font = '500 11px "Hanken Grotesk", system-ui, sans-serif';
    background.textAlign = "center";
    background.textBaseline = "middle";
    background.lineJoin = "round";
    background.lineWidth = 4;
    background.strokeStyle = "#121110";
    background.strokeText(text, 0, 0);
    background.fillStyle = color;
    background.fillText(text, 0, 0);
    background.restore();
  }

  function drawScaleRuler() {
    const rx = width - 48;
    const ry = 104;
    const len = scale * 50;
    background.beginPath();
    background.moveTo(rx - len, ry - 4);
    background.lineTo(rx - len, ry);
    background.lineTo(rx, ry);
    background.lineTo(rx, ry - 4);
    background.strokeStyle = "rgba(243, 237, 226, 0.5)";
    background.lineWidth = 1;
    background.stroke();
    background.font = '500 11px "Chivo Mono", monospace';
    background.fillStyle = "rgba(243, 237, 226, 0.78)";
    background.textAlign = "right";
    background.fillText("50 m", rx, ry - 8);
  }

  function drawBase() {
    background.fillStyle = "#121110";
    background.fillRect(0, 0, width, height);

    const glow = background.createRadialGradient(
      width * 0.67, height * 0.41, 24, width * 0.67, height * 0.41, width * 0.62,
    );
    glow.addColorStop(0, "#1f1b17");
    glow.addColorStop(1, "#121110");
    background.fillStyle = glow;
    background.fillRect(0, 0, width, height);

    // Subtle survey coordinate grid
    const spacing = 36 * scale;
    const [ox, oy] = project([0, 0]);
    background.beginPath();
    for (let x = ((ox % spacing) + spacing) % spacing; x < width; x += spacing) {
      background.moveTo(x, 0);
      background.lineTo(x, height);
    }
    for (let y = ((oy % spacing) + spacing) % spacing; y < height; y += spacing) {
      background.moveTo(0, y);
      background.lineTo(width, y);
    }
    background.strokeStyle = "rgba(243, 237, 226, 0.05)";
    background.lineWidth = 1;
    background.stroke();

    fillPolygons(background, data.plazas, "#1b1815", "#2c2722");
    fillPolygons(background, data.buildings, "#221e1a", "#3d3730");
    fillPolygons(background, data.lanePolygons, "#2e2a25", "#4a433b");
    fillPolygons(background, data.junctions, "#2e2a25", "#2e2a25");

    background.beginPath();
    for (const line of data.centreLines) drawPath(background, line);
    background.strokeStyle = "rgba(242, 169, 59, 0.58)";
    background.lineWidth = 1.1;
    background.stroke();

    background.beginPath();
    for (const line of data.laneDividers) drawPath(background, line);
    background.strokeStyle = "rgba(243, 237, 226, 0.28)";
    background.setLineDash([3 * scale, 4.5 * scale]);
    background.stroke();
    background.setLineDash([]);

    fillPolygons(background, data.crossings, "rgba(243, 237, 226, 0.34)");

    drawStreetLabel("Tagum Public Market", [-112, -76], 0, "#d8d0c4");
    drawStreetLabel("Capitol Circumferential Rd", [-114, 28], -0.055, "#b5aea3");
    drawStreetLabel("Dalisay Gante Rd", [28, -104], -Math.PI / 2, "#b5aea3");

    if (width >= 640) drawScaleRuler();
  }

  function drawRoute(path, fraction, color, dashed = false) {
    if (fraction <= 0) return;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    drawPath(ctx, path.points);
    if (dashed) {
      ctx.setLineDash([6, 6]);
    } else if (fraction < 1) {
      ctx.setLineDash([path.length * scale * fraction, path.length * scale]);
    }
    if (!dashed) {
      ctx.lineWidth = 8;
      ctx.strokeStyle = "rgba(61, 201, 133, 0.16)";
      ctx.stroke();
    }
    ctx.lineWidth = dashed ? 1.6 : 2.8;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  function drawRoadBlock() {
    ctx.save();
    ctx.beginPath();
    for (const polygon of data.closedRoadLanes) drawPath(ctx, polygon, true);
    ctx.clip();
    ctx.fillStyle = "rgba(130, 38, 30, 0.45)";
    ctx.fillRect(0, 0, width, height);
    ctx.beginPath();
    for (let x = -height; x < width; x += 10) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
    }
    ctx.strokeStyle = "#e35342";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    const { point } = positionOnPath(closure, closure.length * 0.48);
    const [x, y] = project(point);
    drawAnchoredCallout(x, y - 42, x, y - 6, "Road closed", "#ff9487");
  }

  function drawAnchoredCallout(lx, ly, ax, ay, text, accent) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(lx, ly + 8);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ax, ay, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.font = '500 11.5px "Chivo Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(18, 17, 16, 0.94)";
    ctx.strokeText(text, lx, ly + 4);
    ctx.fillStyle = accent;
    ctx.fillText(text, lx, ly + 4);
    ctx.restore();
  }

  function drawSignalJunction() {
    const nsColor = phase === "ns-green" ? "#3dc985" : phase === "ns-yellow" ? "#f2a93b" : "#e35342";
    const ewColor = phase === "ew-green" ? "#3dc985" : phase === "ew-yellow" ? "#f2a93b" : "#e35342";

    const arms = [
      { pts: [[-5, -9.2], [7, -9]], color: nsColor },
      { pts: [[-5, 9.2], [7, 8.8]], color: nsColor },
      { pts: [[-9.2, -5.8], [-8.8, 6.8]], color: ewColor },
      { pts: [[9.0, -6.2], [9.0, 6.4]], color: ewColor },
    ];
    for (const arm of arms) {
      ctx.beginPath();
      const [ax, ay] = project(arm.pts[0]);
      const [bx, by] = project(arm.pts[1]);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = arm.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    const [jx, jy] = project([0, 0]);
    ctx.beginPath();
    ctx.arc(jx, jy, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = phase.startsWith("ns") ? nsColor : ewColor;
    ctx.fill();

    const phaseLabel = phase === "ns-green"
      ? "Signal: N–S Green"
      : phase === "ew-green"
        ? "Signal: E–W Green"
        : "Signal: Clear";
    const labelOffsetX = width < 1040 ? -62 : 68;
    drawAnchoredCallout(jx + labelOffsetX, jy + 32, jx + (width < 1040 ? -6 : 6), jy + 6, phaseLabel, "#f3ede2");
  }

  function drawVehicle(point, heading, spec, alpha, braking) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(...project(point));
    ctx.rotate(heading);

    const w = (spec.len * Math.max(0.75, scale * 0.72));
    const h = (spec.wid * Math.max(0.75, scale * 0.72));

    // Subtle headlight cone onto dark asphalt
    const beam = ctx.createLinearGradient(w * 0.4, 0, w * 2.2, 0);
    beam.addColorStop(0, spec.light);
    beam.addColorStop(1, "rgba(18, 17, 16, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(w * 0.45, -h * 0.45);
    ctx.lineTo(w * 2.25, -h * 1.15);
    ctx.lineTo(w * 2.25, h * 1.15);
    ctx.lineTo(w * 0.45, h * 0.45);
    ctx.closePath();
    ctx.fill();

    // Vehicle body silhouette
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, Math.min(2.2, h * 0.4));
    ctx.fillStyle = spec.color;
    ctx.strokeStyle = "#121110";
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();

    // Tricycle sidecar accent or bus windshield bar
    ctx.fillStyle = "rgba(18, 17, 16, 0.62)";
    if (spec.kind === "bus" || spec.kind === "truck") {
      ctx.fillRect(w * 0.16, -h * 0.36, w * 0.2, h * 0.72);
    } else if (spec.kind === "tricycle") {
      ctx.fillRect(-w * 0.15, h * 0.12, w * 0.42, h * 0.28);
    } else {
      ctx.fillRect(w * 0.08, -h * 0.36, w * 0.2, h * 0.72);
    }

    if (braking) {
      ctx.fillStyle = "#e35342";
      ctx.fillRect(-w * 0.56, -h * 0.45, 2.2, h * 0.9);
    }
    ctx.restore();
  }

  function drawEndpoint(point, letter, filled) {
    const [x, y] = project(point);
    ctx.beginPath();
    ctx.arc(x, y, 10.5, 0, Math.PI * 2);
    ctx.fillStyle = filled ? "#3dc985" : "#181512";
    ctx.strokeStyle = "#3dc985";
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = filled ? "#121110" : "#f3ede2";
    ctx.font = '600 11.5px "Chivo Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, x, y + 0.5);
  }

  function paint() {
    if (!width || !height) return;
    ctx.drawImage(base, 0, 0, width, height);

    // Background multi-class traffic along open lanes
    for (const av of ambientVehicles) {
      if (activeRoute === detour && av.corridorIndex === 0) continue;
      const { point, heading } = positionOnPath(av.corridor, av.distance);
      drawVehicle(point, heading, av.spec, av.opacity, false);
    }

    if (activeRoute === detour) {
      drawRoute(direct, 1, "rgba(181, 174, 163, 0.32)", true);
      drawRoadBlock();
      const [dx, dy] = project(detour.points[Math.floor(detour.points.length * 0.46)]);
      drawAnchoredCallout(dx + 6, dy - 26, dx, dy, "Detour +130 m", "#72e6a8");
    }

    drawRoute(activeRoute, reveal, "#3dc985");
    drawSignalJunction();

    for (const vehicle of routeVehicles) {
      const { point, heading } = positionOnPath(vehicle.route, vehicle.distance);
      drawVehicle(point, heading, vehicle.spec, 0.95, vehicle.braking);
    }

    drawEndpoint(direct.points[0], "A", true);
    drawEndpoint(direct.points.at(-1), "B", false);
  }

  function resize() {
    width = frame.clientWidth;
    height = frame.clientHeight;
    if (!width || !height) return;
    const compact = width <= 1040;
    const baseSpanX = compact ? 520 : 590;
    const baseSpanY = compact ? 480 : 415;
    scale = Math.min(width / baseSpanX, height / baseSpanY);
    // Frame the study junction to the right and let its west approach extend into the headline.
    junctionX = compact ? width * 0.56 + 88 * scale : layout.offsetLeft + layout.clientWidth * 0.66;
    junctionY = compact ? height * 0.50 - 32 * scale : height * 0.39;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = base.width = Math.round(width * dpr);
    canvas.height = base.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    background.setTransform(base.width / width, 0, 0, base.height / height, 0, 0);
    drawBase();
    paint();
  }

  function updateSignalReadout() {
    const secs = Math.max(1, Math.ceil(phaseTimer));
    const name = phase === "ns-green"
      ? "N–S Green"
      : phase === "ew-green"
        ? "E–W Green"
        : "Clearing";
    signalPhaseText.textContent = name + " · " + secs + "\u00a0s";
    signalModeLabel.textContent = rlEnabled ? "RL signal timing" : "Fixed-time cycle";
  }

  function updateClosureUI(closed) {
    hero.dataset.closed = String(closed);
    roadStatus.textContent = closed ? "Road closed" : "Road open";
    toggleRoad.textContent = closed ? "Reopen Rd" : "Close Rd";
    if (heroClosureCta) {
      heroClosureCta.textContent = closed ? "Reopen Capitol Rd" : "Simulate road closure";
    }
    const distance = Math.round(activeRoute.length / 10) * 10;
    routeSummary.textContent = (closed ? "Detour · " : "Direct route · ") + distance + "\u00a0m";
    routeDesc.textContent = closed
      ? "Traffic diverts across side streets around Capitol Circumferential Rd closure."
      : "Live vehicles streaming through Capitol Circumferential × Dalisay Gante junction.";
  }

  function stepSignal(elapsed) {
    phaseTimer -= elapsed;
    if (phaseTimer <= 0) {
      const order = ["ns-green", "ns-yellow", "ew-green", "ew-yellow"];
      phase = order[(order.indexOf(phase) + 1) % order.length];
      phaseTimer = phaseDuration(phase);
    }
    updateSignalReadout();
  }

  function shouldAnimate() {
    return visible && !document.hidden && !paused && !reducedMotion.matches;
  }

  function updateAnimation() {
    if (shouldAnimate()) {
      if (animationFrame === null) animationFrame = requestAnimationFrame(tick);
    } else if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
      previousTime = null;
    }
  }

  function tick(time) {
    animationFrame = null;
    if (!shouldAnimate()) {
      previousTime = null;
      return;
    }
    const elapsed = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.06);
    previousTime = time;
    reveal = Math.min(1, reveal + elapsed / 0.55);

    stepSignal(elapsed);

    for (const av of ambientVehicles) {
      av.distance = (av.distance + elapsed * av.speed) % av.corridor.length;
    }

    for (const v of routeVehicles) {
      const stopZone = v.distance > junctionStopDirect - 28 && v.distance < junctionStopDirect - 3;
      const redForDirect = phase === "ew-green" || phase === "ew-yellow";
      const redForDetour = phase === "ew-green" || phase === "ew-yellow";
      const mustYield = stopZone && (v.route === direct ? redForDirect : redForDetour);
      v.braking = mustYield;
      if (!mustYield) {
        v.distance += elapsed * v.speed;
      }
    }

    for (let i = routeVehicles.length - 1; i >= 0; i -= 1) {
      if (routeVehicles[i].distance >= routeVehicles[i].route.length) {
        routeVehicles.splice(i, 1);
      }
    }

    nextRouteSpawn -= elapsed;
    if (nextRouteSpawn <= 0 && routeVehicles.length < 7) {
      nextClassIdx = (nextClassIdx + 1) % VEHICLE_CLASSES.length;
      routeVehicles.push({
        route: activeRoute,
        distance: 0,
        spec: VEHICLE_CLASSES[nextClassIdx],
        speed: routeSpeed * (0.86 + (nextClassIdx % 3) * 0.08),
        braking: false,
      });
      nextRouteSpawn = 2.6;
    }

    paint();
    updateAnimation();
  }

  function handleClosureToggle() {
    const closed = activeRoute === direct;
    activeRoute = closed ? detour : direct;
    if (closed) {
      for (let i = routeVehicles.length - 1; i >= 0; i -= 1) {
        const v = routeVehicles[i];
        if (v.route === direct) {
          if (v.distance <= sharedStart) {
            v.route = detour;
          } else if (v.distance < direct.length - sharedEnd) {
            routeVehicles.splice(i, 1);
          }
        }
      }
    }
    reveal = shouldAnimate() ? 0 : 1;
    updateClosureUI(closed);
    paint();
  }

  toggleRoad.addEventListener("click", handleClosureToggle);
  if (heroClosureCta) heroClosureCta.addEventListener("click", handleClosureToggle);

  toggleSignal.addEventListener("click", () => {
    rlEnabled = !rlEnabled;
    toggleSignal.setAttribute("aria-pressed", String(rlEnabled));
    toggleSignal.textContent = rlEnabled ? "RL Signal: On" : "Fixed Cycle";
    phaseTimer = Math.min(phaseTimer, phaseDuration(phase));
    updateSignalReadout();
    paint();
  });

  motionBtn.addEventListener("click", () => {
    paused = !paused;
    motionBtn.setAttribute("aria-pressed", String(paused));
    motionBtn.textContent = paused ? "Resume Flow" : "Pause Flow";
    reveal = 1;
    paint();
    updateAnimation();
  });

  function applyMotionPreference() {
    motionBtn.hidden = reducedMotion.matches;
    reveal = 1;
    paint();
    updateAnimation();
  }

  updateClosureUI(false);
  updateSignalReadout();
  canvas.hidden = false;
  still.hidden = true;
  mapActions.hidden = false;
  resize();

  new ResizeObserver(resize).observe(frame);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(hero);
  document.fonts.ready.then(resize);
  document.addEventListener("visibilitychange", updateAnimation);
  reducedMotion.addEventListener("change", applyMotionPreference);
  applyMotionPreference();
}

setupNavigation();
setupModuleGallery();
setupInstallHelpers();
if (typeof siteAPreview !== "undefined") setupRoutePreview(siteAPreview);
