// Extra keywords -> a LINKS key (see links.js) or "#id" of a popup button to click.
// Link labels (English and the current language) are searched too, so they don't need to be listed here.
const search_dict = {
    "rate": "#rateUBCChromeExtension",
    "rate extension": "#rateUBCChromeExtension",
    //"search bar": "#searchbar",
    "other links": "#otherlinks-btn",
    "settings": "#settings-btn",
    "notes": "#notetaker",
    "report": "#report_issue_button",
    "bug": "#report_issue_button",
    "faculty": "#myFaculty",
    "program": "#myProgram",
    "major": "#myProgram",
    "department": "#myProgram",

    "download": "downloadApp",
    "download app": "downloadApp",

    "course planner": "coursePlanner",
    "course finder": "courseFinder",
    "ubc planner": "coursePlanner",
    "ubc finder": "courseFinder",

    "reddit": "subreddit",
    "ubc reddit": "subreddit",
    "discord": "discord",
    "ubc discord": "discord",

    "ubc": "homepage",
    "card": "ubcCard",
    "ssc": "ssc",
    "student service center": "ssc",
    "workday": "workday",
    "canvas": "canvas",
    "library": "library",
    "map": "map",
    "housing": "housing",
    "bookstore": "bookstore",
    "meal plan": "mealPlan",
    "wiki": "wiki",

    "gym": "membership",
    "work learn": "workLearn",
    "jobs": "jobPostings",
    "coop": "jobPostings",
    "calendar": "calendar",
    "myaccount": "myAccount",
    "news": "news",
    "upass": "upass",
    "piazza": "piazza",
    "prairielearn": "prairieLearn",

    "food": "foodMenu",
    "menu": "foodMenu",
    "reserves": "courseReserves",
    "grades": "grades",
    "symplicity": "careerPortal",
    "career": "careerPortal",
    "tour": "campusTours",

    "co-op": "jobPostings",
    "pd portal": "coopEngineering",
    "engineering co-op": "coopEngineering",
    "scope": "coopScience",
    "science co-op": "coopScience",
    "arts co-op": "coopArts",
    "sauder": "coopSauder",
    "12twenty": "coopSauder",
    "forestry co-op": "coopForestry"
}

const searchContent = document.querySelector(".search-content");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

let suggestions = [];
let activeIndex = -1;

function labelFor(target) {

  if (target.startsWith("#")) {
    const el = document.querySelector(target);
    return el?.dataset.name || el?.textContent.trim() || target;
  }
  return t(target);
}

function getSuggestions(input) {

  const q = (input || "").toLowerCase().trim();
  if (!q) return [];

  const targets = [];

  const add = target => {
    if (targets.includes(target)) return;
    // skip buttons/links hidden by the settings (e.g. My Faculty, other faculties' co-op portals)
    const el = target.startsWith("#") ? document.querySelector(target) : document.querySelector(`[data-link="${target}"]`);
    if (el?.hidden) return;
    targets.push(target);
  };

  Object.entries(search_dict)
    .filter(([key]) => key.includes(q))
    .forEach(([, target]) => add(target));

  Object.keys(LINKS)
    .filter(key => t(key).toLowerCase().includes(q) || translations.en[key].toLowerCase().includes(q))
    .forEach(add);

  // links the user added in edit mode (customize.js)
  document.querySelectorAll("a[data-custom]")
    .forEach(a => { if (a.dataset.name.toLowerCase().includes(q)) add("#" + a.id); });

  return targets.map(target => ({ target, label: labelFor(target) }));
}

function openResult(item) {

  if (item.target.startsWith("#")) {
    document.querySelector(item.target)?.click();
  } else {
    window.open(linkFor(LINKS[item.target]), "_blank");
  }
}

function renderSuggestions(list) {

  suggestions = list;
  activeIndex = list.length ? 0 : -1;
  searchContent.innerHTML = "";

  if (list.length === 0) {

    searchContent.classList.remove("scrollable");

    if (searchInput.value.trim()) {
      const div = document.createElement("div");
      div.className = "none";
      div.textContent = t("noResults");
      searchContent.appendChild(div);
    }
    return;
  }

  list.forEach((item, i) => {
    const div = document.createElement("div");
    div.className = "search-item";
    div.textContent = item.label;

    div.onclick = () => openResult(item);
    div.onmouseenter = () => highlight(i);

    searchContent.appendChild(div);

  });

  highlight(activeIndex);

  if (list.length > 7) {
    searchContent.classList.add("scrollable");
  } else {
    searchContent.classList.remove("scrollable");
  }
}

function highlight(index) {

  activeIndex = index;

  [...searchContent.children].forEach((div, i) => {
    div.classList.toggle("active", i === index);
    if (i === index) div.scrollIntoView({ block: "nearest" });
  });
}

function openActive() {

  if (!suggestions.length) renderSuggestions(getSuggestions(searchInput.value));
  if (suggestions[activeIndex]) openResult(suggestions[activeIndex]);
}


searchInput.addEventListener("input", e => {

  renderSuggestions(getSuggestions(e.target.value));

});

searchInput.addEventListener("keydown", e => {

  if (e.key === "ArrowDown" && suggestions.length) {
    e.preventDefault();
    highlight((activeIndex + 1) % suggestions.length);
  } else if (e.key === "ArrowUp" && suggestions.length) {
    e.preventDefault();
    highlight((activeIndex - 1 + suggestions.length) % suggestions.length);
  } else if (e.key === "Enter") {
    e.preventDefault();
    openActive();
  } else if (e.key === "Escape" && searchInput.value) {
    e.preventDefault();
    searchInput.value = "";
    renderSuggestions([]);
  }

});

searchButton.addEventListener("click", openActive);
