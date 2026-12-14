import 'dart:math' show max;

import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import 'backend.dart';
import 'config.dart';
import 'data.dart';
import 'state.dart';
import 'widgets.dart';

const _pad = EdgeInsets.fromLTRB(20, 8, 20, 24);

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

/// A list row: leading widget, title (+ optional subtitle), trailing widget.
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
  bg: bg ?? a.t.card,
  border: a.t.line,
  minH: minH,
  pad: pad ?? const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
  align: AlignmentDirectional.centerStart,
  child: Row(
    spacing: 14,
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

Widget _iconBubble(AppState a, IconData i, {Color? bg, Color? fg}) => Container(
  width: 40,
  height: 40,
  decoration: BoxDecoration(color: bg ?? a.t.chip, shape: BoxShape.circle),
  child: Icon(i, size: 20, color: fg ?? a.t.primary),
);

// ------------------------------------------------------------ language picker
Widget langScreen(AppState a) {
  final device = deviceLangCode();
  return Container(
    color: plum,
    child: ListView(
      padding: const EdgeInsets.fromLTRB(28, 40, 28, 28),
      children: [
        Center(child: logo(72, cross: true, dot: 6)),
        const SizedBox(height: 12),
        Center(
          child: dirw(
            a.uiDir,
            Text(
              a.s('appName'),
              style: fnt(
                a.lang == 'en' ? 'Fraunces' : a.ui.family,
                size: 34,
                w: FontWeight.w700,
                c: blush,
                ls: -0.5,
              ),
            ),
          ),
        ),
        const SizedBox(height: 10),
        Text(
          a.s('noAds'),
          textAlign: TextAlign.center,
          style: fnt(a.ui.family, size: 14, c: sand, h: 1.6),
        ),
        const SizedBox(height: 24),
        ltr(
          Text(
            'Choose your language · ഭാഷ തിരഞ്ഞെടുക്കുക · अपनी भाषा चुनें · اپنی زبان منتخب کریں',
            textAlign: TextAlign.center,
            style: fnt(
              'DM Sans',
              size: 13,
              w: FontWeight.w700,
              c: rose,
              h: 1.6,
            ),
          ),
        ),
        const SizedBox(height: 16),
        for (final l in langs) ...[
          dirw(
            l.rtl ? TextDirection.rtl : TextDirection.ltr,
            box(
              onTap: () => a.chooseLang(l.code),
              label: l.native,
              bg: Colors.white.withValues(alpha: 0.07),
              border: blush.withValues(alpha: 0.25),
              bw: 2,
              radius: 16,
              minH: 64,
              pad: const EdgeInsets.symmetric(horizontal: 20),
              align: AlignmentDirectional.centerStart,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Flexible(
                    child: Text(
                      l.native,
                      style: fnt(l.family, size: l.size, c: blush),
                    ),
                  ),
                  if (l.code == device)
                    ltr(
                      Text(
                        'Device language',
                        style: fnt('DM Sans', size: 12, c: sand),
                      ),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
        ],
        const SizedBox(height: 8),
        ltr(
          Text(
            'Device language is preselected when supported.\nFonts are bundled, so every language works offline.',
            textAlign: TextAlign.center,
            style: fnt('DM Sans', size: 12, c: sand, h: 1.6),
          ),
        ),
      ],
    ),
  );
}

// ------------------------------------------------------------ headers + nav
Widget tabHeader(AppState a) => Padding(
  padding: const EdgeInsets.fromLTRB(20, 8, 12, 4),
  child: Row(
    children: [
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            dirw(
              a.uiDir,
              FittedBox(
                fit: BoxFit.scaleDown,
                alignment: AlignmentDirectional.centerStart,
                child: Text(
                  a.s('appName'),
                  maxLines: 1,
                  style: fnt(
                    a.lang == 'en' ? 'Fraunces' : a.ui.family,
                    size: 20,
                    w: FontWeight.w700,
                    c: a.t.primary,
                    h: a.lang == 'ur' ? 1.9 : null,
                  ),
                ),
              ),
            ),
            Text(
              a.s(a.screen),
              style: fnt(
                a.ui.family,
                size: 13,
                c: a.t.muted,
                h: a.lang == 'ur' ? 1.9 : 1.4,
              ),
            ),
          ],
        ),
      ),
      const SizedBox(width: 14),
      box(
        onTap: () => a.go('langset'),
        label: a.s('language'),
        bg: a.t.card,
        border: a.t.line,
        radius: 24,
        minH: 48,
        pad: const EdgeInsets.symmetric(horizontal: 14),
        align: Alignment.center,
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 6,
          children: [
            Icon(Icons.language, size: 18, color: a.t.fg),
            Text(
              a.ui.short,
              style: fnt(a.ui.family, size: 14, w: FontWeight.w700, c: a.t.fg),
            ),
          ],
        ),
      ),
    ],
  ),
);

Widget subHeader(AppState a) => Container(
  padding: const EdgeInsetsDirectional.fromSTEB(4, 4, 16, 4),
  decoration: BoxDecoration(
    border: Border(bottom: BorderSide(color: a.t.line)),
  ),
  child: Row(
    spacing: 4,
    children: [
      iconBtn(
        Icons.arrow_back,
        a.back,
        tip: a.s('back'),
        color: a.t.fg,
        flip: true,
        a: a,
      ),
      Expanded(
        child: Text(
          a.s(AppState.subs[a.screen] ?? 'menu'),
          style: fnt(
            a.ui.family,
            size: 18,
            w: FontWeight.w700,
            c: a.t.fg,
            h: 1.4,
          ),
        ),
      ),
    ],
  ),
);

Widget bottomNav(AppState a) {
  const icons = [
    Icons.home_outlined,
    Icons.menu_book_outlined,
    Icons.search,
    Icons.bookmarks_outlined,
    Icons.menu,
  ];
  const sel = [
    Icons.home,
    Icons.menu_book,
    Icons.search,
    Icons.bookmarks,
    Icons.menu,
  ];
  return NavigationBar(
    selectedIndex: AppState.tabs.indexOf(a.screen).clamp(0, 4),
    onDestinationSelected: (i) => a.go(AppState.tabs[i]),
    height: 72,
    backgroundColor: a.t.card,
    surfaceTintColor: Colors.transparent,
    indicatorColor: a.t.chip,
    labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
    destinations: [
      for (var i = 0; i < 5; i++)
        NavigationDestination(
          icon: Icon(icons[i], color: a.t.muted),
          selectedIcon: Icon(sel[i], color: a.t.primary),
          label: a.s(AppState.tabs[i]),
          tooltip: a.s(AppState.tabs[i]),
        ),
    ],
  );
}

// ------------------------------------------------------------ chapter helpers
Widget _chapterTitle(
  AppState a,
  int i, {
  double size = 15,
  FontWeight w = FontWeight.w400,
}) => _title(
  a,
  a.titleOf(i),
  size: size,
  w: w,
  font: a.fontOf(i),
  dir: a.dirOf(i),
);

Widget _numBubble(AppState a, int i) {
  final n = a.numOf(i);
  final done = (a.progress[i] ?? 0) >= 0.95;
  return Container(
    width: 36,
    height: 36,
    alignment: Alignment.center,
    decoration: BoxDecoration(
      color: done ? a.t.primary : a.t.chip,
      shape: BoxShape.circle,
    ),
    child: done
        ? Icon(Icons.check, size: 18, color: a.t.onPrimary)
        : n.isEmpty
        ? Icon(Icons.article_outlined, size: 18, color: a.t.primary)
        : Text(
            n,
            style: fnt('DM Sans', size: 14, w: FontWeight.w700, c: a.t.primary),
          ),
  );
}

Widget _chapterTile(AppState a, int i, {bool showProgress = true}) {
  final p = a.progress[i] ?? 0;
  return box(
    onTap: () => a.goCh(i),
    bg: a.t.card,
    border: a.t.line,
    minH: 64,
    pad: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
    align: AlignmentDirectional.centerStart,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 8,
      children: [
        Row(
          spacing: 12,
          children: [
            _numBubble(a, i),
            Expanded(child: _chapterTitle(a, i)),
            if (a.isMissing(i))
              box(
                bg: noteBg,
                radius: 10,
                pad: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                child: Text(
                  'EN',
                  style: fnt(
                    'DM Sans',
                    size: 12,
                    w: FontWeight.w700,
                    c: noteFg,
                  ),
                ),
              ),
            chev(a, Icons.chevron_right, color: a.t.muted),
          ],
        ),
        if (showProgress && p > 0.01 && p < 0.95)
          ClipRRect(
            borderRadius: BorderRadius.circular(2),
            child: LinearProgressIndicator(
              value: p,
              minHeight: 4,
              backgroundColor: a.t.line,
              color: a.t.primary,
            ),
          ),
      ],
    ),
  );
}

// ------------------------------------------------------------ home
Widget homeScreen(AppState a) {
  const verse = 'قُلْ هُوَ ٱللَّهُ أَحَدٌ';
  final pct = ((a.progress[a.ch] ?? 0) * 100).round();
  return _list(gap: 18, [
    Container(
      clipBehavior: Clip.antiAlias,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: plum,
        borderRadius: BorderRadius.circular(22),
      ),
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          PositionedDirectional(
            end: -52,
            top: -52,
            child: Opacity(
              opacity: 0.35,
              child: logo(150, stroke: 1.5, ring: 14),
            ),
          ),
          ltr(
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 14,
              children: [
                Padding(
                  // keeps the label off the compass art
                  padding: EdgeInsets.only(right: a.lang == 'ur' ? 0 : 70),
                  child: Text(
                    a.s('freeBooklet'),
                    style: fnt(
                      a.ui.family,
                      size: 12,
                      w: FontWeight.w700,
                      c: rose,
                      ls: 1.5,
                    ),
                  ),
                ),
                Text(
                  a.lang == 'en' ? 'READ\nyour GOD' : a.s('appName'),
                  style: fnt(
                    a.lang == 'en' ? 'Fraunces' : a.ui.family,
                    size: 30,
                    w: FontWeight.w700,
                    c: blush,
                    h: a.lang == 'ur' ? 1.9 : 1.1,
                  ),
                ),
                Text(
                  a.s('compiledBy'),
                  style: fnt(
                    a.ui.family,
                    size: 13,
                    c: sand,
                    h: a.lang == 'ur' ? 1.9 : null,
                  ),
                ),
                pill(
                  a.started ? a.s('cont') : a.s('start'),
                  () =>
                      a.goCh(a.started ? a.ch : max(0, chIndex('Who is God?'))),
                  bg: rose,
                  fg: const Color(0xFF2A1C2A),
                  bw: 0,
                  size: 16,
                  font: a.ui.family,
                  pad: const EdgeInsets.symmetric(horizontal: 24),
                  icon: const Icon(
                    Icons.menu_book,
                    size: 20,
                    color: Color(0xFF2A1C2A),
                  ),
                ),
                if (a.started)
                  dirw(
                    a.ctDir,
                    Text(
                      '${a.titleOf(a.ch)}${pct > 0 ? ' · \u2066$pct%\u2069 ${a.s('read')}' : ''}',
                      style: fnt(a.fontOf(a.ch), size: 13, c: sand, h: 1.5),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    ),
    box(
      bg: a.t.card,
      border: a.t.line,
      radius: 18,
      pad: const EdgeInsets.fromLTRB(18, 14, 8, 14),
      child: Column(
        spacing: 6,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  a.s('votd'),
                  style: fnt(
                    a.ui.family,
                    size: 12,
                    w: FontWeight.w700,
                    c: a.t.accent,
                    ls: 1,
                  ),
                ),
              ),
              iconBtn(
                Icons.copy_outlined,
                () => copyText(a, '$verse\n${a.s('quran')} 112:1'),
                tip: a.s('copy'),
                size: 20,
                color: a.t.muted,
              ),
              iconBtn(
                Icons.share_outlined,
                () => shareText(
                  a,
                  '$verse\n${a.s('quran')} 112:1\n${a.s('appName')}',
                ),
                tip: a.s('share'),
                size: 20,
                color: a.t.muted,
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsetsDirectional.only(end: 10),
            child: dirw(
              TextDirection.rtl,
              Text(
                verse,
                textAlign: TextAlign.center,
                style: fnt('Amiri', size: 28, h: 1.8, c: a.t.fg),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsetsDirectional.only(end: 10),
            child: Text(
              '${a.s('quran')} 112:1',
              style: fnt(a.ui.family, size: 13, c: a.t.muted),
            ),
          ),
        ],
      ),
    ),
    Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 10,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.baseline,
          textBaseline: TextBaseline.alphabetic,
          children: [
            Text(
              a.s('contents'),
              style: fnt(a.ui.family, size: 18, w: FontWeight.w700, c: a.t.fg),
            ),
            TextButton(
              onPressed: () => a.go('contents'),
              child: Text(
                a.s('seeAll'),
                style: fnt(
                  a.ui.family,
                  size: 14,
                  w: FontWeight.w700,
                  c: a.t.primary,
                ),
              ),
            ),
          ],
        ),
        for (final i in [3, 4, 5]) _chapterTile(a, i),
      ],
    ),
    Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 10,
      children: [
        Text(
          a.s('questions'),
          style: fnt(a.ui.family, size: 18, w: FontWeight.w700, c: a.t.fg),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final i in [29, 23, 28, 35])
              box(
                onTap: () => a.goCh(i),
                bg: a.t.chip,
                border: a.t.line,
                radius: 24,
                minH: 48,
                pad: const EdgeInsets.symmetric(horizontal: 16),
                align: Alignment.center,
                child: _chapterTitle(a, i, size: 14),
              ),
          ],
        ),
      ],
    ),
  ]);
}

// ------------------------------------------------------------ contents
Widget contentsScreen(AppState a) {
  final items = <Object>[]; // String = part label, int = chapter index
  if (a.tab == 'toc') {
    var last = '';
    for (var i = 0; i < chapters.length; i++) {
      if (chapters[i][0] != last) {
        last = chapters[i][0];
        items.add(last);
      }
      items.add(i);
    }
  } else {
    for (var i = 0; i < chapters.length; i++) {
      if (chapters[i][0] == 'pQA') items.add(i);
    }
  }
  return Column(
    children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 4),
        child: SizedBox(
          width: double.infinity,
          child: SegmentedButton<String>(
            showSelectedIcon: false,
            segments: [
              ButtonSegment(
                value: 'toc',
                label: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    a.s('contents'),
                    maxLines: 1,
                    style: fnt(a.ui.family, size: 14, w: FontWeight.w700),
                  ),
                ),
              ),
              ButtonSegment(
                value: 'q',
                label: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    a.s('questions'),
                    maxLines: 1,
                    style: fnt(a.ui.family, size: 14, w: FontWeight.w700),
                  ),
                ),
              ),
            ],
            selected: {a.tab},
            onSelectionChanged: (v) => a.update(() => a.tab = v.first),
          ),
        ),
      ),
      Expanded(
        child: ListView.builder(
          key: PageStorageKey('toc-${a.tab}'),
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
          itemCount: items.length,
          itemBuilder: (_, k) {
            final it = items[k];
            if (it is String) {
              final n = chapters.where((c) => c[0] == it).length;
              return Padding(
                padding: EdgeInsets.only(top: k == 0 ? 4 : 18, bottom: 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Expanded(
                      child: Text(
                        a.sc(it),
                        style: fnt(
                          a.ui.family,
                          size: 12,
                          w: FontWeight.w700,
                          c: a.t.accent,
                          ls: 1,
                        ),
                      ),
                    ),
                    Text(
                      '$n ${a.s('chaptersCount')}',
                      style: fnt(a.ui.family, size: 12, c: a.t.muted),
                    ),
                  ],
                ),
              );
            }
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: _chapterTile(a, it as int),
            );
          },
        ),
      ),
    ],
  );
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
  List<({int ch, int count, String snip})> hits(String q) {
    final a = widget.a;
    if (q.isEmpty) return [];
    final out = <({int ch, int count, String snip})>[];
    for (var i = 0; i < chapters.length; i++) {
      final inTitle =
          chapters[i][1].toLowerCase().contains(q) ||
          chapters[i][a.ci + 1].toLowerCase().contains(q);
      var count = 0;
      var snip = '';
      for (final b in book[i].blocksFor(a.isMissing(i) ? 0 : a.ci)) {
        final lo = b.x.toLowerCase();
        final ref = b.r.toLowerCase();
        var at = lo.indexOf(q);
        if (at < 0 && ref.isNotEmpty && ref.contains(q)) at = 0;
        if (at < 0) continue;
        for (var k = at; k >= 0; k = lo.indexOf(q, k + q.length)) {
          count++;
        }
        if (snip.isEmpty) {
          final from = (at - 45).clamp(0, lo.length);
          final to = (at + q.length + 80).clamp(0, lo.length);
          snip =
              '${from > 0 ? '…' : ''}${b.x.substring(from, to)}${to < lo.length ? '…' : ''}';
        }
      }
      if (inTitle || count > 0) out.add((ch: i, count: count, snip: snip));
    }
    return out;
  }

  Widget snippet(AppState a, String snip, String q) {
    final base = fnt('DM Sans', size: 13, c: a.t.muted, h: 1.5);
    final at = snip.toLowerCase().indexOf(q);
    if (at < 0)
      return Text(
        snip,
        maxLines: 3,
        overflow: TextOverflow.ellipsis,
        style: base,
      );
    return Text.rich(
      TextSpan(
        style: base,
        children: [
          TextSpan(text: snip.substring(0, at)),
          TextSpan(
            text: snip.substring(at, at + q.length),
            style: const TextStyle(
              backgroundColor: noteBg,
              color: noteFg,
              fontWeight: FontWeight.w700,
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
    final base = fnt(a.fontOf(i), size: 15, c: a.t.fg, h: 1.35);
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
              style: const TextStyle(
                backgroundColor: noteBg,
                color: noteFg,
                fontWeight: FontWeight.w700,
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
      radius: 24,
      minH: 48,
      pad: const EdgeInsets.symmetric(horizontal: 16),
      align: Alignment.center,
      // isolate keeps "112:1–4" from reversing in right-to-left layouts
      child: Text(
        '\u2068$t\u2069',
        style: fnt(family ?? 'DM Sans', size: 14, c: a.t.fg),
      ),
    );
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 8),
          child: box(
            bg: a.t.card,
            border: a.t.primary,
            bw: 2,
            radius: 28,
            minH: 56,
            pad: const EdgeInsetsDirectional.only(start: 16, end: 4),
            child: Row(
              spacing: 10,
              children: [
                Icon(Icons.search, size: 22, color: a.t.primary),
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
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
            children: [
              if (q.isEmpty) ...[
                Text(
                  a.s('searchHint'),
                  style: fnt(a.ui.family, size: 14, c: a.t.muted, h: 1.6),
                ),
                const SizedBox(height: 16),
                if (a.recents.isNotEmpty) ...[
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        a.s('recent'),
                        style: fnt(
                          a.ui.family,
                          size: 12,
                          w: FontWeight.w700,
                          c: a.t.accent,
                          ls: 1,
                        ),
                      ),
                      TextButton(
                        onPressed: () => a.update(() => a.recents = []),
                        child: Text(
                          a.s('clear'),
                          style: fnt(
                            a.ui.family,
                            size: 13,
                            w: FontWeight.w700,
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
                  const SizedBox(height: 12),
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
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Text(
                    '${a.s('results')} · ${res.length}',
                    style: fnt(
                      a.ui.family,
                      size: 12,
                      w: FontWeight.w700,
                      c: a.t.accent,
                      ls: 1,
                    ),
                  ),
                ),
                for (final h in res.take(40))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: tile(
                      a,
                      onTap: () {
                        a.rememberSearch(a.q);
                        focus.unfocus();
                        a.goCh(h.ch);
                      },
                      leading: _numBubble(a, h.ch),
                      title: highlighted(a, h.ch, q),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 2,
                        children: [
                          _sub(a, a.sc(chapters[h.ch][0])),
                          if (h.snip.isNotEmpty) snippet(a, h.snip, q),
                        ],
                      ),
                      trailing: chev(a, Icons.chevron_right, color: a.t.muted),
                    ),
                  ),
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
      decoration: BoxDecoration(
        color: const Color(0xFFB3261E),
        borderRadius: BorderRadius.circular(14),
      ),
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
            leading: _numBubble(a, i),
            title: _chapterTitle(a, i, w: FontWeight.w700),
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
            onTap: () => a.goCh(x.ch),
            bg: a.t.card,
            border: a.t.line,
            radius: 16,
            pad: const EdgeInsets.fromLTRB(16, 12, 16, 12),
            child: IntrinsicHeight(
              child: Row(
                spacing: 12,
                children: [
                  Container(
                    width: 5,
                    decoration: BoxDecoration(
                      color: hlColors[x.color],
                      borderRadius: BorderRadius.circular(3),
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
                            w: FontWeight.w700,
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
                              color: a.t.accent,
                            ),
                            Expanded(
                              child: Text(
                                a.titleOf(x.ch),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: fnt(
                                  a.fontOf(x.ch),
                                  size: 12,
                                  w: FontWeight.w700,
                                  c: a.t.accent,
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
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 4),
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
                      style: fnt(a.ui.family, size: 13, w: FontWeight.w700),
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
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                itemCount: rows.length,
                separatorBuilder: (_, _) => const SizedBox(height: 10),
                itemBuilder: (_, i) => rows[i],
              ),
      ),
      if (canExport)
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 4, 20, 12),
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
              border: a.t.primary,
              fg: a.t.primary,
              font: a.ui.family,
              size: 14,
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
  return _list(gap: 16, [
    for (final g in groups)
      box(
        bg: a.t.card,
        border: a.t.line,
        radius: 16,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: Column(
            children: [
              for (var k = 0; k < g.length; k++) ...[
                if (k > 0)
                  Divider(
                    height: 1,
                    thickness: 1,
                    indent: 60,
                    endIndent: 0,
                    color: a.t.line,
                  ),
                InkWell(
                  onTap: g[k].$4,
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(minHeight: 56),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                      child: Row(
                        spacing: 16,
                        children: [
                          Icon(g[k].$1, size: 24, color: a.t.primary),
                          Expanded(
                            child: Text(
                              g[k].$2,
                              style: fnt(
                                a.ui.family,
                                size: 16,
                                c: a.t.fg,
                                h: 1.35,
                              ),
                            ),
                          ),
                          if (g[k].$3.isNotEmpty)
                            Text(
                              g[k].$3,
                              style: fnt(a.ui.family, size: 14, c: a.t.muted),
                            ),
                          chev(a, Icons.chevron_right, color: a.t.muted),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    box(
      bg: a.t.chip,
      radius: 14,
      pad: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      child: Text(
        a.s('noAds'),
        textAlign: TextAlign.center,
        style: fnt(a.ui.family, size: 13, c: a.t.muted, h: 1.6),
      ),
    ),
  ]);
}

Widget _langOptions(AppState a, String cur, void Function(String) pick) => box(
  bg: a.t.card,
  border: a.t.line,
  radius: 16,
  child: ClipRRect(
    borderRadius: BorderRadius.circular(16),
    child: Column(
      children: [
        for (var k = 0; k < langs.length; k++) ...[
          if (k > 0) Divider(height: 1, thickness: 1, color: a.t.line),
          InkWell(
            onTap: () => pick(langs[k].code),
            child: dirw(
              langs[k].rtl ? TextDirection.rtl : TextDirection.ltr,
              ConstrainedBox(
                constraints: const BoxConstraints(minHeight: 60),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 6,
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          langs[k].native,
                          style: fnt(
                            langs[k].family,
                            size: langs[k].size - 4,
                            c: a.t.fg,
                            h: langs[k].rtl ? 1.9 : 1.4,
                          ),
                        ),
                      ),
                      if (cur == langs[k].code)
                        Icon(Icons.check_circle, color: a.t.primary)
                      else
                        Icon(Icons.radio_button_unchecked, color: a.t.line),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ],
    ),
  ),
);

Widget langsetScreen(AppState a) => _list([
  sectionLabel(a, a.s('uiLang')),
  _langOptions(a, a.lang, (c) => a.update(() => a.lang = c)),
  sectionLabel(a, a.s('contentLang'), top: 12),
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
      leading: _iconBubble(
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
      pad: const EdgeInsetsDirectional.fromSTEB(16, 8, 4, 8),
      minH: 84,
    );
  }

  return _list(gap: 10, [
    sectionLabel(a, a.s('contents')),
    for (final l in langs) item(l, a.s('contents'), a.dl, 'dl'),
    sectionLabel(a, a.s('audio'), top: 12),
    for (final l in langs) item(l, a.s('audio'), a.dla, 'dla'),
  ]);
}

Widget sizeButtons(AppState a, {Color? bg}) => ltr(
  Row(
    spacing: 8,
    children: [
      for (var n = 1; n <= 5; n++)
        Expanded(
          child: box(
            onTap: () => a.update(() => a.size = n),
            label: '${a.s('textSize')} $n',
            bg: bg ?? a.t.card,
            border: a.size == n ? a.t.primary : a.t.line,
            bw: 2,
            radius: 12,
            minH: 48,
            align: Alignment.center,
            child: Text(
              'A',
              style: fnt(
                'Fraunces',
                size: 12.0 + n * 3,
                w: FontWeight.w700,
                c: a.t.fg,
              ),
            ),
          ),
        ),
    ],
  ),
);

Widget themeButtons(AppState a) {
  const defs = [
    ('light', Color(0xFFFBF6F4), Color(0xFF2A1C2A)),
    ('sepia', Color(0xFFF1E4C8), Color(0xFF3B2F1E)),
    ('dark', Color(0xFF2A1C2A), Color(0xFFFBF6F4)),
  ];
  return Row(
    spacing: 8,
    children: [
      for (final d in defs)
        Expanded(
          child: pill(
            a.s(d.$1 == 'dark' ? 'night' : d.$1),
            () => a.update(() => a.theme = d.$1),
            bg: d.$2,
            fg: d.$3,
            border: a.theme == d.$1 ? a.t.primary : a.t.line,
            bw: 2,
            radius: 12,
            font: a.ui.family,
            pad: EdgeInsets.zero,
          ),
        ),
    ],
  );
}

Widget modeButtons(AppState a) => Row(
  spacing: 8,
  children: [
    for (final (i, k) in [(0, 'scroll'), (1, 'pages')])
      Expanded(
        child: pill(
          a.s(k),
          () => a.update(() => a.reading = i),
          bg: a.t.card,
          fg: a.t.fg,
          border: a.reading == i ? a.t.primary : a.t.line,
          bw: 2,
          radius: 12,
          font: a.ui.family,
          pad: EdgeInsets.zero,
        ),
      ),
  ],
);

Widget settingsScreen(AppState a) {
  final px = const [14.0, 16.0, 18.0, 21.0, 25.0][a.size - 1];
  return _list(gap: 10, [
    box(
      bg: a.t.card,
      border: a.t.line,
      radius: 16,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: Column(
          children: [
            for (final (k, key) in ['verse', 'alerts', 'stats'].indexed) ...[
              if (k > 0) Divider(height: 1, thickness: 1, color: a.t.line),
              SwitchListTile(
                value: a.tog[key]!,
                onChanged: (v) => a.update(() => a.tog[key] = v),
                title: Text(
                  a.s(key),
                  style: fnt(a.ui.family, size: 16, c: a.t.fg, h: 1.35),
                ),
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 4,
                ),
              ),
            ],
          ],
        ),
      ),
    ),
    sectionLabel(a, a.s('textSize'), top: 12),
    sizeButtons(a),
    box(
      bg: a.t.verse,
      border: a.t.line,
      radius: 14,
      pad: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 4,
        children: [
          Text(
            a.s('preview'),
            style: fnt(
              a.ui.family,
              size: 12,
              w: FontWeight.w700,
              c: a.t.accent,
              ls: 1,
            ),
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
    sectionLabel(a, a.s('theme'), top: 12),
    themeButtons(a),
    sectionLabel(a, a.s('readingMode'), top: 12),
    modeButtons(a),
  ]);
}

Widget aboutScreen(AppState a) =>
    _list(gap: 10, pad: const EdgeInsets.all(20), [
      Container(
        padding: const EdgeInsets.all(22),
        decoration: BoxDecoration(
          color: plum,
          borderRadius: BorderRadius.circular(20),
        ),
        child: dirw(
          a.uiDir,
          Row(
            spacing: 16,
            children: [
              logo(48, cross: true, dot: 4),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: 6,
                  children: [
                    Text(
                      a.s('appName'),
                      style: fnt(
                        a.lang == 'en' ? 'Fraunces' : a.ui.family,
                        size: 24,
                        w: FontWeight.w700,
                        c: blush,
                        h: a.lang == 'ur' ? 1.9 : null,
                      ),
                    ),
                    Text(
                      a.s('compiledEdited'),
                      style: fnt(
                        a.ui.family,
                        size: 13,
                        c: sand,
                        h: a.lang == 'ur' ? 1.9 : 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
      const SizedBox(height: 6),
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
            leading: _iconBubble(a, r.$1),
            title: _title(a, r.$2, size: 16),
            trailing: chev(a, Icons.chevron_right, color: a.t.muted),
          ),
    ]);

Widget sourcesScreen(AppState a) => dirw(
  a.uiDir,
  _list(gap: 10, pad: const EdgeInsets.all(20), [
    for (final s in sourceSites)
      tile(
        a,
        onTap: () => openUrl(a, 'https://$s'),
        leading: _iconBubble(a, Icons.public),
        title: Text(s, style: fnt('DM Sans', size: 16, c: a.t.fg)),
        trailing: Icon(Icons.open_in_new, size: 18, color: a.t.primary),
      ),
  ]),
);

Widget contactScreen(AppState a) =>
    _list(gap: 12, pad: const EdgeInsets.all(20), [
      if (kWhatsAppNumber.isNotEmpty)
        pill(
          'WhatsApp',
          () => openUrl(a, 'https://wa.me/$kWhatsAppNumber'),
          bg: const Color(0xFF1F8F5F),
          fg: Colors.white,
          bw: 0,
          minH: 56,
          radius: 28,
          size: 16,
          icon: const Icon(Icons.chat, color: Colors.white, size: 20),
        ),
      if (kContactEmail.isNotEmpty)
        pill(
          a.s('email'),
          () => openUrl(a, 'mailto:$kContactEmail'),
          border: a.t.primary,
          bw: 2,
          fg: a.t.primary,
          minH: 56,
          radius: 28,
          size: 16,
          font: a.ui.family,
          icon: Icon(Icons.mail_outline, color: a.t.primary, size: 20),
        ),
      tile(
        a,
        onTap: () => a.go('ask'),
        leading: _iconBubble(a, Icons.help_outline),
        title: _title(a, a.s('askQ'), size: 16),
        trailing: chev(a, Icons.chevron_right, color: a.t.muted),
      ),
      tile(
        a,
        onTap: () => a.go('printed'),
        leading: _iconBubble(a, Icons.local_shipping_outlined),
        title: _title(a, a.s('printed'), size: 16),
        trailing: chev(a, Icons.chevron_right, color: a.t.muted),
      ),
    ]);

Widget privacyScreen(AppState a) =>
    _list(gap: 12, pad: const EdgeInsets.all(20), [
      for (final (k, ic) in [
        ('priv1', Icons.lock_open_outlined),
        ('priv2', Icons.mail_lock_outlined),
        ('priv3', Icons.block),
      ])
        tile(
          a,
          leading: _iconBubble(a, ic),
          title: Text(
            a.s(k),
            style: fnt(a.ui.family, size: 15, h: 1.7, c: a.t.fg),
          ),
          minH: 72,
        ),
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
              Icon(Icons.check_circle_outline, size: 72, color: a.t.primary),
              Text(
                a.s('thanks'),
                textAlign: TextAlign.center,
                style: fnt(a.ui.family, size: 18, h: 1.7, c: a.t.fg),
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
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: a.t.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: a.t.primary, width: 2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: errC),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: errC, width: 2),
      ),
      errorStyle: fnt(a.ui.family, size: 12, c: errC),
    );
    return Form(
      key: key,
      child: ListView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: const EdgeInsets.all(20),
        children: [
          if (a.screen != 'printed') ...[
            tile(
              a,
              bg: a.t.chip,
              minH: 48,
              leading: Icon(
                Icons.menu_book_outlined,
                size: 20,
                color: a.t.primary,
              ),
              title: dirw(
                a.ctDir,
                Text(
                  '${a.sc('chapter')} · ${a.titleOf(a.ch)}',
                  style: fnt(a.ct.family, size: 14, c: a.t.fg, h: 1.4),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
          for (final f in fields) ...[
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Text(
                f.$1,
                style: fnt(
                  a.ui.family,
                  size: 13,
                  w: FontWeight.w700,
                  c: a.t.muted,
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
                      (int.tryParse(t) == null || int.parse(t) < 1))
                    return a.s('required');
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
            radius: 26,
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
    bg: a.t.card,
    border: a.t.line,
    radius: 28,
    w: 56,
    h: 56,
    align: Alignment.center,
    child: Text(
      t,
      style: fnt('DM Sans', size: 14, w: FontWeight.w700, c: a.t.fg),
    ),
  );
  Widget chips(List<String> labels, int cur, void Function(int) pick) => ltr(
    Row(
      spacing: 6,
      children: [
        for (var i = 0; i < labels.length; i++)
          Expanded(
            child: pill(
              labels[i],
              () => a.update(() => pick(i)),
              bg: cur == i ? a.t.primary : a.t.chip,
              fg: cur == i ? a.t.onPrimary : a.t.fg,
              bw: 0,
              size: 13,
              pad: EdgeInsets.zero,
            ),
          ),
      ],
    ),
  );
  final remaining = a.sleepEnd == null
      ? null
      : a.sleepEnd!.difference(DateTime.now());
  return ListView(
    padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 24),
    children: [
      Center(
        child: box(
          bg: plum,
          radius: 28,
          w: 200,
          h: 200,
          align: Alignment.center,
          child: logo(120, stroke: 1.5, ring: 14, dot: 4),
        ),
      ),
      const SizedBox(height: 20),
      dirw(
        a.dirOf(a.ch),
        Text(
          a.titleOf(a.ch),
          textAlign: TextAlign.center,
          style: fnt(
            a.fontOf(a.ch),
            size: 20,
            w: FontWeight.w700,
            h: 1.6,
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
                trackHeight: 5,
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
                  Text(
                    mmss(a.pos),
                    style: fnt('DM Sans', size: 12, c: a.t.muted),
                  ),
                  Text(
                    mmss(audioSeconds),
                    style: fnt('DM Sans', size: 12, c: a.t.muted),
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
      const SizedBox(height: 24),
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
      const SizedBox(height: 24),
      pill(
        '${a.s('download')} · ${a.s('audio')}',
        () => a.go('downloads'),
        border: a.t.primary,
        fg: a.t.primary,
        font: a.ui.family,
        icon: Icon(Icons.download_outlined, size: 18, color: a.t.primary),
      ),
    ],
  );
}
