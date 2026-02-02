class DrawingState {
  constructor() {
    this.strokes = [];
    this.undone = [];
  }

  addStroke(stroke) {
    this.strokes.push(stroke);
    this.undone = [];
  }

  undo() {
    const s = this.strokes.pop();
    if (s) this.undone.push(s);
    return s;
  }

  redo() {
    const s = this.undone.pop();
    if (s) this.strokes.push(s);
    return s;
  }
}

module.exports = new DrawingState();
