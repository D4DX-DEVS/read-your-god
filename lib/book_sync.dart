import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';

import 'config.dart';
import 'data.dart';

/// Loads the book at start-up. The app only reads it; staff edit it in the website's admin panel.
///
/// Order of preference: the backend's current copy, the copy last downloaded to this device, the
/// copy bundled with the app. Without [baseUrl] (no backend configured) it is always the bundled one.
///
/// The download gets [wait] to finish, so an edit normally shows on this launch. On a slow
/// connection the app opens with what it has, the download finishes in the background, and the
/// new text shows on the next launch: the book never changes under a reader mid-session.
Future<void> loadLatestBook({
  String baseUrl = kApiBase,
  http.Client? client,
  Directory? dir,
  Duration wait = const Duration(seconds: 4),
}) async {
  await loadBook(); // always there; stays in place if anything below fails
  if (baseUrl.isEmpty) return;
  try {
    final folder = dir ?? await getApplicationSupportDirectory();
    final file = File('${folder.path}/book.json');
    final saved = await _read(file);
    final latest = await _download(
      baseUrl,
      client ?? http.Client(),
      saved,
      file,
    ).timeout(wait, onTimeout: () => saved);
    if (latest != null) useBook(latest['docs'] as Map<String, dynamic>);
  } catch (_) {
    // No storage, or a saved copy that cannot be read: the bundled book is already loaded.
  }
}

/// The saved copy: {versions: {en: 3, ml: 1, ..}, docs: {en: [..chapters..], ml: [..], ..}}.
Future<Map<String, dynamic>?> _read(File file) async {
  try {
    return jsonDecode(await file.readAsString()) as Map<String, dynamic>;
  } catch (_) {
    return null; // nothing saved yet, or the file is damaged
  }
}

/// Asks the backend which version of each language it has (`GET /v1/book`), downloads the languages
/// that differ from [saved] (`GET /v1/book/:lang`), saves the result and returns it.
/// Returns [saved] unchanged when it is current, the backend has no book, or it cannot be reached.
Future<Map<String, dynamic>?> _download(
  String baseUrl,
  http.Client client,
  Map<String, dynamic>? saved,
  File file,
) async {
  try {
    final base = baseUrl.replaceFirst(RegExp(r'/+$'), '');
    Future<Map<String, dynamic>> get(String path) async {
      final r = await client
          .get(Uri.parse('$base$path'))
          .timeout(const Duration(seconds: 30));
      if (r.statusCode != 200) throw http.ClientException('${r.statusCode}');
      return jsonDecode(utf8.decode(r.bodyBytes)) as Map<String, dynamic>;
    }

    final now = (await get('/v1/book'))['langs'] as Map<String, dynamic>;
    if (now['en'] == null) return saved;
    final had = (saved?['versions'] ?? const <String, dynamic>{}) as Map;
    final versions = <String, dynamic>{}, docs = <String, dynamic>{};
    var changed = had.length != now.length;
    for (final lang in now.keys) {
      if (had[lang] == now[lang]) {
        versions[lang] = had[lang];
        docs[lang] = saved!['docs'][lang];
      } else {
        final doc = await get('/v1/book/$lang');
        versions[lang] = doc['version'];
        docs[lang] = doc['chapters'];
        changed = true;
      }
    }
    if (!changed) return saved;
    final latest = {'versions': versions, 'docs': docs};
    // Written beside the file and then renamed over it, so a crash never leaves half a book.
    final part = File('${file.path}.part');
    await part.writeAsString(jsonEncode(latest));
    await part.rename(file.path);
    return latest;
  } catch (_) {
    return saved;
  }
}
