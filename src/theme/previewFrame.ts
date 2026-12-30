import { Platform } from 'react-native';
import { dimensions } from './tokens';

/**
 * Replit's Preview draws a phone around the web page. Its camera and round
 * corners cover the page, but the browser reports no safe area for them.
 * A phone's own browser and a published page do not need this.
 */
const insidePreview = Platform.OS === 'web' && window.self !== window.top;

export function previewFrameSpace(width: number, height: number) {
  const drawnPhone =
    insidePreview && width < dimensions.tabletShortSide && height > width;
  return drawnPhone
    ? {
        paddingTop: dimensions.previewCameraSpace,
        paddingBottom: dimensions.previewCornerSpace,
      }
    : null;
}
