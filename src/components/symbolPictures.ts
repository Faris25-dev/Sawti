import type { ImageSourcePropType } from 'react-native';

// The approved pictures, by picture ID. Other words show only text.
// Credits are in CREDITS.md.
const pictures: Readonly<Record<string, ImageSourcePropType>> = {
  drink: require('../../assets/symbols/drink.png'),
  eat: require('../../assets/symbols/eat.png'),
  help: require('../../assets/symbols/help.png'),
  look: require('../../assets/symbols/look.png'),
  no: require('../../assets/symbols/no.png'),
  open: require('../../assets/symbols/open.png'),
  play: require('../../assets/symbols/play.png'),
  toilet: require('../../assets/symbols/toilet.png'),
  what: require('../../assets/symbols/what.png'),
  where: require('../../assets/symbols/where.png'),
  yes: require('../../assets/symbols/yes.png'),
};

export function builtInPicture(id: string): ImageSourcePropType | undefined {
  return Object.hasOwn(pictures, id) ? pictures[id] : undefined;
}
