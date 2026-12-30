import { word } from './word.ts';

// The words on the folder pages (section 4.4). The order on each page is in
// pages.ts. "مش" has no picture yet, so its square shows only the word.
export const folderWords = [
  // food
  word('bread', 'thing', 'خبز'),
  word('rice', 'thing', 'رز'),
  word('chicken', 'thing', 'جاج'),
  word('egg', 'thing', 'بيض'),
  word('cheese', 'thing', 'جبنة'),
  word('soup', 'thing', 'شوربة'),
  word('apple', 'thing', 'تفاح'),
  word('banana', 'thing', 'موز'),
  word('chocolate', 'thing', 'شوكولاتة'),

  // drinks
  word('water', 'thing', 'مي'),
  word('milk', 'thing', 'حليب'),
  word('juice', 'thing', 'عصير'),
  word('tea', 'thing', 'شاي'),

  // do
  word('cake', 'thing', 'كيك'),
  word('drawing', 'thing', 'رسمة'),
  word('homework', 'thing', 'واجب'),
  word('sandwich', 'thing', 'ساندويش'),
  word('puzzle', 'thing', 'بازل'),
  word('phone_call', 'thing', 'تلفون'),
  word('visit', 'thing', 'زيارة'),
  word('party', 'thing', 'حفلة'),

  // verbs
  word('give_me', 'verb', 'أعطيني', { group: 'أعطوني' }),
  word('take', 'verb', 'آخذ'),
  word('put', 'verb', 'أحط'),
  word('sit', 'verb', 'أقعد'),
  word('sleep', 'verb', 'أنام'),
  word('talk', 'verb', 'أحكي'),
  word('listen', 'verb', 'أسمع'),
  word('read', 'verb', 'أقرا'),
  word('get_dressed', 'verb', 'ألبس'),
  word('wash', 'verb', 'أغسل'),

  // feelings
  word('happy', 'describe', 'مبسوط', { speakerWoman: 'مبسوطة' }),
  word('sad', 'describe', 'زعلان', { speakerWoman: 'زعلانة' }),
  word('scared', 'describe', 'خايف', { speakerWoman: 'خايفة' }),
  word('tired', 'describe', 'تعبان', { speakerWoman: 'تعبانة' }),
  word('angry', 'describe', 'معصّب', { speakerWoman: 'معصّبة' }),
  word('boring', 'describe', 'ممل'),
  word('nice', 'describe', 'حلو'),
  word('not_adj', 'refuse', 'مش'),
  word('dont_like_it', 'refuse', 'مش عاجبني'),
  word('cold', 'describe', 'بردان', { speakerWoman: 'بردانة' }),
  word('hot', 'describe', 'مشوّب', { speakerWoman: 'مشوّبة' }),
  word('big', 'describe', 'كبير'),
  word('small', 'describe', 'صغير'),

  // people
  word('mum', 'person', 'ماما'),
  word('dad', 'person', 'بابا'),
  word('brother', 'person', 'أخوي'),
  word('sister', 'person', 'أختي'),
  word('grandma', 'person', 'تيتا'),
  word('grandpa', 'person', 'سيدو'),
  word('friend', 'person', 'صاحبي'),
  word('teacher', 'person', 'المعلمة'),

  // places
  word('here', 'thing', 'هون'),
  word('there', 'thing', 'هناك'),
  word('home', 'thing', 'البيت'),
  word('school', 'thing', 'المدرسة'),
  word('shop', 'thing', 'الدكان'),
  word('park', 'thing', 'الحديقة'),
  word('hospital', 'thing', 'المستشفى'),

  // phrases
  word('who', 'question', 'مين'),
  word('when', 'question', 'متى'),
  word('why', 'question', 'ليش'),
  word('how', 'question', 'كيف'),
];
