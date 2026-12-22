window.__ModuleLoader__.load({
  id: "dsh-whale-fantasy-skin-center-fix",
  factory() {
    const BLUR_ATTR = "data-dsh-skin-background-blur";
    const STYLE = [
      'html[data-dsh-skin="whale-fantasy"] body > [' + BLUR_ATTR + '] {',
      "  z-index: 1 !important;",
      "}",
      'html[data-dsh-skin="whale-fantasy"] body [data-dsh-skin-layer="background"]::after {',
      "  content: '';",
      "  position: absolute;",
      "  inset: 0;",
      "  pointer-events: none;",
      "  background-color: #05070D;",
      "  opacity: var(--dsw-skin-scrim, 0);",
      "}",
    ].join("\n");

    function isBackgroundBlurLayer(node) {
      if (node.nodeType !== 1 || node.tagName !== "DIV") return false;
      if (node.getAttribute("aria-hidden") !== "true") return false;
      if (node.hasAttribute("data-dsh-skin-layer") || node.hasAttribute("data-dsh-composer-frost")) return false;
      const style = node.style;
      const filter =
        style.backdropFilter ||
        style.getPropertyValue("backdrop-filter") ||
        style.getPropertyValue("-webkit-backdrop-filter");
      return typeof filter === "string" && filter.indexOf("blur(") !== -1;
    }

    function markBlurLayer(node) {
      if (isBackgroundBlurLayer(node) && !node.hasAttribute(BLUR_ATTR)) {
        node.setAttribute(BLUR_ATTR, "");
      }
    }

    return {
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement("style");
          style.setAttribute("data-dsh-whale-fantasy-skin-center-fix", "");
          style.textContent = STYLE;
          document.head.appendChild(style);

          if (document.body !== null) {
            for (const node of document.body.children) markBlurLayer(node);
          }

          const observer = new MutationObserver((records) => {
            for (const record of records) {
              for (const node of record.addedNodes) {
                if (node.nodeType === 1) markBlurLayer(node);
              }
            }
          });
          if (document.body !== null) observer.observe(document.body, { childList: true });

          return () => {
            observer.disconnect();
            style.remove();
          };
        }, "whale-fantasy-skin-center-fix: background controls");
      },
    };
  },
});
