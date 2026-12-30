import type {
  Form,
  Listener,
  Profile,
  UserChange,
  Wording,
  Dialect,
} from './types.ts';

export type FormName = 'base' | 'feminine' | 'plural';

export type ChosenForm = {
  form: Form;
  formName: FormName;
  dialect: Dialect;
  /** The dialect has no wording yet, so this is the Jordanian one (C8). */
  missingDialect: boolean;
};

type Speaking = Pick<Profile, 'dialect' | 'speaker' | 'listener'>;

function wantedForm(wording: Wording, speaking: Speaking): FormName {
  if (wording.agreesWith === 'speaker') {
    return speaking.speaker === 'feminine' ? 'feminine' : 'base';
  }
  if (wording.agreesWith === 'listener') {
    const forms: Record<Listener, FormName> = {
      man: 'base',
      woman: 'feminine',
      group: 'plural',
    };
    return forms[speaking.listener];
  }
  return 'base';
}

/** The one place that chooses a wording (C16). */
export function chooseForm(
  item: { id: string; wording: Partial<Record<Dialect, Wording>> },
  speaking: Speaking,
): ChosenForm {
  const own = item.wording[speaking.dialect];
  const wording = own ?? item.wording.jo;
  if (!wording) throw new Error(`No Jordanian wording for ${item.id}.`);
  const wanted = wantedForm(wording, speaking);
  const form = wording[wanted];
  return {
    form: form ?? wording.base,
    formName: form ? wanted : 'base',
    dialect: own ? speaking.dialect : 'jo',
    missingDialect: !own,
  };
}

/** A word as it is shown and spoken now, with an adult's own changes. */
export type SpokenWord = {
  symbolId: string;
  text: string;
  spoken: string;
  /** Name of the built-in recording, such as "jo/help.feminine". */
  recording?: string;
  /** The family's own recording. */
  familyAudio?: string;
};

export function resolveWord(
  item: { id: string; wording: Partial<Record<Dialect, Wording>> },
  speaking: Speaking,
  change?: UserChange,
): SpokenWord {
  const chosen = chooseForm(item, speaking);
  const text = change?.text ?? chosen.form.text;
  return {
    symbolId: item.id,
    text,
    spoken: change?.text ?? chosen.form.spoken ?? chosen.form.text,
    // A recording of the old wording must not play for a word an adult rewrote.
    ...(change?.text === undefined || change.text === chosen.form.text
      ? {
          recording:
            chosen.form.audio ??
            `${chosen.dialect}/${item.id}.${chosen.formName}`,
        }
      : {}),
    ...(change?.audio === undefined ? {} : { familyAudio: change.audio }),
  };
}

/** A folder's name as it is spoken. A renamed folder has no built-in sound. */
export function resolvePageName(
  page: { id: string; title: string },
  builtInTitle?: string,
): SpokenWord {
  const symbolId = `folder_${page.id}`;
  return {
    symbolId,
    text: page.title,
    spoken: page.title,
    ...(page.title === builtInTitle ? { recording: `jo/${symbolId}.base` } : {}),
  };
}
