import { createBlogFeedStore } from "/js/wix/blog-feed-store.js";
import { card } from "/js/card.js";

// Homepage: the three latest blog posts. The section stays hidden when there are none or the feed fails.
var sec = document.getElementById("blog-latest");
var list = document.getElementById("hposts");
if (sec && list) {
  var feed = createBlogFeedStore();
  feed.subscribe(function (s) {
    if (s.error || (s.posts && !s.posts.length)) { sec.hidden = true; return; }
    if (!s.posts) return;
    list.replaceChildren.apply(list, s.posts.slice(0, 3).map(card));
    sec.hidden = false;
  });
  feed.start();
}
