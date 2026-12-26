// Sources retain their playback objects. Views observe the active source.
const media = (() => {
  let source;
  const events = new EventTarget();
  const changed = () => events.dispatchEvent(new Event("change"));
  function activate(next) {
    if (source === next) return;
    if (source) {
      source.events.removeEventListener("change", changed);
      source.pause();
    }
    source = next;
    source.events.addEventListener("change", changed);
    changed();
  }
  return {
    activate, events,
    get state() { return source.state(); },
    toggle: () => source.toggle(),
    choose: () => source.choose?.(),
    changeVolume: delta => source.changeVolume(delta)
  };
})();

function createMediaCard() {
  const card = document.createElement("section");
  card.className = "audio-card";
  card.innerHTML = `<header><h2>Now playing</h2><small></small></header>
    <div class="record" aria-hidden="true"></div><strong class="track"></strong><span class="elapsed"></span>
    <div class="tile-actions"><button class="play"></button><button class="choose">Choose file</button></div>`;
  card.querySelector(".play").onclick = media.toggle;
  card.querySelector(".choose").onclick = media.choose;
  renderMediaCard(card);
  return card;
}

function renderMediaCard(card) {
  const state = media.state;
  card.querySelector("small").textContent = state.source;
  card.querySelector(".track").textContent = state.title || "Choose a local audio file";
  card.querySelector(".play").textContent = state.paused ? "Play" : "Pause";
  card.querySelector(".play").disabled = !state.canPlay;
  card.querySelector(".choose").hidden = !state.canChoose;
  const seconds = Math.floor(state.position);
  card.querySelector(".elapsed").textContent = state.message || (state.title ?
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : "");
}

media.events.addEventListener("change", () => {
  document.querySelectorAll(".audio-card").forEach(renderMediaCard);
});
