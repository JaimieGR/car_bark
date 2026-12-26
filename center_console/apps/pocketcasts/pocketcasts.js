function showPocketCasts(container) {
  const icon = document.createElement("img");
  icon.src = "apps/pocketcasts/icon.svg";
  icon.alt = "";
  icon.width = 64;
  icon.height = 64;

  const title = document.createElement("h1");
  title.textContent = "Pocket Casts";
  title.tabIndex = -1;

  const player = document.createElement("a");
  player.className = "app-action";
  player.href = "https://pocketcasts.com/play";
  player.target = "_blank";
  player.rel = "noopener noreferrer";
  player.textContent = "Open web player";

  container.replaceChildren(icon, title, player);
  title.focus();
}
