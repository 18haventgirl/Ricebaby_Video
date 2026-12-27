// Keep the surrounding page still when moving through a dropdown or sidebar.
export function revealInScroller(container: HTMLElement, item: Element, stickyHeight = 0) {
  const top = container.getBoundingClientRect().top + container.clientTop;
  const bottom = top + container.clientHeight;
  const rect = item.getBoundingClientRect();
  if (rect.top < top + stickyHeight) container.scrollTop += rect.top - top - stickyHeight;
  else if (rect.bottom > bottom) container.scrollTop += rect.bottom - bottom;
}
