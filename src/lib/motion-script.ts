// Server-safe constants for the motion preference (see motion-store.ts).
export const MOTION_KEY = "motion";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Runs inline in <body> before anything paints. Keep it tiny and dependency-free. */
export const MOTION_SCRIPT = `try{var d=document.documentElement,m=localStorage.getItem("${MOTION_KEY}");if(m!=="full"&&m!=="calm")m=matchMedia("${REDUCED_MOTION_QUERY}").matches?"calm":"full";d.dataset.motion=m}catch(e){}`;
