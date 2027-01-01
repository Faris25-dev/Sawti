import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ColourChoice } from '../../components/adult/ColourChoice';
import { AdultButton, Buttons, Note } from '../../components/adult/controls';
import { SymbolTile } from '../../components/SymbolTile';
import {
  backgroundNames,
  borderNames,
  textNames,
  type TileStyle,
} from '../../domain/tileStyle';
import type { BoardWord } from '../../domain/view';
import { sawti, useSawti } from '../../storage/sawti';
import { styleCopy } from '../../strings/ar';
import { tileBackgrounds, tileBorders, tileTexts } from '../../theme/tileLook';
import { dimensions, tabletLayout } from '../../theme/tokens';
import { SharedStyleChoices } from './SharedStyleChoices';

/** The look of one word's square, with the real square beside it (D15). */
export function WordStyle({ word }: { word: BoardWord }) {
  const { settings } = useSawti();
  const [open, setOpen] = useState(false);
  const style = word.style ?? {};
  const change = (next: TileStyle) =>
    void sawti.changeWord(word.symbolId, { style: { ...style, ...next } });
  return (
    <>
      <Buttons>
        <AdultButton
          label={open ? styleCopy.close : styleCopy.open}
          onPress={() => setOpen(!open)}
        />
        {word.style ? (
          <AdultButton
            label={styleCopy.original}
            onPress={() => void sawti.changeWord(word.symbolId, { style: null })}
          />
        ) : null}
      </Buttons>
      {open ? (
        <>
          <Note>{styleCopy.preview}</Note>
          <View style={styles.preview} pointerEvents="none">
            <SymbolTile
              word={{ ...word, joinsSentence: true }}
              layout={tabletLayout}
              settings={settings}
              speaking={false}
              onPress={() => undefined}
            />
          </View>
          <ColourChoice
            label={styleCopy.background}
            value={style.background}
            names={backgroundNames}
            shades={tileBackgrounds}
            automatic={styleCopy.likeAll}
            onChange={(background) => change({ background })}
          />
          <ColourChoice
            label={styleCopy.border}
            value={style.border}
            names={borderNames}
            shades={tileBorders}
            automatic={styleCopy.byType}
            onChange={(border) => change({ border })}
          />
          <ColourChoice
            label={styleCopy.text}
            value={style.text ?? 'black'}
            names={textNames}
            shades={tileTexts}
            onChange={(text) => change({ text })}
          />
          <SharedStyleChoices style={{ ...settings.tileStyle, ...style }} onChange={change} />
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: dimensions.adultPreview / 2,
    height: dimensions.adultPreview / 2,
    alignSelf: 'center',
  },
});
