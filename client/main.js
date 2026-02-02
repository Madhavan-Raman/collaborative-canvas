import { io } from "https://cdn.socket.io/4.7.2/socket.io.esm.min.js";

const socket = io();

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

ctx.lineCap = "round";

let isDrawing = false;
let strokes = [];
let redoStack = [];
let currentStroke = null;

let eraserActive = false;

// ---- SOCKET EVENTS ----
socket.on("init", (serverStrokes) => {
  strokes = serverStrokes;
  redraw();
});

socket.on("stroke", (stroke) => {
  strokes.push(stroke);
  drawStroke(stroke);
});

socket.on("clear", () => {
  strokes = [];
  redoStack = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

socket.on("undo", (strokesData) => {
  strokes = strokesData;
  redraw();
});

socket.on("redo", (strokesData) => {
  strokes = strokesData;
  redraw();
});

// ---- DRAWING ----
canvas.addEventListener("mousedown", (e) => {
  isDrawing = true;
  currentStroke = {
    color: eraserActive ? "#ffffff" : ctx.strokeStyle,
    width: ctx.lineWidth,
    points: [{ x: e.offsetX, y: e.offsetY }]
  };
});

canvas.addEventListener("mousemove", (e) => {
  if (!isDrawing || !currentStroke) return;
  currentStroke.points.push({ x: e.offsetX, y: e.offsetY });
  drawStrokeSegment(currentStroke);
});

canvas.addEventListener("mouseup", () => {
  if (!currentStroke) return;

  strokes.push(currentStroke);
  socket.emit("stroke", currentStroke);

  currentStroke = null;
  isDrawing = false;
  redoStack = []; // clear redo after new stroke
});

canvas.addEventListener("mouseleave", () => {
  if (isDrawing && currentStroke) {
    strokes.push(currentStroke);
    socket.emit("stroke", currentStroke);
  }
  isDrawing = false;
  currentStroke = null;
});

// ---- DRAW FUNCTIONS ----
function drawStroke(stroke) {
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.beginPath();
  stroke.points.forEach((p, i) => {
    i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
}

function drawStrokeSegment(stroke) {
  const pts = stroke.points;
  if (pts.length < 2) return;

  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.beginPath();
  ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.stroke();
}

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  strokes.forEach(drawStroke);
}

// ---- TOOLS ----
const colorEl = document.getElementById("color");
if (colorEl)
  colorEl.addEventListener("input", (e) => {
    ctx.strokeStyle = e.target.value;
    eraserActive = false; // disable eraser if color picked
  });

const thicknessEl = document.getElementById("thickness");
if (thicknessEl)
  thicknessEl.addEventListener("input", (e) => {
    ctx.lineWidth = e.target.value;
  });

const clearEl = document.getElementById("clear");
if (clearEl)
  clearEl.addEventListener("click", () => {
    strokes = [];
    redoStack = [];
    socket.emit("clear");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });

// ---- ERASER ----
const eraserEl = document.getElementById("eraser");
if (eraserEl)
  eraserEl.addEventListener("click", () => {
    eraserActive = true;
    ctx.strokeStyle = "#ffffff"; // background color
  });

// ---- UNDO ----
const undoEl = document.getElementById("undo");
if (undoEl)
  undoEl.addEventListener("click", () => {
    if (strokes.length === 0) return;
    const last = strokes.pop();
    redoStack.push(last);
    redraw();
    socket.emit("undo", strokes); // send updated strokes to all
  });

// ---- REDO ----
const redoEl = document.getElementById("redo");
if (redoEl)
  redoEl.addEventListener("click", () => {
    if (redoStack.length === 0) return;
    const redoStroke = redoStack.pop();
    strokes.push(redoStroke);
    drawStroke(redoStroke);
    socket.emit("redo", strokes); // send updated strokes to all
  });
