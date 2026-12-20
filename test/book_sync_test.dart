import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:read_your_god/book_sync.dart';
import 'package:read_your_god/data.dart';
import 'package:read_your_god/state.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// A stand-in backend with the book API's two read routes. Records the paths asked for.
class FakeBackend {
  Map<String, int> versions = {'en': 1, 'ml': 1};
  Map<String, List<Map<String, Object>>> docs = {
    'en': [
      chapter(0, 'Title page', 'Read your God'),
      chapter(1, 'Dedication', 'To every seeker of truth.'),
      chapter(3, 'Who is God?', 'He is One, the Eternal.'),
    ],
    'ml': [
      {
        'id': 3,
        'title': 'ദൈവം ആരാണ്?',
        'blocks': [
          {'t': 'p', 'x': 'അവൻ ഏകനാണ്.'},
        ],
      },
    ],
  };
  bool online = true;
  final asked = <String>[];

  static Map<String, Object> chapter(int id, String title, String text) => {
    'id': id,
    'slug': title.toLowerCase().replaceAll(RegExp('[^a-z]+'), '-'),
    'part': 'pMain',
    'page': 1,
    'title': title,
    'blocks': [
      {'t': 'p', 'x': text},
    ],
  };

  http.Client get client => MockClient((r) async {
    asked.add(r.url.path);
    if (!online) throw http.ClientException('offline');
    http.Response json(Object body) => http.Response.bytes(
      utf8.encode(jsonEncode(body)),
      200,
      headers: {'content-type': 'application/json; charset=utf-8'},
    );
    if (r.url.path == '/v1/book') return json({'langs': versions});
    final lang = r.url.pathSegments.last;
    if (!docs.containsKey(lang)) return http.Response('{}', 404);
    return json({
      'lang': lang,
      'version': versions[lang],
      'chapters': docs[lang],
    });
  });
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late Directory dir;
  late FakeBackend backend;
  Future<void> launch() => loadLatestBook(
    baseUrl: 'https://api.test/',
    client: backend.client,
    dir: dir,
  );

  setUp(() {
    dir = Directory.systemTemp.createTempSync('ryg_book_test');
    backend = FakeBackend();
  });
  tearDown(() => dir.deleteSync(recursive: true));

  test('without a backend the bundled book is used', () async {
    await loadLatestBook(baseUrl: '', dir: dir);
    expect(book.length, 51);
    expect(dir.listSync(), isEmpty);
  });

  test(
    'shows the backend copy, with translations matched by chapter id',
    () async {
      await launch();
      expect(
        [for (final c in book) c.title],
        ['Title page', 'Dedication', 'Who is God?'],
      );
      expect(bookIds, [0, 1, 3]);
      expect(book[2].words, 5); // counted here: the backend sends no word count
      expect(book[2].blocksFor(1).single.x, 'അവൻ ഏകനാണ്.');
      expect(chapters[2][2], 'ദൈവം ആരാണ്?');
      expect(book[1].tr, isEmpty); // no Malayalam: English is shown
      expect(chIndex('Who is God?'), 2);
      expect(chIndex('Foreword'), -1); // not in this book
    },
  );

  test(
    'offline it keeps the last downloaded copy, not the bundled one',
    () async {
      await launch();
      backend.online = false;
      await launch();
      expect(book.length, 3);
    },
  );

  test('downloads only the languages whose version changed', () async {
    await launch();
    backend.asked.clear();
    await launch();
    expect(backend.asked, ['/v1/book']); // nothing changed, nothing downloaded

    backend.docs['en']![1] = FakeBackend.chapter(
      1,
      'Dedication',
      'Edited by staff.',
    );
    backend.versions['en'] = 2;
    backend.asked.clear();
    await launch();
    expect(backend.asked, ['/v1/book', '/v1/book/en']);
    expect(book[1].blocks.single.x, 'Edited by staff.');
    expect(
      book[2].blocksFor(1).single.x,
      'അവൻ ഏകനാണ്.',
    ); // Malayalam kept from the saved copy
  });

  test('a renamed chapter is still found by its original title', () async {
    backend.docs['en']![2] = FakeBackend.chapter(
      3,
      'Who is Allah?',
      'He is One.',
    );
    await launch();
    expect(book[chIndex('Who is God?')].title, 'Who is Allah?');
  });

  test(
    'falls back to the bundled book when the backend has none or sends rubbish',
    () async {
      backend.versions = {};
      await launch();
      expect(book.length, 51);

      backend.versions = {'en': 1};
      backend.docs = {'en': []}; // every chapter removed
      await launch();
      expect(book.length, 51);

      File('${dir.path}/book.json').writeAsStringSync('{not json');
      backend.online = false;
      await launch();
      expect(book.length, 51);
    },
  );

  test(
    'a slow download does not hold up start-up and shows on the next launch',
    () async {
      final slow = MockClient((r) async {
        await Future<void>.delayed(const Duration(milliseconds: 200));
        return backend.client.get(r.url);
      });
      await loadLatestBook(
        baseUrl: 'https://api.test',
        client: slow,
        dir: dir,
        wait: const Duration(milliseconds: 50),
      );
      expect(book.length, 51); // opened with the bundled book
      await Future<void>.delayed(
        const Duration(milliseconds: 1500),
      ); // download finishes in the background
      backend.online = false;
      await launch();
      expect(book.length, 3);
    },
  );

  test(
    'bookmarks, notes and progress follow their chapter when one is removed',
    () async {
      await launch(); // ids 0, 1, 3
      SharedPreferences.setMockInitialValues({
        'ryg_state_v1': jsonEncode({
          'lang': 'en',
          'cl': 'en',
          'ch': 2,
          'ids': [0, 1, 3],
          'marks': [1, 2],
          'progress': {'1': 0.4, '2': 0.9},
          'annots': [
            for (final ch in [1, 2])
              {
                'id': ch,
                'k': 'h',
                'ch': ch,
                'p': 0,
                's': 0,
                'e': 2,
                'c': 0,
                't': 'He',
              },
          ],
          'chosen': true,
        }),
      });

      backend.docs['en']!.removeAt(1); // staff remove "Dedication"
      backend.versions['en'] = 2;
      await launch(); // ids 0, 3
      final a = await AppState.load();
      expect(a.ch, 1); // still "Who is God?"
      expect(a.marks, [1]);
      expect(a.progress, {1: 0.9});
      expect([for (final n in a.annots) n.ch], [1]);
    },
  );

  test('state saved before chapter ids existed still loads', () async {
    await loadBook();
    SharedPreferences.setMockInitialValues({
      'ryg_state_v1': jsonEncode({
        'lang': 'en',
        'cl': 'en',
        'ch': 5,
        'marks': [3, 999],
        'chosen': true,
      }),
    });
    final a = await AppState.load();
    expect(a.ch, 5);
    expect(a.marks, [3]);
  });
}
