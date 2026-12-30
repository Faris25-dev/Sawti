import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';

/** Only a browser needs this. See dragSurface.web.ts. */
export function useDragSurface(
  _surface: RefObject<ComponentRef<typeof View> | null>,
  _dragging: RefObject<unknown>,
): void {}
