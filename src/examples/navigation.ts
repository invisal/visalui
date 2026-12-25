import { useSyncExternalStore, type MouseEvent } from "react";

// A stand-in for a real router, so the examples have working URLs.
function subscribe(onChange: () => void) {
  addEventListener("popstate", onChange);
  return () => removeEventListener("popstate", onChange);
}

export function usePath() {
  return useSyncExternalStore(subscribe, () => location.pathname);
}

/** Props for a link that changes the URL without reloading the page. */
export function linkTo(href: string) {
  return {
    href,
    onClick(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      history.pushState(null, "", href);
      dispatchEvent(new PopStateEvent("popstate"));
    },
  };
}
