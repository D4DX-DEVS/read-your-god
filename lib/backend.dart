import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'config.dart';

/// Failure talking to the server. [status] is null for network errors and timeouts.
class ApiException implements Exception {
  final int? status;
  final String message;
  const ApiException(this.message, [this.status]);
  @override
  String toString() => 'ApiException(${status ?? 'network'}): $message';
}

/// Everything the app sends to a server goes through here, so screens never touch HTTP.
abstract interface class Backend {
  /// [kind] is 'ask', 'report' or 'printed'. Throws [ApiException] on any failure.
  Future<void> submit(String kind, Map<String, String> fields);
}

/// Contract: `POST {baseUrl}/v1/{kind}` with a JSON body of the fields; any 2xx means accepted.
class ApiBackend implements Backend {
  final String baseUrl;
  final http.Client _client;
  final Duration timeout;

  ApiBackend(
    this.baseUrl, {
    http.Client? client,
    this.timeout = const Duration(seconds: 15),
  }) : _client = client ?? http.Client();

  @override
  Future<void> submit(String kind, Map<String, String> fields) async {
    final uri = Uri.parse(
      '${baseUrl.replaceFirst(RegExp(r'/+$'), '')}/v1/$kind',
    );
    final http.Response r;
    try {
      r = await _client
          .post(
            uri,
            headers: const {'Content-Type': 'application/json; charset=utf-8'},
            body: jsonEncode({...fields, 'app': kAppName}),
          )
          .timeout(timeout);
    } on TimeoutException {
      throw const ApiException('timed out');
    } on http.ClientException catch (e) {
      throw ApiException(e.message);
    }
    if (r.statusCode < 200 || r.statusCode >= 300) {
      throw ApiException('server rejected the request', r.statusCode);
    }
  }
}

/// Used until [kApiBase] is set: pretends to send so the UI flow works offline.
class SimulatedBackend implements Backend {
  @override
  Future<void> submit(String kind, Map<String, String> fields) =>
      Future<void>.delayed(const Duration(milliseconds: 700));
}

Backend defaultBackend() =>
    kApiBase.isEmpty ? SimulatedBackend() : ApiBackend(kApiBase);
