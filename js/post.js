import { createPostStore } from "/js/wix/post-store.js";
import { card } from "/js/card.js";

var slug = new URLSearchParams(location.search).get("slug") || "";
// Old post addresses that now live at a new one.
var MOVED = {};
// Removed posts: send their old links to the closest page.
var GONE = { "top-pix-dealers": "/pix.html", "authorized-pix-dealer-in-bengaluru": "/pix.html", "top-bearing-dealers": "/#products" };
if (GONE[slug]) location.replace(GONE[slug]);
// Posts with a static page: send visitors and crawlers there.
var STATIC = {"which-pix-belt-does-your-machine-need":"/blog/which-pix-belt-does-your-machine-need.html","signs-your-v-belt-needs-replacing":"/blog/signs-your-v-belt-needs-replacing.html","how-to-find-the-right-pix-v-belt-size":"/blog/how-to-find-the-right-pix-v-belt-size.html"};
if (STATIC[slug]) location.replace(STATIC[slug]);
if (MOVED[slug]) { location.replace("/post.html?slug=" + encodeURIComponent(MOVED[slug])); slug = MOVED[slug]; }
var store = createPostStore({ slug: slug, engagement: false });
var $ = function (id) { return document.getElementById(id); };

function setMeta(name, value, prop) {
  var sel = prop ? 'meta[property="' + name + '"]' : 'meta[name="' + name + '"]';
  var m = document.querySelector(sel);
  if (m && value) m.setAttribute("content", value);
}

function render(s) {
  if (s.notFound || !slug) {
    $("status").innerHTML = 'This post isn\'t available. <a href="/blog.html">See all posts</a>.';
    $("post").hidden = true;
    document.title = "Post not found | Popular Trading Co";
    return;
  }
  if (!s.post) {
    $("status").textContent = s.error ? "We couldn't load this post right now. Please refresh the page." : "Loading…";
    return;
  }
  var p = s.post;
  $("status").textContent = "";
  $("post").hidden = false;
  var pt = p.seoTitle || p.title;
  document.title = /Popular Trading Co/.test(pt) ? pt : pt + " | Popular Trading Co";
  setMeta("description", p.seoDescription);
  setMeta("og:title", p.seoTitle || p.title, true);
  setMeta("og:description", p.seoDescription, true);
  $("title").textContent = p.title;
  var bits = [];
  if (p.authorName) bits.push("By " + p.authorName);
  if (p.dateLabel) bits.push(p.dateLabel);
  if (p.minutesToRead) bits.push(p.minutesToRead + " min read");
  $("meta").replaceChildren.apply($("meta"), bits.map(function (t) { var e = document.createElement("span"); e.textContent = t; return e; }));
  $("chips").replaceChildren.apply($("chips"), s.categories.concat(s.tags).map(function (c) { var e = document.createElement("span"); e.textContent = c.label; return e; }));
  $("cover").hidden = !p.coverUrl;
  if (p.coverUrl) { $("coverImg").src = p.coverUrl; $("coverImg").alt = p.coverAlt || ""; }
  if (p.bodyHtml) $("body").innerHTML = p.bodyHtml;
  else $("body").replaceChildren.apply($("body"), (p.paragraphs || []).map(function (t) { var e = document.createElement("p"); e.textContent = t; return e; }));
  var rel = s.related || [];
  $("rel").hidden = !rel.length;
  $("relPosts").replaceChildren.apply($("relPosts"), rel.map(card));
}
store.subscribe(render);
render(store.getState());
store.start();