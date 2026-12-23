import 'dart:math' show max;

import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import 'backend.dart';
import 'config.dart';
import 'data.dart';
import 'flip.dart';
import 'pages.dart';
import 'state.dart';
import 'widgets.dart';

const _pad = EdgeInsets.fromLTRB(0, 8, 0, 24);

Widget _list(List<Widget> children, {EdgeInsets pad = _pad, double gap = 12}) =>
    ListView.separated(
      padding: pad,
      itemCount: children.length,
      separatorBuilder: (_, _) => SizedBox(height: gap),
      itemBuilder: (_, i) => children[i],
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

/// A flat list row: leading widget, title (+ optional subtitle), trailing widget.
/// Rows sit in a [group] separated by hairlines rather than each in its own card.
Widget tile(
  AppState a, {
  Widget? leading,
  required Widget title,
  Widget? subtitle,
  Widget? trailing,
  VoidCallback? onTap,
  double minH = 56,
  EdgeInsetsGeometry? pad,
  Color? bg,
}) => box(
  onTap: onTap,
  bg: bg,
  radius: 10,
  minH: minH,
  pad: pad ?? const EdgeInsets.symmetric(horizontal: 4, vertical: 12),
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

Widget _icon(AppState a, IconData i) => Icon(i, size: 22, color: a.t.primary);

Widget _chevron(AppState a) => chev(a, Icons.chevron_right, color: a.t.muted);

// ------------------------------------------------------------ language picker
Widget langScreen(AppState a) {
  final device = deviceLangCode();
  return ListView(
    padding: const EdgeInsets.only(top: 8, bottom: 8),
    children: [
      Center(child: BookTitle(a, color: a.t.fg, width: 230)),
      const SizedBox(height: 10),
      dirw(
        a.uiDir,
        Text(
          a.s('noAds'),
          textAlign: TextAlign.center,
          style: fnt(a.ui.family, size: 14, c: a.t.muted, h: 1.6),
        ),
      ),
      const SizedBox(height: 44),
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
              minH: 62,
              pad: const EdgeInsets.symmetric(horizontal: 4),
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
                  Icon(Icons.arrow_forward, size: 18, color: a.t.fg),
                ],
              ),
            ),
          ),
      ]),
    ],
  );
}

// ------------------------------------------------------------ page margins + nav
/// Top margin of the tab pages: only the language switch.
List<Widget> tabStrip(AppState a) => [
  const Spacer(),
  Semantics(
    button: true,
    label: a.s('language'),
    child: TextButton.icon(
      onPressed: () => a.go('langset'),
      style: TextButton.styleFrom(
        foregroundColor: a.t.muted,
        minimumSize: const Size(48, 44),
        padding: const EdgeInsets.symmetric(horizontal: 12),
      ),
      icon: const Icon(Icons.language, size: 18),
      label: Text(
        a.ui.short,
        style: fnt(a.ui.family, size: 13, w: FontWeight.w700, h: 1.2),
      ),
    ),
  ),
];

/// Top margin of every other page: the way back.
List<Widget> backStrip(AppState a, [List<Widget> more = const []]) => [
  iconBtn(
    Icons.arrow_back,
    a.back,
    tip: a.s('back'),
    color: a.t.muted,
    size: 20,
    // arrow_back already points the right way in right-to-left layouts
  ),
  const Spacer(),
  ...more,
];

/// The tab bar: a rounded brown bar floating above the foot of the page.
Widget bottomNav(AppState a) {
  const icons = [
    (Icons.auto_stories_outlined, Icons.auto_stories),
    (Icons.list_alt_outlined, Icons.list_alt),
    (Icons.search, Icons.search),
    (Icons.bookmark_border, Icons.bookmark),
    (Icons.menu, Icons.menu),
  ];
  return Builder(
    builder: (context) => Container(
      margin: EdgeInsets.fromLTRB(
        14,
        8,
        14,
        max(12, MediaQuery.viewPaddingOf(context).bottom),
      ),
      decoration: BoxDecoration(
        color: a.t.panel,
        borderRadius: BorderRadius.circular(26),
        boxShadow: const [
          BoxShadow(
            color: Color(0x3D2A1608),
            blurRadius: 18,
            offset: Offset(0, 6),
          ),
        ],
      ),
      padding: const EdgeInsets.symmetric(horizontal: 8),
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
          indicatorColor: tan,
          labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
          destinations: [
            for (final (i, (icon, selected)) in icons.indexed)
              NavigationDestination(
                icon: Icon(icon, size: 22, color: creamMuted),
                selectedIcon: Icon(selected, size: 22, color: brown),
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

/// First tab: the title page.
class HomeView extends StatelessWidget {
  final AppState a;
  const HomeView(this.a, {super.key});

  @override
  Widget build(BuildContext context) => bookPage(
    a,
    PageSize.of(context),
    top: tabStrip(a),
    body: titlePage(a, action: _start(a)),
    nav: bottomNav(a),
    recto: true,
  );

  /// Start or continue reading, in the outline of the book's header capsule.
  Widget _start(AppState a) => Column(
    spacing: 8,
    children: [
      pill(
        a.started ? a.s('cont') : a.s('start'),
        () => a.goCh(a.started ? a.ch : max(0, chIndex('Who is God?'))),
        fg: a.t.fg,
        border: a.t.fg,
        bw: 1.4,
        radius: 24,
        size: 16,
        w: FontWeight.w700,
        font: a.ui.family,
        pad: const EdgeInsets.symmetric(horizontal: 28),
      ),
      if (a.started)
        dirw(
          a.dirOf(a.ch),
          Text(
            a.titleOf(a.ch),
            textAlign: TextAlign.center,
            style: fnt(a.fontOf(a.ch), size: 14, c: a.t.muted, h: 1.5),
          ),
        ),
    ],
  );
}

// ------------------------------------------------------------ contents
/// Contents, where the app starts: a tile for every chapter, with its page number.
class ContentsView extends StatelessWidget {
  final AppState a;
  const ContentsView(this.a, {super.key});

  @override
  Widget build(BuildContext context) {
    final layout = BookLayout.of(context, a);
    return bookPage(
      a,
      PageSize.of(context),
      top: tabStrip(a),
      head: runningHead(a, a.s('contents'), heading: true),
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

  Widget _heading(String part) => Padding(
    padding: const EdgeInsets.fromLTRB(4, 14, 4, 10),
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
  );

  Widget _tile(int i, BookLayout layout) {
    final num = a.numOf(i);
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: dirw(
        a.ctDir,
        Material(
          color: a.t.card,
          clipBehavior: Clip.antiAlias,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: BorderSide(color: a.t.line),
          ),
          child: ListTile(
            onTap: () => a.goCh(i),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12),
            horizontalTitleGap: 12,
            leading: Container(
              width: 38,
              height: 38,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: a.t.chip,
                borderRadius: BorderRadius.circular(11),
              ),
              child: num.isEmpty
                  ? Icon(Icons.article_outlined, size: 19, color: a.t.primary)
                  : Text(
                      num,
                      style: fnt(
                        'Lato',
                        size: 15,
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
            trailing: Text(
              '${a.isMissing(i) ? 'EN  ' : ''}${layout.number(i, 0) ?? ''}',
              style: fnt('Lato', size: 14, c: a.t.muted),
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
      radius: 10,
      minH: 48,
      pad: const EdgeInsets.symmetric(horizontal: 16),
      align: Alignment.center,
      // isolate keeps "112:1–4" from reversing in right-to-left layouts
      child: Text(
        '\u2068$t\u2069',
        style: fnt(family ?? 'Lato', size: 14, c: a.t.fg),
      ),
    );
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(0, 8, 0, 8),
          child: box(
            bg: a.t.chip,
            radius: 12,
            minH: 52,
            pad: const EdgeInsetsDirectional.only(start: 16, end: 4),
            child: Row(
              spacing: 10,
              children: [
                Icon(Icons.search, size: 22, color: a.t.muted),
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
                      hintText: a.s('search'),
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
        ),
        Expanded(
          child: ListView(
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            padding: const EdgeInsets.fromLTRB(0, 4, 0, 24),
            children: [
              if (q.isEmpty) ...[
                Text(
                  a.s('searchHint'),
                  style: fnt(a.ui.family, size: 15, c: a.t.muted, h: 1.6),
                ),
                const SizedBox(height: 20),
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
                dirw(
                  a.uiDir,
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      chip('2:256'),
                      chip('112:1–4'),
                      chip(a.sc('chipZakat'), a.ct.family),
                      chip(a.sc('chipJesus'), a.ct.family),
                    ],
                  ),
                ),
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
                        horizontal: 4,
                        vertical: 14,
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
      ],
    );
  }
}

// ------------------------------------------------------------ library
Widget libraryScreen(AppState a) {
  const tabs = ['bm', 'hl', 'nt'];
  final hl = a.annots.where((x) => x.kind == 'h').toList().reversed.toList();
  final nt = a.annots.where((x) => x.kind == 'n').toList().reversed.toList();
  final counts = {'bm': a.marks.length, 'hl': hl.length, 'nt': nt.length};
  final labels = {
    'bm': a.s('bookmarks'),
    'hl': a.s('highlights'),
    'nt': a.s('notes'),
  };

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
      color: const Color(0xFFB3261E),
      child: const Icon(Icons.delete_outline, color: Colors.white),
    ),
    onDismissed: (_) {
      onDelete();
      snack(a, a.s('removed'), action: a.s('undo'), onAction: onUndo);
    },
    child: child,
  );

  final rows = <Widget>[];
  if (a.libTab == 'bm') {
    for (final i in a.marks.reversed) {
      rows.add(
        swipe(
          'bm$i',
          tile(
            a,
            onTap: () => a.goCh(i),
            title: _chapterTitle(a, i, size: 17, w: FontWeight.w500),
            subtitle: _sub(
              a,
              '${a.sc('chapter')}${a.numOf(i).isEmpty ? '' : ' \u2066${a.numOf(i)}\u2069'} · \u2066${((a.progress[i] ?? 0) * 100).round()}%\u2069 ${a.s('read')}',
            ),
            trailing: Icon(Icons.bookmark, color: a.t.accent),
          ),
          () => a.update(() => a.marks.remove(i)),
          () => a.update(() => a.marks.add(i)),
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
            radius: 10,
            pad: const EdgeInsets.symmetric(horizontal: 4, vertical: 14),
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

  return Column(
    children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(0, 8, 0, 4),
        child: SizedBox(
          width: double.infinity,
          child: SegmentedButton<String>(
            showSelectedIcon: false,
            segments: [
              for (final k in tabs)
                ButtonSegment(
                  value: k,
                  label: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      '${labels[k]}${counts[k]! > 0 ? ' ${counts[k]}' : ''}',
                      maxLines: 1,
                      style: fnt(a.ui.family, size: 13, w: FontWeight.w600),
                    ),
                  ),
                ),
            ],
            selected: {a.libTab},
            onSelectionChanged: (v) => a.update(() => a.libTab = v.first),
          ),
        ),
      ),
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
                padding: const EdgeInsets.fromLTRB(0, 8, 0, 12),
                itemCount: rows.length,
                separatorBuilder: (_, _) => hairline(a),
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
}

// ------------------------------------------------------------ menu & sub pages
Widget menuScreen(AppState a) {
  final groups = <List<(IconData, String, String, VoidCallback)>>[
    [
      (Icons.language, a.s('language'), a.ui.native, () => a.go('langset')),
      (Icons.download_outlined, a.s('downloads'), '', () => a.go('downloads')),
      (Icons.tune, a.s('settings'), '', () => a.go('settings')),
    ],
    [
      (Icons.info_outline, a.s('about'), '', () => a.go('about')),
      (Icons.link, a.s('sources'), '', () => a.go('sources')),
      (Icons.mail_outline, a.s('contact'), '', () => a.go('contact')),
      (
        Icons.local_shipping_outlined,
        a.s('printed'),
        '',
        () => a.go('printed'),
      ),
      (Icons.shield_outlined, a.s('privacy'), '', () => a.go('privacy')),
    ],
    [
      (
        Icons.ios_share,
        a.s('shareApp'),
        '',
        () => shareText(
          a,
          '${a.s('appName')}${kWebsite.isEmpty ? '' : '\n$kWebsite'}',
        ),
      ),
    ],
  ];
  return _list(gap: 28, [
    for (final g in groups)
      group(a, indent: 42, [
        for (final it in g)
          tile(
            a,
            onTap: it.$4,
            leading: _icon(a, it.$1),
            title: Text(
              it.$2,
              style: fnt(a.ui.family, size: 16, c: a.t.fg, h: 1.35),
            ),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: 8,
              children: [
                if (it.$3.isNotEmpty)
                  Text(it.$3, style: fnt(a.ui.family, size: 15, c: a.t.muted)),
                _chevron(a),
              ],
            ),
          ),
      ]),
    Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: Text(
        a.s('noAds'),
        textAlign: TextAlign.center,
        style: fnt(a.ui.family, size: 13, c: a.t.muted, h: 1.6),
      ),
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
            minH: 60,
            pad: const EdgeInsets.symmetric(horizontal: 4, vertical: 6),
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
                if (cur == l.code)
                  Icon(Icons.check_circle, color: a.t.primary)
                else
                  Icon(Icons.radio_button_unchecked, color: a.t.line),
              ],
            ),
          ),
        ),
    ]);

Widget langsetScreen(AppState a) =>
    _list(gap: 4, pad: const EdgeInsets.fromLTRB(0, 20, 0, 24), [
      sectionLabel(a, a.s('uiLang')),
      _langOptions(a, a.lang, (c) => a.update(() => a.lang = c)),
      sectionLabel(a, a.s('contentLang'), top: 28),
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
      pad: const EdgeInsetsDirectional.fromSTEB(4, 8, 0, 8),
      minH: 76,
    );
  }

  return _list(gap: 4, pad: const EdgeInsets.fromLTRB(0, 20, 0, 24), [
    sectionLabel(a, a.s('contents')),
    group(a, indent: 42, [
      for (final l in langs) item(l, a.s('contents'), a.dl, 'dl'),
    ]),
    sectionLabel(a, a.s('audio'), top: 28),
    group(a, indent: 42, [
      for (final l in langs) item(l, a.s('audio'), a.dla, 'dla'),
    ]),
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
            horizontal: 4,
            vertical: 4,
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
  pad: const EdgeInsets.fromLTRB(0, 28, 0, 24),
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
    group(a, indent: 42, [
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
    group(a, indent: 42, [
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
      group(a, indent: 42, [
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
      group(a, indent: 42, [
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
            pad: const EdgeInsets.symmetric(horizontal: 4, vertical: 16),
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
      fillColor: a.t.chip,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 16),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: BorderSide.none,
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
        padding: const EdgeInsets.symmetric(vertical: 12),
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
    padding: const EdgeInsets.symmetric(vertical: 8),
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
          sectionLabel(a, a.s('sleep')),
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
