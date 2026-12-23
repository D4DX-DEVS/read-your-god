import 'dart:async';
import 'dart:convert';
import 'dart:ui' show PlatformDispatcher;

import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'backend.dart';
import 'data.dart';

/// Colour roles. Light is the printed book's page with brown ink.
class Pal {
  final Color bg,
      fg,
      card,
      muted,
      line,
      chip,
      verse,
      primary,
      onPrimary,
      accent,
      panel; // the one dark surface (tab bar, share card)
  const Pal(
    this.bg,
    this.fg,
    this.card,
    this.muted,
    this.line,
    this.chip,
    this.verse,
    this.primary,
    this.onPrimary,
    this.accent,
    this.panel,
  );
}

const palettes = {
  // brown ink on white paper
  'light': Pal(
    Color(0xFFFFFCF8),
    Color(0xFF38241A),
    Color(0xFFFFFFFF),
    Color(0xFF78604F),
    Color(0xFFE6D8CA),
    Color(0xFFF6ECE1),
    Color(0xFFF6ECE1),
    Color(0xFF6B4226),
    Color(0xFFFFFFFF),
    Color(0xFF8A5A34),
    Color(0xFF4A2C1A),
  ),
  'sepia': Pal(
    Color(0xFFF2E3C9),
    Color(0xFF3A2616),
    Color(0xFFF9EFDB),
    Color(0xFF6B5237),
    Color(0xFFD8C29D),
    Color(0xFFE8D5B2),
    Color(0xFFE8D5B2),
    Color(0xFF6B4226),
    Color(0xFFFFF8EA),
    Color(0xFF7D4E2A),
    Color(0xFF4A2C1A),
  ),
  'dark': Pal(
    Color(0xFF1D1510),
    Color(0xFFF0E4D6),
    Color(0xFF2A1F18),
    Color(0xFFB9A592),
    Color(0xFF46372C),
    Color(0xFF35281F),
    Color(0xFF35281F),
    Color(0xFFDDB48C),
    Color(0xFF2A1A10),
    Color(0xFFDDB48C),
    Color(0xFF3A2A1F),
  ),
};

const brown = Color(0xFF5A3620); // the book's cover
const tan = Color(0xFFE0B88F);
const cream = Color(0xFFF8EFE4); // text on dark brown panels
const creamMuted = Color(0xFFCDB8A4); // secondary text on dark brown panels
const hlColors = [
  Color(0xFFF6D860),
  Color(0xFF9ED9A8),
  Color(0xFF9CC8F0),
  Color(0xFFF0A9C0),
];

// Lato and Amiri are static fonts; the Noto fonts are variable, so set their wght axis explicitly.
TextStyle fnt(
  String family, {
  double size = 14,
  FontWeight w = FontWeight.w400,
  Color? c,
  double? h,
}) => TextStyle(
  fontFamily: family,
  fontSize: size,
  fontWeight: w,
  color: c,
  height: h,
  letterSpacing:
      0, // not Material's own: page breaks are measured with exactly this style
  fontVariations: family.startsWith('Noto')
      ? [FontVariation('wght', w.value.toDouble())]
      : null,
);

/// A highlight ('h') or note ('n') on a span of a paragraph.
class Annot {
  final int id;
  final String kind;
  final int ch, para, start, end;
  int color;
  final String text;
  String body;
  Annot({
    required this.id,
    required this.kind,
    required this.ch,
    required this.para,
    required this.start,
    required this.end,
    required this.color,
    required this.text,
    this.body = '',
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'k': kind,
    'ch': ch,
    'p': para,
    's': start,
    'e': end,
    'c': color,
    't': text,
    'b': body,
  };

  /// [chapterAt] turns the saved chapter position into today's (null if that chapter is gone).
  static Annot? fromJson(Object? m, int? Function(Object?) chapterAt) {
    if (m is! Map) return null;
    final id = m['id'],
        k = m['k'],
        ch = chapterAt(m['ch']),
        p = m['p'],
        st = m['s'],
        e = m['e'],
        c = m['c'],
        t = m['t'],
        b = m['b'];
    if (id is! int || (k != 'h' && k != 'n') || ch == null) return null;
    if (p is! int ||
        st is! int ||
        e is! int ||
        st < 0 ||
        e <= st ||
        c is! int ||
        c < 0 ||
        c >= hlColors.length ||
        t is! String) {
      return null;
    }
    return Annot(
      id: id,
      kind: k as String,
      ch: ch,
      para: p,
      start: st,
      end: e,
      color: c,
      text: t,
      body: b is String ? b : '',
    );
  }
}

const audioSeconds = 360;
const speedSteps = [0.75, 1.0, 1.25, 1.5, 2.0];
const sleepMinutes = [0, 15, 30, 60];

String deviceLangCode() {
  final c = PlatformDispatcher.instance.locale.languageCode;
  return langs.any((l) => l.code == c) ? c : 'en';
}

class AppState extends ChangeNotifier {
  // ---- navigation: a real back stack ----
  List<String> stack = ['lang'];
  String get screen => stack.last;

  String lang = 'en', cl = 'en';
  int ch = 0,
      size = 3,
      space =
          0, // the printed book's line spacing
      speed = 1,
      sleep = 0,
      helpful = 0;
  String theme = 'light', libTab = 'bm', q = '';
  List<int> marks = [];
  List<Annot> annots = [];
  Map<int, double> progress = {};
  List<String> recents = [];

  /// Where the book is open: chapter, block, character in that block.
  List<int> at = [0, -1, 0];
  bool started = false, sbs = false, playing = false, sent = false;
  Backend backend = defaultBackend();
  Map<String, bool> tog = {'alerts': false, 'stats': true};
  Map<String, bool> dl = {'en': true, 'ml': false, 'hi': false, 'ur': false};
  Map<String, bool> dla = {'en': false, 'ml': false, 'hi': false, 'ur': false};
  Map<String, double> dlProg = {}; // in-flight downloads: key -> 0..1
  double pos = 0;
  DateTime? sleepEnd;
  Timer? _tick;
  final Map<String, Timer> _dlTimers = {};

  int get li => langIndex(lang);
  int get ci => langIndex(cl);
  Lang get ui => langs[li];
  Lang get ct => langs[ci];
  Pal get t => palettes[theme]!;
  bool get rtl => ui.rtl;
  TextDirection get uiDir => rtl ? TextDirection.rtl : TextDirection.ltr;
  TextDirection get ctDir => ct.rtl ? TextDirection.rtl : TextDirection.ltr;

  String s(String k) => strings[k]![li];
  String sc(String k) => strings[k]![ci];

  /// Hadith source names ("Al-Bukhari") in the content language; unknown sources stay as written.
  String hadithSrc(String r) {
    const keys = {
      'Al-Bukhari': 'hsBukhari',
      'Al-Bukhari and Muslim': 'hsBukhariMuslim',
      'Ibn Majah': 'hsMajah',
      'Sahih Muslim': 'hsMuslim',
      'Tirmidhi': 'hsTirmidhi',
    };
    final k = keys[r];
    return k == null ? r : sc(k);
  }

  /// Chapters without text in the chosen content language show English with a notice.
  bool isMissing(int i) => ci != 0 && book[i].tr[ci] == null;

  /// Translated but not yet reviewed by language and scholarly reviewers.
  bool isDraft(int i) => ci != 0 && book[i].tr[ci] != null;
  bool hasTitleTr(int i) => ci == 0 || chapters[i][ci + 1] != chapters[i][1];
  String titleOf(int i) => chapters[i][ci + 1];
  TextDirection dirOf(int i) => hasTitleTr(i) ? ctDir : TextDirection.ltr;
  String fontOf(int i) => hasTitleTr(i) ? ct.family : langs[0].family;
  String numOf(int i) {
    if (chapters[i][0] != 'pMain') return '';
    return '${chapters.sublist(0, i + 1).where((c) => c[0] == 'pMain').length}';
  }

  static const tabs = ['home', 'contents', 'search', 'library', 'menu'];
  static const subs = {
    'langset': 'language',
    'downloads': 'downloads',
    'settings': 'settings',
    'about': 'about',
    'sources': 'sources',
    'contact': 'contact',
    'privacy': 'privacy',
    'ask': 'askQ',
    'report': 'report',
    'printed': 'printed',
    'audio': 'audio',
  };
  bool get isTab => tabs.contains(screen);
  bool get canPop => stack.length <= 1;

  void update(void Function() f) {
    f();
    notifyListeners();
    _save();
  }

  /// Opens a screen: tabs reset the stack (Back from a tab goes to Contents, where the app starts), anything else is pushed.
  void go(String to) => update(() {
    sent = false;
    if (tabs.contains(to)) {
      stack = to == 'contents' ? ['contents'] : ['contents', to];
    } else if (stack.last != to) {
      stack = [...stack, to];
    }
  });

  void back() => update(() {
    sent = false;
    if (stack.length > 1) stack = stack.sublist(0, stack.length - 1);
  });

  /// Opens chapter [i], at [block] and [off] if given, else where it was last left.
  void goCh(int i, {int? block, int off = 0}) => update(() {
    if (block != null || at[0] != i) at = [i, block ?? -1, off];
    ch = i;
    started = true;
    if (stack.last == 'reader') {
      return; // prev/next replace rather than stack up
    }
    stack = [...stack, 'reader'];
  });

  void chooseLang(String code) => update(() {
    lang = code;
    cl = code;
    stack = ['contents'];
  });

  // ---- bookmarks, annotations, progress ----
  bool toggleMark(int i) {
    final added = !marks.contains(i);
    update(() => added ? marks.add(i) : marks.remove(i));
    return added;
  }

  int _nextId() => annots.fold<int>(0, (m, a) => a.id > m ? a.id : m) + 1;

  Annot addAnnot({
    required String kind,
    required int para,
    required int start,
    required int end,
    required int color,
    required String text,
    String body = '',
  }) {
    final a = Annot(
      id: _nextId(),
      kind: kind,
      ch: ch,
      para: para,
      start: start,
      end: end,
      color: color,
      text: text,
      body: body,
    );
    update(() => annots = [...annots, a]);
    return a;
  }

  void removeAnnot(Annot a) =>
      update(() => annots = annots.where((x) => x.id != a.id).toList());
  void restoreAnnot(Annot a) => update(
    () => annots = [...annots, a]..sort((x, y) => x.id.compareTo(y.id)),
  );
  void touch() => update(() {});

  void setProgress(int i, double f) {
    final v = f.clamp(0.0, 1.0);
    if (v - (progress[i] ?? 0) < 0.01 && v < 0.995) return;
    if (v <= (progress[i] ?? 0)) return;
    progress[i] = v;
    _save();
    notifyListeners();
  }

  void rememberSearch(String term) {
    final x = term.trim();
    if (x.length < 2) return;
    update(
      () => recents = [
        x,
        ...recents.where((r) => r.toLowerCase() != x.toLowerCase()),
      ].take(6).toList(),
    );
  }

  // ---- downloads (simulated until real files are hosted) ----
  void startDownload(Map<String, bool> group, String groupName, String code) {
    final key = '$groupName:$code';
    if (_dlTimers.containsKey(key) || group[code] == true) return;
    dlProg[key] = 0;
    notifyListeners();
    _dlTimers[key] = Timer.periodic(const Duration(milliseconds: 250), (t) {
      final v = (dlProg[key] ?? 0) + 0.08;
      if (v >= 1) {
        t.cancel();
        _dlTimers.remove(key);
        dlProg.remove(key);
        group[code] = true;
        notifyListeners();
        _save();
      } else {
        dlProg[key] = v;
        notifyListeners();
      }
    });
  }

  void cancelDownload(String groupName, String code) {
    final key = '$groupName:$code';
    _dlTimers.remove(key)?.cancel();
    dlProg.remove(key);
    notifyListeners();
  }

  // ---- audio player state (position is simulated until audio files exist) ----
  void togglePlay() {
    playing = !playing;
    if (playing && pos >= audioSeconds) pos = 0;
    _tick?.cancel();
    if (playing) {
      _tick = Timer.periodic(const Duration(seconds: 1), (_) {
        pos += speedSteps[speed];
        if (pos >= audioSeconds) {
          pos = audioSeconds.toDouble();
          playing = false;
          _tick?.cancel();
        }
        if (sleepEnd != null && DateTime.now().isAfter(sleepEnd!)) {
          playing = false;
          sleepEnd = null;
          sleep = 0;
          _tick?.cancel();
        }
        notifyListeners();
      });
    }
    notifyListeners();
  }

  void seek(double sec) {
    pos = sec.clamp(0, audioSeconds.toDouble());
    notifyListeners();
  }

  void setSleep(int i) {
    sleep = i;
    sleepEnd = i == 0
        ? null
        : DateTime.now().add(Duration(minutes: sleepMinutes[i]));
    notifyListeners();
  }

  @override
  void dispose() {
    _tick?.cancel();
    for (final t in _dlTimers.values) {
      t.cancel();
    }
    super.dispose();
  }

  // ---- persistence ----
  static const _prefsKey = 'ryg_state_v1';
  SharedPreferences? _prefs;
  String? _lastSaved;
  bool langChosen = false;

  Map<String, dynamic> _toJson() => {
    'lang': lang,
    'cl': cl,
    'size': size,
    'space': space,
    'theme': theme,
    'marks': marks,
    'annots': [for (final a in annots) a.toJson()],
    'progress': {for (final e in progress.entries) '${e.key}': e.value},
    'recents': recents,
    'speed': speed,
    'tog': tog,
    'dl': dl,
    'dla': dla,
    'ch': ch,
    'at': at,
    'ids': bookIds,
    'started': started,
    'chosen': langChosen || screen != 'lang',
  };

  void _save() {
    langChosen = langChosen || screen != 'lang';
    final s = jsonEncode(_toJson());
    if (s == _lastSaved) return; // skip no-op writes
    _lastSaved = s;
    _prefs?.setString(_prefsKey, s);
  }

  /// Loads saved state; falls back to defaults on any missing or corrupt value.
  static Future<AppState> load() async {
    final a = AppState();
    final prefs = await SharedPreferences.getInstance();
    a._prefs = prefs;
    final raw = prefs.getString(_prefsKey);
    if (raw == null) {
      a.lang = a.cl = deviceLangCode();
      return a;
    }
    try {
      final m = jsonDecode(raw) as Map<String, dynamic>;
      String code(Object? v) =>
          langs.any((l) => l.code == v) ? v as String : 'en';
      int inRange(Object? v, int lo, int hi, int d) =>
          v is int && v >= lo && v <= hi ? v : d;
      Map<String, bool> flags(Object? v, Map<String, bool> d) => v is Map
          ? {for (final k in d.keys) k: v[k] is bool ? v[k] as bool : d[k]!}
          : d;
      a.lang = code(m['lang']);
      a.cl = code(m['cl']);
      a.size = inRange(m['size'], 1, 5, a.size);
      a.space = inRange(m['space'], 0, 2, a.space);
      a.speed = inRange(m['speed'], 0, speedSteps.length - 1, a.speed);
      a.theme = palettes.containsKey(m['theme'])
          ? m['theme'] as String
          : a.theme;
      // Chapters are saved by position, with the chapter ids of that moment in 'ids'. If the book
      // changed since (staff removed a chapter), each position moves to where that chapter is now;
      // positions of removed chapters drop out.
      final ids = m['ids'];
      int? chapterAt(Object? v) {
        if (v is! int || v < 0) return null;
        if (ids is! List) return v < chapters.length ? v : null;
        final at = v < ids.length ? bookIds.indexOf(ids[v] as int) : -1;
        return at < 0 ? null : at;
      }

      a.ch = chapterAt(m['ch']) ?? 0;
      final at = m['at'];
      if (at is List &&
          at.length == 3 &&
          at.every((v) => v is int) &&
          chapterAt(at[0]) == a.ch) {
        a.at = [a.ch, at[1] as int, at[2] as int];
      }
      a.started = m['started'] == true;
      if (m['marks'] is List) {
        a.marks = [for (final i in m['marks'] as List) ?chapterAt(i)];
      }
      if (m['annots'] is List) {
        a.annots = [
          for (final x in m['annots'] as List) ?Annot.fromJson(x, chapterAt),
        ];
      }
      if (m['progress'] is Map) {
        for (final e in (m['progress'] as Map).entries) {
          final k = chapterAt(int.tryParse('${e.key}')), v = e.value;
          if (k != null && v is num) {
            a.progress[k] = v.toDouble().clamp(0.0, 1.0);
          }
        }
      }
      if (m['recents'] is List) {
        a.recents = [
          for (final r in m['recents'] as List)
            if (r is String && r.isNotEmpty) r,
        ].take(6).toList();
      }
      a.tog = flags(m['tog'], a.tog);
      a.dl = flags(m['dl'], a.dl);
      a.dla = flags(m['dla'], a.dla);
      a.langChosen = m['chosen'] == true;
      if (a.langChosen) a.stack = ['contents']; // skip the first-launch picker
    } catch (_) {
      // corrupt data: keep defaults
    }
    a._lastSaved = jsonEncode(a._toJson());
    return a;
  }
}
