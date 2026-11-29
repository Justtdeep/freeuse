const FEED_URL = "data/posts.json";
let allPosts = [];
const feed = document.getElementById("feed");
const empty = document.getElementById("empty");

function safeDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "Recently" : d.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function render(category="All") {
  const items = category === "All" ? allPosts : allPosts.filter(p => p.category === category);
  feed.innerHTML = "";
  empty.hidden = items.length !== 0;
  items.forEach(post => {
    const card = document.createElement("article");
    card.className = "story";
    const top = document.createElement("div"); top.className = "story-top";
    const cat = document.createElement("span"); cat.className = "category"; cat.textContent = post.category || "Update";
    const date = document.createElement("span"); date.textContent = safeDate(post.published);
    top.append(cat,date);
    const title = document.createElement("h3"); title.textContent = post.title || "Untitled update";
    const desc = document.createElement("p"); desc.textContent = post.summary || "Open the original source for more information.";
    const bottom = document.createElement("div"); bottom.className = "story-bottom";
    const source = document.createElement("span"); source.textContent = post.source || "Original publisher";
    const link = document.createElement("a"); link.className = "read"; link.textContent = "Read source ↗"; link.href = post.url || "#"; link.target="_blank"; link.rel="noopener noreferrer";
    bottom.append(source,link); card.append(top,title,desc,bottom); feed.append(card);
  });
}
async function loadFeed() {
  try {
    const response = await fetch(FEED_URL + "?v=" + Date.now(), {cache:"no-store"});
    if (!response.ok) throw new Error("Feed unavailable");
    const data = await response.json();
    allPosts = Array.isArray(data.posts) ? data.posts : [];
    allPosts.sort((a,b) => new Date(b.published)-new Date(a.published));
    document.getElementById("updated").textContent = data.updated ? "Updated " + safeDate(data.updated) : "Latest feed";
    render();
  } catch (e) {
    feed.innerHTML = '<div class="loading-card">Updates are temporarily unavailable. Please revisit later.</div>';
    document.getElementById("updated").textContent = "Feed temporarily unavailable";
  }
}
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
  button.classList.add("active"); render(button.dataset.category);
}));
document.getElementById("year").textContent = new Date().getFullYear();
loadFeed();
