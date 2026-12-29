import type { ImageSourcePropType } from 'react-native';

// Every built-in picture, by picture ID. Credits are in CREDITS.md.
const pictures: Readonly<Record<string, ImageSourcePropType>> = {
  come: require('../../assets/symbols/come.png'),
  do: require('../../assets/symbols/do.png'),
  drink: require('../../assets/symbols/drink.png'),
  eat: require('../../assets/symbols/eat.png'),
  'folder-feelings': require('../../assets/symbols/folder-feelings.png'),
  'folder-people': require('../../assets/symbols/folder-people.png'),
  go: require('../../assets/symbols/go.png'),
  happy: require('../../assets/symbols/happy.png'),
  help: require('../../assets/symbols/help.png'),
  hurts: require('../../assets/symbols/hurts.png'),
  i: require('../../assets/symbols/i.png'),
  like: require('../../assets/symbols/like.png'),
  look: require('../../assets/symbols/look.png'),
  more: require('../../assets/symbols/more.png'),
  no: require('../../assets/symbols/no.png'),
  not: require('../../assets/symbols/not.png'),
  open: require('../../assets/symbols/open.png'),
  play: require('../../assets/symbols/play.png'),
  stop: require('../../assets/symbols/stop.png'),
  this: require('../../assets/symbols/this.png'),
  toilet: require('../../assets/symbols/toilet.png'),
  wait: require('../../assets/symbols/wait.png'),
  want: require('../../assets/symbols/want.png'),
  what: require('../../assets/symbols/what.png'),
  where: require('../../assets/symbols/where.png'),
  yes: require('../../assets/symbols/yes.png'),
  you: require('../../assets/symbols/you.png'),
};

export function builtInPicture(id: string): ImageSourcePropType | undefined {
  return Object.hasOwn(pictures, id) ? pictures[id] : undefined;
}
