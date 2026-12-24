import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';

import 'config.dart';
import 'data.dart';
import 'flip.dart';
import 'pages.dart';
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
  final _recs = <TapGestureRecognizer>[];
  int helpful = 0;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _seen());
  }

  /// Records how far the open chapter has been read.
  void _seen() {
    if (!mounted) return;
    final l = BookLayout.of(context, a);
    final n = l.pages(a.ch).length;
    a.setProgress(a.ch, (l.pageAt(a.ch, a.at[1], a.at[2]) + 1) / n);
  }

  @override
  void dispose() {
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
  List<InlineSpan> _spans(int ch, int para, List<_Seg> segs, int skip) {
    final block = book[ch].blocksFor(a.isMissing(ch) ? 0 : a.ci)[para].x;
    // only marks whose text still sits at their offsets: a note made in one content language must not land on garbage in another
    final an = a.annots
        .where(
          (x) =>
              x.ch == ch &&
              x.para == para &&
              x.end <= block.length &&
              block.substring(x.start, x.end) == x.text,
        )
        .toList();
    final cuts = <int>{
      for (final x in an) ...[x.start, x.end],
    };
    var pos = skip;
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
            decoration: TextDecoration.underline,
            decorationColor: a.t.fg,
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

  /// One block of text. Selections are stored as positions in the block, not in what is shown.
  Widget _selectable(int ch, Piece p) {
    final s = p.set;
    final para = p.block;
    final count = a.annots.where((x) => x.ch == ch && x.para == para).length;
    final own = s.text.substring(s.skip);
    final segs = BookLayout.isUrl(s.text)
        ? [
            _Seg(
              own,
              own.startsWith('http') ? own.trim() : 'https://${own.trim()}',
            ),
          ]
        : _linkSegs(own, book[ch].blocks.elementAtOrNull(para)?.u ?? '');
    return SelectableText.rich(
      TextSpan(
        style: s.style,
        children: [
          if (s.indent) s.lead,
          ..._spans(ch, para, segs, s.skip),
          if (s.suffix.isNotEmpty) TextSpan(text: s.suffix),
        ],
      ),
      key: ValueKey(
        'p$ch-$para-${p.from}-$count',
      ), // rebuilt after an annotation so the old selection clears
      textAlign: s.align,
      textDirection: s.dir,
      strutStyle: s.strut,
      cursorColor: a.t.primary,
      contextMenuBuilder: (ctx, es) {
        final sel = es.textEditingValue.selection;
        final start = sel.isValid ? s.toText(sel.start) : 0;
        final end = sel.isValid ? s.toText(sel.end) : 0;
        final chosen = book[ch]
            .blocksFor(a.isMissing(ch) ? 0 : a.ci)[para]
            .x
            .substring(start, end);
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
                    start: start,
                    end: end,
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
                      start: start,
                      end: end,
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
          style: fnt(a.ui.family, size: 20, w: FontWeight.w600, c: a.t.fg),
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
          style: fnt(a.ui.family, size: 20, w: FontWeight.w600, c: a.t.fg),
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
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: Text(
              a.s('cancel'),
              style: fnt(
                a.ui.family,
                size: 15,
                w: FontWeight.w600,
                c: a.t.muted,
              ),
            ),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: a.t.primary,
              foregroundColor: a.t.onPrimary,
              minimumSize: const Size(64, 48),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            onPressed: () => Navigator.of(ctx).pop(c.text.trim()),
            child: Text(
              a.s('save'),
              style: fnt(a.ui.family, size: 15, w: FontWeight.w600),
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
            radius: 16,
            pad: const EdgeInsets.all(16),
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
      padding: EdgeInsets.only(top: 18, bottom: a.lang == 'ur' ? 6 : 8),
      child: sectionLabel(a, s),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Aa',
              style: fnt('Lato', size: 24, w: FontWeight.w600, c: a.t.fg),
            ),
            TextButton(
              onPressed: () => Navigator.of(ctx).pop(),
              style: TextButton.styleFrom(minimumSize: const Size(48, 48)),
              child: Text(
                a.s('done'),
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
        label(a.s('textSize')),
        sizeButtons(a),
        label(a.s('spacing')),
        ltr(
          Row(
            spacing: 8,
            children: [
              for (final (i, k) in ['compact', 'normal', 'relaxed'].indexed)
                Expanded(
                  child: choice(
                    a,
                    on: a.space == i,
                    onTap: () => a.update(() => a.space = i),
                    child: Text(
                      a.s(k),
                      textAlign: TextAlign.center,
                      style: fnt(
                        a.ui.family,
                        size: 13,
                        w: FontWeight.w600,
                        c: a.t.fg,
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
        label(a.s('theme')),
        themeButtons(a),
        const SizedBox(height: 14),
        hairline(a),
        tile(
          a,
          onTap: () {
            Navigator.of(ctx).pop();
            a.go('langset');
          },
          leading: Icon(Icons.language, size: 22, color: a.t.fg),
          title: Text(
            a.s('language'),
            style: fnt(a.ui.family, size: 16, c: a.t.fg),
          ),
          trailing: Text(
            a.ct.native,
            style: fnt(a.ct.family, size: 15, c: a.t.muted),
          ),
        ),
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
            style: fnt(a.ui.family, size: 20, w: FontWeight.w600, c: a.t.fg),
          ),
          dirw(
            a.ctDir,
            box(
              bg: a.t.panel,
              radius: 16,
              pad: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: 10,
                children: [
                  Text(
                    a.titleOf(a.ch),
                    style: fnt(
                      a.fontOf(a.ch),
                      size: 20,
                      w: FontWeight.w600,
                      c: cream,
                      h: a.dirOf(a.ch) == TextDirection.rtl ? 1.9 : 1.3,
                    ),
                  ),
                  ltr(
                    Text(
                      kWebsite.isEmpty
                          ? a.s('appName')
                          : '${a.s('appName')} · $kWebsite',
                      style: fnt('Lato', size: 13, c: creamMuted),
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

  /// What the old end-of-chapter buttons offered; the printed page has no room for them.
  void _moreSheet() => openSheet(a, (ctx) {
    void leave(VoidCallback f) {
      Navigator.of(ctx).pop();
      f();
    }

    Widget row(IconData icon, String text, VoidCallback f) => tile(
      a,
      onTap: () => leave(f),
      leading: Icon(icon, size: 22, color: a.t.fg),
      title: Text(text, style: fnt(a.ui.family, size: 16, c: a.t.fg, h: 1.4)),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        group(a, [
          row(Icons.ios_share, a.s('shareChapter'), _shareSheet),
          row(Icons.headphones_outlined, a.s('audio'), () => a.go('audio')),
          row(
            Icons.open_in_new,
            a.s('readMore'),
            () => openUrl(a, 'https://aboutislam.net'),
          ),
          row(Icons.help_outline, a.s('askQ'), () => a.go('ask')),
          row(Icons.flag_outlined, a.s('report'), () => a.go('report')),
        ]),
        const SizedBox(height: 16),
        Row(
          spacing: 8,
          children: [
            Expanded(
              child: Text(
                a.s('helpful'),
                style: fnt(a.ui.family, size: 15, c: a.t.fg, h: 1.4),
              ),
            ),
            for (final (k, v) in [('yes', 1), ('no', 2)])
              choice(
                a,
                on: helpful == v,
                onTap: () => leave(() => setState(() => helpful = v)),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 18),
                  child: Text(
                    a.s(k),
                    style: fnt(a.ui.family, size: 15, c: a.t.fg),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 14),
        Text(
          a.s('courtesy'),
          textAlign: TextAlign.center,
          style: fnt(a.ui.family, size: 13, c: a.t.muted),
        ),
      ],
    );
  });

  // ---------------------------------------------------------------- pages
  /// The lines of a block that fall on this page. The whole block is laid out and the rest clipped
  /// away, so justified lines break exactly where they do on the neighbouring page.
  Widget _piece(int ch, Piece p) {
    final s = p.set;
    Widget text = p.block < 0
        ? Semantics(
            header: p.block == -1,
            child: Text.rich(
              s.span,
              textAlign: s.align,
              textDirection: s.dir,
              strutStyle: s.strut,
            ),
          )
        : _selectable(ch, p);
    if (!p.whole) {
      text = SizedBox(
        height: (p.to - p.from) * p.lineH,
        child: ClipRect(
          child: OverflowBox(
            alignment: Alignment.topCenter,
            minHeight: 0,
            maxHeight: double.infinity,
            child: Transform.translate(
              offset: Offset(0, -p.from * p.lineH),
              child: text,
            ),
          ),
        ),
      );
    }
    if (s.inset > 0) {
      text = Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: s.inset,
            child: p.from == 0
                ? Text(s.marker, strutStyle: s.strut, style: s.style)
                : null,
          ),
          Expanded(child: text),
        ],
      );
    }
    return Padding(
      padding: EdgeInsets.only(top: p.gap),
      child: dirw(s.dir, SizedBox(width: double.infinity, child: text)),
    );
  }

  /// Dedication and the closing verse, in their frames from the book.
  Widget _framedPage(int ch, String which, BookLayout l) {
    final bi = l.bodyLang(ch);
    final dedication = which == 'Dedication';
    final bs = book[ch].blocksFor(bi);
    TextStyle sized(TextStyle s, double k) =>
        s.copyWith(fontSize: s.fontSize! * k);
    // the reference is printed under the verse, not in the heading
    final title = a.titleOf(ch).replaceFirst(RegExp(r'\s*\(.*\)$'), '');
    final titleStyle = fnt(
      a.fontOf(ch),
      size: l.px * (dedication ? 1.02 : 1.25),
      w: FontWeight.w900,
      c: a.t.fg,
      h: a.dirOf(ch) == TextDirection.rtl ? 2 : 1.3,
    );
    List<Setting> settings(double k) => [
      for (final b in bs)
        Setting(
          style: sized(l.bodyStyle(ch), k),
          align: dedication
              ? TextAlign.center
              : b.t == 'h' || bi == 1
              ? TextAlign.start
              : TextAlign.justify,
          dir: langs[bi].rtl ? TextDirection.rtl : TextDirection.ltr,
          text: bi == 0 ? curly(b.x) : b.x,
          indent: !dedication && b.t != 'h' && !langs[bi].rtl,
        ),
    ];
    double height(double k, double width) {
      double of(InlineSpan s, StrutStyle? strut, double w) {
        final tp = TextPainter(
          text: s,
          textDirection: a.ctDir,
          strutStyle: strut,
          textScaler: l.scaler,
        )..layout(maxWidth: w);
        final h = tp.height;
        tp.dispose();
        return h;
      }

      return of(
            TextSpan(text: title, style: sized(titleStyle, k)),
            null,
            width,
          ) +
          l.px * k +
          settings(k).fold(0, (y, s) => y + of(s.span, s.strut, width - 3));
    }

    Widget text(double k) {
      final ss = settings(k);
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            title,
            textAlign: TextAlign.center,
            textDirection: a.dirOf(ch),
            style: sized(titleStyle, k),
          ),
          SizedBox(height: l.px * k),
          for (var i = 0; i < ss.length; i++)
            _selectable(ch, Piece(i, ss[i], 0, 1, 1, 0, 0, 0)),
        ],
      );
    }

    return dedication
        ? Framed.dedication(color: a.t.fg, height: height, child: text)
        : Framed.verse(color: a.t.fg, height: height, child: text);
  }

  void _jump(BookLayout l, int n) {
    final (ch, p) = l.locate(n);
    final page = l.pages(ch)[p];
    final first = page.isEmpty ? null : page.first;
    a.goCh(ch, block: first?.block ?? -1, off: first?.start ?? 0);
    _seen();
  }

  Widget _page(BookLayout l, int ch, int p, void Function(bool) turn) {
    final special = specialPage(ch);
    final n = l.number(ch, p);
    final opening = p == 0;
    final marked = a.marks.contains(ch);
    final front = special == 'Title page';
    return bookPage(
      a,
      l.size,
      header: readerHeader(
        a,
        l.size,
        top: backStrip(a, [
          iconBtn(
            marked ? Icons.bookmark : Icons.bookmark_border,
            () {
              final added = a.toggleMark(ch);
              snack(
                a,
                a.s(added ? 'bmAdded' : 'bmRemoved'),
                action: a.s('undo'),
                onAction: () => a.toggleMark(ch),
              );
            },
            color: marked ? gold : cream,
            size: 24,
            tip: a.s('bookmarks'),
          ),
          iconBtn(
            Icons.text_fields,
            _settingsSheet,
            color: cream,
            size: 24,
            tip: a.s('textSize'),
          ),
          iconBtn(
            Icons.more_horiz,
            _moreSheet,
            color: cream,
            size: 24,
            tip: a.s('more'),
          ),
        ]),
        // the chapter's first page already has its name below, so it carries the book's
        text: front
            ? null
            : opening
            ? a.sc('appName')
            : a.titleOf(ch),
        font: opening ? a.ct.family : a.fontOf(ch),
      ),
      foot: ReaderFoot(
        a,
        number: n,
        total: l.total,
        onTurn: turn,
        onJump: (n) => _jump(l, n),
      ),
      body: front
          ? titlePage(a)
          : special != null
          ? _framedPage(ch, special, l)
          : ClipRect(
              child: OverflowBox(
                alignment: Alignment.topCenter,
                minHeight: 0,
                maxHeight: double.infinity,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  mainAxisSize: MainAxisSize.min,
                  children: [for (final x in l.pages(ch)[p]) _piece(ch, x)],
                ),
              ),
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
    final l = BookLayout.of(context, a);
    return ValueListenableBuilder(
      valueListenable: layoutTick,
      builder: (_, _, _) => BookPager<(int, int)>(
        a,
        pos: (a.ch, l.pageAt(a.ch, a.at[1], a.at[2])),
        next: (p) => p.$2 + 1 < l.pages(p.$1).length
            ? (p.$1, p.$2 + 1)
            : p.$1 + 1 < chapters.length
            ? (p.$1 + 1, 0)
            : null,
        prev: (p) => p.$2 > 0
            ? (p.$1, p.$2 - 1)
            : p.$1 > 0
            ? (p.$1 - 1, l.pages(p.$1 - 1).length - 1)
            : null,
        onTurn: (p) {
          final page = l.pages(p.$1)[p.$2];
          final first = page.isEmpty ? null : page.first;
          a.goCh(p.$1, block: first?.block ?? -1, off: first?.start ?? 0);
          _seen();
        },
        foot: ReaderFoot.reach(l.size),
        page: (p, turn) => _page(l, p.$1, p.$2, turn),
      ),
    );
  }
}
