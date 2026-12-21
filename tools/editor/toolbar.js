const bar = document.createElement("nav");
bar.setAttribute("aria-label", "Travel editor");
bar.style.cssText =
  "position:fixed;bottom:16px;right:16px;display:flex;align-items:center;z-index:99999;background:#20221f;border-radius:24px;box-shadow:0 4px 16px #0003;padding:5px;font:600 14px 'MD System',sans-serif";
function link(title, query, primary = false) {
  const a = document.createElement("a");
  a.href = "/__editor/" + query;
  a.textContent = title;
  a.style.cssText =
    "border-radius:20px;text-decoration:none;padding:7px 14px;color:white;" +
    (primary ? "background:#dcf4aa;color:#172216" : "");
  bar.append(a);
  return a;
}
link("Drafts", "");
link("+ New post", "?new", true);
const article = location.pathname.match(/^\/travel\/([\w-]+)\/?$/);
if (article) {
  const edit = link("Edit this post", "?post=" + article[1]);
  edit.onclick = () => {
    edit.href +=
      "&position=" +
      scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight);
  };
}
document.body.append(bar);
