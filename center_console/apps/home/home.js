function showHome(container, openNavigation) {
  const tiles = document.createElement("div");
  tiles.className = "dashboard";
  tiles.setAttribute("role", "group");
  tiles.setAttribute("aria-label", "Home dashboard");
  tiles.append(navigation.create(openNavigation), createMediaCard());
  container.replaceChildren(tiles);
  navigation.update();
}
