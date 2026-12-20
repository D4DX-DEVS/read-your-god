import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';

import 'config.dart';
import 'data.dart';
import 'screens.dart';
import 'state.dart';
import 'widgets.dart';

class _Seg {
  final String text;
  final String? url; // tappable website inside the text
  const _Seg(this.text, [this.url]);
}

class ReaderView extends StatefulWidget {
  final AppState a;
  const ReaderView(this.a, {super.key});
  @override
  State<ReaderView> createState() => _ReaderViewState();
}

class _ReaderViewState extends State<ReaderView> {
  AppState get a => widget.a;
  final sc = ScrollController();
  final _recs = <TapGestureRecognizer>[];
  int helpful = 0;

  @override
  void initState() {
    super.initState();
    sc.addListener(_onScroll);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!sc.hasClients) return;
      final max = sc.position.maxScrollExtent;
      final saved = a.progress[a.ch] ?? 0;
      if (max <= 0) {
        a.setProgress(a.ch, 1);
      } else if (saved > 0.02 && saved < 0.97) {
        sc.jumpTo(saved * max);
      }
    });
  }

  void _onScroll() {
    if (!sc.hasClients) return;
    final max = sc.position.maxScrollExtent;
    if (max > 0) a.setProgress(a.ch, sc.offset / max);
  }

  @override
  void dispose() {
    sc.dispose();
    for (final r in _recs) {
      r.dispose();
    }
    super.dispose();
  }

  TapGestureRecognizer _rec(VoidCallback f) {
    final r = TapGestureRecognizer()..onTap = f;
    _recs.add(r);
    return r;
  }

  // ---------------------------------------------------------------- annotations
  List<InlineSpan> _spans(int para, List<_Seg> segs) {
    final full = segs.map((g) => g.text).join();
    // only marks whose text still sits at their offsets: a note made in one content language must not land on garbage in another
    final an = a.annots
        .where(
          (x) =>
              x.ch == a.ch &&
              x.para == para &&
              x.end <= full.length &&
              full.substring(x.start, x.end) == x.text,
        )
        .toList();
    final cuts = <int>{
      for (final x in an) ...[x.start, x.end],
    };
    var pos = 0;
    final out = <InlineSpan>[];
    for (final seg in segs) {
      final s0 = pos, e0 = pos + seg.text.length;
      pos = e0;
      final pts = [
        s0,
        ...(cuts.where((c) => c > s0 && c < e0).toList()..sort()),
        e0,
      ];
      for (var k = 0; k < pts.length - 1; k++) {
        final p1 = pts[k], p2 = pts[k + 1];
        Annot? cover;
        for (final x in an) {
          if (x.start <= p1 && x.end >= p2) cover = x;
        }
        TextStyle? style;
        GestureRecognizer? rec;
        if (seg.url != null) {
          final u = seg.url!;
          style = TextStyle(
            color: a.t.primary,
            decoration: TextDecoration.underline,
            decorationColor: a.t.primary,
          );
          rec = _rec(() => openUrl(a, u));
        }
        if (cover != null) {
          final c = cover;
          style = (style ?? const TextStyle()).copyWith(
            backgroundColor: hlColors[c.color].withValues(
              alpha: c.kind == 'h' ? 0.55 : 0.3,
            ),
            decoration: c.kind == 'n' ? TextDecoration.underline : null,
            decorationStyle: TextDecorationStyle.dotted,
            decorationColor: a.t.accent,
          );
          rec = _rec(() => _annotSheet(c));
        }
        out.add(
          TextSpan(
            text: seg.text.substring(p1 - s0, p2 - s0),
            style: style,
            recognizer: rec,
          ),
        );
      }
    }
    return out;
  }

  /// Splits [text] around the website named by [url] so that part is a tappable link.
  /// Links come from the English block; translations share its order.
  List<_Seg> _linkSegs(String text, String url) {
    if (url.isEmpty) return [_Seg(text)];
    final host = Uri.parse(url).host.replaceFirst('www.', '');
    final at = text.toLowerCase().indexOf(host);
    if (at < 0) return [_Seg(text)];
    var from = at;
    if (text.substring(0, at).toLowerCase().endsWith('www.')) from -= 4;
    final to = at + host.length;
    return [
      if (from > 0) _Seg(text.substring(0, from)),
      _Seg(text.substring(from, to), url),
      if (to < text.length) _Seg(text.substring(to)),
    ];
  }

  static final _url = RegExp(r'^(https?://|www\.)\S+$');

  List<Widget> _blocks(
    double px,
    double lh,
    String bf,
    TextStyle body,
    TextStyle small,
  ) {
    final t = a.t;
    final bs = book[a.ch].blocksFor(a.isMissing(a.ch) ? 0 : a.ci);
    final out = <Widget>[];
    for (var i = 0; i < bs.length; i++) {
      final b = bs[i];
      switch (b.t) {
        case 'h':
          out.add(
            Padding(
              padding: EdgeInsets.only(top: px * 0.4),
              child: Text(
                b.x,
                style: fnt(
                  bf,
                  size: (px * 1.2).roundToDouble(),
                  w: FontWeight.w700,
                  h: 1.45,
                  c: t.primary,
                ),
              ),
            ),
          );
        case 'li':
          out.add(
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 10,
              children: [
                Padding(
                  padding: EdgeInsets.only(top: px * lh * 0.42),
                  child: Container(
                    width: 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: t.fg,
                      shape: BoxShape.circle,
                    ),
                  ),
                ),
                Expanded(
                  child: _selectable(
                    i,
                    _linkSegs(b.x, book[a.ch].blocks[i].u),
                    body,
                  ),
                ),
              ],
            ),
          );
        case 'verse':
          out.add(
            box(
              bg: t.verse,
              border: t.line,
              radius: 16,
              pad: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: 8,
                children: [
                  _selectable(
                    i,
                    [_Seg(b.x)],
                    bf == 'DM Sans'
                        ? body.copyWith(fontStyle: FontStyle.italic)
                        : body,
                  ), // faux italic skews Indic/Urdu scripts
                  if (b.r.isNotEmpty)
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            '${a.sc('quran')} \u2066${b.r}\u2069',
                            style: small,
                          ),
                        ),
                        iconBtn(
                          Icons.copy_outlined,
                          () => copyText(a, '${b.x}\n${a.sc('quran')} ${b.r}'),
                          tip: a.s('copy'),
                          size: 18,
                          color: t.muted,
                        ),
                      ],
                    ),
                ],
              ),
            ),
          );
        case 'hadith':
          out.add(
            box(
              bg: t.chip,
              radius: 16,
              pad: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: 6,
                children: [
                  if (b.r.isNotEmpty)
                    Text(
                      '${a.sc('hadithLbl')} · ${a.hadithSrc(b.r)}',
                      style: small,
                    ),
                  _selectable(i, [_Seg(b.x)], body),
                ],
              ),
            ),
          );
        case 'credit':
          out.add(Text(b.x, style: fnt(bf, size: 13, h: 1.6, c: t.muted)));
        default:
          if (RegExp(
            r'^read more on:?$',
            caseSensitive: false,
          ).hasMatch(b.x.trim())) {
            break;
          }
          if (_url.hasMatch(b.x.trim())) {
            final u = b.x.trim();
            out.add(
              Align(
                alignment: AlignmentDirectional.centerStart,
                child: pill(
                  a.s('readMore'),
                  () => openUrl(a, u.startsWith('http') ? u : 'https://$u'),
                  border: t.line,
                  fg: t.primary,
                  font: a.ui.family,
                  icon: Icon(Icons.open_in_new, size: 18, color: t.primary),
                ),
              ),
            );
          } else {
            out.add(_selectable(i, [_Seg(b.x)], body));
          }
      }
    }
    return out;
  }

  Widget _selectable(int para, List<_Seg> segs, TextStyle base) {
    final count = a.annots.where((x) => x.ch == a.ch && x.para == para).length;
    return SelectableText.rich(
      TextSpan(style: base, children: _spans(para, segs)),
      key: ValueKey(
        'p$para-$count',
      ), // rebuilt after an annotation so the old selection clears
      cursorColor: a.t.primary,
      contextMenuBuilder: (ctx, es) {
        final v = es.textEditingValue;
        final sel = v.selection;
        final chosen = sel.isCollapsed
            ? ''
            : v.text.substring(sel.start, sel.end);
        final items = <ContextMenuButtonItem>[
          for (final i in es.contextMenuButtonItems)
            if (i.type == ContextMenuButtonType.copy ||
                i.type == ContextMenuButtonType.selectAll)
              i,
          if (chosen.trim().isNotEmpty) ...[
            ContextMenuButtonItem(
              label: a.s('highlight'),
              onPressed: () {
                es.hideToolbar();
                _pickColor(
                  (c) => a.addAnnot(
                    kind: 'h',
                    para: para,
                    start: sel.start,
                    end: sel.end,
                    color: c,
                    text: chosen,
                  ),
                );
              },
            ),
            ContextMenuButtonItem(
              label: a.s('addNote'),
              onPressed: () {
                es.hideToolbar();
                _noteDialog(initial: '').then((body) {
                  if (body != null) {
                    a.addAnnot(
                      kind: 'n',
                      para: para,
                      start: sel.start,
                      end: sel.end,
                      color: 2,
                      text: chosen,
                      body: body,
                    );
                  }
                });
              },
            ),
            ContextMenuButtonItem(
              label: a.s('share'),
              onPressed: () {
                es.hideToolbar();
                shareText(a, chapterShareText(a, a.ch, quote: chosen));
              },
            ),
          ],
        ];
        return AdaptiveTextSelectionToolbar.buttonItems(
          anchors: es.contextMenuAnchors,
          buttonItems: items,
        );
      },
    );
  }

  Future<void> _pickColor(void Function(int) onPick) => openSheet(
    a,
    (ctx) => Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 16,
      children: [
        Text(
          a.s('chooseColor'),
          style: fnt(a.ui.family, size: 18, w: FontWeight.w700, c: a.t.fg),
        ),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            for (var i = 0; i < hlColors.length; i++)
              Semantics(
                button: true,
                label: '${a.s('colour')} ${i + 1}',
                child: InkResponse(
                  radius: 32,
                  onTap: () {
                    Navigator.of(ctx).pop();
                    onPick(i);
                  },
                  child: Container(
                    width: 52,
                    height: 52,
                    decoration: BoxDecoration(
                      color: hlColors[i],
                      shape: BoxShape.circle,
                      border: Border.all(color: a.t.line, width: 2),
                    ),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 8),
      ],
    ),
  );

  Future<String?> _noteDialog({required String initial}) {
    final c = TextEditingController(text: initial);
    return showDialog<String>(
      context: overlayContext,
      builder: (ctx) => AlertDialog(
        backgroundColor: a.t.card,
        title: Text(
          a.s('addNote'),
          style: fnt(a.ui.family, size: 18, w: FontWeight.w700, c: a.t.fg),
        ),
        content: TextField(
          controller: c,
          autofocus: true,
          minLines: 3,
          maxLines: 6,
          textInputAction: TextInputAction.newline,
          style: fnt(a.ui.family, size: 16, c: a.t.fg),
          decoration: InputDecoration(
            hintText: a.s('noteHint'),
            hintStyle: fnt(a.ui.family, size: 16, c: a.t.muted),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: Text(
              a.s('cancel'),
              style: fnt(
                a.ui.family,
                size: 14,
                w: FontWeight.w700,
                c: a.t.muted,
              ),
            ),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: a.t.primary,
              foregroundColor: a.t.onPrimary,
              minimumSize: const Size(64, 48),
            ),
            onPressed: () => Navigator.of(ctx).pop(c.text.trim()),
            child: Text(
              a.s('save'),
              style: fnt(a.ui.family, size: 14, w: FontWeight.w700),
            ),
          ),
        ],
      ),
    ); // controller not disposed here: the route is still animating out and the TextField uses it
  }

  void _annotSheet(Annot x) {
    openSheet(
      a,
      (ctx) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 14,
        children: [
          box(
            bg: a.t.verse,
            radius: 14,
            pad: const EdgeInsets.all(14),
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
                    child: dirw(
                      a.ctDir,
                      Text(
                        '“${x.text}”',
                        style: fnt(a.ct.family, size: 15, h: 1.6, c: a.t.fg),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (x.kind == 'n' && x.body.isNotEmpty)
            Text(x.body, style: fnt(a.ui.family, size: 16, h: 1.6, c: a.t.fg)),
          if (x.kind == 'h')
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                for (var i = 0; i < hlColors.length; i++)
                  InkResponse(
                    radius: 28,
                    onTap: () {
                      x.color = i;
                      a.touch();
                      Navigator.of(ctx).pop();
                    },
                    child: Container(
                      width: 44,
                      height: 44,
                      decoration: BoxDecoration(
                        color: hlColors[i],
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: x.color == i ? a.t.primary : a.t.line,
                          width: x.color == i ? 3 : 1,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          Row(
            spacing: 10,
            children: [
              if (x.kind == 'n')
                Expanded(
                  child: pill(
                    a.s('edit'),
                    () {
                      Navigator.of(ctx).pop();
                      _noteDialog(initial: x.body).then((b) {
                        if (b != null) {
                          x.body = b;
                          a.touch();
                        }
                      });
                    },
                    border: a.t.line,
                    fg: a.t.fg,
                    font: a.ui.family,
                    icon: Icon(Icons.edit_outlined, size: 18, color: a.t.fg),
                  ),
                ),
              Expanded(
                child: pill(
                  a.s('share'),
                  () {
                    Navigator.of(ctx).pop();
                    shareText(a, chapterShareText(a, x.ch, quote: x.text));
                  },
                  border: a.t.line,
                  fg: a.t.fg,
                  font: a.ui.family,
                  icon: Icon(Icons.ios_share, size: 18, color: a.t.fg),
                ),
              ),
              Expanded(
                child: pill(
                  a.s('delete'),
                  () {
                    Navigator.of(ctx).pop();
                    a.removeAnnot(x);
                    snack(
                      a,
                      a.s('removed'),
                      action: a.s('undo'),
                      onAction: () => a.restoreAnnot(x),
                    );
                  },
                  border: const Color(0xFFB3261E),
                  fg: const Color(0xFFB3261E),
                  font: a.ui.family,
                  icon: const Icon(
                    Icons.delete_outline,
                    size: 18,
                    color: Color(0xFFB3261E),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------- sheets
  void _settingsSheet() => openSheet(a, (ctx) {
    Widget label(String s) => Padding(
      padding: EdgeInsets.only(top: 14, bottom: a.lang == 'ur' ? 10 : 6),
      child: Text(
        s,
        style: fnt(
          a.ui.family,
          size: 12,
          w: FontWeight.w700,
          c: a.t.muted,
          h: a.lang == 'ur' ? 1.9 : null,
          ls: 0.5,
        ),
      ),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Aa',
              style: fnt('Fraunces', size: 20, w: FontWeight.w700, c: a.t.fg),
            ),
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              child: Text(
                a.s('done'),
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
        label(a.s('textSize')),
        sizeButtons(a, bg: a.t.bg),
        label(a.s('spacing')),
        ltr(
          Row(
            spacing: 8,
            children: [
              for (final (i, k) in ['compact', 'normal', 'relaxed'].indexed)
                Expanded(
                  child: pill(
                    a.s(k),
                    () => a.update(() => a.space = i),
                    bg: a.t.bg,
                    fg: a.t.fg,
                    border: a.space == i ? a.t.primary : a.t.line,
                    bw: 2,
                    radius: 12,
                    size: 13,
                    font: a.ui.family,
                    pad: EdgeInsets.zero,
                  ),
                ),
            ],
          ),
        ),
        label(a.s('theme')),
        themeButtons(a),
        label(a.s('readingMode')),
        modeButtons(a),
        if (a.cl != 'en')
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            value: a.sbs,
            onChanged: (v) => a.update(() => a.sbs = v),
            title: Text(
              a.s('sideBySide'),
              style: fnt(a.ui.family, size: 15, c: a.t.fg),
            ),
          ),
      ],
    );
  });

  void _shareSheet() {
    final text = chapterShareText(a, a.ch);
    openSheet(
      a,
      (ctx) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: 12,
        children: [
          Text(
            a.s('shareChapter'),
            style: fnt(a.ui.family, size: 18, w: FontWeight.w700, c: a.t.fg),
          ),
          dirw(
            a.ctDir,
            box(
              bg: plum,
              radius: 16,
              pad: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: 10,
                children: [
                  Text(
                    a.titleOf(a.ch),
                    style: fnt(
                      a.fontOf(a.ch),
                      size: 18,
                      w: FontWeight.w700,
                      c: blush,
                      h: 1.6,
                    ),
                  ),
                  ltr(
                    Text(
                      kWebsite.isEmpty
                          ? a.s('appName')
                          : '${a.s('appName')} · $kWebsite',
                      style: fnt('DM Sans', size: 12, c: sand),
                    ),
                  ),
                ],
              ),
            ),
          ),
          pill(
            'WhatsApp',
            () {
              Navigator.of(ctx).pop();
              openUrl(a, 'https://wa.me/?text=${Uri.encodeComponent(text)}');
            },
            bg: const Color(0xFF1F8F5F),
            fg: Colors.white,
            bw: 0,
            minH: 52,
            radius: 26,
            size: 15,
            icon: const Icon(Icons.chat, color: Colors.white, size: 20),
          ),
          Row(
            spacing: 10,
            children: [
              Expanded(
                child: pill(
                  a.s('copyLink'),
                  () {
                    Navigator.of(ctx).pop();
                    copyText(a, text);
                  },
                  border: a.t.line,
                  fg: a.t.fg,
                  font: a.ui.family,
                  size: 13,
                  icon: Icon(Icons.link, size: 18, color: a.t.fg),
                ),
              ),
              Expanded(
                child: pill(
                  a.s('more'),
                  () {
                    Navigator.of(ctx).pop();
                    shareText(a, text);
                  },
                  border: a.t.line,
                  fg: a.t.fg,
                  font: a.ui.family,
                  size: 13,
                  icon: Icon(Icons.ios_share, size: 18, color: a.t.fg),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------- build
  @override
  Widget build(BuildContext context) {
    for (final r in _recs) {
      r.dispose();
    }
    _recs.clear();

    final t = a.t;
    final px = const [14.0, 16.0, 18.0, 21.0, 25.0][a.size - 1];
    final bi = a.isMissing(a.ch)
        ? 0
        : a.ci; // body language index: English until translations exist
    final lh = const [
      [1.5, 1.7, 1.9],
      [1.7, 1.9, 2.1],
      [1.9, 2.1, 2.3],
      [2.2, 2.4, 2.6],
    ][bi][a.space];
    final bf = langs[bi].family;
    final body = fnt(bf, size: px, h: lh, c: t.fg);
    final small = fnt(bf, size: 12, w: FontWeight.w700, c: t.accent);
    final marked = a.marks.contains(a.ch);
    final progress = a.progress[a.ch] ?? 0;

    final topBar = Container(
      padding: EdgeInsetsDirectional.fromSTEB(4, 4, 4, a.lang == 'ur' ? 8 : 0),
      child: Row(
        children: [
          iconBtn(
            Icons.arrow_back,
            a.back,
            tip: a.s('back'),
            color: t.fg,
            flip: true,
            a: a,
          ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                dirw(
                  a.dirOf(a.ch),
                  Text(
                    a.titleOf(a.ch),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: fnt(
                      a.fontOf(a.ch),
                      size: 15,
                      w: FontWeight.w700,
                      c: t.fg,
                      // Nastaliq glyphs are tall; extra line height keeps them off the subtitle.
                      h: a.dirOf(a.ch) == TextDirection.rtl ? 2.2 : 1.4,
                    ),
                  ),
                ),
                dirw(
                  a.uiDir,
                  Text(
                    (a.numOf(a.ch).isEmpty
                        ? a.s(chapters[a.ch][0])
                        : '${a.s('chapter')} ${a.numOf(a.ch)}'),
                    style: fnt(
                      a.ui.family,
                      size: 12,
                      c: t.muted,
                      h: a.lang == 'ur' ? 1.8 : null,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Tooltip(
            message: a.s('language'),
            child: InkResponse(
              onTap: () => a.go('langset'),
              radius: 24,
              child: SizedBox(
                width: 44,
                height: 48,
                child: Center(
                  child: Text(
                    a.ct.short,
                    style: fnt(
                      a.ui.family,
                      size: 13,
                      w: FontWeight.w700,
                      c: t.fg,
                    ),
                  ),
                ),
              ),
            ),
          ),
          iconBtn(
            marked ? Icons.bookmark : Icons.bookmark_border,
            () {
              final added = a.toggleMark(a.ch);
              snack(
                a,
                a.s(added ? 'bmAdded' : 'bmRemoved'),
                action: a.s('undo'),
                onAction: () => a.toggleMark(a.ch),
              );
            },
            color: t.accent,
            tip: a.s('bookmarks'),
          ),
          iconBtn(
            Icons.text_fields,
            _settingsSheet,
            color: t.primary,
            tip: a.s('textSize'),
          ),
        ],
      ),
    );

    final content = dirw(
      langs[bi].rtl ? TextDirection.rtl : TextDirection.ltr,
      SingleChildScrollView(
        controller: sc,
        padding: const EdgeInsets.fromLTRB(22, 16, 22, 24),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 640),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: (px * 1.1).roundToDouble(),
              children: [
                Text(
                  '${a.sc(chapters[a.ch][0])} · ${a.sc('readMin').replaceFirst('6', '${book[a.ch].minutes}')}',
                  style: fnt(
                    bf,
                    size: 12,
                    w: FontWeight.w700,
                    c: t.accent,
                    ls: 1,
                  ),
                ),
                dirw(
                  a.dirOf(a.ch),
                  Text(
                    a.titleOf(a.ch),
                    style: fnt(
                      a.fontOf(a.ch),
                      size: (px * 1.5).roundToDouble(),
                      w: FontWeight.w700,
                      h: 1.4,
                      c: t.fg,
                    ),
                  ),
                ),
                if (a.isMissing(a.ch))
                  dirw(
                    a.uiDir,
                    box(
                      bg: noteBg,
                      radius: 14,
                      pad: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 12,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 10,
                        children: [
                          const Padding(
                            padding: EdgeInsets.only(top: 3),
                            child: Icon(
                              Icons.info_outline,
                              size: 18,
                              color: noteFg,
                            ),
                          ),
                          Expanded(
                            child: Text(
                              a.sc('notice'),
                              style: fnt(
                                a.ui.family,
                                size: 13,
                                h: 1.7,
                                c: noteFg,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                if (a.isDraft(a.ch))
                  dirw(
                    a.uiDir,
                    box(
                      bg: noteBg,
                      radius: 14,
                      pad: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 12,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        spacing: 10,
                        children: [
                          const Padding(
                            padding: EdgeInsets.only(top: 3),
                            child: Icon(
                              Icons.info_outline,
                              size: 18,
                              color: noteFg,
                            ),
                          ),
                          Expanded(
                            child: Text(
                              a.s('draftTr'),
                              style: fnt(
                                a.ui.family,
                                size: 13,
                                h: 1.7,
                                c: noteFg,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ..._blocks(px, lh, bf, body, small),
                dirw(
                  a.uiDir,
                  Row(
                    spacing: 10,
                    children: [
                      Expanded(
                        child: pill(
                          a.s('prev'),
                          a.ch > 0 ? () => a.goCh(a.ch - 1) : null,
                          bg: t.card,
                          fg: t.fg,
                          border: t.line,
                          radius: 24,
                          size: 14,
                          w: FontWeight.w400,
                          font: a.ui.family,
                        ),
                      ),
                      Expanded(
                        child: pill(
                          a.s('next'),
                          a.ch < chapters.length - 1
                              ? () => a.goCh(a.ch + 1)
                              : null,
                          bg: t.primary,
                          fg: t.onPrimary,
                          bw: 0,
                          radius: 24,
                          size: 14,
                          font: a.ui.family,
                        ),
                      ),
                    ],
                  ),
                ),
                dirw(
                  a.uiDir,
                  pill(
                    a.s('readMore'),
                    () => openUrl(a, 'https://aboutislam.net'),
                    border: t.primary,
                    fg: t.primary,
                    radius: 24,
                    size: 14,
                    font: a.ui.family,
                    icon: Icon(Icons.open_in_new, size: 18, color: t.primary),
                  ),
                ),
                dirw(
                  a.uiDir,
                  Text(
                    a.s('courtesy'),
                    textAlign: TextAlign.center,
                    style: fnt(a.ui.family, size: 12, c: t.muted),
                  ),
                ),
                dirw(
                  a.uiDir,
                  Wrap(
                    alignment: WrapAlignment.center,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      Text(
                        a.s('helpful'),
                        style: fnt(a.ui.family, size: 13, c: t.muted),
                      ),
                      pill(
                        a.s('yes'),
                        () => setState(() => helpful = 1),
                        bg: helpful == 1 ? t.chip : t.card,
                        fg: t.fg,
                        border: t.line,
                        w: FontWeight.w400,
                        font: a.ui.family,
                        size: 13,
                      ),
                      pill(
                        a.s('no'),
                        () => setState(() => helpful = 2),
                        bg: helpful == 2 ? t.chip : t.card,
                        fg: t.fg,
                        border: t.line,
                        w: FontWeight.w400,
                        font: a.ui.family,
                        size: 13,
                      ),
                      pill(
                        a.s('report'),
                        () => a.go('report'),
                        bg: t.card,
                        fg: t.fg,
                        border: t.line,
                        w: FontWeight.w400,
                        font: a.ui.family,
                        size: 13,
                      ),
                      pill(
                        a.s('askQ'),
                        () => a.go('ask'),
                        bg: t.card,
                        fg: t.fg,
                        border: t.line,
                        w: FontWeight.w400,
                        font: a.ui.family,
                        size: 13,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );

    // Page-turn mode: tap the left or right edge to move a screen at a time.
    final pageable = GestureDetector(
      behavior: HitTestBehavior.translucent,
      onTapUp: a.reading == 1
          ? (d) {
              final w = context.size?.width ?? 360;
              final step = sc.position.viewportDimension * 0.9;
              final dx = d.localPosition.dx;
              final left = dx < w * 0.25, right = dx > w * 0.75;
              if (!left && !right) return;
              final backward = a.rtl ? right : left;
              sc.animateTo(
                (sc.offset + (backward ? -step : step)).clamp(
                  0.0,
                  sc.position.maxScrollExtent,
                ),
                duration: const Duration(milliseconds: 220),
                curve: Curves.easeOut,
              );
            }
          : null,
      child: content,
    );

    final player = ltr(
      Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: t.card,
          border: Border(top: BorderSide(color: t.line)),
        ),
        child: Row(
          spacing: 4,
          children: [
            IconButton.filled(
              onPressed: a.togglePlay,
              tooltip: a.playing ? 'Pause' : 'Play',
              style: IconButton.styleFrom(
                backgroundColor: t.primary,
                foregroundColor: t.onPrimary,
                fixedSize: const Size(44, 44),
              ),
              icon: Icon(a.playing ? Icons.pause : Icons.play_arrow, size: 24),
            ),
            const SizedBox(width: 4),
            Expanded(
              child: InkWell(
                onTap: () => a.go('audio'),
                borderRadius: BorderRadius.circular(8),
                child: SizedBox(
                  height: 48,
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: 6,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(2),
                        child: LinearProgressIndicator(
                          value: a.pos / audioSeconds,
                          minHeight: 4,
                          backgroundColor: t.line,
                          color: t.primary,
                        ),
                      ),
                      Row(
                        children: [
                          Flexible(
                            child: Text(
                              '${a.s('audio')} · ',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: fnt(a.ui.family, size: 12, c: t.muted),
                            ),
                          ),
                          ltr(
                            Text(
                              '${mmss(a.pos)} / ${mmss(audioSeconds)}',
                              style: fnt(a.ui.family, size: 12, c: t.muted),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
            TextButton(
              onPressed: () => a.go('audio'),
              style: TextButton.styleFrom(
                minimumSize: const Size(48, 48),
                padding: const EdgeInsets.symmetric(horizontal: 8),
              ),
              child: Text(
                '${speedSteps[a.speed]}x'.replaceAll('.0x', 'x'),
                style: fnt('DM Sans', size: 13, w: FontWeight.w700, c: t.fg),
              ),
            ),
            iconBtn(
              Icons.share_outlined,
              _shareSheet,
              tip: a.s('share'),
              color: t.fg,
            ),
          ],
        ),
      ),
    );

    return Column(
      children: [
        topBar,
        LinearProgressIndicator(
          value: progress,
          minHeight: 2,
          backgroundColor: t.line,
          color: t.primary,
        ),
        Expanded(child: pageable),
        player,
      ],
    );
  }
}
