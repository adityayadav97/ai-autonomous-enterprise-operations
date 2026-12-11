(function () {
  "use strict";

  const data = window.KATA;
  const byId = (id) => document.getElementById(id);
  const indexById = (items) => new Map(items.map((item) => [item.id, item]));
  const sources = indexById(data.sources);
  const components = indexById(data.components);
  const scenarios = indexById(data.scenarios);
  const numbers = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const format = (number) => numbers.format(number);

  function node(tag, classes, value) {
    const element = document.createElement(tag);
    if (classes) element.className = classes;
    if (value != null) element.textContent = value;
    return element;
  }

  function button(classes, label, onClick) {
    const control = node("button", classes, label);
    control.type = "button";
    control.addEventListener("click", onClick);
    return control;
  }

  function link(classes, label, id) {
    const anchor = node("a", classes, label);
    anchor.href = "#" + id;
    return anchor;
  }

  function sourceLink(id) {
    return link("source-link", sources.get(id)?.label || id, "source-" + id);
  }

  function entry(host, classes) {
    return node(host.matches("ul, ol") ? "li" : "div", classes);
  }

  // Keep the current step separate from the furthest step already reached.
  // This lets visitors review earlier evidence without bypassing approval.
  const traceState = { scenario: "normal", step: 0, reached: 0 };
  const approvalIndex = scenarios.get("normal").steps.findIndex((step) => step.stage === "Approval");
  const scenarioOptions = byId("scenario-options");
  const stepsHost = byId("trace-steps");
  const next = byId("trace-next");
  const back = byId("trace-back");
  const reject = byId("trace-reject");

  function selectScenario(id) {
    traceState.scenario = id;
    traceState.step = 0;
    traceState.reached = 0;
    renderTrace(true);
  }

  const scenarioButtons = data.scenarios.filter(({ id }) => id !== "reject").map((scenario) => {
    const control = button("scenario-button", scenario.label, () => selectScenario(scenario.id));
    control.dataset.scenario = scenario.id;
    scenarioOptions.append(control);
    return control;
  });

  function goToStep(index, announce = true) {
    if (traceState.scenario === "reject" && index <= approvalIndex) {
      traceState.scenario = "normal";
      traceState.reached = approvalIndex;
    }
    traceState.step = index;
    traceState.reached = Math.max(index, traceState.reached);
    renderTrace(announce);
  }

  function renderTrace(announce) {
    const scenario = scenarios.get(traceState.scenario);
    const current = scenario.steps[traceState.step];
    const option = traceState.scenario === "reject" ? "normal" : traceState.scenario;
    const isApproval = traceState.scenario === "normal" && current.stage === "Approval";
    const isFinal = traceState.step === scenario.steps.length - 1;
    const activeElement = document.activeElement;
    const activeStep = activeElement?.closest(".trace-step");
    const hadActionFocus = [next, back, reject].includes(activeElement);

    for (const control of scenarioButtons) {
      control.setAttribute("aria-pressed", String(control.dataset.scenario === option));
    }

    if (byId("scenario-summary")) byId("scenario-summary").textContent = scenario.summary;
    stepsHost.replaceChildren(...scenario.steps.map((step, index) => {
      const control = button("trace-step", null, () => goToStep(index));
      control.append(node("span", "step-number", String(index + 1).padStart(2, "0")), node("span", "step-label", step.stage));
      control.disabled = index > traceState.reached;
      if (index === traceState.step) control.setAttribute("aria-current", "step");
      const parent = entry(stepsHost);
      if (!stepsHost.matches("ul, ol")) return control;
      parent.append(control);
      return parent;
    }));

    const header = node("div", "trace-topline");
    const status = node("span", "trace-state status-pill", current.status);
    status.dataset.status = isApproval ? "attention" : isFinal && traceState.scenario === "normal" ? "success" : (isFinal ? "attention" : "neutral");
    header.append(node("span", "eyebrow", "Step " + (traceState.step + 1) + " of " + scenario.steps.length), status);

    const copy = node("div", "trace-copy");
    copy.append(node("h3", "", current.title), node("p", "", current.detail));
    const impact = node("div", "impact");
    impact.append(node("strong", "", "Operational impact"), node("p", "", current.impact));
    const evidence = node("div", "trace-evidence");
    const component = components.get(current.component);
    if (component) {
      const componentLink = link("requirement-chip", component.name, "component-detail");
      componentLink.addEventListener("click", () => selectComponent(component.id));
      evidence.append(componentLink);
    }
    if (current.source) evidence.append(sourceLink(current.source));
    byId("trace-detail").replaceChildren(header, copy, impact, evidence);

    next.textContent = isFinal ? "Trace complete" : (current.nextLabel || "Next step");
    next.disabled = isFinal;
    back.disabled = traceState.step === 0;
    reject.hidden = !isApproval;
    if (announce) byId("trace-announcement").textContent = current.stage + ". " + current.status + ". " + current.impact;

    if (activeStep || (hadActionFocus && (activeElement.hidden || activeElement.disabled))) {
      stepsHost.querySelector('[aria-current="step"]')?.focus({ preventScroll: true });
    }
  }

  next.addEventListener("click", () => goToStep(traceState.step + 1));
  back.addEventListener("click", () => goToStep(traceState.step - 1));
  reject.addEventListener("click", () => {
    traceState.scenario = "reject";
    traceState.reached = approvalIndex + 1;
    goToStep(approvalIndex + 1);
  });
  byId("trace-reset").addEventListener("click", () => selectScenario("normal"));
  byId("run-incident").addEventListener("click", () => {
    selectScenario("normal");
    requestAnimationFrame(() => stepsHost.querySelector('[aria-current="step"]')?.focus({ preventScroll: true }));
  });

  const componentControls = [];

  function componentButton(component, className) {
    const control = button(className, component.name, () => selectComponent(component.id));
    control.setAttribute("aria-controls", "component-detail");
    control.dataset.component = component.id;
    componentControls.push(control);
    return control;
  }

  function renderArchitecture() {
    const flowHost = byId("architecture-flow");
    const route = ["users", "api-edge", "case-api", "workflow", "policy-broker", "itsm"];
    route.forEach((id, index) => {
      if (index) {
        const arrow = node("span", "flow-arrow", "→");
        arrow.setAttribute("aria-hidden", "true");
        flowHost.append(arrow);
      }
      flowHost.append(componentButton(components.get(id), "flow-node"));
    });

    const host = byId("zone-grid");
    for (const zone of data.zones) {
      const section = node("section", "zone");
      section.dataset.zone = zone.id;
      const heading = node("h3", "", zone.label);
      const description = node("p", "zone-description", zone.description);
      const controls = node("div", "zone-components");
      for (const component of data.components.filter((item) => item.zone === zone.id)) {
        controls.append(componentButton(component, "component-button"));
      }
      section.append(heading, description, controls);
      host.append(section);
    }
    selectComponent("workflow");

    const notes = byId("design-notes");
    for (const note of data.designNotes) {
      const item = node("div", "design-note");
      item.append(node("h3", "", note.title), node("p", "", note.detail), sourceLink(note.source));
      notes.append(item);
    }
  }

  function selectComponent(id) {
    const component = components.get(id);
    for (const control of componentControls) {
      control.setAttribute("aria-pressed", String(control.dataset.component === id));
    }
    const host = byId("component-detail");
    host.setAttribute("tabindex", "-1");

    const zone = data.zones.find((item) => item.id === component.zone);
    const heading = node("div", "component-heading");
    heading.append(node("p", "eyebrow", zone.label), node("h3", "", component.name), node("p", "", component.summary));
    const facts = node("dl", "fact-list");
    facts.append(node("dt", "", "Data ownership"), node("dd", "", component.owns), node("dt", "", "Access and trust"), node("dd", "", component.access));

    const connections = node("ul", "connection-list");
    for (const flow of data.flows.filter((item) => item.from === id || item.to === id)) {
      const outbound = flow.from === id;
      const other = components.get(outbound ? flow.to : flow.from);
      const row = node("li", "");
      const control = button("connection-button", other.name, () => {
        selectComponent(other.id);
        host.focus({ preventScroll: true });
      });
      row.append(node("span", "connection-direction", outbound ? "To " : "From "), control);
      const delivery = flow.type === "sync" ? "Synchronous" : "Event or notification";
      row.append(node("span", "connection-label", flow.label), node("span", "connection-type", delivery));
      connections.append(row);
    }

    const evidence = node("div", "component-evidence");
    for (const requirement of component.requirements) {
      evidence.append(link("requirement-chip", requirement, "requirement-" + requirement));
    }
    evidence.append(sourceLink(component.source));

    host.replaceChildren(heading, facts, connections, evidence);
  }

  const capacity = data.capacity;
  const capacityForm = byId("capacity-form");
  const capacityFields = new Map();
  const capacityResults = byId("capacity-results");
  const capacityReset = byId("capacity-reset");

  function renderCapacityForm() {
    for (const input of capacity.inputs) {
      const field = node("div", "capacity-field");
      const control = node("input", "capacity-input");
      control.id = "capacity-" + input.id;
      control.type = "number";
      control.required = true;
      control.min = input.min;
      control.max = input.max;
      control.step = input.step;
      control.value = capacity.defaults[input.id];
      const label = node("label", "", input.label);
      label.htmlFor = control.id;
      const unit = node("span", "capacity-unit", input.unit);
      unit.id = control.id + "-unit";
      control.setAttribute("aria-describedby", unit.id);
      const controlLine = node("div", "capacity-control");
      controlLine.append(control, unit);
      field.append(label, controlLine, sourceLink(input.source));
      capacityFields.set(input.id, control);
      capacityForm.append(field);
    }
    capacityForm.addEventListener("input", renderCapacity);
    capacityForm.addEventListener("submit", (event) => event.preventDefault());
    capacityReset.addEventListener("click", () => {
      for (const [id, field] of capacityFields) field.value = capacity.defaults[id];
      renderCapacity();
    });
    renderCapacity();
  }

  function metric(label, value, unit, formula) {
    const panel = node("div", "metric");
    panel.append(node("span", "metric-label", label), node("strong", "metric-value", format(value)), node("span", "metric-unit", unit), node("p", "metric-formula", formula));
    return panel;
  }

  function renderCapacity() {
    const fieldList = Array.from(capacityFields.values());
    const values = Object.fromEntries(Array.from(capacityFields, ([id, input]) => [id, input.valueAsNumber]));
    if (fieldList.some((field) => !field.validity.valid)) {
      const invalidField = fieldList.find((field) => !field.validity.valid);
      const label = invalidField.labels[0].textContent;
      capacityResults.replaceChildren(node("p", "capacity-status", "Enter a value from " + invalidField.min + " to " + invalidField.max + " for " + label.toLowerCase() + "."));
      return;
    }
    if (values.peak < values.sustained) {
      capacityResults.replaceChildren(node("p", "capacity-status", "Peak signals per second must be at least sustained signals per second."));
      return;
    }

    const eligibleFraction = values.eligible / 100;
    const peakCalls = values.peak * eligibleFraction * values.calls * 60;
    const stressCalls = peakCalls * capacity.multiplier;
    const dailyTokens = values.sustained * 86400 * eligibleFraction * values.tokens;
    const peakWithin = peakCalls <= values.quota;
    const stressWithin = stressCalls <= values.quota;
    const quotaDifference = Math.abs(values.quota - stressCalls);
    const status = node("div", "capacity-status");
    status.dataset.status = stressWithin ? "success" : "attention";
    const peakLabel = peakWithin ? "Peak fits the assumed quota." : "Peak exceeds the assumed quota.";
    const stressLabel = stressWithin ? format(quotaDifference) + " calls/min to spare at " + capacity.multiplier + "×." : "Stress demand exceeds the quota by " + format(quotaDifference) + " calls/min.";
    status.append(node("strong", "", peakLabel), node("p", "", stressLabel));

    capacityResults.replaceChildren(
      metric("Peak model demand", peakCalls, "calls/min", format(values.peak) + " × " + format(values.eligible) + "% × " + format(values.calls) + " × 60"),
      metric(capacity.multiplier + "× stress demand", stressCalls, "calls/min", format(peakCalls) + " × " + capacity.multiplier),
      metric("Sustained token ceiling", dailyTokens, "tokens/day", format(values.sustained) + " × 86,400 × " + format(values.eligible) + "% × " + format(values.tokens)),
      status
    );
  }

  function renderEvidence() {
    const requirements = byId("requirements-list");
    for (const requirement of data.requirements) {
      const item = entry(requirements, "requirement");
      item.id = "requirement-" + requirement.id;
      item.tabIndex = -1;
      item.append(node("span", "requirement-id", requirement.id), node("h3", "", requirement.title), node("p", "", requirement.description), sourceLink(requirement.source));
      requirements.append(item);
    }

    const targets = byId("target-list");
    for (const target of data.targets) {
      const item = entry(targets, "target");
      item.append(node("span", "target-id", target.id), node("h3", "", target.label), node("p", "", target.value), sourceLink(target.source));
      targets.append(item);
    }

    const citations = byId("source-list");
    for (const source of data.sources) {
      const item = entry(citations, "source-item");
      item.id = "source-" + source.id;
      item.tabIndex = -1;
      item.append(node("strong", "", source.label), node("p", "", source.detail));
      citations.append(item);
    }

  }

  function revealTarget(id) {
    const target = byId(id);
    if (!target) return null;
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    return target;
  }

  // Expand collapsed evidence before the browser acts on deep links.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.('a[href^="#"]');
    const id = anchor?.hash.slice(1);
    if (!id) return;
    const target = revealTarget(id);
    if (target?.hasAttribute("tabindex")) {
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  });

  const themeToggle = byId("theme-toggle");
  const themeLabel = themeToggle.querySelector("[data-theme-label]");
  function updateTheme(theme, persist) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === "dark";
    const label = dark ? "Use light theme" : "Use dark theme";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("aria-pressed", String(dark));
    if (themeLabel) themeLabel.textContent = dark ? "Light mode" : "Dark mode";
    if (persist) {
      try {
        localStorage.setItem("kata-theme", theme);
      } catch {
        // Presentation files must remain usable when storage is restricted.
      }
    }
  }
  themeToggle.addEventListener("click", () => updateTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));

  document.title = data.title + " | " + data.team;
  const titleWords = data.title.split(" ");
  byId("kata-title").replaceChildren(titleWords.slice(0, -2).join(" ") + " ", node("span", "", titleWords.slice(-2).join(" ")));

  renderEvidence();
  renderArchitecture();
  renderCapacityForm();
  renderTrace(false);
  updateTheme(document.documentElement.dataset.theme || "dark", false);

  function openDeepLink() {
    const target = revealTarget(window.location.hash.slice(1));
    if (target?.closest("details")) target.scrollIntoView();
  }
  window.addEventListener("hashchange", openDeepLink);
  if (window.location.hash) requestAnimationFrame(openDeepLink);
}());
