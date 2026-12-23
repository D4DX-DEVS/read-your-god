import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:read_your_god/data.dart';
import 'package:read_your_god/state.dart';

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    await loadBook();
  });
  test(
    'every chapter has part + 4 titles; every UI string has 4 languages',
    () {
      for (final c in chapters) {
        expect(c.length, 5);
      }
      for (final e in strings.entries) {
        expect(e.value.length, 4, reason: e.key);
      }
    },
  );

  test('chapter numbering and fallback', () {
    final a = AppState();
    expect(a.numOf(3), '1');
    expect(a.numOf(16), '14'); // 14 main chapters
    expect(a.numOf(0), '');
    a.cl = 'ur';
    expect(a.isMissing(3), isFalse); // main chapters have an Urdu draft
    expect(
      a.isMissing(chIndex('Bibliography')),
      isTrue,
    ); // bibliography stays English
    expect(a.titleOf(3), isNotEmpty);
    expect(a.numOf(3), '1');
    a.cl = 'en';
    expect(a.isMissing(3), isFalse);
  });

  test('bookmarks and settings persist across loads', () async {
    SharedPreferences.setMockInitialValues({});
    final a = await AppState.load();
    expect(a.screen, 'lang'); // first launch shows the picker
    a.update(() {
      a.lang = 'ur';
      a.cl = 'ml';
      a.theme = 'dark';
      a.size = 5;
      a.marks = [3, 7];
      a.annots = [
        Annot(
          id: 1,
          kind: 'h',
          ch: 3,
          para: 0,
          start: 2,
          end: 9,
          color: 1,
          text: 'abc',
        ),
        Annot(
          id: 2,
          kind: 'n',
          ch: 5,
          para: 1,
          start: 0,
          end: 4,
          color: 2,
          text: 'x',
          body: 'note',
        ),
      ];
      a.progress[3] = 0.5;
      a.tog['alerts'] = true;
      a.stack = ['contents'];
    });
    await Future<void>.delayed(Duration.zero);
    final b = await AppState.load();
    expect((b.lang, b.cl, b.theme, b.size), ('ur', 'ml', 'dark', 5));
    expect(b.marks, [3, 7]);
    expect(b.annots.length, 2);
    expect((b.annots[1].body, b.annots[0].color), ('note', 1));
    expect(b.progress[3], 0.5);
    expect(b.tog['alerts'], isTrue);
    expect(b.screen, 'contents'); // picker skipped once a language was chosen
  });

  test('corrupt saved data falls back to defaults', () async {
    SharedPreferences.setMockInitialValues({
      'ryg_state_v1':
          '{"size": 99, "theme": "neon", "marks": [1, "x", 500], "annots": [{"id":1,"k":"h","ch":2,"p":0,"s":0,"e":3,"c":99,"t":"x"}, "bad"]}',
    });
    final a = await AppState.load();
    expect(a.size, 3);
    expect(a.theme, 'light');
    expect(a.marks, [1]);
    expect(a.annots, isEmpty);
    SharedPreferences.setMockInitialValues({'ryg_state_v1': 'not json'});
    expect((await AppState.load()).screen, 'lang');
  });
}
