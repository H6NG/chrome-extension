
// Lets the user hide, move and add links on the Main and Other links screens (✎ button).
// The layout is kept in chrome.storage.sync as "linkLayout": { columns, hidden, custom },
// so it follows the user to every computer where they're signed into Chrome with sync on.

const LINK_PANELS = { "main-links": "main", "otherlinks-panel": "other" };

// chrome.storage.sync allows 8 KB per item, which comfortably fits this many custom links.
const MAX_CUSTOM_LINKS = 30;

let dragged = null;

function linkColumns() {
    return [...document.querySelectorAll("[data-column]")];
}

function columnItems(column) {
    return [...column.querySelectorAll(":scope > [data-item]")];
}

function isShown(el) {
    return !el.hidden && !el.classList.contains("user-hidden");
}

function isEditing() {
    return document.body.classList.contains("editing");
}

function currentLinkPanel() {
    return Object.keys(LINK_PANELS).find(id => !document.getElementById(id).hidden) || "main-links";
}

function otherLinkPanel(panelId) {
    return panelId === "main-links" ? "otherlinks-panel" : "main-links";
}

// Every link/heading of a column (not the h2 title) becomes an item with a stable key.
function tagItems() {

    Object.entries(LINK_PANELS).forEach(([panelId, prefix]) => {

        document.querySelectorAll(`#${panelId} > .links-column`).forEach((column, i) => {

            column.dataset.column = `${prefix}-${i}`;

            column.querySelectorAll(":scope > a, :scope > h3").forEach(el => {
                el.dataset.item = el.id || el.dataset.link || "h-" + el.dataset.i18n;
            });
        });
    });
}

// Only http(s) is accepted, so a custom link can't run javascript: or open local files.
function normalizeUrl(value) {

    let url = value.trim();
    if (!url) return null;

    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = "https://" + url;

    try {
        const parsed = new URL(url);
        return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
    } catch {
        return null;
    }
}

function createCustomLink(id, name, url) {

    const a = document.createElement("a");

    a.id = id;
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = name;
    a.dataset.item = id;
    a.dataset.name = name;
    a.dataset.custom = "";

    return a;
}

function applyLayout(layout) {

    const firstColumn = document.querySelector('[data-column="main-0"]');

    Object.entries(layout.custom || {}).forEach(([id, link]) => {
        const url = normalizeUrl(link.url || "");
        if (url && !document.getElementById(id)) firstColumn.appendChild(createCustomLink(id, String(link.name).slice(0, 40), url));
    });

    const listed = new Set(Object.values(layout.columns || {}).flat());

    Object.entries(layout.columns || {}).forEach(([columnId, items]) => {

        const column = document.querySelector(`[data-column="${columnId}"]`);
        if (!column) return;

        // links added in a later version (not in the saved layout) stay in this column, after the saved ones
        const unlisted = columnItems(column).filter(el => !listed.has(el.dataset.item));

        items.forEach(itemId => {
            const el = document.querySelector(`[data-item="${itemId}"]`);
            if (el) column.appendChild(el);
        });

        unlisted.forEach(el => column.appendChild(el));
    });

    (layout.hidden || []).forEach(itemId => {
        document.querySelector(`[data-item="${itemId}"]:not([data-locked])`)?.classList.add("user-hidden");
    });
}

function saveLayout() {

    const layout = { columns: {}, hidden: [], custom: {} };

    linkColumns().forEach(column => {
        layout.columns[column.dataset.column] = columnItems(column).map(el => el.dataset.item);
    });

    document.querySelectorAll("[data-item].user-hidden").forEach(el => layout.hidden.push(el.dataset.item));

    document.querySelectorAll("[data-custom]").forEach(a => {
        layout.custom[a.id] = { name: a.dataset.name, url: a.href };
    });

    chrome.storage.sync.set({ linkLayout: layout }, () => {
        if (chrome.runtime.lastError) console.error("could not save links:", chrome.runtime.lastError.message);
    });

    updateColumnBottoms();
}

// Keeps the last section of each main column at the bottom (UBC Discord level with Settings).
function updateColumnBottoms() {

    document.querySelectorAll(".column-bottom").forEach(el => el.classList.remove("column-bottom"));

    document.querySelectorAll('[data-column^="main"]').forEach(column => {

        const shown = columnItems(column).filter(isShown);
        const lastHeading = shown.filter(el => el.tagName === "H3").pop();

        if (lastHeading && lastHeading !== shown[0]) lastHeading.classList.add("column-bottom");
    });
}

function badge(className, symbol, titleKey) {

    const span = document.createElement("span");

    span.className = `edit-badge ${className}`;
    span.textContent = symbol;
    span.title = t(titleKey);

    return span;
}

function setEditing(on) {

    document.body.classList.toggle("editing", on);
    document.getElementById("edit-bar").hidden = !on;
    document.getElementById("add-link-form").hidden = true;

    document.querySelectorAll(".links-grid [data-item]").forEach(el => {

        el.querySelectorAll(".edit-badge").forEach(b => b.remove());

        if (on) {
            el.draggable = true;
            // Settings, Other links and Back can move but never disappear, so nobody gets locked out
            if (!("locked" in el.dataset)) {
                el.append(badge("edit-remove", "✕", "removeLink"), badge("edit-move", "⇄", "moveScreen"));
            }
        } else {
            el.removeAttribute("draggable");
        }
    });

    document.getElementById("edit-switch-btn").textContent =
        currentLinkPanel() === "main-links" ? t("otherLinks") : t("mainScreen");
}

function removeItem(item) {

    if ("custom" in item.dataset) item.remove();
    else item.classList.add("user-hidden");

    saveLayout();
}

function moveToOtherScreen(item) {

    const column = item.parentElement;
    const index = linkColumns().filter(c => c.parentElement === column.parentElement).indexOf(column);
    const target = document.querySelectorAll(`#${otherLinkPanel(currentLinkPanel())} > .links-column`)[index];

    target.appendChild(item);
    saveLayout();
}

function openAddForm() {

    const select = document.getElementById("add-link-select");

    select.innerHTML = "";
    select.append(new Option(t("customLink"), ""));

    // links hidden earlier on this screen can be brought back where they were
    document.querySelectorAll(`#${currentLinkPanel()} .user-hidden`).forEach(el => {
        const label = el.dataset.i18n ? t(el.dataset.i18n) : el.dataset.name;
        select.append(new Option(el.tagName === "H3" ? `— ${label} —` : label, el.dataset.item));
    });

    ["add-link-name", "add-link-url"].forEach(id => {
        const input = document.getElementById(id);
        input.value = "";
        input.style.borderColor = "";
    });

    document.querySelector(".custom-link-note").textContent = t("customLinkNote");
    document.getElementById("add-link-form").hidden = false;
    toggleCustomInputs();
}

function toggleCustomInputs() {

    const custom = !document.getElementById("add-link-select").value;

    document.getElementById("add-link-name").hidden = !custom;
    document.getElementById("add-link-url").hidden = !custom;
    document.querySelector(".custom-link-note").hidden = !custom;
}

function addLink() {

    const select = document.getElementById("add-link-select");
    const nameInput = document.getElementById("add-link-name");
    const urlInput = document.getElementById("add-link-url");

    if (select.value) {

        document.querySelector(`[data-item="${select.value}"]`).classList.remove("user-hidden");

    } else {

        if (document.querySelectorAll("[data-custom]").length >= MAX_CUSTOM_LINKS) {
            document.querySelector(".custom-link-note").textContent = t("tooManyLinks");
            return;
        }

        const name = nameInput.value.trim();
        const url = normalizeUrl(urlInput.value);

        nameInput.style.borderColor = name ? "" : "red";
        urlInput.style.borderColor = url ? "" : "red";
        if (!name || !url) return;

        // goes at the end of the shorter column of the current screen
        const columns = [...document.querySelectorAll(`#${currentLinkPanel()} > .links-column`)];
        const count = column => columnItems(column).filter(isShown).length;
        const shortest = columns.reduce((a, b) => count(b) < count(a) ? b : a);

        shortest.appendChild(createCustomLink(`custom-${Date.now()}`, name, url));
    }

    saveLayout();
    setEditing(true);
}

function initCustomize() {

    tagItems();

    chrome.storage.sync.get("linkLayout", ({ linkLayout }) => {
        if (linkLayout) applyLayout(linkLayout);
        updateColumnBottoms();
    });

    document.getElementById("edit-links-btn").addEventListener("click", () => setEditing(!isEditing()));
    document.getElementById("edit-done-btn").addEventListener("click", () => setEditing(false));

    document.getElementById("edit-switch-btn").addEventListener("click", () => {
        showPanel(otherLinkPanel(currentLinkPanel()));
        setEditing(true);
    });

    // In edit mode a click never opens a link: it only triggers ✕ / ⇄.
    document.getElementById("popup-container").addEventListener("click", e => {

        if (!isEditing()) return;

        const item = e.target.closest(".links-grid [data-item]");
        if (!item) return;

        e.preventDefault();
        e.stopPropagation();

        if (e.target.closest(".edit-remove")) removeItem(item);
        else if (e.target.closest(".edit-move")) moveToOtherScreen(item);

    }, true);

    // Two clicks instead of confirm(), which would block the popup.
    const resetButton = document.getElementById("edit-reset-btn");
    let resetArmed = false;

    resetButton.addEventListener("click", () => {

        if (!resetArmed) {
            resetArmed = true;
            resetButton.textContent = t("resetSure");
            setTimeout(() => {
                resetArmed = false;
                resetButton.textContent = t("resetLinks");
            }, 3000);
            return;
        }

        chrome.storage.sync.remove("linkLayout", () => location.reload());
    });

    document.getElementById("edit-add-btn").addEventListener("click", openAddForm);
    document.getElementById("add-link-select").addEventListener("change", toggleCustomInputs);
    document.getElementById("add-link-confirm").addEventListener("click", addLink);
    document.getElementById("add-link-cancel").addEventListener("click", () => {
        document.getElementById("add-link-form").hidden = true;
    });


    document.addEventListener("dragstart", e => {

        const item = e.target.closest?.(".links-grid [data-item]");
        if (!isEditing() || !item) return;

        dragged = item;
        item.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", item.dataset.item);
    });

    document.addEventListener("dragend", () => {

        if (!dragged) return;

        dragged.classList.remove("dragging");
        dragged = null;
        saveLayout();
    });

    // Live reordering: the dragged item moves to where it would be dropped (same screen only).
    linkColumns().forEach(column => {

        column.addEventListener("dragover", e => {

            if (!dragged || column.parentElement !== dragged.closest(".links-grid")) return;
            e.preventDefault();

            const before = columnItems(column).find(el => {
                const box = el.getBoundingClientRect();
                return el !== dragged && isShown(el) && e.clientY < box.top + box.height / 2;
            });

            if (before) column.insertBefore(dragged, before);
            else column.appendChild(dragged);
        });

        column.addEventListener("drop", e => e.preventDefault());
    });
}
