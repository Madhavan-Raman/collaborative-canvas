export let strokes = [];
let currentStroke = null;

export function startStroke(x, y, options) {
  currentStroke = {
    id: crypto.randomUUID(),
    ...options,
    points: [{ x, y }]
  };
  return currentStroke;
}

export function addPoint(x, y) {
  if (!currentStroke) return;
  currentStroke.points.push({ x, y });
}

export function endStroke() {
  const s = currentStroke;
  currentStroke = null;
  return s;
}

export function drawStroke(ctx, stroke) {
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = "round";

  ctx.beginPath();
  stroke.points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
}

export function redraw(ctx, canvas) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  strokes.forEach(s => drawStroke(ctx, s));
}
