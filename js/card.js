// One post card, shared by the blog list and the related-posts strip.
// Posts that have a static, crawlable page link there; newer posts use the dynamic page.
var STATIC = {"which-pix-belt-does-your-machine-need":"/blog/which-pix-belt-does-your-machine-need.html","signs-your-v-belt-needs-replacing":"/blog/signs-your-v-belt-needs-replacing.html","how-to-find-the-right-pix-v-belt-size":"/blog/how-to-find-the-right-pix-v-belt-size.html"};
export function card(p) {
  var a = document.createElement("a");
  a.className = "pc";
  a.href = STATIC[p.slug] || "/post.html?slug=" + encodeURIComponent(p.slug);
  if (p.coverUrl) {
    var ph = document.createElement("div");
    ph.className = "ph";
    var img = document.createElement("img");
    img.src = p.coverUrl;
    img.alt = p.coverAlt || "";
    img.loading = "lazy";
    ph.appendChild(img);
    a.appendChild(ph);
  }
  var bd = document.createElement("div");
  bd.className = "bd";
  var meta = document.createElement("div");
  meta.className = "meta";
  if (p.dateLabel) {
    var t = document.createElement("time");
    t.dateTime = p.dateISO || "";
    t.textContent = p.dateLabel;
    meta.appendChild(t);
  }
  if (p.minutesToRead) {
    var m = document.createElement("span");
    m.textContent = p.minutesToRead + " min read";
    meta.appendChild(m);
  }
  var h = document.createElement("h2");
  h.textContent = p.title;
  bd.appendChild(meta);
  bd.appendChild(h);
  if (p.excerpt) {
    var ex = document.createElement("p");
    ex.textContent = p.excerpt;
    bd.appendChild(ex);
  }
  var go = document.createElement("span");
  go.className = "go";
  go.textContent = "Read post →";
  bd.appendChild(go);
  a.appendChild(bd);
  return a;
}