function publishSketchHeight(id) {
  var canvas = document.querySelector('canvas');
  if (!canvas || window.parent === window) return;
  var height = Math.ceil(canvas.getBoundingClientRect().height);
  if (height < 80) return;
  window.parent.postMessage({ source: 'ripples-sketch', id: id, height: height }, location.origin);
}
