import { topic } from './topic.ts';

export const school = [
  topic('school_library', 'مدرسة', 'thing', [
    'school', 'teacher', 'school_bag', 'pencil', 'scissors', 'homework', 'drawing', 'colours',
    ['my_class', 'صَفِّي', { find: 'فصل' }], ['book', 'كْتَاب'], ['notebook', 'دَفْتَر'], ['story', 'قِصَّة'], ['paper', 'وَرَقَة'], ['pen', 'قَلَم حِبِر'], ['eraser', 'مَحَّايِة', { find: 'ممحاة' }], ['sharpener', 'بَرَّايِة', { find: 'مبراة' }], ['ruler', 'مَسْطَرَة'],
    ['glue', 'صَمِغ', { find: 'غراء' }], ['tape', 'لَزِّيق', { find: 'شريط لاصق' }], ['crayons', 'أَلْوَان شَمِع'], ['paint_noun', 'أَلْوَان مي', { find: 'ألوان مائية' }], ['paintbrush', 'رِيشِة رَسِم', { find: 'فرشاة' }], ['pencil_case', 'مَقْلَمِة'], ['stapler', 'خَرَّازِة', { find: 'دباسة' }], ['stickers', 'سْتِيكَرَات', { find: 'ملصقات' }],
    ['board_class', 'اللُّوح', { find: 'سبورة' }], ['lesson', 'دَرِس', { find: 'حصة' }], ['exam', 'اِمْتِحَان'], ['break_time', 'الفُرْصَة', { find: 'استراحة' }], ['canteen', 'المَقْصَف'], ['schoolyard', 'سَاحِة المَدْرَسِة'], ['student', 'طَالِب', { type: 'person' }], ['certificate', 'شَهَادِة'],
    ['letter', 'حَرِف'], ['word_noun', 'كِلْمِة'], ['sentence_noun', 'جُمْلِة'], ['question_noun', 'سُؤَال'], ['answer_noun', 'جَوَاب'], ['arabic', 'عَرَبِي'], ['english', 'إِنْجْلِيزِي'], ['maths', 'رِيَاضِيَّات'], ['science', 'عُلُوم'], ['art', 'حِصِّة الفَنّ'], ['sports_class', 'حِصِّة الرِّيَاضَة'], ['religion_class', 'حِصِّة الدِّين'], ['map', 'خَرِيطَة'], ['speech_session', 'جَلْسِة النُّطُق'], ['trip_school', 'رِحْلِة المَدْرَسِة'],
  ]),
  topic('play_library', 'ألعاب', 'thing', [
    'ball', 'doll', 'toy_car', 'blocks', 'teddy', 'puzzle', 'bubbles', 'balloon', 'swing', 'slide', 'music',
    ['toy', 'لُعْبِة'], ['lego', 'لِيجُو'], ['playdough', 'مَعْجُونِة', { find: 'صلصال' }], ['toy_train', 'قِطَار لُعْبِة'], ['kite', 'طَيَّارِة وَرَق'], ['spinner', 'بُلْبُل', { find: 'دوامة' }], ['marbles', 'جْلُول', { find: 'كرات زجاجية' }], ['skipping_rope', 'نَطِّة الحَبِل'], ['trampoline', 'تْرَامْبُولِين', { find: 'نطيطة' }], ['seesaw', 'سِيسُو'], ['sandbox', 'لِعْب الرَّمِل'],
    ['hide_and_seek', 'طُمِّيمِة', { find: 'غميضة استغماية' }], ['tag_game', 'لَقِّيطَة', { find: 'ملاحقة' }], ['cards', 'شَدِّة', { find: 'ورق كوتشينة' }], ['chess', 'شَطْرَنْج'], ['dice', 'زَهِر', { find: 'نرد' }], ['video_game', 'بْلِيسْتِيشِن', { find: 'لعبة فيديو' }], ['cartoon', 'كَرْتُون'], ['movie', 'فِيلِم'], ['song', 'غُنِّيِّة', { find: 'أغنية' }],
    ['drum', 'طَبْلِة'], ['guitar', 'غِيتَار'], ['piano', 'بْيَانُو'], ['oud', 'عُود'], ['flute', 'نَاي'], ['mask', 'قِنَاع', { find: 'ماسك' }], ['magic', 'سِحِر'], ['water_gun', 'فَرْد مي', { find: 'مسدس ماء' }], ['my_turn', 'دَوْرِي', { type: 'describe' }], ['your_turn', 'دَوْرَك', { type: 'describe', woman: 'دَوْرِك' }],
    ['i_won', 'فُزِت', { type: 'verb', find: 'ربحت' }], ['i_lost', 'خْسِرِت', { type: 'verb' }],
  ]),
  topic('sports', 'رياضة', 'thing', [
    ['sport', 'رِيَاضَة'], ['football', 'فُطْبُول', { find: 'كرة قدم' }], ['basketball', 'كُرَة سَلِّة'], ['volleyball', 'كُرَة طَائْرَة'], ['tennis', 'تِنِس'], ['swimming', 'سْبَاحَة'], ['running', 'رَكِض', { find: 'جري' }], ['gymnastics', 'جُمْبَاز'], ['karate', 'كَرَاتِيه'], ['taekwondo', 'تَايْكْوَانْدُو'], ['horse_riding', 'رُكُوب الخِيل'], ['cycling', 'رُكُوب البَسْكِلِيت'], ['skating', 'سْكِيت', { find: 'تزلج' }], ['boxing', 'مْلَاكَمِة'], ['gym', 'الجِيم', { find: 'نادي رياضي' }], ['goal', 'جُول', { find: 'هدف' }], ['team', 'فَرِيق'], ['match', 'مُبَارَاة'], ['medal', 'مِيدَالِيِّة'], ['trophy', 'كَاس البُطُولِة'], ['race', 'سَبَق', { find: 'سباق' }], ['whistle', 'صَافْرَة'], ['net', 'شَبَكِة'],
  ]),
];
