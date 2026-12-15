const DEVELOPMENT_WEBSOCKET_SOURCES = " ws://localhost:* ws://127.0.0.1:* wss://localhost:* wss://127.0.0.1:*";

export default {
  plugins: [{
    name: "passguard-production-csp",
    apply: "build",
    transformIndexHtml(html) {
      if (!html.includes(DEVELOPMENT_WEBSOCKET_SOURCES)) {
        throw new Error("Expected development-only WebSocket sources were not found in the document CSP.");
      }
      return html.replace(DEVELOPMENT_WEBSOCKET_SOURCES, "");
    }
  }]
};
