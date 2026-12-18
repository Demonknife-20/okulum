// Sınıflara göre ayrılmış İngilizce müfredatı ve saf ders/puanlama yardımcıları.
// 1. sınıftan 12. sınıfa kadar her sınıf düzeyi için üniteler içerir.

export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const GRADE_META = {
  1: { label: '1. Sınıf', desc: 'İlk kelimeler, renkler ve sayılar' },
  2: { label: '2. Sınıf', desc: 'Hayvanlar, oyuncaklar ve basit ifadeler' },
  3: { label: '3. Sınıf', desc: 'Duygular, aile ve günlük eylemler' },
  4: { label: '4. Sınıf', desc: 'Sınıf kuralları, ülkeler ve hobiler' },
  5: { label: '5. Sınıf', desc: 'Selamlaşma, yönler, oyunlar ve sağlık' },
  6: { label: '6. Sınıf', desc: 'Günlük yaşam, yiyecekler, hava durumu ve tatil' },
  7: { label: '7. Sınıf', desc: 'Görünüş, spor, biyografi ve çevre' },
  8: { label: '8. Sınıf', desc: 'Arkadaşlık, teknoloji, mutfak ve gezegenler' },
  9: { label: '9. Sınıf', desc: 'Çevreler, filmler, afetler ve dünya mirası' },
  10: { label: '10. Sınıf', desc: 'Okul yaşamı, planlar, efsaneler ve dijital çağ' },
  11: { label: '11. Sınıf', desc: 'Gelecek hedefleri, zor zamanlar ve değerler' },
  12: { label: '12. Sınıf', desc: 'Akademik ifade, küresel sorunlar ve psikoloji' },
};

export const UNITS_BY_GRADE = {
  1: [
    {
      id: 'g1-greet', emoji: '👋', title: 'Selamlaşma', sub: 'Hello & Goodbye',
      words: [['hello', 'merhaba'], ['hi', 'selam'], ['goodbye', 'hoşça kal'], ['good morning', 'günaydın'], ['yes', 'evet'], ['no', 'hayır'], ['please', 'lütfen'], ['thank you', 'teşekkürler']],
      sents: [
        ['{Hello}! My name is Ece.', 'Merhaba! Benim adım Ece.', ['Apple', 'Red']],
        ['Good {morning}, teacher!', 'Günaydın, öğretmenim!', ['goodbye', 'apple']],
        ['How {are} you?', 'Nasılsın?', ['is', 'am']],
        ['I {am} fine, thank you.', 'İyiyim, teşekkürler.', ['is', 'are']],
        ['{Goodbye}, see you soon!', 'Hoşça kal, yakında görüşürüz!', ['Please', 'Yes']],
      ],
    },
    {
      id: 'g1-colors', emoji: '🎨', title: 'Renkler', sub: 'Colors',
      words: [['red', 'kırmızı'], ['blue', 'mavi'], ['yellow', 'sarı'], ['green', 'yeşil'], ['orange', 'turuncu'], ['pink', 'pembe'], ['white', 'beyaz'], ['black', 'siyah']],
      sents: [
        ['The apple {is} red.', 'Elma kırmızıdır.', ['are', 'am']],
        ['I like {blue} balloons.', 'Mavi balonları severim.', ['cat', 'hello']],
        ['The sun is {yellow}.', 'Güneş sarıdır.', ['black', 'book']],
        ['Grass is {green}.', 'Çimen yeşildir.', ['pink', 'table']],
        ['My cat is {white} and black.', 'Kedim beyaz ve siyahtır.', ['hello', 'four']],
      ],
    },
    {
      id: 'g1-numbers', emoji: '🔢', title: 'Sayılar', sub: 'Numbers 1-10',
      words: [['one', 'bir'], ['two', 'iki'], ['three', 'üç'], ['four', 'dört'], ['five', 'beş'], ['six', 'altı'], ['seven', 'yedi'], ['ten', 'on']],
      sents: [
        ['I have {two} hands.', 'İki elim var.', ['blue', 'cat']],
        ['There are {five} pencils.', 'Beş kalem var.', ['red', 'hello']],
        ['I am {seven} years old.', 'Yedi yaşındayım.', ['green', 'desk']],
        ['Count from {one} to ten.', 'Birden ona kadar say.', ['pink', 'yes']],
        ['Show me {three} fingers.', 'Bana üç parmak göster.', ['black', 'bye']],
      ],
    },
  ],
  2: [
    {
      id: 'g2-animals', emoji: '🐾', title: 'Hayvanlar', sub: 'Animals',
      words: [['cat', 'kedi'], ['dog', 'köpek'], ['bird', 'kuş'], ['fish', 'balık'], ['rabbit', 'tavşan'], ['turtle', 'kaplumbağa'], ['monkey', 'maymun'], ['elephant', 'fil']],
      sents: [
        ['The {cat} sleeps on the sofa.', 'Kedi kanepede uyur.', ['fish', 'table']],
        ['A {bird} can fly high.', 'Bir kuş yükseğe uçabilir.', ['turtle', 'desk']],
        ['The {fish} swims in the water.', 'Balık suda yüzer.', ['elephant', 'book']],
        ['Look at that big {elephant}.', 'Şu büyük file bak.', ['bird', 'pencil']],
        ['My {dog} loves to run.', 'Köpeğim koşmayı sever.', ['bag', 'door']],
      ],
    },
    {
      id: 'g2-classroom', emoji: '🖍️', title: 'Sınıf Eşyaları', sub: 'In the Classroom',
      words: [['book', 'kitap'], ['pencil', 'kalem'], ['eraser', 'silgi'], ['ruler', 'cetvel'], ['bag', 'çanta'], ['desk', 'sıra'], ['chair', 'sandalye'], ['board', 'tahta']],
      sents: [
        ['Open your {book}, please.', 'Lütfen kitabını aç.', ['chair', 'bird']],
        ['Put the pencil in the {bag}.', 'Kalemi çantaya koy.', ['fish', 'sky']],
        ['Sit on your {chair}.', 'Sandalyene otur.', ['ruler', 'eraser']],
        ['Clean the {board}, please.', 'Lütfen tahtayı sil.', ['dog', 'red']],
        ['Can I borrow your {eraser}?', 'Silgini ödünç alabilir miyim?', ['elephant', 'bed']],
      ],
    },
    {
      id: 'g2-body', emoji: '🙋', title: 'Vücudumuz', sub: 'Body Parts',
      words: [['head', 'baş'], ['eye', 'göz'], ['ear', 'kulak'], ['nose', 'burun'], ['mouth', 'ağız'], ['hand', 'el'], ['arm', 'kol'], ['foot', 'ayak']],
      sents: [
        ['Touch your {nose}.', 'Burnuna dokun.', ['chair', 'blue']],
        ['Close your {eyes} now.', 'Şimdi gözlerini kapat.', ['books', 'ears']],
        ['Wash your {hands} before lunch.', 'Öğle yemeğinden önce ellerini yıka.', ['noses', 'heads']],
        ['Raise your right {hand}.', 'Sağ elini kaldır.', ['foot', 'mouth']],
        ['I listen with my {ears}.', 'Kulaklarımla dinlerim.', ['eyes', 'feet']],
      ],
    },
  ],
  3: [
    {
      id: 'g3-family', emoji: '👨‍👩‍👧', title: 'Ailem', sub: 'My Family',
      words: [['mother', 'anne'], ['father', 'baba'], ['sister', 'kız kardeş'], ['brother', 'erkek kardeş'], ['grandmother', 'büyükanne'], ['grandfather', 'büyükbaba'], ['aunt', 'teyze / hala'], ['uncle', 'amca / dayı']],
      sents: [
        ['This {is} my mother.', 'Bu benim annem.', ['are', 'am']],
        ['She {is} my little sister.', 'O benim küçük kız kardeşim.', ['am', 'are']],
        ['I love my {family} very much.', 'Ailemi çok seviyorum.', ['desk', 'pencil']],
        ['My {grandfather} tells funny stories.', 'Büyükbabam komik hikayeler anlatır.', ['sister', 'eraser']],
        ['Who {is} that boy?', 'Şu erkek çocuk kim?', ['are', 'am']],
      ],
    },
    {
      id: 'g3-feelings', emoji: '😊', title: 'Duygular', sub: 'Feelings',
      words: [['happy', 'mutlu'], ['sad', 'üzgün'], ['tired', 'yorgun'], ['hungry', 'aç'], ['thirsty', 'susamış'], ['angry', 'kızgın'], ['excited', 'heyecanlı'], ['surprised', 'şaşkın']],
      sents: [
        ['I feel {happy} today.', 'Bugün mutlu hissediyorum.', ['table', 'pencil']],
        ['He is {hungry} after school.', 'Okuldan sonra karnı aç.', ['blue', 'chair']],
        ['Are you {tired} from running?', 'Koşmaktan yorgun musun?', ['hungry', 'window']],
        ['I am {thirsty}; I need water.', 'Susadım; suya ihtiyacım var.', ['angry', 'sad']],
        ['She looks {excited} about the trip.', 'Gezi için heyecanlı görünüyor.', ['book', 'bread']],
      ],
    },
    {
      id: 'g3-weather', emoji: '☀️', title: 'Hava Durumu', sub: 'Weather',
      words: [['sunny', 'güneşli'], ['rainy', 'yağmurlu'], ['windy', 'rüzgarlı'], ['cloudy', 'bulutlu'], ['snowy', 'karlı'], ['hot', 'sıcak'], ['cold', 'soğuk'], ['warm', 'ılık']],
      sents: [
        ['It is {sunny} and warm today.', 'Bugün hava güneşli ve ılık.', ['snowy', 'desk']],
        ['Take an umbrella; it is {rainy}.', 'Şemsiye al; hava yağmurlu.', ['hot', 'sunny']],
        ['Wear your coat when it is {cold}.', 'Hava soğukken montunu giy.', ['hot', 'warm']],
        ['Children play in the {snowy} park.', 'Çocuklar karlı parkta oynar.', ['hot', 'sunny']],
        ['Look at the sky; it is {cloudy}.', 'Gökyüzüne bak; bulutlu.', ['hungry', 'happy']],
      ],
    },
  ],
  4: [
    {
      id: 'g4-rules', emoji: '🏫', title: 'Sınıf Kuralları', sub: 'Classroom Rules',
      words: [['open', 'açmak'], ['close', 'kapatmak'], ['listen', 'dinlemek'], ['speak', 'konuşmak'], ['stand up', 'ayağa kalkmak'], ['sit down', 'oturmak'], ['quiet', 'sessiz'], ['turn on', 'açmak (cihaz)']],
      sents: [
        ['Please {listen} to your teacher.', 'Lütfen öğretmenini dinle.', ['open', 'eat']],
        ['Be {quiet} in the library.', 'Kütüphanede sessiz ol.', ['loud', 'sunny']],
        ['{Close} the window, please.', 'Lütfen pencereyi kapat.', ['Listen', 'Sit']],
        ['May I {come} in?', 'İçeri girebilir miyim?', ['go', 'open']],
        ['Give me the {pencil}, please.', 'Lütfen bana kalemi ver.', ['weather', 'happy']],
      ],
    },
    {
      id: 'g4-countries', emoji: '🌍', title: 'Ülkeler ve Milletler', sub: 'Nationality',
      words: [['country', 'ülke'], ['nationality', 'milliyet'], ['flag', 'bayrak'], ['capital', 'başkent'], ['north', 'kuzey'], ['south', 'güney'], ['east', 'doğu'], ['west', 'batı']],
      sents: [
        ['Where {are} you from?', 'Nerelisin?', ['is', 'am']],
        ['I am from {Türkiye}.', 'Türkiyeliyim.', ['happy', 'north']],
        ['Ankara is the {capital} city.', 'Ankara başkenttir.', ['flag', 'west']],
        ['The Black Sea is in the {north}.', 'Karadeniz kuzeydedir.', ['flag', 'country']],
        ['What {nationality} is your friend?', 'Arkadaşının milliyeti ne?', ['weather', 'family']],
      ],
    },
    {
      id: 'g4-free-time', emoji: '⚽', title: 'Boş Zaman', sub: 'Free Time',
      words: [['read', 'okumak'], ['draw', 'çizmek'], ['swim', 'yüzmek'], ['dance', 'dans etmek'], ['sing', 'şarkı söylemek'], ['ride a bike', 'bisiklet sürmek'], ['play chess', 'satranç oynamak'], ['cartoon', 'çizgi film']],
      sents: [
        ['I like {reading} comic books.', 'Çizgi roman okumayı severim.', ['swimming', 'sleeping']],
        ['Can you {ride} a bike?', 'Bisiklet sürebilir misin?', ['swim', 'draw']],
        ['She {draws} colorful pictures.', 'Renkli resimler çizer.', ['draw', 'drawing']],
        ['We love {playing} chess together.', 'Birlikte satranç oynamayı severiz.', ['singing', 'reading']],
        ['He {swims} fast in the pool.', 'Havuzda hızlı yüzer.', ['swim', 'swimming']],
      ],
    },
  ],
  5: [
    {
      id: 'g5-hello', emoji: '👋', title: 'Merhaba!', sub: 'Hello & Classes',
      words: [['subject', 'ders'], ['science', 'fen bilimleri'], ['math', 'matematik'], ['art', 'resim'], ['music', 'müzik'], ['history', 'tarih'], ['timetable', 'ders programı'], ['language', 'dil']],
      sents: [
        ['My favorite {subject} is science.', 'En sevdiğim ders fen bilimleri.', ['chair', 'country']],
        ['We have {math} on Monday.', 'Pazartesi matematik dersimiz var.', ['music', 'apple']],
        ['She speaks two {languages}.', 'O iki dil konuşur.', ['subjects', 'desks']],
        ['Check your {timetable} for Tuesday.', 'Salı günü için ders programını kontrol et.', ['pencil', 'library']],
        ['Nice to {meet} you!', 'Tanıştığıma memnun oldum!', ['see', 'eat']],
      ],
    },
    {
      id: 'g5-town', emoji: '🗺️', title: 'Şehrimiz', sub: 'My Town',
      words: [['library', 'kütüphane'], ['hospital', 'hastane'], ['bakery', 'fırın'], ['museum', 'müze'], ['pharmacy', 'eczane'], ['cinema', 'sinema'], ['opposite', 'karşısında'], ['between', 'arasında']],
      sents: [
        ['The bank is {between} the cafe and the park.', 'Banka kafe ile parkın arasındadır.', ['in', 'on']],
        ['You can buy bread at the {bakery}.', 'Fırından ekmek alabilirsin.', ['hospital', 'cinema']],
        ['Go straight ahead and {turn} left.', 'Düz git ve sola dön.', ['walk', 'take']],
        ['The {library} is opposite our school.', 'Kütüphane okulumuzun karşısındadır.', ['bread', 'movie']],
        ['Excuse me, {where} is the bus stop?', 'Affedersiniz, otobüs durağı nerede?', ['who', 'what']],
      ],
    },
    {
      id: 'g5-health', emoji: '🩺', title: 'Sağlık', sub: 'Health',
      words: [['headache', 'baş ağrısı'], ['toothache', 'diş ağrısı'], ['fever', 'ateş'], ['cough', 'öksürük'], ['medicine', 'ilaç'], ['rest', 'dinlenmek'], ['dentist', 'diş hekimi'], ['healthy', 'sağlıklı']],
      sents: [
        ['You should {rest} in bed today.', 'Bugün yatakta dinlenmelisin.', ['run', 'shout']],
        ['She has a bad {toothache}.', 'Şiddetli diş ağrısı var.', ['library', 'bakery']],
        ['Drink warm tea for your {cough}.', 'Öksürüğün için ılık çay iç.', ['dentist', 'fever']],
        ['Eat fresh fruit to stay {healthy}.', 'Sağlıklı kalmak için taze meyve ye.', ['tired', 'sick']],
        ['Take this {medicine} after dinner.', 'Bu ilacı akşam yemeğinden sonra al.', ['homework', 'book']],
      ],
    },
  ],
  6: [
    {
      id: 'g6-life', emoji: '⏰', title: 'Günlük Yaşam', sub: 'Life & Routines',
      words: [['wake up', 'uyanmak'], ['breakfast', 'kahvaltı'], ['take a nap', 'şekerleme yapmak'], ['attend', 'katılmak'], ['diary', 'günlük'], ['usually', 'genellikle'], ['never', 'asla'], ['after', 'sonra']],
      sents: [
        ['I {wake} up at seven every morning.', 'Her sabah yedide uyanırım.', ['wakes', 'waking']],
        ['She {attends} a folk dance course.', 'Halk oyunları kursuna katılır.', ['attend', 'attending']],
        ['We {usually} have breakfast together.', 'Genellikle birlikte kahvaltı yaparız.', ['yesterday', 'tomorrow']],
        ['He writes in his {diary} at night.', 'Geceleri günlüğüne yazar.', ['bakery', 'fever']],
        ['What time {does} school start?', 'Okul saat kaçta başlar?', ['do', 'is']],
      ],
    },
    {
      id: 'g6-yummy', emoji: '🥐', title: 'Lezzetli Kahvaltı', sub: 'Yummy Breakfast',
      words: [['cheese', 'peynir'], ['olives', 'zeytin'], ['honey', 'bal'], ['jam', 'reçel'], ['bagel', 'simit'], ['omelette', 'omlet'], ['orange juice', 'portakal suyu'], ['nutritious', 'besleyici']],
      sents: [
        ['Can I have some {cheese}, please?', 'Biraz peynir alabilir miyim, lütfen?', ['library', 'pencil']],
        ['There is {honey} in the jar.', 'Kavanozda bal var.', ['books', 'cars']],
        ['Do we have any {olives} left?', 'Hiç zeytinimiz kaldı mı?', ['homework', 'weather']],
        ['Fruit and milk are {nutritious}.', 'Meyve ve süt besleyicidir.', ['rainy', 'cloudy']],
        ['I prefer {orange juice} to soda.', 'Gazoz yerine portakal suyunu tercih ederim.', ['dentist', 'eraser']],
      ],
    },
    {
      id: 'g6-holidays', emoji: '🏕️', title: 'Tatiller', sub: 'Holidays',
      words: [['camping', 'kamp yapma'], ['hiking', 'doğa yürüyüşü'], ['seaside', 'deniz kenarı'], ['mountain', 'dağ'], ['tent', 'çadır'], ['sightseeing', 'şehir turu'], ['yesterday', 'dün'], ['visited', 'ziyaret etti']],
      sents: [
        ['We {visited} our grandparents last summer.', 'Geçen yaz büyükbabamızı ziyaret ettik.', ['visit', 'visiting']],
        ['They stayed in a {tent} near the lake.', 'Gölün yakınında bir çadırda kaldılar.', ['kitchen', 'desk']],
        ['I went {hiking} in the forest.', 'Ormanda doğa yürüyüşüne çıktım.', ['sleeping', 'eating']],
        ['Where {did} you go on holiday?', 'Tatilde nereye gittin?', ['do', 'does']],
        ['The {seaside} was peaceful and warm.', 'Deniz kenarı huzurlu ve sıcaktı.', ['homework', 'toothache']],
      ],
    },
  ],
  7: [
    {
      id: 'g7-appearance', emoji: '🧑', title: 'Görünüş ve Kişilik', sub: 'Appearance & Personality',
      words: [['generous', 'cömert'], ['honest', 'dürüst'], ['punctual', 'dakik'], ['stubborn', 'inatçı'], ['cheerful', 'neşeli'], ['curly', 'kıvırcık'], ['medium height', 'orta boylu'], ['slim', 'ince']],
      sents: [
        ['He is always {punctual} and never late.', 'O her zaman dakiktir ve asla geç kalmaz.', ['lazy', 'curly']],
        ['An {honest} person tells the truth.', 'Dürüst bir kişi doğruyu söyler.', ['stubborn', 'tall']],
        ['She has long {curly} hair.', 'Uzun kıvırcık saçları var.', ['generous', 'honest']],
        ['My cousin is {taller} than me.', 'Kuzenim benden daha uzun.', ['tall', 'tallest']],
        ['Being {generous} means sharing with others.', 'Cömert olmak başkalarıyla paylaşmak demektir.', ['slim', 'angry']],
      ],
    },
    {
      id: 'g7-sports', emoji: '🏅', title: 'Sporlar', sub: 'Sports',
      words: [['equipment', 'ekipman'], ['helmet', 'kask'], ['racket', 'raket'], ['spectator', 'seyirci'], ['injury', 'sakatlık'], ['medal', 'madalya'], ['draw', 'beraberlik'], ['train', 'antrenman yapmak']],
      sents: [
        ['You need a {helmet} for cycling.', 'Bisiklet sürmek için kaska ihtiyacın var.', ['racket', 'medal']],
        ['She {trains} three times a week.', 'Haftada üç kez antrenman yapar.', ['train', 'training']],
        ['Our team won the gold {medal}.', 'Takımımız altın madalya kazandı.', ['injury', 'spectator']],
        ['The match ended in a {draw}.', 'Maç beraberlikle sona erdi.', ['helmet', 'racket']],
        ['Players wear safety {equipment}.', 'Oyuncular güvenlik ekipmanı giyer.', ['homework', 'bakery']],
      ],
    },
    {
      id: 'g7-environment', emoji: '🌱', title: 'Çevre', sub: 'Environment',
      words: [['recycle', 'geri dönüştürmek'], ['pollution', 'kirlilik'], ['renewable', 'yenilenebilir'], ['solar energy', 'güneş enerjisi'], ['deforestation', 'ormansızlaşma'], ['public transport', 'toplu taşıma'], ['save', 'tasarruf etmek'], ['plant', 'dikmek (ağaç)']],
      sents: [
        ['We must {recycle} paper and glass.', 'Kağıt ve camı geri dönüştürmeliyiz.', ['pollute', 'waste']],
        ['Use {public transport} to reduce traffic.', 'Trafiği azaltmak için toplu taşıma kullanın.', ['deforestation', 'pollution']],
        ['Solar power is a {renewable} source.', 'Güneş enerjisi yenilenebilir bir kaynaktır.', ['plastic', 'harmful']],
        ['Let us {plant} more trees this spring.', 'Bu baharda daha fazla ağaç dikelim.', ['cut', 'burn']],
        ['Turn off lights to {save} energy.', 'Enerji tasarrufu için ışıkları kapat.', ['lose', 'pollute']],
      ],
    },
  ],
  8: [
    {
      id: 'g8-friendship', emoji: '🤝', title: 'Arkadaşlık', sub: 'Friendship',
      words: [['trust', 'güvenmek'], ['support', 'desteklemek'], ['count on', 'sırtını yaslamak'], ['get on well', 'iyi geçinmek'], ['apologize', 'özür dilemek'], ['invitation', 'davet'], ['buddy', 'kanka'], ['laid-back', 'rahat']],
      sents: [
        ['True friends always {support} each other.', 'Gerçek arkadaşlar her zaman birbirini destekler.', ['argue', 'ignore']],
        ['I can {count} on my best friend.', 'En iyi arkadaşıma güvenebilirim.', ['sit', 'write']],
        ['We {get} on well with our classmates.', 'Sınıf arkadaşlarımızla iyi geçiniriz.', ['put', 'look']],
        ['Thank you for your kind {invitation}.', 'Nazik davetin için teşekkür ederim.', ['apology', 'argument']],
        ['I {trust} her because she keeps secrets.', 'Ona güvenirim çünkü sır saklar.', ['doubt', 'forget']],
      ],
    },
    {
      id: 'g8-internet', emoji: '💻', title: 'İnternet ve Güvenlik', sub: 'The Internet',
      words: [['attachment', 'ek (dosya)'], ['download', 'indirmek'], ['upload', 'yüklemek'], ['password', 'şifre'], ['confirm', 'onaylamak'], ['connection', 'bağlantı'], ['browser', 'tarayıcı'], ['account', 'hesap']],
      sents: [
        ['Never share your {password} with strangers.', 'Şifreni asla yabancılarla paylaşma.', ['browser', 'keyboard']],
        ['Please check the {attachment} in my email.', 'Lütfen e-postamdaki eki kontrol et.', ['screen', 'router']],
        ['Click the link to {confirm} your registration.', 'Kaydını onaylamak için bağlantıya tıkla.', ['delete', 'disconnect']],
        ['My internet {connection} is very fast today.', 'İnternet bağlantım bugün çok hızlı.', ['attachment', 'account']],
        ['Do not {download} files from unknown sites.', 'Bilinmeyen sitelerden dosya indirme.', ['upload', 'confirm']],
      ],
    },
    {
      id: 'g8-science', emoji: '🔬', title: 'Bilim ve Keşifler', sub: 'Science',
      words: [['invention', 'icat'], ['discovery', 'keşif'], ['experiment', 'deney'], ['laboratory', 'laboratuvar'], ['vaccine', 'aşı'], ['gravity', 'yerçekimi'], ['microscope', 'mikroskop'], ['develop', 'geliştirmek']],
      sents: [
        ['Students are doing an {experiment} in the lab.', 'Öğrenciler laboratuvarda deney yapıyor.', ['invention', 'gravity']],
        ['The compass was a great {invention}.', 'Pusula büyük bir icattı.', ['microscope', 'vaccine']],
        ['Scientists use a {microscope} to view cells.', 'Bilim insanları hücreleri görmek için mikroskop kullanır.', ['telescope', 'helmet']],
        ['The {vaccine} saved millions of lives.', 'Aşı milyonlarca hayat kurtardı.', ['gravity', 'laboratory']],
        ['Researchers {develop} clean energy solutions.', 'Araştırmacılar temiz enerji çözümleri geliştirir.', ['invent', 'discover']],
      ],
    },
  ],
  9: [
    {
      id: 'g9-neighborhood', emoji: '🏘️', title: 'Çevremiz', sub: 'Studying Abroad & Places',
      words: [['neighborhood', 'mahalle'], ['facilities', 'olanaklar'], ['subway', 'metro'], ['convenient', 'elverişli'], ['crowded', 'kalabalık'], ['peaceful', 'huzurlu'], ['local', 'yerel'], ['exchange student', 'değişim öğrencisi']],
      sents: [
        ['Our {neighborhood} has a park and a library.', 'Mahallemizde bir park ve kütüphane var.', ['subway', 'ticket']],
        ['Taking the {subway} avoids heavy traffic.', 'Metroya binmek yoğun trafikten kurtarır.', ['facility', 'mountain']],
        ['The village is quiet and {peaceful}.', 'Köy sakin ve huzurlu.', ['crowded', 'noisy']],
        ['This flat is {convenient} for walking to school.', 'Bu daire okula yürümek için elverişli.', ['far', 'difficult']],
        ['We met an {exchange} student from Spain.', 'İspanya’dan gelen bir değişim öğrencisiyle tanıştık.', ['local', 'crowded']],
      ],
    },
    {
      id: 'g9-movies', emoji: '🎬', title: 'Sinema ve Kültür', sub: 'Movies & Entertainment',
      words: [['plot', 'konu (senaryo)'], ['character', 'karakter'], ['soundtrack', 'film müziği'], ['documentary', 'belgesel'], ['science fiction', 'bilim kurgu'], ['review', 'eleştiri / yorum'], ['director', 'yönetmen'], ['recommend', 'tavsiye etmek']],
      sents: [
        ['The {plot} of the film was surprising.', 'Filmin konusu şaşırtıcıydı.', ['director', 'ticket']],
        ['I watched a nature {documentary} last night.', 'Dün gece bir doğa belgeseli izledim.', ['soundtrack', 'plot']],
        ['Who is the {director} of this movie?', 'Bu filmin yönetmeni kim?', ['review', 'character']],
        ['The critics gave a positive {review}.', 'Eleştirmenler olumlu yorum yaptı.', ['soundtrack', 'cinema']],
        ['I strongly {recommend} this book to you.', 'Bu kitabı sana kesinlikle tavsiye ederim.', ['forget', 'cancel']],
      ],
    },
    {
      id: 'g9-heritage', emoji: '🏛️', title: 'Dünya Mirası', sub: 'Bridging Cultures',
      words: [['heritage', 'miras'], ['monument', 'anıt'], ['ancient', 'antik'], ['preserve', 'korumak'], ['architecture', 'mimari'], ['civilization', 'uygarlık'], ['artifact', 'tarihi eser'], ['excavation', 'kazı']],
      sents: [
        ['Göbeklitepe is an {ancient} archaeological site.', 'Göbeklitepe antik bir arkeolojik alandır.', ['modern', 'temporary']],
        ['We must {preserve} cultural heritage.', 'Kültürel mirası korumalıyız.', ['destroy', 'ignore']],
        ['The museum displays rare {artifacts}.', 'Müze nadir tarihi eserler sergiliyor.', ['directions', 'reviews']],
        ['Every {civilization} left clues behind.', 'Her uygarlık geride ipuçları bıraktı.', ['weather', 'subway']],
        ['The stone {architecture} amazed visitors.', 'Taş mimarisi ziyaretçileri hayran bıraktı.', ['excavation', 'traffic']],
      ],
    },
  ],
  10: [
    {
      id: 'g10-plans', emoji: '📅', title: 'Planlar ve Hedefler', sub: 'Plans & Future',
      words: [['schedule', 'program'], ['deadline', 'son teslim tarihi'], ['achieve', 'başarmak'], ['intention', 'niyet'], ['prepare', 'hazırlanmak'], ['scholarship', 'burs'], ['career', 'kariyer'], ['apply', 'başvurmak']],
      sents: [
        ['Never miss the project {deadline}.', 'Proje son teslim tarihini asla kaçırma.', ['scholarship', 'holiday']],
        ['She plans to {apply} for a scholarship.', 'Burs için başvurmayı planlıyor.', ['achieve', 'cancel']],
        ['Hard work helps you {achieve} your goals.', 'Çok çalışmak hedeflerine ulaşmana yardım eder.', ['lose', 'delay']],
        ['Follow a balanced study {schedule}.', 'Dengeli bir çalışma programı izle.', ['career', 'weather']],
        ['They are {preparing} for the science fair.', 'Bilim fuarı için hazırlanıyorlar.', ['forgetting', 'wasting']],
      ],
    },
    {
      id: 'g10-legends', emoji: '📜', title: 'Efsaneler ve Tarih', sub: 'Legendary Figures',
      words: [['legend', 'efsane'], ['courage', 'cesaret'], ['inspiring', 'ilham verici'], ['generation', 'nesil'], ['sacrifice', 'fedakarlık'], ['victory', 'zafer'], ['memorial', 'anıt'], ['honorable', 'onurlu']],
      sents: [
        ['Her story is truly {inspiring} for youth.', 'Onun hikayesi gençler için gerçekten ilham verici.', ['ordinary', 'boring']],
        ['They showed great {courage} in hard times.', 'Zor zamanlarda büyük cesaret gösterdiler.', ['fear', 'doubt']],
        ['This {generation} values science and art.', 'Bu nesil bilime ve sanata değer verir.', ['legend', 'victory']],
        ['A {memorial} stands in the city square.', 'Şehir meydanında bir anıt bulunuyor.', ['schedule', 'deadline']],
        ['Their {victory} is remembered every year.', 'Zaferleri her yıl anılır.', ['defeat', 'delay']],
      ],
    },
    {
      id: 'g10-digital', emoji: '🌐', title: 'Dijital Çağ', sub: 'Digital Era',
      words: [['innovation', 'yenilik'], ['artificial', 'yapay'], ['privacy', 'gizlilik'], ['reliable', 'güvenilir'], ['verify', 'doğrulamak'], ['impact', 'etki'], ['efficiency', 'verimlilik'], ['algorithm', 'algoritma']],
      sents: [
        ['Always {verify} news from multiple sources.', 'Haberleri her zaman birden fazla kaynaktan doğrula.', ['ignore', 'invent']],
        ['Digital {privacy} matters for every user.', 'Dijital gizlilik her kullanıcı için önemlidir.', ['impact', 'speed']],
        ['Use {reliable} websites for research.', 'Araştırma için güvenilir web siteleri kullan.', ['broken', 'fake']],
        ['Technology has a huge {impact} on education.', 'Teknolojinin eğitim üzerinde büyük bir etkisi var.', ['privacy', 'legend']],
        ['Clean code improves system {efficiency}.', 'Temiz kod sistem verimliliğini artırır.', ['risk', 'noise']],
      ],
    },
  ],
  11: [
    {
      id: 'g11-future', emoji: '🚀', title: 'Gelecekteki Meslekler', sub: 'Future Jobs',
      words: [['entrepreneur', 'girişimci'], ['qualification', 'nitelik'], ['collaborate', 'iş birliği yapmak'], ['adaptable', 'uyumlu'], ['expertise', 'uzmanlık'], ['internship', 'staj'], ['resume', 'özgeçmiş'], ['ambitious', 'azimli']],
      sents: [
        ['Engineers {collaborate} across different fields.', 'Mühendisler farklı alanlarda iş birliği yapar.', ['compete', 'quit']],
        ['Summer {internships} build real experience.', 'Yaz stajları gerçek deneyim kazandırır.', ['resumes', 'hobbies']],
        ['Modern teams need {adaptable} problem solvers.', 'Modern ekiplerin uyumlu problem çözücülere ihtiyacı var.', ['stubborn', 'careless']],
        ['Update your {resume} before the interview.', 'Mülakattan önce özgeçmişini güncelle.', ['expertise', 'deadline']],
        ['She gained deep {expertise} in robotics.', 'Robotik alanında derin uzmanlık kazandı.', ['vacation', 'luck']],
      ],
    },
    {
      id: 'g11-hardtimes', emoji: '🧭', title: 'Zor Zamanlarda Dayanıklılık', sub: 'Hard Times',
      words: [['resilience', 'dayanıklılık'], ['overcome', 'üstesinden gelmek'], ['obstacle', 'engel'], ['determination', 'kararlılık'], ['setback', 'aksilik'], ['persist', 'azmetmek'], ['perspective', 'bakış açısı'], ['breakthrough', 'atılım']],
      sents: [
        ['With {determination}, she passed every exam.', 'Kararlılıkla her sınavı geçti.', ['hesitation', 'fear']],
        ['Teamwork helped them {overcome} the crisis.', 'Ekip çalışması krizi aşmalarına yardımcı oldu.', ['create', 'repeat']],
        ['Every {obstacle} teaches a valuable lesson.', 'Her engel değerli bir ders öğretir.', ['victory', 'reward']],
        ['True {resilience} grows during challenges.', 'Gerçek dayanıklılık zorluklar sırasında gelişir.', ['comfort', 'noise']],
        ['A fresh {perspective} revealed the solution.', 'Yeni bir bakış açısı çözümü ortaya çıkardı.', ['setback', 'mistake']],
      ],
    },
    {
      id: 'g11-values', emoji: '⚖️', title: 'Evrensel Değerler', sub: 'Values & Ethics',
      words: [['empathy', 'empati'], ['integrity', 'dürüstlük / bütünlük'], ['tolerance', 'hoşgörü'], ['compassion', 'şefkat'], ['equality', 'eşitlik'], ['solidarity', 'dayanışma'], ['respectful', 'saygılı'], ['accountable', 'sorumlu']],
      sents: [
        ['{Empathy} helps us understand others deeply.', 'Empati başkalarını derinden anlamamıza yardımcı olur.', ['Arrogance', 'Speed']],
        ['Strong communities rely on {solidarity}.', 'Güçlü topluluklar dayanışmaya dayanır.', ['conflict', 'silence']],
        ['Leaders should remain {accountable} for decisions.', 'Liderler kararlarından sorumlu kalmalıdır.', ['invisible', 'indifferent']],
        ['{Tolerance} builds peaceful classrooms.', 'Hoşgörü huzurlu sınıflar kurar.', ['Prejudice', 'Anger']],
        ['Acting with {integrity} earns lasting trust.', 'Dürüstlükle hareket etmek kalıcı güven kazandırır.', ['greed', 'doubt']],
      ],
    },
  ],
  12: [
    {
      id: 'g12-academic', emoji: '🎓', title: 'Akademik İfade', sub: 'Academic Discourse',
      words: [['hypothesis', 'hipotez'], ['evidence', 'kanıt'], ['evaluate', 'değerlendirmek'], ['coherent', 'tutarlı'], ['contradict', 'çelişmek'], ['methodology', 'yöntem'], ['substantial', 'önemli / kayda değer'], ['implication', 'çıkarım']],
      sents: [
        ['The data supports our initial {hypothesis}.', 'Veriler ilk hipotezimizi destekliyor.', ['rumor', 'guess']],
        ['Researchers must {evaluate} sources critically.', 'Araştırmacılar kaynakları eleştirel değerlendirmelidir.', ['ignore', 'copy']],
        ['Her essay presented a {coherent} argument.', 'Makalesi tutarlı bir argüman sundu.', ['random', 'vague']],
        ['New findings {contradict} the older theory.', 'Yeni bulgular eski teoriyle çelişiyor.', ['confirm', 'repeat']],
        ['Provide empirical {evidence} for each claim.', 'Her iddia için deneysel kanıt sun.', ['opinion', 'decoration']],
      ],
    },
    {
      id: 'g12-global', emoji: '🌐', title: 'Küresel Sorunlar', sub: 'Global Issues',
      words: [['sustainability', 'sürdürülebilirlik'], ['mitigate', 'hafifletmek'], ['inequality', 'eşitsizlik'], ['scarcity', 'kıtlık'], ['initiative', 'girişim'], ['consensus', 'uzlaşı'], ['biodiversity', 'biyoçeşitlilik'], ['transition', 'geçiş']],
      sents: [
        ['Cities are investing in clean {sustainability}.', 'Şehirler temiz sürdürülebilirliğe yatırım yapıyor.', ['scarcity', 'pollution']],
        ['Policies aim to {mitigate} climate risks.', 'Politikalar iklim risklerini hafifletmeyi amaçlıyor.', ['worsen', 'ignore']],
        ['Protecting {biodiversity} safeguards ecosystems.', 'Biyoçeşitliliği korumak ekosistemleri güvenceye alır.', ['monopoly', 'waste']],
        ['Nations reached a broad {consensus} at the summit.', 'Ülkeler zirvede geniş bir uzlaşıya vardı.', ['quarrel', 'deadlock']],
        ['Water {scarcity} affects arid regions worldwide.', 'Su kıtlığı dünya genelinde kurak bölgeleri etkiler.', ['abundance', 'surplus']],
      ],
    },
    {
      id: 'g12-psychology', emoji: '🧠', title: 'Psikoloji ve Düşünme', sub: 'Mind & Cognition',
      words: [['cognitive', 'bilişsel'], ['perception', 'algı'], ['intrinsic', 'içsel'], ['bias', 'önyargı'], ['mindfulness', 'farkındalık'], ['retention', 'akılda tutma'], ['articulate', 'açıkça ifade etmek'], ['autonomous', 'özerk']],
      sents: [
        ['Spaced repetition boosts memory {retention}.', 'Aralıklı tekrar hafızada tutmayı artırır.', ['fatigue', 'bias']],
        ['Question your own {bias} when analyzing news.', 'Haberleri incelerken kendi önyargını sorgula.', ['clarity', 'fact']],
        ['{Intrinsic} motivation sustains lifelong learning.', 'İçsel motivasyon yaşam boyu öğrenmeyi sürdürür.', ['Passive', 'Temporary']],
        ['Sleep plays a vital {cognitive} role.', 'Uyku hayati bir bilişsel rol oynar.', ['trivial', 'distant']],
        ['She can {articulate} complex ideas clearly.', 'Karmaşık fikirleri açıkça ifade edebilir.', ['hide', 'confuse']],
      ],
    },
  ],
};

// Sınıf adından sınıf düzeyini çıkarır (ör. '6/A' -> 6, '10B' -> 10, '1. Sınıf' -> 1)
export function gradeFromClassName(className) {
  const match = String(className || '').match(/(?:^|\D)(1[0-2]|[1-9])(?:\D|$)/);
  return match ? Number(match[1]) : null;
}

export function unitsForGrade(grade) {
  const n = Number(grade);
  return UNITS_BY_GRADE[n] ? UNITS_BY_GRADE[n] : [];
}

export function findUnitById(id) {
  for (const grade of GRADES) {
    const unit = UNITS_BY_GRADE[grade].find(u => u.id === id);
    if (unit) return { grade, unit };
  }
  return null;
}

const shuffle = list => {
  const r = [...list];
  for (let i = r.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
const others = (unit, idx, skip, n) => shuffle(unit.words.filter(w => w[idx] !== skip)).slice(0, n).map(w => w[idx]);
const norm = text => String(text || '')
  .toLocaleLowerCase()
  .normalize('NFKC')
  .replace(/[^\p{L}\p{N}\s']/gu, ' ')
  .split(/\s+/)
  .filter(Boolean);

export function buildLesson(unit, langMeta = { code: 'en', name: 'İngilizce' }) {
  const isEn = !langMeta?.code || langMeta.code === 'en';
  const targetAsk = isEn ? 'İngilizcesi nedir?' : `${langMeta.name} karşılığı nedir?`;
  const fill = shuffle(unit.sents).slice(0, 4).map(([t, tr, d]) => {
    const answer = t.match(/\{(.+?)\}/)[1];
    return { type: 'fill', text: t.replace(/\{.+?\}/, '___'), full: t.replace(/[{}]/g, ''), tr, answer, options: shuffle([answer, ...d]) };
  });
  const w = shuffle(unit.words);
  const toTr = w.slice(0, 3).map(([target, tr, reading]) => ({ type: 'choice', ask: 'Türkçesi nedir?', prompt: target, reading: reading || '', say: target, answer: tr, hintTr: tr, options: shuffle([tr, ...others(unit, 1, tr, 2)]) }));
  const toTarget = w.slice(3, 5).map(([target, tr, reading]) => ({ type: 'choice', ask: targetAsk, prompt: tr, reading: reading || '', say: target, answer: target, hintTr: tr, options: shuffle([target, ...others(unit, 0, target, 2)]) }));
  const listen = w.slice(5, 7).map(([target, tr, reading]) => ({ type: 'listen', say: target, reading: reading || '', answer: target, hintTr: tr, options: shuffle([target, ...others(unit, 0, target, 2)]) }));
  const speak = shuffle(unit.sents).slice(0, 2).map(([t, tr]) => ({ type: 'speak', text: t.replace(/[{}]/g, ''), tr }));
  return [...shuffle([...fill, ...toTr, ...toTarget, ...listen]), ...speak];
}

export function retryQuestion(q) {
  return {
    ...q,
    options: q.options ? shuffle(q.options) : undefined,
    isRetry: true,
    retryCount: (q.retryCount || 0) + 1,
  };
}

export const speakScore = (target, heard) => {
  const want = norm(target);
  const gotList = (Array.isArray(heard) ? heard : [heard]).flatMap(norm);
  const got = new Set(gotList);
  if (!want.length) return 0;
  // Boşluksuz yazı sistemleri (Japonca/Çince/Tayca) için tam alt dizi eşleşmesini de kabul et
  if (want.length === 1 && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u.test(want[0])) {
    return gotList.some(g => g.includes(want[0]) || want[0].includes(g)) ? 1 : 0;
  }
  return want.filter(t => got.has(t)).length / want.length;
};

export function analyzeSpeech(target, heard) {
  const heardArr = Array.isArray(heard) ? heard : [heard];
  const rawWords = String(target || '').trim().split(/\s+/).filter(Boolean);
  const gotList = heardArr.flatMap(norm);
  const got = new Set(gotList);
  const words = rawWords.map(text => {
    const tokens = norm(text);
    const matched = tokens.length
      ? tokens.every(t => got.has(t) || (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u.test(t) && gotList.some(g => g.includes(t) || t.includes(g))))
      : true;
    return { text, matched };
  });
  const score = speakScore(target, heardArr);
  return { score, pct: Math.round(score * 100), words };
}

export const MOTIVATIONS = {
  wrong: [
    'Hata yapmak öğrenmenin en doğal parçası — bu soruyu en sonda tekrar deneyeceğiz!',
    'Sorun değil! Doğrusunu aklında tut, birazdan yeniden karşına gelecek.',
    'Her deneme hafızanı güçlendirir. Az sonra bir şansın daha olacak!',
    'Merak etme, tekrar turunda bunu rahatlıkla çözeceksin.',
  ],
  correct: [
    'Harika! Tam isabet.',
    'Çok iyi gidiyorsun, böyle devam!',
    'Süper! Kelime dağarcığın güçleniyor.',
    'Mükemmel! Doğru cevabı hemen yakaladın.',
  ],
  combo: [
    'Muhteşem seri! Odaklanman harika.',
    'Durdurulamıyorsun! Üst üste doğru cevaplar.',
    'Şahane bir tempo yakaladın!',
  ],
  retryIntro: [
    'Şimdi yanlış yaptığın soruları pekiştirme zamanı — sen yaparsın!',
    'Tekrar turu başladı! Az önceki hatalarını şimdi doğruya çevir.',
  ],
  retryOk: [
    'Harika! Bu sefer başardın, işte öğrenme budur!',
    'Süper dönüş! Az önce takıldığını şimdi doğru bildin.',
  ],
  speakTry: [
    'Çok yaklaştın! Altı çizili kelimelere dikkat ederek tekrar deneyebilirsin.',
    'İyi deneme! Örneği dinleyip cümleyi bir kez daha söylemeyi dene.',
    'Acele etme, kelimeleri tane tane söyleyerek tekrar dene.',
  ],
  speakOk: [
    'Harika telaffuz! Cümleyi çok net söyledin.',
    'Süper konuştun! Sesin ve telaffuzun çok başarılı.',
  ],
  doneHigh: [
    'Muhteşem bir çalışma! Konuya tamamen hakimsin.',
    'Tebrikler! Azmin ve dikkatinle harika bir sonuç çıkardın.',
  ],
  doneMid: [
    'Güzel ilerleme! Tekrar yaptıkça daha da hızlanacaksın.',
    'Emeklerinin karşılığını alıyorsun, bir sonraki derste daha da iyisi gelecek!',
  ],
  doneLow: [
    'Başlamak bitirmenin yarısıdır! Tekrar çalışarak kısa sürede ustalaşacaksın.',
    'Her büyük başarı küçük adımlarla başlar — pes etmeden devam et!',
  ],
};

export function pickMotivation(kind, seed = 0) {
  const list = MOTIVATIONS[kind] || MOTIVATIONS.correct;
  return list[Math.abs(Number(seed) || 0) % list.length];
}

