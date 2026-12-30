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

  // verbs
  word('take', 'verb', 'آخذ'),
  word('put', 'verb', 'أحط'),
  word('sit', 'verb', 'أقعد'),
  word('sleep', 'verb', 'أنام'),
  word('talk', 'verb', 'أحكي'),
  word('listen', 'verb', 'أسمع'),
  word('read', 'verb', 'أقرا'),
  word('get_dressed', 'verb', 'ألبس'),
  word('wash', 'verb', 'أغسل'),
  word('cook', 'verb', 'أطبخ'),
  word('draw', 'verb', 'أرسم'),
  word('write', 'verb', 'أكتب'),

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

  // toys
  word('ball', 'thing', 'طابة'),
  word('doll', 'thing', 'عروسة'),
  word('toy_car', 'thing', 'سيارة لعبة'),
  word('blocks', 'thing', 'مكعبات'),
  word('teddy', 'thing', 'دبدوب'),
  word('puzzle', 'thing', 'بازل'),
  word('bubbles', 'thing', 'فقاعات'),
  word('balloon', 'thing', 'بالون'),
  word('swing', 'thing', 'مرجيحة'),
  word('slide', 'thing', 'سحسيلة'),
  word('bicycle', 'thing', 'بسكليت'),
  word('music', 'thing', 'موسيقى'),
  word('colours', 'thing', 'ألوان'),

  // openable
  word('door', 'thing', 'الباب'),
  word('window', 'thing', 'الشباك'),
  word('box', 'thing', 'العلبة'),
  word('tv', 'thing', 'التلفزيون'),
  word('school_bag', 'thing', 'الشنطة'),
  word('fridge', 'thing', 'التلاجة'),
];
