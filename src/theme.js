const toggle = document.querySelector("#theme-toggle");
const root = document.documentElement;

if (toggle) {
  toggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = nextTheme;
    toggle.setAttribute("aria-pressed", String(nextTheme === "light"));
    toggle.textContent = nextTheme === "light" ? "Use dark theme" : "Use light theme";
  });
}
