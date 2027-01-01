import { Choice, Note } from '../../components/adult/controls';
import {
  textSizeNames,
  thicknessNames,
  type SharedStyle,
} from '../../domain/tileStyle';
import { styleCopy } from '../../strings/ar';

type Props = {
  /** What shows now, with the defaults of the profile for one word. */
  style: SharedStyle;
  onChange: (change: SharedStyle) => void;
};

/** The choices that fit one word and all words alike (D15). */
export function SharedStyleChoices({ style, onChange }: Props) {
  return (
    <>
      <Choice
        label={styleCopy.textSize}
        value={style.textSize ?? 'normal'}
        options={textSizeNames.map((value) => ({ value, label: styleCopy.textSizes[value] }))}
        onChange={(textSize) => onChange({ textSize })}
      />
      <Note>{styleCopy.sizeNote}</Note>
      <Choice
        label={styleCopy.bold}
        value={style.bold ?? true}
        options={[
          { value: true, label: styleCopy.boldOn },
          { value: false, label: styleCopy.boldOff },
        ]}
        onChange={(bold) => onChange({ bold })}
      />
      <Choice
        label={styleCopy.place}
        value={style.textPlace ?? 'bottom'}
        options={[
          { value: 'bottom', label: styleCopy.bottom },
          { value: 'top', label: styleCopy.top },
        ]}
        onChange={(textPlace) => onChange({ textPlace })}
      />
      <Choice
        label={styleCopy.thickness}
        value={style.thickness ?? 'normal'}
        options={thicknessNames.map((value) => ({ value, label: styleCopy.thicknesses[value] }))}
        onChange={(thickness) => onChange({ thickness })}
      />
    </>
  );
}
