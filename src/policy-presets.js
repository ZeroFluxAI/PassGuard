const form = document.querySelector("#policy-form");

if (form) {
  const wrapper = document.createElement("div");
  wrapper.className = "policy-presets";

  const label = document.createElement("label");
  label.htmlFor = "policy-preset";
  label.textContent = "Starter policy template";

  const select = document.createElement("select");
  select.id = "policy-preset";
  select.name = "policyPreset";
  select.setAttribute("aria-describedby", "policy-preset-help");

  const options = [
    ["custom", "Custom policy (current settings)"],
    ["long-passphrase", "Long passphrase (15+ code points)"],
    ["mixed-character", "Mixed-character compatibility (12+ code points)"]
  ];

  for (const [value, text] of options) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    select.append(option);
  }

  const help = document.createElement("p");
  help.id = "policy-preset-help";
  help.className = "field-help";
  help.textContent = "Templates are editable starting points, not universal recommendations or compliance certifications.";

  select.addEventListener("change", () => {
    if (select.value === "custom") return;

    const longPhrase = select.value === "long-passphrase";
    form.elements.minLength.value = longPhrase ? "15" : "12";
    form.elements.maxEnabled.checked = false;
    form.elements.maxLength.disabled = true;
    form.elements.requireUppercase.checked = !longPhrase;
    form.elements.requireLowercase.checked = !longPhrase;
    form.elements.requireNumber.checked = !longPhrase;
    form.elements.requireSymbol.checked = !longPhrase;
    form.elements.disallowWhitespace.checked = !longPhrase;
  });

  wrapper.append(label, select, help);
  form.before(wrapper);
}
