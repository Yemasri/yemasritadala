import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../models/risk_assessment.dart';
import '../theme/app_theme.dart';

class DrugClusterMatrix extends StatefulWidget {
  final List<Medication> medications;
  final List<DetectedInteractionCluster> clusters;

  const DrugClusterMatrix({
    super.key,
    required this.medications,
    required this.clusters,
  });

  @override
  State<DrugClusterMatrix> createState() => _DrugClusterMatrixState();
}

class _DrugClusterMatrixState extends State<DrugClusterMatrix> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;
  int? _selectedClusterIndex;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final activeMeds = widget.medications.where((m) => m.isActive).toList();
    final hasThreePlus = widget.clusters.any((c) => c.isThreePlusCluster);

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: hasThreePlus
              ? AppColors.riskCritical.withOpacity(0.4)
              : AppColors.slateBorder,
          width: hasThreePlus ? 1.8 : 1.0,
        ),
        boxShadow: [
          BoxShadow(
            color: hasThreePlus
                ? AppColors.riskCritical.withOpacity(0.06)
                : AppColors.slateDark.withOpacity(0.04),
            blurRadius: 14,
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
                  Icon(Icons.hub_rounded, color: AppColors.teal, size: 22),
                  SizedBox(width: 8),
                  Text(
                    'Multi-Drug Cluster Visualizer',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AppColors.slateDark,
                    ),
                  ),
                ],
              ),
              if (hasThreePlus)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.riskCriticalBg,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: AppColors.riskCritical),
                  ),
                  child: const Text(
                    '3+ DRUG TRIAD ACTIVE',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w800,
                      color: AppColors.riskCritical,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            'Visualizes multi-agent synergy. Conventional checkers only test pairs; PharmacoVigil isolates simultaneous 3+ drug cascades.',
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade600,
              height: 1.3,
            ),
          ),
          const SizedBox(height: 16),

          // Interactive Cluster Network Canvas
          Center(
            child: AnimatedBuilder(
              animation: _pulseController,
              builder: (context, child) {
                return SizedBox(
                  height: 240,
                  width: double.infinity,
                  child: CustomPaint(
                    painter: _ClusterNetworkPainter(
                      medications: activeMeds,
                      clusters: widget.clusters,
                      pulseValue: _pulseController.value,
                    ),
                  ),
                );
              },
            ),
          ),

          const SizedBox(height: 12),

          // Cluster Cards List
          if (widget.clusters.isEmpty)
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Row(
                children: [
                  Icon(Icons.verified_rounded, color: AppColors.teal, size: 20),
                  SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      'No dangerous multi-drug clusters detected across current active regimen.',
                      style: TextStyle(fontSize: 13, color: AppColors.slateDark),
                    ),
                  ),
                ],
              ),
            )
          else
            ...widget.clusters.map((cluster) {
              final isThreePlus = cluster.isThreePlusCluster;
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: isThreePlus ? AppColors.riskCriticalBg : AppColors.riskMediumBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isThreePlus ? AppColors.riskCritical : AppColors.riskMedium,
                    width: 1.2,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(
                          isThreePlus ? Icons.warning_rounded : Icons.info_outline_rounded,
                          size: 18,
                          color: isThreePlus ? AppColors.riskCritical : AppColors.riskMedium,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            cluster.rule.title,
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w700,
                              color: isThreePlus
                                  ? AppColors.riskCritical
                                  : const Color(0xFFB45309),
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            cluster.clusterBadgeText,
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: isThreePlus ? AppColors.riskCritical : AppColors.riskMedium,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      runSpacing: 4,
                      children: cluster.participatingMedications.map((m) {
                        return Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: Colors.white.withOpacity(0.9),
                            borderRadius: BorderRadius.circular(6),
                            border: Border.all(color: m.badgeColor, width: 1),
                          ),
                          child: Text(
                            '${m.brandName} (${m.dosage})',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: m.badgeColor,
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Temporal exposure: ${cluster.daysOfTemporalOverlap} days continuous overlap. ${cluster.estimatedAccumulationFactor}x serum accumulation factor.',
                      style: TextStyle(
                        fontSize: 11,
                        color: isThreePlus ? AppColors.riskCritical : Colors.brown.shade800,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              );
            }),
        ],
      ),
    );
  }
}

class _ClusterNetworkPainter extends CustomPainter {
  final List<Medication> medications;
  final List<DetectedInteractionCluster> clusters;
  final double pulseValue;

  _ClusterNetworkPainter({
    required this.medications,
    required this.clusters,
    required this.pulseValue,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (medications.isEmpty) return;

    final center = Offset(size.width / 2, size.height / 2);
    final radius = math.min(size.width, size.height) * 0.38;

    // Calculate node positions arranged evenly on circle
    final nodePositions = <String, Offset>{};
    final count = medications.length;

    for (int i = 0; i < count; i++) {
      final angle = (i * 2 * math.pi / count) - (math.pi / 2);
      final pos = Offset(
        center.dx + radius * math.cos(angle),
        center.dy + radius * math.sin(angle),
      );
      nodePositions[medications[i].id] = pos;
    }

    // 1. Draw 3+ Drug Cluster polygon highlight with animated pulse
    for (final cluster in clusters) {
      if (cluster.isThreePlusCluster && cluster.participatingMedications.length >= 3) {
        final path = Path();
        bool first = true;
        for (final m in cluster.participatingMedications) {
          final pos = nodePositions[m.id];
          if (pos != null) {
            if (first) {
              path.moveTo(pos.dx, pos.dy);
              first = false;
            } else {
              path.lineTo(pos.dx, pos.dy);
            }
          }
        }
        path.close();

        // Shaded filled polygon with subtle breathing pulse
        final fillPaint = Paint()
          ..color = AppColors.riskCritical.withOpacity(0.10 + 0.08 * pulseValue)
          ..style = PaintingStyle.fill;
        canvas.drawPath(path, fillPaint);

        // Danger boundary line
        final strokePaint = Paint()
          ..color = AppColors.riskCritical.withOpacity(0.7 + 0.3 * pulseValue)
          ..strokeWidth = 2.5
          ..style = PaintingStyle.stroke;
        canvas.drawPath(path, strokePaint);
      }
    }

    // 2. Draw interaction connection lines between participating nodes
    for (final cluster in clusters) {
      final meds = cluster.participatingMedications;
      for (int i = 0; i < meds.length; i++) {
        for (int j = i + 1; j < meds.length; j++) {
          final posA = nodePositions[meds[i].id];
          final posB = nodePositions[meds[j].id];
          if (posA != null && posB != null) {
            final linePaint = Paint()
              ..color = cluster.isThreePlusCluster
                  ? AppColors.riskCritical.withOpacity(0.8)
                  : AppColors.riskMedium.withOpacity(0.7)
              ..strokeWidth = cluster.isThreePlusCluster ? 2.5 : 1.8
              ..strokeCap = StrokeCap.round;

            canvas.drawLine(posA, posB, linePaint);
          }
        }
      }
    }

    // 3. Draw circular drug nodes
    for (final med in medications) {
      final pos = nodePositions[med.id];
      if (pos == null) continue;

      // Check if med is part of a 3+ cluster
      final isInCriticalCluster = clusters.any(
        (c) => c.isThreePlusCluster && c.participatingMedications.any((m) => m.id == med.id),
      );

      // Outer halo for critical nodes
      if (isInCriticalCluster) {
        final haloPaint = Paint()
          ..color = AppColors.riskCritical.withOpacity(0.25 * pulseValue)
          ..style = PaintingStyle.fill;
        canvas.drawCircle(pos, 26 + (4 * pulseValue), haloPaint);
      }

      // Main Node Circle
      final circlePaint = Paint()..color = med.badgeColor;
      canvas.drawCircle(pos, 20, circlePaint);

      // White inner ring
      final borderPaint = Paint()
        ..color = Colors.white
        ..strokeWidth = 2.5
        ..style = PaintingStyle.stroke;
      canvas.drawCircle(pos, 20, borderPaint);

      // Drug initials inside node
      final initials = med.brandName.substring(0, math.min(2, med.brandName.length)).toUpperCase();
      final textPainter = TextPainter(
        text: TextSpan(
          text: initials,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 12,
            fontWeight: FontWeight.w800,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      textPainter.paint(
        canvas,
        Offset(pos.dx - (textPainter.width / 2), pos.dy - (textPainter.height / 2)),
      );

      // Brand Name label underneath/above node
      final labelOffset = pos.dy > center.dy ? Offset(pos.dx, pos.dy + 22) : Offset(pos.dx, pos.dy - 34);
      final labelPainter = TextPainter(
        text: TextSpan(
          text: med.brandName,
          style: const TextStyle(
            color: AppColors.slateDark,
            fontSize: 11,
            fontWeight: FontWeight.w700,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      labelPainter.paint(
        canvas,
        Offset(labelOffset.dx - (labelPainter.width / 2), labelOffset.dy),
      );
    }
  }

  @override
  bool shouldRepaint(covariant _ClusterNetworkPainter oldDelegate) {
    return oldDelegate.pulseValue != pulseValue ||
        oldDelegate.medications != medications ||
        oldDelegate.clusters != clusters;
  }
}
