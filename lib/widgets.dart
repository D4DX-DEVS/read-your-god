import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import 'state.dart';

final navKey = GlobalKey<NavigatorState>();
final messengerKey = GlobalKey<ScaffoldMessengerState>();

/// A context that sits below the Navigator, for sheets and dialogs opened from plain functions.
BuildContext get overlayContext => navKey.currentState!.overlay!.context;

Widget dirw(TextDirection d, Widget child) =>
    Directionality(textDirection: d, child: child);
Widget ltr(Widget child) => dirw(TextDirection.ltr, child);

/// Rounded, optionally bordered container. With [onTap] it becomes a proper Material button with ripple.
Widget box({
  Widget? child,
  Color? bg,
  Color? border,
  double bw = 1,
  double radius = 14,
  EdgeInsetsGeometry? pad,
  double? w,
  double? h,
  double? minH,
  AlignmentGeometry? align,
  VoidCallback? onTap,
  VoidCallback? onLongPress,
  String? label,
}) {
  // Align (not Container.alignment) so chips in a Wrap hug their content instead of filling the row.
  Widget inner = child == null
      ? const SizedBox.shrink()
      : (align == null
            ? child
            : Align(
                alignment: align,
                widthFactor: 1,
                heightFactor: 1,
                child: child,
              ));
  if (pad != null) inner = Padding(padding: pad, child: inner);
  if (minH != null || w != null || h != null) {
    inner = ConstrainedBox(
      constraints: BoxConstraints(
        minHeight: h ?? minH ?? 0,
        minWidth: w ?? 0,
        maxWidth: w ?? double.infinity,
        maxHeight: h ?? double.infinity,
      ),
      child: align != null
          ? Align(
              alignment: align,
              widthFactor: w == null ? 1 : null,
              heightFactor: 1,
              child: inner,
            )
          : inner,
    );
  }
  if (onTap == null && onLongPress == null) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: border == null ? null : Border.all(color: border, width: bw),
      ),
      child: inner,
    );
  }
  return Semantics(
    button: true,
    label: label,
    child: Material(
      color: bg ?? Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(radius),
        side: border == null
            ? BorderSide.none
            : BorderSide(color: border, width: bw),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(onTap: onTap, onLongPress: onLongPress, child: inner),
    ),
  );
}

/// Pill / rounded button with ripple and a 48dp minimum height.
Widget pill(
  String label,
  VoidCallback? onTap, {
  Color? bg,
  Color? fg,
  Color? border,
  double bw = 1,
  double minH = 48,
  double radius = 24,
  String font = 'DM Sans',
  double size = 14,
  FontWeight w = FontWeight.w700,
  EdgeInsetsGeometry pad = const EdgeInsets.symmetric(horizontal: 16),
  Widget? icon,
}) {
  final button = box(
    onTap: onTap,
    bg: bg,
    border: border,
    bw: bw,
    radius: radius,
    minH: minH,
    pad: pad,
    align: Alignment.center,
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 8,
      children: [
        ?icon,
        Flexible(
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: fnt(font, size: size, w: w, c: fg),
          ),
        ),
      ],
    ),
  );
  // No action (first or last chapter): draw it dimmed so it does not look tappable.
  return onTap == null ? Opacity(opacity: 0.4, child: button) : button;
}

/// 48dp icon button.
Widget iconBtn(
  IconData icon,
  VoidCallback? onTap, {
  Color? color,
  Color? bg,
  String? tip,
  double size = 24,
  bool flip = false,
  AppState? a,
}) => IconButton(
  onPressed: onTap,
  tooltip: tip,
  style: IconButton.styleFrom(
    backgroundColor: bg,
    minimumSize: const Size(48, 48),
    foregroundColor: color,
  ),
  icon: flip && a != null
      ? Transform.scale(
          scaleX: a.rtl ? -1 : 1,
          child: Icon(icon, size: size),
        )
      : Icon(icon, size: size),
);

/// Mirrors a directional icon in right-to-left UI.
Widget chev(AppState a, IconData icon, {double size = 20, Color? color}) =>
    Transform.scale(
      scaleX: a.rtl ? -1 : 1,
      child: Icon(icon, size: size, color: color),
    );

Widget sectionLabel(AppState a, String text, {double top = 0}) => Padding(
  padding: EdgeInsets.only(top: top, bottom: 2),
  child: Text(
    text,
    style: fnt(a.ui.family, size: 12, w: FontWeight.w700, c: a.t.accent, ls: 1),
  ),
);

/// Centered icon + title + hint, used for empty lists and empty search results.
Widget emptyState(AppState a, IconData icon, String title, String hint) =>
    Padding(
      padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 40),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: 12,
        children: [
          Container(
            width: 72,
            height: 72,
            decoration: BoxDecoration(color: a.t.chip, shape: BoxShape.circle),
            child: Icon(icon, size: 32, color: a.t.primary),
          ),
          Text(
            title,
            textAlign: TextAlign.center,
            style: fnt(
              a.ui.family,
              size: 17,
              w: FontWeight.w700,
              c: a.t.fg,
              h: 1.4,
            ),
          ),
          Text(
            hint,
            textAlign: TextAlign.center,
            style: fnt(a.ui.family, size: 14, c: a.t.muted, h: 1.6),
          ),
        ],
      ),
    );

void snack(AppState a, String text, {String? action, VoidCallback? onAction}) {
  final m = messengerKey.currentState;
  if (m == null) return;
  m
    ..clearSnackBars()
    ..showSnackBar(
      SnackBar(
        content: Text(text, style: fnt(a.ui.family, size: 14, c: a.t.bg)),
        behavior: SnackBarBehavior.floating,
        persist:
            false, // TalkBack-style services otherwise keep action snackbars forever
        margin: const EdgeInsets.fromLTRB(
          16,
          0,
          16,
          96,
        ), // clear of the tab bar
        duration: const Duration(seconds: 4),
        action: action == null
            ? null
            : SnackBarAction(
                label: action,
                textColor: rose,
                onPressed: onAction ?? () {},
              ),
      ),
    );
}

Future<void> copyText(AppState a, String text) async {
  await Clipboard.setData(ClipboardData(text: text));
  snack(a, a.s('copied'));
}

Future<void> openUrl(AppState a, String url) async {
  try {
    final ok = await launchUrl(
      Uri.parse(url),
      mode: LaunchMode.externalApplication,
    );
    if (!ok) snack(a, a.s('openFailed'));
  } catch (_) {
    snack(a, a.s('openFailed'));
  }
}

/// Modal bottom sheet that rebuilds when app state changes (theme, language).
Future<T?> openSheet<T>(
  AppState a,
  Widget Function(BuildContext) builder, {
  bool scroll = true,
}) => showModalBottomSheet<T>(
  context: overlayContext,
  isScrollControlled: true,
  useSafeArea: true,
  showDragHandle: true,
  backgroundColor: a.t.card,
  barrierColor: Colors.black54,
  constraints: const BoxConstraints(maxWidth: 560),
  shape: const RoundedRectangleBorder(
    borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
  ),
  builder: (ctx) => ListenableBuilder(
    listenable: a,
    builder: (c, _) => Container(
      color: a.t.card,
      child: SafeArea(
        top: false,
        child: scroll
            ? SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(
                  22,
                  0,
                  22,
                  16 + MediaQuery.viewInsetsOf(c).bottom,
                ),
                child: builder(c),
              )
            : Padding(
                padding: EdgeInsets.fromLTRB(
                  22,
                  0,
                  22,
                  16 + MediaQuery.viewInsetsOf(c).bottom,
                ),
                child: builder(c),
              ),
      ),
    ),
  ),
);

/// The diamond-star logo from the prototype.
class LogoPainter extends CustomPainter {
  final Color color;
  final double stroke;
  final bool cross;
  final double ring; // radius of outer ring in 72-unit space (0 = none)
  final double dot; // radius of filled centre dot (0 = none)
  final Color dotColor;
  const LogoPainter({
    this.color = rose,
    this.stroke = 2,
    this.cross = false,
    this.ring = 0,
    this.dot = 0,
    this.dotColor = const Color(0xFFE8DAD6),
  });

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 72;
    Offset p(double x, double y) => Offset(x * k, y * k);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke * k
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.miter;
    final star = Path()
      ..moveTo(36 * k, 6 * k)
      ..lineTo(46 * k, 26 * k)
      ..lineTo(66 * k, 36 * k)
      ..lineTo(46 * k, 46 * k)
      ..lineTo(36 * k, 66 * k)
      ..lineTo(26 * k, 46 * k)
      ..lineTo(6 * k, 36 * k)
      ..lineTo(26 * k, 26 * k)
      ..close();
    canvas.drawPath(star, paint);
    if (cross) {
      canvas.drawLine(p(36, 18), p(36, 54), paint);
      canvas.drawLine(p(18, 36), p(54, 36), paint);
    }
    if (ring > 0) canvas.drawCircle(p(36, 36), ring * k, paint);
    if (dot > 0) {
      canvas.drawCircle(p(36, 36), dot * k, Paint()..color = dotColor);
    }
  }

  @override
  bool shouldRepaint(covariant LogoPainter old) => false;
}

Widget logo(
  double size, {
  Color color = rose,
  double stroke = 2,
  bool cross = false,
  double ring = 0,
  double dot = 0,
}) => ExcludeSemantics(
  child: CustomPaint(
    size: Size(size, size),
    painter: LogoPainter(
      color: color,
      stroke: stroke,
      cross: cross,
      ring: ring,
      dot: dot,
    ),
  ),
);
