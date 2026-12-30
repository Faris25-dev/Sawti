import type { Phrase, Wording } from '../domain/types.ts';

function phrase(
  id: string,
  image: string,
  text: string,
  forms: { woman: string; group: string } | null = null,
): Phrase {
  const jordanian: Wording = forms
    ? {
        agreesWith: 'listener',
        base: { text },
        feminine: { text: forms.woman },
        plural: { text: forms.group },
      }
    : { agreesWith: 'none', base: { text } };
  return { id, group: 'quick', image, wording: { jo: jordanian } };
}

/**
 * The quick phrases of section 4.4, in order. Each one speaks in full with one
 * tap and does not join the sentence (B16). After a release, add new ones only
 * at the end, so no phrase moves (W11).
 */
export const quickPhrases: readonly Phrase[] = [
  phrase('need_time', 'need_time', 'أعطيني وقت', {
    woman: 'أعطيني وقت',
    group: 'أعطوني وقت',
  }),
  phrase('dont_understand', 'dont_understand', 'ما فهمت'),
  phrase('say_again', 'say_again', 'عيدها لو سمحت', {
    woman: 'عيديها لو سمحتي',
    group: 'عيدوها لو سمحتوا',
  }),
  phrase('not_what_i_mean', 'not_what_i_mean', 'مش هيك قصدي'),
  phrase('want_medicine', 'medicine', 'بدي دواي'),
  phrase('want_rest', 'rest', 'بدي أرتاح'),
  phrase('talk_to_family', 'talk_to_family', 'احكي مع أهلي', {
    woman: 'احكي مع أهلي',
    group: 'احكوا مع أهلي',
  }),
];
