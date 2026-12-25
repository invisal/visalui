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
      history.pushState({ inApp: true }, "", href);
      dispatchEvent(new PopStateEvent("popstate"));
    },
  };
}

/** Like the browser's Back, but goes to parent if this page was opened directly. */
export function goBack(parent: string) {
  if (history.state?.inApp) return history.back();
  history.replaceState(null, "", parent);
  dispatchEvent(new PopStateEvent("popstate"));
}
