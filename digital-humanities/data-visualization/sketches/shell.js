function publishSketchHeight(id) {
  var canvas = document.querySelector('canvas');
  if (!canvas || window.parent === window) return;
  var height = Math.ceil(canvas.getBoundingClientRect().height);
  if (height < 80) return;
  window.parent.postMessage({ source: 'ripples-sketch', id: id, height: height }, location.origin);
}

var sketchReadySent = false;
function publishSketchReady(id) {
  if (sketchReadySent || window.parent === window) return;
  sketchReadySent = true;
  window.parent.postMessage({ source: 'ripples-sketch', id: id, ready: true }, location.origin);
}

function sketchEventOnCanvas(event) {
  if (!event || !event.target || !event.target.tagName) return true;
  return event.target.tagName === 'CANVAS';
}

function sketchEventPoint(event) {
  if (!event || typeof event.clientX !== 'number' || !isFinite(event.clientX)) {
    return { x: mouseX, y: mouseY };
  }
  var canvas = document.querySelector('canvas');
  if (!canvas || typeof width !== 'number' || !width || typeof height !== 'number' || !height) {
    return { x: mouseX, y: mouseY };
  }
  var rect = canvas.getBoundingClientRect();
  var sx = canvas.scrollWidth / width || 1;
  var sy = canvas.scrollHeight / height || 1;
  return {
    x: (event.clientX - rect.left) / sx,
    y: (event.clientY - rect.top) / sy
  };
}
