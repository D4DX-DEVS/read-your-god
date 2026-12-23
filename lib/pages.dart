import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'data.dart';
import 'state.dart';

const pageMaxWidth = 600.0;

/// Space above the header capsule. The printed page leaves this margin blank; the app keeps its
/// few controls there.
const _stripH = 44.0, _headH = 36.0, _footH = 34.0;

/// Width kept free for the text cursor by SelectableText (2px cursor + 1px gap).
const _caret = 3.0;

/// Measures of one page of the book on this screen.
class PageSize {
  final double w, h;
  final EdgeInsets safe; // status bar and home indicator: blank paper
  const PageSize(this.w, this.h, this.safe);

  static PageSize of(BuildContext context) {
    final mq = MediaQuery.of(context);
    return PageSize(
      math.min(pageMaxWidth, mq.size.width - mq.viewPadding.horizontal),
      mq.size.height - mq.viewPadding.vertical,
      EdgeInsets.only(top: mq.viewPadding.top, bottom: mq.viewPadding.bottom),
    );
  }

  /// The margin at the spine is wider than the outer one, as in the printed book.
  double get inner => math.max(38, w * 0.115);
  double get outer => math.max(28, w * 0.085);
  double get textW => w - inner - outer;
  double get bodyH => math.max(120, h - _stripH - _headH - _footH - 34);

  @override
  bool operator ==(Object other) =>
      other is PageSize && other.w == w && other.h == h && other.safe == safe;
  @override
  int get hashCode => Object.hash(w, h, safe);
}

/// How one block of a chapter is set. Shown is the block's text from [skip], then [suffix].
class Setting {
  final TextStyle style;
  final TextAlign align;
  final TextDirection dir;
  final String text, suffix;
  final bool indent; // first line set in, as for every paragraph of the book
  final int skip;
  final double inset, gap; // left indent, space above
  final String marker; // bullet or number beside the first line
  const Setting({
    required this.style,
    required this.align,
    required this.dir,
    required this.text,
    this.indent = false,
    this.suffix = '',
    this.skip = 0,
    this.inset = 0,
    this.gap = 0,
    this.marker = '',
  });

  /// Space at the start of a justified line is dropped by the text engine, so the indent is a
  /// zero-width character with letter spacing. Half of the first character's spacing would push
  /// the line past the margin, hence the unspaced one before it.
  static const _joiner = '\u2060';
  int get _lead => indent ? 2 : 0;
  TextSpan get lead => TextSpan(
    children: [
      const TextSpan(text: _joiner),
      TextSpan(
        text: _joiner,
        style: TextStyle(letterSpacing: style.fontSize! * 1.25),
      ),
    ],
  );

  TextSpan get span => TextSpan(
    style: style,
    children: [
      if (indent) lead,
      TextSpan(text: '${text.substring(skip)}$suffix'),
    ],
  );
  StrutStyle get strut =>
      StrutStyle.fromTextStyle(style, forceStrutHeight: true);

  /// Position in the block's own text for a position in what is shown.
  int toText(int i) => (i - _lead + skip).clamp(skip, text.length);
}

/// Printed quotation marks for the straight ones in the English text. Each stays one character,
/// so positions in the text do not move.
String curly(String s) => s.replaceAllMapped(RegExp('["\']'), (m) {
  final opens = m.start == 0 || ' \n(["\'‘“—-'.contains(s[m.start - 1]);
  return m[0] == '"' ? (opens ? '“' : '”') : (opens ? '‘' : '’');
});

/// Lines [from]..[to] of a block, as they sit on one page.
class Piece {
  final int
  block; // index in the chapter; -1 is the chapter title, -2 the translation notice
  final Setting set;
  final int from, to, lines;
  final double lineH, gap;
  final int start; // position in the block's text of the first character shown
  const Piece(
    this.block,
    this.set,
    this.from,
    this.to,
    this.lines,
    this.lineH,
    this.gap,
    this.start,
  );
  bool get whole => from == 0 && to == lines;
}

/// Increases when more chapters have been laid out, so page numbers can fill in.
final layoutTick = ValueNotifier(0);

/// The book divided into pages for one screen size, text size and language.
class BookLayout {
  final AppState a;
  final PageSize size;
  final TextScaler scaler;
  final Object _key;
  final _pages = <int, List<List<Piece>>>{};
  BookLayout._(this.a, this.size, this.scaler, this._key);

  static BookLayout? _last;

  static BookLayout of(BuildContext context, AppState a) {
    final size = PageSize.of(context);
    final scaler = MediaQuery.textScalerOf(context);
    final key = (book, a.cl, a.lang, a.size, a.space, a.theme, size, scaler);
    var l = _last;
    if (l == null || l._key != key) {
      l = _last = BookLayout._(a, size, scaler, key);
      l._layoutRest();
    }
    return l;
  }

  /// Lays out the whole book a few milliseconds per frame.
  void _layoutRest() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_last != this) return;
      final sw = Stopwatch()..start();
      for (var i = 0; i < book.length && sw.elapsedMilliseconds < 7; i++) {
        pages(i);
      }
      if (_pages.length < book.length) {
        _layoutRest();
        WidgetsBinding.instance.scheduleFrame();
      } else {
        layoutTick.value++;
      }
    });
  }

  List<List<Piece>> pages(int ch) => _pages[ch] ??= _paginate(ch);

  /// Number printed on page [p] of chapter [ch]; null until every earlier chapter is laid out.
  int? number(int ch, int p) {
    var n = p + 1;
    for (var i = 0; i < ch; i++) {
      final ps = _pages[i];
      if (ps == null) return null;
      n += ps.length;
    }
    return n;
  }

  /// The page of [ch] that shows position [at] (block, character).
  int pageAt(int ch, int block, int off) {
    final ps = pages(ch);
    for (var p = ps.length - 1; p > 0; p--) {
      if (ps[p].isEmpty) continue;
      final f = ps[p].first;
      if (f.block < block || (f.block == block && f.start <= off)) return p;
    }
    return 0;
  }

  int bodyLang(int ch) => a.isMissing(ch) ? 0 : a.ci;

  double get px => const [14.0, 16.0, 18.0, 21.0, 25.0][a.size - 1];

  TextStyle bodyStyle(int ch) {
    final bi = bodyLang(ch);
    return fnt(
      langs[bi].family,
      size: px,
      c: a.t.fg,
      h: const [
        [1.15, 1.35, 1.6], // the first is the printed book's own spacing
        [1.5, 1.7, 1.9],
        [1.5, 1.7, 1.9],
        [2.2, 2.4, 2.6],
      ][bi][a.space],
    );
  }

  TextStyle heavy(TextStyle s, double k) => fnt(
    s.fontFamily!,
    size: s.fontSize! * k,
    w: FontWeight.w900,
    c: s.color,
    h: s.height,
  );

  static final _url = RegExp(r'^(https?://|www\.)\S+$');
  static bool isUrl(String x) => _url.hasMatch(x.trim());
  static final _number = RegExp(r'^[0-9०-९۰-۹٠-٩]{1,2}[.)]\s+');

  List<(int, Setting)> _settings(int ch) {
    final bi = bodyLang(ch);
    final rtl = langs[bi].rtl;
    final dir = rtl ? TextDirection.rtl : TextDirection.ltr;
    final body = bodyStyle(ch);
    final line = body.fontSize! * body.height!;
    // Long Malayalam words leave wide holes when justified in a narrow column.
    final just = bi == 1 ? TextAlign.start : TextAlign.justify;
    // Urdu type takes no indent, so its paragraphs are set further apart instead.
    final para = rtl ? 0.45 : 0.25;
    final titleFont = fnt(
      a.fontOf(ch),
      size: px,
      c: a.t.fg,
      h: a.dirOf(ch) == TextDirection.rtl ? 2 : 1.25,
    );
    final out = <(int, Setting)>[
      (
        -1,
        Setting(
          style: heavy(titleFont, 1.32),
          align: TextAlign.center,
          dir: a.dirOf(ch),
          text: a.titleOf(ch),
          gap: px * 1.7,
        ),
      ),
    ];
    final note = a.isMissing(ch)
        ? a.s('notice')
        : a.isDraft(ch)
        ? a.s('draftTr')
        : null;
    if (note != null) {
      out.add((
        -2,
        Setting(
          style: fnt(
            a.ui.family,
            size: px * 0.72,
            c: a.t.muted,
            h: a.lang == 'ur' ? 2 : 1.5,
          ),
          align: TextAlign.center,
          dir: a.uiDir,
          text: note,
          gap: px * 0.5,
        ),
      ));
    }
    final bs = book[ch].blocksFor(bi);
    for (var i = 0; i < bs.length; i++) {
      final b = bs[i];
      final x = bi == 0 ? curly(b.x) : b.x;
      final before = i == 0 ? '' : bs[i - 1].t;
      final first = i == 0;
      double gap(double lines) => first ? px * 2.4 : line * lines;
      switch (b.t) {
        case 'h':
          out.add((
            i,
            Setting(
              style: heavy(body, 1),
              align: TextAlign.start,
              dir: dir,
              text: x,
              gap: gap(0.4),
            ),
          ));
        case 'li':
          final m = _number.firstMatch(b.x);
          out.add((
            i,
            Setting(
              style: body,
              align: just,
              dir: dir,
              text: x,
              skip: m?.end ?? 0,
              marker: m == null ? '•' : b.x.substring(0, m.end).trim(),
              inset: px * (m == null ? 1 : 1.5),
              gap: gap(0.15),
            ),
          ));
        case 'verse':
          final listed =
              before == 'verse' ||
              (first && bs.length > 1 && bs[1].t == 'verse');
          final centred = b.x.contains('\n');
          out.add((
            i,
            Setting(
              style: body,
              align: centred ? TextAlign.center : just,
              dir: dir,
              text: x,
              indent: !rtl && !listed && !centred,
              suffix: b.r.isEmpty
                  ? ''
                  : '${centred ? '\n' : ' '}[${a.sc('quran')}, \u2066${b.r}\u2069]',
              gap: gap(listed ? 1.2 : para),
            ),
          ));
        case 'hadith':
          out.add((
            i,
            Setting(
              style: body,
              align: just,
              dir: dir,
              text: x,
              suffix: b.r.isEmpty ? '' : ' (${a.hadithSrc(b.r)})',
              gap: gap(1.2),
            ),
          ));
        case 'credit':
          out.add((
            i,
            Setting(
              style: fnt(
                body.fontFamily!,
                size: px * 0.82,
                c: a.t.fg,
                h: body.height,
              ),
              align: TextAlign.start,
              dir: dir,
              text: x,
              gap: gap(0.6),
            ),
          ));
        default:
          final url = isUrl(b.x);
          out.add((
            i,
            Setting(
              style: body,
              align: url ? TextAlign.start : just,
              dir: url ? TextDirection.ltr : dir,
              text: x,
              indent: !rtl && !url,
              gap: gap(para),
            ),
          ));
      }
    }
    return out;
  }

  List<List<Piece>> _paginate(int ch) {
    // Pages with their own design are always a single page.
    if (specialPage(ch) != null) return const [[]];
    final out = <List<Piece>>[[]];
    var y = 0.0;
    final items = _settings(ch);
    for (var k = 0; k < items.length; k++) {
      final (block, s) = items[k];
      final tp = TextPainter(
        text: s.span,
        textAlign: s.align,
        textDirection: s.dir,
        textScaler: scaler,
        strutStyle: s.strut,
      )..layout(maxWidth: size.textW - s.inset - _caret);
      final n = tp.computeLineMetrics().length;
      final lh = tp.height / n;
      // A heading never stays behind at the foot of a page without the text it introduces.
      final int keep = s.style.fontWeight == FontWeight.w900 && block >= 0
          ? n + 2
          : 1;
      int from = 0;
      while (from < n) {
        final empty = out.last.isEmpty;
        final gap = from > 0 || (empty && block >= 0) ? 0.0 : s.gap;
        final room = ((size.bodyH - y - gap) / lh + 0.001).floor();
        if (room < (from == 0 ? keep : 1) && !empty) {
          out.add([]);
          y = 0;
          continue;
        }
        final int to = math.min(n, from + math.max<int>(1, room));
        final at = tp
            .getPositionForOffset(
              Offset(
                s.dir == TextDirection.rtl ? tp.width : 0,
                (from + 0.5) * lh,
              ),
            )
            .offset;
        out.last.add(
          Piece(block, s, from, to, n, lh, gap, from == 0 ? 0 : s.toText(at)),
        );
        y += gap + (to - from) * lh;
        from = to;
      }
      tp.dispose();
    }
    return out;
  }
}

/// Chapters the book sets as designed pages rather than running text.
String? specialPage(int ch) {
  for (final t in const [
    'Title page',
    'Dedication',
    'Righteousness Defined (Quran 2:177)',
  ]) {
    if (ch >= 0 && ch == chIndex(t)) return t;
  }
  return null;
}

// ------------------------------------------------------------ page furniture

class _Dots extends StatelessWidget {
  final Color color;
  const _Dots(this.color);
  @override
  Widget build(BuildContext context) => CustomPaint(
    size: const Size(double.infinity, 1),
    painter: _DotPainter(color),
  );
}

class _DotPainter extends CustomPainter {
  final Color color;
  _DotPainter(this.color);
  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()..color = color;
    for (var x = 0.0; x < size.width; x += 2.2) {
      canvas.drawRect(Rect.fromLTWH(x, 0, 1, 1), p);
    }
  }

  @override
  bool shouldRepaint(_DotPainter old) => old.color != color;
}

/// The outlined capsule on a dotted rule that heads every page of the book.
Widget runningHead(
  AppState a,
  String text, {
  String? font,
  bool heading = false,
}) => SizedBox(
  height: _headH,
  child: Row(
    children: [
      Expanded(child: _Dots(a.t.muted)),
      Expanded(
        flex: 3,
        child: Semantics(
          header: heading,
          child: Container(
            height: 27,
            alignment: Alignment.center,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: a.t.fg, width: 1.3),
            ),
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                text,
                maxLines: 1,
                style: fnt(
                  font ?? a.ui.family,
                  size: 12.5,
                  w: FontWeight.w700,
                  c: a.t.fg,
                  h: 1.3,
                ),
              ),
            ),
          ),
        ),
      ),
      Expanded(child: _Dots(a.t.muted)),
    ],
  ),
);

/// The black capsule with the page number.
Widget folio(AppState a, int? n) => SizedBox(
  height: _footH,
  child: Row(
    children: [
      Expanded(child: _Dots(a.t.muted)),
      Container(
        height: 20,
        constraints: const BoxConstraints(minWidth: 30),
        alignment: Alignment.center,
        padding: const EdgeInsets.symmetric(horizontal: 7),
        decoration: BoxDecoration(
          color: a.t.fg,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Text(
          n == null ? '' : '$n',
          textScaler: TextScaler.noScaling,
          style: TextStyle(
            fontFamily: 'Times New Roman',
            fontFamilyFallback: const ['serif'],
            fontSize: 13,
            height: 1.1,
            color: a.t.bg,
          ),
        ),
      ),
      Expanded(child: _Dots(a.t.muted)),
    ],
  ),
);

/// One page of the book. [recto] pages (odd numbers) have the spine on their left.
Widget bookPage(
  AppState a,
  PageSize size, {
  required Widget body,
  Widget? head,
  Widget? foot,
  List<Widget> top = const [],
  Widget? nav, // tab bar: takes the place of the page number
  bool recto = true,
}) {
  final spineLeft = recto != a.rtl;
  final pad = EdgeInsets.only(
    left: spineLeft ? size.inner : size.outer,
    right: spineLeft ? size.outer : size.inner,
  );
  Widget strip(List<Widget> items) => SizedBox(
    height: _stripH,
    child: Padding(
      padding: EdgeInsets.symmetric(horizontal: size.outer - 14),
      child: Row(children: items),
    ),
  );
  return DecoratedBox(
    decoration: BoxDecoration(
      gradient: LinearGradient(
        // the page dips into the spine
        begin: spineLeft ? Alignment.centerLeft : Alignment.centerRight,
        end: spineLeft ? Alignment.centerRight : Alignment.centerLeft,
        stops: const [0, 0.035, 0.09],
        colors: [
          Color.alphaBlend(const Color(0x24000000), a.t.bg),
          Color.alphaBlend(const Color(0x0A000000), a.t.bg),
          a.t.bg,
        ],
      ),
    ),
    child: Column(
      children: [
        SizedBox(height: size.safe.top),
        strip(top),
        Padding(
          padding: pad,
          child: head ?? const SizedBox(height: _headH),
        ),
        const SizedBox(height: 14),
        Expanded(
          child: Padding(padding: pad, child: body),
        ),
        if (nav != null)
          nav
        else ...[
          const SizedBox(height: 10),
          Padding(
            padding: pad,
            child: foot ?? const SizedBox(height: _footH),
          ),
          SizedBox(height: size.safe.bottom + 10),
        ],
      ],
    ),
  );
}

/// An ornamental frame from the book. [child] is built with a type scale of at most 1 at which
/// [height] of the text, for a given scale and width, still fits inside.
class Framed extends StatelessWidget {
  final String asset;
  final Color color;
  final double aspect;

  /// The frame's own thickness as a share of its width (sides) and height (top and bottom).
  final double side, end;

  /// How far it reaches into the margins, as a share of the text's width.
  final double reach;
  final double Function(double scale, double width) height;
  final Widget Function(double scale) child;
  const Framed.dedication({
    super.key,
    required this.color,
    required this.height,
    required this.child,
  }) : asset = 'assets/book/dedication_frame.png',
       aspect = 224 / 172,
       side = 0.065,
       end = 0.15,
       reach = 1.056;
  const Framed.verse({
    super.key,
    required this.color,
    required this.height,
    required this.child,
  }) : asset = 'assets/book/verse_frame.png',
       aspect = 262 / 372,
       side = 0.145,
       end = 0.15,
       reach = 1.16;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (_, box) {
      final w = math.min(box.maxWidth * reach, box.maxHeight * aspect);
      final h = w / aspect;
      final iw = w * (1 - 2 * side), ih = h * (1 - 2 * end);
      var k = 1.0;
      while (k > 0.4 && height(k, iw) > ih) {
        k -= 0.03;
      }
      return OverflowBox(
        minWidth: 0,
        minHeight: 0,
        maxWidth: w,
        child: Container(
          width: w,
          height: h,
          decoration: BoxDecoration(
            image: DecorationImage(
              image: AssetImage(asset),
              fit: BoxFit.fill,
              colorFilter: ColorFilter.mode(color, BlendMode.srcIn),
            ),
          ),
          padding: EdgeInsets.symmetric(
            horizontal: w * side,
            vertical: h * end,
          ),
          child: Center(
            // whatever still does not fit at the smallest type is scaled down
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: SizedBox(width: iw, child: child(k)),
            ),
          ),
        ),
      );
    },
  );
}
