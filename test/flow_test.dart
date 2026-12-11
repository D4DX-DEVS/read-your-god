import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:read_your_god/backend.dart';
import 'package:read_your_god/data.dart';
import 'package:read_your_god/main.dart';
import 'package:read_your_god/state.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<AppState> boot(
  WidgetTester t, {
  Map<String, Object> prefs = const {},
}) async {
  SharedPreferences.setMockInitialValues(prefs);
  await t.binding.setSurfaceSize(const Size(412, 892));
  final a = await AppState.load();
  await t.pumpWidget(ReadYourGodApp(a));
  await t.pumpAndSettle();
  return a;
}

void main() {
  setUpAll(loadBook);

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

    for (final w in t.widgetList<SelectableText>(find.byType(SelectableText))) {
      if (w.textSpan != null) walk(w.textSpan!);
    }
    expect(linked, contains('www.islamtomorrow.com'));
    expect(linked, contains('islamqa.info'));
    // only the chapter footer keeps a button; no per-entry "Read more" buttons
    expect(find.textContaining('Read more'), findsOneWidget);
  });
  testWidgets('first launch: language picker -> Home, then choice persists', (
    t,
  ) async {
    final a = await boot(t);
    expect(a.screen, 'lang');
    await t.tap(find.text('हिन्दी').first);
    await t.pumpAndSettle();
    expect((a.screen, a.lang), ('home', 'hi'));
    expect(
      find.text(strings['home']![2]),
      findsWidgets,
    ); // bottom nav localised
    await t.pump(const Duration(milliseconds: 50));
    SharedPreferences.setMockInitialValues(
      (await SharedPreferences.getInstance()).getKeys().isEmpty
          ? {}
          : {
              'ryg_state_v1': (await SharedPreferences.getInstance()).getString(
                'ryg_state_v1',
              )!,
            },
    );
    final b = await AppState.load();
    expect((b.screen, b.lang), ('home', 'hi')); // picker skipped on relaunch
  });

  testWidgets('bottom nav switches tabs and Back returns Home', (t) async {
    final a = await boot(
      t,
      prefs: {'ryg_state_v1': '{"chosen":true,"lang":"en","cl":"en"}'},
    );
    expect(a.screen, 'home');
    for (final k in ['contents', 'search', 'library', 'menu']) {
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
    expect(a.screen, 'home');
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
      final first = t
          .widget<SelectableText>(find.byType(SelectableText).first)
          .textSpan!
          .toPlainText();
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
      await t.tapAt(r + const Offset(4, 8));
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
