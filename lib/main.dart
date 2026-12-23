import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'book_sync.dart';
import 'config.dart';
import 'flip.dart';
import 'pages.dart';
import 'reader.dart';
import 'screens.dart';
import 'state.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await loadLatestBook();
  runApp(ReadYourGodApp(await AppState.load()));
}

class ReadYourGodApp extends StatefulWidget {
  final AppState state;
  const ReadYourGodApp(this.state, {super.key});

  @override
  State<ReadYourGodApp> createState() => _ReadYourGodAppState();
}

class _ReadYourGodAppState extends State<ReadYourGodApp> {
  late final a = widget.state;

  @override
  void dispose() {
    a.dispose();
    super.dispose();
  }

  Widget body() {
    switch (a.screen) {
      case 'lang':
        return langScreen(a);
      case 'home':
        return HomeView(a);
      case 'contents':
        return ContentsView(a);
      case 'search':
        return SearchView(a);
      case 'library':
        return libraryScreen(a);
      case 'menu':
        return menuScreen(a);
      case 'langset':
        return langsetScreen(a);
      case 'downloads':
        return downloadsScreen(a);
      case 'settings':
        return settingsScreen(a);
      case 'about':
        return aboutScreen(a);
      case 'sources':
        return sourcesScreen(a);
      case 'contact':
        return contactScreen(a);
      case 'privacy':
        return privacyScreen(a);
      case 'ask':
      case 'report':
      case 'printed':
        return FormScreen(a);
      case 'audio':
        return audioScreen(a);
      case 'reader':
        return ReaderView(a);
    }
    return const SizedBox.shrink();
  }

  ThemeData theme() {
    final t = a.t;
    final dark = a.theme == 'dark';
    final scheme =
        ColorScheme.fromSeed(
          seedColor: brown,
          brightness: dark ? Brightness.dark : Brightness.light,
        ).copyWith(
          primary: t.primary,
          onPrimary: t.onPrimary,
          secondary: t.accent,
          surface: t.card,
          onSurface: t.fg,
          outline: t.line,
          outlineVariant: t.line,
          secondaryContainer: t.chip,
          onSecondaryContainer: t.primary,
          surfaceContainerHighest: t.chip,
          error: const Color(0xFFB3261E),
        );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      fontFamily: a.ui.family,
      scaffoldBackgroundColor: t.bg,
      dividerColor: t.line,
      dividerTheme: DividerThemeData(color: t.line, thickness: 1, space: 1),
      splashFactory: InkRipple.splashFactory,
      textSelectionTheme: TextSelectionThemeData(
        cursorColor: t.primary,
        selectionColor: t.primary.withValues(alpha: 0.28),
        selectionHandleColor: t.primary,
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: t.fg,
        contentTextStyle: fnt(a.ui.family, size: 14, c: t.bg),
        actionTextColor: t.bg,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
      navigationBarTheme: NavigationBarThemeData(
        labelTextStyle: WidgetStateProperty.resolveWith(
          (s) => fnt(
            a.ui.family,
            size: 11.5,
            w: s.contains(WidgetState.selected)
                ? FontWeight.w600
                : FontWeight.w400,
            c: s.contains(WidgetState.selected) ? cream : creamMuted,
          ),
        ),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
          backgroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? t.primary : t.bg,
          ),
          foregroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? t.onPrimary : t.muted,
          ),
          side: WidgetStatePropertyAll(BorderSide(color: t.line)),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
          ),
          padding: const WidgetStatePropertyAll(
            EdgeInsets.symmetric(horizontal: 8),
          ),
        ),
      ),
      switchTheme: SwitchThemeData(
        thumbColor: const WidgetStatePropertyAll(Colors.white),
        trackColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.selected)
              ? t.primary
              : (dark ? const Color(0xFF6B5545) : const Color(0xFFA08C7B)),
        ),
        trackOutlineColor: const WidgetStatePropertyAll(Colors.transparent),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: t.card,
        elevation: 0,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      ),
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: t.primary,
        linearTrackColor: t.line,
      ),
    );
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: a,
    builder: (context, _) {
      final t = a.t;
      final light = a.theme == 'dark';
      return MaterialApp(
        title: kAppName,
        debugShowCheckedModeBanner: false,
        navigatorKey: navKey,
        scaffoldMessengerKey: messengerKey,
        theme: theme(),
        builder: (context, child) {
          final mq = MediaQuery.of(context);
          return MediaQuery(
            data: mq.copyWith(
              textScaler: mq.textScaler.clamp(
                minScaleFactor: 1.0,
                maxScaleFactor: 1.4,
              ),
            ),
            child: Directionality(textDirection: a.uiDir, child: child!),
          );
        },
        home: PopScope(
          canPop: a.canPop,
          onPopInvokedWithResult: (didPop, _) {
            if (!didPop) a.back();
          },
          child: AnnotatedRegion<SystemUiOverlayStyle>(
            value: SystemUiOverlayStyle(
              statusBarColor: Colors.transparent,
              systemNavigationBarColor: Colors.transparent,
              systemNavigationBarContrastEnforced: false,
              statusBarIconBrightness: light
                  ? Brightness.light
                  : Brightness.dark,
              systemNavigationBarIconBrightness: light
                  ? Brightness.light
                  : Brightness.dark,
            ),
            child: Scaffold(
              backgroundColor: light
                  ? const Color(0xFF2A1F18)
                  : const Color(0xFFDCCBB8), // the table the book lies on
              resizeToAvoidBottomInset: true,
              body: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: pageMaxWidth),
                  child: Builder(
                    builder: (context) => BookOpening(
                      a,
                      child: PageFlip(
                        backward: _backward(),
                        rtl: a.rtl,
                        paper: t.bg,
                        child: KeyedSubtree(
                          key: ValueKey(a.screen),
                          child: _page(context),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    },
  );

  List<String> _shown = const [];

  /// Whether the screen about to be shown lies before the current one in the book.
  bool _backward() {
    final from = _shown, to = a.stack;
    _shown = to;
    if (from.isEmpty) return false;
    final i = AppState.tabs.indexOf(from.last),
        j = AppState.tabs.indexOf(to.last);
    if (i >= 0 && j >= 0) return j < i; // tab to tab: the bar's own order
    return to.length < from.length;
  }

  /// Every screen is a page of the book. Title page, contents and chapters draw their own.
  Widget _page(BuildContext context) {
    if (const {'home', 'contents', 'reader'}.contains(a.screen)) return body();
    final size = PageSize.of(context);
    if (a.screen == 'lang') return bookPage(a, size, body: body());
    return bookPage(
      a,
      size,
      top: a.isTab ? tabStrip(a) : backStrip(a),
      head: runningHead(
        a,
        a.s(AppState.subs[a.screen] ?? a.screen),
        heading: true,
      ),
      body: body(),
      nav: a.isTab ? bottomNav(a) : null,
    );
  }
}
