// A classic script keeps the console usable directly from a local file.
function showHome(container, openTest) {
  const title = document.createElement("h1");
  title.textContent = "Home";
  title.tabIndex = -1;

  const testButton = document.createElement("button");
  testButton.type = "button";
  testButton.textContent = "Button test";
  testButton.addEventListener("click", openTest);

  container.replaceChildren(title, testButton);
  title.focus();
}
