import { Note, Section } from '../../components/adult/controls';
import { pictureCredits } from '../../data/pictureCredits';
import { adultCopy, adultTips } from '../../strings/ar';

/** Tips for the people who help (5.7), and the picture credits (P11). */
export function AboutTab() {
  return (
    <>
      <Section title={adultCopy.tips}>
        {adultTips.map((tip, index) => (
          <Note key={tip}>{`${index + 1}. ${tip}`}</Note>
        ))}
      </Section>
      <Section title={adultCopy.credits}>
        {pictureCredits.map((credit) => (
          <Note key={credit}>{credit}</Note>
        ))}
      </Section>
    </>
  );
}
