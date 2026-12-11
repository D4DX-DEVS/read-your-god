import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:read_your_god/backend.dart';

void main() {
  group('ApiBackend contract', () {
    test('POSTs JSON to {base}/v1/{kind} and accepts 2xx', () async {
      late http.Request seen;
      final b = ApiBackend(
        'https://api.test/',
        client: MockClient((r) async {
          seen = r;
          return http.Response('', 201);
        }),
      );
      await b.submit('ask', {'name': 'Ali', 'question': 'ശ്രദ്ധ?'});
      expect(seen.method, 'POST');
      expect(
        seen.url.toString(),
        'https://api.test/v1/ask',
      ); // trailing slash trimmed
      expect(seen.headers['Content-Type'], contains('application/json'));
      final body = jsonDecode(utf8.decode(seen.bodyBytes)) as Map;
      expect(body['name'], 'Ali');
      expect(body['question'], 'ശ്രദ്ധ?'); // non-ASCII survives
      expect(body['app'], isNotEmpty);
    });

    for (final code in [400, 404, 429, 500, 503]) {
      test('HTTP $code throws ApiException with status', () async {
        final b = ApiBackend(
          'https://api.test',
          client: MockClient((_) async => http.Response('nope', code)),
        );
        await expectLater(
          b.submit('report', {'comment': 'x'}),
          throwsA(isA<ApiException>().having((e) => e.status, 'status', code)),
        );
      });
    }

    test('network failure becomes ApiException without status', () async {
      final b = ApiBackend(
        'https://api.test',
        client: MockClient((_) async => throw http.ClientException('offline')),
      );
      await expectLater(
        b.submit('ask', {}),
        throwsA(isA<ApiException>().having((e) => e.status, 'status', isNull)),
      );
    });

    test('timeout becomes ApiException', () async {
      final b = ApiBackend(
        'https://api.test',
        timeout: const Duration(milliseconds: 20),
        client: MockClient((_) => Completer<http.Response>().future),
      );
      await expectLater(b.submit('ask', {}), throwsA(isA<ApiException>()));
    });
  });
}
