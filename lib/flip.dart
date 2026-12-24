import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import 'state.dart';
import 'widgets.dart';

/// Draws a page as a sheet of paper that curls over a cylinder and turns towards the spine.
/// The spine is on the left; [rtl] books are bound on the right. The animation's value says how
/// far the sheet has turned: 0 = lying flat, 1 = gone.
class CurlPainter extends SnapshotPainter {
  final Animation<double> turn;
  final bool rtl;
  final Color paper;
  CurlPainter(this.turn, {required this.rtl, required this.paper}) {
    turn.addListener(notifyListeners);
  }

  @override
  void dispose() {
    turn.removeListener(notifyListeners);
    super.dispose();
  }

  static const _cols = 48, _rows = 10;

  @override
  void paint(
    PaintingContext context,
    Offset offset,
    Size size,
    PaintingContextCallback painter,
  ) => painter(context, offset);

  @override
  void paintSnapshot(
    PaintingContext context,
    Offset offset,
    Size size,
    ui.Image image,
    Size sourceSize,
    double pixelRatio,
  ) {
    final t = turn.value.clamp(0.0, 1.0);
    if (t >= 1) return;
    final canvas = context.canvas;
    final w = size.width, h = size.height;
    // The lower corner leads, so the fold is tilted at first and straightens as the page goes over.
    final tilt = 0.28 * (1 - t);
    final nx = math.cos(tilt), ny = math.sin(tilt);
    final r = w * 0.11;
    final fold = ui.lerpDouble(w * nx + h * ny, -r, t)!;

    Offset at(double x, double y) {
      final d = x * nx + y * ny - fold;
      if (d <= 0) return Offset(x, y);
      final moved = d < math.pi * r
          ? r * math.sin(d / r)
          : -(d - math.pi * r); // past the half turn: lying flat, face down
      return Offset(x + (moved - d) * nx, y + (moved - d) * ny);
    }

    canvas.save();
    canvas.translate(offset.dx, offset.dy);
    if (rtl) {
      canvas.translate(w, 0);
      canvas.scale(-1, 1);
    }

    double foldX(double y, [double shift = 0]) => (fold + shift - y * ny) / nx;

    // Shadow on the page underneath, just past the curl.
    final fade = math.min(1.0, t * 8);
    final under = Path()
      ..moveTo(foldX(0), 0)
      ..lineTo(foldX(0, r), 0)
      ..lineTo(foldX(h, r), h)
      ..lineTo(foldX(h), h)
      ..close();
    canvas.drawPath(
      under,
      Paint()
        ..color = Colors.black.withValues(alpha: 0.38 * fade)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, r * 0.4),
    );

    // Mesh: `front` still shows the print, `back` is the bare reverse of the sheet.
    final front = <double>[], tex = <double>[], back = <double>[];
    final frontC = <int>[], backC = <int>[];
    final sx = image.width / w, sy = image.height / h;
    // on night pages the reverse is a little lighter, or the curl would vanish in the dark
    final reverse = paper.computeLuminance() < 0.2
        ? Color.lerp(paper, Colors.white, 0.2)!
        : paper;
    void corner(double x, double y, bool isBack) {
      final d = x * nx + y * ny - fold;
      final p = at(x, y);
      final bend = d <= 0 ? 0.0 : math.min(d / r, math.pi);
      if (isBack) {
        back.addAll([p.dx, p.dy]);
        // darkest where the sheet stands upright, paper-white once it lies down again
        final k = 0.72 + 0.24 * (1 - math.cos(bend)) / 2;
        backC.add(Color.lerp(Colors.black, reverse, k)!.toARGB32());
      } else {
        front.addAll([p.dx, p.dy]);
        tex.addAll([(rtl ? w - x : x) * sx, y * sy]);
        final g = (255 * (1 - 0.32 * (1 - math.cos(bend)))).round();
        frontC.add(0xFF000000 | g << 16 | g << 8 | g);
      }
    }

    for (var i = 0; i < _cols; i++) {
      for (var j = 0; j < _rows; j++) {
        final x0 = w * i / _cols, x1 = w * (i + 1) / _cols;
        final y0 = h * j / _rows, y1 = h * (j + 1) / _rows;
        for (final tri in [
          [(x0, y0), (x1, y0), (x0, y1)],
          [(x1, y0), (x1, y1), (x0, y1)],
        ]) {
          final cx = (tri[0].$1 + tri[1].$1 + tri[2].$1) / 3;
          final cy = (tri[0].$2 + tri[1].$2 + tri[2].$2) / 3;
          final isBack = cx * nx + cy * ny - fold > math.pi / 2 * r;
          for (final p in tri) {
            corner(p.$1, p.$2, isBack);
          }
        }
      }
    }

    if (front.isNotEmpty) {
      final v = ui.Vertices.raw(
        VertexMode.triangles,
        Float32List.fromList(front),
        textureCoordinates: Float32List.fromList(tex),
        colors: Int32List.fromList(frontC),
      );
      final shader = ImageShader(
        image,
        TileMode.clamp,
        TileMode.clamp,
        Matrix4.identity().storage,
        filterQuality: FilterQuality.medium,
      );
      canvas.drawVertices(v, BlendMode.modulate, Paint()..shader = shader);
      v.dispose();
      shader.dispose();
    }
    if (back.isNotEmpty) {
      // Shadow the lifted sheet throws on its own flat part.
      final lifted = Path()..moveTo(foldX(0), 0);
      for (var j = 0; j <= 12; j++) {
        final y = h * j / 12;
        final d = w * nx + y * ny - fold;
        final p = d > math.pi / 2 * r ? at(w, y) : Offset(foldX(y), y);
        lifted.lineTo(p.dx, p.dy);
      }
      lifted
        ..lineTo(foldX(h), h)
        ..close();
      canvas.drawPath(
        lifted,
        Paint()
          ..color = Colors.black.withValues(alpha: 0.3 * fade)
          ..maskFilter = MaskFilter.blur(BlurStyle.normal, r * 0.3),
      );
      final v = ui.Vertices.raw(
        VertexMode.triangles,
        Float32List.fromList(back),
        colors: Int32List.fromList(backC),
      );
      canvas.drawVertices(v, BlendMode.dst, Paint());
      v.dispose();
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(CurlPainter old) =>
      old.turn != turn || old.rtl != rtl || old.paper != paper;
}

/// Lays [top] over [under]. While [turning], the top page is drawn curled by [painter].
/// Pages are keyed, so a page keeps its state when it moves from one place to the other.
class _Sheets extends StatelessWidget {
  final Widget? under;
  final Widget top;
  final bool turning;

  /// The page that is leaving or not chosen yet: it takes no taps and is hidden from screen readers.
  final Widget? passive;
  final SnapshotController on, off;
  final CurlPainter painter;
  const _Sheets({
    required this.under,
    required this.top,
    required this.turning,
    required this.passive,
    required this.on,
    required this.off,
    required this.painter,
  });

  Widget _sheet(Widget page, bool curled) => IgnorePointer(
    key: page.key,
    ignoring: identical(page, passive),
    child: ExcludeSemantics(
      excluding: identical(page, passive),
      child: ExcludeFocus(
        excluding: identical(page, passive),
        child: SnapshotWidget(
          controller: curled ? on : off,
          mode: SnapshotMode.permissive,
          painter: painter,
          child: page,
        ),
      ),
    ),
  );

  @override
  Widget build(BuildContext context) => Stack(
    fit: StackFit.expand,
    clipBehavior: Clip.none,
    children: [if (under != null) _sheet(under!, false), _sheet(top, turning)],
  );
}

/// Turns a page whenever [child] is replaced by one with another key.
class PageFlip extends StatefulWidget {
  final Widget child;
  final bool backward, rtl;
  final Color paper;
  const PageFlip({
    super.key,
    required this.child,
    required this.backward,
    required this.rtl,
    required this.paper,
  });
  @override
  State<PageFlip> createState() => _PageFlipState();
}

class _PageFlipState extends State<PageFlip>
    with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 650),
  );
  late final ease = CurvedAnimation(parent: c, curve: Curves.easeInOutCubic);
  final on = SnapshotController(allowSnapshotting: true);
  final off = SnapshotController();
  late CurlPainter painter = _painter();
  Widget? old;
  bool backward = false;

  CurlPainter _painter() =>
      CurlPainter(ease, rtl: widget.rtl, paper: widget.paper);

  @override
  void didUpdateWidget(PageFlip prev) {
    super.didUpdateWidget(prev);
    if (prev.rtl != widget.rtl || prev.paper != widget.paper) {
      final p = painter;
      painter = _painter();
      WidgetsBinding.instance.addPostFrameCallback((_) => p.dispose());
    }
    if (prev.child.key == widget.child.key) return;
    if (MediaQuery.disableAnimationsOf(context)) {
      old = null;
      return;
    }
    old = prev.child;
    backward = widget.backward;
    on.clear();
    final done = backward ? c.reverse(from: 1) : c.forward(from: 0);
    done.whenComplete(() {
      if (mounted) setState(() => old = null);
    });
  }

  @override
  void dispose() {
    painter.dispose();
    ease.dispose();
    c.dispose();
    on.dispose();
    off.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => _Sheets(
    under: old == null ? null : (backward ? old : widget.child),
    top: old == null || backward ? widget.child : old!,
    turning: old != null,
    passive: old,
    on: on,
    off: off,
    painter: painter,
  );
}

/// Pages turned by dragging, or by tapping the outer margins. [pos] is the open page.
class BookPager<T> extends StatefulWidget {
  final AppState a;
  final T pos;
  final T? Function(T) next, prev;

  /// Builds a page; its second argument turns to the next (true) or previous page.
  final Widget Function(T, void Function(bool forward)) page;
  final ValueChanged<T> onTurn;
  final double foot; // height at the bottom where swipes do not turn the page
  const BookPager(
    this.a, {
    super.key,
    required this.pos,
    required this.next,
    required this.prev,
    required this.page,
    required this.onTurn,
    this.foot = 0,
  });
  @override
  State<BookPager<T>> createState() => _BookPagerState<T>();
}

class _BookPagerState<T> extends State<BookPager<T>>
    with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 520),
  );
  final on = SnapshotController(allowSnapshotting: true);
  final off = SnapshotController();
  late CurlPainter painter = _painter();
  T? other; // the page being turned to
  bool forward = true;

  CurlPainter _painter() =>
      CurlPainter(c, rtl: widget.a.rtl, paper: widget.a.t.bg);

  @override
  void didUpdateWidget(BookPager<T> prev) {
    super.didUpdateWidget(prev);
    if (painter.rtl != widget.a.rtl || painter.paper != widget.a.t.bg) {
      final p = painter;
      painter = _painter();
      WidgetsBinding.instance.addPostFrameCallback((_) => p.dispose());
    }
  }

  @override
  void dispose() {
    painter.dispose();
    c.dispose();
    on.dispose();
    off.dispose();
    super.dispose();
  }

  bool _begin(bool fwd) {
    if (c.isAnimating) return false;
    final to = fwd ? widget.next(widget.pos) : widget.prev(widget.pos);
    if (to == null) return false;
    on.clear();
    c.value = fwd ? 0 : 1;
    setState(() {
      other = to;
      forward = fwd;
    });
    return true;
  }

  Future<void> _finish(bool turn) async {
    final to = other;
    if (to == null) return;
    final end = turn == forward ? 1.0 : 0.0;
    await c.animateTo(end, curve: Curves.easeOutCubic);
    if (!mounted) return;
    setState(() => other = null);
    if (turn) widget.onTurn(to);
  }

  void turn(bool fwd) {
    if (MediaQuery.disableAnimationsOf(context)) {
      final to = fwd ? widget.next(widget.pos) : widget.prev(widget.pos);
      if (to != null) widget.onTurn(to);
    } else if (_begin(fwd)) {
      _finish(true);
    }
  }

  /// Finger movement towards the spine, whichever side it is on.
  double _toSpine(double dx) => widget.a.rtl ? dx : -dx;

  // Swipes are followed from raw pointer events: selectable text claims fast sideways drags for
  // itself in the gesture arena, and a quick flick would then not turn the page.
  int? _finger;
  Offset _from = Offset.zero;
  Duration _down = Duration.zero;
  bool _dragging = false;
  VelocityTracker? _speed;

  void _pointerDown(PointerDownEvent e) {
    if (_finger != null) {
      _pointerEnd(false); // a second finger ends the turn
      _finger = -1;
      return;
    }
    if (e.kind == PointerDeviceKind.mouse) return; // selects text
    if (e.localPosition.dy > context.size!.height - widget.foot) return;
    _finger = e.pointer;
    _from = e.position;
    _down = e.timeStamp;
    _speed = VelocityTracker.withKind(e.kind);
  }

  void _pointerMove(PointerMoveEvent e) {
    if (e.pointer != _finger) return;
    _speed!.addPosition(e.timeStamp, e.position);
    if (!_dragging) {
      final d = e.position - _from;
      if (d.distance < 10) return;
      // up-down movement, or a drag that began as a long press on a word, is not a page turn
      if (d.dx.abs() < d.dy.abs() * 1.3 ||
          e.timeStamp - _down > const Duration(milliseconds: 450) ||
          !_begin(_toSpine(d.dx) > 0)) {
        _finger = -1;
        return;
      }
      _dragging = true;
    }
    c.value += _toSpine(e.delta.dx) / context.size!.width;
  }

  void _pointerEnd(bool lifted) {
    if (_dragging) {
      final v = lifted
          ? _toSpine(_speed!.getVelocity().pixelsPerSecond.dx)
          : 0.0;
      final moved = forward ? c.value : 1 - c.value;
      final flung = forward ? v : -v;
      _finish(lifted && (flung > 250 || (moved > 0.35 && flung > -250)));
    }
    _dragging = false;
    _finger = null;
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    final open = KeyedSubtree(
      key: ValueKey(widget.pos),
      child: widget.page(widget.pos, turn),
    );
    final turning = other != null;
    final to = turning
        ? KeyedSubtree(
            key: ValueKey(other),
            child: widget.page(other as T, turn),
          )
        : null;
    return Semantics(
      customSemanticsActions: {
        CustomSemanticsAction(label: a.s('next')): () => turn(true),
        CustomSemanticsAction(label: a.s('prev')): () => turn(false),
      },
      child: Listener(
        onPointerDown: _pointerDown,
        onPointerMove: _pointerMove,
        onPointerUp: (_) => _pointerEnd(true),
        onPointerCancel: (_) => _pointerEnd(false),
        child: GestureDetector(
          behavior: HitTestBehavior.translucent,
          excludeFromSemantics: true,
          onTapUp: (d) {
            final x = d.localPosition.dx / context.size!.width;
            if (x > 0.14 && x < 0.86) return;
            turn((x > 0.5) != a.rtl);
          },
          child: _Sheets(
            under: turning ? (forward ? to : open) : null,
            top: turning && !forward ? to! : open,
            turning: turning,
            passive: to,
            on: on,
            off: off,
            painter: painter,
          ),
        ),
      ),
    );
  }
}

// ------------------------------------------------------------ cover

const _cloth = wine, _foil = Color(0xFFF3C98A);

/// Front cover. The booklet's PDF has no cover artwork, so this one is drawn from its title page.
/// To use the printed cover, replace the body of [build] with
/// `Image.asset('assets/book/cover.png', fit: BoxFit.fill)`.
class BookCover extends StatelessWidget {
  final AppState a;
  const BookCover(this.a, {super.key});

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (_, box) {
      final k = box.maxWidth / 312; // the printed page is 312 points wide
      final family = a.ui.family;
      final tall = a.lang == 'ur' ? 1.9 : 1.3;
      Widget line(String s, double size, FontWeight w) => Text(
        s,
        textAlign: TextAlign.center,
        textScaler: TextScaler.noScaling,
        style: fnt(family, size: size * k, w: w, c: _foil, h: tall),
      );
      final hinge = Alignment(a.rtl ? 1 : -1, 0);
      return DecoratedBox(
        decoration: const BoxDecoration(color: _cloth),
        child: DecoratedBox(
          // the groove where the board bends, beside the spine
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: hinge,
              end: -hinge,
              stops: const [0, 0.03, 0.055, 0.075, 0.1, 1],
              colors: const [
                Color(0x40000000),
                Color(0x00000000),
                Color(0x4D000000),
                Color(0x26FFFFFF),
                Color(0x00000000),
                Color(0x1F000000),
              ],
            ),
          ),
          child: Container(
            margin: EdgeInsetsDirectional.fromSTEB(
              38 * k,
              20 * k,
              20 * k,
              20 * k,
            ),
            padding: EdgeInsets.all(4 * k),
            decoration: BoxDecoration(
              border: Border.all(color: _foil, width: 1.6 * k),
            ),
            child: Container(
              padding: EdgeInsets.symmetric(horizontal: 16 * k),
              decoration: BoxDecoration(
                border: Border.all(color: _foil, width: 0.6 * k),
              ),
              child: Column(
                children: [
                  const Spacer(flex: 3),
                  BookTitle(a, color: _foil, width: 214 * k),
                  if (a.lang == 'en') ...[
                    SizedBox(height: 6 * k),
                    line('A Must Read for ALL', 13, FontWeight.w700),
                  ],
                  const Spacer(flex: 2),
                  logo(92 * k, color: _foil, stroke: 1.4, ring: 11),
                  const Spacer(flex: 3),
                  line(a.s('compiledBy'), 11.5, FontWeight.w400),
                  SizedBox(height: 26 * k),
                ],
              ),
            ),
          ),
        ),
      );
    },
  );
}

/// The title as lettered in the book for English; other languages use their own script.
class BookTitle extends StatelessWidget {
  final AppState a;
  final Color color;
  final double width;
  const BookTitle(
    this.a, {
    super.key,
    required this.color,
    required this.width,
  });

  @override
  Widget build(BuildContext context) => a.lang == 'en'
      ? Image.asset(
          'assets/book/title.png',
          width: width,
          color: color,
          semanticLabel: a.s('appName'),
        )
      : SizedBox(
          width: width,
          child: Text(
            a.s('appName'),
            textAlign: TextAlign.center,
            textScaler: TextScaler.noScaling,
            style: fnt(
              a.ui.family,
              size: width * 0.115,
              w: FontWeight.w900,
              c: color,
              h: a.lang == 'ur' ? 2 : 1.35,
            ),
          ),
        );
}

/// Shows the closed book for a moment, then swings the cover open onto [child]. Runs once per launch.
class BookOpening extends StatefulWidget {
  final AppState a;
  final Widget child;
  const BookOpening(this.a, {super.key, required this.child});
  @override
  State<BookOpening> createState() => _BookOpeningState();
}

class _BookOpeningState extends State<BookOpening>
    with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 2600),
  );
  static const _hold = 0.34; // share of the time the book stays closed
  bool started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (started) return;
    started = true;
    precacheImage(const AssetImage('assets/book/title.png'), context);
    if (MediaQuery.disableAnimationsOf(context)) {
      c.value = 1;
    } else {
      c.forward();
    }
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: c,
    child: KeyedSubtree(key: const ValueKey('page'), child: widget.child),
    builder: (context, page) {
      final open = ((c.value - _hold) / (1 - _hold)).clamp(0.0, 1.0);
      final done = open >= 1;
      final a = widget.a;
      final swing = Curves.easeInOutCubic.transform(open);
      final zoom = ui.lerpDouble(
        0.8,
        1,
        Curves.easeInOutCubic.transform(((open - 0.15) / 0.85).clamp(0, 1)),
      )!;
      final angle = swing * math.pi * 0.98;
      final side = a.rtl ? -1.0 : 1.0;
      final spine = Alignment(-side, 0);
      final dark = a.theme == 'dark';
      final edge = dark ? const Color(0xFF4A4642) : const Color(0xFFE9E4D8);
      final leaf = dark ? const Color(0xFF35322F) : const Color(0xFFCFC7B6);
      final lightBar = done || dark;
      final lightNav = done ? dark || a.isTab : dark;
      return AnnotatedRegion<SystemUiOverlayStyle>(
        value: SystemUiOverlayStyle(
          statusBarColor: Colors.transparent,
          systemNavigationBarColor: Colors.transparent,
          systemNavigationBarContrastEnforced: false,
          statusBarIconBrightness: lightBar
              ? Brightness.light
              : Brightness.dark,
          statusBarBrightness: lightBar ? Brightness.dark : Brightness.light,
          systemNavigationBarIconBrightness: lightNav
              ? Brightness.light
              : Brightness.dark,
        ),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: done || c.value >= _hold
              ? null
              : () => c.forward(from: _hold), // no need to wait
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: RadialGradient(
                radius: 1.1,
                colors: dark
                    ? const [Color(0xFF3B1A27), Color(0xFF1C1014)]
                    : const [Color(0xFFFFF1E4), Color(0xFFE9C5B4)],
              ),
            ),
            child: Transform.scale(
              scale: zoom,
              child: Stack(
                fit: StackFit.expand,
                clipBehavior: Clip.none,
                children: [
                  // the block of pages, seen past the cover's lower and outer edge
                  if (!done)
                    for (var i = 5; i > 0; i--)
                      Transform.translate(
                        offset: Offset(side * i * 1.6, i * 1.6),
                        child: DecoratedBox(
                          decoration: BoxDecoration(
                            color: edge,
                            border: Border.all(color: leaf, width: 0.6),
                            boxShadow: i == 5
                                ? const [
                                    BoxShadow(
                                      color: Color(0x59000000),
                                      blurRadius: 36,
                                      offset: Offset(0, 20),
                                    ),
                                  ]
                                : null,
                          ),
                        ),
                      ),
                  IgnorePointer(ignoring: !done, child: page),
                  if (!done)
                    IgnorePointer(
                      child: DecoratedBox(
                        // the cover's shadow slides off the page as it lifts
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: spine,
                            end: -spine,
                            colors: [
                              Colors.black.withValues(
                                alpha: 0.42 * (1 - swing),
                              ),
                              Colors.black.withValues(alpha: 0.1 * (1 - swing)),
                            ],
                          ),
                        ),
                      ),
                    ),
                  if (!done)
                    ExcludeSemantics(
                      child: Transform(
                        alignment: spine,
                        transform: Matrix4.identity()
                          ..setEntry(3, 2, 0.0007)
                          ..rotateY(side * angle),
                        child: angle < math.pi / 2
                            ? BookCover(a)
                            : DecoratedBox(
                                // inside of the board: endpaper with the cloth turned in
                                decoration: BoxDecoration(
                                  color: Color.lerp(
                                    Colors.black,
                                    edge,
                                    0.7 + 0.3 * swing,
                                  ),
                                  border: Border.all(color: _cloth, width: 8),
                                ),
                              ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      );
    },
  );
}
