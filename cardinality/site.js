// Draws .px elements in the game's bitmap font (font.js) as crisp SVG with the game's 1-pixel outline,
// keeps the words for screen readers, and opens screenshots large.
(function () {
  var G = window.PXFONT, SPACE = 3;
  var COLORS = { white: "#f4f1ff", cream: "#fff3c4", gold: "#ffd23f", lime: "#7ae06b", sky: "#6bb6ff",
    lilac: "#c58aff", magenta: "#ff6bd0", rose: "#e8475a", orange: "#f07a2b", silver: "#c5c2d6" };
  var OUT = "#0d0b14", NS = "http://www.w3.org/2000/svg";

  function draw(el) {
    var text = el.textContent.trim().toUpperCase();
    var size = +el.dataset.size || 4, color = COLORS[el.dataset.color] || COLORS.white;
    var h = G.A.length, runs = [], cx = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i], g = G[ch] || G[ch.toLowerCase()];
      if (!g || ch === " ") { cx += SPACE + 1; continue; }
      for (var y = 0; y < g.length; y++) {
        var row = g[y], x = 0;
        while (x < row.length) {
          if (row[x] === "#") { var l = 1; while (row[x + l] === "#") l++; runs.push([cx + x, y, l]); x += l; } else x++;
        }
      }
      cx += g[0].length + 1;
    }
    var w = Math.max(0, cx - 1) + 2, H = h + 2;
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + H);
    svg.setAttribute("width", w * size);
    svg.setAttribute("height", H * size);
    svg.setAttribute("shape-rendering", "crispEdges");
    svg.setAttribute("aria-hidden", "true");
    function rects(dx, dy, fill) {
      var p = "";
      runs.forEach(function (r) { p += "M" + (r[0] + 1 + dx) + " " + (r[1] + 1 + dy) + "h" + r[2] + "v1h-" + r[2] + "z"; });
      var path = document.createElementNS(NS, "path");
      path.setAttribute("d", p);
      path.setAttribute("fill", fill);
      svg.appendChild(path);
    }
    [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (o) { rects(o[0], o[1], OUT); });
    rects(0, 0, color);
    var sr = document.createElement("span");
    sr.className = "sr";
    sr.textContent = el.textContent.trim();
    el.textContent = "";
    el.appendChild(sr);
    el.appendChild(svg);
  }
  document.querySelectorAll(".px").forEach(draw);

  // screenshots open large; a click or Escape closes
  var box = document.querySelector(".lightbox"), big = box.querySelector("img");
  document.querySelectorAll(".gallery button").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = b.querySelector("img");
      big.src = img.src; big.alt = img.alt;
      box.hidden = false;
    });
  });
  box.addEventListener("click", function () { box.hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.hidden = true; });

  // clips only play while on screen
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.play().catch(function () {}); } else { e.target.pause(); }
      });
    }, { threshold: 0.2 });
    document.querySelectorAll("video").forEach(function (v) { io.observe(v); });
  }
})();
