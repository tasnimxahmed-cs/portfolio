// Server-safe constants for the motion preference (see motion-store.ts).
export const MOTION_KEY = "motion";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const BOOT_KEY = "booted";

/**
 * Runs inline in <body> before anything paints. Keep it tiny and dependency-free.
 * Sets html[data-motion] and, on the first home-page visit of a session with
 * motion on, html[data-boot] for the CSS-only scope boot (DESIGN.md §9.3),
 * removed once it has played so later visits start drawn.
 */
export const MOTION_SCRIPT = `try{var d=document.documentElement,m=localStorage.getItem("${MOTION_KEY}");if(m!=="full"&&m!=="calm")m=matchMedia("${REDUCED_MOTION_QUERY}").matches?"calm":"full";d.dataset.motion=m;if(m==="full"&&location.pathname==="/"&&!sessionStorage.getItem("${BOOT_KEY}")){sessionStorage.setItem("${BOOT_KEY}","1");d.dataset.boot="";setTimeout(function(){delete d.dataset.boot},1200)}}catch(e){}`;
