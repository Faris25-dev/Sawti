import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AdultButton, Buttons, Choice, Note, Section } from '../../components/adult/controls';
import { Dialog } from '../../components/adult/Dialog';
import { EditGrid } from '../../components/adult/EditGrid';
import {
  isValidGrid,
  largestGridThatFits,
  readyMadeGrid,
  readyMadeSizeOf,
  sameGrid,
  type ReadyMadeSize,
} from '../../domain/grid';
import type { GridSize, Orientation, ProfileSettings } from '../../domain/types';
import { sawti, useSawti } from '../../storage/sawti';
import { adultCopy, styleCopy } from '../../strings/ar';
import { colors, dimensions } from '../../theme/tokens';
import { OnlineVoiceSetting } from './OnlineVoiceSetting';
import { SharedStyleChoices } from './SharedStyleChoices';

const commonSizes: readonly ReadyMadeSize[] = [12, 16, 24]; // W13
const largeSizes: readonly ReadyMadeSize[] = [2, 4, 6];
const sizeOptions = (sizes: readonly ReadyMadeSize[]) =>
  sizes.map((value) => ({ value, label: String(value) }));

type BoardShape = Pick<ProfileSettings, 'gridSize' | 'orientation'>;

function turnGrid(grid: GridSize, from: Orientation, to: Orientation): GridSize {
  if (from === to) return grid;
  const size = readyMadeSizeOf(grid, from);
  return size === null
    ? { columns: grid.rows, rows: grid.columns }
    : readyMadeGrid(size, to);
}

type Props = { boardArea: { width: number; height: number } };

/** The options of section 6. Every change saves at once (S6). */
export function SettingsTab({ boardArea }: Props) {
  const { settings, canRestoreBoard } = useSawti();
  const [shape, setShape] = useState<BoardShape | null>(null);
  const [hidingRow, setHidingRow] = useState(false);
  const save = (changes: Partial<ProfileSettings>) => void sawti.updateSettings(changes);

  // A new size is only shown until the adult accepts it (W3).
  const wanted = shape ?? settings;
  const { gridSize, orientation } = wanted;
  const largest = largestGridThatFits(boardArea, orientation);
  const size = readyMadeSizeOf(gridSize, orientation);
  const changed =
    orientation !== settings.orientation || !sameGrid(gridSize, settings.gridSize);
  const chooseGrid = (grid: GridSize) => setShape({ orientation, gridSize: grid });
  const chooseSize = (words: ReadyMadeSize) => chooseGrid(readyMadeGrid(words, orientation));
  const preview = changed ? sawti.previewBoard({ gridSize, orientation }) : null;

  const drawStepper = (label: string, key: 'columns' | 'rows') => {
    const step = (by: number): GridSize => ({ ...gridSize, [key]: gridSize[key] + by });
    const bigger = step(1);
    return (
      <View style={styles.stepper}>
        <Text style={styles.stepperText}>{`${label}: ${gridSize[key]}`}</Text>
        <Buttons>
          <AdultButton
            label={adultCopy.less}
            spokenLabel={`${adultCopy.less} ${label}`}
            disabled={gridSize[key] <= 1}
            onPress={() => chooseGrid(step(-1))}
          />
          <AdultButton
            label={adultCopy.more}
            spokenLabel={`${adultCopy.more} ${label}`}
            disabled={!isValidGrid(bigger, orientation) || bigger[key] > largest[key]}
            onPress={() => chooseGrid(bigger)}
          />
        </Buttons>
      </View>
    );
  };

  return (
    <>
      <Section title={adultCopy.boardSize}>
        <Choice
          label={adultCopy.readySizes}
          value={size}
          options={sizeOptions(commonSizes)}
          onChange={chooseSize}
        />
        <View style={styles.custom}>
          <Text style={styles.stepperText}>{adultCopy.customSize}</Text>
          {drawStepper(adultCopy.columns, 'columns')}
          {drawStepper(adultCopy.rows, 'rows')}
        </View>
        <Choice
          label={adultCopy.largeSquares}
          value={size}
          options={sizeOptions(largeSizes)}
          onChange={chooseSize}
        />
        <Choice
          label={adultCopy.orientation}
          value={orientation}
          options={[
            { value: 'sideways', label: adultCopy.sideways },
            { value: 'upright', label: adultCopy.upright },
          ]}
          onChange={(next) =>
            setShape({
              orientation: next,
              gridSize: turnGrid(gridSize, orientation, next),
            })
          }
        />
        {preview ? (
          <>
            <Note>{adultCopy.previewBoard}</Note>
            <View style={styles.preview}>
              <EditGrid
                small
                grid={preview.grid}
                squares={preview.squares.filter(({ word }) => !word.hidden)}
                label={adultCopy.previewBoard}
              />
            </View>
            <Buttons>
              <AdultButton
                label={adultCopy.applySize}
                kind="strong"
                onPress={() => {
                  save({ gridSize, orientation });
                  setShape(null);
                }}
              />
              <AdultButton label={adultCopy.cancel} onPress={() => setShape(null)} />
            </Buttons>
          </>
        ) : canRestoreBoard ? (
          <Buttons>
            <AdultButton
              label={adultCopy.restoreBoard}
              onPress={() => void sawti.restorePreviousBoard()}
            />
          </Buttons>
        ) : null}
        <Choice
          label={adultCopy.urgentRow}
          value={settings.urgentRow}
          options={[
            { value: true, label: adultCopy.urgentRowShown },
            { value: false, label: adultCopy.urgentRowHidden },
          ]}
          onChange={(urgentRow) => {
            if (urgentRow) save({ urgentRow });
            else if (settings.urgentRow) setHidingRow(true); // S4
          }}
        />
      </Section>

      <Section title={adultCopy.folders}>
        <Choice
          label={adultCopy.overflow}
          value={settings.folderOverflow}
          options={[
            { value: 'basic', label: adultCopy.overflowBasic },
            { value: 'next', label: adultCopy.overflowNext },
            { value: 'scroll', label: adultCopy.overflowScroll },
          ]}
          onChange={(folderOverflow) => save({ folderOverflow })}
        />
        <Choice
          label={adultCopy.afterWord}
          value={settings.afterWord}
          options={[
            { value: 'stay', label: adultCopy.afterStay },
            { value: 'return', label: adultCopy.afterReturn },
          ]}
          onChange={(afterWord) => save({ afterWord })}
        />
        <Choice
          label={adultCopy.speakOn}
          value={settings.speakOn}
          options={[
            { value: 'everyTap', label: adultCopy.speakEvery },
            { value: 'speakButton', label: adultCopy.speakButton },
          ]}
          onChange={(speakOn) => save({ speakOn })}
        />
      </Section>

      <Section title={adultCopy.touchTitle}>
        <Choice
          label={adultCopy.touch}
          value={settings.touch}
          options={[
            { value: 'press', label: adultCopy.touchPress },
            { value: 'hold', label: adultCopy.touchHold },
            { value: 'release', label: adultCopy.touchRelease },
          ]}
          onChange={(touch) => save({ touch })}
        />
        <Choice
          label={adultCopy.doubleTaps}
          value={settings.ignoreDoubleTaps}
          options={[
            { value: false, label: adultCopy.doubleKeep },
            { value: true, label: adultCopy.doubleIgnore },
          ]}
          onChange={(ignoreDoubleTaps) => save({ ignoreDoubleTaps })}
        />
        <Choice
          label={adultCopy.labels}
          value={settings.labels}
          options={[
            { value: 'both', label: adultCopy.labelsBoth },
            { value: 'picture', label: adultCopy.labelsPicture },
            { value: 'word', label: adultCopy.labelsWord },
          ]}
          onChange={(labels) => save({ labels })}
        />
        <Choice
          label={adultCopy.colour}
          value={settings.fullColour}
          options={[
            { value: false, label: adultCopy.colourBorder },
            { value: true, label: adultCopy.colourFull },
          ]}
          onChange={(fullColour) => save({ fullColour })}
        />
      </Section>

      <Section title={styleCopy.allTitle}>
        <Note>{styleCopy.allNote}</Note>
        <SharedStyleChoices
          style={settings.tileStyle}
          onChange={(change) => save({ tileStyle: { ...settings.tileStyle, ...change } })}
        />
      </Section>

      <Section title={adultCopy.sound}>
        {/* There is no "off", so the app is never silent by mistake (S8). */}
        <Choice
          label={adultCopy.volume}
          value={settings.volume}
          options={[
            { value: 0.4, label: adultCopy.volumeLow },
            { value: 0.7, label: adultCopy.volumeMiddle },
            { value: 1, label: adultCopy.volumeFull },
          ]}
          onChange={(volume) => save({ volume })}
        />
        <Choice
          label={adultCopy.speed}
          value={settings.speed}
          options={[
            { value: 0.75, label: adultCopy.speedSlow },
            { value: 1, label: adultCopy.speedNormal },
            { value: 1.25, label: adultCopy.speedFast },
          ]}
          onChange={(speed) => save({ speed })}
        />
        <Note>{adultCopy.voiceNote}</Note>
        <Choice
          label={adultCopy.speakSentence}
          value={settings.speakSentence}
          options={[
            { value: 'whole', label: adultCopy.speakWhole },
            { value: 'words', label: adultCopy.speakWords },
          ]}
          onChange={(speakSentence) => save({ speakSentence })}
        />
        <Note>{adultCopy.speakSentenceNote}</Note>
        <OnlineVoiceSetting />
      </Section>
      {hidingRow ? (
        <Dialog
          title={adultCopy.urgentTitle}
          text={adultCopy.urgentText}
          confirm={{
            label: adultCopy.urgentConfirm,
            danger: true,
            onPress: () => {
              save({ urgentRow: false });
              setHidingRow(false);
            },
          }}
          onClose={() => setHidingRow(false)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  custom: { gap: dimensions.gap },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: dimensions.adultPadding },
  stepperText: {
    minWidth: dimensions.adultPickerTile,
    color: colors.heading,
    fontSize: dimensions.adultText,
    fontWeight: '600',
  },
  preview: {
    maxWidth: dimensions.adultPreview,
    padding: dimensions.gap,
    borderRadius: dimensions.radius,
    backgroundColor: colors.page,
  },
});
