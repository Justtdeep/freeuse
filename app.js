const FEED_URL = "data/posts.json";
const CATEGORIES = ["All", "Technology", "AI", "Science", "Business", "Knowledge"];
let allPosts = [];
let activeCategory = "All";

const feed = document.getElementById("feed");
const empty = document.getElementById("empty");
const searchInput = document.getElementById("searchInput");
const updatedLabel = document.getElementById("updated");
const resultsCount = document.getElementById("resultsCount");
const featureGrid = document.getElementById("featureGrid");

function safeDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Recently"
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
function getFilteredPosts() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  return allPosts.filter(post => {
    const categoryMatch = activeCategory === "All" || post.category === activeCategory;
    const searchable = [post.title, post.summary, post.source, post.category].join(" ").toLowerCase();
    return categoryMatch && (!query || searchable.includes(query));
  });
}
function makeSourceLink(post, className = "read") {
  const link = document.createElement("a");
  link.className = className;
  link.textContent = "Read source ↗";
  const safeUrl = safeExternalUrl(post.url);
  if (safeUrl) {
    link.href = safeUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
  }
  return link;
}
function renderFeatures(posts) {
  featureGrid.replaceChildren();
  posts.slice(0, 3).forEach((post, index) => {
    const card = document.createElement("article");
    card.className = "feature-card";
    const top = document.createElement("div");
    top.className = "feature-top";
    const category = document.createElement("span");
    category.className = "feature-category";
    category.textContent = post.category || "Update";
    const number = document.createElement("span");
    number.className = "feature-number";
    number.textContent = `0${index + 1}`;
    top.append(category, number);
    const title = document.createElement("h3");
    title.textContent = post.title || "Untitled update";
    const bottom = document.createElement("div");
    bottom.className = "feature-bottom";
    const date = document.createElement("span");
    date.textContent = safeDate(post.published);
    bottom.append(date, makeSourceLink(post));
    card.append(top, title, bottom);
    featureGrid.append(card);
  });
  if (!posts.length) {
    const note = document.createElement("div");
    note.className = "feature-card";
    note.textContent = "Fresh discoveries will appear here when updates are available.";
    featureGrid.append(note);
  }
}
function render() {
  const posts = getFilteredPosts();
  feed.replaceChildren();
  empty.hidden = posts.length !== 0;
  resultsCount.textContent = `${posts.length} ${posts.length === 1 ? "STORY" : "STORIES"}`;
  renderFeatures(posts);

  posts.slice(3).forEach(post => {
    const card = document.createElement("article");
    card.className = "story";
    const top = document.createElement("div");
    top.className = "story-top";
    const category = document.createElement("span");
    category.className = "category";
    category.textContent = post.category || "Update";
    const date = document.createElement("span");
    date.textContent = safeDate(post.published);
    top.append(category, date);

    const title = document.createElement("h3");
    title.textContent = post.title || "Untitled update";
    const description = document.createElement("p");
    description.textContent = post.summary || "Visit the original publisher for more information.";
    const bottom = document.createElement("div");
    bottom.className = "story-bottom";
    const source = document.createElement("span");
    source.textContent = post.source || "Original publisher";
    bottom.append(source, makeSourceLink(post));
    card.append(top, title, description, bottom);
    feed.append(card);
  });
}
function setCategory(category) {
  activeCategory = CATEGORIES.includes(category) ? category : "All";
  document.querySelectorAll("[data-category]").forEach(button => {
    button.classList.toggle("active", button.dataset.category === activeCategory);
  });
  document.querySelectorAll("[data-nav-category]").forEach(link => {
    link.classList.toggle("active", link.dataset.navCategory === activeCategory);
  });
  render();
}
async function loadFeed() {
  try {
    const response = await fetch(`${FEED_URL}?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Feed unavailable");
    const data = await response.json();
    allPosts = Array.isArray(data.posts) ? data.posts.filter(post => post && typeof post === "object") : [];
    allPosts.sort((a, b) => new Date(b.published || 0) - new Date(a.published || 0));
    updatedLabel.textContent = data.updated ? `Updated ${safeDate(data.updated)}` : "Waiting for first update";
    document.getElementById("feedError").hidden = true;
    render();
  } catch (error) {
    updatedLabel.textContent = "Feed temporarily unavailable";
    feed.replaceChildren();
    featureGrid.replaceChildren();
    document.getElementById("feedError").hidden = false;
    resultsCount.textContent = "FEED UNAVAILABLE";
  }
}

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});
document.querySelectorAll("[data-nav-category], [data-footer-category]").forEach(link => {
  link.addEventListener("click", () => {
    const category = link.dataset.navCategory || link.dataset.footerCategory;
    setCategory(category);
    closeMenu();
  });
});
searchInput?.addEventListener("input", render);

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
function closeMenu() {
  mainNav?.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}
menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput?.focus();
  }
  if (event.key === "Escape") {
    searchInput?.blur();
    closeMenu();
  }
});
document.getElementById("year").textContent = new Date().getFullYear();
loadFeed();
