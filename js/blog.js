import { createBlogFeedStore } from "/js/wix/blog-feed-store.js";
import { card } from "/js/card.js";

var postsEl = document.getElementById("posts");
var statusEl = document.getElementById("status");
var moreEl = document.getElementById("more");
var catsEl = document.getElementById("cats");
var feed = createBlogFeedStore();

moreEl.addEventListener("click", function () { feed.loadMore().catch(function () {}); });
catsEl.addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (b) feed.setActiveCategoryId(b.dataset.id || null);
});

function render(s) {
  var cats = s.categories.filter(function (c) { return c.postCount > 0; });
  catsEl.hidden = cats.length < 2;
  catsEl.replaceChildren.apply(catsEl, [{ id: "", label: "All posts" }].concat(cats).map(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.dataset.id = c.id;
    b.textContent = c.label;
    b.setAttribute("aria-pressed", String((s.activeCategoryId || "") === c.id));
    return b;
  }));
  moreEl.hidden = !s.hasMore;
  moreEl.disabled = s.loadingMore;
  if (s.posts === null) { if (!postsEl.children.length) statusEl.textContent = "Loading posts…"; return; }
  if (s.error) {
    statusEl.textContent = "We couldn't load the posts right now. Please refresh the page.";
  } else if (!s.posts.length) {
    statusEl.textContent = "";
    postsEl.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>No posts yet</b>New articles will appear here soon. Meanwhile, ask us anything on WhatsApp.</div>';
    return;
  } else {
    statusEl.textContent = "";
  }
  postsEl.replaceChildren.apply(postsEl, s.posts.map(card));
}
feed.subscribe(render);
render(feed.getState());
feed.start();