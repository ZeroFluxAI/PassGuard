import "./styles/main.css";

const app = document.querySelector("#app");

app.innerHTML = `
  <header class="site-header">
    <a class="brand" href="#" aria-label="PassGuard home">PassGuard</a>
    <span class="privacy-indicator">Browser-only processing</span>
  </header>

  <main class="main-content">
    <section class="hero" aria-labelledby="page-title">
      <p class="eyebrow">PASSWORD SECURITY LABORATORY</p>
      <h1 id="page-title">Take control of your password security.</h1>
      <p class="intro">
        Generate, analyse and audit passwords locally in your browser.
        Your passwords are never sent to a server.
      </p>
    </section>

    <section class="workspace" aria-label="PassGuard tools">
      <p class="placeholder">Security tools are being prepared.</p>
    </section>
  </main>

  <footer class="site-footer">
    <p>PassGuard · Privacy-first security education</p>
  </footer>
`;
