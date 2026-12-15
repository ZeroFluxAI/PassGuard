import "./styles/theme.css";

const root = document.documentElement;
const header = document.querySelector(".site-header");
const privacyIndicator = document.querySelector(".privacy-indicator");
let actions = header?.querySelector(".header-actions") ?? null;

if (header && !actions) {
  actions = document.createElement("div");
  actions.className = "header-actions";
  header.append(actions);
}
if (actions && privacyIndicator && !actions.contains(privacyIndicator)) {
  actions.prepend(privacyIndicator);
}

let toggle = document.querySelector("#theme-toggle");
if (!toggle && actions) {
  toggle = document.createElement("button");
  toggle.id = "theme-toggle";
  toggle.type = "button";
  actions.append(toggle);
}
if (toggle) {
  toggle.classList.add("button", "button-secondary", "theme-toggle");
  toggle.type = "button";
  toggle.setAttribute("aria-pressed", "false");
  toggle.setAttribute("aria-label", "Switch to light theme");
  toggle.textContent = "Use light theme";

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
