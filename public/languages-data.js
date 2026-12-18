// Dünya Dilleri Kataloğu ve Çok Dilli Etkileşimli Müfredat
// "En Bilinen Diller" kısayolları + tüm dünya dilleri için üniteler, kelimeler ve cümle kalıpları.

export const POPULAR_LANG_CODES = ['en', 'de', 'fr', 'es', 'it', 'ru', 'ar', 'ja', 'ko', 'zh'];

export const LANGUAGES = [
  // En Bilinen Diller (10 popüler dil)
  { code: 'en', bcp: 'en-US', name: 'İngilizce', native: 'English', flag: '🇬🇧', region: 'Avrupa / Küresel', popular: true },
  { code: 'de', bcp: 'de-DE', name: 'Almanca', native: 'Deutsch', flag: '🇩🇪', region: 'Avrupa', popular: true },
  { code: 'fr', bcp: 'fr-FR', name: 'Fransızca', native: 'Français', flag: '🇫🇷', region: 'Avrupa / Küresel', popular: true },
  { code: 'es', bcp: 'es-ES', name: 'İspanyolca', native: 'Español', flag: '🇪🇸', region: 'Avrupa / Amerika', popular: true },
  { code: 'it', bcp: 'it-IT', name: 'İtalyanca', native: 'Italiano', flag: '🇮🇹', region: 'Avrupa', popular: true },
  { code: 'ru', bcp: 'ru-RU', name: 'Rusça', native: 'Русский', flag: '🇷🇺', region: 'Avrasya', popular: true },
  { code: 'ar', bcp: 'ar-SA', name: 'Arapça', native: 'العربية', flag: '🇸🇦', region: 'Orta Doğu', popular: true, rtl: true },
  { code: 'ja', bcp: 'ja-JP', name: 'Japonca', native: '日本語', flag: '🇯🇵', region: 'Doğu Asya', popular: true },
  { code: 'ko', bcp: 'ko-KR', name: 'Korece', native: '한국어', flag: '🇰🇷', region: 'Doğu Asya', popular: true },
  { code: 'zh', bcp: 'zh-CN', name: 'Çince', native: '中文', flag: '🇨🇳', region: 'Doğu Asya', popular: true },

  // Diğer Tüm Dünya Dilleri
  { code: 'pt', bcp: 'pt-PT', name: 'Portekizce', native: 'Português', flag: '🇵🇹', region: 'Avrupa / Amerika' },
  { code: 'nl', bcp: 'nl-NL', name: 'Felemenkçe', native: 'Nederlands', flag: '🇳🇱', region: 'Avrupa' },
  { code: 'sv', bcp: 'sv-SE', name: 'İsveççe', native: 'Svenska', flag: '🇸🇪', region: 'Avrupa' },
  { code: 'no', bcp: 'nb-NO', name: 'Norveççe', native: 'Norsk', flag: '🇳🇴', region: 'Avrupa' },
  { code: 'da', bcp: 'da-DK', name: 'Danca', native: 'Dansk', flag: '🇩🇰', region: 'Avrupa' },
  { code: 'fi', bcp: 'fi-FI', name: 'Fince', native: 'Suomi', flag: '🇫🇮', region: 'Avrupa' },
  { code: 'pl', bcp: 'pl-PL', name: 'Lehçe', native: 'Polski', flag: '🇵🇱', region: 'Avrupa' },
  { code: 'cs', bcp: 'cs-CZ', name: 'Çekçe', native: 'Čeština', flag: '🇨🇿', region: 'Avrupa' },
  { code: 'sk', bcp: 'sk-SK', name: 'Slovakça', native: 'Slovenčina', flag: '🇸🇰', region: 'Avrupa' },
  { code: 'hu', bcp: 'hu-HU', name: 'Macarca', native: 'Magyar', flag: '🇭🇺', region: 'Avrupa' },
  { code: 'ro', bcp: 'ro-RO', name: 'Rumence', native: 'Română', flag: '🇷🇴', region: 'Avrupa' },
  { code: 'bg', bcp: 'bg-BG', name: 'Bulgarca', native: 'Български', flag: '🇧🇬', region: 'Avrupa' },
  { code: 'el', bcp: 'el-GR', name: 'Yunanca', native: 'Ελληνικά', flag: '🇬🇷', region: 'Avrupa' },
  { code: 'uk', bcp: 'uk-UA', name: 'Ukraynaca', native: 'Українська', flag: '🇺🇦', region: 'Avrupa' },
  { code: 'hr', bcp: 'hr-HR', name: 'Hırvatça', native: 'Hrvatski', flag: '🇭🇷', region: 'Avrupa' },
  { code: 'sr', bcp: 'sr-RS', name: 'Sırpça', native: 'Српски', flag: '🇷🇸', region: 'Avrupa' },
  { code: 'bs', bcp: 'bs-BA', name: 'Boşnakça', native: 'Bosanski', flag: '🇧🇦', region: 'Avrupa' },
  { code: 'sq', bcp: 'sq-AL', name: 'Arnavutça', native: 'Shqip', flag: '🇦🇱', region: 'Avrupa' },
  { code: 'sl', bcp: 'sl-SI', name: 'Slovence', native: 'Slovenščina', flag: '🇸🇮', region: 'Avrupa' },
  { code: 'ca', bcp: 'ca-ES', name: 'Katalanca', native: 'Català', flag: '🇪🇸', region: 'Avrupa' },
  { code: 'ga', bcp: 'ga-IE', name: 'İrlandaca', native: 'Gaeilge', flag: '🇮🇪', region: 'Avrupa' },
  { code: 'is', bcp: 'is-IS', name: 'İzlandaca', native: 'Íslenska', flag: '🇮🇸', region: 'Avrupa' },
  { code: 'lt', bcp: 'lt-LT', name: 'Litvanca', native: 'Lietuvių', flag: '🇱🇹', region: 'Avrupa' },
  { code: 'lv', bcp: 'lv-LV', name: 'Letonca', native: 'Latviešu', flag: '🇱🇻', region: 'Avrupa' },
  { code: 'et', bcp: 'et-EE', name: 'Estonca', native: 'Eesti', flag: '🇪🇪', region: 'Avrupa' },
  { code: 'az', bcp: 'az-AZ', name: 'Azerbaycan Türkçesi', native: 'Azərbaycan', flag: '🇦🇿', region: 'Türk Dilleri / Kafkasya' },
  { code: 'kk', bcp: 'kk-KZ', name: 'Kazakça', native: 'Қазақша', flag: '🇰🇿', region: 'Türk Dilleri / Asya' },
  { code: 'uz', bcp: 'uz-UZ', name: 'Özbekçe', native: 'Oʻzbekcha', flag: '🇺🇿', region: 'Türk Dilleri / Asya' },
  { code: 'ky', bcp: 'ky-KG', name: 'Kırgızca', native: 'Кыргызча', flag: '🇰🇬', region: 'Türk Dilleri / Asya' },
  { code: 'tk', bcp: 'tk-TM', name: 'Türkmence', native: 'Türkmençe', flag: '🇹🇲', region: 'Türk Dilleri / Asya' },
  { code: 'ka', bcp: 'ka-GE', name: 'Gürcüce', native: 'ქართული', flag: '🇬🇪', region: 'Kafkasya' },
  { code: 'fa', bcp: 'fa-IR', name: 'Farsça', native: 'فارسی', flag: '🇮🇷', region: 'Orta Doğu', rtl: true },
  { code: 'he', bcp: 'he-IL', name: 'İbranice', native: 'עברית', flag: '🇮🇱', region: 'Orta Doğu', rtl: true },
  { code: 'hi', bcp: 'hi-IN', name: 'Hintçe', native: 'हिन्दी', flag: '🇮🇳', region: 'Güney Asya' },
  { code: 'ur', bcp: 'ur-PK', name: 'Urduca', native: 'اردو', flag: '🇵🇰', region: 'Güney Asya', rtl: true },
  { code: 'bn', bcp: 'bn-BD', name: 'Bengalce', native: 'বাংলা', flag: '🇧🇩', region: 'Güney Asya' },
  { code: 'ta', bcp: 'ta-IN', name: 'Tamilce', native: 'தமிழ்', flag: '🇮🇳', region: 'Güney Asya' },
  { code: 'id', bcp: 'id-ID', name: 'Endonezce', native: 'Bahasa Indonesia', flag: '🇮🇩', region: 'Güneydoğu Asya' },
  { code: 'ms', bcp: 'ms-MY', name: 'Malayca', native: 'Bahasa Melayu', flag: '🇲🇾', region: 'Güneydoğu Asya' },
  { code: 'vi', bcp: 'vi-VN', name: 'Vietnamca', native: 'Tiếng Việt', flag: '🇻🇳', region: 'Güneydoğu Asya' },
  { code: 'th', bcp: 'th-TH', name: 'Tayca', native: 'ไทย', flag: '🇹🇭', region: 'Güneydoğu Asya' },
  { code: 'tl', bcp: 'fil-PH', name: 'Filipince', native: 'Tagalog', flag: '🇵🇭', region: 'Güneydoğu Asya' },
  { code: 'sw', bcp: 'sw-KE', name: 'Svahilice', native: 'Kiswahili', flag: '🇰🇪', region: 'Afrika' },
  { code: 'af', bcp: 'af-ZA', name: 'Afrikaans', native: 'Afrikaans', flag: '🇿🇦', region: 'Afrika' },
  { code: 'la', bcp: 'la', name: 'Latince', native: 'Latina', flag: '🏛️', region: 'Klasik' },
];

export const POPULAR_LANGUAGES = LANGUAGES.filter(l => POPULAR_LANG_CODES.includes(l.code));

// Popüler diller için çok üniteli özel müfredatlar
const CUSTOM_UNITS = {
  de: [
    {
      id: 'de-greet', emoji: '👋', title: 'Selamlaşma ve Tanışma', sub: 'Begrüßung',
      words: [['Hallo', 'merhaba'], ['Guten Morgen', 'günaydın'], ['Danke', 'teşekkürler'], ['Bitte', 'lütfen'], ['Ja', 'evet'], ['Nein', 'hayır'], ['Tschüss', 'hoşça kal'], ['Entschuldigung', 'afedersiniz']],
      sents: [
        ['{Hallo}, wie geht es dir?', 'Merhaba, nasılsın?', ['Tschüss', 'Nein']],
        ['{Guten Morgen}, Frau Demir!', 'Günaydın Bayan Demir!', ['Danke', 'Bitte']],
        ['{Danke} für deine Hilfe.', 'Yardımın için teşekkürler.', ['Hallo', 'Nein']],
        ['{Entschuldigung}, wo ist die Schule?', 'Afedersiniz, okul nerede?', ['Tschüss', 'Ja']],
      ],
    },
    {
      id: 'de-numbers', emoji: '🔢', title: 'Sayılar ve Renkler', sub: 'Zahlen & Farben',
      words: [['eins', 'bir'], ['zwei', 'iki'], ['drei', 'üç'], ['rot', 'kırmızı'], ['blau', 'mavi'], ['grün', 'yeşil'], ['weiß', 'beyaz'], ['heute', 'bugün']],
      sents: [
        ['Ich habe {zwei} Bücher.', 'İki kitabım var.', ['rot', 'blau']],
        ['Der Himmel ist {blau}.', 'Gökyüzü mavidir.', ['eins', 'drei']],
        ['Das Blatt ist {grün}.', 'Yaprak yeşildir.', ['zwei', 'heute']],
        ['Wir lernen {heute} Deutsch.', 'Bugün Almanca öğreniyoruz.', ['rot', 'eins']],
      ],
    },
    {
      id: 'de-school', emoji: '🎒', title: 'Okul ve Günlük Yaşam', sub: 'Schule & Alltag',
      words: [['die Schule', 'okul'], ['das Buch', 'kitap'], ['der Freund', 'arkadaş'], ['das Wasser', 'su'], ['das Brot', 'ekmek'], ['lernen', 'öğrenmek'], ['lesen', 'okumak'], ['gut', 'iyi']],
      sents: [
        ['Ich gehe in {die Schule}.', 'Okula gidiyorum.', ['das Brot', 'das Wasser']],
        ['Er liest gerne {das Buch}.', 'O kitap okumayı sever.', ['der Freund', 'gut']],
        ['Ich trinke frisches {Wasser}.', 'Taze su içiyorum.', ['Brot', 'Buch']],
        ['Wir {lernen} jeden Tag neue Wörter.', 'Her gün yeni kelimeler öğreniyoruz.', ['gut', 'Brot']],
      ],
    },
    {
      id: 'de-travel', emoji: '🚆', title: 'Yönler ve Seyahat', sub: 'Reisen',
      words: [['links', 'sol'], ['rechts', 'sağ'], ['geradeaus', 'düz'], ['der Bahnhof', 'tren istasyonu'], ['das Ticket', 'bilet'], ['die Stadt', 'şehir'], ['morgen', 'yarın'], ['schnell', 'hızlı']],
      sents: [
        ['Gehen Sie zuerst {geradeaus}.', 'Önce düz gidin.', ['das Ticket', 'morgen']],
        ['Biegen Sie an der Ecke {links} ab.', 'Köşeden sola dönün.', ['schnell', 'Stadt']],
        ['Der Zug fährt {morgen} ab.', 'Tren yarın kalkıyor.', ['rechts', 'links']],
        ['Diese {Stadt} ist sehr schön.', 'Bu şehir çok güzel.', ['Ticket', 'schnell']],
      ],
    },
  ],
  fr: [
    {
      id: 'fr-greet', emoji: '👋', title: 'Selamlaşma ve Tanışma', sub: 'Salutations',
      words: [['Bonjour', 'merhaba / günaydın'], ['Merci', 'teşekkürler'], ['S’il vous plaît', 'lütfen'], ['Oui', 'evet'], ['Non', 'hayır'], ['Au revoir', 'hoşça kal'], ['Pardon', 'afedersiniz'], ['Bienvenue', 'hoş geldiniz']],
      sents: [
        ['{Bonjour}, comment allez-vous ?', 'Merhaba, nasılsınız?', ['Au revoir', 'Non']],
        ['{Merci} beaucoup pour votre aide.', 'Yardımınız için çok teşekkürler.', ['Bonjour', 'Non']],
        ['{Pardon}, où est la bibliothèque ?', 'Afedersiniz, kütüphane nerede?', ['Merci', 'Oui']],
        ['{Bienvenue} dans notre école !', 'Okulumuza hoş geldiniz!', ['Pardon', 'Non']],
      ],
    },
    {
      id: 'fr-numbers', emoji: '🎨', title: 'Sayılar ve Renkler', sub: 'Nombres & Couleurs',
      words: [['un', 'bir'], ['deux', 'iki'], ['trois', 'üç'], ['rouge', 'kırmızı'], ['bleu', 'mavi'], ['vert', 'yeşil'], ['blanc', 'beyaz'], ['aujourd’hui', 'bugün']],
      sents: [
        ['J’ai {deux} stylos bleus.', 'İki mavi kalemim var.', ['rouge', 'vert']],
        ['La mer est {bleu}.', 'Deniz mavidir.', ['trois', 'un']],
        ['La pomme est {rouge}.', 'Elma kırmızıdır.', ['deux', 'blanc']],
        ['Nous étudions le français {aujourd’hui}.', 'Bugün Fransızca çalışıyoruz.', ['trois', 'vert']],
      ],
    },
    {
      id: 'fr-school', emoji: '📚', title: 'Okul ve Yiyecekler', sub: 'École & Cuisine',
      words: [['l’école', 'okul'], ['le livre', 'kitap'], ['l’ami', 'arkadaş'], ['l’eau', 'su'], ['le pain', 'ekmek'], ['apprendre', 'öğrenmek'], ['lire', 'okumak'], ['bon', 'iyi']],
      sents: [
        ['J’aime {lire} un bon livre.', 'İyi bir kitap okumayı severim.', ['l’eau', 'le pain']],
        ['Les élèves arrivent à {l’école}.', 'Öğrenciler okula geliyor.', ['le pain', 'bon']],
        ['Je bois un verre d’{eau}.', 'Bir bardak su içiyorum.', ['école', 'ami']],
        ['Il veut {apprendre} une nouvelle langue.', 'Yeni bir dil öğrenmek istiyor.', ['pain', 'livre']],
      ],
    },
  ],
  es: [
    {
      id: 'es-greet', emoji: '👋', title: 'Selamlaşma ve Nezaket', sub: 'Saludos',
      words: [['Hola', 'merhaba'], ['Buenos días', 'günaydın'], ['Gracias', 'teşekkürler'], ['Por favor', 'lütfen'], ['Sí', 'evet'], ['No', 'hayır'], ['Adiós', 'hoşça kal'], ['Perdón', 'afedersiniz']],
      sents: [
        ['{Hola}, ¿cómo estás hoy?', 'Merhaba, bugün nasılsın?', ['Adiós', 'No']],
        ['{Buenos días}, profesora.', 'Günaydın öğretmenim.', ['Gracias', 'Adiós']],
        ['Muchas {gracias} por tu ayuda.', 'Yardımın için çok teşekkürler.', ['Hola', 'Perdón']],
        ['Un vaso de agua, {por favor}.', 'Bir bardak su, lütfen.', ['Adiós', 'No']],
      ],
    },
    {
      id: 'es-numbers', emoji: '🔢', title: 'Sayılar ve Renkler', sub: 'Números y Colores',
      words: [['uno', 'bir'], ['dos', 'iki'], ['tres', 'üç'], ['rojo', 'kırmızı'], ['azul', 'mavi'], ['verde', 'yeşil'], ['blanco', 'beyaz'], ['hoy', 'bugün']],
      sents: [
        ['Tengo {dos} cuadernos nuevos.', 'İki yeni defterim var.', ['azul', 'rojo']],
        ['El cielo es {azul}.', 'Gökyüzü mavidir.', ['uno', 'tres']],
        ['El árbol es {verde}.', 'Ağaç yeşildir.', ['blanco', 'dos']],
        ['Estudiamos español {hoy}.', 'Bugün İspanyolca çalışıyoruz.', ['rojo', 'uno']],
      ],
    },
    {
      id: 'es-life', emoji: '🏫', title: 'Okul ve Günlük Hayat', sub: 'Escuela y Vida',
      words: [['la escuela', 'okul'], ['el libro', 'kitap'], ['el amigo', 'arkadaş'], ['el agua', 'su'], ['el pan', 'ekmek'], ['aprender', 'öğrenmek'], ['leer', 'okumak'], ['bueno', 'iyi']],
      sents: [
        ['Voy a {la escuela} por la mañana.', 'Sabah okula gidiyorum.', ['el pan', 'bueno']],
        ['Me gusta {leer} en la biblioteca.', 'Kütüphanede okumayı severim.', ['el agua', 'dos']],
        ['Quiero {aprender} muchos idiomas.', 'Birçok dil öğrenmek istiyorum.', ['libro', 'amigo']],
        ['Mi {amigo} estudia conmigo.', 'Arkadaşım benimle ders çalışıyor.', ['pan', 'agua']],
      ],
    },
  ],
  it: [
    {
      id: 'it-greet', emoji: '👋', title: 'Selamlaşma', sub: 'Saluti',
      words: [['Ciao', 'merhaba / hoşça kal'], ['Buongiorno', 'günaydın'], ['Grazie', 'teşekkürler'], ['Per favore', 'lütfen'], ['Sì', 'evet'], ['No', 'hayır'], ['Scusa', 'afedersin'], ['Prego', 'rica ederim']],
      sents: [
        ['{Ciao}, come stai oggi?', 'Merhaba, bugün nasılsın?', ['Grazie', 'No']],
        ['{Buongiorno} a tutti gli studenti!', 'Tüm öğrencilere günaydın!', ['Scusa', 'No']],
        ['{Grazie} mille per il libro.', 'Kitap için çok teşekkürler.', ['Ciao', 'Prego']],
        ['Un caffè, {per favore}.', 'Bir kahve, lütfen.', ['buongiorno', 'no']],
      ],
    },
    {
      id: 'it-daily', emoji: '🍕', title: 'Günlük Hayat ve Renkler', sub: 'Vita quotidiana',
      words: [['uno', 'bir'], ['due', 'iki'], ['rosso', 'kırmızı'], ['blu', 'mavi'], ['la scuola', 'okul'], ['il libro', 'kitap'], ['l’acqua', 'su'], ['imparare', 'öğrenmek']],
      sents: [
        ['Il mare è {blu}.', 'Deniz mavidir.', ['rosso', 'due']],
        ['Vado a {la scuola} con gioia.', 'Okula sevinçle gidiyorum.', ['l’acqua', 'uno']],
        ['Voglio {imparare} l’italiano.', 'İtalyanca öğrenmek istiyorum.', ['rosso', 'scuola']],
        ['Bevo {l’acqua} fresca.', 'Taze su içiyorum.', ['il libro', 'blu']],
      ],
    },
  ],
  ru: [
    {
      id: 'ru-greet', emoji: '👋', title: 'Selamlaşma', sub: 'Приветствие (Privetstviye)',
      words: [['Привет', 'merhaba', 'privet'], ['Спасибо', 'teşekkürler', 'spasibo'], ['Пожалуйста', 'lütfen / rica ederim', 'pozhaluysta'], ['Да', 'evet', 'da'], ['Нет', 'hayır', 'nyet'], ['Пока', 'hoşça kal', 'poka'], ['Извините', 'afedersiniz', 'izvinite'], ['Доброе утро', 'günaydın', 'dobroye utro']],
      sents: [
        ['{Привет}, как у тебя дела?', 'Merhaba, nasılsın?', ['Спасибо', 'Нет']],
        ['{Спасибо} за твою помощь.', 'Yardımın için teşekkürler.', ['Пока', 'Нет']],
        ['{Доброе утро}, класс!', 'Günaydın, sınıf!', ['Пока', 'Да']],
        ['{Извините}, где школа?', 'Afedersiniz, okul nerede?', ['Привет', 'Нет']],
      ],
    },
    {
      id: 'ru-daily', emoji: '📖', title: 'Okul ve Temel Kelimeler', sub: 'Школа и слова',
      words: [['один', 'bir', 'odin'], ['два', 'iki', 'dva'], ['школа', 'okul', 'shkola'], ['книга', 'kitap', 'kniga'], ['вода', 'su', 'voda'], ['хлеб', 'ekmek', 'khleb'], ['учить', 'öğrenmek', 'uchit'], ['хорошо', 'iyi', 'khorosho']],
      sents: [
        ['Я читаю интересную {книга}.', 'İlginç bir kitap okuyorum.', ['вода', 'хлеб']],
        ['Наша {школа} очень светлая.', 'Okulumuz çok aydınlık.', ['вода', 'два']],
        ['Мы любим {учить} языки.', 'Diller öğrenmeyi seviyoruz.', ['хлеб', 'один']],
        ['Это очень {хорошо}!', 'Bu çok iyi!', ['книга', 'вода']],
      ],
    },
  ],
  ar: [
    {
      id: 'ar-greet', emoji: '👋', title: 'Selamlaşma ve Nezaket', sub: 'التحيات (At-Tahiyyat)',
      words: [['مرحبا', 'merhaba', 'merhaba'], ['صباح الخير', 'günaydın', 'sabahul hayr'], ['شكرا', 'teşekkürler', 'şükran'], ['من فضلك', 'lütfen', 'min fadlik'], ['نعم', 'evet', 'naam'], ['لا', 'hayır', 'la'], ['عفوا', 'afedersiniz', 'afven'], ['مع السلامة', 'hoşça kal', 'meas-selame']],
      sents: [
        ['{مرحبا} يا صديقي!', 'Merhaba arkadaşım!', ['لا', 'شكرا']],
        ['{صباح الخير} للجميع.', 'Herkese günaydın.', ['لا', 'عفوا']],
        ['{شكرا} جزيلا لك.', 'Çok teşekkür ederim.', ['نعم', 'لا']],
        ['افتح الكتاب {من فضلك}.', 'Kitabı aç lütfen.', ['مرحبا', 'لا']],
      ],
    },
    {
      id: 'ar-school', emoji: '📚', title: 'Okul ve Günlük Yaşam', sub: 'المدرسة (Al-Madrasa)',
      words: [['مدرسة', 'okul', 'medrese'], ['كتاب', 'kitap', 'kitab'], ['ماء', 'su', 'ma'], ['خبز', 'ekmek', 'hubz'], ['واحد', 'bir', 'vahid'], ['اثنان', 'iki', 'isnan'], ['صديق', 'arkadaş', 'sadik'], ['جميل', 'güzel', 'cemil']],
      sents: [
        ['أذهب إلى {مدرسة} قريبة.', 'Yakın bir okula gidiyorum.', ['ماء', 'خبز']],
        ['هذا {كتاب} مفيد جدا.', 'Bu çok faydalı bir kitap.', ['ماء', 'واحد']],
        ['أشرب {ماء} باردا.', 'Soğuk su içiyorum.', ['كتاب', 'صديق']],
        ['اليوم {جميل} ومشمس.', 'Bugün güzel ve güneşli.', ['خبز', 'اثنان']],
      ],
    },
  ],
  ja: [
    {
      id: 'ja-greet', emoji: '👋', title: 'Selamlaşma', sub: 'あいさつ (Aisatsu)',
      words: [['こんにちは', 'merhaba', 'konnichiwa'], ['おはよう', 'günaydın', 'ohayō'], ['ありがとう', 'teşekkürler', 'arigatō'], ['すみません', 'afedersiniz', 'sumimasen'], ['はい', 'evet', 'hai'], ['いいえ', 'hayır', 'iie'], ['さようなら', 'hoşça kal', 'sayōnara'], ['おねがいします', 'lütfen', 'onegaishimasu']],
      sents: [
        ['{こんにちは}、元気ですか？', 'Merhaba, nasılsın?', ['さようなら', 'いいえ']],
        ['助けてくれて {ありがとう}。', 'Yardım ettiğin için teşekkürler.', ['いいえ', 'おはよう']],
        ['{すみません}、駅はどこですか？', 'Afedersiniz, istasyon nerede?', ['はい', 'さようなら']],
        ['水を {おねがいします}。', 'Su lütfen.', ['いいえ', 'おはよう']],
      ],
    },
    {
      id: 'ja-daily', emoji: '🗻', title: 'Okul ve Temel Kelimeler', sub: 'ことば (Kotoba)',
      words: [['がっこう', 'okul', 'gakkō'], ['ほん', 'kitap', 'hon'], ['みず', 'su', 'mizu'], ['ともだち', 'arkadaş', 'tomodachi'], ['いち', 'bir', 'ichi'], ['に', 'iki', 'ni'], ['あか', 'kırmızı', 'aka'], ['あお', 'mavi', 'ao']],
      sents: [
        ['わたしは {がっこう} に行きます。', 'Ben okula gidiyorum.', ['みず', 'あお']],
        ['この {ほん} はおもしろいです。', 'Bu kitap ilginç.', ['みず', 'いち']],
        ['つめたい {みず} を飲みます。', 'Soğuk su içiyorum.', ['ほん', 'に']],
        ['空は {あお} いです。', 'Gökyüzü mavidir.', ['ほん', 'がっこう']],
      ],
    },
  ],
  ko: [
    {
      id: 'ko-greet', emoji: '👋', title: 'Selamlaşma', sub: '인사 (Insa)',
      words: [['안녕하세요', 'merhaba', 'annyeonghaseyo'], ['감사합니다', 'teşekkürler', 'gamsahamnida'], ['죄송합니다', 'özür dilerim', 'joesonghamnida'], ['네', 'evet', 'ne'], ['아니요', 'hayır', 'aniyo'], ['안녕히 계세요', 'hoşça kalın', 'annyeonghi gyeseyo'], ['주세요', 'lütfen verin', 'juseyo'], ['반갑습니다', 'tanıştığıma memnun oldum', 'bangapseumnida']],
      sents: [
        ['{안녕하세요}, 만나서 반가워요.', 'Merhaba, tanıştığımıza memnun oldum.', ['아니요', '죄송합니다']],
        ['도와주셔서 {감사합니다}.', 'Yardımınız için teşekkürler.', ['아니요', '네']],
        ['물 한 잔 {주세요}.', 'Bir bardak su lütfen.', ['네', '아니요']],
        ['늦어서 {죄송합니다}.', 'Geç kaldığım için özür dilerim.', ['감사합니다', '안녕하세요']],
      ],
    },
    {
      id: 'ko-daily', emoji: '🏫', title: 'Okul ve Günlük Yaşam', sub: '학교 (Hakgyo)',
      words: [['학교', 'okul', 'hakgyo'], ['책', 'kitap', 'chaek'], ['물', 'su', 'mul'], ['친구', 'arkadaş', 'chingu'], ['하나', 'bir', 'hana'], ['둘', 'iki', 'dul'], ['오늘', 'bugün', 'oneul'], ['좋아요', 'iyi / güzel', 'joayo']],
      sents: [
        ['저는 매일 {학교} 에 갑니다.', 'Ben her gün okula giderim.', ['물', '둘']],
        ['도서관에서 {책} 을 읽어요.', 'Kütüphanede kitap okuyorum.', ['물', '하나']],
        ['{오늘} 날씨가 정말 맑아요.', 'Bugün hava gerçekten açık.', ['책', '물']],
        ['한국어 공부가 {좋아요}.', 'Korece çalışmak güzel.', ['물', '하나']],
      ],
    },
  ],
  zh: [
    {
      id: 'zh-greet', emoji: '👋', title: 'Selamlaşma ve Nezaket', sub: '问候 (Wènhòu)',
      words: [['你好', 'merhaba', 'nǐ hǎo'], ['谢谢', 'teşekkürler', 'xièxie'], ['请', 'lütfen', 'qǐng'], ['是', 'evet', 'shì'], ['不', 'hayır', 'bù'], ['再见', 'hoşça kal', 'zàijiàn'], ['对不起', 'özür dilerim', 'duìbuqǐ'], ['早上好', 'günaydın', 'zǎoshang hǎo']],
      sents: [
        ['{你好}，今天怎么样？', 'Merhaba, bugün nasılsın?', ['再见', '不']],
        ['非常 {谢谢} 你的帮助。', 'Yardımın için çok teşekkürler.', ['再见', '对不起']],
        ['{早上好}，同学们！', 'Günaydın arkadaşlar!', ['再见', '不']],
        ['{请} 给我一杯水。', 'Lütfen bana bir bardak su ver.', ['再见', '是']],
      ],
    },
    {
      id: 'zh-daily', emoji: '🏮', title: 'Okul ve Temel Kelimeler', sub: '学校 (Xuéxiào)',
      words: [['学校', 'okul', 'xuéxiào'], ['书', 'kitap', 'shū'], ['水', 'su', 'shuǐ'], ['朋友', 'arkadaş', 'péngyou'], ['一', 'bir', 'yī'], ['二', 'iki', 'èr'], ['今天', 'bugün', 'jīntiān'], ['好', 'iyi', 'hǎo']],
      sents: [
        ['我去 {学校} 学习。', 'Okula öğrenmeye gidiyorum.', ['水', '二']],
        ['我喜欢看 {书}。', 'Kitap okumayı seviyorum.', ['水', '一']],
        ['{今天} 天气很好。', 'Bugün hava çok güzel.', ['书', '水']],
        ['她是我的好 {朋友}。', 'O benim iyi arkadaşım.', ['水', '一']],
      ],
    },
  ],
};

// Tüm diğer dünya dilleri için özgün başlangıç sözlükleri:
// [hello, morning, thankYou, please, yes, no, goodbye, school, book, water, friend, good, one, two, today, red]
const WORLD_LEXICONS = {
  pt: ['Olá', 'Bom dia', 'Obrigado', 'Por favor', 'Sim', 'Não', 'Tchau', 'escola', 'livro', 'água', 'amigo', 'bom', 'um', 'dois', 'hoje', 'vermelho'],
  nl: ['Hallo', 'Goedemorgen', 'Dank je', 'Alsjeblieft', 'Ja', 'Nee', 'Dag', 'school', 'boek', 'water', 'vriend', 'goed', 'een', 'twee', 'vandaag', 'rood'],
  sv: ['Hej', 'God morgon', 'Tack', 'Snälla', 'Ja', 'Nej', 'Hej då', 'skola', 'bok', 'vatten', 'vän', 'bra', 'ett', 'två', 'idag', 'röd'],
  no: ['Hei', 'God morgen', 'Takk', 'Vær så snill', 'Ja', 'Nei', 'Ha det', 'skole', 'bok', 'vann', 'venn', 'bra', 'en', 'to', 'i dag', 'rød'],
  da: ['Hej', 'Godmorgen', 'Tak', 'Vær så venlig', 'Ja', 'Nej', 'Farvel', 'skole', 'bog', 'vand', 'ven', 'god', 'en', 'to', 'i dag', 'rød'],
  fi: ['Hei', 'Hyvää huomenta', 'Kiitos', 'Ole hyvä', 'Kyllä', 'Ei', 'Näkemiin', 'koulu', 'kirja', 'vesi', 'ystävä', 'hyvä', 'yksi', 'kaksi', 'tänään', 'punainen'],
  pl: ['Cześć', 'Dzień dobry', 'Dziękuję', 'Proszę', 'Tak', 'Nie', 'Do widzenia', 'szkoła', 'książka', 'woda', 'przyjaciel', 'dobry', 'jeden', 'dwa', 'dzisiaj', 'czerwony'],
  cs: ['Ahoj', 'Dobré ráno', 'Děkuji', 'Prosím', 'Ano', 'Ne', 'Na shledanou', 'škola', 'kniha', 'voda', 'přítel', 'dobrý', 'jeden', 'dva', 'dnes', 'červená'],
  sk: ['Ahoj', 'Dobré ráno', 'Ďakujem', 'Prosím', 'Áno', 'Nie', 'Dovidenia', 'škola', 'kniha', 'voda', 'priateľ', 'dobrý', 'jeden', 'dva', 'dnes', 'červená'],
  hu: ['Szia', 'Jó reggelt', 'Köszönöm', 'Kérem', 'Igen', 'Nem', 'Viszlát', 'iskola', 'könyv', 'víz', 'barát', 'jó', 'egy', 'kettő', 'ma', 'piros'],
  ro: ['Bună', 'Bună dimineața', 'Mulțumesc', 'Te rog', 'Da', 'Nu', 'La revedere', 'școală', 'carte', 'apă', 'prieten', 'bun', 'unu', 'doi', 'astăzi', 'roșu'],
  bg: ['Здравей', 'Добро утро', 'Благодаря', 'Моля', 'Да', 'Не', 'Довиждане', 'училище', 'книга', 'вода', 'приятел', 'добър', 'едно', 'две', 'днес', 'червен'],
  el: ['Γεια σου', 'Καλημέρα', 'Ευχαριστώ', 'Παρακαλώ', 'Ναι', 'Όχι', 'Αντίο', 'σχολείο', 'βιβλίο', 'νερό', 'φίλος', 'καλός', 'ένα', 'δύο', 'σήμερα', 'κόκκινο'],
  uk: ['Привіт', 'Доброго ранку', 'Дякую', 'Будь ласка', 'Так', 'Ні', 'До побачення', 'школа', 'книга', 'вода', 'друг', 'добрий', 'один', 'два', 'сьогодні', 'червоний'],
  hr: ['Bok', 'Dobro jutro', 'Hvala', 'Molim', 'Da', 'Ne', 'Doviđenja', 'škola', 'knjiga', 'voda', 'prijatelj', 'dobar', 'jedan', 'dva', 'danas', 'crvena'],
  sr: ['Здраво', 'Добро јутро', 'Хвала', 'Молим', 'Да', 'Не', 'Довиђења', 'школа', 'књига', 'вода', 'пријатељ', 'добар', 'један', 'два', 'данас', 'црвена'],
  bs: ['Zdravo', 'Dobro jutro', 'Hvala', 'Molim', 'Da', 'Ne', 'Doviđenja', 'škola', 'knjiga', 'voda', 'prijatelj', 'dobar', 'jedan', 'dva', 'danas', 'crvena'],
  sq: ['Përshëndetje', 'Mirëmëngjes', 'Faleminderit', 'Ju lutem', 'Po', 'Jo', 'Mirupafshim', 'shkollë', 'libër', 'ujë', 'mik', 'mirë', 'një', 'dy', 'sot', 'e kuqe'],
  sl: ['Živjo', 'Dobro jutro', 'Hvala', 'Prosim', 'Da', 'Ne', 'Nasvidenje', 'šola', 'knjiga', 'voda', 'prijatelj', 'dober', 'ena', 'dva', 'danes', 'rdeča'],
  ca: ['Hola', 'Bon dia', 'Gràcies', 'Si us plau', 'Sí', 'No', 'Adéu', 'escola', 'llibre', 'aigua', 'amic', 'bo', 'u', 'dos', 'avui', 'vermell'],
  ga: ['Dia duit', 'Maidin mhaith', 'Go raibh maith agat', 'Le do thoil', 'Sea', 'Ní hea', 'Slán', 'scoil', 'leabhar', 'uisce', 'cara', 'maith', 'aon', 'dó', 'inniu', 'dearg'],
  is: ['Halló', 'Góðan dag', 'Takk', 'Vinsamlegast', 'Já', 'Nei', 'Bless', 'skóli', 'bók', 'vatn', 'vinur', 'góður', 'einn', 'tveir', 'í dag', 'rauður'],
  lt: ['Labas', 'Labas rytas', 'Ačiū', 'Prašau', 'Taip', 'Ne', 'Iki', 'mokykla', 'knyga', 'vanduo', 'draugas', 'geras', 'vienas', 'du', 'šiandien', 'raudona'],
  lv: ['Sveiki', 'Labrīt', 'Paldies', 'Lūdzu', 'Jā', 'Nē', 'Uz redzēšanos', 'skola', 'grāmata', 'ūdens', 'draugs', 'labs', 'viens', 'divi', 'šodien', 'sarkans'],
  et: ['Tere', 'Tere hommikust', 'Aitäh', 'Palun', 'Jah', 'Ei', 'Nägemist', 'kool', 'raamat', 'vesi', 'sõber', 'hea', 'üks', 'kaks', 'täna', 'punane'],
  az: ['Salam', 'Sabahın xeyir', 'Təşəkkür edirəm', 'Zəhmət olmasa', 'Bəli', 'Xeyr', 'Sağ ol', 'məktəb', 'kitab', 'su', 'dost', 'yaxşı', 'bir', 'iki', 'bu gün', 'qırmızı'],
  kk: ['Сәлем', 'Қайырлы таң', 'Рахмет', 'Өтінемін', 'Иә', 'Жоқ', 'Сау бол', 'мектеп', 'кітап', 'су', 'дос', 'жақсы', 'бір', 'екі', 'бүгін', 'қызыл'],
  uz: ['Salom', 'Xayrli tong', 'Rahmat', 'Iltimos', 'Ha', 'Yoʻq', 'Xayr', 'maktab', 'kitob', 'suv', 'doʻst', 'yaxshi', 'bir', 'ikki', 'bugun', 'qizil'],
  ky: ['Салам', 'Кутман таң', 'Рахмат', 'Суранам', 'Ооба', 'Жок', 'Кош болуңуз', 'мектеп', 'китеп', 'суу', 'дос', 'жакшы', 'бир', 'эки', 'бүгүн', 'кызыл'],
  tk: ['Salam', 'Ertiriňiz haýyrly', 'Sag boluň', 'Haýyş', 'Hawa', 'Ýok', 'Hoş', 'mekdep', 'kitap', 'suw', 'dost', 'gowy', 'bir', 'iki', 'şu gün', 'gyzyl'],
  ka: ['გამარჯობა', 'დილა მშვიდობისა', 'მადლობა', 'გთხოვთ', 'დიახ', 'არა', 'ნახვამდის', 'სკოლა', 'წიგნი', 'წყალი', 'მეგობარი', 'კარგი', 'ერთი', 'ორი', 'დღეს', 'წითელი'],
  fa: ['سلام', 'صبح بخیر', 'متشکرم', 'لطفاً', 'بله', 'نه', 'خداحافظ', 'مدرسه', 'کتاب', 'آب', 'دوست', 'خوب', 'یک', 'دو', 'امروز', 'قرمز'],
  he: ['שלום', 'בוקר טוב', 'תודה', 'בבקשה', 'כן', 'לא', 'להתראות', 'בית ספר', 'ספר', 'מים', 'חבר', 'טוב', 'אחד', 'שתיים', 'היום', 'אדום'],
  hi: ['नमस्ते', 'सुप्रभात', 'धन्यवाद', 'कृपया', 'हाँ', 'नहीं', 'अलविदा', 'स्कूल', 'किताब', 'पानी', 'दोस्त', 'अच्छा', 'एक', 'दो', 'आज', 'लाल'],
  ur: ['سلام', 'صبح بخیر', 'شکریہ', 'براہ کرم', 'ہاں', 'نہیں', 'خدا حافظ', 'اسکول', 'کتاب', 'پانی', 'دوست', 'اچھا', 'ایک', 'دو', 'آج', 'لال'],
  bn: ['নমস্কার', 'শুভ সকাল', 'ধন্যবাদ', 'দয়া করে', 'হ্যাঁ', 'না', 'বিদায়', 'স্কুল', 'বই', 'জল', 'বন্ধু', 'ভালো', 'এক', 'দুই', 'আজ', 'লাল'],
  ta: ['வணக்கம்', 'காலை வணக்கம்', 'நன்றி', 'தயவுசெய்து', 'ஆம்', 'இல்லை', 'பிரியாவிடை', 'பள்ளி', 'புத்தகம்', 'தண்ணீர்', 'நண்பன்', 'நல்லது', 'ஒன்று', 'இரண்டு', 'இன்று', 'சிவப்பு'],
  id: ['Halo', 'Selamat pagi', 'Terima kasih', 'Tolong', 'Ya', 'Tidak', 'Selamat tinggal', 'sekolah', 'buku', 'air', 'teman', 'baik', 'satu', 'dua', 'hari ini', 'merah'],
  ms: ['Hai', 'Selamat pagi', 'Terima kasih', 'Tolong', 'Ya', 'Tidak', 'Selamat tinggal', 'sekolah', 'buku', 'air', 'kawan', 'baik', 'satu', 'dua', 'hari ini', 'merah'],
  vi: ['Xin chào', 'Chào buổi sáng', 'Cảm ơn', 'Làm ơn', 'Vâng', 'Không', 'Tạm biệt', 'trường học', 'sách', 'nước', 'bạn bè', 'tốt', 'một', 'hai', 'hôm nay', 'đỏ'],
  th: ['สวัสดี', 'สวัสดีตอนเช้า', 'ขอบคุณ', 'กรุณา', 'ใช่', 'ไม่ใช่', 'ลาก่อน', 'โรงเรียน', 'หนังสือ', 'น้ำ', 'เพื่อน', 'ดี', 'หนึ่ง', 'สอง', 'วันนี้', 'สีแดง'],
  tl: ['Kumusta', 'Magandang umaga', 'Salamat', 'Pakiusap', 'Oo', 'Hindi', 'Paalam', 'paaralan', 'aklat', 'tubig', 'kaibigan', 'mabuti', 'isa', 'dalawa', 'ngayon', 'pula'],
  sw: ['Hujambo', 'Habari za asubuhi', 'Asante', 'Tafadhali', 'Ndiyo', 'Hapana', 'Kwaheri', 'shule', 'kitabu', 'maji', 'rafiki', 'nzuri', 'moja', 'mbili', 'leo', 'nyekundu'],
  af: ['Hallo', 'Goeie môre', 'Dankie', 'Asseblief', 'Ja', 'Nee', 'Totsiens', 'skool', 'boek', 'water', 'vriend', 'goed', 'een', 'twee', 'vandag', 'rooi'],
  la: ['Salve', 'Bonum mane', 'Gratias', 'Quaeso', 'Ita', 'Non', 'Vale', 'schola', 'liber', 'aqua', 'amicus', 'bonus', 'unus', 'duo', 'hodie', 'ruber'],
};

function buildLexiconUnits(lang) {
  const lex = WORLD_LEXICONS[lang.code];
  if (!lex) return [];
  const [hello, morning, thankYou, please, yes, no, goodbye, school, book, water, friend, good, one, two, today, red] = lex;
  return [
    {
      id: `${lang.code}-greet`,
      emoji: '👋',
      title: 'Selamlaşma ve Nezaket',
      sub: `${lang.native} · Temel ifadeler`,
      words: [
        [hello, 'merhaba'],
        [morning, 'günaydın'],
        [thankYou, 'teşekkürler'],
        [please, 'lütfen'],
        [yes, 'evet'],
        [no, 'hayır'],
        [goodbye, 'hoşça kal'],
        [friend, 'arkadaş'],
      ],
      sents: [
        [`{${hello}}, ${friend}!`, 'Merhaba, arkadaşım!', [goodbye, no]],
        [`{${morning}}!`, 'Günaydın!', [goodbye, no]],
        [`{${thankYou}}, ${friend}.`, 'Teşekkürler, arkadaşım.', [no, goodbye]],
        [`${water}, {${please}}.`, 'Su, lütfen.', [no, yes]],
      ],
    },
    {
      id: `${lang.code}-daily`,
      emoji: '📚',
      title: 'Okul, Sayılar ve Günlük Yaşam',
      sub: `${lang.native} · Sözcük dağarcığı`,
      words: [
        [school, 'okul'],
        [book, 'kitap'],
        [water, 'su'],
        [good, 'iyi'],
        [one, 'bir'],
        [two, 'iki'],
        [today, 'bugün'],
        [red, 'kırmızı'],
      ],
      sents: [
        [`{${today}} → ${school}`, 'Bugün okula gidiyoruz.', [two, red]],
        [`{${one}} ${book}`, 'Bir kitap', [water, goodbye]],
        [`{${two}} ${book}`, 'İki kitap', [one, red]],
        [`${book} · {${good}}`, 'İyi bir kitap', [water, no]],
      ],
    },
  ];
}

export function getLanguage(code) {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}

export function unitsForLanguage(code) {
  if (!code || code === 'en') return [];
  if (CUSTOM_UNITS[code]) return CUSTOM_UNITS[code];
  const lang = getLanguage(code);
  return buildLexiconUnits(lang);
}

export function findLanguageUnitById(id) {
  const s = String(id || '');
  const prefix = s.split('-')[0];
  if (!prefix || prefix === 'g') return null;
  const lang = LANGUAGES.find(l => l.code === prefix);
  if (!lang) return null;
  const unit = unitsForLanguage(lang.code).find(u => u.id === s);
  return unit ? { lang, unit } : null;
}
