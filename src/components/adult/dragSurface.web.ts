import { useEffect, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

/**
 * While a square is dragged, a browser must not scroll the page or open its
 * own menu for a long press.
 */
export function useDragSurface(
  surface: RefObject<ComponentRef<typeof View> | null>,
  dragging: RefObject<unknown>,
): void {
  useEffect(() => {
    // On the web a View is an element of the page.
    const element = surface.current as unknown as HTMLElement | null;
    if (!element) return;
    const holdPage = (event: Event) => {
      if (dragging.current && event.cancelable) event.preventDefault();
    };
    const noMenu = (event: Event) => event.preventDefault();
    element.style.setProperty('-webkit-touch-callout', 'none');
    element.style.setProperty('user-select', 'none');
    element.style.setProperty('-webkit-user-select', 'none');
    element.addEventListener('touchmove', holdPage, { passive: false });
    element.addEventListener('contextmenu', noMenu);
    return () => {
      element.removeEventListener('touchmove', holdPage);
      element.removeEventListener('contextmenu', noMenu);
    };
  }, [surface, dragging]);
}
