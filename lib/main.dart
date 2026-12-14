import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'book_sync.dart';
import 'config.dart';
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
        return homeScreen(a);
      case 'contents':
        return contentsScreen(a);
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
        return ReaderView(a, key: ValueKey('reader-${a.ch}'));
    }
    return const SizedBox.shrink();
  }

  ThemeData theme() {
    final t = a.t;
    final dark = a.theme == 'dark';
    final scheme =
        ColorScheme.fromSeed(
          seedColor: plum,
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
      textSelectionTheme: TextSelectionThemeData(
        cursorColor: t.primary,
        selectionColor: t.primary.withValues(alpha: 0.28),
        selectionHandleColor: t.primary,
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: t.fg,
        contentTextStyle: fnt(a.ui.family, size: 14, c: t.bg),
        actionTextColor: rose,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      navigationBarTheme: NavigationBarThemeData(
        labelTextStyle: WidgetStateProperty.resolveWith(
          (s) => fnt(
            a.ui.family,
            size: 12,
            w: s.contains(WidgetState.selected)
                ? FontWeight.w700
                : FontWeight.w500,
            c: s.contains(WidgetState.selected) ? t.primary : t.muted,
          ),
        ),
        indicatorShape: const StadiumBorder(),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
          backgroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? t.primary : t.card,
          ),
          foregroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? t.onPrimary : t.fg,
          ),
          side: WidgetStatePropertyAll(BorderSide(color: t.line)),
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
              : (dark ? const Color(0xFF6B5868) : const Color(0xFF9A8892)),
        ),
        trackOutlineColor: const WidgetStatePropertyAll(Colors.transparent),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: t.card,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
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
      final isLang = a.screen == 'lang';
      final light = isLang || a.theme == 'dark';
      final key = a.screen == 'reader' ? 'reader-${a.ch}' : a.screen;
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
              backgroundColor: isLang ? plum : t.bg,
              resizeToAvoidBottomInset: true,
              body: SafeArea(
                bottom: !a.isTab,
                child: Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 600),
                    child: Column(
                      children: [
                        if (a.isTab) tabHeader(a),
                        if (AppState.subs.containsKey(a.screen)) subHeader(a),
                        Expanded(
                          child: AnimatedSwitcher(
                            duration: const Duration(milliseconds: 220),
                            switchInCurve: Curves.easeOutCubic,
                            transitionBuilder: (child, anim) => FadeTransition(
                              opacity: anim,
                              child: SlideTransition(
                                position: Tween(
                                  begin: Offset(a.rtl ? -0.04 : 0.04, 0),
                                  end: Offset.zero,
                                ).animate(anim),
                                child: child,
                              ),
                            ),
                            child: KeyedSubtree(
                              key: ValueKey(key),
                              child: body(),
                            ),
                          ),
                        ),
                        if (a.isTab) bottomNav(a),
                      ],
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
}
