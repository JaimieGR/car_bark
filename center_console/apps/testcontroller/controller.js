function createTestController(panel, sheet, dispatch) {
  // Copy the labeled controls from the key sheet. Both use the shell dispatcher.
  const hardware = sheet.querySelector(".hardware").cloneNode(true);
  panel.querySelector(".controller-body").append(hardware);
  hardware.addEventListener("click", event => {
    const button = event.target.closest("[data-m]");
    if (button) dispatch(button.dataset.m);
  });

  function pin(enabled) {
    panel.hidden = !enabled;
    try { localStorage.setItem("car-bark-controller-pinned", String(enabled)); } catch {}
  }
  try { panel.hidden = localStorage.getItem("car-bark-controller-pinned") !== "true"; } catch {}
  panel.querySelector(".unpin").onclick = () => {
    pin(false);
    document.querySelector(".menu-access").focus();
  };

  return function showController(container, home) {
    container.innerHTML = '<h1>Test Controller</h1><p>Keep the M buttons beside the current app.</p><button type="button"></button>';
    const button = container.querySelector("button");
    button.textContent = panel.hidden ? "Pin controls" : "Unpin controls";
    button.onclick = () => { pin(panel.hidden); home(); };
    button.focus();
  };
}
