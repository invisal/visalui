/**
 * Shared by everything that floats over the page. It opens at once, because a
 * menu is used many times a day, and only fades on the way out.
 */
export const popup =
  "rounded-lg bg-popup text-text shadow-popup outline-none transition-opacity duration-100 data-ending-style:opacity-0 motion-reduce:transition-none";

/** A row in a menu or a select. Taller on touch screens. */
export const popupItem =
  "flex h-8 cursor-default items-center gap-2 rounded-md px-2 outline-none select-none data-disabled:opacity-50 data-highlighted:bg-text/7 pointer-coarse:h-11 [&>svg]:size-4 [&>svg]:shrink-0";
