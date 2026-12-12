/* Daily Challenge: content banks + UI strings in 14 languages */
var LRD_DATA = (function () {
    var LC = ['uz', 'ru', 'tr', 'kk', 'ky', 'tg', 'ar', 'zh-CN', 'ja', 'ko', 'hi', 'es', 'fr', 'de'];
    /* [uz,ru,tr,kk,ky,tg,ar,zh-CN,ja,ko,hi,es,fr,de] */
    var T = {
        title: ["Qo'shimcha vazifalar", "Ещё задания", "Daha fazla görev", "Қосымша тапсырмалар", "Кошумча тапшырмалар", "Вазифаҳои иловагӣ", "مهام إضافية", "更多任务", "その他のタスク", "추가 과제", "और कार्य", "Más tareas", "Plus de tâches", "Weitere Aufgaben"],
        score: ["Bugungi XP", "XP за сегодня", "Bugünkü XP", "Бүгінгі XP", "Бүгүнкү XP", "XP-и имрӯза", "XP اليوم", "今日XP", "今日のXP", "오늘의 XP", "आज का XP", "XP de hoy", "XP du jour", "Heutige XP"],
        streak: ["Kunlik seriya", "Серия дней", "Gün serisi", "Күн сериясы", "Күн сериясы", "Силсилаи рӯзҳо", "أيام متتالية", "连续天数", "連続日数", "연속 일수", "लगातार दिन", "Racha de días", "Jours d'affilée", "Tage in Folge"],
        best: ["Rekord", "Рекорд", "Rekor", "Рекорд", "Рекорд", "Рекорд", "الأفضل", "最高分", "ベスト", "최고 기록", "सर्वश्रेष्ठ", "Mejor", "Record", "Rekord"],
        start: ["Boshlash", "Начать", "Başla", "Бастау", "Баштоо", "Оғоз", "ابدأ", "开始", "スタート", "시작", "शुरू करें", "Empezar", "Commencer", "Start"],
        done: ["Bajarildi", "Готово", "Tamam", "Дайын", "Бүттү", "Анҷом шуд", "تم", "完成", "完了", "완료", "पूरा", "Hecho", "Fait", "Erledigt"],
        replay: ["Yana o'ynash", "Ещё раз", "Tekrar oyna", "Қайта ойнау", "Кайра ойноо", "Боз бозӣ", "العب مرة أخرى", "再玩一次", "もう一度", "다시 하기", "फिर खेलें", "Jugar otra vez", "Rejouer", "Nochmal"],
        chest: ["Bonus sandiq", "Бонусный сундук", "Bonus sandık", "Бонус сандық", "Бонус сандык", "Сандуқи бонус", "صندوق المكافآت", "奖励宝箱", "ボーナス宝箱", "보너스 상자", "बोनस संदूक", "Cofre de bonus", "Coffre bonus", "Bonustruhe"],
        open: ["Ochish", "Открыть", "Aç", "Ашу", "Ачуу", "Кушодан", "افتح", "打开", "開ける", "열기", "खोलें", "Abrir", "Ouvrir", "Öffnen"],
        skills: ["Ko'nikmalaring", "Твои навыки", "Becerilerin", "Дағдыларың", "Көндүмдөрүң", "Малакаҳои ту", "مهاراتك", "你的技能", "あなたのスキル", "나의 스킬", "आपके कौशल", "Tus habilidades", "Tes compétences", "Deine Fähigkeiten"],
        tasks: ["Bugungi vazifalar", "Задания на сегодня", "Bugünün görevleri", "Бүгінгі тапсырмалар", "Бүгүнкү тапшырмалар", "Вазифаҳои имрӯза", "مهام اليوم", "今日任务", "今日のミッション", "오늘의 미션", "आज के कार्य", "Tareas de hoy", "Missions du jour", "Heutige Aufgaben"],
        next: ["Keyingi", "Далее", "İleri", "Келесі", "Кийинки", "Баъдӣ", "التالي", "下一个", "次へ", "다음", "अगला", "Siguiente", "Suivant", "Weiter"],
        finish: ["Yakunlash", "Завершить", "Bitir", "Аяқтау", "Аяктоо", "Анҷом", "إنهاء", "完成", "終了", "마치기", "समाप्त", "Terminar", "Terminer", "Fertig"],
        correct: ["To'g'ri!", "Верно!", "Doğru!", "Дұрыс!", "Туура!", "Дуруст!", "صحيح!", "正确！", "正解！", "정답!", "सही!", "¡Correcto!", "Correct !", "Richtig!"],
        wrong: ["Deyarli", "Почти", "Olmadı", "Дұрыс емес", "Туура эмес", "Нодуруст", "ليس تمامًا", "不对", "惜しい", "아쉬워요", "सही नहीं", "Casi", "Pas tout à fait", "Leider falsch"],
        match: ["Juftlarni topish", "Найди пары", "Eşleştir", "Жұптарды тап", "Жуптарды тап", "Ҷуфтҳоро ёбед", "طابق الأزواج", "配对", "ペアを合わせよう", "짝 맞추기", "जोड़े मिलाएँ", "Une las parejas", "Associe les paires", "Paare finden"],
        gap: ["Bo'sh joyni to'ldir", "Заполни пропуск", "Boşluğu doldur", "Бос орынды толтыр", "Боштукту толтур", "Ҷойи холиро пур кунед", "املأ الفراغ", "填空", "空所を埋めよう", "빈칸 채우기", "खाली जगह भरें", "Completa el hueco", "Complète la phrase", "Lücke füllen"],
        order: ["So'zlarni tartibla", "Расставь слова", "Kelimeleri sırala", "Сөздерді ретте", "Сөздөрдү иретте", "Калимаҳоро тартиб диҳед", "رتب الكلمات", "排列单词", "語順を並べ替え", "단어 순서 맞추기", "शब्द क्रम में लगाएँ", "Ordena las palabras", "Remets les mots dans l'ordre", "Wörter ordnen"],
        listen: ["Eshit va yoz", "Послушай и напиши", "Dinle ve yaz", "Тыңда да жаз", "Уккан соң жаз", "Гӯш кунед ва нависед", "استمع واكتب", "听写", "聞いて書こう", "듣고 쓰기", "सुनें और लिखें", "Escucha y escribe", "Écoute et écris", "Hören und schreiben"],
        speak: ["Baland ovozda ayt", "Скажи вслух", "Yüksek sesle söyle", "Дауыстап айт", "Үн чыгарып айт", "Бо овози баланд бигӯед", "انطق بصوت عالٍ", "大声说", "声に出そう", "소리 내어 말하기", "ज़ोर से बोलें", "Dilo en voz alta", "Dis-le à voix haute", "Laut sprechen"],
        read: ["O'qi va javob ber", "Прочитай и ответь", "Oku ve cevapla", "Оқы да жауап бер", "Окуп жооп бер", "Бихонед ва ҷавоб диҳед", "اقرأ وأجب", "阅读并回答", "読んで答えよう", "읽고 답하기", "पढ़ें और उत्तर दें", "Lee y responde", "Lis et réponds", "Lesen und antworten"],
        write: ["Bitta gap yoz", "Напиши предложение", "Bir cümle yaz", "Бір сөйлем жаз", "Бир сүйлөм жаз", "Як ҷумла нависед", "اكتب جملة", "写一句话", "1文を書こう", "한 문장 쓰기", "एक वाक्य लिखें", "Escribe una frase", "Écris une phrase", "Einen Satz schreiben"],
        speed: ["Tezlik raundi", "Скоростной раунд", "Hız turu", "Жылдамдық раунды", "Ылдамдык раунду", "Даври суръат", "جولة السرعة", "极速挑战", "スピードラウンド", "스피드 라운드", "स्पीड राउंड", "Ronda rápida", "Manche express", "Schnelle Runde"],
        real: ["To'g'rimi yoki xato?", "Верно или ошибка?", "Doğru mu, yanlış mı?", "Дұрыс па, қате ме?", "Туурабы же ката?", "Дуруст аст ё хато?", "صحيحة أم خاطئة؟", "对还是错？", "正しい？間違い？", "맞을까 틀릴까?", "सही या गलत?", "¿Correcta o incorrecta?", "Juste ou faux ?", "Richtig oder falsch?"],
        points: ["XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP", "XP"],
        level: ["Daraja", "Уровень", "Seviye", "Деңгей", "Деңгээл", "Сатҳ", "المستوى", "等级", "レベル", "레벨", "स्तर", "Nivel", "Niveau", "Stufe"],
        explore: ["Sarguzasht", "Исследуй", "Keşif görevi", "Зерттеу", "Изилдөө", "Кашф кун", "استكشف", "探索任务", "探検クエスト", "탐험 퀘스트", "खोज मिशन", "Explora", "Exploration", "Entdecken"],
        alldone: ["Hammasi tayyor!", "Всё готово!", "Hepsi tamam!", "Бәрі дайын!", "Баары бүттү!", "Ҳамааш тайёр!", "اكتمل كل شيء!", "全部完成！", "全部完了！", "모두 완료!", "सब पूरा!", "¡Todo listo!", "Tout est fait !", "Alles geschafft!"],
        well: ["Zo'r!", "Отлично!", "Aferin!", "Тамаша!", "Мыкты!", "Офарин!", "أحسنت!", "太棒了！", "よくできました！", "잘했어요!", "शाबाश!", "¡Bien hecho!", "Bien joué !", "Gut gemacht!"],
        lookup: ["So'z qidir", "Найди слова", "Kelime ara", "Сөз іздеу", "Сөз издөө", "Ҷустуҷӯи калима", "ابحث عن كلمات", "查单词", "単語を調べる", "단어 찾기", "शब्द खोजें", "Busca palabras", "Cherche des mots", "Wörter nachschlagen"],
        flash: ["Kartochkalar", "Карточки", "Kartlar", "Карточкалар", "Карточкалар", "Корточкаҳо", "البطاقات", "单词卡", "単語カード", "플래시카드", "फ़्लैशकार्ड", "Tarjetas", "Cartes", "Karteikarten"],
        save: ["So'z saqla", "Сохрани слово", "Kelime kaydet", "Сөзді сақта", "Сөздү сактоо", "Калимаро захира кун", "احفظ كلمة", "收藏单词", "単語を保存", "단어 저장", "शब्द सहेजें", "Guarda una palabra", "Enregistre un mot", "Wort speichern"],
        gram: ["Grammatika darsi", "Урок грамматики", "Dilbilgisi dersi", "Грамматика сабағы", "Грамматика сабагы", "Дарси грамматика", "درس القواعد", "语法课", "文法レッスン", "문법 수업", "व्याकरण पाठ", "Lección de gramática", "Leçon de grammaire", "Grammatikstunde"],
        s_vocab: ["Lug'at", "Словарь", "Kelime", "Сөздік", "Сөздүк", "Луғат", "المفردات", "词汇", "語彙", "어휘", "शब्दावली", "Vocabulario", "Vocabulaire", "Wortschatz"],
        s_grammar: ["Grammatika", "Грамматика", "Dilbilgisi", "Грамматика", "Грамматика", "Грамматика", "القواعد", "语法", "文法", "문법", "व्याकरण", "Gramática", "Grammaire", "Grammatik"],
        s_listening: ["Tinglash", "Аудирование", "Dinleme", "Тыңдау", "Угуу", "Шунидан", "الاستماع", "听力", "リスニング", "듣기", "सुनना", "Audición", "Écoute", "Hören"],
        s_speaking: ["Gapirish", "Говорение", "Konuşma", "Сөйлеу", "Сүйлөө", "Гуфтан", "التحدث", "口语", "スピーキング", "말하기", "बोलना", "Habla", "Oral", "Sprechen"],
        s_reading: ["O'qish", "Чтение", "Okuma", "Оқу", "Окуу", "Хондан", "القراءة", "阅读", "読解", "읽기", "पढ़ना", "Lectura", "Lecture", "Lesen"],
        s_writing: ["Yozish", "Письмо", "Yazma", "Жазу", "Жазуу", "Навиштан", "الكتابة", "写作", "ライティング", "쓰기", "लेखन", "Escritura", "Écriture", "Schreiben"],
        s_play: ["O'yin", "Игра", "Oyun", "Ойын", "Оюн", "Бозӣ", "اللعب", "游戏", "ゲーム", "게임", "खेल", "Juego", "Jeu", "Spiel"]
    };
    function tr(key, code) { var a = T[key]; if (!a) return ''; var i = LC.indexOf(code); return i < 0 ? '' : (a[i] || ''); }

    var W = ("abandon|leave something behind for good;achieve|succeed in doing something difficult;adapt|change to fit a new situation;afford|have enough money to buy something;ancient|very old, from long ago;annoy|make someone a little angry;apologise|say sorry;approach|come near to something;argue|speak angrily with someone who disagrees;attract|pull interest or attention toward;avoid|stay away from something;awful|very bad;benefit|a good result or advantage;bored|not interested, tired of something;brave|ready to face danger without fear;broad|wide;calm|quiet and not worried;cancel|decide that something will not happen;challenge|something difficult that tests you;cheap|not expensive;combine|put two things together;complain|say that you are not happy;confident|sure about yourself;consider|think about something carefully;create|make something new;curious|eager to learn or know;damage|harm that spoils something;decide|choose after thinking;delay|make something happen later;deliver|bring something to a place;describe|say what something is like;destroy|break something completely;discover|find something for the first time;dangerous|likely to cause harm;efficient|working well without wasting time;encourage|give someone hope or confidence;enormous|extremely big;escape|get away from a place;exhausted|extremely tired;expand|become larger;familiar|well known to you;fascinating|very interesting;generous|happy to give to others;gentle|soft and kind;honest|always telling the truth;huge|very large;improve|become or make better;increase|become larger in number;invent|make something for the first time;journey|a long trip;knowledge|what you know;lazy|not wanting to work;reduce|make smaller or less;refuse|say no;reliable|able to be trusted;shy|nervous with new people;suggest|offer an idea;tiny|very small;wealthy|having a lot of money").split(';').map(function (x) { var p = x.split('|'); return { w: p[0], d: p[1] }; });

    var G = [
        ["She ___ to school every day.", "goes", "go", "going", "he / she / it + verb with -s"],
        ["I ___ TV when you called.", "was watching", "watched", "watch", "Past continuous = an action in progress"],
        ["If it rains, we ___ at home.", "will stay", "stay", "stayed", "First conditional: if + present, will + verb"],
        ["He has lived here ___ 2019.", "since", "for", "from", "since + a starting point"],
        ["There aren't ___ apples left.", "any", "some", "much", "any is used in negatives"],
        ["This is the ___ film I have ever seen.", "best", "good", "better", "the + superlative"],
        ["You ___ smoke here. It is forbidden.", "mustn't", "don't have to", "needn't", "mustn't = it is not allowed"],
        ["I'm looking forward ___ you.", "to seeing", "to see", "seeing", "look forward to + -ing"],
        ["She is ___ than her brother.", "taller", "tall", "tallest", "short adjective + -er than"],
        ["We ___ dinner when the power went out.", "were having", "had", "have", "Past continuous interrupted by a past action"],
        ["How ___ water do you drink a day?", "much", "many", "few", "much + uncountable noun"],
        ["He asked me where ___.", "I lived", "did I live", "do I live", "Reported question: normal word order"],
        ["I have ___ finished my homework.", "already", "yet", "since", "already = before now (positive)"],
        ["The book ___ by millions of people.", "is read", "read", "reads", "Passive: be + past participle"],
        ["If I ___ rich, I would travel the world.", "were", "am", "will be", "Second conditional: if + past, would + verb"],
        ["She told me ___ late.", "not to be", "don't be", "to not be", "tell someone (not) to + verb"],
        ["Neither of them ___ English.", "speaks", "speak", "are speaking", "Neither of + singular verb"],
        ["I enjoy ___ music.", "listening to", "listen to", "to listen to", "enjoy + -ing"],
        ["He is interested ___ history.", "in", "on", "at", "interested in"],
        ["We arrived ___ the airport at noon.", "at", "in", "to", "arrive at + a place"],
        ["My sister is good ___ maths.", "at", "in", "on", "good at"],
        ["I wish it ___ warmer.", "were", "is", "will be", "wish + past (unreal present)"],
        ["By next year, I ___ my degree.", "will have finished", "will finish", "finish", "Future perfect: will have + past participle"],
        ["She suggested ___ to the cinema.", "going", "to go", "go", "suggest + -ing"],
        ["He ___ his keys, so he can't get in.", "has lost", "lost", "loses", "Present perfect: result now"],
        ["Would you mind ___ the window?", "opening", "to open", "open", "mind + -ing"],
        ["The girl ___ sits next to me is Anna.", "who", "which", "whose", "who = a person"],
        ["I don't know where ___.", "he is", "is he", "does he is", "Indirect question: normal word order"],
        ["He speaks English ___.", "well", "good", "goodly", "well is the adverb of good"],
        ["There ___ a lot of people at the party.", "were", "was", "is", "a lot of people = plural"],
        ["I have ___ umbrella.", "an", "a", "the", "an before a vowel sound"],
        ["She has ___ money than me.", "less", "fewer", "little", "less + uncountable noun"],
        ["They ___ married for ten years.", "have been", "are", "were being", "for + a period = present perfect"],
        ["I'd rather ___ at home tonight.", "stay", "to stay", "staying", "would rather + base verb"],
        ["Hardly ___ the door when the phone rang.", "had I opened", "I had opened", "I opened", "Hardly + inverted past perfect"],
        ["The match was cancelled ___ the rain.", "because of", "because", "although", "because of + noun"],
        ["She works ___ a doctor in a hospital.", "as", "like", "such", "as = in the role of"],
        ["Despite ___ tired, he kept running.", "being", "be", "he was", "despite + -ing"]
    ].map(function (x) { return { q: x[0], a: x[1], w: [x[2], x[3]], r: x[4] }; });

    var S = ["She goes to school by bus every day.", "I have never been to London.", "What time does the film start?", "Could you tell me the way to the station?", "My brother is learning to play the guitar.", "We are going to travel to Samarkand next week.", "He didn't come because he was ill.", "If you study hard you will pass the exam.", "I would like a cup of tea, please.", "They have lived in this city for ten years.", "The weather was so nice that we went swimming.", "Do you know how much this costs?", "She asked me to turn off the lights.", "There is a big park near my house.", "I usually wake up at seven o'clock.", "Learning English opens many doors.", "He is taller than his father.", "Please don't forget to call me tomorrow.", "We had a wonderful time at the party.", "My phone was stolen on the bus yesterday.", "Can I borrow your pen for a moment?", "The doctor told him to rest for a week.", "I am looking forward to the weekend.", "She speaks three languages fluently.", "It is important to drink enough water.", "Our teacher gives us homework every day.", "They are waiting for the train at the station.", "I used to play football when I was a child.", "Have you finished your homework yet?", "Tashkent is a beautiful and ancient city."];

    var SAY = ["Nice to meet you.", "How are you doing today?", "I would like a cup of tea.", "Could you help me, please?", "I love learning English.", "What time does the film start?", "See you tomorrow morning.", "Where is the nearest station?", "I am looking forward to the weekend.", "Thank you very much for your help."];

    var R = [
        ["She don't like coffee.", 0, "She doesn't like coffee."],
        ["He has gone to the market yesterday.", 0, "He went to the market yesterday."],
        ["I am agree with you.", 0, "I agree with you."],
        ["They are playing football now.", 1, ""],
        ["There is many people here.", 0, "There are many people here."],
        ["I have been living here since five years.", 0, "I have been living here for five years."],
        ["If I will see him, I will tell him.", 0, "If I see him, I will tell him."],
        ["She is more tall than me.", 0, "She is taller than me."],
        ["We went to home early.", 0, "We went home early."],
        ["He can speaks three languages.", 0, "He can speak three languages."],
        ["I look forward to meeting you.", 1, ""],
        ["Everybody are ready.", 0, "Everybody is ready."],
        ["My sister works in a bank.", 1, ""],
        ["She said me the truth.", 0, "She told me the truth."],
        ["I didn't saw him.", 0, "I didn't see him."],
        ["This is the best day of my life.", 1, ""],
        ["He suggested to go out.", 0, "He suggested going out."],
        ["Could you lend me some money?", 1, ""],
        ["I have a lot of informations.", 0, "I have a lot of information."],
        ["The children were singing loudly.", 1, ""],
        ["I'm interesting in music.", 0, "I'm interested in music."],
        ["She has lived here for ten years.", 1, ""],
        ["Do you can help me?", 0, "Can you help me?"],
        ["We don't have any milk.", 1, ""],
        ["He explained me the problem.", 0, "He explained the problem to me."]
    ].map(function (x) { return { s: x[0], ok: !!x[1], f: x[2] }; });

    var P = [
        ["Lola wakes up at six every morning. She drinks a glass of water, does ten minutes of exercise and then makes breakfast for her little brother. After that, she walks to university because the bus is always full. She says the walk helps her wake up and think about the day.", ["Why does Lola walk to university?", "The bus is always full", "She likes buses", "The university is next door"], ["What does she do first after waking up?", "Drinks water", "Makes breakfast", "Walks to university"]],
        ["Samarkand is one of the oldest cities in Central Asia. For centuries it was an important stop on the Silk Road, where merchants sold silk, spices and paper. Today, millions of tourists visit its blue-domed buildings, especially Registan Square.", ["What did merchants sell on the Silk Road?", "Silk, spices and paper", "Computers and phones", "Only fruit"], ["Why do tourists visit Samarkand today?", "To see its famous buildings", "To buy cars", "To study the weather"]],
        ["Many people think sleeping less makes them more productive. However, doctors say adults need seven to nine hours of sleep. Without enough sleep, the brain finds it harder to remember new information, and people feel more stressed during the day.", ["How much sleep do adults need?", "Seven to nine hours", "Three to four hours", "Twelve hours"], ["What happens without enough sleep?", "Memory gets worse", "People grow taller", "Nothing changes"]],
        ["Tom wanted to save money for a new laptop. He stopped buying coffee every day and started making it at home. After three months he had saved enough. He says the best part was not the laptop, but learning that small habits can change big things.", ["How did Tom save money?", "He made coffee at home", "He sold his phone", "He worked at night"], ["What did Tom learn?", "Small habits matter", "Laptops are cheap", "Coffee is bad"]],
        ["Honey never goes bad. Archaeologists once found jars of honey in ancient Egyptian tombs that were more than three thousand years old, and it was still safe to eat. Honey is very sweet and has almost no water, so bacteria cannot grow in it.", ["Why can't bacteria grow in honey?", "It has almost no water", "It is very cold", "It is too bitter"], ["Where was the old honey found?", "In Egyptian tombs", "In a supermarket", "In a river"]],
        ["The library in our town is changing. It now opens until ten at night, has free Wi-Fi and a quiet room for students. Last month it also started a book club for teenagers. The librarian hopes that more young people will come and enjoy reading.", ["What is new at the library?", "A book club for teenagers", "A swimming pool", "A cinema"], ["Until what time is it open?", "10 pm", "6 pm", "Midnight"]],
        ["Dolphins are very intelligent animals. They live in groups called pods and talk to each other using clicks and whistles. Each dolphin has its own whistle, like a name, and friends can call each other from far away.", ["What is a group of dolphins called?", "A pod", "A herd", "A team"], ["What is each dolphin's whistle like?", "A name", "A song", "A toy"]],
        ["Nodira is learning English with short videos. She watches a five-minute clip, writes down three new words and uses them in sentences. After a month she noticed that she understood native speakers more easily and felt less afraid to speak.", ["How long are Nodira's clips?", "Five minutes", "One hour", "Thirty seconds"], ["What changed after a month?", "She understood speakers more easily", "She stopped studying", "She moved abroad"]],
        ["Cities around the world are planting more trees. Trees give shade, clean the air and make streets quieter. Some studies show that a street with trees can be several degrees cooler in summer than one without.", ["What can trees do for streets?", "Make them cooler", "Make them hotter", "Make them longer"], ["What do trees do to the air?", "Clean it", "Colour it", "Heat it"]],
        ["Chess was invented in India about fifteen hundred years ago and later spread to Persia and the rest of the world. Today millions of people play it online and in clubs. A computer first beat a world champion in 1997.", ["Where was chess invented?", "India", "Brazil", "Canada"], ["When did a computer first beat a world champion?", "1997", "1850", "2020"]]
    ].map(function (x) { return { t: x[0], q: [{ q: x[1][0], a: x[1][1], w: [x[1][2], x[1][3]] }, { q: x[2][0], a: x[2][1], w: [x[2][2], x[2][3]] }] }; });

    return { LC: LC, T: T, tr: tr, W: W, G: G, S: S, SAY: SAY, R: R, P: P };
})();

/* More tasks (inside Daily Luna): score, 14 tasks, 9 mini-games, skills, streak, chest, 14-language helper */
window.LRDAILY = (function () {
    var D = LRD_DATA;
    function $(id) { return document.getElementById(id); }
    function U() { return state.user; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function today() { return dayKey(); }
    function lang() { try { return LRW.lang(); } catch (e) { return { c: 'uz', n: 'Uzbek', nat: 'Oʻzbekcha', f: '🇺🇿' }; } }
    function LC() { return lang().c; }
    function tr(k) { return D.tr(k, LC()); }
    function dirAttr() { return lang().rtl ? ' dir="rtl"' : ''; }
    function bi(k, en) { var t = tr(k); return '<b>' + esc(en) + '</b>' + (t ? '<small' + dirAttr() + '>' + esc(t) + '</small>' : ''); }
    function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function say(t, rate) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = (U().prefs && U().prefs.accent) || 'en-US'; u.rate = rate || .95; speechSynthesis.speak(u); return true; } catch (e) { return false; } }
    function norm(s) { return String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    function lev(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
    function acc(heard, target) { var a = norm(heard).split(' ').filter(Boolean), b = norm(target).split(' ').filter(Boolean); if (!b.length) return 0; return Math.max(0, 1 - lev(a, b) / b.length); }

    /* ---------- skills, tiers, tasks ---------- */
    var SK = {
        vocab: { en: 'Vocabulary', c: '#38bdf8', c2: '#0369a1' },
        grammar: { en: 'Grammar', c: '#a78bfa', c2: '#6d28d9' },
        listening: { en: 'Listening', c: '#34d399', c2: '#047857' },
        speaking: { en: 'Speaking', c: '#fb7185', c2: '#be123c' },
        reading: { en: 'Reading', c: '#fbbf24', c2: '#b45309' },
        writing: { en: 'Writing', c: '#f472b6', c2: '#a21caf' },
        play: { en: 'Play', c: '#fb923c', c2: '#c2410c' }
    };
    var SKO = ['vocab', 'grammar', 'listening', 'speaking', 'reading', 'writing', 'play'];
    var TIERS = [
        { n: 'Starter', at: 0, e: '🌱', c: '#94a3b8' }, { n: 'Bronze', at: 50, e: '🥉', c: '#d9904f' }, { n: 'Silver', at: 150, e: '🥈', c: '#cbd5e1' },
        { n: 'Gold', at: 250, e: '🥇', c: '#fbbf24' }, { n: 'Platinum', at: 350, e: '💠', c: '#67e8f9' }, { n: 'Diamond', at: 450, e: '💎', c: '#c084fc' }
    ];
    var TASKS = [
        { id: 'lookup', k: 'auto', sk: 'vocab', p: 30, ic: '🔍', en: 'Look up words', key: 'lookup' },
        { id: 'flash', k: 'auto', sk: 'vocab', p: 30, ic: '🃏', en: 'Practice flashcards', key: 'flash' },
        { id: 'save', k: 'auto', sk: 'vocab', p: 15, ic: '⭐', en: 'Save a new word', key: 'save' },
        { id: 'gram', k: 'auto', sk: 'grammar', p: 30, ic: '📘', en: 'Daily grammar lesson', key: 'gram' },
        { id: 'match', k: 'game', sk: 'vocab', p: 40, ic: '🧩', en: 'Word Match', key: 'match' },
        { id: 'gap', k: 'game', sk: 'grammar', p: 40, ic: '✏️', en: 'Fill the Gap', key: 'gap' },
        { id: 'order', k: 'game', sk: 'grammar', p: 40, ic: '🔀', en: 'Sentence Builder', key: 'order' },
        { id: 'listen', k: 'game', sk: 'listening', p: 40, ic: '🎧', en: 'Listen & Type', key: 'listen' },
        { id: 'speak', k: 'game', sk: 'speaking', p: 40, ic: '🎤', en: 'Say It Out Loud', key: 'speak' },
        { id: 'read', k: 'game', sk: 'reading', p: 40, ic: '📖', en: 'Quick Read', key: 'read' },
        { id: 'write', k: 'game', sk: 'writing', p: 30, ic: '📝', en: 'Write One Sentence', key: 'write' },
        { id: 'speed', k: 'game', sk: 'play', p: 40, ic: '⚡', en: 'Speed Round', key: 'speed' },
        { id: 'real', k: 'game', sk: 'grammar', p: 30, ic: '✅', en: 'Right or Wrong?', key: 'real' },
        { id: 'quest', k: 'quest', sk: 'play', p: 30, ic: '🧭', en: 'Explore Quest', key: 'explore' }
    ];
    var MAXP = TASKS.reduce(function (a, t) { return a + t.p; }, 0);
    var CHEST_AT = 6, CHEST_PTS = 75;
    var QUESTS = [
        { pg: 'movies', t: 'Watch a movie clip', ic: '🎬' }, { pg: 'ai-chat', t: 'Chat with the AI tutor', ic: '🤖' }, { pg: 'club', t: 'Visit the Speaking Club', ic: '🗣️' },
        { pg: 'reading', t: 'Read a story', ic: '📚' }, { pg: 'games', t: 'Play in the Game Zone', ic: '🎮' }, { pg: 'certificates', t: 'Try an exam practice', ic: '🎓' }, { pg: 'chess', t: 'Play a chess move or two', ic: '♟️' }
    ];
    var QSEC = 45;
    function tById(id) { return TASKS.filter(function (t) { return t.id === id; })[0]; }
    function tier(p) { var t = TIERS[0]; for (var i = 0; i < TIERS.length; i++) if (p >= TIERS[i].at) t = TIERS[i]; return t; }
    function nextTier(p) { for (var i = 0; i < TIERS.length; i++) if (TIERS[i].at > p) return TIERS[i]; return null; }
    function quest() { var d = new Date(); var i = (d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate()) % QUESTS.length; return QUESTS[i]; }

    /* ---------- storage ---------- */
    function store() { var u = U(); if (!u.daily) u.daily = { d: {}, total: 0, sk: {}, best: 0 }; if (!u.daily.d) u.daily.d = {}; if (!u.daily.sk) u.daily.sk = {}; return u.daily; }
    function examCount() { var l = U().examLog || {}; return Object.keys(l).reduce(function (a, k) { return a + (l[k].n || 0); }, 0); }
    function day(k) { var s = store(), key = k || today(); if (!s.d[key]) s.d[key] = { pts: 0, t: {}, chest: 0 }; return s.d[key]; }
    function dayRO(k) { var s = store(); return s.d[k] || { pts: 0, t: {}, chest: 0 }; }
    function doneCount(r) { return Object.keys((r || day()).t).length; }
    function streak() {
        var s = store(), n = 0, d = new Date();
        var ok = function (dt) { var r = s.d[dayKey(dt)]; return r && r.pts >= 40; };
        if (!ok(d)) d.setDate(d.getDate() - 1);
        while (ok(d)) { n++; d.setDate(d.getDate() - 1); }
        return n;
    }
    function skillLv(p) { return Math.floor(Math.sqrt((p || 0) / 40)) + 1; }
    function skillBase(l) { return 40 * (l - 1) * (l - 1); }
    function xpDL(n) { try { if (window.DL && DL.addXP) DL.addXP(n); } catch (e) { } }
    function award(id, pts, sk) {
        var r = day(), old = r.t[id] || 0, pts2 = Math.max(0, Math.round(pts));
        if (pts2 <= old) return 0;
        var delta = pts2 - old, s = store(), u = U();
        r.t[id] = pts2; r.pts += delta; s.total = (s.total || 0) + delta; s.sk[sk] = (s.sk[sk] || 0) + delta;
        s.best = Math.max(s.best || 0, r.pts);
        u.gamePts = (u.gamePts || 0) + delta; r.own = (r.own || 0) + delta; xpDL(delta);
        if (!old) { try { pfFeed('daily', 'More tasks: ' + tById(id).en + ' (+' + pts2 + ')'); } catch (e) { } }
        try { pfSave(); } catch (e) { }
        return delta;
    }
    function sync() {
        var u = U(), r = day(), t = today(), utc = new Date().toISOString().slice(0, 10), s;
        try { s = pfStats(); } catch (e) { s = { today: 0 }; }
        var goal = (u.prefs && u.prefs.dailyGoal) || 5;
        if (r.ex0 == null) { r.ex0 = examCount(); }
        if (s.today >= goal) award('lookup', 30, 'vocab');
        if (u.fcDate === t) award('flash', 30, 'vocab');
        if (u.savedLog && u.savedLog[t] > 0) award('save', 15, 'vocab');
        if (r.q && r.qd && !r.t.quest) { /* claimed via pill */ }
    }
    function totals() {
        var r = day(), p = r.pts, s = store();
        return { pts: p, done: doneCount(r), n: TASKS.length, tier: tier(p), next: nextTier(p), streak: streak(), best: s.best || 0, total: s.total || 0 };
    }
    function weakest() { var s = store(); if (!SKO.some(function (k) { return (s.sk[k] || 0) > 0; })) return null; var best = null, bv = 1e9; SKO.forEach(function (k) { var v = s.sk[k] || 0; if (v < bv) { bv = v; best = k; } }); return best; }

    /* ---------- helpers ---------- */
    function countUp(el, to) { if (!el) return; var from = parseInt(el.textContent, 10) || 0, t0 = performance.now(); if (from === to) { el.textContent = to; return; } (function st(t) { var p = Math.min(1, (t - t0) / 650); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(st); })(t0); }
    function ring(pct, c1, c2, size, sw, id) {
        var r = (size - sw) / 2, C = 2 * Math.PI * r;
        return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="dq-ring"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="' + sw + '"/><circle class="dq-ring-v" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="url(#' + id + ')" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - Math.min(1, pct))).toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
    }
    function trWord(w, c) {
        return new Promise(function (res) {
            var fin = 0, t = setTimeout(function () { if (!fin) { fin = 1; res(null); } }, 3500);
            function ok(v) { if (!fin) { fin = 1; clearTimeout(t); res(v || null); } }
            try {
                if (c === 'uz' && typeof miniUz !== 'undefined' && miniUz[w]) return ok(String(miniUz[w]).split(',')[0].trim());
                LRW.tr(w, c).then(function (r) { ok(r && r.m); }, function () { ok(null); });
            } catch (e) { ok(null); }
        });
    }

    /* ---------- overlay shell ---------- */
    var OV = null, VIEW = 'hub', CUR = null, TIMERS = [];
    function clearTimers() { TIMERS.forEach(function (t) { clearInterval(t); clearTimeout(t); }); TIMERS = []; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } try { if (RECOG) { RECOG.abort(); } } catch (e) { } RECOG = null; }
    var RECOG = null;
    function build() {
        if (OV) return;
        OV = document.createElement('div'); OV.id = 'dqy';
        OV.innerHTML = '<div class="dq-bg"><i></i><i></i><i></i></div><div class="dq-top"><button class="dq-ib" id="dq-back" aria-label="Back"><i class="fa-solid fa-chevron-left"></i></button><div class="dq-tt" id="dq-tt"></div><button class="dq-lang" id="dq-lang" aria-label="Helper language"></button><button class="dq-ib" id="dq-x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><div class="dq-body" id="dq-body"></div><div class="dq-sheet" id="dq-sheet" hidden></div>';
        document.body.appendChild(OV);
        $('dq-back').onclick = function () { if (VIEW === 'hub') close(); else { clearTimers(); hub(); } };
        $('dq-x').onclick = close;
        $('dq-lang').onclick = langSheet;
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OV && OV.classList.contains('on')) { if ($('dq-sheet') && !$('dq-sheet').hidden) { $('dq-sheet').hidden = true; } else if (VIEW === 'hub') close(); else { clearTimers(); hub(); } } });
    }
    function langBtn() { var L = lang(); $('dq-lang').innerHTML = '<span>' + (L.f || '🌐') + '</span><b>' + esc((L.c || '').split('-')[0].toUpperCase()) + '</b>'; }
    function langSheet() {
        var sh = $('dq-sheet'), cur = LC();
        sh.innerHTML = '<div class="dq-sh-in"><div class="dq-sh-h"><b>Helper language</b><small>Hints, translations and word meanings appear in this language</small></div><div class="dq-sh-g">' + (LRW.langs || []).map(function (l) { return '<button class="dq-lg' + (l.c === cur ? ' on' : '') + '" data-c="' + l.c + '"><span>' + l.f + '</span><b>' + esc(l.nat) + '</b><small>' + esc(l.n) + '</small></button>'; }).join('') + '</div></div>';
        sh.hidden = false;
        sh.onclick = function (e) {
            var b = e.target.closest('.dq-lg');
            if (b) { var u = U(); u.xLang = b.dataset.c; try { pfSave(); } catch (x) { } sh.hidden = true; langBtn(); if (VIEW === 'hub') hub(); else if (CUR) { /* keep game; labels update on next render */ } return; }
            if (e.target === sh) sh.hidden = true;
        };
    }
    function open(taskId) {
        build(); sync();
        OV.classList.add('on'); document.documentElement.classList.add('dq-lock'); langBtn();
        try { var p = $('dqy-pill'); if (p) p.classList.remove('on'); } catch (e) { }
        if (taskId && tById(taskId)) startTask(taskId); else hub();
        requestAnimationFrame(function () { OV.classList.add('in'); });
    }
    function close() {
        clearTimers(); if (!OV) return;
        OV.classList.remove('in'); document.documentElement.classList.remove('dq-lock');
        setTimeout(function () { if (OV) OV.classList.remove('on'); }, 220);
        try { if (window.DL && DL.refresh) DL.refresh(); } catch (e) { }
        try { if (typeof renderHub === 'function' && document.getElementById('view-dashboard') && document.getElementById('view-dashboard').classList.contains('active')) renderHub(); else home(); } catch (e) { }
    }
    function setTitle(html) { $('dq-tt').innerHTML = html; }

    /* ---------- hub ---------- */
    function sevenDays() { var out = [], now = new Date(); for (var i = 6; i >= 0; i--) { var x = new Date(now); x.setDate(now.getDate() - i); var k = dayKey(x); out.push({ k: k, p: dayRO(k).pts, w: x.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2), t: i === 0 }); } return out; }
    function taskCard(t, up) {
        var r = day(), sc = r.t[t.id], S = SK[t.sk], isDone = sc != null, weak = weakest() === t.sk && !isDone;
        var sub = t.k === 'quest' ? quest().ic + ' ' + quest().t : '';
        var st = isDone ? '<span class="dq-st ok"><i class="fa-solid fa-check"></i> Done</span>' : '<span class="dq-st go">Start <i class="fa-solid fa-arrow-right"></i></span>';
        return '<button class="dq-tk' + (isDone ? ' done' : '') + (up ? ' up' : '') + '" data-id="' + t.id + '" style="--c:' + S.c + ';--c2:' + S.c2 + '">' +
            '<span class="dq-tk-ic">' + t.ic + '</span>' +
            '<span class="dq-tk-tx">' + bi(t.key, t.en) + (sub ? '<em>' + esc(sub) + '</em>' : '') + '<span class="dq-chips"><i class="dq-chip" style="--c:' + S.c + '">' + S.en + '</i>' + (weak ? '<i class="dq-chip boost">🔥 Boost</i>' : '') + (up ? '<i class="dq-chip upn">Up next</i>' : '') + '</span></span>' +
            '<span class="dq-tk-r"><b>' + (isDone ? '+' + sc : '+' + t.p) + '</b><small>' + 'XP' + '</small>' + st + '</span></button>';
    }
    function hub() {
        VIEW = 'hub'; CUR = null; clearTimers(); sync(); langBtn();
        var T = totals(), r = day(), u = U(), body = $('dq-body'), nxt = T.next, pct = T.pts / MAXP;
        var firstUndone = TASKS.filter(function (t) { return r.t[t.id] == null; })[0];
        var lvl = 1; try { lvl = pfStats().lvl; } catch (e) { }
        setTitle('<div class="dq-h1">' + bi('title', 'More tasks') + '</div>');
        var days = sevenDays(), mx = Math.max(60, Math.max.apply(null, days.map(function (d) { return d.p; })));
        var bars = days.map(function (d) { return '<div class="dq-bar' + (d.t ? ' t' : '') + '" title="' + d.k + ': ' + d.p + ' XP"><i style="height:' + Math.max(4, Math.round(d.p / mx * 100)) + '%"></i><b>' + d.w + '</b></div>'; }).join('');
        var s = store(), skills = SKO.map(function (k) {
            var v = s.sk[k] || 0, lv = skillLv(v), b = skillBase(lv), nx = skillBase(lv + 1), pc = Math.round((v - b) / (nx - b) * 100), S = SK[k];
            return '<div class="dq-sk" style="--c:' + S.c + ';--c2:' + S.c2 + '"><div class="dq-sk-h"><span>' + bi('s_' + k, S.en) + '</span><em>Lv ' + lv + '</em></div><div class="dq-sk-b"><i style="width:' + pc + '%"></i></div><small>' + v + ' XP · ' + (nx - v) + ' to Lv ' + (lv + 1) + '</small></div>';
        }).join('');
        var chestReady = T.done >= CHEST_AT && !r.chest;
        var chest = '<div class="dq-chest' + (r.chest ? ' open' : chestReady ? ' ready' : '') + '"><div class="dq-chest-ic">' + (r.chest ? '🎁' : '🧰') + '</div><div class="dq-chest-tx">' + bi('chest', 'Bonus chest') + '<small class="dq-chest-s">' + (r.chest ? 'Opened today · +' + CHEST_PTS + ' XP' : T.done >= CHEST_AT ? 'Ready! +' + CHEST_PTS + ' bonus XP inside' : 'Finish ' + CHEST_AT + ' tasks to unlock (' + T.done + '/' + CHEST_AT + ')') + '</small><div class="dq-chest-b"><i style="width:' + Math.min(100, T.done / CHEST_AT * 100) + '%"></i></div></div>' + (chestReady ? '<button class="dq-btn" id="dq-chest">' + esc(tr('open') || 'Open') + '</button>' : '') + '</div>';
        var q = quest(), qR = r.q && !r.t.quest;
        var groups = [['Quick wins', TASKS.filter(function (t) { return t.k === 'auto'; })], ['Mini-games', TASKS.filter(function (t) { return t.k === 'game'; })], ['Explore quest', TASKS.filter(function (t) { return t.k === 'quest'; })]];
        var sec = groups.map(function (g) { return '<div class="dq-sec"><div class="dq-sec-h"><b>' + g[0] + '</b></div><div class="dq-grid">' + g[1].map(function (t) { return taskCard(t, firstUndone && firstUndone.id === t.id); }).join('') + '</div></div>'; }).join('');
        body.innerHTML =
            '<div class="dq-wrap">' +
            '<div class="dq-hero"><div class="dq-hero-l"><div class="dq-ringw">' + ring(pct, T.tier.c, '#8b5cf6', 168, 14, 'dqrg') + '<div class="dq-ringc"><small>' + esc(tr('score') || "Today's XP") + '</small><b id="dq-sc">0</b><span>of ' + MAXP + '</span></div></div></div>' +
            '<div class="dq-hero-r"><div class="dq-tier" style="--c:' + T.tier.c + '"><span>' + T.tier.e + '</span><div><b>' + T.tier.n + '</b><small>' + (nxt ? (nxt.at - T.pts) + ' XP to ' + nxt.n + ' ' + nxt.e : 'Top tier reached') + '</small></div></div>' +
            '<div class="dq-stats"><div><span>🔥</span><b>' + T.streak + '</b><small>' + esc(tr('streak') || 'Day streak') + '</small></div><div><span>🏆</span><b>' + T.best + '</b><small>' + esc(tr('best') || 'Best') + '</small></div><div><span>⚡</span><b>' + T.total + '</b><small>Total ' + 'XP' + '</small></div><div><span>🎖️</span><b>' + lvl + '</b><small>' + esc(tr('level') || 'Level') + '</small></div></div>' +
            '<div class="dq-days">' + bars + '</div>' +
            '<div class="dq-note">Every task you finish adds XP and raises your level.</div></div></div>' +
            chest +
            '<div class="dq-cols"><div class="dq-main">' + '<div class="dq-sec-t">' + bi('tasks', "Today's tasks") + '<em>' + T.done + '/' + T.n + '</em></div>' + sec + '</div>' +
            '<aside class="dq-side"><div class="dq-sec-t">' + bi('skills', 'Your skills') + '</div><div class="dq-sks">' + skills + '</div><div class="dq-tip">Tip: the 🔥 Boost tag marks your lowest skill. Training it first gives the fastest growth.</div></aside></div></div>';
        countUp($('dq-sc'), T.pts);
        body.onclick = function (e) {
            if (e.target.closest('#dq-chest')) return openChest();
            var b = e.target.closest('.dq-tk'); if (b) startTask(b.dataset.id);
        };
        body.scrollTop = 0;
    }
    function openChest() {
        var r = day(); if (r.chest || doneCount(r) < CHEST_AT) return;
        r.chest = 1; var s = store(); s.total += CHEST_PTS; r.pts += CHEST_PTS; s.best = Math.max(s.best || 0, r.pts); U().gamePts = (U().gamePts || 0) + CHEST_PTS; r.own = (r.own || 0) + CHEST_PTS; xpDL(CHEST_PTS);
        try { pfFeed('daily', 'Opened the Daily bonus chest (+' + CHEST_PTS + ')'); pfSave(); showToast('Bonus chest: +' + CHEST_PTS + ' XP! 🎁'); triggerConfetti(); } catch (e) { }
        hub();
    }

    /* ---------- task launcher ---------- */
    function startTask(id) {
        var t = tById(id); if (!t) return;
        if (t.k === 'auto') {
            close();
            setTimeout(function () {
                try {
                    if (id === 'flash') { if (state.user.savedWords && state.user.savedWords.length) fcOpen(); else { showToast('Save a word first'); navigateTo('dictionary'); } }
                    else if (id === 'gram') openDailyGrammar();
                    else navigateTo('dictionary');
                } catch (e) { }
            }, 260);
            return;
        }
        if (t.k === 'quest') {
            var r = day();
            if (r.t.quest) { showToast('Quest complete ✓'); return; }
            var q = quest(); r.q = Date.now(); pfSave(); close();
            setTimeout(function () { try { navigateTo(q.pg); } catch (e) { } pill(); }, 260);
            return;
        }
        VIEW = 'game'; CUR = t; clearTimers();
        var S = SK[t.sk];
        setTitle('<div class="dq-h1" style="--c:' + S.c + '"><span class="dq-h1-ic">' + t.ic + '</span>' + bi(t.key, t.en) + '</div>');
        var body = $('dq-body'); body.scrollTop = 0;
        var seed = hash(today() + t.id + (store().rp && store().rp[t.id] || 0));
        var ctx = { el: body, t: t, r: rng(seed), done: function (ratio, note) { finish(t, ratio, note); } };
        body.innerHTML = '<div class="dq-wrap dq-game" id="dq-g"></div>'; ctx.el = $('dq-g');
        try { G[id](ctx); } catch (e) { console.error(e); ctx.el.innerHTML = '<div class="dq-empty">Something went wrong. <button class="dq-btn" onclick="LRDAILY.back()">Back</button></div>'; }
    }
    function finish(t, ratio, note) {
        clearTimers();
        ratio = Math.max(0, Math.min(1, ratio));
        var pts = Math.round(t.p * ratio), d = award(t.id, pts, t.sk), S = SK[t.sk], st = store(); st.rp = st.rp || {}; st.rp[t.id] = (st.rp[t.id] || 0) + 1;
        var stars = ratio >= .9 ? 3 : ratio >= .6 ? 2 : ratio > 0 ? 1 : 0, T = totals();
        if (ratio >= .8) { try { triggerConfetti(); } catch (e) { } }
        var el = $('dq-body');
        el.innerHTML = '<div class="dq-wrap dq-res"><div class="dq-res-c" style="--c:' + S.c + ';--c2:' + S.c2 + '"><div class="dq-res-e">' + t.ic + '</div><h2>' + esc(tr('well') || 'Well done!') + '</h2><div class="dq-stars">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? 'on' : '') + '">★</i>'; }).join('') + '</div><div class="dq-res-p"><b>+' + pts + '</b> ' + 'XP' + '</div><p>' + esc(note || '') + '</p>' +
            (d > 0 ? '' : '<p class="dq-dim">Your best score for this task today is ' + (day().t[t.id] || 0) + ' XP. Play again to beat it.</p>') +
            '<div class="dq-res-s"><div><b>' + T.pts + '</b><small>' + esc(tr('score') || "Today's XP") + '</small></div><div><b>' + T.tier.e + ' ' + T.tier.n + '</b><small>Tier</small></div><div><b>' + T.done + '/' + T.n + '</b><small>Tasks</small></div></div>' +
            '<div class="dq-res-b"><button class="dq-btn" id="dq-rb">' + esc(tr('next') || 'Next') + ' <i class="fa-solid fa-arrow-right"></i></button><button class="dq-btn ghost" id="dq-rp"><i class="fa-solid fa-rotate"></i> ' + esc(tr('replay') || 'Play again') + '</button></div></div></div>';
        $('dq-rb').onclick = function () { var nx = TASKS.filter(function (x) { return day().t[x.id] == null && x.k === 'game'; })[0]; if (nx) startTask(nx.id); else hub(); };
        $('dq-rp').onclick = function () { startTask(t.id); };
        el.scrollTop = 0;
    }

    /* ---------- games ---------- */
    var G = {};
    function head(ctx, n, total) { return '<div class="dq-prog">' + Array.apply(null, Array(total)).map(function (_, i) { return '<i class="' + (i < n ? 'on' : i === n ? 'cur' : '') + '"></i>'; }).join('') + '</div>'; }
    function fb(el, ok, html) { el.className = 'dq-fb ' + (ok ? 'ok' : 'no'); el.innerHTML = '<b>' + (ok ? '✓ ' + esc(tr('correct') || 'Correct!') : '✗ ' + esc(tr('wrong') || 'Not quite')) + '</b>' + (html ? '<span>' + html + '</span>' : ''); }

    /* 1. Word Match */
    G.match = function (c) {
        var el = c.el, c0 = LC(), words = shuffle(D.W, c.r).slice(0, 6);
        el.innerHTML = '<div class="dq-ins">' + bi('match', 'Match each word with its meaning') + '</div><div class="dq-load"><i></i> Loading ' + esc(lang().n) + ' meanings…</div>';
        Promise.all(words.map(function (w) { return trWord(w.w, c0); })).then(function (trs) {
            if (!document.getElementById('dq-g')) return;
            var useTr = trs.filter(Boolean).length >= 5, list = words.map(function (w, i) { return { w: w.w, m: useTr ? (trs[i] || w.d) : w.d }; });
            var left = list.map(function (x, i) { return { i: i, t: x.w }; }), right = shuffle(list.map(function (x, i) { return { i: i, t: x.m }; }), c.r);
            var sel = null, got = 0, miss = 0;
            el.innerHTML = '<div class="dq-ins">' + bi('match', 'Match each word with its meaning') + '<em>' + (useTr ? 'Meanings in ' + esc(lang().n) : 'Meanings in simple English') + '</em></div><div class="dq-mt"><div class="dq-mt-c" id="mt-l">' + left.map(function (x) { return '<button class="dq-mc" data-i="' + x.i + '">' + esc(x.t) + '</button>'; }).join('') + '</div><div class="dq-mt-c' + (useTr ? ' tr' : '') + '" id="mt-r"' + (useTr ? dirAttr() : '') + '>' + right.map(function (x) { return '<button class="dq-mc" data-i="' + x.i + '">' + esc(x.t) + '</button>'; }).join('') + '</div></div><div class="dq-mt-s"><span id="mt-n">0/6</span> · <span id="mt-m">0</span> misses</div>';
            el.onclick = function (e) {
                var b = e.target.closest('.dq-mc'); if (!b || b.classList.contains('ok')) return;
                var inL = b.parentNode.id === 'mt-l';
                if (inL) { say(b.textContent, .9); }
                if (!sel || sel.side === (inL ? 'l' : 'r')) { if (sel) sel.b.classList.remove('sel'); sel = { b: b, side: inL ? 'l' : 'r', i: b.dataset.i }; b.classList.add('sel'); return; }
                if (sel.i === b.dataset.i) { sel.b.classList.remove('sel'); sel.b.classList.add('ok'); b.classList.add('ok'); got++; sel = null; $('mt-n').textContent = got + '/6'; if (got === 6) setTimeout(function () { c.done(6 / (6 + miss), miss ? miss + ' mistake' + (miss > 1 ? 's' : '') + ' along the way' : 'Perfect: no mistakes!'); }, 600); }
                else { miss++; $('mt-m').textContent = miss; var a = sel.b; b.classList.add('bad'); a.classList.add('bad'); a.classList.remove('sel'); setTimeout(function () { a.classList.remove('bad'); b.classList.remove('bad'); }, 420); sel = null; }
            };
        });
    };

    /* 2. Fill the Gap */
    G.gap = function (c) {
        var items = shuffle(D.G, c.r).slice(0, 5), i = 0, ok = 0;
        function show() {
            var it = items[i], opts = shuffle([it.a].concat(it.w), c.r);
            c.el.innerHTML = head(c, i, 5) + '<div class="dq-ins">' + bi('gap', 'Choose the correct word') + '</div><div class="dq-q">' + esc(it.q).replace('___', '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>') + '</div><div class="dq-opts">' + opts.map(function (o) { return '<button class="dq-o" data-a="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="fb" class="dq-fb"></div><div class="dq-nx" id="nx" hidden><button class="dq-btn">' + esc(i === 4 ? (tr('finish') || 'Finish') : (tr('next') || 'Next')) + '</button></div>';
            c.el.onclick = function (e) {
                var b = e.target.closest('.dq-o'); if (b && !c.el.dataset.lock) {
                    c.el.dataset.lock = 1; var good = b.dataset.a === it.a; if (good) ok++;
                    Array.prototype.forEach.call(c.el.querySelectorAll('.dq-o'), function (x) { x.disabled = true; if (x.dataset.a === it.a) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
                    fb($('fb'), good, 'Rule: ' + esc(it.r) + '.'); $('nx').hidden = false;
                } else if (e.target.closest('#nx .dq-btn')) { delete c.el.dataset.lock; i++; if (i >= 5) c.done(ok / 5, ok + ' of 5 correct'); else show(); }
            };
        }
        show();
    };

    /* 3. Sentence Builder */
    G.order = function (c) {
        var pool = D.S.filter(function (s) { var n = s.split(' ').length; return n >= 5 && n <= 9; }), items = shuffle(pool, c.r).slice(0, 4), i = 0, score = 0;
        function show() {
            var s = items[i], words = s.replace(/[.?!]$/, '').split(' '), tail = (s.match(/[.?!]$/) || [''])[0], chips = shuffle(words.map(function (w, k) { return { w: w, k: k }; }), c.r), built = [], tries = 0;
            if (chips.map(function (x) { return x.k; }).join() === words.map(function (_, k) { return k; }).join()) chips.reverse();
            function paint() {
                $('bd').innerHTML = built.length ? built.map(function (x, n) { return '<button class="dq-w on" data-n="' + n + '">' + esc(x.w) + '</button>'; }).join('') + '<span class="dq-tail">' + esc(tail) + '</span>' : '<span class="dq-ph">Tap the words below…</span>';
                $('pl').innerHTML = chips.map(function (x) { return built.indexOf(x) < 0 ? '<button class="dq-w" data-k="' + x.k + '">' + esc(x.w) + '</button>' : '<button class="dq-w gone" disabled>' + esc(x.w) + '</button>'; }).join('');
                $('ck').disabled = built.length !== chips.length;
            }
            c.el.innerHTML = head(c, i, 4) + '<div class="dq-ins">' + bi('order', 'Put the words in the right order') + '<button class="dq-ear" id="hear" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></div><div class="dq-build" id="bd"></div><div class="dq-pool" id="pl"></div><div id="fb" class="dq-fb"></div><div class="dq-nx"><button class="dq-btn" id="ck" disabled>Check</button></div>';
            paint();
            c.el.onclick = function (e) {
                var h = e.target.closest('#hear'); if (h) { say(s, .9); return; }
                var p = e.target.closest('#pl .dq-w'); if (p && !p.disabled) { built.push(chips.filter(function (x) { return String(x.k) === p.dataset.k; })[0]); paint(); return; }
                var b = e.target.closest('#bd .dq-w'); if (b) { built.splice(+b.dataset.n, 1); paint(); $('fb').className = 'dq-fb'; $('fb').innerHTML = ''; return; }
                if (e.target.closest('#ck')) {
                    if ($('ck').dataset.go) { i++; if (i >= 4) c.done(score / 4, 'You built ' + Math.floor(score) + ' of 4 sentences on the first try'); else show(); return; }
                    var ans = built.map(function (x) { return x.w; }).join(' ') + tail, good = norm(ans) === norm(s);
                    if (good) { score += tries === 0 ? 1 : .5; fb($('fb'), true, esc(s)); $('bd').classList.add('okk'); $('ck').textContent = i === 3 ? (tr('finish') || 'Finish') : (tr('next') || 'Next'); $('ck').dataset.go = 1; say(s, .95); }
                    else { tries++; if (tries >= 2) { fb($('fb'), false, 'Answer: ' + esc(s)); $('ck').textContent = i === 3 ? (tr('finish') || 'Finish') : (tr('next') || 'Next'); $('ck').dataset.go = 1; } else { fb($('fb'), false, 'Try once more — check the order of words.'); } }
                }
            };
        }
        show();
    };

    /* 4. Listen & Type */
    G.listen = function (c) {
        var items = shuffle(D.S.filter(function (s) { return s.split(' ').length <= 8; }), c.r).slice(0, 3), i = 0, tot = 0;
        if (!('speechSynthesis' in window)) { c.el.innerHTML = '<div class="dq-empty">Your browser can’t play speech. Try Chrome on Android.</div>'; return; }
        function show() {
            var s = items[i], plays = 0, hint = false;
            c.el.innerHTML = head(c, i, 3) + '<div class="dq-ins">' + bi('listen', 'Listen, then type what you hear') + '</div><div class="dq-ls"><button class="dq-play" id="p1"><i class="fa-solid fa-play"></i><span>Play</span></button><button class="dq-play slow" id="p2"><i>🐢</i><span>Slow</span></button></div><textarea id="tx" rows="2" class="dq-ta" placeholder="Type the sentence here…" autocapitalize="sentences" spellcheck="false"></textarea><div class="dq-row"><button class="dq-btn ghost sm" id="hint">Show first word (−30%)</button><button class="dq-btn" id="ck">Check</button></div><div id="fb" class="dq-fb"></div>';
            c.el.onclick = function (e) {
                if (e.target.closest('#p1')) { plays++; say(s, .95); return; }
                if (e.target.closest('#p2')) { plays++; say(s, .6); return; }
                if (e.target.closest('#hint')) { hint = true; $('hint').disabled = true; $('hint').textContent = 'Starts with “' + s.split(' ')[0] + '”'; return; }
                var k = e.target.closest('#ck'); if (!k) return;
                if (k.dataset.go) { i++; if (i >= 3) c.done(tot / 3, 'Average accuracy ' + Math.round(tot / 3 * 100) + '%'); else show(); return; }
                var v = $('tx').value.trim(); if (!v) return;
                var a = acc(v, s) * (hint ? .7 : 1); tot += a; k.dataset.go = 1; k.textContent = i === 2 ? (tr('finish') || 'Finish') : (tr('next') || 'Next'); $('tx').disabled = true;
                fb($('fb'), a >= .8, 'Sentence: <i>' + esc(s) + '</i> · Accuracy ' + Math.round(a * 100) + '%');
            };
        }
        show();
    };

    /* 5. Say It Out Loud */
    G.speak = function (c) {
        var items = shuffle(D.SAY, c.r).slice(0, 3), i = 0, tot = 0, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        function show() {
            var s = items[i];
            c.el.innerHTML = head(c, i, 3) + '<div class="dq-ins">' + bi('speak', 'Read the sentence aloud') + '<em>' + (SR ? 'Tap the mic and speak clearly' : 'Speech recognition is not available here, so you can self-check') + '</em></div><div class="dq-q big">' + esc(s) + '</div><div class="dq-ls"><button class="dq-play" id="p1"><i class="fa-solid fa-volume-high"></i><span>Listen</span></button>' + (SR ? '<button class="dq-mic" id="mic"><i class="fa-solid fa-microphone"></i><span>Speak</span></button>' : '<button class="dq-mic" id="self"><i class="fa-solid fa-check"></i><span>I said it</span></button>') + '</div><div id="fb" class="dq-fb"></div><div class="dq-nx" id="nx" hidden><button class="dq-btn">' + esc(i === 2 ? (tr('finish') || 'Finish') : (tr('next') || 'Next')) + '</button></div>';
            function res(a, heard, selfc) {
                tot += a; var tw = norm(s).split(' '), hw = norm(heard || '').split(' ');
                var colored = tw.map(function (w) { return '<span class="' + (hw.indexOf(w) >= 0 ? 'g' : 'r') + '">' + esc(w) + '</span>'; }).join(' ');
                fb($('fb'), a >= .75, selfc ? 'Self-check counts for 60% of the XP.' : 'You said: <i>' + esc(heard || '…') + '</i><br>' + colored + ' · ' + Math.round(a * 100) + '%'); $('nx').hidden = false;
                var m = $('mic'); if (m) { m.disabled = true; m.classList.remove('rec'); }
            }
            c.el.onclick = function (e) {
                if (e.target.closest('#p1')) { say(s, .85); return; }
                if (e.target.closest('#self')) { res(.6, '', true); $('self').disabled = true; return; }
                if (e.target.closest('#nx .dq-btn')) { i++; if (i >= 3) c.done(tot / 3, 'Average accuracy ' + Math.round(tot / 3 * 100) + '%'); else show(); return; }
                var m = e.target.closest('#mic'); if (!m || m.disabled) return;
                try {
                    if (RECOG) { RECOG.stop(); return; }
                    var rc = new SR(); RECOG = rc; rc.lang = 'en-US'; rc.interimResults = false; rc.maxAlternatives = 3; var got = false;
                    m.classList.add('rec'); m.querySelector('span').textContent = 'Listening…';
                    rc.onresult = function (ev) { got = true; var best = 0, h = ''; for (var j = 0; j < ev.results[0].length; j++) { var t = ev.results[0][j].transcript, a = acc(t, s); if (a >= best) { best = a; h = t; } } RECOG = null; res(best, h); };
                    rc.onerror = function (ev) { RECOG = null; m.classList.remove('rec'); m.querySelector('span').textContent = 'Speak'; if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { fb($('fb'), false, 'Microphone is blocked. Allow it in the browser, or use self-check.'); } else if (ev.error !== 'aborted') { fb($('fb'), false, 'I could not hear you. Try again, a bit louder.'); } };
                    rc.onend = function () { RECOG = null; if (!got) { m.classList.remove('rec'); m.querySelector('span').textContent = 'Speak'; } };
                    rc.start();
                } catch (err) { RECOG = null; fb($('fb'), false, 'Speech recognition could not start.'); }
            };
        }
        show();
    };

    /* 6. Quick Read */
    G.read = function (c) {
        var p = shuffle(D.P, c.r)[0], qi = 0, ok = 0, c0 = LC();
        c.el.innerHTML = '<div class="dq-ins">' + bi('read', 'Read the text, then answer') + '<em>Tip: tap any word to see its meaning in ' + esc(lang().n) + '</em></div><div class="dq-pass" id="ps">' + p.t.split(' ').map(function (w) { var cl = w.replace(/[^A-Za-z'-]/g, ''); return cl ? '<span class="dq-pw" data-w="' + esc(cl.toLowerCase()) + '">' + esc(w) + '</span>' : esc(w); }).join(' ') + '</div><div class="dq-wt" id="wt" hidden></div><div id="qa"></div>';
        function q() {
            var it = p.q[qi], opts = shuffle([it.a].concat(it.w), c.r);
            $('qa').innerHTML = head(c, qi, 2) + '<div class="dq-q">' + esc(it.q) + '</div><div class="dq-opts">' + opts.map(function (o) { return '<button class="dq-o" data-a="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="fb" class="dq-fb"></div><div class="dq-nx" id="nx" hidden><button class="dq-btn">' + esc(qi === 1 ? (tr('finish') || 'Finish') : (tr('next') || 'Next')) + '</button></div>';
        }
        q();
        c.el.onclick = function (e) {
            var w = e.target.closest('.dq-pw');
            if (w) {
                var word = w.dataset.w; say(word, .85); var wt = $('wt'); wt.hidden = false; wt.innerHTML = '<b>' + esc(word) + '</b> <span id="wm">…</span><button class="dq-btn ghost sm" id="sv">+ Save</button>';
                trWord(word, c0).then(function (m) { var x = $('wm'); if (x) { x.textContent = m || '—'; if (lang().rtl) x.dir = 'rtl'; } });
                wt.dataset.w = word; return;
            }
            if (e.target.closest('#sv')) { try { saveWord($('wt').dataset.w); showToast('Saved ⭐'); } catch (x) { } return; }
            var b = e.target.closest('.dq-o');
            if (b && !c.el.dataset.lock) {
                c.el.dataset.lock = 1; var it = p.q[qi], good = b.dataset.a === it.a; if (good) ok++;
                Array.prototype.forEach.call(c.el.querySelectorAll('.dq-o'), function (x) { x.disabled = true; if (x.dataset.a === it.a) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
                fb($('fb'), good, good ? '' : 'The answer is “' + esc(it.a) + '”.'); $('nx').hidden = false; return;
            }
            if (e.target.closest('#nx .dq-btn')) { delete c.el.dataset.lock; qi++; if (qi >= 2) c.done(ok / 2, ok + ' of 2 correct'); else q(); }
        };
    };

    /* 7. Write One Sentence */
    G.write = function (c) {
        var w = shuffle(D.W, c.r)[0];
        c.el.innerHTML = '<div class="dq-ins">' + bi('write', 'Write one sentence with this word') + '</div><div class="dq-q big"><span class="dq-key">' + esc(w.w) + '</span><small>' + esc(w.d) + '</small></div><textarea id="tx" rows="3" class="dq-ta" placeholder="Write your own sentence…" autocapitalize="sentences"></textarea><ul class="dq-ck" id="cks"></ul><div class="dq-row"><button class="dq-btn ghost sm" id="hear"><i class="fa-solid fa-volume-high"></i> Hear the word</button><button class="dq-btn" id="ck" disabled>Submit</button></div><div id="fb" class="dq-fb"></div>';
        function chk() {
            var v = $('tx').value.trim(), stem = w.w.slice(0, Math.max(4, w.w.length - 2)).toLowerCase(), words = v.split(/\s+/).filter(Boolean);
            var c1 = norm(v).indexOf(stem) >= 0, c2 = words.length >= 6, c3 = /^[A-Z]/.test(v), c4 = /[.!?]$/.test(v);
            $('cks').innerHTML = [[c1, 'Uses “' + w.w + '”'], [c2, 'At least 6 words (' + words.length + ')'], [c3, 'Starts with a capital letter'], [c4, 'Ends with . ! or ?']].map(function (x) { return '<li class="' + (x[0] ? 'ok' : '') + '">' + (x[0] ? '✓' : '○') + ' ' + x[1] + '</li>'; }).join('');
            $('ck').disabled = !(c1 && c2); return [c1, c2, c3, c4].filter(Boolean).length;
        }
        chk(); $('tx').oninput = chk;
        c.el.onclick = function (e) {
            if (e.target.closest('#hear')) { say(w.w, .8); return; }
            if (e.target.closest('#ck') && !$('ck').disabled) { var n = chk(); c.done(n / 4, n + ' of 4 checks passed'); }
        };
    };

    /* 8. Speed Round */
    G.speed = function (c) {
        var pool = shuffle(D.W, c.r), n = 0, ok = 0, combo = 0, left = 60, run = false, c0 = LC();
        c.el.innerHTML = '<div class="dq-ins">' + bi('speed', 'Pick the right word. 60 seconds!') + '</div><div class="dq-sp-s"><div class="dq-sp-t"><i class="fa-solid fa-clock"></i> <b id="tm">60</b>s</div><div class="dq-sp-c">Score <b id="sc">0</b></div><div class="dq-sp-c">Combo <b id="cb">0</b></div></div><div class="dq-tbar"><i id="tb" style="width:100%"></i></div><div id="sp"><div class="dq-center"><button class="dq-btn big" id="go">' + esc(tr('start') || 'Start') + '</button></div></div>';
        function q() {
            var it = pool[n % pool.length], opts = shuffle([it].concat(shuffle(D.W.filter(function (x) { return x !== it; }), c.r).slice(0, 3)), c.r);
            $('sp').innerHTML = '<div class="dq-q">' + esc(it.d) + '<small>' + (n >= pool.length ? '' : '') + '</small></div><div class="dq-opts two">' + opts.map(function (o) { return '<button class="dq-o" data-w="' + esc(o.w) + '">' + esc(o.w) + '</button>'; }).join('') + '</div><div class="dq-tr" id="trh"></div>';
            $('sp').dataset.a = it.w;
        }
        function end() { run = false; clearTimers(); var ratio = Math.min(1, ok / 12); c.done(ratio, ok + ' correct answers, best combo handled. 12+ gives full XP.'); }
        c.el.onclick = function (e) {
            if (e.target.closest('#go')) {
                run = true; q();
                var t0 = Date.now(); var iv = setInterval(function () { left = Math.max(0, 60 - Math.floor((Date.now() - t0) / 1000)); $('tm') && ($('tm').textContent = left); $('tb') && ($('tb').style.width = (left / 60 * 100) + '%'); if (left <= 0) { clearInterval(iv); end(); } }, 250); TIMERS.push(iv); return;
            }
            var b = e.target.closest('.dq-o'); if (!b || !run || b.disabled) return;
            var good = b.dataset.w === $('sp').dataset.a; Array.prototype.forEach.call(c.el.querySelectorAll('.dq-o'), function (x) { x.disabled = true; if (x.dataset.w === $('sp').dataset.a) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
            if (good) { ok++; combo++; } else combo = 0; $('sc').textContent = ok; $('cb').textContent = combo;
            try { var h = LRW.hit($('sp').dataset.a, c0); if (h && h.m) $('trh').textContent = $('sp').dataset.a + ' = ' + h.m; } catch (x) { }
            n++; setTimeout(function () { if (run) q(); }, good ? 280 : 650);
        };
    };

    /* 9. Right or Wrong */
    G.real = function (c) {
        var oks = shuffle(D.R.filter(function (x) { return x.ok; }), c.r).slice(0, 2), bad = shuffle(D.R.filter(function (x) { return !x.ok; }), c.r).slice(0, 4), items = shuffle(oks.concat(bad), c.r), i = 0, good = 0;
        function show() {
            var it = items[i];
            c.el.innerHTML = head(c, i, 6) + '<div class="dq-ins">' + bi('real', 'Is this sentence correct?') + '</div><div class="dq-q big">“' + esc(it.s) + '”</div><div class="dq-yn"><button class="dq-o yes" data-v="1">✓ Correct</button><button class="dq-o no" data-v="0">✗ Wrong</button></div><div id="fb" class="dq-fb"></div><div class="dq-nx" id="nx" hidden><button class="dq-btn">' + esc(i === 5 ? (tr('finish') || 'Finish') : (tr('next') || 'Next')) + '</button></div>';
            c.el.onclick = function (e) {
                var b = e.target.closest('.dq-yn .dq-o');
                if (b && !c.el.dataset.lock) { c.el.dataset.lock = 1; var g = (b.dataset.v === '1') === it.ok; if (g) good++; Array.prototype.forEach.call(c.el.querySelectorAll('.dq-yn .dq-o'), function (x) { x.disabled = true; if ((x.dataset.v === '1') === it.ok) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); }); fb($('fb'), g, it.ok ? 'This sentence is correct.' : 'Better: <i>' + esc(it.f) + '</i>'); $('nx').hidden = false; }
                else if (e.target.closest('#nx .dq-btn')) { delete c.el.dataset.lock; i++; if (i >= 6) c.done(good / 6, good + ' of 6 correct'); else show(); }
            };
        }
        show();
    };

    /* ---------- explore-quest pill ---------- */
    var pillT = null;
    function pill() {
        var r = day(); if (!r.q || r.t.quest) return hidePill();
        var p = $('dqy-pill'); if (!p) { p = document.createElement('div'); p.id = 'dqy-pill'; document.body.appendChild(p); }
        var q = quest();
        function tick() {
            var rr = day(); if (!rr.q || rr.t.quest) return hidePill();
            var left = QSEC - Math.floor((Date.now() - rr.q) / 1000);
            if (left > 0) p.innerHTML = '<span>' + q.ic + '</span><div><b>' + esc(q.t) + '</b><small>Explore for ' + left + 's to finish the quest</small></div><button class="dq-pc" id="dqy-pc">Back</button>';
            else p.innerHTML = '<span>' + q.ic + '</span><div><b>Quest complete!</b><small>Claim your XP</small></div><button class="dq-pc go" id="dqy-pc">Claim +30</button>';
            p.dataset.ready = left <= 0 ? 1 : '';
        }
        p.onclick = function (e) {
            if (!e.target.closest('#dqy-pc')) return;
            if (p.dataset.ready) { award('quest', 30, 'play'); try { showToast('Quest complete: +30 🧭'); triggerConfetti(); } catch (x) { } hidePill(); }
            else open();
        };
        tick(); p.classList.add('on'); clearInterval(pillT); pillT = setInterval(tick, 1000);
    }
    function hidePill() { clearInterval(pillT); var p = $('dqy-pill'); if (p) p.classList.remove('on'); }

    /* ---------- Home card ---------- */
    function home() {
        var el = $('hb-dqy'); if (el) { el.innerHTML = ''; el.style.display = 'none'; }
        try { sync(); } catch (e) { }
    }
    function list() {
        var r = day(), w = { game: 0, auto: 1, quest: 2 };
        return TASKS.map(function (t, i) { return { id: t.id, en: t.en, ic: t.ic, p: t.p, k: t.k, sk: SK[t.sk].en, done: r.t[t.id] != null, got: r.t[t.id] || 0, i: i }; }).sort(function (a, b) { return (w[a.k] - w[b.k]) || (a.i - b.i); });
    }

    try { setTimeout(function () { try { if (day().q && !day().t.quest) pill(); } catch (e) { } }, 1500); } catch (e) { }
    return { list: list, mark: function (id) { var t = tById(id); if (t) { award(id, t.p, t.sk); } }, open: open, close: close, home: home, sync: sync, back: function () { clearTimers(); hub(); }, _state: function () { return { store: store(), totals: totals(), max: MAXP }; }, _award: award, _TASKS: TASKS };
})();
