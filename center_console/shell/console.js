media.activate(localPlayer);
const app = document.querySelector("#app");
const feedbackDisplay = document.querySelector("#feedback");
let count = 0;

const appBar = document.querySelector(".app-bar");
const panelApps = [
  { folder: "pocketcasts", name: "Pocket Casts", open: openPocketCasts },
  { folder: "home", name: "Home", open: openHome },
  { folder: "zoomquilt", name: "Zoomquilt", url: "https://zoomquilt.org/" }
];
for (const entry of panelApps) {
  const control = document.createElement(entry.url ? "a" : "button");
  if (entry.url) {
    control.href = entry.url;
    control.target = "_blank";
    control.rel = "noopener noreferrer";
  } else {
    control.type = "button";
    control.addEventListener("click", entry.open);
  }
  control.dataset.app = entry.folder;
  control.title = entry.name;
  const icon = document.createElement("img");
  icon.src = `apps/${entry.folder}/icon.svg`;
  icon.alt = entry.name;
  control.append(icon);
  appBar.append(control);
}

let currentScreen;
function setCurrentApp(folder) {
  currentScreen = folder;
  feedbackDisplay.value = "";
  for (const control of appBar.children) {
    if (control.dataset.app === folder) control.setAttribute("aria-current", "page");
    else control.removeAttribute("aria-current");
  }
}

function openHome() {
  setCurrentApp("home");
  showHome(app, openNavigation);
}

function openPocketCasts() {
  setCurrentApp("pocketcasts");
  showPocketCasts(app);
}

function openTest() {
  setCurrentApp("test");
  app.innerHTML = '<h1 aria-live="polite">Test</h1><button id="press" type="button">Press</button>';
  count = 0;
  const press = app.querySelector("button");
  press.addEventListener("click", () => {
    count += 1;
    app.querySelector("h1").textContent = `Pressed ${count} ${count === 1 ? "time" : "times"}`;
  });
  press.focus();
}

function openNavigation() {
  setCurrentApp("navigation");
  const screen = document.createElement("div");
  screen.className = "single-screen";
  screen.append(navigation.create());
  app.replaceChildren(screen);
  navigation.update();
}

function openMusic() {
  setCurrentApp("music");
  const screen = document.createElement("div");
  screen.className = "single-screen";
  screen.append(createMediaCard());
  app.replaceChildren(screen);
}

function openLibrary() {
  setCurrentApp("library");
  app.innerHTML = `<section class="library"><h1>Apps</h1>
    <input type="search" aria-label="Search apps" placeholder="Search apps">
    <div class="library-list"></div></section>`;
  const search = app.querySelector("input");
  const list = app.querySelector(".library-list");
  const entries = [
    ["Navigation", openNavigation], ["Local music", openMusic], ["Pocket Casts", openPocketCasts],
    ["Zoomquilt", () => appBar.querySelector('[data-app="zoomquilt"]').click()], ["Button test", openTest],
    ["Test Controller", () => { setCurrentApp("testcontroller"); showController(app, openHome); }]
  ];
  function filter() {
    list.replaceChildren();
    for (const [name, open] of entries) {
      if (!name.toLowerCase().includes(search.value.toLowerCase().trim())) continue;
      const button = document.createElement("button");
      button.textContent = name;
      button.onclick = open;
      list.append(button);
    }
    if (!list.children.length) list.textContent = "No matching apps";
  }
  search.oninput = filter;
  filter();
}
document.querySelector(".menu-access").onclick = openLibrary;

const actions = new Map([
  ["1", "Volume up"], ["2", "Volume down"], ["1+2", "Play / pause (dial press)"],
  ["3", "Seek back / previous"], ["4", "Seek forward / next"], ["5", "Select"],
  ["6", "Home"], ["7", "Menu"], ["8", "Back"], ["9", "Navigation"], ["0", "Talk"]
]);
const sheet = document.querySelector("dialog");
const list = sheet.querySelector("ol");
for (const [shortcut, label] of actions) {
  const row = document.createElement("li");
  const key = document.createElement("kbd");
  key.textContent = shortcut;
  const control = sheet.querySelector(`[data-m="${shortcut}"]`);
  control.setAttribute("aria-label", `${label} (keys ${shortcut})`);
  if (shortcut.length === 1) control.setAttribute("aria-keyshortcuts", shortcut);
  control.title = `${shortcut} · ${label}`;
  control.addEventListener("click", () => pressManualButton(shortcut));
  row.append(key, label);
  list.append(row);
}

const showController = createTestController(document.querySelector("#controller-panel"), sheet, pressManualButton);
let lastAppFocus;
app.addEventListener("focusin", event => { lastAppFocus = event.target; });

function toggleSheet() {
  if (sheet.open) sheet.close();
  else sheet.showModal();
}

let feedbackTimeout;
function pressManualButton(shortcut) {
  let feedback = actions.get(shortcut);
  const targets = Array.from(app.querySelectorAll("button:not(:disabled), a[href]"));
  const index = targets.indexOf(app.contains(document.activeElement) ? document.activeElement : lastAppFocus);
  if (["5", "6", "7", "8", "9"].includes(shortcut) && sheet.open) sheet.close();
  if (shortcut === "6" || (shortcut === "8" && currentScreen !== "home")) {
    openHome();
  } else if (shortcut === "7") {
    openLibrary();
  } else if (shortcut === "9") {
    openNavigation();
  } else if ((shortcut === "3" || shortcut === "4") && targets.length) {
    const direction = shortcut === "3" ? -1 : 1;
    const next = index < 0 ? (direction > 0 ? 0 : targets.length - 1) : (index + direction + targets.length) % targets.length;
    targets[next].focus();
  } else if (shortcut === "5") {
    (targets[index] || targets[0])?.click();
  } else if (shortcut === "1" || shortcut === "2") {
    feedback = `Volume ${media.changeVolume(shortcut === "1" ? 5 : -5)}%`;
  } else if (shortcut === "1+2") {
    media.toggle();
    feedback = "Play / pause";
  }
  feedbackDisplay.value = `M${shortcut === "0" ? "10" : shortcut} · ${feedback}`;
  clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => { feedbackDisplay.value = ""; }, 1400);
  sheet.querySelector("output").value = feedbackDisplay.value;
}

document.querySelector(".keys").addEventListener("click", toggleSheet);
const heldDialKeys = new Set();
let dialChord = false;
let volumeRepeated = false;
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.target.matches?.("input, textarea, [contenteditable=true]")) {
    if (event.key === "Escape" || event.key === "Enter") {
      const next = app.querySelector(".library-list button") || document.querySelector(".menu-access");
      next.focus();
      event.preventDefault();
    }
    return;
  }
  const key = event.key;
  if (key === "1" || key === "2") {
    if (event.repeat) {
      if (heldDialKeys.has(key) && !dialChord) {
        volumeRepeated = true;
        pressManualButton(key);
      }
      return;
    }
    heldDialKeys.add(key);
    if (heldDialKeys.size === 2 && !dialChord) {
      dialChord = true;
      pressManualButton("1+2");
    }
  } else if (!event.repeat) {
    if (key.toLowerCase() === "k") toggleSheet();
    else if (actions.has(key)) pressManualButton(key);
  }
});

// Defer a single tap until release so a dial press doesn't also change volume.
document.addEventListener("keyup", (event) => {
  if (!heldDialKeys.delete(event.key)) return;
  if (!dialChord && !volumeRepeated) pressManualButton(event.key);
  if (!heldDialKeys.size) {
    dialChord = false;
    volumeRepeated = false;
  }
});
window.addEventListener("blur", () => {
  heldDialKeys.clear();
  dialChord = false;
  volumeRepeated = false;
});
openHome();
