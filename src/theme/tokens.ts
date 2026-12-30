export const colors = {
  page: '#ECEFF0',
  surface: '#FFFFFF',
  heading: '#1B2A33',
  body: '#43535C',
  border: '#7A8790',
  neutral: '#56646D',
  pressed: '#DDE3E6',
  painMark: 'rgba(198, 40, 40, 0.35)',
  shade: 'rgba(27, 42, 51, 0.55)',
  accent: '#2E7D32',
  person: '#8F7A00',
  verb: '#2E7D32',
  describe: '#1565C0',
  thing: '#D35400',
  question: '#7B1FA2',
  refuse: '#C62828',
  social: '#AD1457',
} as const;

/** Behind the squares only when an adult turns on full colour (D11). */
export const fills = {
  person: '#FFF0A6',
  verb: '#CBEBC3',
  describe: '#CBE2FB',
  thing: '#FFD9B5',
  question: '#E5D2F6',
  refuse: '#FBCACA',
  social: '#F9CEE1',
} as const;

export const dimensions = {
  // A tablet has at least this much space on its short side (D4).
  tabletShortSide: 600,
  touchTarget: 48,
  gap: 8,
  squareMin: 72,
  wordSmallest: 12,
  radius: 14,
  controlBorder: 2,
  selectedBorder: 4,
  disabledOpacity: 0.45,

  urgentRowHeight: 96,

  speakingRing: 4,
  textLineHeight: 1.3,
  // How far the device's larger text can grow around the board. More would
  // push words out of their squares (D4, C22). The adult area has no limit.
  maxTextScale: 1.2,
  // How long hidden words stay on the board after "show all" (S7).
  revealTime: 60000,
  largeTextPadding: 32,

  // Below this width, a tablet puts the buttons under the sentence bar.
  wideSentenceBar: 900,

  // The adult area.
  adultHold: 3000,
  dragHold: 400,
  dragScale: 1.05,
  hintTime: 5000,
  hintWidth: 260,
  holdBar: 8,
  adultText: 18,
  adultGridText: 16,
  adultTitle: 24,
  adultPadding: 16,
  adultPanel: 360,
  adultList: 900,
  adultPicture: 56,
  adultPreview: 420,
  adultDialog: 520,
  adultDialogPicture: 240,
  adultPickerTile: 116,
  typingHeight: 144,

  // The drawn body, and how tall it must be for its parts to be touched.
  bodyRatio: 0.5,
  bodyTouchHeight: 384,
  bodyMinHeight: 200,

  // Shapes of the drawn icons, as parts of the icon's size.
  iconStroke: 0.1,

  // The phone that Replit's Preview draws around the web page.
  previewCameraSpace: 54,
  previewCornerSpace: 26,

  // The startup screen.
  pageInset: 12,
  contentMaxWidth: 620,
  webTopInset: 67,
  webBottomInset: 34,
  nativeTopInset: 24,
  nativeBottomInset: 24,
  accentWidth: 48,
  accentHeight: 4,
  accentRadius: 2,
  accentSpacing: 24,
  titleSpacing: 12,
  titleSize: 22,
  taglineSize: 18,
  taglineLineHeight: 28,
  statusSpacing: 24,
  statusSize: 16,
  statusLineHeight: 25,
} as const;

/** Sizes that differ between a tablet and a phone. */
export type Layout = {
  wide: boolean;
  padding: number;
  sentenceHeight: number;
  sentenceText: number;
  sentencePicture: number;
  /** With more words than this, the bar shows only text, so more fit. */
  sentencePictureWords: number;
  controlHeight: number;
  controlText: number;
  controlIcon: number;
  speakText: number;
  speakWidth: number;
  controlWidth: number;
  folderHeight: number;
  folderText: number;
  folderTabWidth: number;
  folderTabHeight: number;
  squareBorder: number;
  /** The word's size, as a part of the square's height. */
  wordShare: number;
  /** The same for its width. The smaller of the two is used. */
  wordShareWidth: number;
  wordMin: number;
  wordMax: number;
  folderMark: number;
  backWidth: number;
  /** The next and previous buttons of a long folder. */
  turnWidth: number;
  moreFolderWidth: number;
  moreFolderHeight: number;
  backText: number;
  largeText: number;
};

export const tabletLayout: Layout = {
  wide: true,
  padding: 14,
  sentenceHeight: 96,
  sentenceText: 22,
  sentencePicture: 48,
  sentencePictureWords: 6,
  controlHeight: 96,
  controlText: 19,
  controlIcon: 36,
  speakText: 26,
  speakWidth: 160,
  controlWidth: 100,
  folderHeight: 104,
  folderText: 20,
  folderTabWidth: 72,
  folderTabHeight: 12,
  squareBorder: 5,
  wordShare: 0.21,
  wordShareWidth: 0.21,
  wordMin: 16,
  wordMax: 34,
  folderMark: 30,
  backWidth: 200,
  turnWidth: 120,
  moreFolderWidth: 200,
  moreFolderHeight: 160,
  backText: 28,
  largeText: 72,
};

export const phoneLayout: Layout = {
  wide: false,
  padding: 8,
  sentenceHeight: 58,
  sentenceText: 17,
  sentencePicture: 26,
  sentencePictureWords: 5,
  controlHeight: 48,
  controlText: 16,
  controlIcon: 22,
  speakText: 19,
  speakWidth: 140,
  controlWidth: 100,
  folderHeight: 60,
  folderText: 16,
  folderTabWidth: 26,
  folderTabHeight: 7,
  squareBorder: 3,
  wordShare: 0.21,
  wordShareWidth: 0.21,
  wordMin: 17,
  wordMax: 24,
  folderMark: 20,
  backWidth: 104,
  turnWidth: 78,
  moreFolderWidth: 104,
  moreFolderHeight: 104,
  backText: 20,
  largeText: 44,
};
