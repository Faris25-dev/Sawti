export const colors = {
  page: '#ECEFF0',
  surface: '#FFFFFF',
  heading: '#1B2A33',
  body: '#43535C',
  border: '#7A8790',
  neutral: '#56646D',
  pressed: '#DDE3E6',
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
  radius: 14,
  controlBorder: 2,
  selectedBorder: 4,
  disabledOpacity: 0.45,

  urgentRowHeight: 96,

  speakingRing: 4,
  textLineHeight: 1.3,
  largeTextPadding: 32,

  // Shapes of the drawn icons, as parts of the icon's size.
  iconStroke: 0.1,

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

/** The shapes of the drawn pictures. They are scaled to fit their space. */
export const marks = {
  hairlineWidth: 1,
  markFrameWidth: 34,
  markFrameHeight: 30,
  markGap: 3,
  markPersonHeadSize: 11,
  markShoulderWidth: 25,
  markShoulderHeight: 11,
  markBoxSize: 27,
  markBorderWidth: 2,
  markQuestionDotSize: 6,
  markQuestionDotTopMargin: -4,
  markQuestionTailWidth: 4,
  markQuestionTailHeight: 5,
  markSlashWidth: 3,
  markSlashHeight: 17,
  markActionWidth: 31,
  markActionHeight: 25,
  markActionDotSize: 10,
  markActionDotSmallSize: 6,
  markActionDotOffset: 1,
  markLongLineWidth: 18,
  markShortLineWidth: 10,
  markStrokeWidth: 3,
  markCircleSize: 22,
  markSmallCircleSize: 8,
  markHandWidth: 18,
  markHandHeight: 17,
  markCupWidth: 18,
  markCupHeight: 17,
  markEyeWidth: 24,
  markEyeHeight: 15,
  markDoorWidth: 18,
  markDoorHeight: 22,
  markPlateSize: 22,
  markClockHandLength: 7,
  markPairScale: 0.62,
  markArrowStemWidth: 24,
  markArrowHeadLength: 13,
  markArrowHeadShift: 7,
  markArrowHeadSpread: 4,
  undoArrowRotation: '-45deg',
  clearLineRotation: '45deg',
  edgeInsetZero: 0,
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
  wordMin: number;
  wordMax: number;
  folderMark: number;
  backWidth: number;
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
  wordMin: 16,
  wordMax: 34,
  folderMark: 30,
  backWidth: 380,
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
  folderHeight: 88,
  folderText: 16,
  folderTabWidth: 26,
  folderTabHeight: 7,
  squareBorder: 3,
  wordShare: 0.21,
  wordMin: 17,
  wordMax: 24,
  folderMark: 20,
  backWidth: 210,
  backText: 20,
  largeText: 44,
};
