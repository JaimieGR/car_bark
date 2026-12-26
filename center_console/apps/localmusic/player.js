// The player belongs to the console. Opening another screen only removes its controls.
const localPlayer = (() => {
  const audio = new Audio();
  audio.volume = 0.5;
  audio.preload = "metadata";
  let filename = "";
  let message = "";
  let generation = 0;
  let bookmarkKey = "";
  const picker = document.createElement("input");
  picker.type = "file";
  picker.hidden = true;
  picker.accept = "audio/*";
  document.body.append(picker);
  const events = new EventTarget();
  function database() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("car-bark-audio", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("library");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function storedFile(file) {
    const db = await database();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("library", file ? "readwrite" : "readonly");
        const store = tx.objectStore("library");
        const request = file ? store.put(file, "selected") : store.get("selected");
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }
  function update() {
    events.dispatchEvent(new Event("change"));
  }
  function state() {
    return {
      source: "Local music", title: filename, message, paused: audio.paused,
      canPlay: Boolean(filename), canChoose: true, position: audio.currentTime || 0
    };
  }
  function savePosition() {
    if (bookmarkKey && audio.readyState >= 1) {
      try { localStorage.setItem("car-bark-bookmark", JSON.stringify([bookmarkKey, audio.ended ? 0 : audio.currentTime])); } catch {}
    }
  }
  function load(file, restore) {
    const previous = audio.src;
    filename = file.name;
    bookmarkKey = JSON.stringify([file.name, file.size, file.lastModified]);
    audio.onloadedmetadata = () => {
      if (restore) {
        try {
          const [id, position] = JSON.parse(localStorage.getItem("car-bark-bookmark"));
          if (id === bookmarkKey && position < audio.duration) audio.currentTime = position;
        } catch {}
      }
      update();
    };
    audio.src = URL.createObjectURL(file);
    if (previous) URL.revokeObjectURL(previous);
    update();
  }
  async function toggle() {
    if (!filename) { picker.click(); return; }
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); }
    catch { message = "Could not play this file"; update(); }
  }
  let writes = Promise.resolve();
  picker.onchange = () => {
    const file = picker.files[0];
    if (!file) return;
    picker.value = "";
    const version = ++generation;
    message = "";
    load(file, false);
    toggle();
    writes = writes.then(() => storedFile(file)).catch(() => {
      if (version === generation) { message = "Available for this session"; update(); }
    });
  };
  storedFile().then(file => { if (file && !generation) load(file, true); }).catch(() => {});
  for (const event of ["timeupdate", "play", "pause", "ended"]) audio.addEventListener(event, update);
  for (const event of ["pause", "ended"]) audio.addEventListener(event, savePosition);
  window.addEventListener("pagehide", savePosition);
  setInterval(() => { if (!audio.paused) savePosition(); }, 3000);
  audio.onerror = () => { message = "Unsupported or unreadable audio"; update(); };

  function changeVolume(delta) {
    audio.volume = Math.max(0, Math.min(100, Math.round(audio.volume * 100) + delta)) / 100;
    return Math.round(audio.volume * 100);
  }
  return {events, state, toggle, changeVolume, choose: () => picker.click(), pause: () => audio.pause()};
})();
