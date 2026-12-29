import { StyleSheet, View } from 'react-native';
import { colors, marks } from '../theme/tokens';

const drawn: ReadonlySet<string> = new Set([
  'i',
  'you',
  'this',
  'what',
  'where',
  'want',
  'like',
  'go',
  'eat',
  'drink',
  'play',
  'more',
  'do',
  'look',
  'open',
  'come',
  'help',
  'wait',
  'toilet',
  'yes',
  'no',
  'not',
  'stop',
  'hurts',
]);

export function hasMark(id: string) {
  return drawn.has(id);
}

/** A picture drawn from simple shapes, in the colour of the word's type. */
export function BoardSymbolMark({ id, color }: { id: string; color: string }) {
  return (
    <View style={styles.frame} accessible={false}>
      <SymbolGlyph symbolId={id} color={color} />
    </View>
  );
}

function SymbolGlyph({
  symbolId,
  color,
}: {
  symbolId: string;
  color: string;
}) {
  const filled = { backgroundColor: color };
  const stroked = { borderColor: color };

  switch (symbolId) {
    case 'i':
      return <Person color={color} />;
    case 'you':
      return (
        <View style={styles.pair}>
          <Person color={color} />
          <Person color={color} />
        </View>
      );
    case 'this':
      return (
        <View style={[styles.ring, stroked]}>
          <View style={[styles.ringDot, filled]} />
        </View>
      );
    case 'what':
      return <Question color={color} />;
    case 'where':
      return (
        <View style={styles.pin}>
          <View style={[styles.pinRing, stroked]}>
            <View style={[styles.pinDot, filled]} />
          </View>
          <View style={[styles.pinTail, filled]} />
        </View>
      );
    case 'want':
      return (
        <View style={styles.hand}>
          <View style={[styles.handPalm, filled]} />
          <View style={[styles.handFinger, styles.handFingerOne, filled]} />
          <View style={[styles.handFinger, styles.handFingerTwo, filled]} />
        </View>
      );
    case 'like':
      return (
        <View style={styles.heart}>
          <View style={[styles.heartLobe, styles.heartLobeStart, filled]} />
          <View style={[styles.heartLobe, styles.heartLobeEnd, filled]} />
          <View style={[styles.heartBase, filled]} />
        </View>
      );
    case 'go':
      return <Arrow color={color} />;
    case 'eat':
      return (
        <View style={styles.plate}>
          <View style={[styles.plateRing, stroked]} />
          <View style={[styles.plateFood, filled]} />
          <View style={[styles.utensil, filled]} />
        </View>
      );
    case 'drink':
      return (
        <View style={styles.cup}>
          <View style={[styles.cupBody, stroked]} />
          <View style={[styles.cupHandle, stroked]} />
          <View style={[styles.cupBase, filled]} />
        </View>
      );
    case 'play':
      return (
        <View style={styles.play}>
          <View style={[styles.playTriangle, { borderStartColor: color }]} />
        </View>
      );
    case 'more':
      return <Plus color={color} />;
    case 'do':
      return (
        <View style={[styles.gear, stroked]}>
          <View style={[styles.gearCenter, filled]} />
          <View style={[styles.gearDot, styles.gearDotStart, filled]} />
          <View style={[styles.gearDot, styles.gearDotEnd, filled]} />
        </View>
      );
    case 'look':
      return (
        <View style={[styles.eye, stroked]}>
          <View style={[styles.eyeDot, filled]} />
        </View>
      );
    case 'open':
      return (
        <View style={[styles.door, stroked]}>
          <View style={[styles.doorPanel, stroked]} />
          <View style={[styles.doorKnob, filled]} />
        </View>
      );
    case 'come':
      return (
        <View style={styles.come}>
          <View style={[styles.comeStem, filled]} />
          <View style={[styles.comeArrowStart, stroked]} />
          <View style={[styles.comeArrowEnd, stroked]} />
        </View>
      );
    case 'help':
      return <Plus color={color} outlined />;
    case 'wait':
      return (
        <View style={[styles.clock, stroked]}>
          <View style={[styles.clockHand, filled]} />
          <View style={[styles.clockHandShort, filled]} />
        </View>
      );
    case 'toilet':
      return (
        <View style={styles.toilet}>
          <View style={[styles.toiletTank, stroked]} />
          <View style={[styles.toiletSeat, filled]} />
          <View style={[styles.toiletBowl, stroked]} />
        </View>
      );
    case 'yes':
      return (
        <View style={styles.check}>
          <View style={[styles.checkShort, filled]} />
          <View style={[styles.checkLong, filled]} />
        </View>
      );
    case 'no':
      return (
        <View style={[styles.ring, stroked]}>
          <View style={[styles.slash, filled]} />
        </View>
      );
    case 'not':
      return (
        <View style={[styles.notRing, stroked]}>
          <View style={[styles.notLine, filled]} />
        </View>
      );
    case 'stop':
      return (
        <View style={styles.hand}>
          <View style={[styles.stopPalm, filled]} />
          <View style={[styles.stopFinger, filled]} />
        </View>
      );
    case 'hurts':
      return (
        <View style={styles.hurt}>
          <View style={[styles.hurtBandage, stroked]}>
            <View style={[styles.hurtCross, filled]} />
          </View>
          <View style={[styles.hurtSpark, filled]} />
        </View>
      );
    default:
      return null;
  }
}

function Person({ color }: { color: string }) {
  return (
    <View style={styles.person}>
      <View style={[styles.head, { backgroundColor: color }]} />
      <View style={[styles.shoulders, { backgroundColor: color }]} />
    </View>
  );
}

function Question({ color }: { color: string }) {
  return (
    <View style={styles.question}>
      <View style={[styles.questionDot, { backgroundColor: color }]} />
      <View style={[styles.questionTail, { backgroundColor: color }]} />
    </View>
  );
}

/** Points left, the way Arabic reads. Moved by transforms, so it is the same on the web and on a device. */
function Arrow({ color }: { color: string }) {
  return (
    <View style={styles.arrow}>
      <View style={[styles.arrowStem, { backgroundColor: color }]} />
      <View style={[styles.arrowHead, styles.arrowHeadUpper, { backgroundColor: color }]} />
      <View style={[styles.arrowHead, styles.arrowHeadLower, { backgroundColor: color }]} />
    </View>
  );
}

function Plus({ color, outlined = false }: { color: string; outlined?: boolean }) {
  return (
    <View style={[styles.plus, outlined && styles.plusOutlined, outlined && { borderColor: color }]}>
      <View style={[styles.plusHorizontal, { backgroundColor: color }]} />
      <View style={[styles.plusVertical, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: marks.markFrameWidth, height: marks.markFrameHeight, alignItems: 'center', justifyContent: 'center' },
  person: { alignItems: 'center', justifyContent: 'center', gap: marks.markGap },
  pair: { flexDirection: 'row', gap: marks.markGap, transform: [{ scale: marks.markPairScale }] },
  head: { width: marks.markPersonHeadSize, height: marks.markPersonHeadSize, borderRadius: marks.markPersonHeadSize },
  shoulders: { width: marks.markShoulderWidth, height: marks.markShoulderHeight, borderTopStartRadius: marks.markShoulderWidth / 2, borderTopEndRadius: marks.markShoulderWidth / 2 },
  ring: { width: marks.markCircleSize, height: marks.markCircleSize, borderRadius: marks.markCircleSize / 2, borderWidth: marks.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  ringDot: { width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize },
  question: { width: marks.markBoxSize, height: marks.markBoxSize, borderRadius: marks.markBoxSize / 2, borderWidth: marks.markBorderWidth, borderColor: colors.question, alignItems: 'center', justifyContent: 'center' },
  questionDot: { width: marks.markQuestionDotSize, height: marks.markQuestionDotSize, borderRadius: marks.markQuestionDotSize, marginTop: marks.markQuestionDotTopMargin },
  questionTail: { width: marks.markQuestionTailWidth, height: marks.markQuestionTailHeight, borderRadius: marks.markQuestionTailWidth, marginTop: marks.markGap - marks.hairlineWidth },
  pin: { alignItems: 'center', justifyContent: 'center' },
  pinRing: { width: marks.markCircleSize, height: marks.markCircleSize, borderRadius: marks.markCircleSize / 2, borderWidth: marks.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  pinDot: { width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize },
  pinTail: { position: 'absolute', width: marks.markStrokeWidth, height: marks.markStrokeWidth, bottom: marks.edgeInsetZero, transform: [{ rotate: marks.clearLineRotation }] },
  hand: { width: marks.markHandWidth, height: marks.markHandHeight, alignItems: 'center', justifyContent: 'center' },
  handPalm: { width: marks.markHandWidth, height: marks.markActionDotSize, borderRadius: marks.markGap },
  handFinger: { position: 'absolute', width: marks.markActionDotSmallSize, height: marks.markShortLineWidth, borderRadius: marks.markGap, top: marks.edgeInsetZero },
  handFingerOne: { start: marks.markActionDotOffset },
  handFingerTwo: { end: marks.markActionDotOffset },
  heart: { width: marks.markCircleSize, height: marks.markCircleSize },
  heartLobe: { position: 'absolute', width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize, top: marks.edgeInsetZero },
  heartLobeStart: { start: marks.edgeInsetZero },
  heartLobeEnd: { end: marks.edgeInsetZero },
  heartBase: { position: 'absolute', width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, start: marks.markCircleSize / 4, top: marks.markCircleSize / 4, transform: [{ rotate: marks.clearLineRotation }] },
  arrow: { width: marks.markActionWidth, height: marks.markActionHeight, alignItems: 'center', justifyContent: 'center' },
  arrowStem: { width: marks.markArrowStemWidth, height: marks.markStrokeWidth, borderRadius: marks.markStrokeWidth },
  arrowHead: { position: 'absolute', width: marks.markArrowHeadLength, height: marks.markStrokeWidth, borderRadius: marks.markStrokeWidth },
  arrowHeadUpper: { transform: [{ translateX: -marks.markArrowHeadShift }, { translateY: -marks.markArrowHeadSpread }, { rotate: marks.undoArrowRotation }] },
  arrowHeadLower: { transform: [{ translateX: -marks.markArrowHeadShift }, { translateY: marks.markArrowHeadSpread }, { rotate: marks.clearLineRotation }] },
  plate: { width: marks.markPlateSize, height: marks.markPlateSize, alignItems: 'center', justifyContent: 'center' },
  plateRing: { position: 'absolute', width: marks.markPlateSize, height: marks.markPlateSize, borderRadius: marks.markPlateSize / 2, borderWidth: marks.markBorderWidth },
  plateFood: { width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize },
  utensil: { position: 'absolute', width: marks.hairlineWidth, height: marks.markLongLineWidth, start: marks.edgeInsetZero, top: marks.markActionDotOffset },
  cup: { width: marks.markCupWidth, height: marks.markCupHeight, alignItems: 'center', justifyContent: 'center' },
  cupBody: { position: 'absolute', width: marks.markCupWidth, height: marks.markLongLineWidth, borderWidth: marks.markBorderWidth, borderBottomStartRadius: marks.markGap, borderBottomEndRadius: marks.markGap },
  cupHandle: { position: 'absolute', width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, end: marks.edgeInsetZero, borderWidth: marks.markBorderWidth, borderRadius: marks.markSmallCircleSize },
  cupBase: { position: 'absolute', width: marks.markLongLineWidth, height: marks.markStrokeWidth, bottom: marks.edgeInsetZero },
  play: { width: marks.markCircleSize, height: marks.markCircleSize, borderRadius: marks.markCircleSize / 2, borderWidth: marks.markBorderWidth, borderColor: colors.verb, alignItems: 'center', justifyContent: 'center' },
  playTriangle: { width: marks.edgeInsetZero, height: marks.edgeInsetZero, borderTopWidth: marks.markStrokeWidth, borderBottomWidth: marks.markStrokeWidth, borderStartWidth: marks.markLongLineWidth, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderStartColor: colors.verb },
  plus: { width: marks.markCircleSize, height: marks.markCircleSize, alignItems: 'center', justifyContent: 'center' },
  plusOutlined: { borderWidth: marks.markBorderWidth, borderRadius: marks.markCircleSize / 2 },
  plusHorizontal: { position: 'absolute', width: marks.markLongLineWidth, height: marks.markStrokeWidth, borderRadius: marks.markStrokeWidth },
  plusVertical: { position: 'absolute', width: marks.markStrokeWidth, height: marks.markLongLineWidth, borderRadius: marks.markStrokeWidth },
  gear: { width: marks.markCircleSize, height: marks.markCircleSize, borderWidth: marks.markBorderWidth, borderRadius: marks.markCircleSize / 2, alignItems: 'center', justifyContent: 'center' },
  gearCenter: { width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize },
  gearDot: { position: 'absolute', width: marks.markActionDotSmallSize, height: marks.markActionDotSmallSize, borderRadius: marks.markActionDotSmallSize },
  gearDotStart: { start: marks.edgeInsetZero, top: marks.markActionDotOffset },
  gearDotEnd: { end: marks.edgeInsetZero, bottom: marks.markActionDotOffset },
  eye: { width: marks.markEyeWidth, height: marks.markEyeHeight, borderWidth: marks.markBorderWidth, borderRadius: marks.markCircleSize / 2, alignItems: 'center', justifyContent: 'center' },
  eyeDot: { width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderRadius: marks.markSmallCircleSize },
  door: { width: marks.markDoorWidth, height: marks.markDoorHeight, borderWidth: marks.markBorderWidth, borderTopStartRadius: marks.markGap, borderTopEndRadius: marks.markGap, justifyContent: 'center' },
  doorPanel: { position: 'absolute', start: marks.markActionDotOffset, top: marks.markActionDotOffset, bottom: marks.markActionDotOffset, width: marks.markShortLineWidth, borderStartWidth: marks.markBorderWidth, borderEndWidth: marks.markBorderWidth },
  doorKnob: { position: 'absolute', end: marks.markActionDotOffset, width: marks.markActionDotSmallSize, height: marks.markActionDotSmallSize, borderRadius: marks.markActionDotSmallSize },
  come: { width: marks.markCircleSize, height: marks.markCircleSize, justifyContent: 'center' },
  comeStem: { width: marks.markLongLineWidth, height: marks.markStrokeWidth, alignSelf: 'center' },
  comeArrowStart: { position: 'absolute', start: marks.edgeInsetZero, width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderStartWidth: marks.markBorderWidth, borderBottomWidth: marks.markBorderWidth, transform: [{ rotate: marks.undoArrowRotation }] },
  comeArrowEnd: { position: 'absolute', end: marks.edgeInsetZero, width: marks.markSmallCircleSize, height: marks.markSmallCircleSize, borderEndWidth: marks.markBorderWidth, borderBottomWidth: marks.markBorderWidth, transform: [{ rotate: marks.clearLineRotation }] },
  clock: { width: marks.markCircleSize, height: marks.markCircleSize, borderRadius: marks.markCircleSize / 2, borderWidth: marks.markBorderWidth },
  clockHand: { position: 'absolute', start: marks.markCircleSize / 2, top: marks.markActionDotOffset, width: marks.markBorderWidth, height: marks.markClockHandLength, borderRadius: marks.markBorderWidth },
  clockHandShort: { position: 'absolute', start: marks.markCircleSize / 2, top: marks.markCircleSize / 2, width: marks.markClockHandLength, height: marks.markBorderWidth, borderRadius: marks.markBorderWidth },
  toilet: { width: marks.markCircleSize, height: marks.markCircleSize, justifyContent: 'center', alignItems: 'center' },
  toiletTank: { width: marks.markShortLineWidth, height: marks.markShortLineWidth, borderWidth: marks.markBorderWidth },
  toiletSeat: { width: marks.markLongLineWidth, height: marks.markStrokeWidth, borderRadius: marks.markStrokeWidth },
  toiletBowl: { width: marks.markShortLineWidth, height: marks.markShortLineWidth, borderWidth: marks.markBorderWidth, borderBottomStartRadius: marks.markGap, borderBottomEndRadius: marks.markGap },
  check: { width: marks.markCircleSize, height: marks.markCircleSize, transform: [{ rotate: marks.clearLineRotation }] },
  checkShort: { position: 'absolute', width: marks.markStrokeWidth, height: marks.markShortLineWidth, start: marks.markActionDotOffset, bottom: marks.markActionDotOffset, borderRadius: marks.markStrokeWidth },
  checkLong: { position: 'absolute', width: marks.markStrokeWidth, height: marks.markLongLineWidth, end: marks.markActionDotOffset, bottom: marks.markActionDotOffset, borderRadius: marks.markStrokeWidth },
  slash: { width: marks.markSlashWidth, height: marks.markSlashHeight, borderRadius: marks.markGap, transform: [{ rotate: marks.clearLineRotation }] },
  notRing: { width: marks.markCircleSize, height: marks.markCircleSize, borderRadius: marks.markCircleSize / 2, borderWidth: marks.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  notLine: { width: marks.markLongLineWidth, height: marks.markStrokeWidth, borderRadius: marks.markStrokeWidth },
  stopPalm: { width: marks.markHandWidth, height: marks.markHandHeight, borderRadius: marks.markGap },
  stopFinger: { position: 'absolute', width: marks.markActionDotSmallSize, height: marks.markShortLineWidth, top: marks.edgeInsetZero, borderRadius: marks.markGap },
  hurt: { width: marks.markCircleSize, height: marks.markCircleSize, alignItems: 'center', justifyContent: 'center' },
  hurtBandage: { width: marks.markLongLineWidth, height: marks.markSmallCircleSize, borderWidth: marks.markBorderWidth, borderRadius: marks.markGap, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: marks.undoArrowRotation }] },
  hurtCross: { width: marks.markShortLineWidth, height: marks.markBorderWidth },
  hurtSpark: { position: 'absolute', width: marks.markBorderWidth, height: marks.markBorderWidth, end: marks.edgeInsetZero, top: marks.edgeInsetZero },
});
