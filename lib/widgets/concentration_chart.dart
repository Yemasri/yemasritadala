import 'package:flutter/material.dart';
import '../models/pharmacokinetic_curve.dart';
import '../theme/app_theme.dart';

class ConcentrationChart extends StatelessWidget {
  final List<PharmacokineticCurve> curves;

  const ConcentrationChart({super.key, required this.curves});

  @override
  Widget build(BuildContext context) {
    final hasToxicExceedance = curves.any((c) => c.exceedsToxicThreshold);

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: hasToxicExceedance
              ? AppColors.riskHigh.withOpacity(0.4)
              : AppColors.slateBorder,
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.slateDark.withOpacity(0.04),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(Icons.show_chart_rounded, color: AppColors.teal, size: 22),
                  SizedBox(width: 8),
                  Text(
                    '24h Serum Concentration Dynamics',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: AppColors.slateDark,
                    ),
                  ),
                ],
              ),
              if (hasToxicExceedance)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.riskHighBg,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Text(
                    'TOXIC WINDOW DETECTED',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                      color: AppColors.riskHigh,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            'Simulates steady-state plasma levels. Metabolic inhibition shifts drug curves upward into toxic exposure zones.',
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade600,
              height: 1.3,
            ),
          ),
          const SizedBox(height: 16),

          // Custom PK Chart Canvas
          SizedBox(
            height: 180,
            width: double.infinity,
            child: CustomPaint(
              painter: _PkChartPainter(curves: curves),
            ),
          ),

          const SizedBox(height: 12),

          // Legend
          Wrap(
            spacing: 12,
            runSpacing: 6,
            children: [
              ...curves.map((c) => Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(
                          color: c.color,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 5),
                      Text(
                        '${c.medicationName}${c.exceedsToxicThreshold ? ' ⚠️' : ''}',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: c.exceedsToxicThreshold
                              ? AppColors.riskHigh
                              : AppColors.slateDark,
                        ),
                      ),
                    ],
                  )),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 16,
                    height: 2,
                    color: AppColors.riskHigh,
                  ),
                  const SizedBox(width: 5),
                  const Text(
                    'Toxic Ceiling Ratio (1.6x)',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.riskHigh,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _PkChartPainter extends CustomPainter {
  final List<PharmacokineticCurve> curves;

  _PkChartPainter({required this.curves});

  @override
  void paint(Canvas canvas, Size size) {
    final paddingBottom = 22.0;
    final chartHeight = size.height - paddingBottom;
    final chartWidth = size.width;

    // Background horizontal grid lines
    final gridPaint = Paint()
      ..color = const Color(0xFFF1F5F9)
      ..strokeWidth = 1.0;

    for (int i = 0; i <= 4; i++) {
      final y = chartHeight * (i / 4.0);
      canvas.drawLine(Offset(0, y), Offset(chartWidth, y), gridPaint);
    }

    // Toxic Threshold line (dashed red)
    const toxicRatio = 1.6;
    const maxRatio = 2.4;
    final toxicY = chartHeight * (1.0 - (toxicRatio / maxRatio));

    final toxicPaint = Paint()
      ..color = AppColors.riskHigh.withOpacity(0.75)
      ..strokeWidth = 1.5
      ..style = PaintingStyle.stroke;

    // Draw dashed line
    const dashWidth = 5.0;
    const dashSpace = 4.0;
    double startX = 0.0;
    while (startX < chartWidth) {
      canvas.drawLine(
        Offset(startX, toxicY),
        Offset(startX + dashWidth, toxicY),
        toxicPaint,
      );
      startX += dashWidth + dashSpace;
    }

    // Draw curves
    for (final curve in curves) {
      if (curve.points.isEmpty) continue;

      final path = Path();
      bool first = true;

      for (final pt in curve.points) {
        final x = (pt.hourOfDay / 24.0) * chartWidth;
        final normY = (pt.concentrationRatio / maxRatio).clamp(0.0, 1.0);
        final y = chartHeight * (1.0 - normY);

        if (first) {
          path.moveTo(x, y);
          first = false;
        } else {
          path.lineTo(x, y);
        }
      }

      // Stroke curve
      final strokePaint = Paint()
        ..color = curve.color
        ..strokeWidth = 2.4
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;

      canvas.drawPath(path, strokePaint);

      // Subtle fill under curve
      final fillPath = Path.from(path)
        ..lineTo(chartWidth, chartHeight)
        ..lineTo(0, chartHeight)
        ..close();

      final fillPaint = Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            curve.color.withOpacity(0.18),
            curve.color.withOpacity(0.01),
          ],
        ).createShader(Rect.fromLTWH(0, 0, chartWidth, chartHeight))
        ..style = PaintingStyle.fill;

      canvas.drawPath(fillPath, fillPaint);
    }

    // Time Axis labels at bottom
    final timeLabels = ['0h', '6h', '12h', '18h', '24h'];
    for (int i = 0; i < timeLabels.length; i++) {
      final x = (i / (timeLabels.length - 1)) * chartWidth;
      final textPainter = TextPainter(
        text: TextSpan(
          text: timeLabels[i],
          style: const TextStyle(
            color: Color(0xFF94A3B8),
            fontSize: 10,
            fontWeight: FontWeight.w600,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();

      final textX = (x - (textPainter.width / 2)).clamp(0.0, chartWidth - textPainter.width);
      textPainter.paint(canvas, Offset(textX, chartHeight + 4));
    }
  }

  @override
  bool shouldRepaint(covariant _PkChartPainter oldDelegate) {
    return oldDelegate.curves != curves;
  }
}
