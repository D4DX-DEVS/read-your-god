import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:read_your_god/backend.dart';
import 'package:read_your_god/data.dart';
import 'package:read_your_god/flip.dart';
import 'package:read_your_god/main.dart';
import 'package:read_your_god/pages.dart';
import 'package:read_your_god/reader.dart';
import 'package:read_your_god/state.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<AppState> boot(
  WidgetTester t, {
  Map<String, Object> prefs = const {},
}) async {
  SharedPreferences.setMockInitialValues(prefs);
  t.view
    ..devicePixelRatio = 1
    ..physicalSize = const Size(412, 892);
  addTearDown(t.view.reset);
  final a = await AppState.load();
  await t.pumpWidget(ReadYourGodApp(a));
  await t.pumpAndSettle();
  return a;
}

const swipe = Offset(-200, 0); // finger moving towards the spine

void main() {
  setUpAll(() async {
    await loadBook();
    // the real typeface: line breaks depend on it
    final lato = FontLoader('Lato');
    for (final w in ['Regular', 'Bold', 'Black']) {
      lato.addFont(rootBundle.load('assets/fonts/Lato-$w.ttf'));
    }
    await lato.load();
  });

  testWidgets('bibliography: website inside the entry text is a tappable link', (
    t,
  ) async {
    final a = await boot(t);
    a.chooseLang('en');
    a.goCh(chIndex('Bibliography'));
    await t.pumpAndSettle();
    final linked = <String>[];
    void walk(InlineSpan s) {
      if (s is TextSpan) {
        if (s.recognizer != null && s.text != null) linked.add(s.text!);
        s.children?.forEach(walk);
      }
    }

    // the list runs over several pages: turn them to the end of the book's last chapter but one
    final ch = a.ch;
    while (a.ch == ch) {
      for (final w in t.widgetList<SelectableText>(
        find.byType(SelectableText),
      )) {
        if (w.textSpan != null) walk(w.textSpan!);
      }
      await t.fling(find.byType(BookPager<(int, int)>), swipe, 1500);
      await t.pumpAndSettle();
    }
    expect(linked, contains('www.islamtomorrow.com'));
    expect(linked, contains('islamqa.info'));
  });

  testWidgets(
    'first launch: language picker -> Contents, then choice persists',
    (t) async {
      final a = await boot(t);
      expect(a.screen, 'lang');
      await t.tap(find.text('हिन्दी').first);
      await t.pumpAndSettle();
      expect((a.screen, a.lang), ('contents', 'hi'));
      expect(
        find.text(strings['home']![2]),
        findsWidgets,
      ); // bottom nav localised
      await t.pump(const Duration(milliseconds: 50));
      SharedPreferences.setMockInitialValues(
        (await SharedPreferences.getInstance()).getKeys().isEmpty
            ? {}
            : {
                'ryg_state_v1': (await SharedPreferences.getInstance())
                    .getString('ryg_state_v1')!,
              },
      );
      final b = await AppState.load();
      expect(
        (b.screen, b.lang),
        ('contents', 'hi'),
      ); // picker skipped on relaunch
    },
  );

  testWidgets('bottom nav switches tabs and Back returns to Contents', (
    t,
  ) async {
    final a = await boot(
      t,
      prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
    );
    expect(a.screen, 'contents');
    for (final k in ['home', 'search', 'library', 'menu']) {
      await t.tap(
        find.descendant(
          of: find.byType(NavigationBar),
          matching: find.text(strings[k]![0]),
        ),
      );
      await t.pumpAndSettle();
      expect(a.screen, k);
    }
    a.back();
    await t.pumpAndSettle();
    expect(a.screen, 'contents');
  });

  testWidgets('open a chapter from Contents, reader shows, Back returns', (
    t,
  ) async {
    final a = await boot(
      t,
      prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
    );
    a.go('contents');
    await t.pumpAndSettle();
    await t.tap(find.text(chapters[3][1]).first);
    await t.pumpAndSettle();
    expect((a.screen, a.ch), ('reader', 3));
    expect(find.byType(SelectableText), findsWidgets);
    a.back();
    await t.pumpAndSettle();
    expect(a.screen, 'contents');
  });

  testWidgets('reader: arrows turn a page, the slider jumps through the book', (
    t,
  ) async {
    final a = await boot(
      t,
      prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
    );
    a.goCh(3);
    await t.pumpAndSettle();
    int shown() => int.parse(
      RegExp(r'(\d+) / \d+')
          .firstMatch(t.widget<Text>(find.textContaining(' / ').first).data!)!
          .group(1)!,
    );
    final first = shown();
    await t.tap(find.byTooltip(strings['next']![0]));
    await t.pumpAndSettle();
    expect(shown(), first + 1);
    await t.tap(find.byTooltip(strings['prev']![0]));
    await t.pumpAndSettle();
    expect(shown(), first);
    // dragging the slider moves through the book without also turning a page
    await t.drag(find.byType(Slider), const Offset(120, 0));
    await t.pumpAndSettle();
    expect(shown(), greaterThan(first + 20));
    expect(a.ch, greaterThan(3));
  });

  testWidgets(
    'library: a bookmark is removed from its menu, Undo restores it',
    (t) async {
      final a = await boot(
        t,
        prefs: {
          'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en","marks":[3]}',
        },
      );
      a.go('library');
      await t.pumpAndSettle();
      expect(find.textContaining('Page '), findsOneWidget);
      await t.tap(find.byIcon(Icons.more_vert));
      await t.pumpAndSettle();
      await t.tap(find.text(strings['delete']![0]));
      await t.pumpAndSettle();
      expect(a.marks, isEmpty);
      await t.tap(find.text(strings['undo']![0]));
      await t.pumpAndSettle();
      expect(a.marks, [3]);
    },
  );

  testWidgets(
    'Ask form: validation blocks empty submit, valid submit shows thanks',
    (t) async {
      final a = await boot(
        t,
        prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
      );
      a.go('menu');
      a.go('ask');
      await t.pumpAndSettle();
      final submit = find.text(strings['send']![0]);
      await t.ensureVisible(submit);
      await t.tap(submit);
      await t.pumpAndSettle();
      expect(a.sent, isFalse);
      expect(find.text(strings['required']![0]), findsWidgets);
      final fields = find.byType(TextFormField);
      await t.enterText(fields.at(0), 'Tester');
      await t.enterText(fields.at(1), 'What is zakat?');
      await t.ensureVisible(submit);
      await t.tap(submit);
      await t.pump(const Duration(seconds: 3));
      await t.pumpAndSettle();
      expect(a.sent, isTrue);
    },
  );

  testWidgets('Urdu switches layout to RTL', (t) async {
    await boot(
      t,
      prefs: {'ryg_state_v1': '{"chosen":true,"lang":"ur","cl":"ur"}'},
    );
    final ctx = t.element(find.byType(NavigationBar));
    expect(Directionality.of(ctx), TextDirection.rtl);
  });

  group('book pages', () {
    const saved = {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'};
    (int, int) open(WidgetTester t) =>
        t.widget<BookPager<(int, int)>>(find.byType(BookPager<(int, int)>)).pos;

    testWidgets('the closed book opens by itself and only then takes taps', (
      t,
    ) async {
      SharedPreferences.setMockInitialValues(saved);
      final a = await AppState.load();
      await t.pumpWidget(ReadYourGodApp(a));
      await t.pump(const Duration(milliseconds: 200));
      expect(find.byType(BookCover), findsOneWidget);
      await t.tap(find.text(strings['home']![0]), warnIfMissed: false);
      expect(a.screen, 'contents');
      await t.pumpAndSettle();
      expect(find.byType(BookCover), findsNothing);
      await t.tap(find.text(strings['home']![0]));
      expect(a.screen, 'home');
      await t.pumpAndSettle();
    });

    testWidgets('swipes turn pages, across chapters and back', (t) async {
      final a = await boot(t, prefs: saved);
      a.goCh(4);
      await t.pumpAndSettle();
      expect(open(t), (4, 0));
      final pager = find.byType(BookPager<(int, int)>);
      await t.fling(pager, -swipe, 1500);
      await t.pumpAndSettle();
      final (ch, page) = open(t); // last page of the chapter before
      expect((ch, a.ch), (3, 3));
      expect(page, greaterThan(0));
      await t.fling(pager, swipe, 1500);
      await t.pumpAndSettle();
      expect(open(t), (4, 0));
      // a short, slow drag falls back
      await t.timedDrag(
        pager,
        const Offset(-60, 0),
        const Duration(milliseconds: 400),
      );
      await t.pumpAndSettle();
      expect(open(t), (4, 0));
    });

    testWidgets('Urdu turns the other way', (t) async {
      final a = await boot(
        t,
        prefs: {'ryg_state_v1': '{"chosen":true,"lang":"ur","cl":"ur"}'},
      );
      a.goCh(4);
      await t.pumpAndSettle();
      await t.fling(find.byType(BookPager<(int, int)>), -swipe, 1500);
      await t.pumpAndSettle();
      expect(open(t), (4, 1));
    });

    testWidgets('every line is on exactly one page, at every text size', (
      t,
    ) async {
      final a = await boot(t, prefs: saved);
      a.goCh(3);
      for (final (lang, size) in [('en', 1), ('en', 5), ('ml', 3), ('ur', 5)]) {
        a.update(() {
          a.cl = lang;
          a.size = size;
        });
        await t.pumpAndSettle();
        final l = BookLayout.of(t.element(find.byType(ReaderView)), a);
        for (var c = 0; c < book.length; c++) {
          if (specialPage(c) != null) continue;
          var block = -3, line = 0, lines = 0;
          final seen = <int>{};
          for (final page in l.pages(c)) {
            expect(page, isNotEmpty);
            var y = 0.0;
            for (final p in page) {
              if (p.block != block) {
                expect(line, lines); // the block before was finished
                expect(p.from, 0);
                (block, lines) = (p.block, p.lines);
                seen.add(block);
              } else {
                expect(p.from, line);
              }
              line = p.to;
              y += p.gap + (p.to - p.from) * p.lineH;
            }
            expect(y, lessThanOrEqualTo(l.size.bodyH + 0.5));
          }
          expect(line, lines);
          expect(
            seen.where((b) => b >= 0).length,
            book[c].blocksFor(l.bodyLang(c)).length,
          );
        }
      }
    });

    testWidgets('text is drawn with the line breaks that were measured', (
      t,
    ) async {
      final a = await boot(t, prefs: saved);
      for (final lang in ['en', 'ml', 'hi', 'ur']) {
        a.update(() => a.cl = lang);
        for (final ch in [3, 9, 19, 21, 49]) {
          a.goCh(ch);
          await t.pumpAndSettle();
          final l = BookLayout.of(t.element(find.byType(ReaderView)), a);
          final texts = l.pages(ch)[0].where((p) => p.block >= 0).toList();
          final drawn = find.byType(SelectableText);
          expect(drawn, findsNWidgets(texts.length));
          for (final (i, p) in texts.indexed) {
            expect(
              t.getSize(drawn.at(i)).height,
              closeTo(p.lines * p.lineH, 1),
              reason: '$lang chapter $ch block ${p.block}',
            );
          }
        }
      }
    });

    testWidgets('the open page is remembered', (t) async {
      final a = await boot(t, prefs: saved);
      a.goCh(9);
      await t.pumpAndSettle();
      final pager = find.byType(BookPager<(int, int)>);
      for (var i = 0; i < 3; i++) {
        await t.fling(pager, swipe, 1500);
        await t.pumpAndSettle();
      }
      final at = open(t);
      expect(at, (9, 3));
      a.back();
      await t.pumpAndSettle();
      a.goCh(9);
      await t.pumpAndSettle();
      expect(open(t), at);
      final b = await AppState.load();
      expect(b.ch, 9);
      expect(b.at, a.at);
    });
  });

  group('reader annotations', () {
    Future<AppState> openReader(WidgetTester t) async {
      final a = await boot(
        t,
        prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
      );
      a.go('contents');
      a.goCh(3);
      await t.pumpAndSettle();
      return a;
    }

    Future<void> selectFirstWord(WidgetTester t) async {
      final tl = t.getTopLeft(find.byType(SelectableText).first);
      await t.longPressAt(tl + const Offset(70, 10)); // lands on a word
      await t.pumpAndSettle();
      // Toolbar is narrow in tests: Highlight / Add note sit behind the overflow button.
      final more = find.byIcon(Icons.more_vert);
      if (more.evaluate().isNotEmpty) {
        await t.tap(more);
        await t.pumpAndSettle();
      }
    }

    testWidgets('long-press -> Highlight -> colour saves a highlight', (
      t,
    ) async {
      final a = await openReader(t);
      await selectFirstWord(t);
      await t.tap(find.text(strings['highlight']![0]));
      await t.pumpAndSettle();
      expect(find.text(strings['chooseColor']![0]), findsOneWidget);
      await t.tap(find.bySemanticsLabel('${strings['colour']![0]} 2'));
      await t.pumpAndSettle();
      expect(a.annots.length, 1);
      final h = a.annots.single;
      expect((h.kind, h.ch, h.color), ('h', 3, 1));
      expect(h.text.trim(), isNotEmpty);
      expect(h.end, greaterThan(h.start));
    });

    testWidgets('Add note: cancel stores nothing', (t) async {
      final a = await openReader(t);
      await selectFirstWord(t);
      await t.tap(find.text(strings['addNote']![0]));
      await t.pumpAndSettle();
      await t.tap(find.text(strings['cancel']![0]));
      await t.pumpAndSettle();
      expect(a.annots, isEmpty);
    });

    testWidgets('Add note: save stores the note body', (t) async {
      final a = await openReader(t);
      await selectFirstWord(t);
      await t.tap(find.text(strings['addNote']![0]));
      await t.pumpAndSettle();
      await t.enterText(find.byType(TextField), 'my note');
      await t.tap(find.text(strings['save']![0]));
      await t.pumpAndSettle();
      expect(a.annots.single.kind, 'n');
      expect(a.annots.single.body, 'my note');
    });

    testWidgets('tap annotation -> Delete -> Undo restores it', (t) async {
      final a = await openReader(t);
      final first = book[3].blocks[0].x;
      final x = a.addAnnot(
        kind: 'n',
        para: 0,
        start: 0,
        end: 4,
        color: 2,
        text: first.substring(0, 4),
        body: 'hello',
      );
      await t.pumpAndSettle();
      final r = t.getTopLeft(find.byType(SelectableText).first);
      await t.tapAt(r + const Offset(30, 8)); // past the indent
      await t.pumpAndSettle();
      expect(find.text('hello'), findsWidgets);
      await t.tap(find.text(strings['delete']![0]));
      await t.pumpAndSettle();
      expect(a.annots, isEmpty);
      await t.tap(find.text(strings['undo']![0]));
      await t.pumpAndSettle();
      expect(a.annots.map((e) => e.id), [x.id]);
    });
  });

  group('form -> backend', () {
    Future<(AppState, _FakeBackend)> openAsk(
      WidgetTester t,
      _FakeBackend fb,
    ) async {
      final a = await boot(
        t,
        prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"ml"}'},
      );
      a.backend = fb;
      a.go('menu');
      a.go('ask');
      await t.pumpAndSettle();
      return (a, fb);
    }

    Future<void> fillAndSend(WidgetTester t) async {
      final f = find.byType(TextFormField);
      await t.enterText(f.at(0), '  Tester ');
      await t.enterText(f.at(1), 'What is zakat?');
      final send = find.text(strings['send']![0]);
      await t.ensureVisible(send);
      await t.tap(send);
      await t.pumpAndSettle();
    }

    testWidgets('success: sends trimmed fields once, shows thanks', (t) async {
      final (a, fb) = await openAsk(t, _FakeBackend());
      await fillAndSend(t);
      expect(fb.calls.length, 1);
      expect(fb.calls.single.$1, 'ask');
      expect(fb.calls.single.$2['name'], 'Tester');
      expect(fb.calls.single.$2['question'], 'What is zakat?');
      expect(fb.calls.single.$2['language'], 'ml'); // content language
      expect(fb.calls.single.$2['chapter'], '${a.ch}');
      expect(a.sent, isTrue);
    });

    testWidgets('server error: stays on form, shows retry message, data kept', (
      t,
    ) async {
      final (a, fb) = await openAsk(t, _FakeBackend(fail: true));
      await fillAndSend(t);
      expect(a.sent, isFalse);
      expect(find.text(strings['sendFailed']![0]), findsOneWidget);
      expect(find.text('What is zakat?'), findsOneWidget); // not lost
      fb.fail = false;
      final send = find.text(strings['send']![0]);
      await t.tap(send);
      await t.pumpAndSettle();
      expect(a.sent, isTrue);
      expect(fb.calls.length, 2);
    });

    testWidgets('invalid form never reaches the backend', (t) async {
      final (_, fb) = await openAsk(t, _FakeBackend());
      final send = find.text(strings['send']![0]);
      await t.ensureVisible(send);
      await t.tap(send);
      await t.pumpAndSettle();
      expect(fb.calls, isEmpty);
    });
  });
}

class _FakeBackend implements Backend {
  bool fail;
  final calls = <(String, Map<String, String>)>[];
  _FakeBackend({this.fail = false});
  @override
  Future<void> submit(String kind, Map<String, String> fields) async {
    calls.add((kind, fields));
    if (fail) throw const ApiException('boom', 500);
  }
}
