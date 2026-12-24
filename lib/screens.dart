import 'dart:math' as math;
import 'dart:math' show max;

import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import 'backend.dart';
import 'config.dart';
import 'data.dart';
import 'decor.dart';
import 'flip.dart';
import 'pages.dart';
import 'state.dart';
import 'widgets.dart';

const _pad = EdgeInsets.fromLTRB(0, 8, 0, 24);

/// [pad] with room for the system's own bar at the bottom of the screen.
EdgeInsets _clear(BuildContext context, EdgeInsets pad) =>
    pad + EdgeInsets.only(bottom: MediaQuery.viewPaddingOf(context).bottom);

Widget _list(List<Widget> children, {EdgeInsets pad = _pad, double gap = 12}) =>
    Builder(
      builder: (context) => ListView.separated(
        padding: _clear(context, pad),
        itemCount: children.length,
        separatorBuilder: (_, _) => SizedBox(height: gap),
        itemBuilder: (_, i) => children[i],
      ),
    );

String slugOf(int i) => chapters[i][1]
    .toLowerCase()
    .replaceAll(RegExp(r'[^a-z]+'), '-')
    .replaceAll(RegExp(r'^-|-$'), '');

String chapterShareText(AppState a, int i, {String? quote}) {
  final b = StringBuffer();
  if (quote != null) b.writeln('“$quote”\n');
  b.write('${a.titleOf(i)} · ${a.s('appName')}');
  if (kWebsite.isNotEmpty) b.write('\n$kWebsite/${a.cl}/${slugOf(i)}');
  return b.toString();
}

Future<void> shareText(AppState a, String text) async {
  try {
    await SharePlus.instance.share(ShareParams(text: text));
  } catch (_) {
    snack(a, a.s('openFailed'));
  }
}

/// A list row: leading widget, title (+ optional subtitle), trailing widget. See [group].
Widget tile(
  AppState a, {
  Widget? leading,
  required Widget title,
  Widget? subtitle,
  Widget? trailing,
  VoidCallback? onTap,
  double minH = 52,
  EdgeInsetsGeometry? pad,
  Color? bg,
}) => box(
  onTap: onTap,
  bg: bg,
  radius: 10,
  minH: minH,
  pad: pad ?? const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
  align: AlignmentDirectional.centerStart,
  child: Row(
    spacing: 16,
    children: [
      ?leading,
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 2,
          children: [title, ?subtitle],
        ),
      ),
      ?trailing,
    ],
  ),
);

Widget _title(
  AppState a,
  String s, {
  double size = 15,
  FontWeight w = FontWeight.w400,
  String? font,
  TextDirection? dir,
}) => dirw(
  dir ?? a.uiDir,
  Text(
    s,
    style: fnt(font ?? a.ui.family, size: size, w: w, c: a.t.fg, h: 1.35),
  ),
);

Widget _sub(AppState a, String s, {String? font, TextDirection? dir}) => dirw(
  dir ?? a.uiDir,
  Text(s, style: fnt(font ?? a.ui.family, size: 13, c: a.t.muted, h: 1.4)),
);

Widget _icon(AppState a, IconData i) => Icon(i, size: 24, color: a.t.accent);

// chevron_right mirrors itself in right-to-left rows
Widget _chevron(AppState a) =>
    Icon(Icons.chevron_right, size: 22, color: a.t.primary);

// ------------------------------------------------------------ language picker
Widget langScreen(AppState a) => Builder(
  builder: (context) {
    final size = PageSize.of(context);
    return bookPage(
      a,
      size,
      header: _hero(a, size),
      body: _langPicker(context, a),
    );
  },
);

Widget _langPicker(BuildContext context, AppState a) {
  final device = deviceLangCode();
  return ListView(
    padding: _clear(context, const EdgeInsets.only(top: 4, bottom: 16)),
    children: [
      dirw(
        a.uiDir,
        Text(
          a.s('noAds'),
          textAlign: TextAlign.center,
          style: fnt(a.ui.family, size: 14, c: a.t.muted, h: 1.6),
        ),
      ),
      const SizedBox(height: 18),
      for (final (l, text) in [
        (langs[0], 'Choose your language'),
        (langs[1], 'ഭാഷ തിരഞ്ഞെടുക്കുക'),
        (langs[2], 'अपनी भाषा चुनें'),
        (langs[3], 'اپنی زبان منتخب کریں'),
      ])
        Text(
          text,
          textAlign: TextAlign.center,
          textDirection: l.rtl ? TextDirection.rtl : TextDirection.ltr,
          style: fnt(
            l.family,
            size: 14,
            w: FontWeight.w700,
            c: a.t.fg,
            h: l.rtl ? 2 : 1.6,
          ),
        ),
      const SizedBox(height: 20),
      group(a, [
        for (final l in langs)
          dirw(
            l.rtl ? TextDirection.rtl : TextDirection.ltr,
            box(
              onTap: () => a.chooseLang(l.code),
              label: l.native,
              radius: 6,
              minH: 58,
              pad: const EdgeInsets.symmetric(horizontal: 18),
              align: AlignmentDirectional.centerStart,
              child: Row(
                spacing: 12,
                children: [
                  Expanded(
                    child: Text(
                      l.native,
                      style: fnt(l.family, size: l.size - 2, c: a.t.fg),
                    ),
                  ),
                  if (l.code == device)
                    ltr(
                      Text(
                        'Device language',
                        style: fnt('Lato', size: 13, c: a.t.muted),
                      ),
                    ),
                  // arrow_forward mirrors itself in right-to-left rows
                  Icon(Icons.arrow_forward, size: 20, color: a.t.primary),
                ],
              ),
            ),
          ),
      ]),
    ],
  );
}

// ------------------------------------------------------------ page tops + nav
/// Controls of the pages the app opens with: only the language switch.
List<Widget> tabStrip(AppState a) => [
  const Spacer(),
  Semantics(
    button: true,
    label: a.s('language'),
    child: TextButton.icon(
      onPressed: () => a.go('langset'),
      style: TextButton.styleFrom(
        foregroundColor: cream,
        minimumSize: const Size(48, 44),
        padding: const EdgeInsets.symmetric(horizontal: 12),
      ),
      icon: const Icon(Icons.language, size: 24),
      label: Text(
        a.ui.short,
        style: fnt(a.ui.family, size: 16, w: FontWeight.w700, h: 1.2),
      ),
    ),
  ),
];

/// Controls of every other page: the way back.
List<Widget> backStrip(AppState a, [List<Widget> more = const []]) => [
  // arrow_back already points the right way in right-to-left layouts
  iconBtn(Icons.arrow_back, a.back, tip: a.s('back'), color: cream),
  const Spacer(),
  ...more,
];

/// The tab bar: wine red across the foot of the page.
Widget bottomNav(AppState a) {
  const icons = [
    (Icons.home_outlined, Icons.home),
    (Icons.list_alt_outlined, Icons.list_alt),
    (Icons.search, Icons.search),
    (Icons.bookmark_border, Icons.bookmark),
    (Icons.menu, Icons.menu),
  ];
  return Builder(
    builder: (context) => Container(
      decoration: BoxDecoration(
        color: a.t.panel,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x333A0618),
            blurRadius: 14,
            offset: Offset(0, -3),
          ),
        ],
      ),
      padding: EdgeInsets.fromLTRB(
        6,
        0,
        6,
        MediaQuery.viewPaddingOf(context).bottom,
      ),
      clipBehavior: Clip.antiAlias,
      // the bar would pad itself for the status bar and home indicator as well
      child: MediaQuery.removePadding(
        context: context,
        removeTop: true,
        removeBottom: true,
        child: NavigationBar(
          selectedIndex: AppState.tabs.indexOf(a.screen).clamp(0, 4),
          onDestinationSelected: (i) => a.go(AppState.tabs[i]),
          height: 68,
          elevation: 0,
          backgroundColor: Colors.transparent,
          surfaceTintColor: Colors.transparent,
          indicatorColor: gold,
          labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
          destinations: [
            for (final (i, (icon, selected)) in icons.indexed)
              NavigationDestination(
                icon: Icon(icon, size: 23, color: cream),
                selectedIcon: Icon(selected, size: 23, color: wine),
                label: a.s(AppState.tabs[i]),
                tooltip: a.s(AppState.tabs[i]),
              ),
          ],
        ),
      ),
    ),
  );
}

// ------------------------------------------------------------ chapter helpers
Widget _chapterTitle(
  AppState a,
  int i, {
  double size = 15,
  FontWeight w = FontWeight.w400,
  bool display = false,
}) => _title(
  a,
  a.titleOf(i),
  size: size,
  w: w,
  font: display ? a.fontOf(i) : a.fontOf(i),
  dir: a.dirOf(i),
);

// ------------------------------------------------------------ title page
/// The booklet's title page, set from its own first chapter. [action] sits above the author's name.
Widget titlePage(AppState a, {Widget? action}) {
  final i = chIndex('Title page');
  final bi = i < 0 || a.isMissing(i) ? 0 : a.ci;
  final lines = i < 0 ? const <Block>[] : book[i].blocksFor(bi);
  final font = langs[bi].family;
  final h = bi == 3 ? 2.1 : (bi == 0 ? 1.25 : 1.6);
  Widget text(int k, double size) => k >= lines.length
      ? const SizedBox.shrink()
      : dirw(
          langs[bi].rtl ? TextDirection.rtl : TextDirection.ltr,
          Text(
            lines[k].x,
            textAlign: TextAlign.center,
            style: fnt(font, size: size, c: a.t.fg, h: h),
          ),
        );
  return LayoutBuilder(
    builder: (_, box) => FittedBox(
      fit: BoxFit.scaleDown,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minHeight: box.maxHeight,
          minWidth: box.maxWidth,
          maxWidth: box.maxWidth,
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          spacing: 20,
          children: [
            Column(
              children: [
                BookTitle(a, color: a.t.fg, width: box.maxWidth * 0.88),
                if (a.lang == 'en')
                  Text(
                    'A Must Read for ALL',
                    style: fnt(
                      'Lato',
                      size: 18,
                      w: FontWeight.w900,
                      c: a.t.muted,
                    ),
                  ),
              ],
            ),
            text(0, 16),
            text(1, 14.5),
            ?action,
            text(2, 14.5),
          ],
        ),
      ),
    ),
  );
}

/// The book's name and a stack of books on wine red: the top of Home and of the language picker.
Widget _hero(AppState a, PageSize size, {List<Widget> top = const []}) => Stack(
  children: [
    Positioned.fill(
      child: CustomPaint(
        painter: HeaderPainter(
          edge: Edge.wave,
          dip: 96,
          paper: a.t.bg,
          dark: a.theme == 'dark',
        ),
      ),
    ),
    Column(
      children: [
        SizedBox(height: size.safe.top),
        SizedBox(
          height: 46,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8),
            child: Row(children: top),
          ),
        ),
        const SizedBox(height: 6),
        BookTitle(a, color: cream, width: size.w * 0.76),
        if (a.lang == 'en') ...[
          const SizedBox(height: 4),
          Text('A Must Read for ALL', style: fnt('Lato', size: 19, c: cream)),
        ],
        const SizedBox(height: 14),
        BookStack(math.min(230, size.w * (size.h > 760 ? 0.54 : 0.46))),
        const SizedBox(height: 14),
      ],
    ),
  ],
);

/// First tab: the book's name, the way back into the text, and shortcuts.
class HomeView extends StatelessWidget {
  final AppState a;
  const HomeView(this.a, {super.key});

  @override
  Widget build(BuildContext context) {
    final size = PageSize.of(context);
    void library(String tab) {
      a.libTab = tab;
      a.go('library');
    }

    final shortcuts = [
      (Icons.list_alt, a.s('contents'), () => a.go('contents')),
      (Icons.search, a.s('search'), () => a.go('search')),
      (Icons.bookmark, a.s('library'), () => a.go('library')),
      (Icons.bookmark_added, a.s('bookmarks'), () => library('bm')),
      (Icons.edit_note, a.s('notes'), () => library('nt')),
      (Icons.settings, a.s('settings'), () => a.go('settings')),
    ];
    return bookPage(
      a,
      size,
      header: _hero(a, size, top: tabStrip(a)),
      nav: bottomNav(a),
      body: ListView(
        padding: const EdgeInsets.only(top: 2, bottom: 16),
        children: [
          _continue(),
          const SizedBox(height: 12),
          for (final row in [shortcuts.sublist(0, 3), shortcuts.sublist(3)])
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: 10,
                  children: [
                    for (final it in row)
                      Expanded(child: _tile(it, size.h > 760 ? 22 : 14)),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _continue() => card(
    a,
    radius: 22,
    box(
      onTap: () => a.goCh(a.started ? a.ch : max(0, chIndex('Who is God?'))),
      radius: 22,
      pad: const EdgeInsets.all(10),
      child: Row(
        spacing: 14,
        children: [
          Container(
            width: 74,
            height: 48,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: wine,
              borderRadius: BorderRadius.circular(14),
            ),
            child: const Icon(Icons.menu_book, size: 30, color: gold),
          ),
          Expanded(
            child: Text(
              a.s(a.started ? 'cont' : 'start'),
              style: fnt(
                a.ui.family,
                size: 18,
                w: FontWeight.w700,
                c: a.t.primary,
                h: a.lang == 'ur' ? 1.9 : 1.3,
              ),
            ),
          ),
          Icon(Icons.chevron_right, size: 32, color: a.t.primary),
        ],
      ),
    ),
  );

  Widget _tile((IconData, String, VoidCallback) it, double pad) => card(
    a,
    box(
      onTap: it.$3,
      radius: 16,
      pad: EdgeInsets.symmetric(horizontal: 4, vertical: pad),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: 6,
        children: [
          Icon(it.$1, size: 32, color: a.t.primary),
          FittedBox(
            fit: BoxFit.scaleDown,
            child: Text(
              it.$2,
              style: fnt(
                a.ui.family,
                size: 14.5,
                w: FontWeight.w700,
                c: a.t.fg,
                h: a.lang == 'ur' ? 1.8 : 1.3,
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

// ------------------------------------------------------------ contents
/// Contents, where the app starts: a tile for every chapter, with its page number.
class ContentsView extends StatelessWidget {
  final AppState a;
  const ContentsView(this.a, {super.key});

  static const _icons = {
    'pMain': Icons.auto_stories,
    'pQS': Icons.menu_book,
    'pQA': Icons.question_answer_outlined,
    'pHist': Icons.history_edu,
    'pBack': Icons.library_books_outlined,
  };

  @override
  Widget build(BuildContext context) {
    final layout = BookLayout.of(context, a);
    final size = PageSize.of(context);
    return bookPage(
      a,
      size,
      header: pageHeader(
        a,
        size,
        top: tabStrip(a),
        title: a.s('contents'),
        art: const OpenBook(118),
        edge: Edge.hill,
      ),
      nav: bottomNav(a),
      // page numbers appear as the rest of the book is laid out
      body: ValueListenableBuilder(
        valueListenable: layoutTick,
        builder: (_, _, _) => ListView.builder(
          key: const PageStorageKey('contents'),
          padding: const EdgeInsets.only(bottom: 12),
          itemCount: chapters.length,
          itemBuilder: (_, i) => i > 0 && chapters[i - 1][0] == chapters[i][0]
              ? _tile(i, layout)
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [_heading(chapters[i][0]), _tile(i, layout)],
                ),
        ),
      ),
    );
  }

  Widget _heading(String part) => dirw(
    a.ctDir,
    Padding(
      padding: const EdgeInsets.fromLTRB(4, 10, 4, 10),
      child: Row(
        spacing: 10,
        children: [
          if (_icons[part] != null)
            Icon(_icons[part], size: 24, color: a.t.primary),
          Expanded(
            child: Semantics(
              header: true,
              child: Text(
                a.sc(part),
                style: fnt(
                  a.ct.family,
                  size: 18,
                  w: FontWeight.w900,
                  c: a.t.primary,
                  h: a.cl == 'ur' ? 1.9 : 1.3,
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _tile(int i, BookLayout layout) {
    final num = a.numOf(i);
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: dirw(
        a.ctDir,
        card(
          a,
          ListTile(
            onTap: () => a.goCh(i),
            minTileHeight: 54,
            minVerticalPadding: 6,
            contentPadding: const EdgeInsetsDirectional.only(start: 12, end: 8),
            horizontalTitleGap: 14,
            leading: Container(
              width: 40,
              height: 40,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: a.t.chip,
                shape: BoxShape.circle,
              ),
              child: num.isEmpty
                  ? Icon(
                      Icons.description_outlined,
                      size: 22,
                      color: a.t.primary,
                    )
                  : Text(
                      num,
                      style: fnt(
                        'Lato',
                        size: 19,
                        w: FontWeight.w900,
                        c: a.t.primary,
                      ),
                    ),
            ),
            title: dirw(
              a.dirOf(i),
              Text(
                a.titleOf(i),
                style: fnt(
                  a.fontOf(i),
                  size: 15.5,
                  w: FontWeight.w700,
                  c: a.t.fg,
                  h: a.dirOf(i) == TextDirection.rtl ? 1.9 : 1.3,
                ),
              ),
            ),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: 2,
              children: [
                Text(
                  '${a.isMissing(i) ? 'EN  ' : ''}${layout.number(i, 0) ?? ''}',
                  style: fnt('Lato', size: 15, c: a.t.primary),
                ),
                _chevron(a),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// ------------------------------------------------------------ search
class SearchView extends StatefulWidget {
  final AppState a;
  const SearchView(this.a, {super.key});
  @override
  State<SearchView> createState() => _SearchViewState();
}

class _SearchViewState extends State<SearchView> {
  late final c = TextEditingController(text: widget.a.q);
  final focus = FocusNode();

  @override
  void dispose() {
    c.dispose();
    focus.dispose();
    super.dispose();
  }

  void run(String v) {
    widget.a.update(() => widget.a.q = v);
  }

  /// Full-text search: chapters whose title or text contains [q] (case-insensitive), with the first matching sentence.
  List<({int ch, int count, String snip, int block, int off})> hits(String q) {
    final a = widget.a;
    if (q.isEmpty) return [];
    final out = <({int ch, int count, String snip, int block, int off})>[];
    for (var i = 0; i < chapters.length; i++) {
      final inTitle =
          chapters[i][1].toLowerCase().contains(q) ||
          chapters[i][a.ci + 1].toLowerCase().contains(q);
      var count = 0;
      var snip = '';
      var block = -1, off = 0;
      final bs = book[i].blocksFor(a.isMissing(i) ? 0 : a.ci);
      for (var n = 0; n < bs.length; n++) {
        final b = bs[n];
        final lo = b.x.toLowerCase();
        final ref = b.r.toLowerCase();
        var at = lo.indexOf(q);
        if (at < 0 && ref.isNotEmpty && ref.contains(q)) at = 0;
        if (at < 0) continue;
        for (var k = at; k >= 0; k = lo.indexOf(q, k + q.length)) {
          count++;
        }
        if (snip.isEmpty) {
          block = n;
          off = at;
          final from = (at - 45).clamp(0, lo.length);
          final to = (at + q.length + 80).clamp(0, lo.length);
          snip =
              '${from > 0 ? '…' : ''}${b.x.substring(from, to)}${to < lo.length ? '…' : ''}';
        }
      }
      if (inTitle || count > 0) {
        out.add((ch: i, count: count, snip: snip, block: block, off: off));
      }
    }
    return out;
  }

  Widget snippet(AppState a, String snip, String q) {
    final base = fnt('Lato', size: 13, c: a.t.muted, h: 1.5);
    final at = snip.toLowerCase().indexOf(q);
    if (at < 0) {
      return Text(
        snip,
        maxLines: 3,
        overflow: TextOverflow.ellipsis,
        style: base,
      );
    }
    return Text.rich(
      TextSpan(
        style: base,
        children: [
          TextSpan(text: snip.substring(0, at)),
          TextSpan(
            text: snip.substring(at, at + q.length),
            style: TextStyle(
              backgroundColor: hlColors[0].withValues(alpha: 0.5),
              color: a.t.fg,
              fontWeight: FontWeight.w600,
            ),
          ),
          TextSpan(text: snip.substring(at + q.length)),
        ],
      ),
      maxLines: 3,
      overflow: TextOverflow.ellipsis,
    );
  }

  Widget highlighted(AppState a, int i, String q) {
    final title = a.titleOf(i);
    final at = title.toLowerCase().indexOf(q);
    final base = fnt(
      a.fontOf(i),
      size: 17,
      w: FontWeight.w500,
      c: a.t.fg,
      h: 1.35,
    );
    if (at < 0) return dirw(a.dirOf(i), Text(title, style: base));
    return dirw(
      a.dirOf(i),
      Text.rich(
        TextSpan(
          style: base,
          children: [
            TextSpan(text: title.substring(0, at)),
            TextSpan(
              text: title.substring(at, at + q.length),
              style: TextStyle(
                backgroundColor: hlColors[0].withValues(alpha: 0.5),
                color: a.t.fg,
                fontWeight: FontWeight.w600,
              ),
            ),
            TextSpan(text: title.substring(at + q.length)),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    // dashes in typed/suggested ranges (112:1–4) match the stored hyphenated refs
    final q = a.q.trim().toLowerCase().replaceAll(RegExp('[–—‑]'), '-');
    final res = hits(q);
    final qHasRtl = RegExp(r'[\u0590-\u08FF]').hasMatch(a.q);
    Widget chip(String t, [String? family]) => box(
      onTap: () {
        c.text = t;
        run(t);
      },
      bg: a.t.chip,
      border: a.t.line,
      radius: 24,
      minH: 46,
      pad: const EdgeInsets.symmetric(horizontal: 20),
      align: Alignment.center,
      // isolate keeps "112:1–4" from reversing in right-to-left layouts
      child: Text(
        '\u2068$t\u2069',
        style: fnt(family ?? 'Lato', size: 15, w: FontWeight.w700, c: a.t.fg),
      ),
    );
    final field = card(
      a,
      radius: 28,
      box(
        minH: 56,
        pad: const EdgeInsetsDirectional.only(start: 16, end: 4),
        child: Row(
          spacing: 10,
          children: [
            Icon(Icons.search, size: 28, color: a.t.primary),
            Expanded(
              child: TextField(
                controller: c,
                focusNode: focus,
                autofocus: false,
                textInputAction: TextInputAction.search,
                onChanged: run,
                onSubmitted: (v) {
                  a.rememberSearch(v);
                  focus.unfocus();
                },
                textDirection: a.q.isEmpty || qHasRtl
                    ? a.uiDir
                    : TextDirection.ltr,
                style: fnt(a.ui.family, size: 16, c: a.t.fg),
                cursorColor: a.t.primary,
                decoration: InputDecoration(
                  border: InputBorder.none,
                  isDense: true,
                  contentPadding: a.lang == 'ur'
                      ? const EdgeInsets.only(bottom: 12)
                      : null,
                  hintText: a.s('searchBook'),
                  hintStyle: fnt(a.ui.family, size: 16, c: a.t.muted),
                ),
              ),
            ),
            if (c.text.isNotEmpty)
              iconBtn(
                Icons.close,
                () {
                  c.clear();
                  run('');
                  focus.requestFocus();
                },
                tip: a.s('clear'),
                color: a.t.muted,
              ),
          ],
        ),
      ),
    );
    final size = PageSize.of(context);
    return bookPage(
      a,
      size,
      header: pageHeader(
        a,
        size,
        top: backStrip(a),
        title: a.s('search'),
        art: const BookStack(118, glass: true),
        extra: field,
      ),
      nav: bottomNav(a),
      body: LayoutBuilder(
        builder: (_, room) => ListView(
          keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
          padding: const EdgeInsets.fromLTRB(0, 10, 0, 24),
          children: [
            if (q.isEmpty) ...[
              Text(
                a.s('searchHint'),
                textAlign: TextAlign.center,
                style: fnt(a.ui.family, size: 14, c: a.t.fg, h: 1.6),
              ),
              const SizedBox(height: 22),
              if (a.recents.isNotEmpty) ...[
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(child: sectionLabel(a, a.s('recent'))),
                    TextButton(
                      onPressed: () => a.update(() => a.recents = []),
                      style: TextButton.styleFrom(
                        minimumSize: const Size(48, 48),
                      ),
                      child: Text(
                        a.s('clear'),
                        style: fnt(
                          a.ui.family,
                          size: 15,
                          w: FontWeight.w600,
                          c: a.t.primary,
                        ),
                      ),
                    ),
                  ],
                ),
                for (final r in a.recents)
                  box(
                    onTap: () {
                      c.text = r;
                      run(r);
                    },
                    radius: 12,
                    minH: 48,
                    pad: const EdgeInsets.symmetric(horizontal: 4),
                    align: AlignmentDirectional.centerStart,
                    child: Row(
                      spacing: 12,
                      children: [
                        Icon(Icons.history, size: 20, color: a.t.muted),
                        Expanded(
                          child: Text(
                            r,
                            style: fnt(a.ui.family, size: 15, c: a.t.fg),
                          ),
                        ),
                        Icon(Icons.north_west, size: 16, color: a.t.muted),
                      ],
                    ),
                  ),
                const SizedBox(height: 20),
              ],
              Row(
                spacing: 6,
                children: [
                  const Icon(Icons.bolt, size: 28, color: Color(0xFFF0A02E)),
                  Expanded(child: sectionLabel(a, a.s('quickSearch'))),
                ],
              ),
              const SizedBox(height: 10),
              dirw(
                a.uiDir,
                Wrap(
                  spacing: 10,
                  runSpacing: 10,
                  children: [
                    chip('2:256'),
                    chip('112:1–4'),
                    chip(a.sc('chipZakat'), a.ct.family),
                    chip(a.sc('chipJesus'), a.ct.family),
                    chip(a.sc('chipPrayer'), a.ct.family),
                  ],
                ),
              ),
              if (a.recents.isEmpty && room.maxHeight > 420) ...[
                SizedBox(height: room.maxHeight - 400),
                const Center(child: BookStack(210)),
              ],
            ] else if (res.isEmpty)
              emptyState(
                a,
                Icons.search_off,
                '${a.s('noResults')}: “\u2068${a.q.trim()}\u2069”',
                a.s('tryAnother'),
              )
            else ...[
              Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text(
                  '${a.s('results')} · ${res.length}',
                  style: fnt(
                    a.ui.family,
                    size: 13,
                    w: FontWeight.w600,
                    c: a.t.muted,
                    h: a.lang == 'ur' ? 1.9 : null,
                  ),
                ),
              ),
              group(a, [
                for (final h in res.take(40))
                  tile(
                    a,
                    onTap: () {
                      a.rememberSearch(a.q);
                      focus.unfocus();
                      a.goCh(h.ch, block: h.block, off: h.off);
                    },
                    pad: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 12,
                    ),
                    title: highlighted(a, h.ch, q),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: 4,
                      children: [
                        _sub(a, a.sc(chapters[h.ch][0])),
                        if (h.snip.isNotEmpty) snippet(a, h.snip, q),
                      ],
                    ),
                  ),
              ]),
            ],
          ],
        ),
      ),
    );
  }
}

// ------------------------------------------------------------ library
Widget libraryScreen(AppState a) => ValueListenableBuilder(
  valueListenable: layoutTick, // page numbers appear once the book is laid out
  builder: (context, _, _) => _library(context, a),
);

Widget _library(BuildContext context, AppState a) {
  final size = PageSize.of(context);
  final layout = BookLayout.of(context, a);
  const tabs = [
    ('bm', Icons.bookmark),
    ('hl', Icons.brush_outlined),
    ('nt', Icons.sticky_note_2_outlined),
  ];
  final hl = a.annots.where((x) => x.kind == 'h').toList().reversed.toList();
  final nt = a.annots.where((x) => x.kind == 'n').toList().reversed.toList();
  final counts = {'bm': a.marks.length, 'hl': hl.length, 'nt': nt.length};
  final labels = {
    'bm': a.s('bookmarks'),
    'hl': a.s('highlights'),
    'nt': a.s('notes'),
  };

  void removed(VoidCallback remove, VoidCallback undo) {
    remove();
    snack(a, a.s('removed'), action: a.s('undo'), onAction: undo);
  }

  Widget swipe(
    Object key,
    Widget child,
    VoidCallback onDelete,
    VoidCallback onUndo,
  ) => Dismissible(
    key: ValueKey(key),
    direction: DismissDirection.endToStart,
    background: Container(
      alignment: AlignmentDirectional.centerEnd,
      padding: const EdgeInsets.symmetric(horizontal: 24),
      decoration: BoxDecoration(
        color: const Color(0xFFB3261E),
        borderRadius: BorderRadius.circular(16),
      ),
      child: const Icon(Icons.delete_outline, color: Colors.white),
    ),
    onDismissed: (_) => removed(onDelete, onUndo),
    child: card(a, child),
  );

  Widget more(VoidCallback onShare, VoidCallback onDelete) =>
      PopupMenuButton<VoidCallback>(
        icon: Icon(Icons.more_vert, color: a.t.accent),
        tooltip: a.s('more'),
        color: a.t.card,
        onSelected: (f) => f(),
        itemBuilder: (_) => [
          for (final (k, f) in [('share', onShare), ('delete', onDelete)])
            PopupMenuItem(
              value: f,
              child: Text(a.s(k), style: fnt(a.ui.family, size: 15, c: a.t.fg)),
            ),
        ],
      );
  final rows = <Widget>[];
  if (a.libTab == 'bm') {
    for (final i in a.marks.reversed) {
      void remove() => a.update(() => a.marks.remove(i));
      void undo() => a.update(() => a.marks.add(i));
      final page = layout.number(i, 0);
      rows.add(
        swipe(
          'bm$i',
          tile(
            a,
            onTap: () => a.goCh(i),
            leading: Icon(Icons.bookmark, size: 28, color: a.t.primary),
            title: _chapterTitle(a, i, size: 16.5, w: FontWeight.w700),
            subtitle: _sub(
              a,
              page == null ? '' : '${a.s('page')} \u2066$page\u2069',
            ),
            trailing: more(
              () => shareText(a, chapterShareText(a, i)),
              () => removed(remove, undo),
            ),
            pad: const EdgeInsetsDirectional.fromSTEB(16, 8, 4, 8),
          ),
          remove,
          undo,
        ),
      );
    }
  } else {
    for (final x in (a.libTab == 'hl' ? hl : nt)) {
      rows.add(
        swipe(
          'an${x.id}',
          box(
            onTap: () => a.goCh(x.ch, block: x.para, off: x.start),
            radius: 16,
            pad: const EdgeInsetsDirectional.fromSTEB(16, 12, 4, 12),
            child: IntrinsicHeight(
              child: Row(
                spacing: 14,
                children: [
                  Container(
                    width: 3,
                    decoration: BoxDecoration(
                      color: hlColors[x.color],
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      spacing: 6,
                      children: [
                        if (x.kind == 'n' && x.body.isNotEmpty)
                          _title(
                            a,
                            x.body,
                            w: FontWeight.w600,
                            dir: a.ctDir,
                            font: a.ct.family,
                          ),
                        dirw(
                          a.ctDir,
                          Text(
                            '“${x.text}”',
                            maxLines: 3,
                            overflow: TextOverflow.ellipsis,
                            style: fnt(
                              a.ct.family,
                              size: x.kind == 'n' ? 13 : 15,
                              c: x.kind == 'n' ? a.t.muted : a.t.fg,
                              h: 1.5,
                            ),
                          ),
                        ),
                        Row(
                          spacing: 6,
                          children: [
                            Icon(
                              x.kind == 'n'
                                  ? Icons.sticky_note_2_outlined
                                  : Icons.brush,
                              size: 14,
                              color: a.t.muted,
                            ),
                            Expanded(
                              child: Text(
                                a.titleOf(x.ch),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: fnt(
                                  a.fontOf(x.ch),
                                  size: 13,
                                  c: a.t.muted,
                                  h: 1.4,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  more(
                    () =>
                        shareText(a, chapterShareText(a, x.ch, quote: x.text)),
                    () => removed(
                      () => a.removeAnnot(x),
                      () => a.restoreAnnot(x),
                    ),
                  ),
                ],
              ),
            ),
          ),
          () => a.removeAnnot(x),
          () => a.restoreAnnot(x),
        ),
      );
    }
  }

  final emptyKey = {
    'bm': 'emptyBm',
    'hl': 'emptyHl',
    'nt': 'emptyNt',
  }[a.libTab]!;
  final emptyIcon = {
    'bm': Icons.bookmark_add_outlined,
    'hl': Icons.brush,
    'nt': Icons.edit_note,
  }[a.libTab]!;
  final canExport = a.libTab != 'bm' && a.annots.isNotEmpty;

  Widget tab(String k, IconData icon) {
    final on = a.libTab == k;
    final c = on ? cream : a.t.primary;
    return Expanded(
      child: box(
        onTap: () => a.update(() => a.libTab = k),
        selected: on,
        bg: on ? wine : null,
        radius: 16,
        minH: 62,
        pad: const EdgeInsets.symmetric(horizontal: 4),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: 3,
          children: [
            Icon(icon, size: 22, color: c),
            FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                '${labels[k]}${counts[k]! > 0 ? ' ${counts[k]}' : ''}',
                maxLines: 1,
                style: fnt(
                  a.ui.family,
                  size: 14,
                  w: FontWeight.w700,
                  c: on ? cream : a.t.fg,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  final body = Column(
    children: [
      Expanded(
        child: rows.isEmpty
            ? Center(
                child: SingleChildScrollView(
                  child: emptyState(
                    a,
                    emptyIcon,
                    a.s('emptyLib'),
                    a.s(emptyKey),
                  ),
                ),
              )
            : ListView.separated(
                padding: const EdgeInsets.fromLTRB(0, 14, 0, 12),
                itemCount: rows.length,
                separatorBuilder: (_, _) => const SizedBox(height: 10),
                itemBuilder: (_, i) => rows[i],
              ),
      ),
      if (canExport)
        Padding(
          padding: const EdgeInsets.fromLTRB(0, 4, 0, 12),
          child: SizedBox(
            width: double.infinity,
            child: pill(
              a.s('exportNotes'),
              () {
                final b = StringBuffer('${a.s('appName')}\n');
                for (final x in a.annots) {
                  b.writeln(
                    '\n${a.titleOf(x.ch)}\n“${x.text}”${x.body.isEmpty ? '' : '\n${x.body}'}',
                  );
                }
                shareText(a, b.toString());
              },
              border: a.t.line,
              fg: a.t.primary,
              font: a.ui.family,
              icon: Icon(Icons.ios_share, size: 18, color: a.t.primary),
            ),
          ),
        ),
    ],
  );
  return bookPage(
    a,
    size,
    header: pageHeader(
      a,
      size,
      top: backStrip(a),
      title: a.s('library'),
      art: const BookStack(118),
      extra: card(
        a,
        radius: 18,
        Row(children: [for (final (k, icon) in tabs) tab(k, icon)]),
      ),
    ),
    nav: bottomNav(a),
    body: body,
  );
}

// ------------------------------------------------------------ menu & sub pages
Widget menuScreen(AppState a) {
  final items = <(IconData, String, String, VoidCallback)>[
    (Icons.language, a.s('language'), a.ui.native, () => a.go('langset')),
    (Icons.download_outlined, a.s('downloads'), '', () => a.go('downloads')),
    (Icons.tune, a.s('settings'), '', () => a.go('settings')),
    (Icons.info_outline, a.s('about'), '', () => a.go('about')),
    (Icons.link, a.s('sources'), '', () => a.go('sources')),
    (Icons.mail_outline, a.s('contact'), '', () => a.go('contact')),
    (Icons.local_shipping_outlined, a.s('printed'), '', () => a.go('printed')),
    (Icons.shield_outlined, a.s('privacy'), '', () => a.go('privacy')),
    (
      Icons.ios_share,
      a.s('shareApp'),
      '',
      () => shareText(
        a,
        '${a.s('appName')}${kWebsite.isEmpty ? '' : '\n$kWebsite'}',
      ),
    ),
  ];
  return _list(gap: 16, pad: const EdgeInsets.fromLTRB(0, 4, 0, 20), [
    group(a, [
      for (final it in items)
        tile(
          a,
          onTap: it.$4,
          leading: _icon(a, it.$1),
          title: _title(a, it.$2, size: 16),
          trailing: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: 8,
            children: [
              if (it.$3.isNotEmpty)
                Text(it.$3, style: fnt(a.ui.family, size: 15, c: a.t.fg)),
              _chevron(a),
            ],
          ),
        ),
    ]),
    Text(
      a.s('noAds'),
      textAlign: TextAlign.center,
      style: fnt(a.ui.family, size: 13, c: a.t.muted, h: 1.6),
    ),
  ]);
}

Widget _langOptions(AppState a, String cur, void Function(String) pick) =>
    group(a, [
      for (final l in langs)
        dirw(
          l.rtl ? TextDirection.rtl : TextDirection.ltr,
          box(
            onTap: () => pick(l.code),
            selected: cur == l.code,
            radius: 10,
            minH: 52,
            pad: const EdgeInsets.symmetric(horizontal: 18, vertical: 4),
            align: AlignmentDirectional.centerStart,
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    l.native,
                    style: fnt(
                      l.family,
                      size: l.size - 4,
                      c: a.t.fg,
                      h: l.rtl ? 1.9 : 1.4,
                    ),
                  ),
                ),
                Icon(
                  cur == l.code
                      ? Icons.radio_button_checked
                      : Icons.radio_button_unchecked,
                  color: cur == l.code ? a.t.primary : a.t.muted,
                ),
              ],
            ),
          ),
        ),
    ]);

Widget langsetScreen(AppState a) =>
    _list(gap: 6, pad: const EdgeInsets.fromLTRB(0, 4, 0, 24), [
      sectionLabel(a, a.s('uiLang'), icon: Icons.desktop_windows_outlined),
      _langOptions(a, a.lang, (c) => a.update(() => a.lang = c)),
      sectionLabel(a, a.s('contentLang'), top: 18, icon: Icons.menu_book),
      _langOptions(a, a.cl, (c) => a.update(() => a.cl = c)),
    ]);

Widget downloadsScreen(AppState a) {
  Widget item(Lang l, String kind, Map<String, bool> m, String group) {
    final key = '$group:${l.code}';
    final prog = a.dlProg[key];
    final on = m[l.code]!;
    Widget action;
    if (prog != null) {
      action = SizedBox(
        width: 48,
        height: 48,
        child: Stack(
          alignment: Alignment.center,
          children: [
            CircularProgressIndicator(
              value: prog,
              strokeWidth: 3,
              color: a.t.primary,
              backgroundColor: a.t.line,
            ),
            IconButton(
              onPressed: () => a.cancelDownload(group, l.code),
              tooltip: a.s('cancel'),
              icon: Icon(Icons.close, size: 18, color: a.t.fg),
            ),
          ],
        ),
      );
    } else if (on) {
      action = IconButton(
        tooltip: a.s('delete'),
        onPressed: l.code == 'en' && group == 'dl'
            ? null
            : () => a.update(() => m[l.code] = false),
        icon: Icon(Icons.check_circle, color: a.t.primary),
      );
    } else {
      action = IconButton(
        tooltip: a.s('download'),
        onPressed: () => a.startDownload(m, group, l.code),
        icon: Icon(Icons.download_outlined, color: a.t.primary),
      );
    }
    return tile(
      a,
      leading: _icon(
        a,
        group == 'dl' ? Icons.menu_book_outlined : Icons.headphones_outlined,
      ),
      title: dirw(
        l.rtl ? TextDirection.rtl : TextDirection.ltr,
        Text(
          l.native,
          style: fnt(
            l.family,
            size: l.size - 5,
            c: a.t.fg,
            h: l.rtl ? 1.5 : 1.35,
          ),
        ),
      ),
      subtitle: _sub(
        a,
        '$kind · ${prog != null
                ? a.s('downloading')
                : on
                ? a.s('downloaded')
                : ''}'
            .replaceAll(RegExp(r' · $'), ''),
      ),
      trailing: action,
      pad: const EdgeInsetsDirectional.fromSTEB(14, 4, 4, 4),
      minH: 64,
    );
  }

  return _list(gap: 4, pad: const EdgeInsets.fromLTRB(0, 4, 0, 24), [
    sectionLabel(a, a.s('contents')),
    group(a, [for (final l in langs) item(l, a.s('contents'), a.dl, 'dl')]),
    sectionLabel(a, a.s('audio'), top: 28),
    group(a, [for (final l in langs) item(l, a.s('audio'), a.dla, 'dla')]),
  ]);
}

Widget sizeButtons(AppState a) => ltr(
  Row(
    spacing: 8,
    children: [
      for (var n = 1; n <= 5; n++)
        Expanded(
          child: choice(
            a,
            on: a.size == n,
            onTap: () => a.update(() => a.size = n),
            label: '${a.s('textSize')} $n',
            child: Text(
              'A',
              style: fnt(
                'Lato',
                size: 12.0 + n * 3,
                w: FontWeight.w500,
                c: a.t.fg,
              ),
            ),
          ),
        ),
    ],
  ),
);

Widget themeButtons(AppState a) {
  // each button is a swatch of its own theme
  return Row(
    spacing: 8,
    children: [
      for (final k in ['light', 'sepia', 'dark'])
        Expanded(
          child: box(
            onTap: () => a.update(() => a.theme = k),
            selected: a.theme == k,
            bg: palettes[k]!.bg,
            border: a.theme == k ? a.t.primary : a.t.line,
            bw: a.theme == k ? 2 : 1,
            radius: 10,
            minH: 48,
            align: Alignment.center,
            child: Text(
              a.s(k == 'dark' ? 'night' : k),
              textAlign: TextAlign.center,
              style: fnt(
                a.ui.family,
                size: 15,
                w: FontWeight.w600,
                c: palettes[k]!.fg,
              ),
            ),
          ),
        ),
    ],
  );
}

Widget settingsScreen(AppState a) {
  final px = const [14.0, 16.0, 18.0, 21.0, 25.0][a.size - 1];
  return _list(gap: 12, pad: const EdgeInsets.fromLTRB(0, 12, 0, 24), [
    group(a, [
      for (final key in ['alerts', 'stats'])
        SwitchListTile(
          value: a.tog[key]!,
          onChanged: (v) => a.update(() => a.tog[key] = v),
          title: Text(
            a.s(key),
            style: fnt(a.ui.family, size: 16, c: a.t.fg, h: 1.35),
          ),
          contentPadding: const EdgeInsets.symmetric(
            horizontal: 14,
            vertical: 2,
          ),
        ),
    ]),
    sectionLabel(a, a.s('textSize'), top: 20),
    sizeButtons(a),
    Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: a.t.verse,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 6,
        children: [
          Text(
            a.s('preview'),
            style: fnt(a.ui.family, size: 13, w: FontWeight.w600, c: a.t.muted),
          ),
          dirw(
            a.ctDir,
            Text(
              a.sc('p1'),
              style: fnt(
                a.ct.family,
                size: px,
                c: a.t.fg,
                h: const [1.5, 1.7, 1.9][a.space],
              ),
            ),
          ),
        ],
      ),
    ),
    sectionLabel(a, a.s('theme'), top: 20),
    themeButtons(a),
  ]);
}

Widget aboutScreen(AppState a) => _list(
  gap: 4,
  pad: const EdgeInsets.fromLTRB(0, 8, 0, 24),
  [
    dirw(
      a.uiDir,
      Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 10,
        children: [
          Align(child: SizedBox(width: 150, height: 245, child: BookCover(a))),
          const SizedBox(height: 14),
          Text(
            a.s('compiledEdited'),
            textAlign: TextAlign.center,
            style: fnt(
              a.ui.family,
              size: 15,
              c: a.t.muted,
              h: a.lang == 'ur' ? 1.9 : 1.5,
            ),
          ),
        ],
      ),
    ),
    const SizedBox(height: 24),
    group(a, [
      for (final r in [
        (
          Icons.volunteer_activism_outlined,
          a.s('dedication'),
          chIndex('Dedication'),
        ),
        (Icons.menu_book_outlined, a.s('foreword'), chIndex('Foreword')),
        (
          Icons.library_books_outlined,
          a.s('bibliography'),
          chIndex('Bibliography'),
        ),
        (Icons.link, a.s('sources'), null),
      ])
        if (r.$3 != -1) // -1: staff removed that chapter from the book
          tile(
            a,
            onTap: () => r.$3 == null ? a.go('sources') : a.goCh(r.$3!),
            leading: _icon(a, r.$1),
            title: _title(a, r.$2, size: 16),
            trailing: _chevron(a),
          ),
    ]),
  ],
);

Widget sourcesScreen(AppState a) => dirw(
  a.uiDir,
  _list(gap: 0, pad: const EdgeInsets.fromLTRB(0, 12, 0, 24), [
    group(a, [
      for (final s in sourceSites)
        tile(
          a,
          onTap: () => openUrl(a, 'https://$s'),
          leading: _icon(a, Icons.public),
          title: Text(s, style: fnt('Lato', size: 16, c: a.t.fg)),
          trailing: Icon(Icons.open_in_new, size: 18, color: a.t.muted),
        ),
    ]),
  ]),
);

Widget contactScreen(AppState a) =>
    _list(gap: 12, pad: const EdgeInsets.fromLTRB(0, 20, 0, 24), [
      if (kWhatsAppNumber.isNotEmpty)
        pill(
          'WhatsApp',
          () => openUrl(a, 'https://wa.me/$kWhatsAppNumber'),
          bg: const Color(0xFF1F8F5F),
          fg: Colors.white,
          bw: 0,
          minH: 52,
          size: 16,
          icon: const Icon(Icons.chat, color: Colors.white, size: 20),
        ),
      if (kContactEmail.isNotEmpty)
        pill(
          a.s('email'),
          () => openUrl(a, 'mailto:$kContactEmail'),
          border: a.t.line,
          fg: a.t.primary,
          minH: 52,
          size: 16,
          font: a.ui.family,
          icon: Icon(Icons.mail_outline, color: a.t.primary, size: 20),
        ),
      const SizedBox(height: 4),
      group(a, [
        tile(
          a,
          onTap: () => a.go('ask'),
          leading: _icon(a, Icons.help_outline),
          title: _title(a, a.s('askQ'), size: 16),
          trailing: _chevron(a),
        ),
        tile(
          a,
          onTap: () => a.go('printed'),
          leading: _icon(a, Icons.local_shipping_outlined),
          title: _title(a, a.s('printed'), size: 16),
          trailing: _chevron(a),
        ),
      ]),
    ]);

Widget privacyScreen(AppState a) =>
    _list(gap: 0, pad: const EdgeInsets.fromLTRB(0, 12, 0, 24), [
      group(a, [
        for (final (k, ic) in [
          ('priv1', Icons.lock_open_outlined),
          ('priv2', Icons.mail_lock_outlined),
          ('priv3', Icons.block),
        ])
          tile(
            a,
            leading: _icon(a, ic),
            title: Text(
              a.s(k),
              style: fnt(a.ui.family, size: 15, h: 1.7, c: a.t.fg),
            ),
            pad: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            minH: 72,
          ),
      ]),
    ]);

// ------------------------------------------------------------ forms
class FormScreen extends StatefulWidget {
  final AppState a;
  const FormScreen(this.a, {super.key});
  @override
  State<FormScreen> createState() => _FormScreenState();
}

class _FormScreenState extends State<FormScreen> {
  final key = GlobalKey<FormState>();
  final ctrls = <String, TextEditingController>{};
  bool sending = false;

  TextEditingController ctrl(String k) =>
      ctrls.putIfAbsent(k, TextEditingController.new);

  @override
  void dispose() {
    for (final c in ctrls.values) {
      c.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    if (a.sent) {
      return Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(32),
          child: Column(
            spacing: 16,
            children: [
              Icon(Icons.check_circle_outline, size: 56, color: a.t.primary),
              Text(
                a.s('thanks'),
                textAlign: TextAlign.center,
                style: fnt(a.ui.family, size: 17, h: 1.7, c: a.t.fg),
              ),
              const SizedBox(height: 8),
              pill(
                a.s('done'),
                a.back,
                bg: a.t.primary,
                fg: a.t.onPrimary,
                bw: 0,
                font: a.ui.family,
                pad: const EdgeInsets.symmetric(horizontal: 40),
              ),
            ],
          ),
        ),
      );
    }
    // (label, kind, required, keyboard, api key)
    final fields = {
      'ask': [
        (a.s('name'), 's', true, TextInputType.name, 'name'),
        (a.s('language'), 'c', false, TextInputType.text, 'language'),
        (a.s('question'), 'm', true, TextInputType.multiline, 'question'),
        (a.s('phoneEmail'), 's', false, TextInputType.emailAddress, 'contact'),
      ],
      'report': [
        (a.s('comment'), 'm', true, TextInputType.multiline, 'comment'),
      ],
      'printed': [
        (a.s('name'), 's', true, TextInputType.name, 'name'),
        (a.s('address'), 'm', true, TextInputType.streetAddress, 'address'),
        (a.s('language'), 'c', false, TextInputType.text, 'language'),
        (a.s('copies'), 's', true, TextInputType.number, 'copies'),
      ],
    }[a.screen]!;
    final errC = a.theme == 'dark'
        ? const Color(0xFFF2B8B5)
        : const Color(0xFFB3261E);
    // Label sits above the field: floating outline labels clip tall scripts.
    InputDecoration deco() => InputDecoration(
      filled: true,
      fillColor: a.t.card,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: BorderSide(color: a.t.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: BorderSide(color: a.t.primary, width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: BorderSide(color: errC),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: BorderSide(color: errC, width: 1.5),
      ),
      errorStyle: fnt(a.ui.family, size: 12, c: errC),
    );
    return Form(
      key: key,
      child: ListView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: _clear(context, const EdgeInsets.symmetric(vertical: 12)),
        children: [
          if (a.screen != 'printed') ...[
            tile(
              a,
              minH: 48,
              pad: const EdgeInsets.symmetric(vertical: 4),
              leading: Icon(
                Icons.menu_book_outlined,
                size: 20,
                color: a.t.muted,
              ),
              title: dirw(
                a.ctDir,
                Text(
                  '${a.sc('chapter')} · ${a.titleOf(a.ch)}',
                  style: fnt(a.ct.family, size: 15, c: a.t.muted, h: 1.4),
                ),
              ),
            ),
            hairline(a),
            const SizedBox(height: 20),
          ],
          for (final f in fields) ...[
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Text(
                f.$1,
                style: fnt(
                  a.ui.family,
                  size: 13,
                  w: FontWeight.w600,
                  c: a.t.fg,
                  h: a.lang == 'ur' ? 1.9 : null,
                ),
              ),
            ),
            if (f.$2 == 'c')
              InputDecorator(
                decoration: deco(),
                child: Text(
                  a.ct.native,
                  style: fnt(a.ct.family, size: 16, c: a.t.fg),
                ),
              )
            else
              TextFormField(
                controller: ctrl(f.$5),
                keyboardType: f.$4,
                minLines: f.$2 == 'm' ? 4 : 1,
                maxLines: f.$2 == 'm' ? 6 : 1,
                textInputAction: f.$2 == 'm'
                    ? TextInputAction.newline
                    : TextInputAction.next,
                style: fnt(a.ui.family, size: 16, c: a.t.fg),
                cursorColor: a.t.primary,
                decoration: deco(),
                validator: (v) {
                  final t = (v ?? '').trim();
                  if (f.$3 && t.isEmpty) return a.s('required');
                  if (f.$4 == TextInputType.number &&
                      t.isNotEmpty &&
                      (int.tryParse(t) == null || int.parse(t) < 1)) {
                    return a.s('required');
                  }
                  return null;
                },
              ),
            const SizedBox(height: 16),
          ],
          pill(
            a.s('send'),
            sending
                ? null
                : () async {
                    if (!key.currentState!.validate()) return;
                    FocusScope.of(context).unfocus();
                    setState(() => sending = true);
                    final data = {
                      for (final f in fields)
                        f.$5: f.$2 == 'c' ? a.cl : ctrl(f.$5).text.trim(),
                      if (a.screen != 'printed') 'chapter': '${a.ch}',
                      'uiLang': a.lang,
                    };
                    try {
                      await a.backend.submit(a.screen, data);
                    } on ApiException {
                      if (!mounted) return;
                      setState(() => sending = false);
                      snack(a, a.s('sendFailed'));
                      return;
                    }
                    if (!mounted) return;
                    setState(() => sending = false);
                    a.update(() => a.sent = true);
                  },
            bg: a.t.primary,
            fg: a.t.onPrimary,
            bw: 0,
            minH: 52,
            size: 16,
            font: a.ui.family,
            icon: sending
                ? SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: a.t.onPrimary,
                    ),
                  )
                : null,
          ),
        ],
      ),
    );
  }
}

// ------------------------------------------------------------ audio
String mmss(num s) {
  final t = s.round();
  return '${t ~/ 60}:${(t % 60).toString().padLeft(2, '0')}';
}

Widget audioScreen(AppState a) {
  Widget skip(String t, double d) => box(
    onTap: () => a.seek(a.pos + d),
    label: t,
    border: a.t.line,
    radius: 28,
    w: 56,
    h: 56,
    align: Alignment.center,
    child: Text(
      t,
      style: fnt('Lato', size: 14, w: FontWeight.w700, c: a.t.fg),
    ),
  );
  Widget chips(List<String> labels, int cur, void Function(int) pick) => ltr(
    Row(
      spacing: 6,
      children: [
        for (var i = 0; i < labels.length; i++)
          Expanded(
            child: box(
              onTap: () => a.update(() => pick(i)),
              selected: cur == i,
              bg: cur == i ? a.t.primary : a.t.chip,
              radius: 10,
              minH: 48,
              align: Alignment.center,
              child: Text(
                labels[i],
                style: fnt(
                  'Lato',
                  size: 13,
                  w: FontWeight.w600,
                  c: cur == i ? a.t.onPrimary : a.t.fg,
                ),
              ),
            ),
          ),
      ],
    ),
  );
  final remaining = a.sleepEnd?.difference(DateTime.now());
  return ListView(
    padding: _clear(overlayContext, const EdgeInsets.symmetric(vertical: 8)),
    children: [
      Center(child: SizedBox(width: 118, height: 193, child: BookCover(a))),
      const SizedBox(height: 24),
      dirw(
        a.dirOf(a.ch),
        Text(
          a.titleOf(a.ch),
          textAlign: TextAlign.center,
          style: fnt(
            a.fontOf(a.ch),
            size: 24,
            w: FontWeight.w600,
            h: a.dirOf(a.ch) == TextDirection.rtl ? 1.9 : 1.3,
            c: a.t.fg,
          ),
        ),
      ),
      const SizedBox(height: 12),
      ltr(
        Column(
          children: [
            SliderTheme(
              data: SliderTheme.of(overlayContext).copyWith(
                trackHeight: 4,
                activeTrackColor: a.t.primary,
                inactiveTrackColor: a.t.line,
                thumbColor: a.t.primary,
              ),
              child: Slider(
                value: a.pos.clamp(0, audioSeconds.toDouble()),
                max: audioSeconds.toDouble(),
                onChanged: a.seek,
              ),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(mmss(a.pos), style: fnt('Lato', size: 12, c: a.t.muted)),
                  Text(
                    mmss(audioSeconds),
                    style: fnt('Lato', size: 12, c: a.t.muted),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      const SizedBox(height: 12),
      ltr(
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: 22,
          children: [
            skip('−15', -15),
            IconButton.filled(
              onPressed: a.togglePlay,
              tooltip: a.playing ? 'Pause' : 'Play',
              style: IconButton.styleFrom(
                backgroundColor: a.t.primary,
                foregroundColor: a.t.onPrimary,
                fixedSize: const Size(76, 76),
              ),
              icon: Icon(a.playing ? Icons.pause : Icons.play_arrow, size: 38),
            ),
            skip('+15', 15),
          ],
        ),
      ),
      const SizedBox(height: 28),
      sectionLabel(a, a.s('speed')),
      const SizedBox(height: 8),
      chips(
        ['0.75x', '1x', '1.25x', '1.5x', '2x'],
        a.speed,
        (i) => a.speed = i,
      ),
      const SizedBox(height: 20),
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(child: sectionLabel(a, a.s('sleep'))),
          if (remaining != null && !remaining.isNegative)
            ltr(
              Text(
                '${a.s('stopsIn')} ${mmss(remaining.inSeconds)}',
                style: fnt(a.ui.family, size: 12, c: a.t.muted),
              ),
            ),
        ],
      ),
      const SizedBox(height: 8),
      chips(['—', '15', '30', '60'], a.sleep, a.setSleep),
      const SizedBox(height: 28),
      pill(
        '${a.s('download')} · ${a.s('audio')}',
        () => a.go('downloads'),
        border: a.t.line,
        fg: a.t.primary,
        font: a.ui.family,
        icon: Icon(Icons.download_outlined, size: 18, color: a.t.primary),
      ),
    ],
  );
}
