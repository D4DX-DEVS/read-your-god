import 'package:fake_async/fake_async.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:read_your_god/state.dart';

void main() {
  group('navigation', () {
    test(
      'tabs reset the stack; sub screens push; back pops; never below 1',
      () {
        final a = AppState()..stack = ['contents'];
        a.go('home');
        expect(a.stack, ['contents', 'home']);
        a.go('about');
        expect(a.stack, ['contents', 'home', 'about']);
        a.go('about'); // duplicate push ignored
        expect(a.stack.length, 3);
        a.go('library');
        expect(a.stack, ['contents', 'library']);
        a.go('contents');
        expect(a.stack, ['contents']);
        a.back();
        expect(a.stack, ['contents']);
        expect(a.canPop, isTrue); // lets the OS close the app from Contents
      },
    );

    test('goCh opens reader once; prev/next replace instead of stacking', () {
      final a = AppState()..stack = ['contents'];
      a.goCh(5);
      expect((a.ch, a.screen, a.started), (5, 'reader', true));
      a.goCh(6);
      expect(a.stack, ['contents', 'reader']);
      a.back();
      expect(a.screen, 'contents');
    });

    test('chooseLang sets UI + content language and opens Contents', () {
      final a = AppState();
      a.chooseLang('hi');
      expect((a.lang, a.cl), ('hi', 'hi'));
      expect(a.stack, ['contents']);
      expect(a.rtl, isFalse);
      a.chooseLang('ur');
      expect(a.rtl, isTrue);
    });
  });

  group('bookmarks and annotations', () {
    test('toggleMark adds then removes', () {
      final a = AppState();
      expect(a.toggleMark(4), isTrue);
      expect(a.marks, [4]);
      expect(a.toggleMark(4), isFalse);
      expect(a.marks, isEmpty);
    });

    test('annot ids stay unique after delete/restore', () {
      final a = AppState()..ch = 3;
      final x = a.addAnnot(
        kind: 'h',
        para: 0,
        start: 0,
        end: 3,
        color: 0,
        text: 'abc',
      );
      final y = a.addAnnot(
        kind: 'n',
        para: 1,
        start: 0,
        end: 2,
        color: 1,
        text: 'ab',
        body: 'n',
      );
      expect((x.id, y.id), (1, 2));
      a.removeAnnot(y);
      expect(a.annots.map((e) => e.id), [1]);
      a.restoreAnnot(y);
      expect(a.annots.map((e) => e.id), [1, 2]); // order preserved
      a.removeAnnot(x);
      final z = a.addAnnot(
        kind: 'h',
        para: 0,
        start: 0,
        end: 1,
        color: 0,
        text: 'a',
      );
      expect(z.id, 3); // never reuses an id still in use
    });
  });

  group('progress and search history', () {
    test('progress only moves forward, clamps to 1', () {
      final a = AppState();
      a.setProgress(2, 0.4);
      a.setProgress(2, 0.2); // backward ignored
      expect(a.progress[2], 0.4);
      a.setProgress(2, 0.405); // <1% jitter ignored
      expect(a.progress[2], 0.4);
      a.setProgress(2, 7);
      expect(a.progress[2], 1.0);
    });

    test(
      'recent searches: trimmed, deduped case-insensitively, max 6, min length 2',
      () {
        final a = AppState();
        a.rememberSearch('a');
        a.rememberSearch('  ');
        expect(a.recents, isEmpty);
        for (final t in [
          'one',
          'two',
          'three',
          'four',
          'five',
          'six',
          'seven',
        ]) {
          a.rememberSearch(t);
        }
        expect(a.recents.length, 6);
        expect(a.recents.first, 'seven');
        a.rememberSearch('FOUR');
        expect(a.recents.first, 'FOUR');
        expect(a.recents.where((r) => r.toLowerCase() == 'four').length, 1);
      },
    );
  });

  group('timers', () {
    test('download completes, marks item, can be cancelled', () {
      fakeAsync((t) {
        final a = AppState();
        final g = <String, bool>{'en': false};
        a.startDownload(g, 'text', 'en');
        expect(a.dlProg['text:en'], 0);
        t.elapse(const Duration(seconds: 1));
        expect(a.dlProg['text:en'], greaterThan(0));
        expect(g['en'], isFalse);
        t.elapse(const Duration(seconds: 5));
        expect(g['en'], isTrue);
        expect(a.dlProg, isEmpty);

        g['ml'] = false;
        a.startDownload(g, 'text', 'ml');
        t.elapse(const Duration(milliseconds: 500));
        a.cancelDownload('text', 'ml');
        t.elapse(const Duration(seconds: 10));
        expect(g['ml'], isFalse);
        a.dispose();
      });
    });

    test('audio plays, stops at end, restarts from 0, seek clamps', () {
      fakeAsync((t) {
        final a = AppState();
        a.togglePlay();
        t.elapse(const Duration(seconds: 10));
        expect(a.pos, greaterThan(0));
        a.togglePlay();
        final p = a.pos;
        t.elapse(const Duration(seconds: 10));
        expect(a.pos, p); // paused
        a.seek(99999);
        expect(a.pos, audioSeconds.toDouble());
        a.seek(-5);
        expect(a.pos, 0);
        a.seek(audioSeconds.toDouble());
        a.togglePlay(); // at end -> restart
        expect(a.pos, 0);
        a.dispose();
      });
    });
  });
}
