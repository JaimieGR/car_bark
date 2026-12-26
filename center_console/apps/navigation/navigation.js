// Distances along the demonstration route, in schematic map units.
const navigation = (() => {
  const points = [[32,122], [133,122], [133,52], [244,52]];
  const turnAt = [0, 101, 171, 282];
  const directions = ["Turn left on Alder", "Turn right on Cedar", "Arrive at Market"];
  let distance = 0;
  let startedAt = null;
  let timer;

  function update() {
    if (startedAt !== null) {
      distance = Math.min(282, (Date.now() - startedAt) / 200);
      if (distance === 282) {
        clearInterval(timer);
        startedAt = null;
      }
    }
    const card = document.querySelector(".navigation-card");
    if (!card) return;
    const leg = distance < 101 ? 0 : distance < 171 ? 1 : 2;
    const fraction = (distance - turnAt[leg]) / (turnAt[leg + 1] - turnAt[leg]);
    const [x, y] = points[leg].map((v, axis) => v + fraction * (points[leg + 1][axis] - v));
    card.querySelector(".position").setAttribute("transform", `translate(${x} ${y})`);
    card.querySelector(".turn").textContent = distance === 282 ? "Arrived at Market" : directions[leg];
    card.querySelector(".distance").textContent = distance === 282 ? "0 m" : Math.ceil((turnAt[leg + 1] - distance) * 3) + " m";
    card.querySelector(".drive").textContent = startedAt !== null ? "Pause drive" : distance === 282 ? "Replay drive" : distance ? "Resume drive" : "Start drive";
  }

  function create(expand) {
    const card = document.createElement("section");
    card.className = "navigation-card";
    card.innerHTML = `<header><h2>Navigation</h2><small>Simulated drive</small></header>
      <div class="route-map"><svg viewBox="0 0 280 155" aria-label="Sample route via Alder and Cedar" role="img">
        <defs><pattern id="blocks" width="44" height="35" patternTransform="rotate(-8)" patternUnits="userSpaceOnUse"><rect width="44" height="35" fill="#233735"/><rect x="3" y="3" width="38" height="29" rx="4" fill="#2e4440"/></pattern></defs>
        <rect width="280" height="155" fill="url(#blocks)"/>
        <path d="M0 122H280 M133 0V155 M0 52H280" stroke="#586d67" stroke-width="8"/>
        <path d="M32 122H133V52H244" fill="none" stroke="#9ee5cc" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="244" cy="52" r="6" fill="#ffd397"/>
        <g class="position"><circle r="8" fill="#e9fff7" stroke="#23483e" stroke-width="3"/></g>
      </svg></div>
      <div class="instruction"><strong class="turn"></strong><span class="distance"></span></div>
      <div class="tile-actions"><button class="drive"></button></div>`;
    card.querySelector(".drive").onclick = () => {
      if (startedAt !== null) {
        update();
        clearInterval(timer);
        startedAt = null;
      } else {
        if (distance === 282) distance = 0;
        startedAt = Date.now() - distance * 200;
        timer = setInterval(update, 200);
      }
      update();
    };
    if (expand) {
      const open = document.createElement("button");
      open.textContent = "Expand";
      open.setAttribute("aria-label", "Expand navigation");
      open.onclick = expand;
      card.querySelector(".tile-actions").append(open);
    }
    return card;
  }
  return {create, update};
})();
