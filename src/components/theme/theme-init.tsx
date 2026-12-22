/**
 * Pre-paint theme bootstrap.
 *
 * Runs as the first element inside <body>, before any page content is
 * painted, so the correct palette is applied on first render and the user
 * never sees a flash of the wrong theme. It reads the persisted preference
 * ("cm-theme": light | system | dark) from localStorage, resolves "system"
 * against prefers-color-scheme, and stamps data-mode / data-theme plus the
 * matching color-scheme onto <html>. Keeping this inline avoids any extra
 * dependency or network round-trip.
 */
export function ThemeInitScript() {
  const source = `(function(){try{
var d=document.documentElement;
var m=localStorage.getItem("cm-theme")||"system";
var r=(m==="dark")?"dark":(m==="light")?"light":(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
d.setAttribute("data-mode",m);
d.setAttribute("data-theme",r);
d.style.colorScheme=r;
}catch(e){}})();`;

  return <script dangerouslySetInnerHTML={{ __html: source }} />;
}
