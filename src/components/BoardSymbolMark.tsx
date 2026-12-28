import { StyleSheet, View } from 'react-native';
import type { MainBoardSymbol } from '../data/mainBoard';
import { colors, dimensions } from '../theme/tokens';

type Props = {
  symbol: MainBoardSymbol;
  color: string;
};

export function BoardSymbolMark({ symbol, color }: Props) {
  return (
    <View style={styles.frame} accessible={false}>
      <SymbolGlyph symbolId={symbol.icon} color={color} />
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
          <Person color={color} small />
          <Person color={color} small />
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
          <View style={[styles.comeArrowStart, filled]} />
          <View style={[styles.comeArrowEnd, filled]} />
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
      return (
        <View style={styles.social}>
          <View style={[styles.socialDot, filled]} />
          <View style={[styles.socialDot, filled]} />
        </View>
      );
  }
}

function Person({ color, small = false }: { color: string; small?: boolean }) {
  return (
    <View style={[styles.person, small && styles.smallPerson]}>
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

function Arrow({ color }: { color: string }) {
  return (
    <View style={styles.arrow}>
      <View style={[styles.arrowStem, { backgroundColor: color }]} />
      <View style={[styles.arrowHead, { borderEndColor: color }]} />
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
  frame: { width: dimensions.markFrameWidth, height: dimensions.markFrameHeight, alignItems: 'center', justifyContent: 'center' },
  person: { alignItems: 'center', justifyContent: 'center', gap: dimensions.markGap },
  smallPerson: { transform: [{ scale: dimensions.smallSymbolScale }] },
  pair: { flexDirection: 'row', gap: dimensions.markGap },
  head: { width: dimensions.markPersonHeadSize, height: dimensions.markPersonHeadSize, borderRadius: dimensions.markPersonHeadSize },
  shoulders: { width: dimensions.markShoulderWidth, height: dimensions.markShoulderHeight, borderTopStartRadius: dimensions.markShoulderWidth / 2, borderTopEndRadius: dimensions.markShoulderWidth / 2 },
  ring: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderRadius: dimensions.markCircleSize / 2, borderWidth: dimensions.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  ringDot: { width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize },
  question: { width: dimensions.markBoxSize, height: dimensions.markBoxSize, borderRadius: dimensions.markBoxSize / 2, borderWidth: dimensions.markBorderWidth, borderColor: colors.question, alignItems: 'center', justifyContent: 'center' },
  questionDot: { width: dimensions.markQuestionDotSize, height: dimensions.markQuestionDotSize, borderRadius: dimensions.markQuestionDotSize, marginTop: dimensions.markQuestionDotTopMargin },
  questionTail: { width: dimensions.markQuestionTailWidth, height: dimensions.markQuestionTailHeight, borderRadius: dimensions.markQuestionTailWidth, marginTop: dimensions.markGap - dimensions.hairlineWidth },
  pin: { alignItems: 'center', justifyContent: 'center' },
  pinRing: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderRadius: dimensions.markCircleSize / 2, borderWidth: dimensions.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  pinDot: { width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize },
  pinTail: { position: 'absolute', width: dimensions.markStrokeWidth, height: dimensions.markStrokeWidth, bottom: dimensions.edgeInsetZero, transform: [{ rotate: dimensions.clearLineRotation }] },
  hand: { width: dimensions.markHandWidth, height: dimensions.markHandHeight, alignItems: 'center', justifyContent: 'center' },
  handPalm: { width: dimensions.markHandWidth, height: dimensions.markActionDotSize, borderRadius: dimensions.markGap },
  handFinger: { position: 'absolute', width: dimensions.markActionDotSmallSize, height: dimensions.markShortLineWidth, borderRadius: dimensions.markGap, top: dimensions.edgeInsetZero },
  handFingerOne: { start: dimensions.markActionDotOffset },
  handFingerTwo: { end: dimensions.markActionDotOffset },
  heart: { width: dimensions.markCircleSize, height: dimensions.markCircleSize },
  heartLobe: { position: 'absolute', width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize, top: dimensions.edgeInsetZero },
  heartLobeStart: { start: dimensions.edgeInsetZero },
  heartLobeEnd: { end: dimensions.edgeInsetZero },
  heartBase: { position: 'absolute', width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, start: dimensions.markCircleSize / 4, top: dimensions.markCircleSize / 4, transform: [{ rotate: dimensions.clearLineRotation }] },
  arrow: { width: dimensions.markActionWidth, height: dimensions.markActionHeight, justifyContent: 'center' },
  arrowStem: { width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, borderRadius: dimensions.markStrokeWidth },
  arrowHead: { position: 'absolute', end: dimensions.edgeInsetZero, width: dimensions.markBoxSize, height: dimensions.markBoxSize, borderEndWidth: dimensions.markBorderWidth, borderTopWidth: dimensions.markBorderWidth, transform: [{ rotate: dimensions.undoArrowRotation }] },
  plate: { width: dimensions.markPlateSize, height: dimensions.markPlateSize, alignItems: 'center', justifyContent: 'center' },
  plateRing: { position: 'absolute', width: dimensions.markPlateSize, height: dimensions.markPlateSize, borderRadius: dimensions.markPlateSize / 2, borderWidth: dimensions.markBorderWidth },
  plateFood: { width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize },
  utensil: { position: 'absolute', width: dimensions.hairlineWidth, height: dimensions.markLongLineWidth, start: dimensions.edgeInsetZero, top: dimensions.markActionDotOffset },
  cup: { width: dimensions.markCupWidth, height: dimensions.markCupHeight, alignItems: 'center', justifyContent: 'center' },
  cupBody: { position: 'absolute', width: dimensions.markCupWidth, height: dimensions.markLongLineWidth, borderWidth: dimensions.markBorderWidth, borderBottomStartRadius: dimensions.markGap, borderBottomEndRadius: dimensions.markGap },
  cupHandle: { position: 'absolute', width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, end: dimensions.edgeInsetZero, borderWidth: dimensions.markBorderWidth, borderRadius: dimensions.markSmallCircleSize },
  cupBase: { position: 'absolute', width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, bottom: dimensions.edgeInsetZero },
  play: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderRadius: dimensions.markCircleSize / 2, borderWidth: dimensions.markBorderWidth, borderColor: colors.verb, alignItems: 'center', justifyContent: 'center' },
  playTriangle: { width: dimensions.edgeInsetZero, height: dimensions.edgeInsetZero, borderTopWidth: dimensions.markStrokeWidth, borderBottomWidth: dimensions.markStrokeWidth, borderStartWidth: dimensions.markLongLineWidth, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderStartColor: colors.verb },
  plus: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, alignItems: 'center', justifyContent: 'center' },
  plusOutlined: { borderWidth: dimensions.markBorderWidth, borderRadius: dimensions.markCircleSize / 2 },
  plusHorizontal: { position: 'absolute', width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, borderRadius: dimensions.markStrokeWidth },
  plusVertical: { position: 'absolute', width: dimensions.markStrokeWidth, height: dimensions.markLongLineWidth, borderRadius: dimensions.markStrokeWidth },
  gear: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderWidth: dimensions.markBorderWidth, borderRadius: dimensions.markCircleSize / 2, alignItems: 'center', justifyContent: 'center' },
  gearCenter: { width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize },
  gearDot: { position: 'absolute', width: dimensions.markActionDotSmallSize, height: dimensions.markActionDotSmallSize, borderRadius: dimensions.markActionDotSmallSize },
  gearDotStart: { start: dimensions.edgeInsetZero, top: dimensions.markActionDotOffset },
  gearDotEnd: { end: dimensions.edgeInsetZero, bottom: dimensions.markActionDotOffset },
  eye: { width: dimensions.markEyeWidth, height: dimensions.markEyeHeight, borderWidth: dimensions.markBorderWidth, borderRadius: dimensions.markCircleSize / 2, alignItems: 'center', justifyContent: 'center' },
  eyeDot: { width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderRadius: dimensions.markSmallCircleSize },
  door: { width: dimensions.markDoorWidth, height: dimensions.markDoorHeight, borderWidth: dimensions.markBorderWidth, borderTopStartRadius: dimensions.markGap, borderTopEndRadius: dimensions.markGap, justifyContent: 'center' },
  doorPanel: { position: 'absolute', start: dimensions.markActionDotOffset, top: dimensions.markActionDotOffset, bottom: dimensions.markActionDotOffset, width: dimensions.markShortLineWidth, borderStartWidth: dimensions.markBorderWidth, borderEndWidth: dimensions.markBorderWidth },
  doorKnob: { position: 'absolute', end: dimensions.markActionDotOffset, width: dimensions.markActionDotSmallSize, height: dimensions.markActionDotSmallSize, borderRadius: dimensions.markActionDotSmallSize },
  come: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, justifyContent: 'center' },
  comeStem: { width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, alignSelf: 'center' },
  comeArrowStart: { position: 'absolute', start: dimensions.edgeInsetZero, width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderStartWidth: dimensions.markBorderWidth, borderBottomWidth: dimensions.markBorderWidth, transform: [{ rotate: dimensions.undoArrowRotation }] },
  comeArrowEnd: { position: 'absolute', end: dimensions.edgeInsetZero, width: dimensions.markSmallCircleSize, height: dimensions.markSmallCircleSize, borderEndWidth: dimensions.markBorderWidth, borderBottomWidth: dimensions.markBorderWidth, transform: [{ rotate: dimensions.clearLineRotation }] },
  clock: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderRadius: dimensions.markCircleSize / 2, borderWidth: dimensions.markBorderWidth },
  clockHand: { position: 'absolute', start: dimensions.markCircleSize / 2, top: dimensions.markActionDotOffset, width: dimensions.markBorderWidth, height: dimensions.markClockHandLength, borderRadius: dimensions.markBorderWidth },
  clockHandShort: { position: 'absolute', start: dimensions.markCircleSize / 2, top: dimensions.markCircleSize / 2, width: dimensions.markClockHandLength, height: dimensions.markBorderWidth, borderRadius: dimensions.markBorderWidth },
  toilet: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, justifyContent: 'center', alignItems: 'center' },
  toiletTank: { width: dimensions.markShortLineWidth, height: dimensions.markShortLineWidth, borderWidth: dimensions.markBorderWidth },
  toiletSeat: { width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, borderRadius: dimensions.markStrokeWidth },
  toiletBowl: { width: dimensions.markShortLineWidth, height: dimensions.markShortLineWidth, borderWidth: dimensions.markBorderWidth, borderBottomStartRadius: dimensions.markGap, borderBottomEndRadius: dimensions.markGap },
  check: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, transform: [{ rotate: dimensions.clearLineRotation }] },
  checkShort: { position: 'absolute', width: dimensions.markStrokeWidth, height: dimensions.markShortLineWidth, start: dimensions.markActionDotOffset, bottom: dimensions.markActionDotOffset, borderRadius: dimensions.markStrokeWidth },
  checkLong: { position: 'absolute', width: dimensions.markStrokeWidth, height: dimensions.markLongLineWidth, end: dimensions.markActionDotOffset, bottom: dimensions.markActionDotOffset, borderRadius: dimensions.markStrokeWidth },
  slash: { width: dimensions.markSlashWidth, height: dimensions.markSlashHeight, borderRadius: dimensions.markGap, transform: [{ rotate: dimensions.clearLineRotation }] },
  notRing: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, borderRadius: dimensions.markCircleSize / 2, borderWidth: dimensions.markBorderWidth, alignItems: 'center', justifyContent: 'center' },
  notLine: { width: dimensions.markLongLineWidth, height: dimensions.markStrokeWidth, borderRadius: dimensions.markStrokeWidth },
  stopPalm: { width: dimensions.markHandWidth, height: dimensions.markHandHeight, borderRadius: dimensions.markGap },
  stopFinger: { position: 'absolute', width: dimensions.markActionDotSmallSize, height: dimensions.markShortLineWidth, top: dimensions.edgeInsetZero, borderRadius: dimensions.markGap },
  hurt: { width: dimensions.markCircleSize, height: dimensions.markCircleSize, alignItems: 'center', justifyContent: 'center' },
  hurtBandage: { width: dimensions.markLongLineWidth, height: dimensions.markSmallCircleSize, borderWidth: dimensions.markBorderWidth, borderRadius: dimensions.markGap, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: dimensions.undoArrowRotation }] },
  hurtCross: { width: dimensions.markShortLineWidth, height: dimensions.markBorderWidth },
  hurtSpark: { position: 'absolute', width: dimensions.markBorderWidth, height: dimensions.markBorderWidth, end: dimensions.edgeInsetZero, top: dimensions.edgeInsetZero },
  social: { borderRadius: dimensions.markBoxSize / 2, flexDirection: 'row', gap: dimensions.markSocialGap },
  socialDot: { width: dimensions.markSocialDotSize, height: dimensions.markSocialDotSize, borderRadius: dimensions.markSocialDotSize },
});
