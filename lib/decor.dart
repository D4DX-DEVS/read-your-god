import 'package:flutter/material.dart';

import 'state.dart';

/// Where the wine-red top of a page meets the paper.
enum Edge { wave, hill }

/// The wine-red top of a page. The paper rises over its last [dip] pixels as a [wave] or a [hill].
class HeaderPainter extends CustomPainter {
  final Edge edge;
  final double dip;
  final Color paper;
  final bool dark;
  const HeaderPainter({
    required this.edge,
    required this.dip,
    required this.paper,
    required this.dark,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final all = Offset.zero & size;
    canvas.drawRect(
      all,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: dark
              ? const [Color(0xFF2E0717), Color(0xFF560D2D)]
              : const [Color(0xFF560829), Color(0xFF8E2450)],
        ).createShader(all),
    );
    // light falling in from the upper right
    canvas.drawRect(
      all,
      Paint()
        ..shader = RadialGradient(
          center: const Alignment(0.55, -0.1),
          radius: 0.9,
          colors: [
            const Color(0xFFF2B8A8).withValues(alpha: dark ? 0.1 : 0.24),
            const Color(0x00F2B8A8),
          ],
        ).createShader(all),
    );
    // the band ends inside the paper, so no line of it shows below
    Path wave(double lift) => Path()
      ..moveTo(0, h - dip * 0.3 - lift)
      ..cubicTo(
        w * 0.22,
        h + dip * 0.12 - lift,
        w * 0.4,
        h - dip * 0.95 - lift,
        w * 0.7,
        h - dip * 0.86 - lift,
      )
      ..cubicTo(
        w * 0.85,
        h - dip * 0.8 - lift,
        w * 0.94,
        h - dip * 0.55 - lift,
        w,
        h - dip * 0.62 - lift,
      )
      ..lineTo(w, lift > 0 ? h : h + 1)
      ..lineTo(0, lift > 0 ? h : h + 1)
      ..close();
    Path hill(double lift) => Path()
      ..moveTo(0, h - lift)
      ..cubicTo(
        w * 0.22,
        h - dip * 0.75 - lift,
        w * 0.36,
        h - dip - lift,
        w * 0.5,
        h - dip - lift,
      )
      ..cubicTo(
        w * 0.64,
        h - dip - lift,
        w * 0.78,
        h - dip * 0.75 - lift,
        w,
        h - lift,
      )
      ..lineTo(w, lift > 0 ? h : h + 1)
      ..lineTo(0, lift > 0 ? h : h + 1)
      ..close();
    final shape = edge == Edge.wave ? wave : hill;
    canvas.drawPath(
      shape(dip * 0.16),
      Paint()..color = const Color(0xFFFAD3AE).withValues(alpha: 0.5),
    );
    canvas.drawPath(shape(0), Paint()..color = paper);
  }

  @override
  bool shouldRepaint(HeaderPainter old) =>
      old.edge != edge ||
      old.dip != dip ||
      old.paper != paper ||
      old.dark != dark;
}

/// Sand-coloured waves at the foot of a page.
class FootWaves extends StatelessWidget {
  final AppState a;
  final double height;
  const FootWaves(this.a, {super.key, this.height = 120});
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: CustomPaint(
      size: Size(double.infinity, height),
      painter: _FootPainter(a.t.chip),
    ),
  );
}

class _FootPainter extends CustomPainter {
  final Color color;
  const _FootPainter(this.color);
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final p = Paint()..color = color.withValues(alpha: 0.6);
    canvas.drawPath(
      Path()
        ..moveTo(0, h * 0.42)
        ..cubicTo(w * 0.25, h * 0.75, w * 0.6, h * 0.55, w, h * 0.05)
        ..lineTo(w, h)
        ..lineTo(0, h)
        ..close(),
      p,
    );
    canvas.drawPath(
      Path()
        ..moveTo(0, h * 0.72)
        ..cubicTo(w * 0.3, h * 0.4, w * 0.6, h * 1.0, w, h * 0.55)
        ..lineTo(w, h)
        ..lineTo(0, h)
        ..close(),
      p,
    );
  }

  @override
  bool shouldRepaint(_FootPainter old) => old.color != color;
}

/// A drawn stack of two or three books, optionally with a magnifying glass over it.
class BookStack extends StatelessWidget {
  final double width;
  final int count;
  final bool glass;
  const BookStack(this.width, {super.key, this.count = 2, this.glass = false});
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: CustomPaint(
      size: Size(width, width * (44 + 27.0 * count) / 150),
      painter: _StackPainter(count, glass),
    ),
  );
}

class _StackPainter extends CustomPainter {
  final int count;
  final bool glass;
  const _StackPainter(this.count, this.glass);

  static const _wine = [Color(0xFFA32B58), Color(0xFF6E0C34)];
  static const _sand = [Color(0xFFFBE3C2), Color(0xFFE9BE8C)];

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 150); // drawn 150 units wide
    final floor = 44 + 27.0 * count;
    canvas.drawOval(
      Rect.fromLTWH(12, floor - 24, 132, 22),
      Paint()
        ..color = const Color(0x4D3A0618)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5),
    );
    for (var i = 0; i < count; i++) {
      final fromTop = count - 1 - i;
      _book(
        canvas,
        Offset(i.isEven ? 5 : 13, 2 + fromTop * 27),
        count == 3 && i == 1 ? _sand : _wine,
      );
    }
    if (glass) _glass(canvas);
    canvas.restore();
  }

  /// One closed book lying flat, its spine to the front left.
  void _book(Canvas canvas, Offset o, List<Color> cloth) {
    const thick = 25.0, board = 3.2;
    final l = o + const Offset(0, 24),
        b = o + const Offset(64, 0),
        r = o + const Offset(131, 11),
        f = o + const Offset(67, 35);
    Offset down(Offset p, double y) => p.translate(0, y);
    Path quad(Offset a, Offset b, Offset c, Offset d) =>
        Path()..addPolygon([a, b, c, d], true);
    final deep = Color.lerp(cloth[1], Colors.black, 0.28)!;

    // lower board
    canvas.drawPath(
      quad(down(l, thick - board), down(b, thick), down(r, thick - board), f)
        ..addPolygon([
          down(f, thick - board),
          down(r, thick - board),
          down(r, thick),
          down(f, thick),
        ], true),
      Paint()..color = deep,
    );
    // edges of the pages
    final p1 = Offset.lerp(f, r, 0.02)!, p2 = Offset.lerp(f, r, 0.965)!;
    final pages = quad(
      down(p1, board),
      down(p2, board),
      down(p2, thick - board),
      down(p1, thick - board),
    );
    canvas.drawPath(
      pages,
      Paint()
        ..shader = const LinearGradient(
          colors: [Color(0xFFE2B77F), Color(0xFFFFF0D6), Color(0xFFF3D3A2)],
          stops: [0, 0.35, 1],
        ).createShader(pages.getBounds()),
    );
    final leaf = Paint()
      ..color = const Color(0x66B07A45)
      ..strokeWidth = 0.5;
    for (var y = board + 2.4; y < thick - board; y += 2.6) {
      canvas.drawLine(down(p1, y), down(p2, y), leaf);
    }
    // spine, rounded towards the reader
    final spine = Path()
      ..moveTo(l.dx, l.dy)
      ..quadraticBezierTo(
        l.dx - 5,
        l.dy + thick * 0.5,
        l.dx + 1,
        l.dy + thick - 1,
      )
      ..lineTo(f.dx, f.dy + thick)
      ..quadraticBezierTo(f.dx + 4, f.dy + thick * 0.5, f.dx, f.dy)
      ..close();
    canvas.drawPath(
      spine,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [cloth[0], cloth[1], deep],
          stops: const [0.1, 0.55, 1],
        ).createShader(spine.getBounds()),
    );
    final gold = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = const Color(0xFFEFB45C);
    for (final t in const [0.09, 0.14, 0.84, 0.89]) {
      final x = Offset.lerp(l, f, t)!;
      canvas.drawPath(
        Path()
          ..moveTo(x.dx, x.dy)
          ..quadraticBezierTo(
            x.dx - 2.5 + 5 * t,
            x.dy + thick / 2,
            x.dx,
            x.dy + thick - 0.4,
          ),
        gold,
      );
    }
    // upper board
    canvas.drawPath(
      quad(f, r, down(r, board), down(f, board)),
      Paint()..color = deep,
    );
    final top = quad(l, b, r, f);
    canvas.drawPath(
      top,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topRight,
          end: Alignment.bottomLeft,
          colors: [Color.lerp(cloth[0], Colors.white, 0.14)!, cloth[1]],
        ).createShader(top.getBounds()),
    );
    Offset inset(Offset p) => Offset.lerp(p, o + const Offset(65.5, 17.5), .1)!;
    canvas.drawPath(
      quad(inset(l), inset(b), inset(r), inset(f)),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.7
        ..color = Colors.white.withValues(alpha: 0.22),
    );
  }

  void _glass(Canvas canvas) {
    const c = Offset(98, 25), r = 20.0;
    const from = Offset(112, 39.5), to = Offset(133, 60);
    final stick = Paint()..strokeCap = StrokeCap.round;
    canvas.drawLine(
      from,
      to,
      stick
        ..color = const Color(0xFF9A5B1B)
        ..strokeWidth = 8,
    );
    canvas.drawLine(
      from,
      to,
      stick
        ..color = const Color(0xFFF0B455)
        ..strokeWidth = 4.6,
    );
    canvas.drawCircle(c, r, Paint()..color = const Color(0x66FFF3DF));
    canvas.drawCircle(
      c,
      r,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..color = const Color(0xFFB36F22),
    );
    canvas.drawCircle(
      c,
      r + 0.4,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6
        ..color = const Color(0xFFF7C673),
    );
    canvas.drawArc(
      Rect.fromCircle(center: c, radius: r - 6),
      3.5,
      1.1,
      false,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeWidth = 2.4
        ..color = Colors.white70,
    );
  }

  @override
  bool shouldRepaint(_StackPainter old) =>
      old.count != count || old.glass != glass;
}

/// An open book, seen from the reader's side.
class OpenBook extends StatelessWidget {
  final double width;
  const OpenBook(this.width, {super.key});
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: CustomPaint(
      size: Size(width, width * 0.5),
      painter: const _OpenBookPainter(),
    ),
  );
}

class _OpenBookPainter extends CustomPainter {
  const _OpenBookPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 100); // drawn 100 by 50
    // the board, then the thickness of the pages, then the open pages themselves
    void both(Path left, Paint paint) {
      canvas.drawPath(left, paint);
      canvas.save();
      canvas.translate(100, 0);
      canvas.scale(-1, 1);
      canvas.drawPath(left, paint);
      canvas.restore();
    }

    Path page(double y, double out) => Path()
      ..moveTo(50, 11 + y)
      ..cubicTo(40, 2 + y, 24, 1 + y, 13 - out, 4 + y)
      ..lineTo(4 - out, 38 + y)
      ..cubicTo(20, 33 + y, 40, 34 + y, 50, 43 + y)
      ..close();
    both(page(4.5, 3), Paint()..color = const Color(0xFF5E0A2C));
    both(page(3.4, 2), Paint()..color = const Color(0xFFEFB45C));
    both(page(1.8, 0.8), Paint()..color = const Color(0xFFE3BE8E));
    both(
      page(0, 0),
      Paint()
        ..shader = const LinearGradient(
          colors: [Color(0xFFFFFDF7), Color(0xFFFFF4E1), Color(0xFFDDB98C)],
          stops: [0, 0.7, 1],
        ).createShader(const Rect.fromLTWH(4, 0, 46, 44)),
    );
    final ink = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.9
      ..color = const Color(0x739A6A4A);
    for (var i = 0; i < 5; i++) {
      final y = 9.5 + i * 5.2, x = 15.5 - i * 1.3;
      both(
        Path()
          ..moveTo(x, y)
          ..cubicTo(26, y - 2.6, 38, y - 1, 46, y + 5),
        ink,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_OpenBookPainter old) => false;
}
