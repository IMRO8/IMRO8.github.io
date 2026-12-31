const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// "What are you hiring for?" filter. Results tagged with the chosen role move to the top of
// their section; the rest stay visible but dimmed, so no detail is hidden. The choice is kept
// in the URL (?role=privacy) so a tailored link can be shared.
const ROLES = {
  all: { label: "Show everything" },
  security: {
    label: "ML / AI security",
    pitch: "Raised prompt-injection detection for production AI agents from 39% to 87%, built a red-team bench for tool-using agents against the OWASP Agentic taxonomy, and developed membership-inference attacks that catch leakage black-box audits miss. Also teaches memory-exploitation labs.",
    keywords: ["Prompt injection", "DeBERTa classifier", "Red teaming", "OWASP ASI", "Membership inference", "Runtime policy enforcement", "GDB", "IDA", "Nessus"],
  },
  privacy: {
    label: "Privacy engineering",
    pitch: "Measures what privacy protections really cost: membership-inference attacks on tabular diffusion models (0.59 TPR at 0.1 FPR), DP-SGD under Opacus across privacy budgets, and feature-level audits that catch mode collapse accuracy hides.",
    keywords: ["Differential privacy", "DP-SGD", "Opacus", "Membership inference", "Synthetic data", "Privacy auditing", "PyTorch"],
  },
  agents: {
    label: "AI agents / LLM",
    pitch: "Builds production AI coding agents at aiTronix Labs: prompt-injection screening, per-project LLM budgets, human-in-the-loop review, multi-repo support, a prompt optimizer using textual gradients, and a 20-bug benchmark for agent patches.",
    keywords: ["LLM agents", "Agent evaluation", "Prompt optimization", "Langfuse", "LangChain", "MCP", "Temporal", "Cost observability", "Human-in-the-loop"],
  },
  engineering: {
    label: "ML engineering",
    pitch: "Ships and runs ML systems in production: LLM cost controls and observability, multi-repository platform support, infrastructure fixes such as clearing 100+ zombie-held PIDs, and evaluation benchmarks graded against hidden tests.",
    keywords: ["Python", "PyTorch", "scikit-learn", "Databricks", "PostgreSQL", "Redis", "AWS", "Linux", "Go", "TypeScript"],
  },
  research: {
    label: "Applied research",
    pitch: "Turns a vague claim into a controlled experiment: three tabular diffusion models against PrivBayes and DPWGAN across six datasets, 10 synthetic sets per configuration with 95% confidence intervals, and stress tests that isolate the real failure axis.",
    keywords: ["Experiment design", "Confidence intervals", "TabDDPM", "TabSyn", "CDTD", "PrivBayes", "KDE / PCA analysis"],
  },
};

const hiring = document.querySelector("#hiring");

if (hiring) {
  const group = hiring.querySelector(".roles");
  const pitch = hiring.querySelector(".pitch");
  const tagged = [...document.querySelectorAll("[data-roles]")];
  const original = tagged.map((el) => ({ el, parent: el.parentElement, next: el.nextElementSibling }));

  Object.entries(ROLES).forEach(([key, role]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.role = key;
    button.textContent = role.label;
    group.append(button);
  });

  const apply = (key) => {
    const role = ROLES[key] ? key : "all";

    // Restore document order, then lift matches to the top of each container.
    [...original].reverse().forEach(({ el, parent, next }) => parent.insertBefore(el, next && next.parentElement === parent ? next : null));
    let matches = 0;
    tagged.forEach((el) => {
      const match = role === "all" || el.dataset.roles.split(" ").includes(role);
      el.classList.toggle("is-dim", !match);
      if (match) matches += 1;
    });
    if (role !== "all") {
      [...new Set(tagged.map((el) => el.parentElement))].forEach((parent) => {
        const kids = [...parent.querySelectorAll(":scope > [data-roles]")];
        const marker = document.createComment("matches");
        parent.insertBefore(marker, kids[0]);
        kids.filter((el) => !el.classList.contains("is-dim")).forEach((el) => parent.insertBefore(el, marker));
        marker.remove();
      });
    }

    // Lead with whichever ledger section holds more matches (e.g. research findings for privacy roles).
    const fixed = document.querySelector("#fixed");
    const exposed = document.querySelector("#exposed");
    const live = (section) => section.querySelectorAll("[data-roles]:not(.is-dim)").length;
    if (role !== "all" && live(exposed) > live(fixed)) fixed.before(exposed);
    else fixed.after(exposed);

    group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.role === role)));
    pitch.hidden = role === "all";
    if (role !== "all") {
      pitch.querySelector(".pitch-text").textContent = ROLES[role].pitch;
      pitch.querySelector(".count").textContent = `${matches} of ${tagged.length} results are most relevant. They are listed first; the rest are dimmed below.`;
      pitch.querySelector(".kw").replaceChildren(...ROLES[role].keywords.map((k) => Object.assign(document.createElement("span"), { textContent: k })));
    }

    try {
      const url = new URL(window.location.href);
      if (role === "all") url.searchParams.delete("role");
      else url.searchParams.set("role", role);
      history.replaceState(null, "", url);
    } catch {
      // Sandboxed previews can block history updates; the filter still works without them.
    }
  };

  group.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-role]");
    if (button) apply(button.dataset.role);
  });

  hiring.hidden = false;
  apply(new URLSearchParams(window.location.search).get("role"));
}
