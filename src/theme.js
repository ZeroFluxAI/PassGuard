import "./styles/theme.css";

const root = document.documentElement;
const header = document.querySelector(".site-header");
const privacyIndicator = document.querySelector(".privacy-indicator");

if (header && privacyIndicator) {
  const actions = document.createElement("div");
  actions.className = "header-actions";
  privacyIndicator.parentNode.insertBefore(actions, privacyIndicator);
  actions.append(privacyIndicator);

  const toggle = document.createElement("button");
  toggle.className = "button button-secondary theme-toggle";
  toggle.type = "button";
  toggle.textContent = "Use light theme";
  toggle.setAttribute("aria-pressed", "false");
  toggle.setAttribute("aria-label", "Switch to light theme");
  actions.append(toggle);

  toggle.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    root.dataset.theme = light ? "light" : "dark";
    toggle.setAttribute("aria-pressed", String(light));
    toggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    toggle.textContent = light ? "Use dark theme" : "Use light theme";
  });
}

const main = document.querySelector("main");
if (main && !document.querySelector(".skip-link")) {
  const skip = document.createElement("a");
  skip.className = "skip-link";
  skip.href = `#${main.id || "main-content"}`;
  skip.textContent = "Skip to tools";
  main.id ||= "main-content";
  document.body.prepend(skip);
}
