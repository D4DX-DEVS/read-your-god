import 'package:flutter_test/flutter_test.dart';
import 'package:read_your_god/data.dart';
import 'package:read_your_god/state.dart';

void main() {
  setUpAll(() async {
    TestWidgetsFlutterBinding.ensureInitialized();
    await loadBook();
  });

  test('book matches the printed structure', () {
    expect(book.length, chapters.length);
    expect(book.where((c) => c.part == 'pMain').length, 14);
    expect(
      {for (final c in book) c.title}.length,
      book.length,
    ); // unique titles
    expect(book.first.title, 'Title page');
    expect(book.last.title, startsWith('Righteousness Defined'));
  });

  test(
    'every chapter has text and sane reading time',
    () {
      for (final c in book) {
        expect(c.blocks, isNotEmpty, reason: c.title);
        expect(c.words, greaterThan(15), reason: c.title);
        expect(c.minutes, inInclusiveRange(1, 20), reason: c.title);
      }
      expect(book.fold<int>(0, (s, c) => s + c.words), greaterThan(20000));
    },
  );

  test('no extraction junk left in the text', () {
    for (final c in book) {
      for (final b in c.blocks) {
        expect(b.x.contains('\uFFFD'), isFalse, reason: '${c.title}: ${b.x}');
        expect(b.x.contains('  '), isFalse, reason: '${c.title}: ${b.x}');
        expect(b.x.trim(), b.x, reason: c.title);
        expect(['p', 'h', 'li', 'verse', 'hadith', 'credit'], contains(b.t));
      }
    }
  });

  test('known chapters carry their key text and structure', () {
    final god = book.firstWhere((c) => c.title == 'Who is God?');
    expect(god.blocks.first.x, startsWith('Belief in one God'));
    expect(god.blocks.any((b) => b.t == 'verse'), isTrue);
    final gems = book.firstWhere((c) => c.title.startsWith('A Few Gems'));
    expect(gems.blocks.every((b) => b.t == 'verse' && b.r.isNotEmpty), isTrue);
    final sayings = book.firstWhere(
      (c) => c.title.startsWith('Selected Sayings'),
    );
    expect(
      sayings.blocks.where((b) => b.t == 'hadith').length,
      greaterThanOrEqualTo(8),
    );
    final women = book.firstWhere((c) => c.title == 'Women in Islam');
    expect(
      women.blocks.where((b) => b.t == 'h').length,
      greaterThanOrEqualTo(8),
    );
  });

  test('editor-flagged typos are fixed in the text', () {
    final all = book.expand((c) => c.blocks).map((b) => b.x).join(' ');
    for (final bad in [
      'Muhamamd',
      'syings',
      'Calyle',
      'Walverhamton',
      '6:15 1',
      '(2:214)',
      'easy to use',
      'for from being',
      'No. 81936',
      'andPalestine',
      'muhammad. html',
    ]) {
      expect(all.contains(bad), isFalse, reason: bad);
    }
    // a hyphen left at a line end by the PDF extraction ("well- rounded")
    expect(RegExp(r'[A-Za-z]- [A-Za-z]').hasMatch(all), isFalse);
  });

  test(
    'titles with a known translation keep it, others fall back to English',
    () {
      final jesus = chapters.firstWhere((c) => c[1] == 'Jesus');
      expect(jesus[2], isNot('Jesus'));
    },
  );

  test('bibliography websites are linked with checked https addresses', () {
    final links = book[chIndex('Bibliography')].blocks
        .where((b) => b.u.isNotEmpty)
        .toList();
    expect(links.length, 14);
    for (final b in links) {
      expect(b.u, startsWith('https://'));
      expect(b.x, isNot(contains('www. ')), reason: b.x); // PDF-extraction gap
    }
  });

  // The reference list stays English.
  const kUntranslated = {'Bibliography'};
  group('Translation drafts (Malayalam, Hindi, Urdu)', () {
    final scripts = {
      1: RegExp(r'[\u0D00-\u0D7F]'),
      2: RegExp(r'[\u0900-\u097F]'),
      3: RegExp(r'[\u0600-\u06FF]'),
    };
    for (final e in scripts.entries) {
      test(
        'lang ${e.key}: every section but the reference list, English structure, own script',
        () {
          for (final c in book) {
            final tr = c.tr[e.key];
            if (kUntranslated.contains(c.title)) {
              expect(tr, isNull, reason: '${c.title} should stay English');
              continue;
            }
            expect(tr, isNotNull, reason: c.title);
            expect(tr!.length, c.blocks.length, reason: c.title);
            for (var k = 0; k < tr.length; k++) {
              expect(tr[k].t, c.blocks[k].t, reason: '${c.title} #$k');
              expect(tr[k].r, c.blocks[k].r, reason: '${c.title} #$k ref');
              expect(tr[k].x.trim(), isNotEmpty);
              // URL-only blocks may stay unchanged
              if (tr[k].t != 'p' ||
                  !RegExp(r'[A-Za-z]{4}').hasMatch(c.blocks[k].x) ||
                  c.blocks[k].x.contains('http') ||
                  tr[k].x.trim() == c.blocks[k].x.trim()) {
                continue;
              }
              expect(
                e.value.hasMatch(tr[k].x),
                isTrue,
                reason: '${c.title} #$k: ${tr[k].x}',
              );
            }
            expect(
              chapters[book.indexOf(c)][e.key + 1],
              isNot(c.title),
              reason: 'title translated',
            );
          }
        },
      );
    }

    test(
      'state: translated chapters are drafts, others fall back to English',
      () {
        final a = AppState();
        for (final cl in ['ml', 'hi', 'ur']) {
          a.cl = cl;
          expect(a.isMissing(chIndex('Who is God?')), isFalse, reason: cl);
          expect(a.isDraft(chIndex('Who is God?')), isTrue, reason: cl);
          expect(a.isMissing(chIndex('Bibliography')), isTrue, reason: cl);
          expect(a.isDraft(chIndex('Bibliography')), isFalse, reason: cl);
        }
        a.cl = 'en';
        expect(a.isDraft(chIndex('Who is God?')), isFalse);
        expect(a.isMissing(chIndex('Who is God?')), isFalse);
      },
    );
  });
}
