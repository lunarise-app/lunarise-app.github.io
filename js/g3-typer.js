/* ===== LunaRise Games 2.0: NEON TYPER =====
   A cinematic 3D neon cyber-city at night. Drones fly in carrying words; type a word to lock on and
   laser it down before it hits the core shield. Modes: Translate (Uzbek shown, type the English),
   Type (classic speed typing) and Listen (dictation). Waves, bosses, core power, overdrive,
   a perk after every wave, WPM and accuracy, ranks, learned words, a small shop.
   Save: state.user.kg.typer { best:{mode:score}, games, top, cr, inv, own, eq, learned, kb, gift, streak } */
(function () {
    'use strict';
    if (window.G3G && window.G3G.typer) return;
    const W = window, Dc = document;

    /* word banks copied from the old Neon Typer (kg-script.js) */
    const NW = { easy: 'able ache acid acne act add age ago aid aim air all also and ant any ape arch area arm army art ash ask ate atom aunt avid away baby back bad bag bake ball band bank bar bare bark barn base bat bath bay bead beam bean bear beat bed bee beef been beer beg bell belt bend best bet big bike bill bin bird bit bite blog blow blue boat body boil bold bolt bond bone book boom boot boss both bow bowl box boy bud bug bulb bull bump burn bus bush busy but buy buzz cab cafe cage cake calf call calm came camp can cane cap cape car card care cart case cash cast cat cave cell cent chap chat chef chew chin chip chop city clam clap claw clay club clue coal coat code coil coin cola cold comb come cone cook cool cope copy cord core corn cost cots cow crab crew crib crop crow cry cub cube cup cure curl cut cute dad dam dare dark data date dawn day dead deaf deal dear debt deck deep deer den dent deny desk dew dial dice die diet dig dime dip dirt dish dive dog doll dome door dot dove down drag draw drop drum dry duck due dull dumb dune dusk dust duty each ear earn ease east easy eat echo edge edit eel egg elf elm end even ever evil exam exit eye face fact fail fair fake fall fame fan far farm fast fat fawn fear feed feel fern few fig file fill film find fine fire firm fish fist fit five fix flag flat flee flow flu fly foal foam fog foil fold folk food fool foot fork form fort four fox free frog fry fuel full fun fund fur gain gale game gap gas gate gaze gear gem gene gift girl give glad glow glue goal goat god gold golf good gown grab gray grid grin grip grow gull guy gym hair half hall hand hang hard harm harp hat hate have hawk hay head heal heap hear heat heel help hen her herb herd here hero hide high hike hill hint hip hire his hit hive hold hole home hood hook hoop hope horn host hot hour how huge hunt hurt hut ice idea idle ill inch ink inn iron item ivy jade jam jar jaw jazz jeep jet job join joke joy jump just keen keep kelp key kick kid kind king kiss kit kite kiwi knee knit knot know lab lace lack lady lake lamb lamp land lane lark last late lava lawn lay lazy lead leaf lean leek left leg lend lens less let liar lid lie life lift like lily limb lime line link lion lip list lit live load loaf loan lock loft log long look loop lord lose loss lost lot loud love low luck lung lynx mad maid mail main make male mall man many map mark mask mass mast mat mate math maze meal mean meat meet melt mend menu mess mild mile milk mill mind mine mint miss mist mix mold mole mood moon more moss most moth move much mud mug mule must myth nail name navy near neat neck need nest net new next nice nine nod none noon nor nose note now nut oak oar oat obey odd oil old omit once one only opal open our out oval oven over owe owl own pace pack page pain pair pale palm pan park part pass past path paw pay pea peak pear peel pen per pet pick pie pier pig pile pill pin pine pink pipe pit plan play plot plug plum plus poem poet pole pond pony pool poor pop port pose post pot pour pray pull pump pure push put quit quiz race rack raft rail rain rake rank rare rat rate raw ray read real red reed reef rely rent rest rib rice rich ride ring ripe rise risk road roar rob robe rock rod role roll roof room root rope rose rots row rub ruby rude rug rule run rush rust sack sad safe sage sail sale salt same sand save saw say scan scar sea seal seat see seek seem sell send sent set ship shoe shop shot show shut shy sick side sigh sign silk sing sink sir sit site six size ski skin sky slam sled slim slip slot slow snap snow soap sock sofa soft soil sold some son song soon sore sort soul soup sour spin spit spot spy star stay stem step stir stop suit sum sun sure surf swan swap swim taco tag tail take tale talk tall tame tank tap tape tars task tax taxi tea team tear teen tell ten tend tent term test text that the them then they thin this tide tidy tie tile till time tin tiny tip toad toe told tone tool top tour town toy trap tray tree trip true try tube tuna tune turn tusk twin two type ugly unit upon urge use user vale van vase vast verb very vest view vine vote wage wait wake walk wall want war warm warn wash wasp wave wax way weak wear web weed week well west wet when whip who why wide wife wild will win wind wine wing wire wise wish wit with wolf wood wool word work worm wrap wren yak yard yarn year yell yes yet zero zest zone zoo'.split(' '), norm: 'about above absent absorb abuse accent accept access accuse acorn across action active actor actual adapt adjust admire admit adopt adore adult advice advise affair affect afford afraid after again agency agenda agent agree ahead aisle alarm album alert alien alike alive alley allow almost alone along alter always amaze amber among amount anchor angel anger angle angry animal ankle annual answer anyone anyway apart appear apple apply apron arcade arena argue arise armor aroma around arrest arrive arrow artist aside asleep aspect assist assume atlas attach attack attend author autumn avenue avoid awake award aware awful bacon badge badger baker banana banjo banner barber barrel basic basin basket bathe baton battle beach beacon beard beast beauty beaver become beetle before begin behind belief belly below bench berry beside betray better beyond birth bison bitter black blade blame blank blast blaze bleed blend bless blind blink block blond blood bloom blush board boast bonus booth border bored borrow bottle bottom bounce brain brake branch brand brave bread break breath breed breeze brick bride bridge brief bright bring broad broken brook broom brown brush bubble bucket budget build bunch bunny burden burst butter button cabin cable cactus camel camera campus canal cancel candid candle candy canoe cargo carpet carrot carry castle casual catch cattle cause cedar cellar cereal chain chair chalk change charge chart chase cheap cheat check cheek cheer cheese cherry chess chest chick chief child chili chill choice choose chorus church cider circle circus claim class clean clear clerk clever click client cliff climb cloak clock close closet cloth cloud clover clown coach coast cobra cocoa coffee collar color comet comic common cookie coral cotton couch cough count course court cousin cover cowboy craft crane crash crater crawl crayon crazy cream create credit crest crime cross crowd crown cruel crush crust cupid curve custom cycle dagger daily dairy daisy damage dance dancer danger death decade decide defend degree delay demand dense depth desert design desire detail diary dinner direct dirty ditch divide divine doctor dollar domain donkey double doubt dough dozen draft dragon drain drama dream dress drift drill drink drive eager eagle earth easily effect effort eight elbow elder elect email ember empire employ empty enable enemy energy engine enjoy enough enter entire entry equal erase error escape essay event every exact exist expert extra fable fabric factor faint fairy faith falcon false family fancy father fault favor feast fellow fence ferry fever field fight figure final finger finish first flame flash flask flavor fleet flesh flight flint float flock flood floor flour fluid flute focal focus foggy follow force forest forge forget forty forum fossil found frame freeze fresh fridge friend fringe front frost frozen fruit funny future gadget galaxy galley garage garden gather genius genre gentle ghost giant giggle ginger glass globe gloomy glory glove gnome goblin golden goose gossip gourd govern grace grade grain grand grant grape graph grass grave gravel great green greet grill ground group grove growth guard guess guest guide guilt guitar habit handle happen happy harbor hatch haven hazard hazel health heart heaven heavy hedge height hello helmet heron hidden hippo hobby holly honest honey horse hotel hound house human humor hunger hungry hurdle hurry husky hybrid igloo ignore image impact import income indeed index indoor infant inform injury inlet input insect inside insist intend invent invest invite island issue itself ivory jackal jacket jeans jelly jewel judge juice jungle junior kayak kernel kettle kidney kiosk kitten knife knight knock koala label labor ladder ladle lagoon laptop larch large laser later latest laugh launch lawyer learn least leave legal legend lemon lemur length lesson letter level light lilac limit linen liquid listen little liver lizard llama local locate lodge logic lonely loose lotus loyal lucky lunar lunch lyric magic magnet major mammal manage mango manner maple marble march margin marine market marry marsh match matter maybe meadow medal media melody melon member memory mercy merge metal meter method middle might minor minute mirror mobile model modern moment money monkey month moose moral motion motor mount mouse mouth movie muffin murmur museum music mutual napkin narrow nation nature nearby nectar needle nerve never night noble noise noodle normal north notice novel nugget number nurse oasis object ocean offer office often olive onion online opera option orange orbit orchid order organ origin other otter ought ounce oxygen paddle paint palace panda panel panic pants paper parade parcel parent parka parrot party paste patch patrol pause peace peach peanut pearl pebble pedal pencil people pepper perch period permit person petal petrol phone photo phrase piano picnic piece pillow pilot pirate pizza place plain plane planet plant plate plead please plenty plume pocket poetry point poison police polite poppy potato pound powder power praise prawn press pretty price pride priest prince print prison prize prove public puffin pulse punch pupil puppy purple purse puzzle quail queen quest quick quiet quill quilt quite quote rabbit racket radar radio raise raisin ranch range rapid raven razor reach react ready reason rebel recall recent recipe record reduce refer reform region relax remain remind remote remove repair repeat reply report rescue result retail retire return reveal review reward rhino rhyme rhythm ribbon riddle ridge rifle right rinse rival river roast robin robot rocket rotten rough round route royal rubber ruler rural saddle sailor salad salmon satin sauce scale scare scarf scene scent school score scout scrap scream screen search season second secret secure seize senior sense series serve settle seven shade shadow shake shame shape share shark sharp shave sheep sheet shelf shell shield shift shine shirt shock shoot shore short should shout shrimp shrine sight silent silly silver simple since single sister skate sketch skill skirt skull skunk sleep sleeve slice slide slope sloth small smart smell smile smoke smooth snack snail snake sneeze soccer social solar solid solve sonar sorry sound south space spare spark speak spear speech speed spell spend spice spider spire spirit split spoil spoon sport spray spread spring spruce squad square squid stable staff stage stain stair stake stamp stand stare start state statue steady steak steal steam steel steep stick still sting stock stone stool store stork storm story stove strap straw stream street stress strict strike string strip stripe strong study stuff stupid style subway sudden sugar summer summit sunny sunset super supply survey swamp sweat sweet swift swing switch sword symbol system table tablet tackle tailor talent tango target taste teach teapot tease teeth temple tempo tennis thank theft their theme there these thick thief think third thirst thread three throat throne throw thumb ticket tiger tight timber tired title toast today toilet token tomato tongue tooth topic torch total touch tough towel tower trace track trade trail train trait travel treat treaty trend trial tribe trick troop truck trunk trust truth tulip tunnel turkey turtle tutor twelve twenty twice twist uncle under union unique unite unlock until update upper upset upward urban useful usual vague valid valley value vault vegan velvet verse vessel video violet violin virus visit visual vital vivid voice volume voyage wagon waist wallet walnut walrus wander waste watch water wealth weapon weigh weight whale wheat wheel where which while white whole width willow window winner winter wisdom witch woman wonder world worry worse worth wound wrist write wrong yacht yeast yellow yield yogurt young youth zebra zipper zombie'.split(' '), w7: 'account achieve acquire address advance against airport alcohol already ancient another anxiety anxious anybody approve apricot arrange article athlete attempt attract average balance balcony balloon bandage bargain battery bedroom beneath benefit bicycle biscuit blanket blossom bonfire boulder brother brought buffalo cabbage capable capital captain caption capture careful cartoon cashier catalog ceiling century certain chamber channel chapter charity chemist chicken chimney citizen classic climate cluster coastal coconut collect college comfort comment company compare compass complex concert confirm connect consist contact contain content contest context control convert correct costume cottage country courage cracker cricket crystal culture curious current curtain cushion declare decline deliver dentist deposit dessert destroy develop diamond digital disease display distant dolphin dynamic earring economy edition educate elegant element emerald emotion endless episode example excited explain explore express extreme factory fashion feather feature federal fiction fifteen finance fitness florist flutter foreign forever fortune forward fragile freedom furious gallery garbage general genuine gesture giraffe glacier glimpse gorilla gradual grammar granite gravity grocery haircut hammock hamster handbag handful harmony harvest healthy helpful highway history holiday honesty horizon however hundred husband iceberg illness imagine impress improve include initial inspire install instant jasmine jewelry journal journey justice kingdom kitchen lantern laundry leather lecture leisure lettuce liberty library license lobster luggage machine mailbox manager mansion massive maximum measure medical mention mermaid message migrate million mineral minimum miracle mission mistake mixture monster morning musical mustard mystery narrate natural neither nervous network neutral nothing nowhere nuclear numeral oatmeal obvious octopus offline opinion orchard organic ostrich outdoor outline outside overall package painful pajamas pancake panther partner passage passion patient pattern payment pelican penguin perfect perform perfume perhaps phantom picture pioneer plastic popular portion pottery poverty predict prepare present prevent primary private problem process produce profile program project promise protect provide publish pumpkin purpose pyramid quality quarter rainbow reality receipt receive recycle reflect refresh regular related release replace request require reserve respect respond restore rooftop rubbish satisfy sausage scholar science scooter seafood section selfish serious service session several shampoo shelter silence similar sincere slipper snowman society soldier someone sparrow special species spinach sponsor spotted stadium station stomach strange student subject succeed success suggest sunrise support supreme surface surgeon survive suspect tadpole theater therapy thirsty thought through thunder tonight tornado tourist towards traffic tragedy trouble trumpet turbine twinkle typical uniform unknown unusual upgrade vaccine vanilla variety vehicle venture version victory village vinegar virtual visible visitor vitamin volcano vulture warrior weather wedding weekend welcome western whisper whistle without witness worried worship wrinkle'.split(' '), long: 'adventure celebrate challenge chocolate community computer confident dangerous delicious different dinosaur discovery education elephant encourage important interesting knowledge language magnificent mysterious necessary operation opportunity organize paragraph passenger president question remember scientist separate signature situation something strawberry telephone temperature tomorrow together umbrella vegetable wonderful yesterday astronaut butterfly calendar champion character creative crocodile democracy direction emergency energetic envelope equipment exercise explosion fantastic festival generation government happiness helicopter hospital imagination incredible invention journalist kangaroo landscape lightning marathon microphone mountain musician notebook ordinary painting peaceful photograph beautiful brilliant calculator carnival cathedral classroom continent conversation crossroads curiosity decision detective dimension discussion enormous evidence excellent experience firework friendship furniture geography gigantic hamburger heritage hurricane identity instrument invisible jellyfish keyboard laboratory leadership literature magazine medicine midnight milestone mosquito narrative navigation nightmare obstacle orchestra paradise parachute pineapple pollution population pressure princess property quantity rainforest relationship rhinoceros satellite skeleton snowflake spaceship spectacular squirrel submarine sunflower superhero surprise telescope thunderstorm tradition treasure triangle universe waterfall wilderness'.split(' '), insane: 'accommodation achievement approximately catastrophe characteristic circumstances collaboration communication comprehensive consciousness contemporary determination disappointment entrepreneur environmental extraordinary sophisticated international investigation phenomenon pronunciation questionnaire recommendation responsibility simultaneously sustainability technological transformation unbelievable vulnerability inevitable perseverance enthusiasm hypothesis infrastructure legitimate miscellaneous nevertheless overwhelming philosophical psychological spontaneous temperament thermometer unprecedented constellation encyclopedia refrigerator kaleidoscope metamorphosis photosynthesis mathematician conservation independence'.split(' '), phr: 'break the ice|piece of cake|once in a blue moon|practice makes perfect|better late than never|time flies|hit the books|under the weather|spill the beans|on cloud nine|never give up|knowledge is power|learn something new|the sky is the limit|think outside the box|no pain no gain|out of the blue|a blessing in disguise|call it a day|get the ball rolling|let the cat out of the bag|actions speak louder than words|every cloud has a silver lining|easy come easy go'.split('|') };
    const VOC = [
        "book kitob|house uy|water suv|bread non|friend do'st|family oila|school maktab|teacher o'qituvchi|student talaba|city shahar|village qishloq|street ko'cha|road yo'l|river daryo|mountain tog'|sea dengiz|sky osmon|sun quyosh|moon oy|star yulduz|tree daraxt|flower gul|apple olma|money pul|work ish|time vaqt|day kun|night tun|week hafta|year yil|morning ertalab|evening kechqurun|today bugun|tomorrow ertaga|yesterday kecha|window deraza|door eshik|table stol|chair stul|kitchen oshxona|room xona|car mashina|train poyezd|plane samolyot|ticket chipta|shop do'kon|market bozor|price narx|cheap arzon|expensive qimmat|big katta|small kichik|new yangi|old eski|young yosh|happy xursand|sad xafa|tired charchagan|hungry och|cold sovuq|hot issiq|fast tez|slow sekin|easy oson|difficult qiyin|beautiful chiroyli|strong kuchli|rich boy|poor kambag'al|clean toza|dirty iflos|empty bo'sh|full to'la|early erta|late kech|answer javob|question savol|word so'z|language til|news yangilik|story hikoya|song qo'shiq|game o'yin|doctor shifokor|hospital kasalxona|medicine dori|heart yurak|head bosh|hand qo'l|eye ko'z|voice ovoz|dream orzu|idea fikr|help yordam|love sevgi|country mamlakat|world dunyo|rain yomg'ir|snow qor|wind shamol|fire olov|ice muz|gold oltin|silver kumush|paper qog'oz|picture rasm|key kalit|gift sovg'a|holiday bayram|guest mehmon|neighbour qo'shni|child bola|girl qiz|salt tuz|sugar shakar|meat go'sht|egg tuxum|milk sut|soup sho'rva|rice guruch|melon qovun|grapes uzum",
        "journey sayohat|experience tajriba|success muvaffaqiyat|mistake xato|future kelajak|past o'tmish|knowledge bilim|science fan|history tarix|culture madaniyat|society jamiyat|government hukumat|law qonun|rule qoida|freedom erkinlik|truth haqiqat|lie yolg'on|trust ishonch|fear qo'rquv|hope umid|courage jasorat|patience sabr|anger g'azab|joy quvonch|pride g'urur|goal maqsad|reason sabab|result natija|problem muammo|solution yechim|decision qaror|advice maslahat|opportunity imkoniyat|danger xavf|safety xavfsizlik|pollution ifloslanish|island orol|desert cho'l|forest o'rmon|field dala|garden bog'|lake ko'l|bridge ko'prik|tower minora|castle qal'a|prison qamoqxona|soldier askar|king qirol|queen malika|enemy dushman|hero qahramon|victory g'alaba|battle jang|weapon qurol|shield qalqon|sword qilich|treasure xazina|secret sir|message xabar|power kuch|speed tezlik|distance masofa|height balandlik|weight vazn|building bino|factory zavod|library kutubxona|station bekat|passenger yo'lovchi|driver haydovchi|pilot uchuvchi|engineer muhandis|scientist olim|artist rassom|writer yozuvchi|singer qo'shiqchi|farmer dehqon|cook oshpaz|nurse hamshira|thief o'g'ri|crowd olomon|silence sukunat|noise shovqin|smell hid|taste ta'm|sound tovush|shadow soya|light yorug'lik|darkness qorong'ilik|storm bo'ron|earthquake zilzila|harvest hosil|wheat bug'doy|cotton paxta|wool jun|leather charm|butter sariyog'|wedding to'y|health sog'liq|peace tinchlik|war urush|nature tabiat|wife xotin|baby chaqaloq",
        "read o'qimoq|write yozmoq|speak gapirmoq|listen tinglamoq|learn o'rganmoq|teach o'rgatmoq|build qurmoq|win yutmoq|lose yutqazmoq|find topmoq|forget unutmoq|remember eslamoq|believe ishonmoq|choose tanlamoq|change o'zgartirmoq|grow o'smoq|begin boshlamoq|finish tugatmoq|sell sotmoq|pay to'lamoq|wait kutmoq|carry ko'tarmoq|send yubormoq|break sindirmoq|fly uchmoq|swim suzmoq|run yugurmoq|jump sakramoq|sleep uxlamoq|cry yig'lamoq|laugh kulmoq|save qutqarmoq|escape qochmoq|hide yashirmoq|search qidirmoq|explain tushuntirmoq|understand tushunmoq|improve yaxshilamoq|leave ketmoq|return qaytmoq|enter kirmoq|close yopmoq|push itarmoq|pull tortmoq|throw otmoq|catch ushlamoq|climb chiqmoq|fall yiqilmoq|shine porlamoq|burn yonmoq|freeze muzlamoq|melt erimoq"
    ].map((s, t) => s.split('|').map(p => { const i = p.indexOf(' '); return { en: p.slice(0, i), uz: p.slice(i + 1), t }; }));

    const MODES = {
        tr: { n: 'Translate', d: 'The drone shows a word in Uzbek. Type it in English.' },
        type: { n: 'Type', d: 'Type the English word on each drone as fast as you can.' },
        listen: { n: 'Listen', d: 'You hear each word and only see the letter slots. Type what you hear.' }
    };
    const MODE_IC = {
        tr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/></svg>',
        type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>',
        listen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>'
    };
    const RANKS = [[0, 'Rookie'], [1500, 'Operator'], [4000, 'Hacker'], [8000, 'Cyber Ninja'], [15000, 'Neon Legend'], [30000, 'Keyboard God']];
    const LASERS = { cyan: ['#2ef2ff', '#b6fbff'], pink: ['#ff2e88', '#ffb3d4'], gold: ['#ffb020', '#ffe7a8'], green: ['#7dff6a', '#d6ffcf'], rainbow: null };
    const RAINBOW = ['#2ef2ff', '#ff2e88', '#ffb020', '#7dff6a', '#a78bfa'];
    const TURRETS = { night: ['#232733', '#3a4052', '#8a93a8'], chrome: ['#5b6475', '#d7dde8', '#f4f7fb'], gold: ['#6b4a12', '#d4a332', '#ffe08a'], crimson: ['#4b1218', '#b3222f', '#ff8a94'], ice: ['#173a52', '#6fc3ec', '#dff4ff'] };
    const SHOP = [
        { n: 'Power-ups', note: 'Use them in a game with the buttons on the right, or keys 1, 2 and 3.', items: [
            { id: 'emp', kind: 'use', ic: '⚡', n: 'Overdrive cell', d: 'Fills your overdrive at once', p: 40, max: 20 },
            { id: 'shield', kind: 'use', ic: '🛡️', n: 'Core patch', d: 'Repairs 25 core power', p: 35, max: 20 },
            { id: 'slow', kind: 'use', ic: '⏱️', n: 'Time warp', d: 'Drones fly at half speed for 10 s', p: 30, max: 20 }] },
        { n: 'Lasers', note: 'The colour of your laser shots.', items: [
            { id: 'cyan', kind: 'look', slot: 'laser', ic: '⚡', bg: 'linear-gradient(135deg,#0b6f7a,#2ef2ff)', n: 'Cyan beam', d: 'The classic', p: 0 },
            { id: 'pink', kind: 'look', slot: 'laser', ic: '⚡', bg: 'linear-gradient(135deg,#8a0d45,#ff2e88)', n: 'Magenta beam', d: 'Hot pink neon', p: 120 },
            { id: 'green', kind: 'look', slot: 'laser', ic: '⚡', bg: 'linear-gradient(135deg,#246b1c,#7dff6a)', n: 'Toxic beam', d: 'Green glow', p: 150 },
            { id: 'gold', kind: 'look', slot: 'laser', ic: '⚡', bg: 'linear-gradient(135deg,#8a5200,#ffb020)', n: 'Amber beam', d: 'Shiny and hot', p: 200 },
            { id: 'rainbow', kind: 'look', slot: 'laser', ic: '🌈', bg: 'linear-gradient(135deg,#ff2e88,#2ef2ff,#ffb020,#7dff6a)', n: 'Spectrum beam', d: 'Every shot a new colour', p: 400 }] },
        { n: 'Turret', note: 'The look of your turret.', items: [
            { id: 'night', kind: 'look', slot: 'turret', ic: '🛰️', bg: 'linear-gradient(135deg,#232733,#3a4052)', n: 'Gunmetal', d: 'Dark and quiet', p: 0 },
            { id: 'chrome', kind: 'look', slot: 'turret', ic: '🛰️', bg: 'linear-gradient(135deg,#5b6475,#f4f7fb)', n: 'Chrome', d: 'Clean silver', p: 150 },
            { id: 'ice', kind: 'look', slot: 'turret', ic: '🛰️', bg: 'linear-gradient(135deg,#173a52,#dff4ff)', n: 'Ice', d: 'Cool blue', p: 180 },
            { id: 'crimson', kind: 'look', slot: 'turret', ic: '🛰️', bg: 'linear-gradient(135deg,#4b1218,#ff8a94)', n: 'Crimson', d: 'Danger red', p: 220 },
            { id: 'gold', kind: 'look', slot: 'turret', ic: '🛰️', bg: 'linear-gradient(135deg,#6b4a12,#ffe08a)', n: 'Gold', d: 'Pure luxury', p: 350 }] }
    ];
    const PERKS = [
        { id: 'repair', ic: '🔧', n: 'Repair crew', d: 'Restore 35 core power.', ok: () => S.hp < 100 },
        { id: 'slow', ic: '🧊', n: 'Slow field', d: 'Drones fly 12% slower.', max: 3 },
        { id: 'hint', ic: '💡', n: 'Hint chip', d: 'Translate: the first letter of every word is shown.', max: 1, ok: () => S.modeK === 'tr' },
        { id: 'forgive', ic: '🪶', n: 'Soft keys', d: 'The first wrong key in each word is free.', max: 1 },
        { id: 'over', ic: '⚡', n: 'Overcharge', d: 'Overdrive fills 35% faster.', max: 2 },
        { id: 'chain', ic: '🔗', n: 'Chain shot', d: 'Finishing a word also hits the next letter of the nearest drone.', max: 2 },
        { id: 'wall', ic: '🛡️', n: 'Shield wall', d: 'Blocks the next 2 hits on your core.', max: 9 },
        { id: 'bounty', ic: '💠', n: 'Bounty', d: '+25% score and credits.', max: 2 }
    ];
    const KIND = { scout: { dmg: 12, v: 1, s: .95, col: '#2ef2ff' }, carrier: { dmg: 22, v: .72, s: 1.5, col: '#ffb020' }, bomber: { dmg: 30, v: 1.55, s: 1.1, col: '#ff3b4e' }, boss: { dmg: 60, v: .45, s: 2.4, col: '#ff2e88' } };
    const TURZ = 5.2, SH_R = 4.8, TAU = Math.PI * 2, DSZ = 2.6;
    const MONO = '"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace';
    const DISP = '"Chakra Petch",Outfit,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

    /* ---------- small helpers ---------- */
    const pick = (a) => a[(Math.random() * a.length) | 0];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const lerp = (a, b, t) => a + (b - a) * t;
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmt = (n) => Math.round(n).toLocaleString('en-US');
    const rank = (s) => RANKS.filter((r) => s >= r[0]).pop()[1];
    const dayK = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

    /* ---------- save (same shape as the old game) ---------- */
    function KDx(id) {
        if (typeof KD === 'function') { try { return KD(id); } catch (e) { } }
        let u; try { u = state.user; } catch (e) { u = null; }
        if (!u) { W.__kgMem = W.__kgMem || {}; u = W.__kgMem; }
        u.kg = u.kg || {}; u.kg[id] = u.kg[id] || {}; return u.kg[id];
    }
    function D() { const d = KDx('typer'); d.best = d.best || {}; d.games = d.games || 0; d.top = d.top || 0; if (d.kb === undefined) d.kb = null; d.cr = d.cr || 0; d.inv = d.inv || {}; d.own = d.own || []; d.eq = d.eq || {}; d.learned = d.learned || {}; return d; }
    function save() { try { if (typeof kgSave === 'function') kgSave(); else if (typeof pfSave === 'function') pfSave(); } catch (e) { } }
    function points(n, label) {
        try { if (typeof kgPoints === 'function') { kgPoints(n, label); return; } } catch (e) { }
        try { const u = state.user; u.gamePts = (u.gamePts || 0) + Math.max(0, Math.round(n)); if (label && typeof pfFeed === 'function') pfFeed('game', label); } catch (e) { }
    }
    function streak(d) {
        try { if (typeof streakHit === 'function') return streakHit(d); } catch (e) { }
        const t = dayK(); d.streak = d.streak || { d: '', n: 0 }; if (d.streak.d === t) return d.streak.n;
        const y = new Date(); y.setDate(y.getDate() - 1); const yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
        d.streak.n = d.streak.d === yk ? d.streak.n + 1 : 1; d.streak.d = t; return d.streak.n;
    }
    function useItem(id) { const d = D(); if ((d.inv[id] || 0) <= 0) return false; d.inv[id]--; save(); return true; }

    /* ---------- voice ---------- */
    let voiceTok = 0;
    function speak(t) {
        if (!t || !isOpen) return; const my = ++voiceTok; let p = null;
        try { if (W.LRHV && LRHV.speak) p = LRHV.speak(t); } catch (e) { p = null; }
        Promise.resolve(p).then((ok) => { if (!ok && my === voiceTok) sysSay(t); }, () => { if (my === voiceTok) sysSay(t); });
    }
    function sysSay(t) {
        if (!isOpen) return;
        try {
            const s = W.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .95;
            const vs = s.getVoices() || [], v = vs.find((x) => /^en[-_]US/i.test(x.lang)) || vs.find((x) => /^en/i.test(x.lang)); if (v) u.voice = v; s.speak(u);
        } catch (e) { }
    }
    function hush() { voiceTok++; try { if (W.LRHV && LRHV.stop) LRHV.stop(); } catch (e) { } try { W.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } }

    /* ---------- own synth for lasers and explosions (kit sfx for UI) ---------- */
    let AC = null, MG = null, NB = null;
    function ac() {
        if (G3.sfx.muted) return null;
        if (!AC) { try { AC = new (W.AudioContext || W.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = .32; MG.connect(AC.destination); } catch (e) { AC = null; return null; } }
        if (AC.state === 'suspended') AC.resume().catch(() => { });
        return AC;
    }
    function noiseBuf(a) { if (NB) return NB; const n = a.sampleRate | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NB = b; return b; }
    function zap(big) {
        const a = ac(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
        o.type = 'sawtooth'; const f0 = big ? 900 : 1500 + Math.random() * 300; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(big ? 90 : 240, t + (big ? .22 : .08));
        f.type = 'lowpass'; f.frequency.value = big ? 2600 : 4200;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(big ? .2 : .09, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + (big ? .26 : .1));
        o.connect(f); f.connect(g); g.connect(MG); o.start(t); o.stop(t + .3);
    }
    function boomS(big) {
        const a = ac(); if (!a) return; const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = noiseBuf(a); f.type = 'lowpass'; f.frequency.setValueAtTime(big ? 2400 : 3200, t); f.frequency.exponentialRampToValueAtTime(120, t + (big ? 1.1 : .5));
        g.gain.setValueAtTime(big ? .7 : .42, t); g.gain.exponentialRampToValueAtTime(.0001, t + (big ? 1.2 : .55));
        s.connect(f); f.connect(g); g.connect(MG); s.start(t); s.stop(t + 1.3);
        const o = a.createOscillator(), g2 = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(big ? 110 : 150, t); o.frequency.exponentialRampToValueAtTime(35, t + .4);
        g2.gain.setValueAtTime(big ? .7 : .45, t); g2.gain.exponentialRampToValueAtTime(.0001, t + .45); o.connect(g2); g2.connect(MG); o.start(t); o.stop(t + .5);
    }
    function hitS() {
        const a = ac(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + .35);
        g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g); g.connect(MG); o.start(t); o.stop(t + .45); boomS(false);
    }

    /* ---------- state ---------- */
    const S = { mode: 'menu', modeK: 'tr', drones: [], lock: null, wave: 0, score: 0, hp: 100, t: 0, perk: {}, usedW: {}, queue: [], id: 0, od: 0, wall: 0 };
    let offHide = null, T = null, st = null, root = null, host = null, isOpen = false, Z = null, UI = null, prevSp, popH = null, keyH = null, fromPop = false;
    const timers = new Set();
    function later(fn, ms) { const h = setTimeout(() => { timers.delete(h); if (isOpen) fn(); }, ms); timers.add(h); return h; }

    /* ====================================================================
       3D WORLD
       ==================================================================== */
    function canvasTex(w, h, draw) { const c = Dc.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
    function glowTexture() {
        return canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.75)'); g.addColorStop(.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
    }
    function glowMat(col, o) { return { color: new T.Color(col), opacity: o != null ? o : 1, rotation: 0 }; }
    /* every glow, fire puff, flash, ring and smoke puff is one instance of a camera-facing quad batch: one draw call for additive, one for normal blending */
    function bbAtlas() {
        const c = Dc.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
        [Z.glowTex, Z.fireTex, Z.puffTex].forEach((t, i) => x.drawImage(t.image, (i % 2) * 128, (i >> 1) * 128, 128, 128));
        x.strokeStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 8; x.lineWidth = 4; x.beginPath(); x.arc(192, 192, 52, 0, TAU); x.stroke(); x.shadowBlur = 0; x.lineWidth = 2; x.stroke();
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; Z.own.push(t); return t;
    }
    function bbSys(add, N) {
        const pl = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
        const P = new Float32Array(N * 3), C = new Float32Array(N * 4), Q = new Float32Array(N * 4), aP = new T.InstancedBufferAttribute(P, 3), aC = new T.InstancedBufferAttribute(C, 4), aS = new T.InstancedBufferAttribute(Q, 4);
        [aP, aC, aS].forEach((a) => a.setUsage(T.DynamicDrawUsage)); g.setAttribute('iP', aP); g.setAttribute('iC', aC); g.setAttribute('iS', aS); g.instanceCount = 0;
        const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { map: { value: Z.bbTex }, uD: { value: .0085 } },
            vertexShader: 'attribute vec3 iP;attribute vec4 iC;attribute vec4 iS;uniform float uD;varying vec2 vU;varying vec4 vC;void main(){vec4 mv=viewMatrix*vec4(iP,1.);float c=cos(iS.z),s=sin(iS.z);vec2 p=position.xy*iS.xy;mv.xy+=vec2(c*p.x-s*p.y,s*p.x+c*p.y);gl_Position=projectionMatrix*mv;float t=mod(iS.w,4.);vU=uv*.5+vec2(mod(t,2.)*.5,(1.-floor(t/2.))*.5);float f=iS.w>3.5?exp(-pow(uD*length(mv.xyz),2.)):1.;vC=vec4(iC.rgb,iC.a*f);}',
            fragmentShader: 'uniform sampler2D map;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(map,vU);' + (add ? 'gl_FragColor=vec4(min(vC.rgb*t.rgb*t.a*vC.a,vec3(8.)),1.);' : 'gl_FragColor=vec4(vC.rgb*t.rgb,t.a*vC.a);') + '\n#include <colorspace_fragment>\n}' });
        const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = add ? 7 : 6; st.scene.add(me);
        return { g, aP, aC, aS, P, C, Q, N, list: [] };
    }
    /* tile: 0 glow, 1 fire, 2 smoke puff, 3 thin ring; body+local = follows an object */
    function bbP(mat, sx, sy, tile, fog, norm) { const o = { visible: true, position: new T.Vector3(), scale: new T.Vector3(sx, sy == null ? sx : sy, 1), material: mat, tile: tile || 0, fog: !!fog, userData: {} }; (norm ? Z.bbN : Z.bbA).list.push(o); return o; }
    function bbDrop(arr) { if (!arr || !arr.length) return; const S1 = new Set(arr); Z.bbA.list = Z.bbA.list.filter((o) => !S1.has(o)); }
    function bbFlush() {
        const w = Z.tmp, e3 = Z.bbE || (Z.bbE = new T.Vector3());
        for (const B of [Z.bbA, Z.bbN]) {
            let n = 0;
            for (const o of B.list) {
                const mt = o.material; if (!o.visible || mt.opacity <= .003 || n >= B.N) continue; let k = 1;
                if (o.body) { let p = o.body, vis = true; while (p) { if (!p.visible) { vis = false; break; } p = p.parent; } if (!vis || !o.body.parent) continue; o.body.updateWorldMatrix(true, false); const el = o.body.matrixWorld.elements; k = Math.hypot(el[0], el[1], el[2]); w.copy(o.local).applyMatrix4(o.body.matrixWorld); }
                else w.copy(o.position);
                const i3 = n * 3, i4 = n * 4; B.P[i3] = w.x; B.P[i3 + 1] = w.y; B.P[i3 + 2] = w.z;
                B.C[i4] = mt.color.r; B.C[i4 + 1] = mt.color.g; B.C[i4 + 2] = mt.color.b; B.C[i4 + 3] = Math.min(1, mt.opacity);
                B.Q[i4] = o.scale.x * k; B.Q[i4 + 1] = o.scale.y * k; B.Q[i4 + 2] = mt.rotation || 0; B.Q[i4 + 3] = o.tile + (o.fog ? 4 : 0); n++;
            }
            B.g.instanceCount = n; if (n) { B.aP.needsUpdate = true; B.aC.needsUpdate = true; B.aS.needsUpdate = true; }
        }
    }
    /* bake static meshes under root into one mesh per material (vertex colours let different colours share a material) */
    function bake(root, cut) {
        root.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), by = new Map(), rel = new T.Matrix4();
        const walk = (o) => { for (const c of o.children.slice()) { if (cut && cut(c)) continue; if (c.isMesh && !c.isInstancedMesh && c.visible && c.geometry && !Array.isArray(c.material)) { if (!by.has(c.material)) by.set(c.material, []); by.get(c.material).push(c); } walk(c); } };
        walk(root); const out = [];
        by.forEach((arr, mat) => {
            if (arr.length < 2 && !arr[0].userData.vc) return;
            const gs = arr.map((m) => {
                let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
                for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv') g.deleteAttribute(a);
                if (!g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
                g.morphAttributes = {}; g.clearGroups();
                if (mat.vertexColors) { const c = m.userData.vc || new T.Color(1, 1, 1), n = g.attributes.position.count, ca = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(ca, 3)); }
                rel.multiplyMatrices(inv, m.matrixWorld); g.applyMatrix4(rel); return g;
            });
            const mg = new T.BufferGeometry(); for (const an of ['position', 'normal', 'uv', 'color']) { if (!gs[0].attributes[an]) continue; const sz = gs[0].attributes[an].itemSize; let n = 0; gs.forEach((g) => { n += g.attributes[an].count; }); const arr = new Float32Array(n * sz); let o = 0; gs.forEach((g) => { const src = g.attributes[an]; for (let i = 0; i < src.count; i++) for (let k = 0; k < sz; k++) arr[o++] = src.getComponent(i, k); }); mg.setAttribute(an, new T.BufferAttribute(arr, sz)); } mg.computeBoundingSphere(); gs.forEach((g) => g.dispose());
            const mm = new T.Mesh(mg, mat); mm.castShadow = arr.some((m) => m.castShadow); mm.receiveShadow = arr.some((m) => m.receiveShadow); mm.renderOrder = arr[0].renderOrder; mm.name = 'baked';
            arr.forEach((m) => { if (m.parent) m.parent.remove(m); }); root.add(mm); out.push(mm);
        });
        return out;
    }
    const vc = (m, c) => { m.userData.vc = new T.Color(c); return m; };
    /* fresnel rim so dark hulls separate from the dark street */
    function rimMat(m) { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.1,.38)*1.5*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);'); }; m.customProgramCacheKey = () => 'rim'; return m; }

    /* a dark neon night environment so the metal reflects magenta and cyan, not a white studio */
    function nightEnv() {
        const es = new T.Scene(); es.background = new T.Color(0x03040a);
        const bx = new T.BoxGeometry(1, 1, 1), mats = [];
        const add = (c, i, p, s) => { const m = new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) }); mats.push(m); const me = new T.Mesh(bx, m); me.position.set(p[0], p[1], p[2]); me.scale.set(s[0], s[1], s[2]); es.add(me); };
        add(0xff2e88, 4, [-4, 6, -2], [.3, 1.2, 6]); add(0x2ef2ff, 4, [4, 6.5, -1], [.3, 1.2, 6]); add(0x9fb4ff, 1.6, [0, 9, 0], [14, .2, 14]);
        add(0xffb020, 1.2, [0, 3.2, -9], [5, .5, .3]); add(0x7a3cff, 1.4, [0, 2, 9], [10, 3, .3]); add(0x120818, 1, [0, -3, 0], [30, .2, 30]);
        const pm = new T.PMREMGenerator(st.renderer); const rt = pm.fromScene(es, .03);
        bx.dispose(); mats.forEach((m) => m.dispose()); pm.dispose();
        return rt;
    }

    function buildWorld() {
        const sc = st.scene, tier = st.tier;
        Z = { tier, U: { time: { value: 0 } }, signs: [], tubes: [], cars: null, carD: [], beams: [], spark: null, deb: null, fire: [], smoke: [], rings: [], bolts: [], own: [], tmp: new T.Vector3(), tmp2: new T.Vector3(), tmp3: new T.Vector3(), q: new T.Quaternion(), up: new T.Vector3(0, 1, 0), m4: new T.Matrix4(), s3: new T.Vector3(), camP: new T.Vector3(), camT: new T.Vector3(), mirror: new T.Group(), ts: 1, hitStop: 0, slowMo: 0, fovK: 0, flashT: 9, flashPk: 0, push: 0 };
        Z.glowTex = glowTexture(); Z.puffTex = puffTexture(); Z.fireTex = fireTexture(); Z.bbTex = bbAtlas(); Z.bbA = bbSys(true, 320); Z.bbN = bbSys(false, 96);
        Z.envRT = nightEnv(); sc.environment = Z.envRT.texture; sc.environmentIntensity = 1;
        sc.background = new T.Color(0x07051a);
        sc.fog = new T.FogExp2(0x1b1236, .0085);
        st.camera.far = 600; st.camera.updateProjectionMatrix();
        G3.H.sky(st, '#04030d', '#2a1446', { r: 420, pow: .5 });

        /* lights: cool moon key with soft shadows, neon fills */
        sc.add(new T.HemisphereLight(0x5a5cff, 0x12060f, .45));
        const moon = new T.DirectionalLight(0xa9b8ff, 1.0); moon.position.set(-14, 30, 18); moon.target.position.set(0, 0, 0); sc.add(moon); sc.add(moon.target);
        if (st.renderer.shadowMap.enabled) { moon.castShadow = true; const c = moon.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 1; c.far = 80; moon.shadow.mapSize.set(tier === 'high' ? 2048 : 1024, tier === 'high' ? 2048 : 1024); moon.shadow.bias = -.0005; moon.shadow.normalBias = .03; moon.shadow.radius = 5; }
        const pl1 = new T.PointLight(0xff2e88, 70, 24, 1.8); pl1.position.set(-6, 6, -6); sc.add(pl1);
        const pl2 = new T.PointLight(0x2ef2ff, 70, 24, 1.8); pl2.position.set(6, 7, -18); sc.add(pl2);
        const pl3 = new T.PointLight(0x7a5cff, 40, 18, 1.8); pl3.position.set(0, 5, 10); sc.add(pl3);
        Z.flash = new T.PointLight(0xffa060, 0, 55, 1.6); Z.flash.position.set(0, 3, -10); sc.add(Z.flash);

        buildGround(); buildCity(); buildSigns(); buildTraffic(); buildRain(); buildHaze(); buildTurret(); buildShield(); buildPools(); buildDroneTemplates();
        Z.mirror.scale.y = -1; if (tier !== 'low') { bake(Z.mirror); sc.add(Z.mirror); }
        /* moon disc */
        const mo = bbP(glowMat(0xc9d4ff, .9), 70); mo.position.set(-120, 150, -380);
        const mo2 = bbP(glowMat(0xe8eeff, 1), 16); mo2.position.copy(mo.position);
        Z.fly = Z.TPL.scout.clone(true); Z.flyR = []; sc.add(Z.fly); Z.flyG = droneGlows(Z.fly.getObjectByName('body'));
        bake(sc, (o) => o === Z.mirror || (!o.userData.st && !o.isGroup));
        sc.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(safeMat); });
        loadAssets();
    }
    /* real CC0 photo environment + PBR textures; the procedural versions above stay when they are missing */
    async function loadAssets() {
        const s0 = st, own = Z.own;
        try {
            const ok = await G3.env(s0, 'night_city', { intensity: .55 });
            if (st !== s0) { try { s0.scene.environment && s0.scene.environment.dispose(); } catch (e) { } return; }
            if (ok && Z.envRT) { Z.envRT.dispose(); Z.envRT = null; }
        } catch (e) { }
        const take = (p) => { if (p) for (const k in p) own.push(p[k]); return p; };
        try {
            const [con, asp, met] = await Promise.all([G3.pbr(T, 'concrete'), G3.pbr(T, 'asphalt', { repeat: [70, 70] }), G3.pbr(T, 'metal_painted', { repeat: [2, 2] })]);
            if (st !== s0) { [con, asp, met].forEach((p) => { if (p) for (const k in p) p[k].dispose(); }); return; }
            take(con); take(met);
            if (con && Z.towU) { Z.towU.tC.value = con.map; if (con.normalMap) Z.towU.tN.value = con.normalMap; if (con.roughnessMap) Z.towU.tR.value = con.roughnessMap; Z.towU.uTex.value = 1; }
            if (asp && Z.groundM) { const g = Z.groundM; g.map = asp.map; if (asp.normalMap) { g.normalMap = asp.normalMap; g.normalScale.set(.55, .55); } g.color.set(0x1b1d27); g.needsUpdate = true; }
            if (met && Z.tMat) Z.tMat.forEach((m, i) => { if (i === 2) return; if (met.normalMap) { m.normalMap = met.normalMap; m.normalScale.set(.6, .6); } if (met.roughnessMap) m.roughnessMap = met.roughnessMap; m.needsUpdate = true; });
        } catch (e) { }
    }
    /* HDR safety: a sharp clear-coat highlight can overflow the half-float buffer (Inf/NaN), which bloom then smears into black; clamp lit materials */
    const SAFE = new WeakSet();
    function safeMat(m) {
        if (!m || SAFE.has(m) || !(m.isMeshStandardMaterial)) return; SAFE.add(m); const prev = m.onBeforeCompile, pk = prev ? prev.toString() : '';
        m.onBeforeCompile = function (sh, r) { if (prev) prev.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif(any(isnan(gl_FragColor))||any(isinf(gl_FragColor)))gl_FragColor=vec4(0.,0.,0.,1.);gl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,40.);'); };
        m.customProgramCacheKey = () => 'safe|' + pk;
    }
    function puffTexture() {
        return canvasTex(128, 128, (x, w) => { for (let i = 0; i < 26; i++) { const r = rnd(14, 34), px = w / 2 + rnd(-26, 26), py = w / 2 + rnd(-26, 26), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); } });
    }
    function fireTexture() {
        return canvasTex(128, 128, (x, w) => {
            const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(.25, 'rgba(255,210,120,.95)'); g.addColorStop(.55, 'rgba(255,110,40,.55)'); g.addColorStop(1, 'rgba(120,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
            x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const r = rnd(8, 22), a = rnd(0, TAU), d = rnd(10, 36), px = w / 2 + Math.cos(a) * d, py = w / 2 + Math.sin(a) * d, q = x.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, 'rgba(255,170,80,.35)'); q.addColorStop(1, 'rgba(255,80,20,0)'); x.fillStyle = q; x.fillRect(0, 0, w, w); }
        });
    }

    function buildGround() {
        const sc = st.scene;
        /* wet asphalt: puddles are mirror-smooth, the rest matte; slightly transparent over a mirrored city = reflections */
        const rough = canvasTex(256, 256, (x, w, h) => {
            x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h);
            for (let i = 0; i < 60; i++) { const r = rnd(8, 46), px = rnd(0, w), py = rnd(0, h), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(6,6,6,1)'); g.addColorStop(.7, 'rgba(6,6,6,.8)'); g.addColorStop(1, 'rgba(6,6,6,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
            for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(' + (Math.random() < .5 ? '170,170,170' : '40,40,40') + ',.35)'; x.fillRect(rnd(0, w), rnd(0, h), 1.5, 1.5); }
        });
        rough.colorSpace = T.NoColorSpace; rough.wrapS = rough.wrapT = T.RepeatWrapping; rough.repeat.set(30, 30);
        const gm = new T.MeshStandardMaterial({ color: 0x07080f, roughness: .6, roughnessMap: rough, metalness: .1, transparent: true, opacity: .8, envMapIntensity: .3 });
        Z.groundM = gm;
        const g = new T.Mesh(new T.PlaneGeometry(520, 520), gm); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; g.renderOrder = 1; sc.add(g);
        /* sidewalks and curbs that frame the street, with kerb lights */
        const cm = new T.MeshStandardMaterial({ color: 0x15161f, roughness: .4, metalness: .2 });
        [-1, 1].forEach((s) => { const c = new T.Mesh(new T.BoxGeometry(5, .22, 300), cm); c.position.set(s * 12.4, .11, -130); c.receiveShadow = true; c.userData.st = 1; sc.add(c); Z.mirror.add(c.clone()); });
        const lm = new T.MeshBasicMaterial({ color: new T.Color(0x2ef2ff).multiplyScalar(1.6), toneMapped: false });
        [-1, 1].forEach((s) => { const l = new T.Mesh(new T.BoxGeometry(.06, .03, 300), lm); l.position.set(s * 9.9, .235, -130); l.userData.st = 1; sc.add(l); });
        const kn = 56, kg = new T.BoxGeometry(.32, .1, .6), km = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), ki = new T.InstancedMesh(kg, km, kn), kc = new T.Color(), m4 = new T.Matrix4();
        for (let i = 0; i < kn; i++) { const s = i % 2 ? 1 : -1, z = 14 - Math.floor(i / 2) * 7; m4.makeTranslation(s * 10.15, .25, z); ki.setMatrixAt(i, m4); ki.setColorAt(i, kc.set((i >> 1) % 3 ? '#ffb020' : '#2ef2ff').multiplyScalar(2)); }
        ki.instanceColor.needsUpdate = true; sc.add(ki);
        /* lane arrows painted on the road */
        const at = canvasTex(128, 256, (x, w, h) => { x.fillStyle = 'rgba(220,235,255,.55)'; x.beginPath(); x.moveTo(w / 2, 16); x.lineTo(w - 20, 100); x.lineTo(w / 2 + 16, 100); x.lineTo(w / 2 + 16, h - 16); x.lineTo(w / 2 - 16, h - 16); x.lineTo(w / 2 - 16, 100); x.lineTo(20, 100); x.closePath(); x.fill(); });
        const am = new T.MeshBasicMaterial({ map: at, transparent: true, depthWrite: false, opacity: .35 });
        [[-5, -14], [5, -26], [-5, -46], [5, -60], [-5, -84]].forEach(([x, z]) => { const a = new T.Mesh(new T.PlaneGeometry(1.4, 2.8), am); a.rotation.x = -Math.PI / 2; a.rotation.z = Math.PI; a.position.set(x, .015, z); a.renderOrder = 2; a.userData.st = 1; sc.add(a); });
        /* holographic grid on the street: fades with distance; a scan line rolls toward the camera at each wave */
        Z.scanU = { value: -99 };
        const gridM = new T.ShaderMaterial({
            transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: Z.U.time, uS: Z.scanU, uC: { value: new T.Color(0x2ef2ff) }, uM: { value: new T.Color(0xff2e88) } },
            vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
            fragmentShader: 'uniform float uT;uniform float uS;uniform vec3 uC;uniform vec3 uM;varying vec3 vW;void main(){vec2 g=vW.xz/2.6;vec2 d=fwidth(g);vec2 a=smoothstep(vec2(0.),d*1.2,abs(fract(g-.5)-.5));float line=1.-min(a.x,a.y);' +
                'float far=length(d);line*=1.-smoothstep(.15,.5,far);float r=length(vW.xz-vec2(0.,' + TURZ.toFixed(1) + '));float fade=smoothstep(70.,6.,r)*(.55+.45*smoothstep(4.,14.,r));' +
                'float zs=-170.+(uT-uS)*95.;float sw=smoothstep(5.,0.,abs(vW.z-zs))*step(uT-uS,2.4);' +
                'float scan=smoothstep(3.,0.,abs(mod(-vW.z+uT*16.,90.)-3.));float ring=smoothstep(.18,0.,abs(r-6.2))+smoothstep(.1,0.,abs(r-7.1))*.6;' +
                'vec3 col=uC*line*(.09+scan*.6+sw*2.2)*fade+uC*sw*.25*smoothstep(10.,0.,abs(vW.x))+uM*ring*.45;gl_FragColor=vec4(col,1.);}'
        });
        const grid = new T.Mesh(new T.PlaneGeometry(19.6, 200), gridM); grid.rotation.x = -Math.PI / 2; grid.position.set(0, .02, -90); grid.renderOrder = 2; sc.add(grid);
    }

    /* instanced towers: per-building window grids, mullions, floor slabs, glass that reflects the city, concrete normal maps */
    function towerMat() {
        const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .75, metalness: .1, envMapIntensity: .6 });
        const px = (a) => { const t = new T.DataTexture(new Uint8Array(a), 1, 1); t.needsUpdate = true; return t; };
        Z.towU = { tC: { value: px([128, 128, 128, 255]) }, tN: { value: px([128, 128, 255, 255]) }, tR: { value: px([180, 180, 180, 255]) }, uTex: { value: 0 }, uBoost: { value: Z.tier === 'low' ? 1.6 : 1 } };
        Z.own.push(Z.towU.tC.value, Z.towU.tN.value, Z.towU.tR.value);
        m.onBeforeCompile = (sh) => {
            sh.uniforms.uT = Z.U.time; Object.assign(sh.uniforms, Z.towU);
            sh.vertexShader = 'attribute float aSeed;attribute float aTop;varying vec3 vWp;varying vec3 vOn;varying float vSeed;varying float vTop;\n' +
                sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 gw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ngw=instanceMatrix*gw;\n#endif\ngw=modelMatrix*gw;vWp=gw.xyz;vOn=normal;vSeed=aSeed;vTop=aTop;');
            sh.fragmentShader = 'uniform float uT;uniform float uTex;uniform float uBoost;uniform sampler2D tC;uniform sampler2D tN;uniform sampler2D tR;varying vec3 vWp;varying vec3 vOn;varying float vSeed;varying float vTop;\nfloat h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n' +
                sh.fragmentShader.replace('#include <color_fragment>', [
                    '#include <color_fragment>',
                    'vec3 an=abs(vOn);float yy=abs(vWp.y);float sd=floor(vSeed*1000.+.5);float side=step(an.y,.5);',
                    'float u=an.x>.5?vWp.z:vWp.x;vec2 tuv=side>.5?vec2(u,yy)*.25:vWp.xz*.25;',
                    'vec3 tcol=vec3(dot(texture2D(tC,tuv).rgb,vec3(.3,.59,.11)));float trg=texture2D(tR,tuv).g;',
                    'float cw=1.+1.4*fract(sd*.173);float fh=1.8+1.4*fract(sd*.377);float ribbon=step(fract(sd*.531),.3);float fins=step(.74,fract(sd*.917));',
                    'vec2 g=vec2(u/cw,yy/fh);vec2 c=floor(g);vec2 f=fract(g);float aa=clamp(1.5-length(fwidth(g))*2.2,0.,1.);',
                    'float inX=ribbon>.5?1.:smoothstep(.1,.14,f.x)*(1.-smoothstep(.86,.9,f.x));float inY=smoothstep(.24,.28,f.y)*(1.-smoothstep(.86,.9,f.y));',
                    'float mull=smoothstep(.012,.03,abs(f.x-.5));float body=step(2.6,yy)*step(yy,vTop-.7)*side;',
                    'float glass=inX*inY*body;float glassA=glass*mull;glass=mix(.42*body,glassA,aa);',
                    'float slab=(1.-smoothstep(.06,.12,f.y))*body*aa;float fin=fins*(1.-smoothstep(.05,.09,abs(fract(g.x)-.0)))*body*aa;',
                    'vec3 wall=mix(vec3(.1,.105,.135),vec3(.15,.14,.15),fract(sd*.71));wall=mix(wall,vec3(.08,.1,.16),step(.6,fract(sd*.29)));',
                    'wall*=mix(vec3(1.),tcol*2.,uTex);wall*=1.-slab*.5;wall=mix(wall,vec3(.05,.05,.07),fin);',
                    'diffuseColor.rgb=mix(wall,vec3(.015,.02,.035),glass);',
                    'float wRough=mix(.82,.45+.5*trg,uTex);'
                ].join('\n')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(wRough,.07,glass);')
                    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(.08,.35,glass);')
                    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uTex>.5&&side>.5&&abs(vWp.y)==vWp.y){vec3 nm=texture2D(tN,tuv).xyz*2.-1.;nm.xy*=.8*(1.-glass);vec3 Tg=an.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);vec3 Nw=normalize(vOn);vec3 wn=normalize(Tg*nm.x+vec3(0.,1.,0.)*nm.y+Nw*nm.z);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}')
                    .replace('#include <emissivemap_fragment>', [
                        '#include <emissivemap_fragment>',
                        'if(side>.5){',
                        'float r=h21(c+vec2(sd*.731,sd*.293));float dens=.55+.33*fract(vSeed*7.13);float lit=step(dens,r);',
                        'vec3 wc=mix(vec3(1.,.6,.3),vec3(.55,.75,1.),step(.66,h21(c*1.7+3.1+sd)));wc=mix(wc,vec3(1.,.38,.72),step(.95,h21(c*2.3+9.)));',
                        'float br=mix(.2,.7,pow(h21(c*3.1+sd),2.))+step(.92,h21(c*5.7+1.))*1.1;',
                        'float grad=.5+.7*smoothstep(.25,.9,f.y);float cur=step(.8,h21(c*4.3+sd));lit*=mix(1.,step(.5,f.x),cur);',
                        'float tv=step(.97,h21(c*6.1+2.));wc=mix(wc,vec3(.3,.5,1.)*(.7+.5*sin(uT*9.+r*30.)*sin(uT*3.7+r)),tv);',
                        'vec3 win=wc*lit*br*grad*glassA;vec3 avg=vec3(.85,.66,.46)*(1.-dens)*.42*body;win=mix(avg,win,aa)*uBoost;',
                        'float trim=step(vTop-.34,yy)*step(yy,vTop-.08)*step(.42,fract(vSeed*3.7));',
                        'vec3 nc=mix(vec3(1.,.16,.52),vec3(.16,.94,1.),step(.5,fract(vSeed*11.3)));',
                        'totalEmissiveRadiance+=win+nc*trim*2.*uBoost;}',
                        'else{totalEmissiveRadiance+=vec3(.008,.01,.024);}'
                    ].join('\n'));
        };
        return m;
    }
    function buildCity() {
        const B = [];
        let seed = 77; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
        for (let s = -1; s <= 1; s += 2) {
            let z = 14; while (z > -270) { const d = 9 + R() * 11, w = 9 + R() * 10; B.push([s * (15 + w / 2 + R() * 2), z - d / 2, w, d, 14 + R() * 60 + (z < -120 ? 20 : 0)]); z -= d + 1.5 + R() * 3; }
            z = 0; while (z > -260) { const d = 14 + R() * 12, w = 14 + R() * 10; B.push([s * (42 + w / 2 + R() * 10), z - d / 2, w, d, 40 + R() * 80]); z -= d + 4 + R() * 6; }
        }
        for (let i = 0; i < 16; i++) B.push([-150 + i * 20 + R() * 6, -300 - R() * 40, 16 + R() * 6, 16, 50 + R() * 110]);
        const geo = new T.BoxGeometry(1, 1, 1); geo.translate(0, .5, 0);
        const n = B.length, seedA = new Float32Array(n), topA = new Float32Array(n);
        const mat = towerMat(), im = new T.InstancedMesh(geo, mat, n), m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s3 = new T.Vector3();
        B.forEach((b, i) => { p.set(b[0], 0, b[1]); s3.set(b[2], b[4], b[3]); m4.compose(p, q, s3); im.setMatrixAt(i, m4); seedA[i] = R(); topA[i] = b[4]; });
        geo.setAttribute('aSeed', new T.InstancedBufferAttribute(seedA, 1)); geo.setAttribute('aTop', new T.InstancedBufferAttribute(topA, 1));
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.receiveShadow = false;
        st.scene.add(im);
        const mir = new T.InstancedMesh(geo, mat, n); mir.instanceMatrix.copy(im.instanceMatrix); mir.instanceMatrix.needsUpdate = true; mir.computeBoundingSphere(); Z.mirror.add(mir);
        /* roof caps: water tanks, AC boxes and antennas with blinking red lights */
        const near = B.filter((b) => Math.abs(b[0]) < 70 && b[1] > -240);
        const rm = new T.MeshStandardMaterial({ color: 0x1c1f28, roughness: .6, metalness: .5 });
        const tg = new T.CylinderGeometry(1.2, 1.2, 2.2, 14); tg.translate(0, 1.1, 0); const ag = new T.BoxGeometry(.12, 1, .12); ag.translate(0, .5, 0); const bg = new T.BoxGeometry(2.2, 1, 1.6); bg.translate(0, .5, 0);
        const roof = new T.Group(); const put = (g2) => { const mm = new T.Mesh(g2, rm); mm.applyMatrix4(m4); roof.add(mm); };
        const ti = { setMatrixAt: (i, mx) => put(tg) }, ai = { setMatrixAt: (i, mx) => put(ag) }, bi = { setMatrixAt: (i, mx) => put(bg) };
        const bm = glowMat(0xff2a3a, .9); Z.beacons = [];
        near.forEach((b, i) => {
            const k = R(), x = b[0] + (k - .5) * b[2] * .5, z = b[1] + (R() - .5) * b[3] * .5;
            m4.compose(p.set(x, b[4], z), q, s3.set(1, k < .5 ? 1 : 0.001, 1)); ti.setMatrixAt(i, m4);
            const ah = 3 + R() * 7; m4.compose(p.set(b[0] - (k - .5) * b[2] * .4, b[4], b[1] + b[3] * .25), q, s3.set(1, ah, 1)); ai.setMatrixAt(i, m4);
            m4.compose(p.set(b[0] + b[2] * .2, b[4], b[1] - b[3] * .25), q, s3.set(1, .8 + R(), 1)); bi.setMatrixAt(i, m4);
            if (i % 2 === 0) { const sp = bbP(bm, 1.8, 1.8, 0, true); sp.position.set(b[0] - (k - .5) * b[2] * .4, b[4] + ah + .2, b[1] + b[3] * .25); Z.beacons.push(sp); }
        });
        st.scene.add(roof); bake(roof);
        Z.beaconM = bm;
    }

    function signTex(t, c, vert) {
        const w = vert ? 128 : 512, h = vert ? 512 : 128;
        return canvasTex(w, h, (x) => {
            x.fillStyle = 'rgba(4,4,10,.92)'; rr(x, 6, 6, w - 12, h - 12, 18); x.fill();
            x.strokeStyle = c; x.lineWidth = 6; x.shadowColor = c; x.shadowBlur = 20; rr(x, 10, 10, w - 20, h - 20, 16); x.stroke();
            x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c;
            const fit = (s, max) => { x.font = '800 ' + s + 'px ' + DISP; const m = x.measureText(t).width; if (m > max) x.font = '800 ' + Math.floor(s * max / m) + 'px ' + DISP; };
            if (vert) { x.font = '800 70px ' + DISP; const L = [...t]; L.forEach((ch, i) => { x.fillText(ch, w / 2, 70 + i * ((h - 140) / Math.max(1, L.length - 1))); }); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.8)'; L.forEach((ch, i) => x.fillText(ch, w / 2, 70 + i * ((h - 140) / Math.max(1, L.length - 1)))); }
            else { fit(74, w - 60); x.fillText(t, w / 2, h / 2 + 4); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(t, w / 2, h / 2 + 4); }
        });
    }
    /* neon tube: a hot white core plus a soft coloured glow, flickers now and then */
    function tube(a, b, col, r) {
        const d = new T.Vector3().subVectors(b, a), L = d.length(), g = new T.CapsuleGeometry(r || .07, L, 4, 8);
        Z.tubeC = Z.tubeC || new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false });
        Z.tubeG = Z.tubeG || new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: .14, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
        const core = vc(new T.Mesh(g, Z.tubeC), new T.Color(col).lerp(new T.Color(0xffffff), .45).multiplyScalar(3));
        core.position.copy(a).add(b).multiplyScalar(.5); core.quaternion.setFromUnitVectors(Z.up, d.normalize()); core.userData.st = 1; st.scene.add(core);
        const gl = vc(new T.Mesh(new T.CapsuleGeometry((r || .07) * 6, L, 4, 8), Z.tubeG), col);
        gl.position.copy(core.position); gl.quaternion.copy(core.quaternion); gl.userData.st = 1; st.scene.add(gl);

    }
    function buildSigns() {
        const L = [['NOODLES', '#ff2e88', -1, 7, -30, 0], ['HOTEL', '#2ef2ff', 1, 11, -52, 0], ['OPEN 24', '#ffb020', -1, 4, -78, 0], ['CYBER', '#7dff6a', 1, 15, -104, 0], ['LUNA', '#a78bfa', -1, 19, -132, 0],
            ['RAMEN', '#ff6a3d', 1, 5, -22, 0], ['OPEN', '#2ef2ff', -1, 3.6, -44, 0], ['BAR', '#ff2e88', 1, 24, -150, 0], ['GAME', '#ffb020', -1, 28, -170, 0],
            ['TYPE', '#2ef2ff', -1, 12, -14, 1], ['ネオン', '#ff2e88', 1, 9, -38, 1], ['WORDS', '#ffb020', 1, 16, -76, 1], ['夜', '#2ef2ff', -1, 22, -96, 1], ['ラーメン', '#7dff6a', -1, 14, -60, 1], ['東京', '#a78bfa', 1, 20, -122, 1]];
        const atC = Dc.createElement('canvas'); atC.width = 2048; atC.height = 1024; const atX = atC.getContext('2d'); let hI = 0, vI = 0;
        const atT = new T.CanvasTexture(atC); atT.colorSpace = T.SRGBColorSpace; atT.anisotropy = 4; Z.own.push(atT);
        const m = new T.MeshBasicMaterial({ map: atT, transparent: true, toneMapped: false, depthWrite: false, fog: true, side: T.DoubleSide }); m.color.setScalar(1.5);
        L.forEach(([t, c, s, y, z, v], k) => {
            const tex = signTex(t, c, v), ax = v ? vI * 128 : (hI % 4) * 512, ay = v ? 512 : Math.floor(hI / 4) * 128, aw = v ? 128 : 512, ah = v ? 512 : 128; if (v) vI++; else hI++;
            atX.drawImage(tex.image, ax, ay); tex.dispose();
            const pg = new T.PlaneGeometry(v ? 2.2 : 9, v ? 8.8 : 2.25), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ax + uv.getX(i) * aw) / 2048, 1 - (ay + (1 - uv.getY(i)) * ah) / 1024);
            const me = new T.Mesh(pg, m); me.userData.st = 1;
            me.position.set(s * (v ? 13.2 : 14.9), y, z); me.rotation.y = -s * Math.PI / 2; if (v) { me.position.x = s * 12.8; me.rotation.y = -s * Math.PI / 2 * .55; }
            st.scene.add(me); if (Z.tier !== 'low') Z.mirror.add(me.clone());
            const gl = bbP(glowMat(c, .2), v ? 5 : 12, v ? 10 : 4.5, 0, true); gl.position.copy(me.position); gl.position.x -= s * .6; gl.visible = z < -25;
            Z.signs.push({ m: null, gl, k, ph: Math.random() * 10 });
        });
        /* neon tubes along the facades instead of flat stripes */
        const V = (x, y, z) => new T.Vector3(x, y, z);
        [[-1, -18, 3, 16, '#ff2e88'], [1, -34, 4, 22, '#2ef2ff'], [-1, -66, 6, 30, '#a78bfa'], [1, -90, 3, 18, '#ff6a3d'], [-1, -112, 8, 34, '#2ef2ff'], [1, -140, 6, 30, '#ff2e88']].forEach(([s, z, y0, y1, c]) => tube(V(s * 14.85, y0, z), V(s * 14.85, y1, z), c));
        [[-1, -26, 9.5, '#2ef2ff'], [1, -58, 7, '#ff2e88'], [-1, -88, 13, '#ffb020'], [1, -118, 17, '#7dff6a']].forEach(([s, z, y, c]) => tube(V(s * 14.85, y, z - 3), V(s * 14.85, y, z + 3), c, .06));
        /* the holo billboard at the end of the street: framed screen that cycles content */
        Z.holoCv = Dc.createElement('canvas'); Z.holoCv.width = 1024; Z.holoCv.height = 512; Z.holoX = Z.holoCv.getContext('2d');
        const ht = new T.CanvasTexture(Z.holoCv); ht.colorSpace = T.SRGBColorSpace; ht.anisotropy = 4; Z.holoT = ht; Z.holoI = 0; drawHolo();
        const hm = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { map: { value: ht }, uT: Z.U.time, uO: { value: 1 } },
            vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: 'uniform sampler2D map;uniform float uT;uniform float uO;varying vec2 vU;void main(){vec2 u=vU;u.x+=sin(u.y*80.+uT*20.)*.0012;vec4 c=texture2D(map,u);float sl=.78+.22*sin(vU.y*520.);float roll=smoothstep(.06,0.,abs(fract(vU.y-uT*.12)-.5)-.44)*.25;gl_FragColor=vec4(c.rgb*1.5*(sl+roll)*uO,1.);}' });
        Z.holo = hm.uniforms.uO;
        const HW = 26, HH = 13, HX = 0, HY = 34, HZ = -226;
        const holo = new T.Mesh(new T.PlaneGeometry(HW, HH), hm); holo.position.set(HX, HY, HZ); st.scene.add(holo);
        const fm = new T.MeshStandardMaterial({ color: 0x14161e, metalness: .8, roughness: .35 });
        [[0, HH / 2 + .5, HW + 2, 1], [0, -HH / 2 - .5, HW + 2, 1], [-HW / 2 - .5, 0, 1, HH], [HW / 2 + .5, 0, 1, HH]].forEach(([x, y, w, h]) => { const b = new T.Mesh(new T.BoxGeometry(w, h, 1), fm); b.position.set(HX + x, HY + y, HZ - .3); b.userData.st = 1; st.scene.add(b); });
        const pole = new T.Mesh(new T.BoxGeometry(1.4, HY - HH / 2, 1.4), fm); pole.position.set(HX, (HY - HH / 2) / 2, HZ - .6); pole.userData.st = 1; st.scene.add(pole);
        tube(V(HX - HW / 2 - 1, HY - HH / 2 - 1.1, HZ + .3), V(HX + HW / 2 + 1, HY - HH / 2 - 1.1, HZ + .3), '#ff2e88', .12);
        tube(V(HX - HW / 2 - 1, HY + HH / 2 + 1.1, HZ + .3), V(HX + HW / 2 + 1, HY + HH / 2 + 1.1, HZ + .3), '#2ef2ff', .12);
        /* light shafts: billboard spill and searchlights */
        const shM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uC: { value: new T.Color(0xc070ff) } },
            vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: 'uniform vec3 uC;varying vec2 vU;void main(){float a=vU.y*(1.-pow(abs(vU.x-.5)*2.,2.));gl_FragColor=vec4(uC*a*.07,1.);}' });
        const sg = new T.CylinderGeometry(HW * .42, HW * .9, 70, 24, 1, true); const shaft = new T.Mesh(sg, shM); shaft.position.set(HX, HY - 30, HZ + 30); shaft.rotation.x = .9; st.scene.add(shaft);
        const sm = new T.MeshBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: .05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
        const cg = new T.ConeGeometry(8, 120, 24, 1, true); cg.translate(0, -60, 0); cg.rotateX(Math.PI);
        Z.beams3 = [[-48, -120], [52, -170]].map(([x, z]) => { const b = new T.Mesh(cg, sm); b.position.set(x, 0, z); st.scene.add(b); return b; });
    }
    function drawHolo() {
        const x = Z.holoX, w = 1024, h = 512, i = Z.holoI % 3;
        const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, i === 1 ? '#3a0f6e' : '#ff2e88'); g.addColorStop(1, i === 1 ? '#0f8fb0' : '#2ef2ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(0,0,0,.35)'; for (let j = 0; j < h; j += 6) x.fillRect(0, j, w, 3);
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 20;
        const fit = (t, s, wt, y) => { x.font = wt + ' ' + s + 'px ' + DISP; const m = x.measureText(t).width; if (m > w - 120) x.font = wt + ' ' + Math.floor(s * (w - 120) / m) + 'px ' + DISP; x.fillText(t, w / 2, y); };
        const d = S.lock !== undefined ? D() : null;
        if (i === 0) { fit('LUNARISE', 170, 800, h / 2 - 40); fit('LEARN · TYPE · WIN', 58, 700, h / 2 + 110); }
        else if (i === 1) { fit(S.mode === 'play' ? 'WAVE ' + S.wave : 'NEON TYPER', 160, 800, h / 2 - 30); fit(S.mode === 'play' ? fmt(S.score) + ' PTS' : 'NIGHT SHIFT', 62, 700, h / 2 + 110); }
        else { fit('BEST ' + fmt(d ? d.top : 0), 140, 800, h / 2 - 30); fit(S.maxCombo ? 'COMBO RECORD ×' + S.maxCombo : 'TYPE TO DEFEND', 58, 700, h / 2 + 110); }
        x.shadowBlur = 0; Z.holoT.needsUpdate = true;
    }
    function buildTraffic() {
        const n = Z.tier === 'low' ? 18 : 40, g = new T.CapsuleGeometry(.24, .9, 4, 8); g.rotateZ(Math.PI / 2);
        const m = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
        const im = new T.InstancedMesh(g, m, n * 2); im.frustumCulled = false; const c = new T.Color();
        for (let i = 0; i < n; i++) { const dir = i % 2 ? 1 : -1; Z.carD.push({ x: rnd(-150, 150), y: 24 + (i % 9) * 6.5 + rnd(-1, 1), z: -36 - (i % 10) * 20 - rnd(0, 10), v: dir * rnd(16, 32) }); const col = dir > 0 ? (i % 4 ? '#ffffff' : '#9fe8ff') : (i % 3 ? '#ff3048' : '#ffb020'); im.setColorAt(i * 2, c.set(col).multiplyScalar(2)); im.setColorAt(i * 2 + 1, c.set(col).multiplyScalar(2)); }
        im.instanceColor.needsUpdate = true; st.scene.add(im); Z.cars = im;
    }
    function buildRain() {
        const n = Z.tier === 'low' ? 450 : Z.tier === 'mid' ? 1000 : 1700, pos = new Float32Array(n * 6), e = new Float32Array(n * 2);
        for (let i = 0; i < n; i++) { const x = rnd(-26, 26), y = rnd(0, 36), z = rnd(-46, 22); pos.set([x, y, z, x, y, z], i * 6); e[i * 2] = 0; e[i * 2 + 1] = 1; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aE', new T.BufferAttribute(e, 1));
        Z.rainT = { value: 0 };
        const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: Z.rainT, uC: { value: new T.Color(0xb4c8ff) } },
            vertexShader: 'attribute float aE;uniform float uT;varying float vA;void main(){vec3 p=position;p.y=mod(position.y-uT*26.,36.)-1.;p.y+=aE*1.6;p.x+=aE*.18;vA=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
            fragmentShader: 'uniform vec3 uC;varying float vA;void main(){gl_FragColor=vec4(uC*(.02+vA*.2),1.);}' });
        const ls = new T.LineSegments(g, m); ls.frustumCulled = false; st.scene.add(ls);
        /* splashes on the road: tiny rings that pop and fade */
        const sn = Z.tier === 'low' ? 80 : 220, sp = new Float32Array(sn * 3), ph = new Float32Array(sn);
        for (let i = 0; i < sn; i++) { sp[i * 3] = rnd(-10, 10); sp[i * 3 + 1] = .04; sp[i * 3 + 2] = rnd(-40, 18); ph[i] = Math.random(); }
        const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('aP', new T.BufferAttribute(ph, 1));
        const smt = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uT: Z.rainT, uH: { value: 400 } },
            vertexShader: 'attribute float aP;uniform float uT;uniform float uH;varying float vK;void main(){vK=fract(uT*1.7+aP*7.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=uH*.09*(.3+vK)/-mv.z;gl_Position=projectionMatrix*mv;}',
            fragmentShader: 'varying float vK;void main(){float d=length(gl_PointCoord-.5)*2.;float r=smoothstep(.15,0.,abs(d-vK*.9));gl_FragColor=vec4(vec3(.6,.7,1.)*r*(1.-vK)*.5,1.);}' });
        Z.splashU = smt.uniforms.uH;
        const pts = new T.Points(sg, smt); pts.frustumCulled = false; st.scene.add(pts);
    }
    /* layered haze planes so far towers fade into violet/teal mist */
    function buildHaze() {
        const ht = canvasTex(16, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
        [[-70, 0x5a2a9a, .1], [-120, 0x1f6a8a, .12], [-170, 0x6a2a8a, .14], [-215, 0x2a5a9a, .16]].forEach(([z, c, o]) => {
            Z.hazeM = Z.hazeM || new T.MeshBasicMaterial({ map: ht, color: 0xffffff, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false });
            const m = vc(new T.Mesh(new T.PlaneGeometry(220, 60), Z.hazeM), new T.Color(c).multiplyScalar(o)); m.userData.st = 1;
            m.position.set(0, 30, z); st.scene.add(m);
        });
    }

    /* ---------- turret: armoured twin rail-gun ---------- */
    function buildTurret() {
        const d = D(), TC = TURRETS[d.eq.turret] || TURRETS.night;
        const base = new T.Group(); base.position.set(0, 0, TURZ); st.scene.add(base);
        Z.tMat = [
            new T.MeshPhysicalMaterial({ color: TC[0], metalness: .8, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
            new T.MeshPhysicalMaterial({ color: TC[1], metalness: .75, roughness: .3, clearcoat: .6, clearcoatRoughness: .18 }),
            new T.MeshPhysicalMaterial({ color: TC[2], metalness: .95, roughness: .18, clearcoat: 1, clearcoatRoughness: .1 })
        ];
        const dark = new T.MeshStandardMaterial({ color: 0x0d0f15, metalness: .7, roughness: .45 });
        const LC = laserCol(false, true);
        Z.neonM = new T.MeshBasicMaterial({ color: new T.Color(LC).multiplyScalar(2), toneMapped: false });
        Z.coilM = new T.MeshBasicMaterial({ color: new T.Color(LC), toneMapped: false });
        const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
        /* hex pad with glowing edge and a hazard ring */
        const pad = cast(new T.Mesh(new T.CylinderGeometry(3.3, 3.5, .28, 6), dark)); pad.position.y = .14; base.add(pad);
        const edge = new T.Mesh(new T.TorusGeometry(3.32, .035, 6, 6), Z.neonM); edge.rotation.x = Math.PI / 2; edge.rotation.z = Math.PI / 6; edge.position.y = .29; base.add(edge);
        const hz = canvasTex(512, 32, (x, w, h) => { x.fillStyle = '#ffc21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; for (let i = -2; i < w / 16; i++) { x.beginPath(); x.moveTo(i * 32, h); x.lineTo(i * 32 + 16, h); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, 0); x.fill(); } });
        hz.wrapS = T.RepeatWrapping; hz.repeat.set(3, 1);
        const hzr = new T.Mesh(new T.RingGeometry(1.75, 2.0, 48, 1), new T.MeshStandardMaterial({ map: hz, roughness: .6, metalness: .1 })); hzr.rotation.x = -Math.PI / 2; hzr.position.y = .285; base.add(hzr);
        /* the gun itself is scaled up so it reads as the hero */
        const gun = new T.Group(); gun.scale.setScalar(1.55); base.add(gun); Z.gun = gun;
        const prof = [[0, 0], [1.25, 0], [1.3, .12], [1.1, .3], [.85, .42], [.72, .9], [.82, 1.0], [.84, 1.12], [0, 1.12]].map((p) => new T.Vector2(p[0], p[1]));
        const ped = cast(new T.Mesh(new T.LatheGeometry(prof, 40), Z.tMat[0])); ped.position.y = .18; gun.add(ped);
        Z.ring = new T.Mesh(new T.TorusGeometry(.92, .035, 8, 48), Z.neonM); Z.ring.rotation.x = Math.PI / 2; Z.ring.position.y = 1.08; gun.add(Z.ring);
        /* cables from pad to the yaw ring */
        [[-1, .3], [1, .5], [.2, -1]].forEach(([a, b]) => { const c = new T.CatmullRomCurve3([new T.Vector3(a * 1.25, .2, b * 1.1), new T.Vector3(a * 1.0, .32, b * .9), new T.Vector3(a * .78, .7, b * .62), new T.Vector3(a * .7, 1.0, b * .55)]); gun.add(new T.Mesh(new T.TubeGeometry(c, 16, .045, 6), dark)); });
        const yaw = new T.Group(); yaw.position.y = 1.32; gun.add(yaw); Z.yaw = yaw;
        const RB = T.RoundedBoxGeometry;
        const hd = cast(new T.Mesh(new RB(1.36, .7, 1.5, 5, .26), Z.tMat[1])); yaw.add(hd);
        const top = cast(new T.Mesh(new RB(.9, .2, .9, 4, .08), Z.tMat[0])); top.position.set(0, .42, .18); yaw.add(top);
        const sensor = new T.Mesh(new T.SphereGeometry(.11, 16, 10), Z.neonM); sensor.position.set(.3, .5, -.1); yaw.add(sensor);
        /* side armour with heat vents */
        [-1, 1].forEach((s) => {
            const a = cast(new T.Mesh(new RB(.26, .62, 1.3, 3, .09), Z.tMat[0])); a.position.set(s * .8, -.02, .08); yaw.add(a);
            for (let k = 0; k < 4; k++) { const v = new T.Mesh(new T.BoxGeometry(.04, .07, .5), dark); v.position.set(s * .94, -.18 + k * .1, .32); yaw.add(v); }
            const st2 = new T.Mesh(new T.BoxGeometry(.02, .05, .9), Z.neonM); st2.position.set(s * .94, .22, .05); yaw.add(st2);
        });
        const eye = new T.Mesh(new RB(.6, .1, .06, 2, .03), Z.neonM); eye.position.set(0, .16, -.76); yaw.add(eye);
        const pitch = new T.Group(); pitch.position.set(0, .02, -.45); yaw.add(pitch); Z.pitch = pitch;
        Z.barrels = []; Z.muzzles = []; Z.coils = [];
        [-.3, .3].forEach((x) => {
            const br = new T.Group(); br.position.x = x; pitch.add(br);
            const sl = cast(new T.Mesh(new RB(.32, .32, .7, 3, .07), Z.tMat[0])); sl.position.z = -.2; br.add(sl);
            const b = cast(new T.Mesh(new T.CylinderGeometry(.07, .085, 1.7, 16), Z.tMat[2])); b.rotation.x = Math.PI / 2; b.position.z = -1.2; br.add(b);
            for (let k = 0; k < 3; k++) { const c = new T.Mesh(new T.TorusGeometry(.1, .025, 8, 20), Z.coilM); c.position.z = -.75 - k * .28; br.add(c); }
            const brake = cast(new T.Mesh(new T.BoxGeometry(.2, .14, .34), Z.tMat[1])); brake.position.z = -2.05; br.add(brake);
            [-1, 1].forEach((s) => { const sl2 = new T.Mesh(new T.BoxGeometry(.21, .03, .05), dark); sl2.position.set(0, s * .04, -2.0); br.add(sl2); });
            const mz = new T.Mesh(new T.TorusGeometry(.07, .02, 8, 20), Z.neonM); mz.position.z = -2.23; br.add(mz);
            const tip = new T.Object3D(); tip.position.z = -2.3; br.add(tip);
            const fl = bbP(glowMat(LC, 0), .1); fl.body = tip; fl.local = new T.Vector3(); tip.userData.fl = fl;
            Z.barrels.push(br); Z.muzzles.push(tip);
        });
        bake(base, (o) => o === yaw); bake(yaw, (o) => o === pitch); Z.barrels.forEach((br) => bake(br));
        Z.turret = base; Z.yawS = G3.spring(0, 'snappy'); Z.pitchS = G3.spring(0, 'snappy'); Z.rcS = [G3.spring(0, 'bouncy'), G3.spring(0, 'bouncy')]; Z.barrel = 0;
    }
    function laserCol(big, raw) { const k = D().eq.laser; if (k === 'rainbow') return raw ? '#ff2e88' : pick(RAINBOW); return (LASERS[k] || LASERS.cyan)[big ? 1 : 0]; }
    function applyLooks() {
        if (!Z) return; const d = D(), TC = TURRETS[d.eq.turret] || TURRETS.night;
        Z.tMat.forEach((m, i) => m.color.set(TC[i])); Z.neonM.color.set(laserCol(false, true)).multiplyScalar(2); Z.coilM.color.set(laserCol(false, true));
        Z.muzzles.forEach((m) => m.userData.fl.material.color.set(laserCol(false, true)));
    }

    /* ---------- core shield: fresnel dome with hex cells and hit ripples ---------- */
    function buildShield() {
        Z.hits = [new T.Vector4(0, -99, 0, -99), new T.Vector4(0, -99, 0, -99), new T.Vector4(0, -99, 0, -99), new T.Vector4(0, -99, 0, -99)]; Z.hitI = 0;
        Z.shU = { uT: Z.U.time, uHit: { value: Z.hits }, uC: { value: new T.Color(0x2ef2ff) }, uR: { value: new T.Color(0xff3b4e) }, uHP: { value: 1 }, uWall: { value: 0 }, uPulse: { value: 0 } };
        const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: Z.shU,
            vertexShader: 'varying vec3 vW;varying vec3 vN;varying vec3 vP;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
            fragmentShader: [
                'uniform float uT;uniform vec4 uHit[4];uniform vec3 uC;uniform vec3 uR;uniform float uHP;uniform float uWall;uniform float uPulse;varying vec3 vW;varying vec3 vN;varying vec3 vP;',
                'void main(){vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-abs(dot(normalize(vN),V)),2.6);',
                'vec2 h=vec2(atan(vP.z,vP.x)*6.,vP.y*2.4);h.x+=mod(floor(h.y),2.)*.5;vec2 f=abs(fract(h)-.5);float cell=smoothstep(.44,.5,max(f.x,f.y));float fill=1.-smoothstep(.3,.44,max(f.x,f.y));',
                'float rip=0.;float hc=0.;for(int i=0;i<4;i++){float a=uT-uHit[i].w;if(a>0.&&a<1.8){float d=distance(vW,uHit[i].xyz);rip+=exp(-pow((d-a*6.)*1.4,2.))*exp(-a*1.8)+exp(-d*1.)*exp(-a*5.)*2.;hc+=exp(-d*.55)*exp(-a*3.)*(.6+.4*sin(a*40.));}}',
                'float scan=smoothstep(.035,0.,abs(fract(vP.y*.2-uT*.3)-.5));',
                'float base=.01+.018*uHP+uWall*.08;vec3 c=mix(uR,uC,clamp(uHP*1.4,0.,1.));',
                'vec3 col=c*(fr*fr*(.75+uWall*.5)+cell*(.012+fr*.1)+base+scan*.02)+mix(c,uR,.7)*(rip*1.6+hc*fill*1.2)+uC*uPulse*(fr+.12+cell*.4);',
                'gl_FragColor=vec4(col,1.);}'
            ].join('\n') });
        const dome = new T.Mesh(new T.SphereGeometry(SH_R, 64, 32, 0, TAU, 0, Math.PI / 2), m); dome.position.set(0, 0, TURZ); dome.renderOrder = 5; st.scene.add(dome); Z.dome = dome;
    }
    function shieldHit(p) { const h = Z.hits[Z.hitI++ % 4]; h.set(p.x, p.y, p.z, Z.U.time.value); }

    /* ---------- effect pools (no allocation during play) ---------- */
    function buildPools() {
        /* laser beams: camera-facing ribbons with a white-hot core and a wide soft glow */
        const bg = new T.PlaneGeometry(1, 1); bg.translate(0, .5, 0);
        for (let i = 0; i < 20; i++) {
            const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, toneMapped: false, uniforms: { uC: { value: new T.Color(0x2ef2ff) }, uO: { value: 0 } },
                vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader: 'uniform vec3 uC;uniform float uO;varying vec2 vU;void main(){float x=abs(vU.x*2.-1.);float g=pow(1.-x,2.2);float c=pow(1.-x,14.);float tip=smoothstep(0.,.04,vU.y)*smoothstep(1.,.9,vU.y);gl_FragColor=vec4((uC*g*1.6+vec3(1.)*c*3.)*uO*tip,1.);}' });
            const me = new T.Mesh(bg, m); me.visible = false; me.frustumCulled = false; me.matrixAutoUpdate = false; me.renderOrder = 8; st.scene.add(me);
            Z.beams.push({ m: me, u: m.uniforms, t: 0, life: .09, w: .5, a: new T.Vector3(), b: new T.Vector3() });
        }
        /* chain lightning bolts for overdrive */
        for (let i = 0; i < 10; i++) {
            const pos = new Float32Array(16 * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
            const l = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(0xbfefff).multiplyScalar(3), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
            l.visible = false; l.frustumCulled = false; st.scene.add(l); Z.bolts.push({ l, pos, t: 0, life: .35, a: new T.Vector3(), b: new T.Vector3() });
        }
        /* sparks: glowing points plus streak lines stretched along their velocity */
        const N = Z.tier === 'low' ? 300 : 900, pos = new Float32Array(N * 3).fill(-999), col = new Float32Array(N * 3);
        const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
        const pm = new T.PointsMaterial({ size: .3, map: Z.glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, sizeAttenuation: true });
        const pts = new T.Points(pg, pm); pts.frustumCulled = false; st.scene.add(pts);
        const lpos = new Float32Array(N * 6).fill(-999), lcol = new Float32Array(N * 6), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lpos, 3)); lg.setAttribute('color', new T.BufferAttribute(lcol, 3));
        const ls = new T.LineSegments(lg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); ls.frustumCulled = false; st.scene.add(ls);
        Z.spark = { N, pos, col, geo: pg, lpos, lcol, lgeo: lg, v: new Float32Array(N * 3), life: new Float32Array(N), max: new Float32Array(N), bc: new Float32Array(N * 3), next: 0, alive: 0 };
        /* debris: hull chunks with hot glowing edges that cool down */
        const DN = Z.tier === 'low' ? 40 : 120, dg = new T.RoundedBoxGeometry(.34, .1, .24, 1, .03);
        const dm = new T.MeshStandardMaterial({ color: 0xffffff, metalness: .8, roughness: .35 });
        dm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'vec3 heat=vec3(0.);\n#ifdef USE_COLOR\nheat=vColor.rgb;\n#endif\ndiffuseColor.rgb=vec3(.1,.11,.13);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=heat*heat*5.;'); };
        const di = new T.InstancedMesh(dg, dm, DN); di.frustumCulled = false; di.castShadow = true;
        const z0 = new T.Matrix4().makeScale(0, 0, 0), c0 = new T.Color(0, 0, 0); for (let i = 0; i < DN; i++) { di.setMatrixAt(i, z0); di.setColorAt(i, c0); } st.scene.add(di);
        Z.deb = { N: DN, im: di, P: Array.from({ length: DN }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, wr: 0, life: 0, max: 1, s: 1 })), next: 0, alive: 0, e: new T.Euler(), c: new T.Color() };
        /* fire, flash and smoke sprites */
        for (let i = 0; i < 56; i++) { const sp = bbP(glowMat(0xffffff, 0), 1, 1, 1, true); sp.visible = false; Z.fire.push({ sp, t: 0, life: .5, s: 1, k: 'fire', c0: new T.Color(), r0: 0 }); }
        for (let i = 0; i < 48; i++) { const sp = bbP(glowMat(0x2a2630, 0), 1, 1, 2, true, true); sp.visible = false; Z.smoke.push({ sp, t: 0, life: 1.2, s: 1, vy: 1 }); }
        const rg = new T.RingGeometry(.7, 1, 64);
        for (let i = 0; i < 10; i++) { const m = bbP(glowMat(0xffffff, 0), 1, 1, 3, false); m.visible = false; Z.rings.push({ m, t: 0, life: .6, s: 3 }); }
        /* lock reticle */
        const rt = canvasTex(256, 256, (x, w) => { x.strokeStyle = '#fff'; x.lineWidth = 10; x.lineCap = 'round'; const a = 30, b = w - 30, L = 54; [[a, a, 1, 1], [b, a, -1, 1], [a, b, 1, -1], [b, b, -1, -1]].forEach(([px, py, sx, sy]) => { x.beginPath(); x.moveTo(px, py + sy * L); x.lineTo(px, py); x.lineTo(px + sx * L, py); x.stroke(); }); x.lineWidth = 4; x.beginPath(); x.arc(w / 2, w / 2, 14, 0, TAU); x.stroke(); });
        Z.ret = new T.Sprite(new T.SpriteMaterial({ map: rt, color: 0xffffff, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); Z.ret.renderOrder = 9; Z.ret.visible = false; st.scene.add(Z.ret);
        Z.retS = G3.spring(0, 'bouncy');
    }
    function sparks(p, color, n, sp) {
        const S2 = Z.spark, c = Z.tmpC || (Z.tmpC = new T.Color()); c.set(color); if (G3.REDUCED) n = Math.ceil(n / 3); if (Z.tier === 'low') n = Math.ceil(n * .5);
        for (let k = 0; k < n; k++) {
            const i = S2.next; S2.next = (S2.next + 1) % S2.N;
            const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - u * u), s = (sp || 6) * (.3 + Math.random() * .9);
            S2.pos[i * 3] = p.x; S2.pos[i * 3 + 1] = p.y; S2.pos[i * 3 + 2] = p.z;
            S2.v[i * 3] = r * Math.cos(a) * s; S2.v[i * 3 + 1] = u * s + s * .3; S2.v[i * 3 + 2] = r * Math.sin(a) * s;
            const m = Math.random() < .4 ? 1 : 0; S2.bc[i * 3] = m ? 1.6 : c.r * 1.4; S2.bc[i * 3 + 1] = m ? 1.2 : c.g * 1.4; S2.bc[i * 3 + 2] = m ? .7 : c.b * 1.4;
            S2.life[i] = S2.max[i] = .5 + Math.random() * .8;
        }
    }
    function debris(p, n, sp, sc) {
        const B = Z.deb; if (G3.REDUCED) n = Math.ceil(n / 3);
        for (let k = 0; k < n; k++) { const P = B.P[B.next]; B.next = (B.next + 1) % B.N; const a = Math.random() * TAU, s = (sp || 5) * (.4 + Math.random() * .8), l = 2.4 + Math.random(); Object.assign(P, { x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * s, vy: rnd(1, 7), vz: Math.sin(a) * s, rx: rnd(0, 6), ry: rnd(0, 6), wr: rnd(6, 16), life: l, max: l, s: rnd(.6, 1.7) * (sc || 1) }); }
    }
    /* kinds: 'flash' white core (very short), 'fire' growing fireball that cools from orange to red */
    function fireball(p, size, col, kind, life, delay) {
        for (const f of Z.fire) if (!f.sp.visible) {
            f.sp.visible = true; f.sp.position.copy(p); f.t = -(delay || 0); f.sp.material.opacity = 0; f.k = kind || 'fire'; f.s = size; f.life = life || (f.k === 'flash' ? .09 : .55 + size * .02);
            f.c0.set(col || 0xffb46a); f.sp.material.color.copy(f.c0); f.sp.material.rotation = Math.random() * TAU; f.r0 = rnd(-1.5, 1.5); return;
        }
    }
    function smoke(p, size, n, dark) {
        for (let k = 0; k < n; k++) for (const s of Z.smoke) if (!s.sp.visible) { s.sp.visible = true; s.sp.position.set(p.x + rnd(-.5, .5) * size * .3, p.y + rnd(-.3, .3), p.z + rnd(-.5, .5) * size * .3); s.t = -.14 - k * .05; s.life = 1.0 + Math.random() * .5; s.s = size * rnd(.7, 1.2); s.vy = rnd(.8, 1.8); s.sp.material.color.set(dark === false ? 0x8a8c96 : 0x2a2630); s.sp.material.rotation = Math.random() * TAU; break; }
    }
    function ring(p, col, size, life) { for (const r of Z.rings) if (!r.m.visible) { r.m.visible = true; r.m.position.copy(p); r.t = 0; r.s = size; r.life = life || .6; r.m.material.color.set(col).multiplyScalar(2); return; } }
    function explode(p, col, big, noStop) {
        /* sized in screen pixels: at least 140 px on phone and 220 px on tablet, whatever the distance */
        const dd = p.distanceTo(st.camera.position), upp = 2 * dd * (Z.tanH || .6) / Math.max(1, st.h), R0 = Math.max((big ? 8 : 3.6) * (Z.dScale || 1), (Z.port ? 140 : 220) * (big ? 1.6 : 1) * upp * .5);
        fireball(p, R0 * 2.6, '#ffffff', 'flash', .07);
        const C3 = ['#fff3c8', '#ffb050', '#ff7a30', '#ffd080', '#ff5a28', '#ffa040', '#ffe6a0'], n = big ? 7 : 6;
        for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.4, .4), o = Z.tmp3.set(p.x + Math.cos(a) * R0 * rnd(.2, .5), p.y + rnd(-.2, .5) * R0, p.z + Math.sin(a) * R0 * rnd(.2, .5)); fireball(o, R0 * rnd(1.0, 1.5), C3[i], 'fire', rnd(.32, .46), i * .018); }
        fireball(p, R0 * 1.3, '#fff8e0', 'fire', .22);
        smoke(p, R0 * 1.5, big ? 8 : 5);
        ring(p, col, R0 * 2.8, .22);
        sparks(p, col, big ? 70 : 30, (big ? 12 : 8) * R0 / 3.6); sparks(p, '#ffd9a0', big ? 40 : 18, (big ? 7 : 5) * R0 / 3.6);
        debris(p, big ? 18 : 10, (big ? 9 : 6) * R0 / 3.6, clamp(R0 / 3.6, 1, 3));
        Z.flash.position.copy(p); Z.flash.color.set(big ? '#ff9a6a' : '#ffb070'); Z.flashPk = big ? 1300 : 650; Z.flashT = 0;
        st.shake(big ? .7 : .32); boomS(big); G3.buzz(big ? 40 : 14);
        if (!noStop) Z.hitStop = Math.max(Z.hitStop, big ? .12 : .05);
        if (UI.wf) { UI.wf.classList.remove('on'); void UI.wf.offsetWidth; UI.wf.classList.add('on'); }
    }
    function beam(from, to, col, big) {
        let b = Z.beams.find((x) => !x.m.visible) || Z.beams[0];
        if (from.distanceTo(to) < .01) return;
        b.a.copy(from); b.b.copy(to); b.w = big ? .8 : .5; b.life = big ? .2 : .09; b.t = 0; b.u.uC.value.set(col); b.u.uO.value = 1; b.m.visible = true; placeBeam(b, 1);
    }
    function placeBeam(b, r) {
        const d = Z.tmp3.subVectors(b.b, b.a), L = d.length(); d.multiplyScalar(1 / L);
        const v = Z.tmp.subVectors(st.camera.position, b.a), x = Z.tmp2.crossVectors(d, v).normalize(), z = v.crossVectors(x, d).normalize();
        const w = b.w * (.4 + .6 * r);
        Z.m4.makeBasis(x.multiplyScalar(w), d.multiplyScalar(L), z); Z.m4.setPosition(b.a); b.m.matrix.copy(Z.m4); b.m.matrixWorldNeedsUpdate = true;
    }
    function bolt(a, b) {
        const B = Z.bolts.find((x) => !x.l.visible); if (!B) return;
        B.a.copy(a); B.b.copy(b); B.t = 0; B.l.visible = true; B.l.material.opacity = 1; jag(B);
    }
    function jag(B) {
        const n = 16, L = B.a.distanceTo(B.b);
        for (let i = 0; i < n; i++) { const t = i / (n - 1), j = i && i < n - 1 ? L * .06 : 0; B.pos[i * 3] = lerp(B.a.x, B.b.x, t) + rnd(-j, j); B.pos[i * 3 + 1] = lerp(B.a.y, B.b.y, t) + rnd(-j, j); B.pos[i * 3 + 2] = lerp(B.a.z, B.b.z, t) + rnd(-j, j); }
        B.l.geometry.attributes.position.needsUpdate = true;
    }

    /* ---------- drones: hard-surface models built once, cloned per spawn ---------- */
    function buildDroneTemplates() {
        const RB = T.RoundedBoxGeometry, TPL = {};
        /* one vertex-coloured material per role so each drone is a handful of draw calls: hull (+glass, dark parts), emissive, rotors, light cone */
        const glass = 'glass', dark = 'dark';
        const rt = canvasTex(128, 128, (x, w) => { x.translate(w / 2, w / 2); for (let i = 0; i < 2; i++) { x.rotate(Math.PI / 2 * i); const g = x.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(230,240,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-60, -8, 120, 16); } const r = x.createRadialGradient(0, 0, 10, 0, 0, 62); r.addColorStop(0, 'rgba(190,215,255,.35)'); r.addColorStop(.85, 'rgba(190,215,255,.18)'); r.addColorStop(1, 'rgba(190,215,255,0)'); x.fillStyle = r; x.beginPath(); x.arc(0, 0, 62, 0, TAU); x.fill(); });
        rt.center.set(.5, .5); Z.own.push(rt); Z.rotT = rt;
        const blur = Z.rotM = new T.MeshBasicMaterial({ map: rt, transparent: true, opacity: .75, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false });
        const EM = Z.emV = new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false, fog: false });
        const navR = 'navR', navG = 'navG';
        const gNavR = 0xff2a3a, gNavG = 0x3aff7a;
        const COL = { glass: 0x0a0d16, dark: 0x181b24, navR: new T.Color(0xff2a3a).multiplyScalar(2), navG: new T.Color(0x3aff7a).multiplyScalar(2) };
        const G = { hull: new RB(1.0, .34, 1.2, 3, .12), arm: new RB(.86, .08, .13, 2, .035), duct: new T.TorusGeometry(.33, .05, 8, 28), hub: new T.CylinderGeometry(.06, .06, .1, 10), bl: new T.BoxGeometry(.6, .014, .07), disc: new T.CircleGeometry(.31, 24), canopy: new T.SphereGeometry(.3, 24, 16), nav: new T.SphereGeometry(.035, 8, 6), eye: new T.SphereGeometry(.07, 12, 8), core: new T.CylinderGeometry(.16, .2, .08, 20), stripe: new T.BoxGeometry(.03, .04, .9), pod: new RB(.72, .42, .72, 3, .08), strap: new T.BoxGeometry(.76, .05, .06), plate: new T.OctahedronGeometry(.28, 0), spike: new T.ConeGeometry(.07, .4, 8) };
        Z.droneGeo = G;
        Object.keys(KIND).forEach((kind) => {
            const K = KIND[kind], g = new T.Group(), body = new T.Group(); body.name = 'body'; g.add(body); const sc = K.s * DSZ; body.scale.set(sc, sc * 1.3, sc);
            const hullC = kind === 'bomber' ? 0x3a1218 : kind === 'carrier' ? 0x3a3326 : kind === 'boss' ? 0x2a1030 : 0x262b36;
            const hull = rimMat(new T.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: .8, roughness: .28, clearcoat: 1, clearcoatRoughness: .14, emissive: 0xffffff, emissiveIntensity: 0, fog: false })); hull.userData.hull = 1;
            const em = 'em', gEm = new T.Color(K.col).getHex(); COL.em = new T.Color(K.col).multiplyScalar(3); COL.hull = hullC;
            body.userData.glows = [];
            const add = (geo, mat, p, r, s, name) => { let m; if (typeof mat === 'string') { m = new T.Mesh(geo, mat === 'em' || mat === 'navR' || mat === 'navG' ? EM : hull); m.userData.vc = new T.Color(COL[mat]); } else { m = new T.Mesh(geo, mat); if (mat === hull) m.userData.vc = new T.Color(hullC); } if (p) m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]); if (s) m.scale.set(s[0], s[1], s[2]); if (name) m.name = name; body.add(m); return m; };
            const glow = (col, p, s, name, op) => { body.userData.glows.push({ c: col, p, s, n: name || '', o: op || .95 }); };
            if (kind === 'bomber') {
                const sh = new T.Shape(); sh.moveTo(0, -.95); sh.lineTo(.85, .55); sh.lineTo(.3, .42); sh.lineTo(0, .62); sh.lineTo(-.3, .42); sh.lineTo(-.85, .55); sh.closePath();
                const wg = new T.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2 }); wg.rotateX(Math.PI / 2); wg.translate(0, .1, 0); G.wing = wg;
                const w = add(wg, hull); w.castShadow = true;
                add(G.canopy, glass, [0, .12, -.25], null, [.7, .45, 1.5]);
                [-1, 1].forEach((s) => { add(G.hub, dark, [s * .28, .02, .5], [Math.PI / 2, 0, 0], [2.2, 2.4, 2.2]); add(G.eye, em, [s * .28, .02, .64], null, [1.2, 1.2, .6], 'jet'); glow(gEm, [s * .28, .02, .72], .9, 'jetg'); });
                add(G.stripe, em, [.5, .2, .2], [0, -.55, 0], [1, 1, .5]); add(G.stripe, em, [-.5, .2, .2], [0, .55, 0], [1, 1, .5]);
                add(G.nav, navR, [-.84, .12, .55], null, null, 'nav'); add(G.nav, navG, [.84, .12, .55], null, null, 'nav');
                glow(gNavR, [-.84, .12, .55], .35, 'navg'); glow(gNavG, [.84, .12, .55], .35, 'navg');
                add(G.eye, em, [0, .1, -.85], null, null, 'eye'); glow(gEm, [0, .1, -.9], .8, 'eyeg');
                add(G.hub, dark, [0, -.16, .05], [Math.PI / 2, 0, 0], [2.6, 5, 2.6]); add(G.spike, em, [0, -.16, -.32], [-Math.PI / 2, 0, 0], [.9, .6, .9]);
            } else {
                const h = add(G.hull, hull); h.castShadow = true;
                add(G.canopy, glass, [0, .12, -.28], null, [1, .5, 1.1]);
                add(G.stripe, em, [.505, 0, 0]); add(G.stripe, em, [-.505, 0, 0]);
                [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], j) => {
                    add(G.arm, dark, [a * .52, .05, b * .52], [0, a * b * Math.PI / 4 * -1, 0]);
                    add(G.duct, dark, [a * .86, .08, b * .86], [Math.PI / 2, 0, 0]);
                    add(G.hub, dark, [a * .86, .08, b * .86]);
                    const dsc = new T.Mesh(G.disc, blur); dsc.rotation.x = -Math.PI / 2; dsc.position.set(a * .86, .13, b * .86); body.add(dsc);
                    const nm = a < 0 ? navR : navG; add(G.nav, nm, [a * 1.2, .08, b * .86], null, null, 'nav'); glow(a < 0 ? gNavR : gNavG, [a * 1.2, .08, b * .86], .32, 'navg');
                });
                add(G.core, em, [0, -.19, 0], null, null, 'core'); glow(gEm, [0, -.26, 0], 1.1, 'coreg');
                add(G.eye, em, [0, .02, -.61], null, [1.4, .8, .6], 'eye'); glow(gEm, [0, .02, -.66], .7, 'eyeg');
                if (kind === 'carrier') { COL.pod = 0x7a6440; add(G.pod, 'pod', [0, -.45, 0]); [-1, 1].forEach((s2) => add(G.pod, 'pod', [s2 * .9, -.3, 0], null, [.45, .6, 1.1])); add(G.strap, dark, [0, -.45, .2]); add(G.strap, dark, [0, -.45, -.2]); }
                if (kind === 'boss') {
                    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const pl = add(G.plate, new T.MeshPhysicalMaterial({ color: 0xff2e88, emissive: 0xff2e88, emissiveIntensity: .5, metalness: .8, roughness: .25, clearcoat: 1 }), [Math.cos(a) * .95, .1, Math.sin(a) * .95], null, null, 'plate' + i); pl.castShadow = true; }
                    [[-.35, -.6], [.35, -.6]].forEach(([x, z]) => add(G.spike, dark, [x, 0, z], [-Math.PI / 2, 0, 0]));
                }
            }
            /* underglow strip, a soft light cone toward the road and an engine glow */
            add(new T.TorusGeometry(kind === 'bomber' ? .5 : .66, .028, 6, 40), em, [0, kind === 'bomber' ? .02 : -.1, 0], [Math.PI / 2, 0, 0]);
            const cm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uC: { value: new T.Color(K.col) } },
                vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader: 'uniform vec3 uC;varying vec2 vU;void main(){gl_FragColor=vec4(uC*pow(vU.y,2.2)*.32,1.);}' });
            if (Z.tier !== 'low') { const cone = new T.Mesh(Z.coneG || (Z.coneG = (() => { const c = new T.CylinderGeometry(.18, 1.2, 3.2, 20, 1, true); c.translate(0, -1.6, 0); return c; })()), cm); cone.position.y = -.2; body.add(cone); }
            glow(gEm, [0, .02, .75], .8, 'jetg'); glow(gEm, [0, 0, 0], kind === 'boss' ? 4.2 : 3.2, 'halo', .5);
            bake(body, (o) => /^plate/.test(o.name));
            TPL[kind] = g;
        });
        Z.TPL = TPL;
    }

    function droneGlows(body) {
        const out = []; for (const q of body.userData.glows || []) { const o = bbP(glowMat(q.c, q.o), q.s, q.s, 0, false); o.body = body; o.local = new T.Vector3(q.p[0], q.p[1], q.p[2]); o.name = q.n; o.userData.s0 = q.s; out.push(o); }
        return out;
    }
    /* ---------- word labels: crisp canvas sprites sized to the screen ---------- */
    function drawLabel(dr) {
        const x = dr.cx, w = dr.cv.width, h = dr.cv.height, u = w / 512; x.clearRect(0, 0, w, h);
        const a = dr.ans, ty = dr.typed, lock = S.lock === dr, K = KIND[dr.kind], tr = S.modeK === 'tr', ls = S.modeK === 'listen', bad = dr.err > 0;
        const reveal = tr ? (S.perk.hint ? 1 : 0) + (dr.k > .5 ? 1 : 0) : ls ? 1 : a.length;
        const pad = 16 * u, rad = 24 * u, bc = bad ? '#ff3b4e' : lock ? '#ffffff' : K.col;
        x.save(); x.shadowColor = bc; x.shadowBlur = (lock || bad ? 26 : 10) * u; rr(x, pad, pad, w - pad * 2, h - pad * 2, rad);
        x.fillStyle = bad ? 'rgba(60,6,16,.94)' : lock ? 'rgba(20,10,40,.95)' : 'rgba(5,9,20,.8)'; x.fill(); x.restore();
        const g = x.createLinearGradient(0, pad, 0, h - pad); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.04)');
        rr(x, pad, pad, w - pad * 2, h - pad * 2, rad); x.fillStyle = g; x.fill();
        x.lineWidth = (lock || bad ? 5 : 2.5) * u; x.strokeStyle = bc; x.globalAlpha = lock || bad ? 1 : .8; x.stroke(); x.globalAlpha = 1;
        x.fillStyle = K.col; rr(x, w / 2 - 30 * u, pad - 3 * u, 60 * u, 6 * u, 3 * u); x.fill();
        let y = h / 2 + 2 * u;
        x.textAlign = 'center'; x.textBaseline = 'middle';
        if (tr) { let fs = h * .25; x.font = '700 ' + (fs | 0) + 'px ' + DISP; const tw = x.measureText(dr.uz).width; if (tw > w - 70 * u) { fs *= (w - 70 * u) / tw; x.font = '700 ' + (fs | 0) + 'px ' + DISP; } x.fillStyle = lock ? '#fff' : 'rgba(255,255,255,.9)'; x.fillText(dr.uz, w / 2, h * .34); y = h * .69; }
        else if (ls) { x.fillStyle = K.col; x.beginPath(); const cx0 = 46 * u, cy0 = h / 2, q = u; x.moveTo(cx0 - 12 * q, cy0 - 7 * q); x.lineTo(cx0 - 4 * q, cy0 - 7 * q); x.lineTo(cx0 + 6 * q, cy0 - 15 * q); x.lineTo(cx0 + 6 * q, cy0 + 15 * q); x.lineTo(cx0 - 4 * q, cy0 + 7 * q); x.lineTo(cx0 - 12 * q, cy0 + 7 * q); x.closePath(); x.fill(); }
        const ch = [...a]; let fs = tr ? h * .3 : h * .46; x.font = '800 ' + (fs | 0) + 'px ' + MONO; let cw = x.measureText('M').width * 1.02;
        const max = w - (ls ? 110 : 56) * u; if (cw * ch.length > max) { fs *= max / (cw * ch.length); x.font = '800 ' + (fs | 0) + 'px ' + MONO; cw = x.measureText('M').width * 1.02; }
        let cx = (w - cw * ch.length) / 2 + cw / 2;
        ch.forEach((c, i) => {
            if (c === ' ') { cx += cw; return; }
            const typed = i < ty, hid = !typed && i >= reveal && (tr || ls);
            if (hid) { x.fillStyle = 'rgba(255,255,255,.5)'; rr(x, cx - cw * .36, y + fs * .2, cw * .72, Math.max(3 * u, fs * .09), 2 * u); x.fill(); }
            else { x.save(); if (typed) { x.shadowColor = '#5ef0c3'; x.shadowBlur = 14 * u; x.fillStyle = '#6dffd0'; } else x.fillStyle = (tr || ls) && i < reveal ? '#ffc457' : lock ? '#ffffff' : 'rgba(255,255,255,.88)'; x.fillText(c, cx, y); x.restore(); }
            if (lock && i === ty) { x.fillStyle = K.col; rr(x, cx - cw * .4, y + fs * .38, cw * .8, Math.max(3 * u, fs * .08), 2 * u); x.fill(); }
            cx += cw;
        });
        if (dr.kind === 'boss') { x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '700 ' + (h * .12 | 0) + 'px ' + DISP; x.textAlign = 'right'; x.fillText((dr.plates.length - dr.plate) + ' plates', w - pad - 16 * u, h - pad - 14 * u); }
        dr.tex.needsUpdate = true;
    }

    /* ====================================================================
       GAME LOGIC (kept from the old game)
       ==================================================================== */
    function myWord(fn, kind) { try { if (W.LRMY && LRMY.on && LRMY.on() && LRMY[fn]) { const r = LRMY[fn](S, kind); if (r) return r; } } catch (e) { } return null; }
    function wordFor(kind) {
        const my = myWord('neon', kind); if (my && my.ans) return my;
        const w = S.wave, used = new Set(S.drones.map((d) => d.ans[0])), free = (a) => !used.has(a[0]) && !S.drones.some((d) => d.ans === a);
        if (S.modeK === 'tr') {
            const tiers = w <= 3 ? [0] : w <= 6 ? [0, 1] : [0, 1, 1, 2], pool = VOC[pick(tiers)].filter((v) => kind === 'scout' || kind === 'bomber' ? v.en.length <= 7 : v.en.length >= 5);
            for (let i = 0; i < 40; i++) { const v = pick(pool.length ? pool : VOC[0]); if (free(v.en) && !S.usedW[v.en]) { S.usedW[v.en] = 1; return { ans: v.en, uz: v.uz }; } }
            for (let i = 0; i < 40; i++) { const v = pick(VOC[0]); if (free(v.en)) return { ans: v.en, uz: v.uz }; }
            return null;
        }
        const P = kind === 'boss' ? NW.phr : kind === 'carrier' ? (w <= 4 ? NW.w7 : NW.long) : kind === 'bomber' ? NW.easy.filter((x) => x.length <= 5) : w <= 2 ? NW.easy : w <= 5 ? NW.norm : NW.norm.concat(NW.w7);
        for (let i = 0; i < 50; i++) { const a = pick(P); if (free(a)) return { ans: a }; }
        return null;
    }
    function bossWords() {
        const my = myWord('boss'); if (my && my.length) return my;
        if (S.modeK === 'tr') return shuffle(VOC[Math.min(2, Math.floor(S.wave / 5))]).slice(0, 3).map((v) => ({ ans: v.en, uz: v.uz }));
        return [{ ans: pick(NW.phr) }, { ans: pick(NW.long) }, { ans: pick(NW.phr) }];
    }
    function spawn(kind) {
        const Wd = kind === 'boss' ? null : wordFor(kind); if (kind !== 'boss' && !Wd) return false;
        const K = KIND[kind], side = Math.random() < .5 ? -1 : 1, g = Z.TPL[kind].clone(true); let hullM = null;
        g.traverse((o) => { if (o.isMesh && o.material && o.material.userData && o.material.userData.hull) { if (!hullM) { hullM = rimMat(o.material.clone()); hullM.userData.hull = 1; safeMat(hullM); } o.material = hullM; } });
        const dr = { id: ++S.id, kind, g, body: g.getObjectByName('body'), rot: [], navs: [], eyes: [], plates: null, ans: kind === 'boss' ? '' : Wd.ans, uz: Wd ? (Wd.uz || '') : '', typed: 0, err: 0, miss: 0, k: 0, ph: rnd(0, TAU), hitT: 0, dead: false, hull: hullM };
        dr.glows = droneGlows(dr.body); dr.glows.forEach((o) => { if (o.name === 'navg') dr.navs.push(o); else if (o.name === 'eyeg' || o.name === 'jetg' || o.name === 'coreg' || o.name === 'halo') dr.eyes.push(o); }); dr.mk = 1;
        const tx = rnd(-.85, .85), ty = rnd(.3, .62), tz = -1, il = 1 / Math.hypot(tx, ty, tz);
        dr.p0 = kind === 'boss' ? [0, 24, -130] : [side * rnd(5, 24), rnd(7, 22), rnd(-120, -92)]; const pOld = dr.p0.slice(); if (kind !== 'boss') { dr.p0[2] -= 55; dr.p0[1] += 10; }
        const RR = SH_R + .9; dr.p1 = [tx * il * RR, ty * il * RR, TURZ + tz * il * RR];
        if (kind === 'boss') { dr.p1 = [0, SH_R * 1.2, TURZ - SH_R * 1.3]; dr.plates = bossWords(); dr.plate = 0; dr.ans = dr.plates[0].ans; dr.uz = dr.plates[0].uz || ''; dr.pl = [0, 1, 2].map((i) => g.getObjectByName('plate' + i)); }
        const len = Math.hypot(dr.p1[0] - pOld[0], dr.p1[1] - pOld[1], dr.p1[2] - pOld[2]), base = (S.modeK === 'tr' ? 6.2 : 7.2) + S.wave * .55, sl = Math.pow(.88, S.perk.slow || 0);
        dr.dur = len / (Math.min(base, 15) * K.v * sl) * (S.modeK === 'listen' ? 1.25 : 1) * (kind === 'carrier' ? 1 + dr.ans.length * .03 : 1);
        const cvW = Math.max(256, Math.min(1024, Math.round(Z.labPx * (kind === 'boss' ? 1.35 : 1) * 1.2 * Math.min(2.5, W.devicePixelRatio || 1))));
        dr.cv = Dc.createElement('canvas'); dr.cv.width = cvW; dr.cv.height = Math.round(cvW * (S.modeK === 'tr' ? .38 : .27)); dr.cx = dr.cv.getContext('2d');
        dr.tex = new T.CanvasTexture(dr.cv); dr.tex.colorSpace = T.SRGBColorSpace; dr.tex.anisotropy = 8; dr.tex.generateMipmaps = false; dr.tex.minFilter = T.LinearFilter;
        dr.lab = new T.Sprite(new T.SpriteMaterial({ map: dr.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
        dr.lab.center.set(.5, 0); dr.lab.renderOrder = 10 + (dr.id % 50); g.add(dr.lab);
        const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)); dr.lead = new T.Line(lg, new T.LineBasicMaterial({ color: K.col, transparent: true, opacity: .5, depthTest: false, depthWrite: false, toneMapped: false })); dr.lead.renderOrder = 9; dr.lead.frustumCulled = false; g.add(dr.lead);
        dr.labW = kind === 'boss' ? 6.2 : 4.1; dr.labA = dr.cv.height / dr.cv.width; dr.labY = (kind === 'boss' ? 2.2 : .85) * DSZ * K.s;
        drawLabel(dr); g.position.set(dr.p0[0], dr.p0[1], dr.p0[2]); g.scale.setScalar(.01); dr.grow = 0; st.scene.add(g); S.drones.push(dr);
        if (S.modeK === 'listen') speak(dr.ans);
        if (kind === 'boss') { banner('SENTINEL INBOUND', 'Destroy its three armour plates', true); boomS(true); }
        return true;
    }
    function freeDrone(dr) {
        st.scene.remove(dr.g); bbDrop(dr.glows); dr.tex.dispose(); dr.lab.material.dispose(); if (dr.hull) dr.hull.dispose(); if (dr.lead) { dr.lead.geometry.dispose(); dr.lead.material.dispose(); }
        const i = S.drones.indexOf(dr); if (i >= 0) S.drones.splice(i, 1); if (S.lock === dr) S.lock = null;
    }
    function shoot(dr, big) {
        const i = Z.barrel = 1 - Z.barrel, m = Z.muzzles[i];
        m.getWorldPosition(Z.tmp); dr.body.getWorldPosition(Z.tmp2);
        beam(Z.tmp, Z.tmp2, laserCol(big), big); Z.rcS[i].set(big ? .2 : .13).to(0);
        const fl = m.userData.fl; fl.material.opacity = 1; fl.scale.setScalar(big ? 2.4 : 1.5);
        sparks(Z.tmp2, laserCol(false), big ? 14 : 5, big ? 6 : 3.5); zap(big);
        Z.aimAt = dr; dr.hitT = .1;
    }

    function typeChar(ch) {
        if (S.mode !== 'play') return true; ch = String(ch).toLowerCase(); if (ch === ' ') return true; if (!/^[a-z']$/.test(ch)) return true;
        let dr = S.lock;
        if (!dr) {
            const c = S.drones.filter((d) => !d.dead && d.ans[d.typed] === ch).sort((a, b) => b.k - a.k); dr = c[0];
            if (!dr) { miss(null); return false; }
            S.lock = dr; Z.retS.set(2.2).to(1); S.drones.forEach((d) => { if (d !== dr) drawLabel(d); });
        }
        if (dr.ans[dr.typed] === ch) {
            dr.typed++; S.ok++; S.chars++; shoot(dr, false);
            if (dr.ans[dr.typed] === ' ') dr.typed++;
            drawLabel(dr); if (dr.typed >= dr.ans.length) wordDone(dr);
        } else { miss(dr); readout(); return false; }
        readout(); return true;
    }
    function miss(dr) {
        if (dr && S.perk.forgive && !dr.forgiven) { dr.forgiven = true; G3.sfx.tick(); dr.err = .2; drawLabel(dr); return; }
        S.bad++; S.combo = 0; S.mult = 1; G3.sfx.bad(); G3.buzz(20); st.shake(.14);
        if (dr) { dr.err = .25; dr.miss++; drawLabel(dr); }
        else { S.drones.forEach((d) => { d.shk = .3; }); if (Z.turret) { Z.turret.getWorldPosition(Z.tmp); Z.tmp.y += 5; const p = st.toScreen(Z.tmp); if (p.z < 1) G3.ui.float(root, p.x, p.y, '\u2715', '#ff3b4e'); } }
        const m = Z.muzzles[Z.barrel]; m.getWorldPosition(Z.tmp); smoke(Z.tmp, 1.4, 2, false); Z.rcS[Z.barrel].set(.05).to(0);
        if (UI.flash) { UI.flash.classList.remove('on', 'soft'); void UI.flash.offsetWidth; UI.flash.classList.add('on', 'soft'); }
        comboHud(); if (UI.read) { UI.read.classList.remove('bad'); void UI.read.offsetWidth; UI.read.classList.add('bad'); }
    }
    function backspace() { if (S.lock) { const d = S.lock; S.lock = null; d.typed = 0; drawLabel(d); G3.sfx.tap(); readout(); } }
    function wordDone(dr) {
        const perfect = !dr.miss; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); S.mult = Math.min(4, 1 + Math.floor(S.combo / 5) * .5);
        if (perfect) { S.od = Math.min(100, S.od + 18 * (1 + .35 * (S.perk.over || 0))); odHud(); }
        if (S.modeK === 'tr') { const d = D(); d.learned[dr.ans] = (d.learned[dr.ans] || 0) + 1; S.words.push({ en: dr.ans, uz: dr.uz, ok: perfect }); speak(dr.ans); } else S.words.push({ en: dr.ans, ok: perfect });
        shoot(dr, true); comboHud();
        if (dr.kind === 'boss') { bossPlate(dr); return; }
        if (S.perk.chain) { const o = S.drones.filter((x) => x !== dr && !x.dead).sort((a, b) => b.k - a.k)[0]; if (o) { o.typed = Math.min(o.ans.length - 1, o.typed + S.perk.chain); if (o.ans[o.typed] === ' ') o.typed++; drawLabel(o); later(() => { if (!o.dead) shoot(o, false); }, 90); } }
        kill(dr, false);
    }
    function bossPlate(dr) {
        const pp = dr.pl && dr.pl[dr.plate]; if (pp) { pp.getWorldPosition(Z.tmp); pp.visible = false; explode(Z.tmp, '#ff2e88', false); }
        S.score += Math.round(150 * S.mult * bonusK()); dr.plate++; dr.miss = 0; dr.forgiven = false;
        if (dr.plate >= dr.plates.length) { kill(dr, false); return; }
        dr.ans = dr.plates[dr.plate].ans; dr.uz = dr.plates[dr.plate].uz || ''; dr.typed = 0; S.lock = null; drawLabel(dr); if (S.modeK === 'listen') speak(dr.ans); hud();
    }
    const bonusK = () => 1 + .25 * (S.perk.bounty || 0);
    function kill(dr, byOd) {
        if (dr.dead) return; dr.dead = true; const K = KIND[dr.kind]; dr.body.getWorldPosition(Z.tmp); const pos = Z.tmp2.copy(Z.tmp);
        S.kills++; const pts = Math.round((dr.kind === 'boss' ? 600 : dr.ans.length * 12 + (dr.kind === 'bomber' ? 40 : 0)) * (byOd ? .6 : S.mult) * bonusK()); S.score += pts;
        explode(pos, K.col, dr.kind === 'boss'); if (dr.kind === 'boss') { G3.sfx.win(); G3.fx.confetti(st, pos, { n: 90 }); }
        const p = st.toScreen(pos); if (p.z < 1) flyPts(p.x, p.y - 20, pts);
        if (!byOd && S.mode === 'play' && !S.queue.length && S.drones.filter((x) => !x.dead).length === 0) Z.slowMo = G3.REDUCED ? 0 : .7;
        const cr = Math.round((dr.kind === 'boss' ? 12 : 1) * bonusK()), d = D(); d.cr += cr; S.cr += cr;
        if (dr.kind === 'carrier' && !byOd) for (let i = 0; i < 2; i++) { if (spawn('scout')) { const s = S.drones[S.drones.length - 1]; s.p0 = [pos.x + (i ? 2 : -2), pos.y, pos.z]; s.g.position.set(s.p0[0], s.p0[1], s.p0[2]); s.dur *= .55; } }
        if (dr.kind === 'boss' && S.hp < 100) { S.hp = Math.min(100, S.hp + 20); toast('Core repaired +20'); }
        freeDrone(dr); hud();
    }
    function overdrive(fromItem) {
        if (S.mode !== 'play') return;
        if (!fromItem && S.od < 100) { if (useItem('emp')) S.od = 100; else { G3.sfx.bad(); toast('Overdrive charges with perfect words (no mistakes)'); return; } }
        S.od = 0; Z.shU.uPulse.value = .3; boomS(true); st.shake(.5); G3.buzz([20, 40, 30]);
        Z.odT = .6; Z.fovK = 1; if (Z.odPass) Z.odPass.enabled = true; if (UI.speed) { UI.speed.classList.remove('on'); void UI.speed.offsetWidth; UI.speed.classList.add('on'); }
        let prev = null; Z.muzzles[0].getWorldPosition(Z.tmp2); prev = Z.tmp2.clone();
        S.drones.slice().sort((a, b) => b.k - a.k).forEach((d, i) => { if (d.dead) return; later(() => { if (d.dead || S.drones.indexOf(d) < 0) return; d.body.getWorldPosition(Z.tmp); bolt(prev, Z.tmp); prev = Z.tmp.clone(); shoot(d, true); if (d.kind === 'boss') bossPlate(d); else kill(d, true); }, 60 + i * 90); });
        banner('OVERDRIVE', '', true); hud();
    }
    function repair() {
        if (S.mode !== 'play') return; if (S.hp >= 100) { toast('Core power is full'); return; }
        if (!useItem('shield')) { G3.sfx.bad(); toast('No core patches. Get them in the shop.'); return; }
        S.hp = Math.min(100, S.hp + 25); G3.sfx.ok(); Z.shU.uPulse.value = .7; toast('Core +25'); hud();
    }
    function warp() {
        if (S.mode !== 'play' || S.slowT > 0) return; if (!useItem('slow')) { G3.sfx.bad(); toast('No time warps. Get them in the shop.'); return; }
        S.slowT = 10; G3.sfx.whoosh(); banner('TIME WARP', 'Drones at half speed for 10 s'); hud();
    }
    function damage(dr) {
        const K = KIND[dr.kind]; dr.body.getWorldPosition(Z.tmp); const pos = Z.tmp2.copy(Z.tmp); freeDrone(dr);
        shieldHit(pos); explode(pos, '#ff3b4e', dr.kind === 'boss');
        if (dr.kind !== 'boss' && S.modeK === 'tr') { S.missed.push({ en: dr.ans, uz: dr.uz }); toast(dr.uz + ' = ' + dr.ans, 2200); }
        if (S.wall > 0) { S.wall--; G3.sfx.thud(); toast('Shield wall blocked it', 1200); hud(); return; }
        S.hp -= K.dmg; S.combo = 0; S.mult = 1; hitS(); st.shake(.6); G3.buzz([30, 30, 60]); sparks(pos, '#ff8a6a', 40, 9);
        { const p = st.toScreen(pos); if (p.z < 1) G3.ui.float(root, p.x, p.y, '-' + K.dmg, '#ff4a5e'); } if (UI.core && !G3.REDUCED) UI.core.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 320, easing: 'ease-out' });
        if (UI.flash) { UI.flash.classList.remove('on', 'soft'); void UI.flash.offsetWidth; UI.flash.classList.add('on'); }
        hud(); comboHud(); if (S.hp <= 0) { S.hp = 0; over(); }
    }

    /* ---------- flow ---------- */
    function clearAll() { S.drones.slice().forEach(freeDrone); S.lock = null; if (Z) { Z.ret.visible = false; Z.beams.forEach((b) => { b.m.visible = false; }); } }
    function start() {
        hideScreen(); clearAll(); G3.sfx.unlock && G3.sfx.unlock(); ac();
        Object.assign(S, { mode: 'play', cr: 0, slowT: 0, wave: 0, queue: [], spawnT: 0, lock: null, score: 0, combo: 0, maxCombo: 0, mult: 1, hp: 100, od: 0, wall: 0, kills: 0, kw0: 0, wBonus: 0, ok: 0, bad: 0, chars: 0, playT: 0, words: [], missed: [], usedW: {}, clearT: 0, perk: {}, boss: false });
        setKb(kbPref()); showHud(true); nextWave(); hud();
    }
    function kbPref() { const d = D(); return d.kb != null ? !!d.kb : coarse(); }
    const coarse = () => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } };
    function nextWave() {
        S.wave++; S.boss = S.wave % 5 === 0; S.queue = [];
        const n = Math.min(24, 5 + S.wave * 2); if (S.boss) S.queue.push('boss');
        for (let i = 0; i < (S.boss ? Math.ceil(n / 2) : n); i++) { const r = Math.random(); S.queue.push(S.wave >= 3 && r < .18 ? 'bomber' : S.wave >= 2 && r < .4 ? 'carrier' : 'scout'); }
        S.spawnT = 1.6; S.mode = 'play'; S.hint = S.wave === 1; if (Z) Z.scanU.value = Z.U.time.value; Z.holoI = 1; drawHolo();
        banner(S.boss ? 'WAVE ' + S.wave + ' · BOSS' : 'WAVE ' + S.wave, S.wave === 1 ? (S.modeK === 'tr' ? 'Type the English word for each drone' : 'Type the first letter to lock a drone') : 'Drones inbound', S.boss, true);
        G3.sfx.whoosh(); hud(); focusIme();
    }
    function perks() {
        S.mode = 'perk'; const av = PERKS.filter((p) => (!p.max || (S.perk[p.id] || 0) < p.max) && (!p.ok || p.ok())), ch = shuffle(av).slice(0, 3); S.perkCh = ch;
        G3.sfx.coin(); setKb(false);
        screen('<div class="nt-perks"><div class="nt-ph"><small>Wave ' + S.wave + ' cleared' + (S.wBonus ? ' · +' + fmt(S.wBonus) : '') + '</small><b>Pick an upgrade</b></div><div class="nt-cards">' +
            ch.map((p, i) => '<button class="nt-pc" data-perk="' + i + '" style="--i:' + i + '"><i>' + p.ic + '</i><b>' + esc(p.n) + '</b><span>' + esc(p.d) + '</span><em>' + (i + 1) + '</em></button>').join('') + '</div></div>', 'dim');
    }
    function takePerk(i) {
        const p = S.perkCh && S.perkCh[i]; if (!p || S.mode !== 'perk') return; G3.sfx.ok(); G3.buzz(12);
        if (p.id === 'repair') S.hp = Math.min(100, S.hp + 35); else if (p.id === 'wall') S.wall += 2; else S.perk[p.id] = (S.perk[p.id] || 0) + 1;
        const b = UI.scr && UI.scr.querySelector('[data-perk="' + i + '"]'); if (b) b.classList.add('pick');
        S.mode = 'perkout'; later(() => { hideScreen(); nextWave(); setKb(kbPref()); }, G3.REDUCED ? 60 : 320);
    }
    function over() {
        if (S.mode !== 'play') return; S.mode = 'over'; setKb(false); blurIme();
        Z.shU.uPulse.value = 1.5; G3.sfx.lose(); st.shake(.8); Z.tmp.set(0, 2.2, TURZ); explode(Z.tmp, '#ff3b4e', true);
        S.drones.slice().forEach((dr, i) => later(() => { if (S.drones.indexOf(dr) < 0) return; dr.body.getWorldPosition(Z.tmp); explode(Z.tmp, KIND[dr.kind].col, false); freeDrone(dr); }, 120 + i * 110));
        const d = D(), mins = Math.max(1 / 60, S.playT / 60), wpm = Math.round(S.chars / 5 / mins), acc = S.ok + S.bad ? Math.round(S.ok / (S.ok + S.bad) * 100) : 0;
        const isBest = S.score > (d.best[S.modeK] || 0); if (isBest) d.best[S.modeK] = S.score; if (S.score > d.top) d.top = S.score; d.games++; streak(d);
        points(Math.round(S.score / 40), 'Neon Typer · ' + MODES[S.modeK].n + ' · ' + S.score + ' XP · wave ' + S.wave + ' · ' + wpm + ' WPM'); save(); S.res = { wpm, acc };
        later(() => {
            clearAll(); showHud(false);
            let stars = S.wave >= 10 ? 3 : S.wave >= 6 ? 2 : S.wave >= 3 ? 1 : 0; if (isBest && S.score > 0) stars = Math.max(1, stars);
            const r = G3.ui.result(root, { title: isBest && S.score > 0 ? 'New best!' : 'Shift over', stars, text: fmt(S.score) + ' points · wave ' + S.wave + ' · rank ' + rank(S.score),
                stats: [[wpm, 'WPM'], [acc + '%', 'Accuracy'], [S.maxCombo, 'Best combo']],
                buttons: [{ t: 'Play again', pri: 1, on: () => start() }, { t: 'Menu', ghost: 1, on: () => menu() }] });
            UI.res = r; resultWords(r.el.querySelector('.g3-card')); resultFx(r.el, isBest && S.score > 0);
        }, 900);
    }
    function resultWords(card) {
        if (!card) return; const uniq = (a) => { const s = new Set(); return a.filter((x) => { if (s.has(x.en)) return false; s.add(x.en); return true; }); };
        const miss = uniq(S.missed), got = uniq(S.words); if (!miss.length && !got.length) return;
        const box = Dc.createElement('div'); box.className = 'nt-rw';
        box.innerHTML = (miss.length ? '<div class="nt-lab">Learn these (they got through)</div><div class="nt-words miss">' + miss.map((w) => '<button data-w="' + esc(w.en) + '"><b>' + esc(w.en) + '</b><small>' + esc(w.uz) + '</small></button>').join('') + '</div>' : '') +
            (got.length ? '<div class="nt-lab">Words you typed · tap to hear</div><div class="nt-words">' + got.slice(-40).map((w) => '<button data-w="' + esc(w.en) + '"><b>' + esc(w.en) + '</b>' + (w.uz ? '<small>' + esc(w.uz) + '</small>' : '') + '</button>').join('') + '</div>' : '') + '<p class="nt-def" aria-live="polite"></p>';
        box.addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (b) wordInfo(b.getAttribute('data-w'), box.querySelector('.nt-def')); });
        card.insertBefore(box, card.querySelector('.g3-row'));
    }
    let defAbort = null;
    async function wordInfo(w, out) {
        G3.sfx.tap(); speak(w); if (!out) return; out.textContent = w + ': looking up the meaning…';
        try {
            if (defAbort) defAbort.abort(); defAbort = W.AbortController ? new AbortController() : null;
            const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w.split(' ')[0]), defAbort ? { signal: defAbort.signal } : undefined);
            const j = await r.json(); if (!isOpen) return; const m = j && j[0] && j[0].meanings && j[0].meanings[0], def = m && m.definitions && m.definitions[0];
            out.innerHTML = def ? '<b>' + esc(w) + '</b> <i>' + esc(m.partOfSpeech || '') + '</i> · ' + esc(def.definition) : esc(w) + ': no meaning found.';
        } catch (e) { if (isOpen && out.isConnected) out.textContent = w + ': the meaning needs internet.'; }
    }
    function pause(on) {
        if (on && S.mode === 'play') {
            S.mode = 'pause'; blurIme(); G3.sfx.tap();
            screen('<div class="nt-pan nt-pause"><h2>Paused</h2><p class="nt-fine">Wave ' + S.wave + ' · ' + fmt(S.score) + ' points</p><div class="nt-col"><button class="g3-btn pri" data-a="resume">Resume</button><button class="g3-btn ghost" data-a="quit">Quit to menu</button></div></div>', 'dim');
        } else if (!on && S.mode === 'pause') { hideScreen(); S.mode = 'play'; focusIme(); }
    }

    /* ---------- frame ---------- */
    function frame(dtR) {
        /* hit-stop and slow motion scale game time; effects use real time so they never vanish early */
        if (Z.hitStop > 0) Z.hitStop -= dtR; if (Z.slowMo > 0) Z.slowMo -= dtR;
        const ts = Z.hitStop > 0 ? .1 : Z.slowMo > 0 ? .3 : 1; const dt = dtR * ts;
        const U = Z.U.time; U.value += dtR; const t = U.value; S.t = t;
        const slowK = S.slowT > 0 ? .5 : 1; Z.rainT.value += dt * slowK;
        /* city life */
        const cars = Z.cars, m4 = Z.m4; for (let i = 0; i < Z.carD.length; i++) { const c = Z.carD[i]; c.x += c.v * dt; if (c.x > 160) c.x = -160; else if (c.x < -160) c.x = 160; const y = c.y + Math.sin(t * .8 + i) * .2; m4.makeTranslation(c.x, y, c.z - .7); cars.setMatrixAt(i * 2, m4); m4.makeTranslation(c.x, y, c.z + .7); cars.setMatrixAt(i * 2 + 1, m4); } cars.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < Z.signs.length; i++) { const s = Z.signs[i], f = Math.sin(t * 11 + s.ph * 7) > -.94 || s.k % 3 ? 1 : .25; s.gl.material.opacity = .2 * f; }
        
        Z.beaconM.opacity = Math.sin(t * 3) > .3 ? .95 : .15;
        Z.holo.value = .92 + Math.sin(t * 7) * .04 + (Math.random() < .012 ? -.5 : 0);
        Z.holoK = (Z.holoK || 0) + dtR; if (Z.holoK > 4) { Z.holoK = 0; Z.holoI++; drawHolo(); }
        Z.beams3.forEach((b, i) => { b.rotation.z = Math.sin(t * .22 + i * 2) * .42; b.rotation.x = Math.sin(t * .17 + i) * .22; });
        /* shield */
        Z.shU.uHP.value += ((S.mode === 'menu' ? 1 : S.hp / 100) - Z.shU.uHP.value) * Math.min(1, dt * 4); Z.shU.uWall.value = S.wall ? 1 : 0; Z.shU.uPulse.value *= Math.pow(.05, dtR);
        Z.ring.rotation.z += dt * 1.4;
        /* coils charge with the combo */
        const ck = clamp((S.combo || 0) / 10, 0, 1); Z.coilM.color.set(laserCol(false, true)).multiplyScalar(.6 + ck * 2.6 + (S.od >= 100 ? Math.sin(t * 10) * .8 + .8 : 0));
        stepFx(dtR);
        /* turret aim: lock target, idle scan when nothing is locked */
        let yawT, pitchT;
        const tg = Z.aimAt && !Z.aimAt.dead && S.drones.indexOf(Z.aimAt) >= 0 ? Z.aimAt : S.lock || null;
        const pivY = 2.05;
        if (tg && S.mode !== 'menu') { const p = tg.g.position, dx = p.x, dz = p.z - TURZ, dy = p.y - pivY; yawT = Math.atan2(-dx, -dz); pitchT = Math.atan2(dy, Math.hypot(dx, dz)); }
        else if (S.mode === 'play' || S.mode === 'pause') { yawT = Math.sin(t * .6) * .55; pitchT = .2 + Math.sin(t * 1.3) * .06; }
        else { yawT = Math.sin(t * .45) * .65; pitchT = .18 + Math.sin(t * .7) * .1; }
        Z.yawS.to(yawT); Z.pitchS.to(pitchT); Z.yaw.rotation.y = Z.yawS.step(dt); Z.pitch.rotation.x = Z.pitchS.step(dt);
        for (let i = 0; i < 2; i++) { Z.barrels[i].position.z = Z.rcS[i].step(dtR); const fl = Z.muzzles[i].userData.fl; fl.material.opacity *= Math.pow(.0005, dtR); }
        /* camera: breathing drift, push-in when a drone gets close, FOV kick on overdrive */
        const play = S.mode !== 'menu' && S.mode !== 'shop' && S.mode !== 'how';
        Z.camK += ((play ? 0 : 1) - Z.camK) * (1 - Math.exp(-dtR * (G3.REDUCED ? 20 : 2.2)));
        let near = 0; for (let i = 0; i < S.drones.length; i++) near = Math.max(near, S.drones[i].k); const pushT = S.mode === 'play' && near > .7 ? (near - .7) / .3 : 0;
        Z.push += (pushT - Z.push) * Math.min(1, dtR * 2);
        Z.fovK *= Math.pow(.02, dtR);
        const k = Z.camK * Z.camK * (3 - 2 * Z.camK), C = Z.cam, Mc = Z.mcam, cam = st.camera, br = G3.REDUCED ? 0 : 1;
        const orb = t * .06, mx = Mc.pos[0] + Math.sin(orb) * 1.6, mz = Mc.pos[2] + Math.cos(orb) * 1.0;
        cam.position.set(lerp(C.pos[0], mx, k) + Math.sin(t * TAU / 6) * .15 * br, lerp(C.pos[1], Mc.pos[1], k) + Math.sin(t * TAU / 6 + 1.3) * .1 * br - Z.push * .5, lerp(C.pos[2], mz, k) - Z.push * 1.6);
        Z.camT.set(lerp(C.tgt[0], Mc.tgt[0], k), lerp(C.tgt[1], Mc.tgt[1], k), lerp(C.tgt[2], Mc.tgt[2], k)); cam.lookAt(Z.camT);
        const fov = lerp(C.fov, Mc.fov, k) + Math.sin(Math.min(1, Z.fovK) * Math.PI) * 6;
        if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
        Z.tanH = Math.tan(cam.fov * Math.PI / 360);
        if (st.bloom) { st.bloom.strength += (Math.min(1.1, Z.bloom0 + (Z.odT > .3 ? .45 : 0)) - st.bloom.strength) * Math.min(1, dtR * 8); }
        if (Z.odT > 0) { Z.odT -= dtR; if (Z.odPass) { Z.odPass.uniforms.uA.value = Math.max(0, Z.odT / .6); Z.odPass.uniforms.uT.value = t; Z.odPass.enabled = Z.odT > 0; } }
        if (Z.splashU) Z.splashU.value = st.h;
        /* drones */
        const live = S.mode === 'play';
        if (live) gameStep(dt, t);
        const L = S.lock;
        for (let i = 0; i < S.drones.length; i++) {
            const d = S.drones[i];
                        const bl = Math.sin(t * 6 + d.ph) > .55 ? 1 : .25; for (let j = 0; j < d.navs.length; j++) d.navs[j].visible = bl > .5 || d.navs[j].name === 'nav';
            const pu = d.kind === 'bomber' ? (Math.sin(t * 16) > 0 ? 1.25 : .7) : 1 + Math.sin(t * 9 + d.ph) * .15;
            const lk = L === d ? 1.45 : 1; for (let j = 0; j < d.eyes.length; j++) { const e = d.eyes[j]; e.scale.setScalar(e.userData.s0 * pu * lk); }
            if (d.grow < 1) d.grow = Math.min(1, d.grow + dtR * 1.6);
            { const dd = d.g.position.distanceTo(cam.position), pw = KIND[d.kind].s * DSZ * 2.4 * Z.dScale / (2 * dd * Z.tanH) * st.h; d.mk = clamp((Z.minPx || 72) / Math.max(1, pw), 1, 4); d.g.scale.setScalar(G3.ease.out(d.grow) * Z.dScale * d.mk); }
            if (d.hitT > 0) { d.hitT -= dtR; d.body.position.y = Math.sin(d.hitT * 60) * .05; } else d.body.position.y = 0;
            if (d.hull) { const f = Math.max(0, d.hitT / .1); d.hull.emissiveIntensity = f * 2.2; }
            if (d.pl) d.pl.forEach((p, j) => { if (!p) return; const a = t * 1.2 + j / 3 * TAU; p.position.set(Math.cos(a) * .95, .1 + Math.sin(t * 2 + j) * .06, Math.sin(a) * .95); p.rotation.y = a * 2; p.rotation.x = t; });
            if (d.err > 0) { d.err -= dtR; if (d.err <= 0) drawLabel(d); } if (d.shk > 0) d.shk -= dtR;
        }
        labels(cam, t);
        { const f = Z.fly, on = !play && !G3.REDUCED; f.visible = on; if (on) { const q = (t % 11) / 11, x = lerp(-34, 30, q); f.position.set(x, 9 + Math.sin(q * TAU) * 1.2, -16 - Math.sin(q * Math.PI) * 6); f.rotation.set(.1, -Math.PI / 2, -.18); } }
        if (Z.rotT) Z.rotT.rotation += dtR * 38;
        bbFlush();
        /* lock reticle */
        if (L && S.drones.indexOf(L) >= 0) { Z.ret.visible = true; L.body.getWorldPosition(Z.ret.position); const dd = Z.ret.position.distanceTo(cam.position); const s = Z.retS.step(dtR) * KIND[L.kind].s * DSZ * Z.dScale * (L.mk || 1) * 3.6; void dd; Z.ret.scale.set(s, s, 1); Z.ret.material.rotation = t * .8; Z.ret.material.color.set(KIND[L.kind].col); } else Z.ret.visible = false;
        if (live || S.mode === 'pause') { Z.hudT = (Z.hudT || 0) + dtR; if (Z.hudT > .5) { Z.hudT = 0; statsHud(); } }
        if (UI.read && S.hint && S.playT > 4.5) { S.hint = false; readout(); }
    }
    /* labels sit above their drone with a leader line; a screen-space pass pushes overlapping labels apart */
    function labels(cam, t) {
        const R = Z.lr || (Z.lr = []); R.length = 0;
        for (let i = 0; i < S.drones.length; i++) {
            const d = S.drones[i], lock = S.lock === d, sc = d.g.scale.x || 1;
            d.body.getWorldPosition(Z.tmp); const dd = Z.tmp.distanceTo(cam.position);
            const px = Z.labPx * (d.kind === 'boss' ? 1.35 : 1) * (.86 + .14 * d.k) * (lock ? 1.15 : 1), ww = px * 2 * dd * Z.tanH / st.h, upp = ww / px;
            const hpx = px * d.labA, p = st.toScreen(Z.tmp), lift = d.labY * Z.dScale / upp + 10;
            R.push({ d, x: p.x, y: p.y - lift - hpx, w: px, h: hpx, ww, upp, sc, lift, z: p.z, off: 0 });
        }
        R.sort((a, b) => (S.lock === a.d ? -1 : S.lock === b.d ? 1 : a.y - b.y));
        for (let it = 0; it < 6; it++) for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) {
            const a = R[j], b = R[i]; if (b.z > 1 || a.z > 1) continue;
            const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2), ay = a.y - a.off, by = b.y - b.off, oy = Math.min(ay + a.h, by + b.h) - Math.max(ay, by);
            if (ox > -4 && oy > -6) b.off += oy + 6;
        }
        { const top = Z.port ? 150 : 74, bot = st.h - 70; for (const r of R) { if (r.z > 1) continue; const y = r.y - r.off; if (y < top) r.off = r.y - top; else if (y + r.h > bot) r.off = r.y + r.h - bot; } }
        for (const r of R) {
            const d = r.d, sc = r.sc, lock = S.lock === d, shake = d.err > 0 ? Math.sin(d.err * 70) * r.ww * .09 * (d.err / .25) : d.shk > 0 ? Math.sin(d.shk * 70) * r.ww * .06 * (d.shk / .3) : 0;
            const up = (r.lift + r.off) * r.upp;
            d.lab.scale.set(r.ww / sc, r.ww * d.labA / sc, 1); d.lab.position.set(shake / sc, up / sc, 0);
            d.lab.material.opacity += ((lock || !S.lock ? 1 : .8) - d.lab.material.opacity) * .25;
            const lp = d.lead.geometry.attributes.position; lp.setY(0, (DSZ * KIND[d.kind].s * .3) * Z.dScale / sc); lp.setY(1, up / sc); lp.needsUpdate = true;
            d.lead.material.opacity = lock ? .9 : .45; d.lead.material.color.set(lock ? '#ffffff' : KIND[d.kind].col);
        }
    }
    function gameStep(dt, t) {
        S.playT += dt;
        if (S.slowT > 0) { const was = Math.ceil(S.slowT); S.slowT -= dt; if (Math.ceil(Math.max(0, S.slowT)) !== was) pwHud(); }
        S.spawnT -= dt;
        if (S.queue.length && S.spawnT <= 0) {
            const alive = S.drones.length, maxA = Math.min(6, 2 + Math.floor(S.wave / 2)) + (S.modeK === 'type' ? 1 : 0);
            if (alive < maxA) { const kind = S.queue.shift(); spawn(kind); S.spawnT = Math.max(.8, 2.6 - S.wave * .14) * (S.modeK === 'type' ? .85 : 1.15); } else S.spawnT = .4;
        }
        const slow = S.slowT > 0 ? .5 : 1;
        for (let i = S.drones.length - 1; i >= 0; i--) {
            const d = S.drones[i]; const pk = d.k; d.k = Math.min(1, d.k + dt * slow / d.dur); const e = d.k, b = Math.sin(e * Math.PI);
            const px = lerp(d.p0[0], d.p1[0], e) + Math.sin(t * 1.3 + d.ph) * b * 2.2, py = lerp(d.p0[1], d.p1[1], e * e * (3 - 2 * e)) + Math.sin(t * 2.1 + d.ph) * .3 * b, pz = lerp(d.p0[2], d.p1[2], e);
            const vx = (px - d.g.position.x) / Math.max(dt, 1e-3);
            d.g.position.set(px, py, pz);
            d.body.rotation.y = Math.atan2(px, pz - TURZ); d.body.rotation.z = clamp(-vx * .04, -.5, .5) + Math.sin(t * 2 + d.ph) * .08; d.body.rotation.x = .5;
            if (S.modeK === 'tr' && pk <= .5 && d.k > .5) drawLabel(d);
            if (d.k >= 1) { damage(d); if (S.mode !== 'play') return; }
        }
        if (!S.queue.length && !S.drones.length) {
            S.clearT += dt;
            if (S.clearT > 1.1) { S.clearT = 0; const kw = S.kills - (S.kw0 || 0); S.kw0 = S.kills; S.wBonus = kw > 0 ? S.wave * 50 : 0; S.score += S.wBonus; const d = D(); d.cr += 3; S.cr += 3; save(); hud(); perks(); }
        }
    }
    function stepFx(dt) {
        for (const b of Z.beams) { if (!b.m.visible) continue; b.t += dt; const r = 1 - b.t / b.life; if (r <= 0) { b.m.visible = false; continue; } b.u.uO.value = r < .5 ? r * 2 : 1; placeBeam(b, r); }
        for (const B of Z.bolts) { if (!B.l.visible) continue; B.t += dt; const r = 1 - B.t / B.life; if (r <= 0) { B.l.visible = false; continue; } if (Math.random() < .5) jag(B); B.l.material.opacity = r; }
        const P = Z.spark; let any = false;
        for (let i = 0; i < P.N; i++) {
            if (P.life[i] <= 0) continue; any = true; P.life[i] -= dt; const i3 = i * 3, i6 = i * 6;
            if (P.life[i] <= 0) { P.pos[i3 + 1] = -999; P.lpos[i6 + 1] = P.lpos[i6 + 4] = -999; continue; }
            P.v[i3 + 1] -= 9 * dt; P.v[i3] *= .985; P.v[i3 + 2] *= .985;
            P.pos[i3] += P.v[i3] * dt; P.pos[i3 + 1] += P.v[i3 + 1] * dt; P.pos[i3 + 2] += P.v[i3 + 2] * dt;
            if (P.pos[i3 + 1] < .05) { P.pos[i3 + 1] = .05; P.v[i3 + 1] *= -.35; P.v[i3] *= .6; P.v[i3 + 2] *= .6; }
            const f = P.life[i] / P.max[i], ff = 1 - (1 - f) * (1 - f) * (1 - f); P.col[i3] = P.bc[i3] * ff; P.col[i3 + 1] = P.bc[i3 + 1] * ff; P.col[i3 + 2] = P.bc[i3 + 2] * ff;
            const k = .045; P.lpos[i6] = P.pos[i3]; P.lpos[i6 + 1] = P.pos[i3 + 1]; P.lpos[i6 + 2] = P.pos[i3 + 2]; P.lpos[i6 + 3] = P.pos[i3] - P.v[i3] * k; P.lpos[i6 + 4] = P.pos[i3 + 1] - P.v[i3 + 1] * k; P.lpos[i6 + 5] = P.pos[i3 + 2] - P.v[i3 + 2] * k;
            for (let q = 0; q < 3; q++) { P.lcol[i6 + q] = P.col[i3 + q]; P.lcol[i6 + 3 + q] = 0; }
        }
        if (any || P.was) { P.geo.attributes.position.needsUpdate = true; P.geo.attributes.color.needsUpdate = true; P.lgeo.attributes.position.needsUpdate = true; P.lgeo.attributes.color.needsUpdate = true; } P.was = any;
        const B = Z.deb; let bany = false;
        for (let i = 0; i < B.N; i++) {
            const p = B.P[i]; if (p.life <= 0) continue; bany = true; p.life -= dt;
            p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wr * dt; p.ry += p.wr * .7 * dt;
            if (p.y < .05) { p.y = .05; p.vy *= -.32; p.vx *= .7; p.vz *= .7; p.wr *= .6; }
            const s = p.life <= 0 ? 0 : Math.min(1, p.life * 2) * p.s; B.e.set(p.rx, p.ry, 0); Z.q.setFromEuler(B.e); Z.s3.set(s, s, s); Z.tmp3.set(p.x, p.y, p.z); Z.m4.compose(Z.tmp3, Z.q, Z.s3); B.im.setMatrixAt(i, Z.m4);
            const h = clamp((p.life - (p.max - 1.1)) / 1.1, 0, 1); B.c.setRGB(h * 1.1, h * h * .45, h * h * h * .12); B.im.setColorAt(i, B.c);
        }
        if (bany || B.was) { B.im.instanceMatrix.needsUpdate = true; if (B.im.instanceColor) B.im.instanceColor.needsUpdate = true; } B.was = bany;
        for (const f of Z.fire) {
            if (!f.sp.visible) continue; f.t += dt; if (f.t < 0) { f.sp.material.opacity = 0; continue; } const r = f.t / f.life; if (r >= 1) { f.sp.visible = false; continue; }
            if (f.k === 'flash') { const s = f.s * (1 + r * .4); f.sp.scale.set(s, s, 1); f.sp.material.opacity = 1 - r; f.sp.material.color.setRGB(3, 3, 3); continue; }
            const s = f.s * (.3 + G3.ease.out(r) * 1.05); f.sp.scale.set(s, s, 1); f.sp.material.opacity = (1 - r * r) * Math.min(1, f.t * 30); f.sp.material.rotation += f.r0 * dt;
            const cool = clamp(r * 1.6, 0, 1); f.sp.material.color.setRGB(lerp(f.c0.r * 2.4, 1.1, cool), lerp(f.c0.g * 2.4, .16, cool), lerp(f.c0.b * 2.4, .05, cool));
        }
        for (const s of Z.smoke) {
            if (!s.sp.visible) continue; s.t += dt; if (s.t < 0) { s.sp.material.opacity = 0; continue; } const r = s.t / s.life; if (r >= 1) { s.sp.visible = false; continue; }
            s.sp.position.y += s.vy * dt; const sc = s.s * (.5 + G3.ease.out(r) * 1.1); s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = Math.sin(Math.min(1, r * 3) * Math.PI / 2) * (1 - r) * .85; s.sp.material.rotation += dt * .3;
        }
        for (const g of Z.rings) { if (!g.m.visible) continue; g.t += dt; const r = g.t / g.life; if (r >= 1) { g.m.visible = false; continue; } const s = g.s * (.25 + G3.ease.out(r) * .75); g.m.scale.set(s, s, s); g.m.material.opacity = 1 - r; }
        Z.flashT += dt; const ft = Z.flashT; Z.flash.intensity = ft > .6 ? 0 : Z.flashPk * (ft < .04 ? ft / .04 : Math.exp(-(ft - .04) * 12));
    }
    /* ====================================================================
       INTERFACE
       ==================================================================== */
    const CSS = `
#g3-typer{--g3a:#ff2e88;--g3b:#b5156e;--g3c:#2ef2ff;--kbh:0px;font-family:${DISP}}
#g3-typer .nt-stage{position:absolute;left:0;right:0;top:0;bottom:var(--kbh);transition:bottom 0ms}
#g3-typer .nt-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(3,0,10,.55) 100%)}
#g3-typer .g3-top .g3-pill span{font-size:12px;font-weight:700;opacity:.62;text-transform:uppercase;letter-spacing:.6px}
#g3-typer.menu .g3-top .g3-pill,#g3-typer.menu .nt-pz{display:none}
#g3-typer .nt-wal{display:none}
#g3-typer.menu .nt-wal{display:inline-flex}
.nt-hud{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 260ms ease-out}
.nt-hud.on{opacity:1}
.nt-hud button{pointer-events:auto}
.nt-core{position:absolute;left:12px;top:calc(env(safe-area-inset-top,0px) + 60px);width:min(210px,44vw);padding:8px 12px 10px;border-radius:16px;background:rgba(10,12,24,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,.3)}
.nt-ch{display:flex;align-items:baseline;gap:6px;font-size:11px;font-weight:800;letter-spacing:1.4px;color:rgba(255,255,255,.62)}
.nt-ch b{margin-left:auto;font:800 17px ${MONO};color:#fff;font-variant-numeric:tabular-nums;letter-spacing:0}
.nt-ch em{font-style:normal;color:#9ad8ff;font-size:12px;letter-spacing:0}
.nt-hp{position:relative;height:9px;margin-top:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}
.nt-hp i,.nt-hp s{position:absolute;inset:0;border-radius:inherit;transform-origin:left;transform:scaleX(var(--p,1))}
.nt-hp s{background:rgba(255,255,255,.7);transition:transform 600ms cubic-bezier(.22,1,.36,1) 280ms}
.nt-hp i{background:linear-gradient(90deg,#2ef2ff,#5ef0c3);box-shadow:0 0 12px #2ef2ff;transition:transform 260ms cubic-bezier(.22,1,.36,1),background-color 200ms}
.nt-hp.mid i{background:linear-gradient(90deg,#ffb020,#ffd166);box-shadow:0 0 12px #ffb020}
.nt-hp.lo i{background:linear-gradient(90deg,#ff3b4e,#ff7a8a);box-shadow:0 0 12px #ff3b4e;animation:ntlo 1s ease-in-out infinite}
@keyframes ntlo{50%{opacity:.6}}
.nt-st{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 60px);display:flex;gap:6px}
.nt-st div{min-width:62px;padding:6px 10px;border-radius:14px;text-align:center;background:rgba(10,12,24,.55);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.nt-st b{display:block;font:800 17px ${MONO};font-variant-numeric:tabular-nums}
.nt-st small{font-size:10px;font-weight:800;letter-spacing:1.2px;color:rgba(255,255,255,.55)}
.nt-combo{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 112px);transform:translateX(-50%);font-weight:800;font-size:15px;letter-spacing:1px;white-space:nowrap;color:#ffd166;text-shadow:0 0 18px rgba(255,176,32,.6),0 2px 8px rgba(0,0,0,.6);opacity:0;transition:opacity 200ms ease-out}
.nt-combo.on{opacity:1}
.nt-combo b{font:800 26px ${MONO};color:#fff;margin-right:4px}
.nt-side{position:absolute;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;align-items:center}
.nt-od{position:relative;width:68px;height:68px;border-radius:50%;border:0;padding:0;cursor:pointer;color:#fff;background:conic-gradient(#2ef2ff calc(var(--p,0)*1%),rgba(255,255,255,.12) 0);box-shadow:0 8px 24px rgba(0,0,0,.35);transition-property:transform,box-shadow;transition-duration:160ms;transition-timing-function:ease-out}
.nt-od::before{content:'';position:absolute;inset:5px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#1a2240,#080b16)}
.nt-od svg{position:relative;width:24px;height:24px;display:block;margin:10px auto 0;color:#9ff6ff}
.nt-od em{position:relative;display:block;font:800 12px ${MONO};font-style:normal;font-variant-numeric:tabular-nums;margin-top:1px}
.nt-od.full{background:conic-gradient(#ff2e88,#2ef2ff,#ffb020,#ff2e88);animation:ntod 1.1s ease-in-out infinite}
.nt-od.full svg{color:#fff}
@keyframes ntod{50%{box-shadow:0 0 0 6px rgba(46,242,255,.18),0 0 34px rgba(46,242,255,.65)}}
.nt-od:active,.nt-pw:active{transform:scale(.92)}
.nt-pw{position:relative;width:50px;height:50px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(10,12,24,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font-size:21px;display:grid;place-items:center;cursor:pointer;transition-property:transform,opacity,background-color;transition-duration:150ms;transition-timing-function:ease-out}
.nt-pw svg{width:22px;height:22px}
.nt-pw em{position:absolute;right:-5px;top:-5px;min-width:21px;height:21px;padding:0 5px;border-radius:99px;background:#ff2e88;font:800 11px/21px ${MONO};font-style:normal;text-align:center;font-variant-numeric:tabular-nums}
.nt-pw.z{opacity:.45}.nt-pw.z em{background:#444a5c}
.nt-pw.on{background:rgba(46,242,255,.25);border-color:#2ef2ff}
.nt-read{position:absolute;left:50%;bottom:calc(var(--kbh) + 14px);transform:translateX(-50%);max-width:calc(100% - 100px);padding:8px 16px;border-radius:16px;text-align:center;background:rgba(6,8,18,.7);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nt-read small{font-size:14px;font-weight:600;color:rgba(255,255,255,.7)}
.nt-read u{display:block;text-decoration:none;font-size:13px;font-weight:700;color:rgba(255,255,255,.7);margin-bottom:1px}
.nt-read span{font:800 24px ${MONO};letter-spacing:1px;color:rgba(255,255,255,.55)}
.nt-read span.ok{color:#6dffd0;text-shadow:0 0 12px rgba(94,240,195,.7)}
.nt-read span.cur{color:#fff;box-shadow:inset 0 -3px 0 #2ef2ff}
.nt-read.bad{animation:g3no .36s cubic-bezier(.36,.07,.19,.97);border-color:#ff3b4e}
.nt-kb{position:absolute;left:0;right:0;bottom:0;padding:8px 6px calc(env(safe-area-inset-bottom,0px) + 10px);display:none;flex-direction:column;gap:8px;background:linear-gradient(180deg,rgba(10,10,24,.82),rgba(4,4,12,.96));border-top:1px solid rgba(255,255,255,.1);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);touch-action:none}
.nt-kb.on{display:flex}
.nt-kb .r{display:flex;justify-content:center;gap:6px;width:100%;max-width:860px;margin:0 auto}
.nt-kb .r2{padding:0 4.5%}
.nt-kb button{flex:1 1 0;min-width:0;max-width:76px;height:52px;border:0;border-radius:12px;padding:0;font:700 23px ${MONO};color:#eef3ff;background:linear-gradient(180deg,#262a40,#1a1d2e);box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);cursor:pointer;transition-property:transform,background-color,box-shadow,color;transition-duration:90ms;transition-timing-function:ease-out;touch-action:none}
.nt-kb button.w{flex:1.55 1 0;max-width:118px;font-size:20px}
.nt-read b.x{color:#ff3b4e;font-weight:900}
.nt-kb button.bad{transform:translateY(1px) scale(.93);background:linear-gradient(180deg,#ff5a6a,#c81e34);color:#fff;box-shadow:0 0 18px rgba(255,59,78,.65)}
.nt-kb button.dn{transform:translateY(1px) scale(.93);background:linear-gradient(180deg,#2ef2ff,#16a8c2);color:#03151a;box-shadow:0 0 18px rgba(46,242,255,.6)}
.nt-kb button.nx{box-shadow:0 2px 0 rgba(0,0,0,.5),inset 0 0 0 1.5px rgba(46,242,255,.55)}
@media (min-width:700px) and (min-aspect-ratio:1/1){.nt-kb button{height:54px}.nt-kb{padding-left:96px;padding-right:96px}}
.nt-ban{position:absolute;left:0;right:0;top:34%;text-align:center;pointer-events:none;animation:ntban 2.2s cubic-bezier(.22,1,.36,1) forwards}
.nt-ban b{display:block;font:800 clamp(34px,9vw,64px)/1 ${DISP};letter-spacing:4px;color:#fff;text-shadow:0 0 22px #2ef2ff,0 0 60px rgba(46,242,255,.5)}
.nt-ban.hot b{text-shadow:0 0 22px #ff2e88,0 0 60px rgba(255,46,136,.6)}
.nt-ban small{display:block;margin-top:10px;font-size:16px;font-weight:600;color:rgba(255,255,255,.85);text-shadow:0 2px 10px rgba(0,0,0,.7)}
@keyframes ntban{0%{opacity:0;transform:scale(1.25);filter:blur(8px)}14%{opacity:1;transform:scale(1);filter:blur(0)}80%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-16px)}}
.nt-flash{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(100% 80% at 50% 60%,transparent 40%,rgba(255,30,60,.55))}
.nt-flash.on{animation:ntfl .55s ease-out}
@keyframes ntfl{0%{opacity:1}100%{opacity:0}}
.nt-scr{position:absolute;inset:0;display:flex;pointer-events:auto;opacity:0;transition:opacity 260ms ease-out}
.nt-scr.on{opacity:1}
.nt-scr.dim{background:radial-gradient(120% 90% at 50% 30%,rgba(10,6,24,.35),rgba(3,2,10,.8));backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);align-items:center;justify-content:center;padding:16px}
.nt-menu{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);margin:0 auto;max-width:460px;padding:20px 18px 16px;border-radius:30px;background:linear-gradient(180deg,rgba(18,14,38,.74),rgba(8,8,20,.86));border:1px solid rgba(255,255,255,.13);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3);animation:ntup 620ms cubic-bezier(.34,1.4,.64,1) both}
@keyframes ntup{from{opacity:0;transform:translateY(40px) scale(.97)}to{opacity:1;transform:none}}
@media (min-width:760px) and (min-aspect-ratio:1/1){.nt-menu{left:max(24px,env(safe-area-inset-left,0px) + 24px);right:auto;top:50%;bottom:auto;width:420px;transform:translateY(-50%);animation-name:ntin}}
@keyframes ntin{from{opacity:0;transform:translate(-30px,-50%)}to{opacity:1;transform:translateY(-50%)}}
.nt-logo{text-align:center;margin:-2px 0 14px;line-height:.92}
.nt-logo b{display:block;font:800 clamp(46px,13vw,66px)/.95 ${DISP};letter-spacing:6px}
.nt-logo b:first-child{color:#c9fbff;text-shadow:0 0 6px #2ef2ff,0 0 22px #2ef2ff,0 0 50px rgba(46,242,255,.6)}
.nt-logo b:nth-child(2){color:transparent;-webkit-text-stroke:2px #ff6fb0;text-shadow:0 0 22px rgba(255,46,136,.8);margin-top:2px}
.nt-logo small{display:block;margin-top:10px;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,.6)}
.nt-modes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:5px;border-radius:20px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.nt-modes button{appearance:none;border:0;min-height:56px;border-radius:15px;background:transparent;color:rgba(255,255,255,.7);font:inherit;font-weight:800;font-size:14px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition-property:background-color,color,transform,box-shadow;transition-duration:180ms;transition-timing-function:ease-out}
.nt-modes button svg{width:22px;height:22px}
.nt-modes button.on{background:linear-gradient(180deg,rgba(255,46,136,.32),rgba(255,46,136,.16));color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,110,176,.8),0 6px 20px rgba(255,46,136,.25)}
.nt-modes button:active{transform:scale(.95)}
.nt-d{margin:12px 4px 12px;min-height:40px;text-align:center;font-size:14.5px;line-height:1.4;color:rgba(255,255,255,.78);text-wrap:pretty}
.nt-stt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.nt-stt div{padding:9px 6px;border-radius:16px;text-align:center;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.nt-stt b{display:block;font:800 18px ${MONO};font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nt-stt small{font-size:11px;font-weight:700;color:rgba(255,255,255,.55)}
.nt-go{width:100%;min-height:58px!important;font-size:19px!important;letter-spacing:1px}
.nt-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.nt-row2 .g3-btn{min-height:48px;font-size:15px;padding:0 10px}
.nt-pan{width:min(480px,100%);max-height:calc(100% - 20px);overflow:auto;padding:22px 18px 18px;border-radius:30px;background:linear-gradient(180deg,rgba(24,18,46,.9),rgba(10,10,22,.94));border:1px solid rgba(255,255,255,.13);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);animation:ntup 520ms cubic-bezier(.34,1.4,.64,1) both;overscroll-behavior:contain}
.nt-pan h2{margin:0 0 12px;font-size:26px;font-weight:800;text-align:center;letter-spacing:.5px;text-wrap:balance}
.nt-fine{margin:0 0 14px;text-align:center;font-size:13.5px;color:rgba(255,255,255,.62);text-wrap:pretty}
.nt-col{display:grid;gap:10px}
.nt-how{display:grid;gap:10px;margin-bottom:16px}
.nt-how div{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:18px;background:rgba(255,255,255,.05)}
.nt-how i{font-style:normal;font-size:24px;line-height:1}
.nt-how b{display:block;font-size:15px;margin-bottom:2px}
.nt-how span{font-size:13.5px;line-height:1.4;color:rgba(255,255,255,.74);text-wrap:pretty}
.nt-perks{width:min(900px,100%);text-align:center}
.nt-ph small{display:block;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#7dffd2}
.nt-ph b{display:block;margin:6px 0 18px;font-size:clamp(28px,7vw,40px);font-weight:800;text-shadow:0 0 24px rgba(255,46,136,.5)}
.nt-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
@media (max-width:640px){.nt-cards{grid-template-columns:1fr}}
.nt-pc{position:relative;appearance:none;border:0;cursor:pointer;color:#fff;font:inherit;padding:20px 16px 18px;border-radius:24px;text-align:center;background:linear-gradient(170deg,rgba(40,28,74,.92),rgba(14,12,30,.95));box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 18px 44px rgba(0,0,0,.45);animation:ntcard 640ms cubic-bezier(.34,1.56,.64,1) both;animation-delay:calc(var(--i)*90ms + 80ms);transition-property:transform,box-shadow;transition-duration:180ms;transition-timing-function:ease-out}
.nt-pc:hover{box-shadow:inset 0 0 0 1.5px #ff6fb0,0 18px 44px rgba(255,46,136,.3)}
.nt-pc:active{transform:scale(.96)}
.nt-pc.pick{animation:ntpick 320ms cubic-bezier(.22,1,.36,1) forwards;box-shadow:inset 0 0 0 2px #7dffd2,0 0 40px rgba(125,255,210,.5)}
@keyframes ntcard{0%{opacity:0;transform:translateY(60px) rotateX(35deg) scale(.82)}100%{opacity:1;transform:none}}
@keyframes ntpick{50%{transform:scale(1.06)}100%{transform:scale(1.02);opacity:.9}}
.nt-pc i{display:block;font-style:normal;font-size:38px;margin-bottom:8px;filter:drop-shadow(0 4px 14px rgba(255,46,136,.5))}
.nt-pc b{display:block;font-size:18px;margin-bottom:6px}
.nt-pc span{display:block;font-size:14px;line-height:1.4;color:rgba(255,255,255,.75);text-wrap:pretty}
.nt-pc em{position:absolute;top:10px;right:12px;width:26px;height:26px;border-radius:8px;font:800 13px/26px ${MONO};font-style:normal;background:rgba(255,255,255,.1);color:rgba(255,255,255,.7)}
@media (max-width:640px){.nt-pc{display:grid;grid-template-columns:auto 1fr;text-align:left;column-gap:14px;padding:14px 44px 14px 16px;align-items:center}.nt-pc i{grid-row:span 2;margin:0;font-size:32px}.nt-pc b{margin:0}}
.nt-shop .ks{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.nt-bal{display:flex;justify-content:center;margin:-4px 0 12px}
.nt-bal span{padding:6px 14px;border-radius:99px;background:rgba(46,242,255,.12);box-shadow:inset 0 0 0 1px rgba(46,242,255,.35);font:800 16px ${MONO};font-variant-numeric:tabular-nums}
.nt-gift{width:100%;display:flex;align-items:center;gap:12px;appearance:none;border:0;cursor:pointer;color:#fff;font:inherit;text-align:left;padding:12px 14px;border-radius:18px;margin-bottom:12px;background:linear-gradient(135deg,rgba(255,46,136,.3),rgba(46,242,255,.2));box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}
.nt-gift.off{background:rgba(255,255,255,.05);color:rgba(255,255,255,.6)}
.nt-gift i{font-style:normal;font-size:26px}.nt-gift b{display:block;font-size:15px}.nt-gift small{font-size:12.5px;opacity:.75}
.nt-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);margin-bottom:10px}
.nt-tabs button{appearance:none;border:0;min-height:44px;border-radius:12px;background:transparent;color:rgba(255,255,255,.7);font:inherit;font-weight:800;font-size:14px;cursor:pointer;transition-property:background-color,color;transition-duration:160ms}
.nt-tabs button.on{background:rgba(255,255,255,.14);color:#fff}
.nt-it{position:relative;appearance:none;border:0;cursor:pointer;color:#fff;font:inherit;padding:12px 10px 10px;border-radius:18px;text-align:center;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);transition-property:transform,box-shadow;transition-duration:150ms;transition-timing-function:ease-out}
.nt-it:active{transform:scale(.96)}
.nt-it.on{box-shadow:inset 0 0 0 2px #7dffd2}
.nt-it.poor{opacity:.6}
.nt-it i{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 6px;border-radius:14px;font-style:normal;font-size:24px;background:rgba(255,255,255,.08)}
.nt-it b{display:block;font-size:14px}.nt-it small{display:block;font-size:12px;color:rgba(255,255,255,.6);margin:2px 0 6px;text-wrap:pretty}
.nt-it em{display:inline-block;padding:3px 10px;border-radius:99px;font:800 12px ${MONO};font-style:normal;background:rgba(255,255,255,.1)}
.nt-it.on em{background:#1f8f6a}
.nt-it u{position:absolute;top:8px;right:10px;text-decoration:none;font:800 12px ${MONO};color:#7dffd2}
.nt-rw{text-align:left;margin:-6px 0 14px;max-height:30vh;overflow:auto;overscroll-behavior:contain}
.nt-lab{font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.55);margin:8px 2px 6px}
.nt-words{display:flex;flex-wrap:wrap;gap:6px}
.nt-words button{appearance:none;border:0;cursor:pointer;color:#fff;font:inherit;min-height:40px;padding:5px 11px;border-radius:12px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);text-align:left;transition-property:transform;transition-duration:120ms}
.nt-words button:active{transform:scale(.95)}
.nt-words b{display:block;font:800 14px ${MONO}}.nt-words small{display:block;font-size:11.5px;color:rgba(255,255,255,.6)}
.nt-words.miss button{background:rgba(255,59,78,.14);box-shadow:inset 0 0 0 1px rgba(255,59,78,.4)}
.nt-def{min-height:18px;margin:8px 2px 0;font-size:13px;line-height:1.4;color:rgba(255,255,255,.78)}
.nt-ime{position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none;caret-color:transparent}
@media (min-width:700px){#g3-typer.kboff .nt-read{top:calc(env(safe-area-inset-top,0px) + 12px);bottom:auto;max-width:46%}#g3-typer.kboff .nt-combo{top:calc(env(safe-area-inset-top,0px) + 84px)}}
@media (max-height:560px){.nt-kb button{height:42px}.nt-core,.nt-st{top:calc(env(safe-area-inset-top,0px) + 56px)}}
@media (prefers-reduced-motion:reduce){.nt-pc,.nt-menu,.nt-pan{animation:none}.nt-ban{animation-duration:2.2s}}
/* ---- quality round 1 ---- */
#g3-typer.post .nt-vig{display:none}
.nt-read.nil{opacity:0;visibility:hidden}
.nt-read{transition:opacity 200ms ease-out}
.nt-combo{top:calc(env(safe-area-inset-top,0px) + 62px);display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:2px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7)}
.nt-combo b{font:800 44px/1 ${MONO};color:#fff;margin:0;text-shadow:0 0 18px rgba(255,255,255,.55),0 3px 12px rgba(0,0,0,.6);font-variant-numeric:tabular-nums}
.nt-combo span{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05;font-weight:800}
.nt-combo i{font:800 20px ${MONO};font-style:normal;letter-spacing:0;color:#ffd166}
.nt-combo.c2 b{color:#ffd166;text-shadow:0 0 22px rgba(255,190,40,.8),0 3px 12px rgba(0,0,0,.6)}
.nt-combo.c3 b{color:#ff6fb0;text-shadow:0 0 24px rgba(255,46,136,.9),0 3px 12px rgba(0,0,0,.6)}.nt-combo.c3 i{color:#ff9fcd}
.nt-side{padding:8px;border-radius:24px;background:rgba(8,10,22,.42);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 10px 30px rgba(0,0,0,.35)}
.nt-pw em{right:3px;top:3px;min-width:17px;height:17px;padding:0 4px;font-size:10px;line-height:17px}
@media (max-width:699px){#g3-typer .g3-toast{top:calc(env(safe-area-inset-top,0px) + 150px)}.nt-combo{top:calc(env(safe-area-inset-top,0px) + 124px)}.nt-side{top:auto;bottom:calc(var(--kbh) + 64px);transform:none;right:8px;gap:10px;padding:6px}.nt-od{width:52px;height:52px}.nt-od svg{width:18px;height:18px;margin-top:7px}.nt-od em{font-size:10px}.nt-pw{width:44px;height:44px;border-radius:14px}.nt-pw svg{width:19px;height:19px}}
.nt-flash.soft{background:radial-gradient(110% 90% at 50% 55%,transparent 50%,rgba(255,40,70,.45))}
.nt-flash.soft.on{animation-duration:.3s}
.nt-wf{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(80% 70% at 50% 45%,rgba(255,240,220,.9),rgba(255,180,120,.4) 60%,transparent);mix-blend-mode:screen}
.nt-wf.on{animation:ntwf .16s ease-out}
@keyframes ntwf{0%{opacity:.25}100%{opacity:0}}
.nt-speed{position:absolute;inset:0;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 45%,rgba(190,240,255,.18) 0 .4deg,transparent .6deg 6deg);-webkit-mask:radial-gradient(circle at 50% 45%,transparent 22%,#000 70%);mask:radial-gradient(circle at 50% 45%,transparent 22%,#000 70%)}
.nt-speed.on{animation:ntsp .6s ease-out}
@keyframes ntsp{0%{opacity:0;transform:scale(1.3)}20%{opacity:.9}100%{opacity:0;transform:scale(1)}}
.nt-fly{position:absolute;z-index:5;pointer-events:none;font:800 22px ${MONO};color:#ffd166;text-shadow:0 0 14px rgba(255,190,40,.8),0 2px 6px rgba(0,0,0,.6);font-variant-numeric:tabular-nums;white-space:nowrap}
.nt-ban.wave{animation:ntwave 2.4s cubic-bezier(.22,1,.36,1) forwards}
.nt-ban.wave b{position:relative;display:inline-block;padding:4px 18px;overflow:hidden}
.nt-ban.wave b::after{content:'';position:absolute;left:0;right:0;height:3px;top:0;background:linear-gradient(90deg,transparent,#fff,transparent);box-shadow:0 0 12px #2ef2ff;animation:ntscan 1s .1s ease-in-out}
@keyframes ntwave{0%{opacity:0;transform:translateX(-60px);letter-spacing:24px;filter:blur(6px)}16%{opacity:1;transform:none;letter-spacing:4px;filter:blur(0)}78%{opacity:1;transform:none}100%{opacity:0;transform:translateX(40px)}}
@keyframes ntscan{0%{top:0}100%{top:100%}}
.nt-pc{transition-property:transform,box-shadow;transition-duration:200ms;transition-timing-function:cubic-bezier(.22,1,.36,1);animation:ntcard2 520ms cubic-bezier(.34,1.4,.64,1) both;animation-delay:calc(var(--i) * 60ms)}
@keyframes ntcard2{0%{opacity:0;transform:translateY(16px) scale(.96)}100%{opacity:1;transform:none}}
.nt-pc:hover,.nt-pc:focus-visible{transform:translateY(-6px);box-shadow:inset 0 0 0 1.5px #ff6fb0,0 26px 50px rgba(255,46,136,.3);outline:none}
.nt-pc em{width:30px;height:30px;border-radius:8px;font:800 14px/27px ${MONO};color:#fff;background:linear-gradient(180deg,#3a3f5c,#22263a);border:1px solid rgba(255,255,255,.22);border-bottom-width:3px;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 6px rgba(0,0,0,.4)}
.nt-res .g3-stars{gap:12px;margin:2px 0 10px}
.nt-res .g3-stars i{width:52px;height:52px}
.nt-res .g3-stars i:not(.on){transform:scale(.8);opacity:.35}
.nt-res .g3-stars i.on{animation:ntstar 900ms ease-out}
@keyframes ntstar{0%{filter:drop-shadow(0 0 0 rgba(255,220,120,0)) brightness(2)}40%{filter:drop-shadow(0 0 18px rgba(255,220,120,.95)) brightness(1.4)}100%{filter:drop-shadow(0 4px 12px rgba(255,190,40,.55))}}
.nt-res .g3-stats b{font-variant-numeric:tabular-nums}
.nt-crw{display:flex;align-items:center;justify-content:center;gap:6px;margin:-4px auto 12px;padding:6px 14px;width:max-content;border-radius:99px;background:rgba(46,242,255,.12);box-shadow:inset 0 0 0 1px rgba(46,242,255,.35)}
.nt-crw b{font:800 20px ${MONO};font-variant-numeric:tabular-nums;color:#c9fbff}.nt-crw small{font-size:12px;font-weight:700;color:rgba(255,255,255,.6)}
.nt-def:not(:empty){padding:10px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(46,242,255,.1),rgba(255,46,136,.08));box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);text-wrap:pretty}
.nt-def b{font-family:${MONO};color:#c9fbff}.nt-def i{color:#ffd166;font-style:normal;font-weight:700}
.nt-logo{position:relative;overflow:hidden}
.nt-logo::after{content:'';position:absolute;inset:-20% -60%;background:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.35) 50%,transparent 58%);mix-blend-mode:overlay;transform:translateX(-70%);animation:ntshine 5s ease-in-out 1.2s infinite;pointer-events:none}
@keyframes ntshine{0%,70%{transform:translateX(-70%)}100%{transform:translateX(70%)}}
.nt-go{animation:ntbreath 2.6s ease-in-out infinite}
@keyframes ntbreath{50%{box-shadow:0 0 0 4px rgba(255,46,136,.16),0 10px 40px rgba(255,46,136,.55)}}
@media (prefers-reduced-motion:reduce){.nt-logo::after,.nt-go,.nt-pc,.nt-ban.wave b::after{animation:none}}
`;
    const ICO = {
        bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
        patch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M12 8.5v7M8.5 12h7" stroke-linecap="round"/></svg>',
        warp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
        ear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
        kb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg>'
    };

    function buildUi() {
        UI = {};
        host = Dc.createElement('div'); host.className = 'nt-stage'; root.appendChild(host);
        const vig = Dc.createElement('div'); vig.className = 'nt-vig'; root.appendChild(vig);
        UI.flash = Dc.createElement('div'); UI.flash.className = 'nt-flash'; root.appendChild(UI.flash);
        UI.wf = Dc.createElement('div'); UI.wf.className = 'nt-wf'; root.appendChild(UI.wf); UI.speed = Dc.createElement('div'); UI.speed.className = 'nt-speed'; root.appendChild(UI.speed);
        const pz = G3.ui.el('button', 'g3-ib nt-pz', G3.ui.ICON.pause); pz.setAttribute('aria-label', 'Pause'); pz.onclick = () => pause(true);
        const wal = G3.ui.el('div', 'g3-pill nt-wal', '💠 <b>0</b>'); UI.wal = wal;
        const tb = G3.ui.topbar(root, [{ k: 'sc', v: '0', label: 'pts' }, { k: 'wv', v: '1', label: 'wave' }], () => close(true), { extra: [wal, pz] });
        UI.pills = tb.pills;
        const hud = Dc.createElement('div'); hud.className = 'nt-hud'; UI.hud = hud;
        hud.innerHTML = '<div class="nt-core"><div class="nt-ch">CORE<em></em><b>100</b></div><div class="nt-hp"><s></s><i></i></div></div>' +
            '<div class="nt-st"><div><b data-s="wpm">0</b><small>WPM</small></div><div><b data-s="acc">100%</b><small>ACC</small></div></div>' +
            '<div class="nt-combo"></div>' +
            '<div class="nt-side"><button class="nt-od" aria-label="Overdrive (Enter)">' + ICO.bolt + '<em>0%</em></button>' +
            '<button class="nt-pw" data-p="shield" aria-label="Core patch (2)">' + ICO.patch + '<em>0</em></button>' +
            '<button class="nt-pw" data-p="slow" aria-label="Time warp (3)">' + ICO.warp + '<em>0</em></button>' +
            '<button class="nt-pw nt-hear" aria-label="Hear the word again">' + ICO.ear + '</button>' +
            '<button class="nt-pw nt-kbt" aria-label="On-screen keyboard">' + ICO.kb + '</button></div>' +
            '<div class="nt-read" aria-live="polite"></div>';
        root.appendChild(hud);
        UI.core = hud.querySelector('.nt-core'); UI.hp = hud.querySelector('.nt-hp'); UI.hpN = hud.querySelector('.nt-ch b'); UI.wallE = hud.querySelector('.nt-ch em');
        UI.wpm = hud.querySelector('[data-s="wpm"]'); UI.acc = hud.querySelector('[data-s="acc"]'); UI.combo = hud.querySelector('.nt-combo');
        UI.od = hud.querySelector('.nt-od'); UI.odE = UI.od.querySelector('em'); UI.shield = hud.querySelector('[data-p="shield"]'); UI.slow = hud.querySelector('[data-p="slow"]'); UI.hear = hud.querySelector('.nt-hear'); UI.read = hud.querySelector('.nt-read');
        UI.od.onclick = () => overdrive(); UI.shield.onclick = () => repair(); UI.slow.onclick = () => warp(); UI.hear.onclick = () => sayAgain();
        hud.querySelector('.nt-kbt').onclick = () => { const d = D(); d.kb = !UI.kbOn; save(); setKb(d.kb); G3.sfx.tap(); };
        /* on-screen keyboard: pointerdown for zero delay */
        const kb = Dc.createElement('div'); kb.className = 'nt-kb'; kb.setAttribute('aria-hidden', 'true');
        kb.innerHTML = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => '<div class="r r' + (i + 1) + '">' + [...r].map((c) => '<button data-k="' + c + '" tabindex="-1">' + c + '</button>').join('') + (i === 2 ? '<button data-k="bs" class="w" tabindex="-1" aria-label="Backspace">⌫</button>' : '') + '</div>').join('');
        kb.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); const k = b.getAttribute('data-k'); if (k === 'bs') backspace(); else { const ok = typeChar(k) !== false; const c = ok ? 'dn' : 'bad'; b.classList.add(c); setTimeout(() => b.classList.remove(c), ok ? 110 : 260); return; } b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); });
        kb.addEventListener('contextmenu', (e) => e.preventDefault());
        root.appendChild(kb); UI.kb = kb; UI.keys = {}; kb.querySelectorAll('[data-k]').forEach((b) => { UI.keys[b.getAttribute('data-k')] = b; });
        /* hidden input: physical keyboards and IME / Android virtual keyboards */
        const ime = Dc.createElement('input'); ime.className = 'nt-ime'; ime.type = 'text'; ime.setAttribute('autocomplete', 'off'); ime.setAttribute('autocorrect', 'off'); ime.setAttribute('autocapitalize', 'off'); ime.setAttribute('spellcheck', 'false'); ime.setAttribute('aria-label', 'Type the word');
        let comp = false;
        ime.addEventListener('compositionstart', () => { comp = true; });
        ime.addEventListener('compositionend', () => { comp = false; flushIme(); });
        ime.addEventListener('input', (e) => { if (comp || e.isComposing) return; flushIme(); });
        function flushIme() { const v = ime.value; ime.value = ''; for (const c of v) typeChar(c); }
        root.appendChild(ime); UI.ime = ime;
        /* screens */
        UI.scr = null;
        root.addEventListener('click', onClick);
    }
    function onClick(e) {
        const a = e.target.closest('[data-a],[data-mode],[data-perk],[data-tab],[data-item]'); if (!a || !root.contains(a)) return;
        if (a.hasAttribute('data-perk')) { takePerk(+a.getAttribute('data-perk')); return; }
        if (a.hasAttribute('data-mode')) { const k = a.getAttribute('data-mode'); if (MODES[k] && k !== S.modeK) { S.modeK = k; G3.sfx.tap(); G3.buzz(8); menu(true); } return; }
        if (a.hasAttribute('data-tab')) { G3.sfx.tap(); shop(+a.getAttribute('data-tab')); return; }
        if (a.hasAttribute('data-item')) { shopAct(a.getAttribute('data-item')); return; }
        const act = a.getAttribute('data-a');
        if (act === 'start') { G3.sfx.ok(); start(); }
        else if (act === 'shop') { G3.sfx.tap(); shop(0); }
        else if (act === 'how') { G3.sfx.tap(); how(); }
        else if (act === 'menu') { G3.sfx.tap(); menu(); }
        else if (act === 'gift') gift();
        else if (act === 'resume') pause(false);
        else if (act === 'quit') { G3.sfx.tap(); hideScreen(); clearAll(); showHud(false); setKb(false); menu(); }
    }
    function screen(html, cls) {
        hideScreen(true); const s = Dc.createElement('div'); s.className = 'nt-scr ' + (cls || ''); s.innerHTML = html; root.appendChild(s); UI.scr = s;
        requestAnimationFrame(() => s.classList.add('on'));
        const f = s.querySelector('button'); if (f && !coarse()) setTimeout(() => { if (s.isConnected) f.focus({ preventScroll: true }); }, 240);
        return s;
    }
    function hideScreen(now) { const s = UI.scr; if (!s) return; UI.scr = null; if (now) { s.remove(); return; } s.classList.remove('on'); s.style.pointerEvents = 'none'; setTimeout(() => s.remove(), 260); }
    function menu(keepAnim) {
        S.mode = 'menu'; clearAll(); setKb(false); showHud(false); blurIme(); if (UI.res) { try { UI.res.close(); } catch (e) { } UI.res = null; }
        root.classList.add('menu'); UI.shopAnim = false; const d = D(), best = d.best[S.modeK] || 0, learned = Object.keys(d.learned).length; UI.wal.querySelector('b').textContent = fmt(d.cr);
        const s = screen('<div class="nt-menu"><div class="nt-logo"><b>NEON</b><b>TYPER</b><small>Night shift</small></div>' +
            '<div class="nt-modes" role="radiogroup" aria-label="Mode">' + Object.keys(MODES).map((k) => '<button role="radio" aria-checked="' + (S.modeK === k) + '" class="' + (S.modeK === k ? 'on' : '') + '" data-mode="' + k + '">' + MODE_IC[k] + MODES[k].n + '</button>').join('') + '</div>' +
            '<p class="nt-d">' + esc(MODES[S.modeK].d) + '</p>' +
            '<div class="nt-stt"><div><b>' + fmt(best) + '</b><small>Best · ' + MODES[S.modeK].n + '</small></div><div><b>' + rank(d.top) + '</b><small>Rank</small></div><div><b>' + fmt(learned) + '</b><small>Words learned</small></div></div>' +
            '<button class="g3-btn pri nt-go" data-a="start">Start shift</button>' +
            '<div class="nt-row2"><button class="g3-btn ghost" data-a="shop">Shop · 💠 ' + fmt(d.cr) + '</button><button class="g3-btn ghost" data-a="how">How to play</button></div></div>');
        if (keepAnim) { const m = s.querySelector('.nt-menu'); if (m) m.style.animation = 'none'; s.classList.add('on'); }
    }
    function how() {
        S.mode = 'how';
        screen('<div class="nt-pan"><h2>How to play</h2><div class="nt-how">' +
            '<div><i>⌨️</i><span><b>Lock and type</b>Type the first letter of a drone\'s word to lock it. Finish the word to shoot it down. Backspace unlocks.</span></div>' +
            '<div><i>🌐</i><span><b>Translate</b>The drone shows an Uzbek word. Type the English. When a drone gets close, its first letter appears.</span></div>' +
            '<div><i>🛸</i><span><b>Drones</b>Scouts are quick. Carriers drop two scouts. Red bombers hit your core hard. The Sentinel boss has three armour plates.</span></div>' +
            '<div><i>⚡</i><span><b>Overdrive</b>Words with no mistakes charge it. Full? Press Enter or tap ⚡ to blast every drone.</span></div>' +
            '<div><i>🃏</i><span><b>Perks</b>After every wave, pick one upgrade for this shift.</span></div></div>' +
            '<button class="g3-btn pri" style="width:100%" data-a="menu">Back</button></div>', 'dim');
    }
    /* ---------- shop ---------- */
    let shopTab = 0;
    const isOwn = (it) => !it.p || D().own.indexOf(it.id) >= 0;
    const isOn = (it) => { const e = D().eq[it.slot]; return e ? e === it.id : !it.p; };
    function shop(tab) {
        S.mode = 'shop'; if (tab != null) shopTab = tab; const d = D(), T0 = SHOP[shopTab], giftOk = d.gift !== dayK();
        const items = T0.items.map((it) => {
            const have = d.inv[it.id] || 0, own = it.kind === 'look' && isOwn(it), on = it.kind === 'look' && isOn(it);
            const tag = it.kind === 'look' ? (on ? 'Using' : own ? 'Use' : '💠 ' + it.p) : '💠 ' + it.p;
            return '<button class="nt-it ' + (on ? 'on ' : '') + (!own && it.p > d.cr ? 'poor' : '') + '" data-item="' + it.id + '"><i style="' + (it.bg ? 'background:' + it.bg : '') + '">' + it.ic + '</i><b>' + esc(it.n) + '</b><small>' + esc(it.d) + '</small><em>' + tag + '</em>' + (it.kind === 'use' ? '<u>×' + have + '</u>' : '') + '</button>';
        }).join('');
        const s = screen('<div class="nt-pan nt-shop"><h2>Neon shop</h2><div class="nt-bal"><span>💠 ' + fmt(d.cr) + '</span></div>' +
            '<button class="nt-gift ' + (giftOk ? '' : 'off') + '" data-a="gift"><i>🎁</i><span><b>' + (giftOk ? 'Free daily gift' : 'Gift collected today') + '</b><small>' + (giftOk ? 'Tap to open: +30 💠' : 'Come back tomorrow for a new gift') + '</small></span></button>' +
            '<div class="nt-tabs">' + SHOP.map((t, i) => '<button class="' + (i === shopTab ? 'on' : '') + '" data-tab="' + i + '">' + t.n + '</button>').join('') + '</div>' +
            '<p class="nt-fine">' + esc(T0.note) + '</p><div class="ks">' + items + '</div>' +
            '<p class="nt-fine" style="margin-top:12px">Earn 💠 for every drone, 12 for a Sentinel boss and 3 for every wave you clear.</p>' +
            '<button class="g3-btn pri" style="width:100%" data-a="menu">Back</button></div>', 'dim');
        const p = s.querySelector('.nt-pan'); if (p && UI.shopAnim) p.style.animation = 'none'; UI.shopAnim = true;
    }
    function shopAct(id) {
        const d = D(), it = SHOP.reduce((a, t) => a || t.items.find((x) => x.id === id && (t === SHOP[shopTab])), null); if (!it) return;
        const need = (n) => { G3.sfx.bad(); toast('You need 💠 ' + (n - d.cr) + ' more'); };
        if (it.kind === 'look') {
            if (isOwn(it)) { if (isOn(it)) return; G3.sfx.tap(); }
            else { if (d.cr < it.p) return need(it.p); d.cr -= it.p; d.own.push(it.id); G3.sfx.win(); toast(it.n + ' unlocked!'); }
            d.eq[it.slot] = it.id; applyLooks();
        } else {
            const have = d.inv[it.id] || 0; if (it.max && have >= it.max) { G3.sfx.tap(); toast('You can hold up to ' + it.max); return; }
            if (d.cr < it.p) return need(it.p); d.cr -= it.p; d.inv[it.id] = have + 1; G3.sfx.coin(); toast(it.n + ' +1', 1200);
        }
        save(); shop();
    }
    function gift() { const d = D(), t = dayK(); if (d.gift === t) { G3.sfx.tap(); toast('Your next gift is ready tomorrow'); return; } d.gift = t; d.cr += 30; G3.sfx.win(); G3.fx.confetti(st, { x: 0, y: 4, z: TURZ - 2 }, { n: 80 }); toast('+30 💠!'); save(); shop(); }
    UI = {};

    /* ---------- reward feedback ---------- */
    function flyPts(x, y, pts) {
        const pill = UI.pills && UI.pills.sc && UI.pills.sc.el; const e = Dc.createElement('div'); e.className = 'nt-fly'; e.textContent = '+' + pts; e.style.left = x + 'px'; e.style.top = y + 'px'; root.appendChild(e);
        const rb = root.getBoundingClientRect(), pb = pill ? pill.getBoundingClientRect() : { left: 40, top: 10, width: 60, height: 30 };
        const dx = pb.left - rb.left + pb.width / 2 - x, dy = pb.top - rb.top + pb.height / 2 - y;
        if (G3.REDUCED) { later(() => e.remove(), 500); return; }
        const a = e.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.25)', opacity: 1, offset: .18 }, { transform: 'translate(calc(-50% + ' + dx * .45 + 'px),calc(-50% + ' + (dy * .45 - 70) + 'px)) scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(.45)', opacity: .3 }], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' });
        a.onfinish = () => { e.remove(); if (pill && isOpen) pill.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .35 }, { transform: 'scale(.97)', offset: .7 }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }); };
    }
    function countUp(el, to, ms, fmtF, tick) {
        const t0 = performance.now(); let last = -1;
        const f = (now) => { if (!el.isConnected) return; const k = Math.min(1, (now - t0) / ms), v = to * (1 - Math.pow(1 - k, 3)); const r = Math.round(v); if (r !== last) { last = r; el.textContent = fmtF(r); if (tick && r) tick(r); } if (k < 1) requestAnimationFrame(f); };
        if (G3.REDUCED) el.textContent = fmtF(to); else requestAnimationFrame(f);
    }
    function resultFx(sheet, best) {
        const card = sheet.querySelector('.g3-card'); if (!card) return; card.classList.add('nt-res');
        const st3 = card.querySelectorAll('.g3-stats b'), vals = [S.res.wpm, S.res.acc, S.maxCombo], suf = ['', '%', ''];
        st3.forEach((b, i) => countUp(b, vals[i] || 0, 900 + i * 150, (v) => v + suf[i]));
        const h2 = card.querySelector('h2'); const cr = Dc.createElement('div'); cr.className = 'nt-crw'; cr.innerHTML = '<span>💠</span><b>+0</b><small>credits</small>'; if (h2) h2.after(cr);
        let lt = 0; later(() => countUp(cr.querySelector('b'), S.cr, 800, (v) => '+' + v, () => { const n = performance.now(); if (n - lt > 70) { lt = n; G3.sfx.tick(); } }), 500);
        if (best) later(() => { G3.fx.confetti(st, { x: 0, y: 6, z: TURZ - 3 }, { n: 140 }); G3.sfx.win(); }, 700);
    }
    /* overdrive: chromatic aberration + radial speed lines as one cheap pass (only enabled for 0.6 s) */
    function odPass() {
        if (!st.composer || !T.ShaderPass) return;
        try {
            const p = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, uA: { value: 0 }, uT: { value: 0 } },
                vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
                fragmentShader: 'uniform sampler2D tDiffuse;uniform float uA;uniform float uT;varying vec2 vUv;float h(float x){return fract(sin(x*91.3)*43758.5);}void main(){vec2 d=vUv-.5;float L=length(d);vec2 o=d*uA*.012*L*2.;vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);float a=atan(d.y,d.x);float s=step(.82,h(floor(a*60.)+floor(uT*24.)));c+=vec3(.7,.95,1.)*s*smoothstep(.25,.65,L)*uA*.14;gl_FragColor=vec4(c,1.);}' });
            p.enabled = false; const ps = st.composer.passes; let ix = ps.findIndex((x) => T.OutputPass && x instanceof T.OutputPass); if (ix < 0) ix = ps.length - 1; st.composer.insertPass(p, Math.max(1, ix)); Z.odPass = p;
        } catch (e) { Z.odPass = null; }
    }

    /* ---------- HUD updates ---------- */
    function showHud(on) { UI.hud.classList.toggle('on', !!on); root.classList.toggle('menu', !on && (S.mode === 'menu' || S.mode === 'shop' || S.mode === 'how')); }
    function hud() {
        if (!UI.hud) return; const d = D();
        UI.pills.sc.set(fmt(S.score)); UI.pills.wv.set(S.wave);
        const p = clamp(S.hp / 100, 0, 1); UI.hp.style.setProperty('--p', p); UI.hp.classList.toggle('mid', p <= .6 && p > .3); UI.hp.classList.toggle('lo', p <= .3);
        UI.hpN.textContent = Math.ceil(S.hp); UI.wallE.textContent = S.wall ? '🛡 ' + S.wall : '';
        UI.hear.style.display = S.modeK === 'listen' ? '' : 'none';
        odHud(); pwHud(); comboHud(); readout(); void d;
    }
    function odHud() { if (!UI.od) return; UI.od.style.setProperty('--p', S.od); UI.od.classList.toggle('full', S.od >= 100); UI.odE.textContent = S.od >= 100 ? 'GO' : Math.floor(S.od) + '%'; }
    function pwHud() {
        const inv = D().inv; UI.shield.querySelector('em').textContent = inv.shield || 0; UI.shield.classList.toggle('z', !inv.shield);
        UI.slow.querySelector('em').textContent = S.slowT > 0 ? Math.ceil(S.slowT) + 's' : (inv.slow || 0); UI.slow.classList.toggle('z', !inv.slow && !(S.slowT > 0)); UI.slow.classList.toggle('on', S.slowT > 0);
    }
    function comboHud() {
        if (!UI.combo) return; const on = S.combo >= 3; UI.combo.classList.toggle('on', on);
        if (on) { const h = '<b>' + S.combo + '</b><span>COMBO<i>×' + S.mult + '</i></span>'; UI.combo.classList.toggle('c2', S.mult >= 1.5 && S.mult < 2); UI.combo.classList.toggle('c3', S.mult >= 2); if (UI.combo.innerHTML !== h) { UI.combo.innerHTML = h; if (!G3.REDUCED) UI.combo.animate([{ transform: 'translateX(-50%) scale(1.45)' }, { transform: 'translateX(-50%) scale(.94)', offset: .55 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }); } }
    }
    function statsHud() {
        const mins = Math.max(1 / 60, S.playT / 60), wpm = S.playT > 3 ? Math.round(S.chars / 5 / mins) : 0, acc = S.ok + S.bad ? Math.round(S.ok / (S.ok + S.bad) * 100) : 100;
        UI.wpm.textContent = wpm; UI.acc.textContent = acc + '%';
    }
    function readout() {
        const e = UI.read; if (!e) return; const d = S.lock; let next = null;
        if (!d || S.drones.indexOf(d) < 0) { e.innerHTML = S.hint && (S.mode === 'play' || S.mode === 'pause') ? '<small>' + (S.modeK === 'tr' ? 'Type the English word for a drone' : S.modeK === 'listen' ? 'Type the word you hear' : 'Type the first letter of a word') + '</small>' : ''; }
        else {
            const hide = S.modeK !== 'type'; next = d.ans[d.typed];
            e.innerHTML = (d.err > 0 ? '<b class="x">\u2715 </b>' : '') + (S.modeK === 'tr' ? '<u>' + esc(d.uz) + '</u>' : '') + [...d.ans].map((c, i) => '<span class="' + (i < d.typed ? 'ok' : i === d.typed ? 'cur' : '') + '">' + (c === ' ' ? '&nbsp;' : hide && i >= d.typed ? '_' : esc(c)) + '</span>').join('');
        }
        e.classList.toggle('nil', !e.innerHTML || (!UI.kbOn && !!d && S.drones.indexOf(d) >= 0));
        /* type mode: hint the next key on the on-screen keyboard */
        if (UI.nx) UI.nx.classList.remove('nx'); UI.nx = S.modeK === 'type' && next && UI.keys[next] ? UI.keys[next] : null; if (UI.nx) UI.nx.classList.add('nx');
    }
    function banner(t, s, hot, wave) { const b = Dc.createElement('div'); b.className = 'nt-ban' + (hot ? ' hot' : '') + (wave ? ' wave' : ''); b.innerHTML = '<b>' + esc(t) + '</b>' + (s ? '<small>' + esc(s) + '</small>' : ''); root.appendChild(b); later(() => b.remove(), 2300); }
    function toast(m, ms) { G3.ui.toast(root, m, ms || 1600); }
    function sayAgain() { const d = S.lock || S.drones.slice().sort((a, b) => b.k - a.k)[0]; if (d) speak(d.ans); }
    function setKb(on) {
        UI.kbOn = !!on; UI.kb.classList.toggle('on', UI.kbOn); root.classList.toggle('kboff', !UI.kbOn);
        const h = UI.kbOn ? UI.kb.offsetHeight : 0; root.style.setProperty('--kbh', h + 'px');
        if (S.mode === 'play') { if (UI.kbOn) blurIme(); else focusIme(true); }
    }
    function focusIme(force) { if (!UI.ime || S.mode !== 'play') return; if (UI.kbOn && !force) return; if (!force && coarse()) return; try { UI.ime.focus({ preventScroll: true }); } catch (e) { } }
    function blurIme() { try { if (UI.ime && Dc.activeElement === UI.ime) UI.ime.blur(); } catch (e) { } }
    function layout() {
        if (!Z) return; const w = st.w, h = st.h, port = w / h < 1;
        Z.cam = port ? { pos: [0, 7.6, 25], tgt: [0, 6.6, -30], fov: 64 } : { pos: [0, 9.8, 31], tgt: [0, 5.2, -30], fov: 44 };
        Z.mcam = port ? { pos: [4, 7.6, 24], tgt: [-.3, -1.4, 4.6], fov: 58 } : { pos: [-8.5, 2.6, 15.5], tgt: [3.6, 4.4, -12], fov: 48 };
        Z.dScale = port ? 1.25 : 1; Z.minPx = port ? 72 : 110; Z.port = port;
        if (UI.kbOn) root.style.setProperty('--kbh', UI.kb.offsetHeight + 'px');
        Z.labPx = clamp(w * (port ? .34 : .11), 120, 170);
    }

    /* ---------- keys ---------- */
    function onKey(e) {
        if (!isOpen) return; if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.isComposing || e.keyCode === 229) return; /* the hidden input handles IME text */
        const k = e.key;
        if (k === 'Escape') { if (S.mode === 'play') { pause(true); e.preventDefault(); } else if (S.mode === 'pause') { pause(false); e.preventDefault(); } return; }
        if (S.mode === 'perk') { if (/^[123]$/.test(k)) { takePerk(+k - 1); e.preventDefault(); } return; }
        if (S.mode !== 'play') return;
        if (k === 'Enter' || k === '1') { overdrive(); e.preventDefault(); return; }
        if (k === '2') { repair(); e.preventDefault(); return; } if (k === '3') { warp(); e.preventDefault(); return; }
        if (k === 'Backspace') { backspace(); e.preventDefault(); return; }
        if (k === '?' || k === '/') { sayAgain(); e.preventDefault(); return; }
        if (k.length === 1 && /[a-zA-Z' ]/.test(k)) { const ok = typeChar(k) !== false; e.preventDefault(); const b = UI.keys[k.toLowerCase()]; if (b && UI.kbOn) { const c = ok ? 'dn' : 'bad'; b.classList.add(c); setTimeout(() => b.classList.remove(c), ok ? 110 : 260); } }
    }

    /* ====================================================================
       OPEN / CLOSE
       ==================================================================== */
    async function open(opts) {
        opts = opts || {};
        if (isOpen) return;
        if (!G3.glOk()) { if (typeof kgOpen === 'function') kgOpen('typer'); return; }
        isOpen = true; fromPop = false;
        root = G3.ui.root('g3-typer', { label: 'Neon Typer', bg: '#05040b' });
        if (!Dc.getElementById('nt3-css')) { const s = Dc.createElement('style'); s.id = 'nt3-css'; s.textContent = CSS; Dc.head.appendChild(s); }
        const done = G3.ui.loading(root);
        prevSp = W.__spPause; W.__spPause = true;
        try { history.pushState({ g3: 'typer' }, ''); } catch (e) { }
        popH = () => { if (isOpen) { fromPop = true; close(false); } }; W.addEventListener('popstate', popH);
        try { await G3.load(); } catch (e) { done(); close(false); if (typeof kgOpen === 'function') kgOpen('typer'); return; }
        if (!isOpen) return;
        T = W.THREE;
        buildUi();
        st = G3.stage(host, { env: false, fov: 60, post: true, bloom: { strength: .55, radius: .42, threshold: .95 }, vignette: { offset: 1.0, darkness: 1.15 }, exposure: 1.05 });
        root.classList.toggle('post', !!st.composer);
        try { buildWorld(); } catch (e) { console.error(e); }
        Z.camK = 1; Z.bloom0 = st.bloom ? st.bloom.strength : 0; odPass(); st.onResize = layout; layout();
        st.add(frame); st.start();
        keyH = onKey; W.addEventListener('keydown', keyH, true); try { offHide = G3.ui.onHide(() => { if (S.mode === 'play') pause(true); hush(); }); } catch (e) { }
        if (opts.mode && MODES[opts.mode]) S.modeK = opts.mode;
        S.drones = []; S.lock = null; S.hp = 100; S.od = 0; S.wall = 0; S.wave = 0; S.score = 0; S.slowT = 0;
        menu(); done();
        if (Dc.fonts && Dc.fonts.ready) Dc.fonts.ready.then(() => { if (isOpen) S.drones.forEach(drawLabel); });
    }
    function close(fromUi) {
        if (!isOpen) return; isOpen = false;
        hush(); timers.forEach(clearTimeout); timers.clear(); if (defAbort) { try { defAbort.abort(); } catch (e) { } defAbort = null; }
        if (keyH) W.removeEventListener('keydown', keyH, true); keyH = null; if (offHide) { try { offHide(); } catch (e) { } offHide = null; }
        if (popH) W.removeEventListener('popstate', popH); popH = null;
        try { S.drones.slice().forEach((d) => { d.tex.dispose(); d.lab.material.dispose(); }); } catch (e) { }
        S.drones = []; S.lock = null; S.mode = 'menu';
        if (st) { try { if (Z && Z.envRT) { st.scene.environment = null; Z.envRT.dispose(); } if (Z) { Z.own.forEach((t) => t.dispose()); if (Z.odPass) Z.odPass.material.dispose(); if (Z.holoT) Z.holoT.dispose(); } } catch (e) { } st.dispose(); st = null; }
        Z = null;
        if (AC) { try { AC.close(); } catch (e) { } AC = null; MG = null; NB = null; }
        if (root) { root.remove(); root = null; } host = null; UI = {};
        W.__spPause = prevSp;
        if (fromUi && !fromPop) { try { if (history.state && history.state.g3 === 'typer') history.back(); } catch (e) { } }
        try { if (typeof W.gmRender === 'function') W.gmRender(); } catch (e) { }
        W.dispatchEvent(new CustomEvent('g3:closed', { detail: { id: 'typer' } }));
    }

    W.G3G = W.G3G || {};
    W.G3G.typer = { open, close, root: '#g3-typer', _S: S, _type: (c) => typeChar(c), _start: () => start(), _over: () => { S.hp = 1; S.wall = 0; if (S.drones[0]) { S.drones[0].k = .999; } }, _perk: (i) => takePerk(i), _tier: () => st && st.tier, _scene: () => st && st.scene, _step: (dt, n) => { if (!st) return; st.stop(); for (let i = 0; i < (n || 1); i++) frame(dt); st.render(); }, _run: () => st && st.start() };
})();
