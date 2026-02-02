import { strokes, redraw } from "./canvas.js";

export const socket = io();

export function setupSocket(ctx, canvas) {

  socket.on("SYNC_STATE", data => {
    strokes.length = 0;
    strokes.push(...data);
    redraw(ctx, canvas);
  });

  socket.on("DRAW_START", stroke => {
    strokes.push(stroke);
    redraw(ctx, canvas);
  });

  socket.on("DRAW_POINT", data => {
    const s = strokes.find(st => st.id === data.id);
    if (!s) return;

    s.points.push({ x: data.x, y: data.y });
    redraw(ctx, canvas);
  });

  socket.on("DRAW_END", stroke => {
    const i = strokes.findIndex(s => s.id === stroke.id);
    if (i !== -1) strokes[i] = stroke;
    redraw(ctx, canvas);
  });

  socket.on("UNDO", () => {
    strokes.pop();
    redraw(ctx, canvas);
  });
}
