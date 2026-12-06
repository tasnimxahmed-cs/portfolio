// Minimal stand-in for the design tool's runtime, injected into a mockup page
// by scripts/shoot.ts: inlines <dc-import>, expands <sc-for>/<sc-if> and fills
// {{…}} bindings from each file's own renderVals(). Plain JS on purpose: it
// runs in the browser untouched by the TypeScript loader.
window.__renderDc = function (imports) {
  class DCLogic {
    constructor(props) {
      this.props = props || {};
      this.state = {};
    }
    setState(next) {
      Object.assign(this.state, next);
    }
  }
  const valsOf = (script) => {
    if (!script || !script.trim()) return {};
    const Component = new Function("DCLogic", script + "\nreturn Component;")(DCLogic);
    return new Component({}).renderVals() || {};
  };
  const evalExpr = (expr, scope) => {
    try {
      return new Function(...Object.keys(scope), "return (" + expr + ");")(...Object.values(scope));
    } catch {
      return undefined;
    }
  };
  const BINDING = /\{\{\s*([\s\S]+?)\s*\}\}/g;
  const interp = (text, scope) =>
    text.replace(BINDING, (_, expr) => {
      const v = evalExpr(expr, scope);
      return v === undefined || v === null || typeof v === "function" ? "" : String(v);
    });
  const bindingOf = (el, attr) => {
    const m = (el.getAttribute(attr) || "").match(/^\{\{\s*([\s\S]+?)\s*\}\}$/);
    return m ? m[1] : "undefined";
  };
  const render = (node, scope) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        if (child.textContent.includes("{{")) child.textContent = interp(child.textContent, scope);
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = child.tagName.toLowerCase();
      if (tag === "dc-import") {
        const dc = imports[child.getAttribute("name") || ""];
        const tpl = document.createElement("template");
        tpl.innerHTML = dc ? dc.template.replace(/<helmet>[\s\S]*?<\/helmet>/, "") : "";
        render(tpl.content, dc ? valsOf(dc.script) : {});
        child.replaceWith(tpl.content);
        continue;
      }
      if (tag === "sc-for") {
        const list = evalExpr(bindingOf(child, "list"), scope);
        const as = child.getAttribute("as") || "item";
        const out = document.createDocumentFragment();
        for (const item of Array.isArray(list) ? list : []) {
          const copy = child.cloneNode(true);
          render(copy, { ...scope, [as]: item });
          out.append(...copy.childNodes);
        }
        child.replaceWith(out);
        continue;
      }
      if (tag === "sc-if") {
        if (evalExpr(bindingOf(child, "value"), scope)) {
          render(child, scope);
          child.replaceWith(...child.childNodes);
        } else child.remove();
        continue;
      }
      for (const attr of [...child.attributes]) {
        if (/^on/i.test(attr.name)) child.removeAttribute(attr.name);
        else if (attr.value.includes("{{")) child.setAttribute(attr.name, interp(attr.value, scope));
      }
      render(child, scope);
    }
  };
  const root = document.querySelector("x-dc");
  const script = document.querySelector('script[type="text/x-dc"]');
  if (root) render(root, valsOf(script ? script.textContent : ""));
};
