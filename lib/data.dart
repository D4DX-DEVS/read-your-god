import 'dart:convert';

import 'package:flutter/services.dart' show AssetBundle, rootBundle;

// Static content: UI strings (en, ml, hi, ur), languages, chapter list.

class Lang {
  final String code, native, short, family;
  final bool rtl;
  final double size;
  const Lang(
    this.code,
    this.native,
    this.short,
    this.rtl,
    this.family,
    this.size,
  );
}

const langs = [
  Lang('en', 'English', 'EN', false, 'DM Sans', 22),
  Lang('ml', 'മലയാളം', 'ML', false, 'Noto Sans Malayalam', 22),
  Lang('hi', 'हिन्दी', 'हि', false, 'Noto Sans Devanagari', 22),
  Lang('ur', 'اردو', 'اردو', true, 'Noto Nastaliq Urdu', 26),
];

int langIndex(String code) => langs.indexWhere((l) => l.code == code);

// Each entry: [en, ml, hi, ur]
const Map<String, List<String>> strings = {
  'home': ["Home", "ഹോം", "होम", "ہوم"],
  'contents': ["Contents", "ഉള്ളടക്കം", "विषय सूची", "فہرست"],
  'search': ["Search", "തിരയുക", "खोजें", "تلاش کریں"],
  'library': ["My Library", "ലൈബ്രറി", "मेरी लाइब्रेरी", "میری لائبریری"],
  'menu': ["Menu", "മെനു", "मेनू", "مینو"],
  'bookmarks': ["Bookmarks", "ബുക്ക്മാർക്ക്", "बुकमार्क", "بک مارکس"],
  'highlights': ["Highlights", "ഹൈലൈറ്റ്", "हाइलाइट", "ہائی لائٹس"],
  'notes': ["Notes", "കുറിപ്പ്", "नोट्स", "نوٹس"],
  'share': ["Share", "പങ്കിടുക", "साझा करें", "شیئر کریں"],
  'language': ["Language", "ഭാഷ", "भाषा", "زبان"],
  'start': [
    "Start reading",
    "വായന തുടങ്ങുക",
    "पढ़ना शुरू करें",
    "پڑھنا شروع کریں",
  ],
  'cont': [
    "Continue reading",
    "വായന തുടരുക",
    "पढ़ना जारी रखें",
    "پڑھنا جاری رکھیں",
  ],
  'votd': ["VERSE OF THE DAY", "ഇന്നത്തെ വചനം", "आज की आयत", "آج کی آیت"],
  'questions': [
    "Questions about Islam",
    "ഇസ്‌ലാം ചോദ്യങ്ങൾ",
    "इस्लाम के बारे में प्रश्न",
    "اسلام کے بارے میں سوالات",
  ],
  'seeAll': ["See all", "എല്ലാം കാണുക", "सभी देखें", "سب دیکھیں"],
  'notice': [
    "Not yet available in English; showing English",
    "ഇതുവരെ മലയാളത്തിൽ ലഭ്യമല്ല; ഇംഗ്ലീഷ് കാണിക്കുന്നു",
    "हिन्दी में अभी उपलब्ध नहीं; अंग्रेज़ी दिखाई जा रही है",
    "اردو میں ابھی دستیاب نہیں؛ انگریزی دکھائی جا رہی ہے",
  ],
  'draftTr': [
    "Draft translation, still being reviewed. Wording may change.",
    "കരട് പരിഭാഷ, ഇപ്പോഴും പരിശോധനയിലാണ്. വാക്കുകൾ മാറിയേക്കാം.",
    "प्रारूप अनुवाद, समीक्षा जारी है। शब्द बदल सकते हैं।",
    "مسودہ ترجمہ، نظرثانی جاری ہے۔ الفاظ بدل سکتے ہیں۔",
  ],
  'readMin': [
    "6 min read",
    "6 മിനിറ്റ് വായന",
    "6 मिनट पढ़ें",
    "6 منٹ کا مطالعہ",
  ],
  'chapter': ["Chapter", "അധ്യായം", "अध्याय", "باب"],
  'prev': ["Previous", "മുമ്പത്തേത്", "पिछला", "پچھلا"],
  'next': ["Next", "അടുത്തത്", "अगला", "اگلا"],
  'readMore': ["Read more", "കൂടുതൽ വായിക്കുക", "और पढ़ें", "مزید پڑھیں"],
  'textSize': ["Text size", "അക്ഷര വലുപ്പം", "अक्षर का आकार", "تحریر کا سائز"],
  'theme': ["Theme", "തീം", "थीम", "تھیم"],
  'spacing': ["Line spacing", "വരി അകലം", "पंक्ति अंतराल", "سطروں کا فاصلہ"],
  'done': ["Done", "പൂർത്തിയായി", "हो गया", "مکمل"],
  'audio': ["Audio", "ഓഡിയോ", "ऑडियो", "آڈیو"],
  'download': ["Download", "ഡൗൺലോഡ്", "डाउनलोड", "ڈاؤن لوڈ"],
  'downloads': ["Downloads", "ഡൗൺലോഡുകൾ", "डाउनलोड्स", "ڈاؤن لوڈز"],
  'settings': ["Settings", "ക്രമീകരണങ്ങൾ", "सेटिंग्स", "ترتیبات"],
  'about': [
    "About this book",
    "ഈ പുസ്തകത്തെക്കുറിച്ച്",
    "इस पुस्तक के बारे में",
    "اس کتاب کے بارے میں",
  ],
  'sources': [
    "Sources and credits",
    "ഉറവിടങ്ങളും കടപ്പാടും",
    "स्रोत और आभार",
    "ماخذ اور شکریہ",
  ],
  'contact': [
    "Contact us",
    "ഞങ്ങളെ ബന്ധപ്പെടുക",
    "हमसे संपर्क करें",
    "ہم سے رابطہ کریں",
  ],
  'privacy': [
    "Privacy policy",
    "സ്വകാര്യതാ നയം",
    "गोपनीयता नीति",
    "رازداری کی پالیسی",
  ],
  'shareApp': [
    "Share this book",
    "ഈ പുസ്തകം പങ്കിടുക",
    "यह पुस्तक साझा करें",
    "یہ کتاب شیئر کریں",
  ],
  'printed': [
    "Request a printed copy",
    "അച്ചടിച്ച പ്രതി ആവശ്യപ്പെടുക",
    "मुद्रित प्रति मँगवाएँ",
    "چھپی ہوئی کاپی منگوائیں",
  ],
  'verse': ["Daily verse", "ദിവസേനയുള്ള വചനം", "दैनिक आयत", "روزانہ آیت"],
  'alerts': [
    "New language or audio alerts",
    "പുതിയ ഭാഷ / ഓഡിയോ അറിയിപ്പുകൾ",
    "नई भाषा / ऑडियो की सूचना",
    "نئی زبان / آڈیو کی اطلاع",
  ],
  'stats': [
    "Anonymous usage statistics",
    "അജ്ഞാത ഉപയോഗ കണക്കുകൾ",
    "गुमनाम उपयोग आँकड़े",
    "گمنام استعمال کے اعداد و شمار",
  ],
  'uiLang': [
    "INTERFACE LANGUAGE",
    "ഇന്റർഫേസ് ഭാഷ",
    "इंटरफ़ेस भाषा",
    "انٹرفیس کی زبان",
  ],
  'contentLang': [
    "CONTENT LANGUAGE",
    "ഉള്ളടക്കത്തിന്റെ ഭാഷ",
    "सामग्री की भाषा",
    "مواد کی زبان",
  ],
  'sideBySide': ["Side by side", "അടുത്തടുത്ത്", "साथ-साथ", "ساتھ ساتھ"],
  'report': [
    "Report an error",
    "പിശക് റിപ്പോർട്ട് ചെയ്യുക",
    "त्रुटि बताएँ",
    "غلطی کی اطلاع دیں",
  ],
  'askQ': ["Ask a question", "ചോദ്യം ചോദിക്കുക", "प्रश्न पूछें", "سوال پوچھیں"],
  'helpful': [
    "Was this helpful?",
    "ഇത് സഹായകമായോ?",
    "क्या यह उपयोगी था?",
    "کیا یہ مفید تھا؟",
  ],
  'yes': ["Yes", "അതെ", "हाँ", "جی ہاں"],
  'no': ["No", "ഇല്ല", "नहीं", "نہیں"],
  'send': ["Send", "അയയ്ക്കുക", "भेजें", "بھیجیں"],
  'name': ["Name", "പേര്", "नाम", "نام"],
  'question': ["Question", "ചോദ്യം", "प्रश्न", "سوال"],
  'phoneEmail': [
    "Phone or email (optional)",
    "ഫോൺ അല്ലെങ്കിൽ ഇമെയിൽ (ഓപ്ഷണൽ)",
    "फ़ोन या ईमेल (वैकल्पिक)",
    "فون یا ای میل (اختیاری)",
  ],
  'address': ["Address", "വിലാസം", "पता", "پتہ"],
  'copies': [
    "Number of copies",
    "പ്രതികളുടെ എണ്ണം",
    "प्रतियों की संख्या",
    "کاپیوں کی تعداد",
  ],
  'comment': ["Comment", "അഭിപ്രായം", "टिप्पणी", "تبصرہ"],
  'email': ["Email", "ഇമെയിൽ", "ईमेल", "ای میل"],
  'copyLink': [
    "Copy link",
    "ലിങ്ക് പകർത്തുക",
    "लिंक कॉपी करें",
    "لنک کاپی کریں",
  ],
  'quoteCard': ["Quote card", "ഉദ്ധരണി കാർഡ്", "उद्धरण कार्ड", "اقتباس کارڈ"],
  'shareChapter': [
    "Share this chapter",
    "ഈ അധ്യായം പങ്കിടുക",
    "यह अध्याय साझा करें",
    "یہ باب شیئر کریں",
  ],
  'emptyLib': [
    "Nothing saved yet",
    "ഇതുവരെ ഒന്നും സേവ് ചെയ്തിട്ടില്ല",
    "अभी कुछ सहेजा नहीं गया",
    "ابھی کچھ محفوظ نہیں ہوا",
  ],
  'signIn': [
    "Optional: sign in to back up and sync your library.",
    "ഓപ്ഷണൽ: ലൈബ്രറി ബാക്കപ്പ് ചെയ്യാനും സിങ്ക് ചെയ്യാനും സൈൻ ഇൻ ചെയ്യുക.",
    "वैकल्पिक: लाइब्रेरी का बैकअप और सिंक करने के लिए साइन इन करें।",
    "اختیاری: لائبریری کے بیک اپ اور سنک کے لیے سائن اِن کریں۔",
  ],
  'exportNotes': [
    "Export notes and highlights",
    "കുറിപ്പുകളും ഹൈലൈറ്റുകളും എക്സ്പോർട്ട് ചെയ്യുക",
    "नोट्स और हाइलाइट निर्यात करें",
    "نوٹس اور ہائی لائٹس ایکسپورٹ کریں",
  ],
  'noAds': [
    "Free · No ads · Not for sale",
    "സൗജന്യം · പരസ്യങ്ങളില്ല · വിൽപ്പനയ്ക്കല്ല",
    "निःशुल्क · कोई विज्ञापन नहीं · बिक्री के लिए नहीं",
    "مفت · کوئی اشتہار نہیں · برائے فروخت نہیں",
  ],
  'searchHint': [
    "Type a word or a Quran reference such as 2:256",
    "ഒരു വാക്ക് അല്ലെങ്കിൽ 2:256 പോലുള്ള ഖുർആൻ റഫറൻസ് ടൈപ്പ് ചെയ്യുക",
    "कोई शब्द या कुरआन संदर्भ (जैसे 2:256) लिखें",
    "کوئی لفظ یا قرآنی حوالہ (جیسے 2:256) لکھیں",
  ],
  'results': ["RESULTS", "ഫലങ്ങൾ", "परिणाम", "نتائج"],
  'speed': ["SPEED", "വേഗത", "गति", "رفتار"],
  'sleep': ["SLEEP TIMER", "സ്ലീപ് ടൈമർ", "स्लीप टाइमर", "سلیپ ٹائمر"],
  'size': ["Size", "വലുപ്പം", "आकार", "سائز"],
  'light': ["Light", "ലൈറ്റ്", "हल्का", "روشن"],
  'sepia': ["Sepia", "സെപ്പിയ", "सेपिया", "سیپیا"],
  'night': ["Night", "നൈറ്റ്", "रात", "رات"],
  'compact': ["Compact", "ചെറുത്", "कम", "کم"],
  'normal': ["Normal", "സാധാരണ", "सामान्य", "عام"],
  'relaxed': ["Relaxed", "വിശാലം", "अधिक", "زیادہ"],
  'scroll': ["Scroll", "സ്ക്രോൾ", "स्क्रॉल", "اسکرول"],
  'pages': ["Page turn", "പേജ് മറിക്കൽ", "पन्ना पलटें", "صفحہ پلٹیں"],
  'thanks': [
    "Thank you. We will reply soon.",
    "നന്ദി. ഞങ്ങൾ ഉടൻ മറുപടി നൽകും.",
    "धन्यवाद। हम जल्द उत्तर देंगे।",
    "شکریہ۔ ہم جلد جواب دیں گے۔",
  ],
  'priv1': [
    "No sign-in is needed to read.",
    "വായിക്കാൻ സൈൻ ഇൻ ആവശ്യമില്ല.",
    "पढ़ने के लिए साइन इन की ज़रूरत नहीं।",
    "پڑھنے کے لیے سائن اِن کی ضرورت نہیں۔",
  ],
  'priv2': [
    "Form details are used only to reply, and are deleted on request.",
    "ഫോം വിവരങ്ങൾ മറുപടി നൽകാൻ മാത്രം ഉപയോഗിക്കുന്നു; ആവശ്യപ്പെട്ടാൽ ഇല്ലാതാക്കും.",
    "फ़ॉर्म की जानकारी केवल उत्तर देने के लिए उपयोग होती है और अनुरोध पर हटा दी जाती है।",
    "فارم کی معلومات صرف جواب دینے کے لیے استعمال ہوتی ہیں اور درخواست پر حذف کر دی جاتی ہیں۔",
  ],
  'priv3': [
    "No ads and no in-app purchases.",
    "പരസ്യങ്ങളില്ല, ആപ്പിനുള്ളിൽ വാങ്ങലുകളില്ല.",
    "कोई विज्ञापन नहीं, कोई इन-ऐप खरीदारी नहीं।",
    "کوئی اشتہار نہیں، ایپ میں کوئی خریداری نہیں۔",
  ],
  'verseNote': [
    "[Agreed Quran translation appears here]",
    "[അംഗീകൃത ഖുർആൻ പരിഭാഷ ഇവിടെ]",
    "[स्वीकृत कुरआन अनुवाद यहाँ]",
    "[منظور شدہ قرآنی ترجمہ یہاں]",
  ],
  'defPlaceholder': [
    "[Short definition of the term]",
    "[പദത്തിന്റെ ലഘു നിർവചനം]",
    "[शब्द की संक्षिप्त परिभाषा]",
    "[اصطلاح کی مختصر تعریف]",
  ],
  'p1': [
    "[Chapter text from the booklet appears here]",
    "[പുസ്തകത്തിലെ അധ്യായത്തിന്റെ വാചകം ഇവിടെ വരും]",
    "[पुस्तिका के अध्याय का पाठ यहाँ दिखेगा]",
    "[کتابچے کے باب کا متن یہاں ظاہر ہوگا]",
  ],
  'pMain': [
    "MAIN CHAPTERS",
    "പ്രധാന അധ്യായങ്ങൾ",
    "मुख्य अध्याय",
    "بنیادی ابواب",
  ],
  'pFront': ["FRONT MATTER", "ആമുഖം", "प्रारंभिक पृष्ठ", "ابتدائی صفحات"],
  'pQS': [
    "APPENDIX · QURAN AND SUNNAH",
    "അനുബന്ധം · ഖുർആനും സുന്നത്തും",
    "परिशिष्ट · कुरआन और सुन्नत",
    "ضمیمہ · قرآن اور سنت",
  ],
  'pQA': [
    "APPENDIX · QUESTIONS AND ANSWERS",
    "അനുബന്ധം · ചോദ്യോത്തരങ്ങൾ",
    "परिशिष्ट · प्रश्नोत्तर",
    "ضمیمہ · سوال و جواب",
  ],
  'pHist': [
    "APPENDIX · HISTORY AND ETHICS",
    "അനുബന്ധം · ചരിത്രവും ധാർമ്മികതയും",
    "परिशिष्ट · इतिहास और नैतिकता",
    "ضمیمہ · تاریخ اور اخلاقیات",
  ],
  'pBack': ["BACK MATTER", "അവസാന ഭാഗം", "अंतिम भाग", "آخری حصہ"],
  'dedication': ["Dedication", "സമർപ്പണം", "समर्पण", "انتساب"],
  'foreword': ["Foreword", "മുഖവുര", "प्राक्कथन", "پیش لفظ"],
  'bibliography': ["Bibliography", "ഗ്രന്ഥസൂചി", "ग्रंथ सूची", "کتابیات"],
  'noResults': [
    "No results",
    "ഫലങ്ങളൊന്നുമില്ല",
    "कोई परिणाम नहीं",
    "کوئی نتیجہ نہیں",
  ],
  'tryAnother': [
    "Try another word or check the spelling.",
    "മറ്റൊരു വാക്ക് ശ്രമിക്കുക അല്ലെങ്കിൽ അക്ഷരത്തെറ്റ് പരിശോധിക്കുക.",
    "कोई और शब्द आज़माएँ या वर्तनी जाँचें।",
    "کوئی اور لفظ آزمائیں یا ہجے دیکھیں۔",
  ],
  'recent': [
    "Recent searches",
    "സമീപകാല തിരയലുകൾ",
    "हाल की खोजें",
    "حالیہ تلاشیں",
  ],
  'clear': ["Clear", "മായ്ക്കുക", "साफ़ करें", "صاف کریں"],
  'copy': ["Copy", "പകർത്തുക", "कॉपी करें", "کاپی کریں"],
  'highlight': ["Highlight", "ഹൈലൈറ്റ്", "हाइलाइट करें", "ہائی لائٹ کریں"],
  'addNote': ["Add note", "കുറിപ്പ് ചേർക്കുക", "नोट जोड़ें", "نوٹ شامل کریں"],
  'noteHint': [
    "Write your note",
    "നിങ്ങളുടെ കുറിപ്പ് എഴുതുക",
    "अपना नोट लिखें",
    "اپنا نوٹ لکھیں",
  ],
  'save': ["Save", "സേവ് ചെയ്യുക", "सहेजें", "محفوظ کریں"],
  'cancel': ["Cancel", "റദ്ദാക്കുക", "रद्द करें", "منسوخ کریں"],
  'delete': ["Delete", "ഇല്ലാതാക്കുക", "हटाएँ", "حذف کریں"],
  'undo': ["Undo", "പഴയപടിയാക്കുക", "पूर्ववत करें", "واپس کریں"],
  'removed': ["Removed", "നീക്കം ചെയ്തു", "हटाया गया", "ہٹا دیا گیا"],
  'bmAdded': [
    "Bookmark added",
    "ബുക്ക്മാർക്ക് ചേർത്തു",
    "बुकमार्क जोड़ा गया",
    "بک مارک شامل ہو گیا",
  ],
  'bmRemoved': [
    "Bookmark removed",
    "ബുക്ക്മാർക്ക് നീക്കി",
    "बुकमार्क हटाया गया",
    "بک مارک ہٹا دیا گیا",
  ],
  'copied': ["Copied", "പകർത്തി", "कॉपी हो गया", "کاپی ہو گیا"],
  'downloading': [
    "Downloading…",
    "ഡൗൺലോഡ് ചെയ്യുന്നു…",
    "डाउनलोड हो रहा है…",
    "ڈاؤن لوڈ ہو رہا ہے…",
  ],
  'downloaded': [
    "Downloaded",
    "ഡൗൺലോഡ് ചെയ്തു",
    "डाउनलोड हो गया",
    "ڈاؤن لوڈ ہو گیا",
  ],
  'required': [
    "This field is required",
    "ഈ ഫീൽഡ് ആവശ്യമാണ്",
    "यह फ़ील्ड आवश्यक है",
    "یہ خانہ ضروری ہے",
  ],
  'sendFailed': [
    "Couldn't send. Check your connection and try again.",
    "അയയ്ക്കാനായില്ല. കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
    "भेजा नहीं जा सका। कनेक्शन जाँचें और फिर कोशिश करें।",
    "بھیجا نہیں جا سکا۔ کنکشن چیک کریں اور دوبارہ کوشش کریں۔",
  ],
  'more': ["More", "കൂടുതൽ", "और", "مزید"],
  'emptyBm': [
    "Tap the bookmark icon while reading to save a chapter here.",
    "ഒരു അധ്യായം ഇവിടെ സേവ് ചെയ്യാൻ വായിക്കുമ്പോൾ ബുക്ക്മാർക്ക് ഐക്കൺ അമർത്തുക.",
    "यहाँ अध्याय सहेजने के लिए पढ़ते समय बुकमार्क आइकन दबाएँ।",
    "یہاں باب محفوظ کرنے کے لیے پڑھتے وقت بک مارک آئیکن دبائیں۔",
  ],
  'emptyHl': [
    "Select text while reading and choose Highlight.",
    "വായിക്കുമ്പോൾ വാചകം തിരഞ്ഞെടുത്ത് ഹൈലൈറ്റ് തിരഞ്ഞെടുക്കുക.",
    "पढ़ते समय पाठ चुनें और हाइलाइट चुनें।",
    "پڑھتے وقت متن منتخب کریں اور ہائی لائٹ چنیں۔",
  ],
  'emptyNt': [
    "Select text while reading and choose Add note.",
    "വായിക്കുമ്പോൾ വാചകം തിരഞ്ഞെടുത്ത് കുറിപ്പ് ചേർക്കുക തിരഞ്ഞെടുക്കുക.",
    "पढ़ते समय पाठ चुनें और नोट जोड़ें चुनें।",
    "پڑھتے وقت متن منتخب کریں اور نوٹ شامل کریں چنیں۔",
  ],
  'chooseColor': [
    "Choose a colour",
    "ഒരു നിറം തിരഞ്ഞെടുക്കുക",
    "रंग चुनें",
    "رنگ چنیں",
  ],
  'read': ["read", "വായിച്ചു", "पढ़ा गया", "پڑھا گیا"],
  'stopsIn': ["Stops in", "നിർത്തുന്നത്", "बंद होगा", "بند ہوگا"],
  'edit': ["Edit", "തിരുത്തുക", "संपादित करें", "ترمیم کریں"],
  'colour': ["Colour", "നിറം", "रंग", "رنگ"],
  'glossary': ["Glossary", "പദാവലി", "शब्दावली", "لغت"],
  'footnote': ["Footnote", "അടിക്കുറിപ്പ്", "पाद-टिप्पणी", "حاشیہ"],
  'chaptersCount': ["chapters", "അധ്യായങ്ങൾ", "अध्याय", "ابواب"],
  'verseOfDay': ["Verse of the day", "ഇന്നത്തെ വചനം", "आज की आयत", "آج کی آیت"],
  'preview': ["Preview", "പ്രിവ്യൂ", "पूर्वावलोकन", "پیش منظر"],
  'readingMode': [
    "Reading mode",
    "വായനാ രീതി",
    "पढ़ने का तरीका",
    "مطالعے کا انداز",
  ],
  'notConfigured': [
    "Not available yet",
    "ഇതുവരെ ലഭ്യമല്ല",
    "अभी उपलब्ध नहीं",
    "ابھی دستیاب نہیں",
  ],
  'openFailed': [
    "Could not open the link",
    "ലിങ്ക് തുറക്കാനായില്ല",
    "लिंक नहीं खुल सका",
    "لنک نہیں کھل سکا",
  ],
  'back': ["Back", "പിന്നിലേക്ക്", "वापस", "واپس"],
  'quran': ["Quran", "ഖുർആൻ", "कुरआन", "قرآن"],
  'appName': [
    "READ your GOD",
    "നിങ്ങളുടെ ദൈവത്തെ വായിക്കൂ",
    "अपने ईश्वर को पढ़ें",
    "اپنے خدا کو پڑھیں",
  ],
  'freeBooklet': [
    "FREE BOOKLET · NOT FOR SALE",
    "സൗജന്യ ലഘുലേഖ · വിൽപ്പനയ്ക്കുള്ളതല്ല",
    "निःशुल्क पुस्तिका · बिक्री के लिए नहीं",
    "مفت کتابچہ · برائے فروخت نہیں",
  ],
  'compiledBy': [
    "Compiled by A. A. Manham",
    "സമാഹരണം: എ. എ. മൻഹാം",
    "संकलन: ए. ए. मनहम",
    "ترتیب: اے۔ اے۔ منہم",
  ],
  'compiledEdited': [
    "Compiled and edited by A. A. Manham, 2023",
    "എ. എ. മൻഹാം സമാഹരിച്ച് എഡിറ്റ് ചെയ്തത്, 2023",
    "ए. ए. मनहम द्वारा संकलित एवं संपादित, 2023",
    "اے۔ اے۔ منہم کی ترتیب و تدوین، 2023",
  ],
  'courtesy': [
    "Courtesy: aboutislam.net (slightly modified)",
    "കടപ്പാട്: aboutislam.net (ചെറിയ മാറ്റങ്ങളോടെ)",
    "साभार: aboutislam.net (थोड़े संशोधन के साथ)",
    "بشکریہ: aboutislam.net (معمولی ترمیم کے ساتھ)",
  ],
  'hadithLbl': ["HADITH", "ഹദീസ്", "हदीस", "حدیث"],
  'chipZakat': ["Zakat", "സകാത്", "ज़कात", "زکوٰۃ"],
  'chipJesus': ["Jesus", "ഈസ", "ईसा", "عیسی"],
  'hsBukhari': ["Al-Bukhari", "ബുഖാരി", "अल-बुख़ारी", "بخاری"],
  'hsBukhariMuslim': [
    "Al-Bukhari and Muslim",
    "ബുഖാരിയും മുസ്‌ലിമും",
    "अल-बुख़ारी और मुस्लिम",
    "بخاری و مسلم",
  ],
  'hsMajah': ["Ibn Majah", "ഇബ്നു മാജ", "इब्ने माजा", "ابن ماجہ"],
  'hsMuslim': ["Sahih Muslim", "സ്വഹീഹ് മുസ്‌ലിം", "सहीह मुस्लिम", "صحیح مسلم"],
  'hsTirmidhi': ["Tirmidhi", "തിർമിദി", "तिर्मिज़ी", "ترمذی"],
  'whatsapp': ["WhatsApp", "WhatsApp", "WhatsApp", "WhatsApp"],
  'term': ["Salat", "സലാത്ത്", "सलात", "صلوٰۃ"],
};

// Each entry: [part, en, ml, hi, ur]
const List<List<String>> _protoChapters = [
  ['pFront', "Title page", "ശീർഷക പേജ്", "शीर्षक पृष्ठ", "سرورق"],
  ['pFront', "Dedication", "സമർപ്പണം", "समर्पण", "انتساب"],
  ['pFront', "Foreword", "മുഖവുര", "प्राक्कथन", "پیش لفظ"],
  ['pMain', "Who is God?", "ആരാണ് ദൈവം?", "ईश्वर कौन है?", "خدا کون ہے؟"],
  [
    'pMain',
    "Pure Monotheism",
    "ശുദ്ധ ഏകദൈവവിശ്വാസം",
    "शुद्ध एकेश्वरवाद",
    "خالص توحید",
  ],
  [
    'pMain',
    "Allah: A Different God?",
    "അല്ലാഹു: മറ്റൊരു ദൈവമോ?",
    "अल्लाह: क्या कोई अलग ईश्वर?",
    "اللہ: کیا کوئی مختلف خدا؟",
  ],
  [
    'pMain',
    "The Believers Surrender",
    "വിശ്വാസികളുടെ സമർപ്പണം",
    "आस्थावानों का समर्पण",
    "مومنوں کا سرِ تسلیم خم کرنا",
  ],
  [
    'pMain',
    "Why Living?",
    "എന്തിനാണ് ജീവിക്കുന്നത്?",
    "हम जीवित क्यों हैं?",
    "ہم کیوں جی رہے ہیں؟",
  ],
  [
    'pMain',
    "Life Continues After We Die",
    "മരണശേഷവും ജീവിതം തുടരുന്നു",
    "मृत्यु के बाद भी जीवन जारी रहता है",
    "موت کے بعد بھی زندگی جاری رہتی ہے",
  ],
  [
    'pMain',
    "Do You Know this Man?",
    "ഈ മനുഷ്യനെ നിങ്ങൾക്ക് അറിയാമോ?",
    "क्या आप इस व्यक्ति को जानते हैं?",
    "کیا آپ اس شخص کو جانتے ہیں؟",
  ],
  [
    'pMain',
    "Quran in a Nutshell",
    "ഖുർആൻ ചുരുക്കത്തിൽ",
    "कुरआन संक्षेप में",
    "قرآن مختصراً",
  ],
  [
    'pMain',
    "Quran: Major Themes",
    "ഖുർആൻ: പ്രധാന വിഷയങ്ങൾ",
    "कुरआन: प्रमुख विषय",
    "قرآن: اہم موضوعات",
  ],
  ['pMain', "The Five Pillars", "അഞ്ച് സ്തംഭങ്ങൾ", "पाँच स्तंभ", "پانچ ارکان"],
  [
    'pMain',
    "Why Alcohol is Prohibited?",
    "മദ്യം എന്തുകൊണ്ട് നിഷിദ്ധം?",
    "शराब क्यों हराम है?",
    "شراب کیوں حرام ہے؟",
  ],
  [
    'pMain',
    "Islamic Civilization",
    "ഇസ്‌ലാമിക നാഗരികത",
    "इस्लामी सभ्यता",
    "اسلامی تہذیب",
  ],
  [
    'pMain',
    "Farewell Sermon",
    "വിടവാങ്ങൽ പ്രസംഗം",
    "विदाई प्रवचन",
    "خطبۂ حجۃ الوداع",
  ],
  [
    'pMain',
    "Why Islam?",
    "എന്തുകൊണ്ട് ഇസ്‌ലാം?",
    "इस्लाम ही क्यों?",
    "اسلام ہی کیوں؟",
  ],
  [
    'pQS',
    "The First Chapter (Al-Fatiha)",
    "ആദ്യ അധ്യായം (അൽ-ഫാതിഹ)",
    "पहला अध्याय (अल-फ़ातिहा)",
    "پہلی سورت (الفاتحہ)",
  ],
  [
    'pQS',
    "A Few Gems from the Quran",
    "ഖുർആനിൽ നിന്നുള്ള ചില രത്നങ്ങൾ",
    "कुरआन के कुछ रत्न",
    "قرآن کے چند موتی",
  ],
  [
    'pQS',
    "Selected Sayings of the Prophet",
    "പ്രവാചകന്റെ തിരഞ്ഞെടുത്ത വചനങ്ങൾ",
    "पैग़म्बर के चुने हुए कथन",
    "نبی کریم ﷺ کے منتخب اقوال",
  ],
  [
    'pQS',
    "The Purpose of Life",
    "ജീവിതലക്ഷ്യം",
    "जीवन का उद्देश्य",
    "زندگی کا مقصد",
  ],
  [
    'pQS',
    "What Non-Muslim Scholars Say About Islam",
    "ഇസ്‌ലാമിനെക്കുറിച്ച് അമുസ്‌ലിം പണ്ഡിതർ പറയുന്നത്",
    "इस्लाम के बारे में ग़ैर-मुस्लिम विद्वान क्या कहते हैं",
    "اسلام کے بارے میں غیر مسلم اسکالرز کیا کہتے ہیں",
  ],
  [
    'pQA',
    "Education, Science and Technology",
    "വിദ്യാഭ്യാസം, ശാസ്ത്രം, സാങ്കേതികവിദ്യ",
    "शिक्षा, विज्ञान और प्रौद्योगिकी",
    "تعلیم، سائنس اور ٹیکنالوجی",
  ],
  [
    'pQA',
    "Women in Islam",
    "ഇസ്‌ലാമിലെ സ്ത്രീകൾ",
    "इस्लाम में महिलाएँ",
    "اسلام میں خواتین",
  ],
  [
    'pQA',
    "Who is a Muslim?",
    "ആരാണ് മുസ്‌ലിം?",
    "मुसलमान कौन है?",
    "مسلمان کون ہے؟",
  ],
  [
    'pQA',
    "Tolerance of other beliefs",
    "മറ്റ് വിശ്വാസങ്ങളോടുള്ള സഹിഷ്ണുത",
    "अन्य आस्थाओं के प्रति सहिष्णुता",
    "دیگر عقائد کے ساتھ رواداری",
  ],
  [
    'pQA',
    "Islam and Christianity",
    "ഇസ്‌ലാമും ക്രിസ്തുമതവും",
    "इस्लाम और ईसाइयत",
    "اسلام اور عیسائیت",
  ],
  ['pQA', "Jesus", "യേശു", "ईसा (यीशु)", "حضرت عیسیٰ"],
  ['pQA', "Jihad", "ജിഹാദ്", "जिहाद", "جہاد"],
  [
    'pQA',
    "Was Islam spread by the sword?",
    "ഇസ്‌ലാം വാളുകൊണ്ടാണോ പ്രചരിച്ചത്?",
    "क्या इस्लाम तलवार से फैला?",
    "کیا اسلام تلوار سے پھیلا؟",
  ],
  [
    'pQA',
    "Violence and terrorism",
    "അക്രമവും ഭീകരതയും",
    "हिंसा और आतंकवाद",
    "تشدد اور دہشت گردی",
  ],
  ['pQA', "Marriage", "വിവാഹം", "विवाह", "نکاح"],
  ['pQA', "Polygamy", "ബഹുഭാര്യത്വം", "बहुविवाह", "تعددِ ازدواج"],
  ['pQA', "Human rights", "മനുഷ്യാവകാശങ്ങൾ", "मानवाधिकार", "انسانی حقوق"],
  ['pQA', "Family", "കുടുംബം", "परिवार", "خاندان"],
  ['pQA', "Food", "ഭക്ഷണം", "भोजन", "خوراک"],
  [
    'pHist',
    "Treaty of Caliph Umar",
    "ഖലീഫ ഉമറിന്റെ ഉടമ്പടി",
    "ख़लीफ़ा उमर की संधि",
    "خلیفہ عمرؓ کا معاہدہ",
  ],
  [
    'pHist',
    "Moral System of Islam",
    "ഇസ്‌ലാമിന്റെ ധാർമ്മിക വ്യവസ്ഥ",
    "इस्लाम की नैतिक व्यवस्था",
    "اسلام کا اخلاقی نظام",
  ],
  [
    'pHist',
    "The Islamic Concept of Life and Morality",
    "ജീവിതത്തെയും ധാർമ്മികതയെയും കുറിച്ചുള്ള ഇസ്‌ലാമിക സങ്കൽപം",
    "जीवन और नैतिकता की इस्लामी अवधारणा",
    "زندگی اور اخلاقیات کا اسلامی تصور",
  ],
  [
    'pHist',
    "Zakat in Detail",
    "സകാത്ത് വിശദമായി",
    "ज़कात विस्तार से",
    "زکوٰۃ تفصیل سے",
  ],
  ['pBack', "Bibliography", "ഗ്രന്ഥസൂചി", "ग्रंथ सूची", "کتابیات"],
  ['pBack', "Notes", "കുറിപ്പുകൾ", "नोट्स", "نوٹس"],
  [
    'pBack',
    "Righteousness Defined (Quran 2:177)",
    "നീതിനിഷ്ഠയുടെ നിർവചനം (ഖുർആൻ 2:177)",
    "नेकी की परिभाषा (कुरआन 2:177)",
    "نیکی کی تعریف (قرآن 2:177)",
  ],
];

/// One piece of a chapter. t: p paragraph, h heading, li list item, verse, hadith, credit.
class Block {
  final String t, x, r, u; // u: optional link (bibliography sites)
  const Block(this.t, this.x, [this.r = '', this.u = '']);
}

class Chapter {
  final String part, title;
  final int words;
  final List<Block> blocks; // English
  /// Translated text by content-language index (1 = Malayalam), only where it exists.
  final Map<int, List<Block>> tr = {};
  Chapter(this.part, this.title, this.words, this.blocks);
  int get minutes => (words / 200).ceil().clamp(1, 99);
  List<Block> blocksFor(int ci) => tr[ci] ?? blocks;
}

/// The booklet text. Filled at start-up by [loadBook] (the copy bundled with the app) or by
/// loadLatestBook in book_sync.dart (the backend's copy, which staff edit in the admin panel).
List<Chapter> book = const [];

/// The id of each chapter in [book], same order. Ids stay the same when staff rename or remove chapters,
/// so saved bookmarks can follow a chapter to its new position. In the bundled files an id is the position.
List<int> bookIds = const [];

/// Translated chapter titles by content-language index, filled from the translation files.
final Map<int, Map<String, String>> trTitles = {1: {}, 2: {}, 3: {}};

/// [part, English title, Malayalam, Hindi, Urdu] per chapter, derived from [book].
/// Titles without a known translation repeat the English title.
List<List<String>> chapters = const [];

/// Bundled chapter ids by English title, so [chIndex] still finds a chapter that staff renamed.
final Map<String, int> _bundledIds = {};

/// Index of the chapter that has this English title in the bundled book (-1 if it was removed).
int chIndex(String title) => bookIds.indexOf(_bundledIds[title] ?? -1);

/// After Arabic-script letters, digits become Arabic numbers and a hyphen between them splits
/// the run, so "112:1-4" would show reversed. An LTR isolate keeps numeric ranges intact.
String _isolateNumbers(String x) => RegExp(r'[\u0600-\u06FF]').hasMatch(x)
    ? x.replaceAllMapped(
        RegExp(r'\d+(?:[:\-–.,]\d+)+'),
        (m) => '\u2066${m[0]}\u2069',
      )
    : x;

/// Loads the book bundled with the app: assets/content/en.json (built by tool/build_content.py)
/// and one file per translation (built by tool/build_tr.py).
Future<void> loadBook([AssetBundle? bundle]) async {
  useBook({
    for (final l in langs)
      l.code: jsonDecode(
        await (bundle ?? rootBundle).loadString(
          'assets/content/${l.code}.json',
        ),
      ),
  });
  _bundledIds
    ..clear()
    ..addAll({for (var i = 0; i < book.length; i++) book[i].title: i});
}

/// Builds [book], [bookIds], [trTitles] and [chapters] from one document per language code.
/// English is the chapter list: [{part, title, blocks, id?, words?}]. A translation is
/// [{id (or i in the bundled files), title, blocks}], matched to English by chapter id.
/// Throws on a malformed or empty document and then leaves the current book untouched.
void useBook(Map<String, dynamic> docs) {
  final en = docs['en'] as List;
  if (en.isEmpty) throw const FormatException('empty book');
  final ids = [for (var i = 0; i < en.length; i++) (en[i]['id'] ?? i) as int];
  final next = [
    for (final j in en)
      Chapter(
        j['part'] as String,
        j['title'] as String,
        j['words'] as int? ??
            (j['blocks'] as List).fold<int>(
              0,
              (n, b) => n + RegExp(r'\S+').allMatches(b['x'] as String).length,
            ),
        [
          for (final b in j['blocks'] as List)
            Block(
              b['t'] as String,
              b['x'] as String,
              (b['r'] ?? '') as String,
              (b['u'] ?? '') as String,
            ),
        ],
      ),
  ];
  final titles = <int, Map<String, String>>{1: {}, 2: {}, 3: {}};
  for (var k = 1; k < langs.length; k++) {
    for (final j in (docs[langs[k].code] ?? const []) as List) {
      final at = ids.indexOf((j['id'] ?? j['i']) as int);
      if (at < 0) continue; // translation of a chapter English no longer has
      next[at].tr[k] = [
        for (final b in j['blocks'] as List)
          Block(
            b['t'] as String,
            k == 3 ? _isolateNumbers(b['x'] as String) : b['x'] as String,
            (b['r'] ?? '') as String,
          ),
      ];
      titles[k]![next[at].title] = j['title'] as String;
    }
  }
  final tr = {for (final c in _protoChapters) c[1]: c};
  book = next;
  bookIds = ids;
  trTitles
    ..clear()
    ..addAll(titles);
  chapters = [
    for (final c in book)
      [
        c.part,
        c.title,
        for (var k = 1; k <= 3; k++)
          trTitles[k]![c.title] ?? tr[c.title]?[k + 1] ?? c.title,
      ],
  ];
}

const sourceSites = [
  'whyislam.org',
  'aboutislam.net',
  'yaqeeninstitute.org',
  'gainpeace.com',
  'islamonline.net',
];
