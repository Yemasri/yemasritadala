import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../theme/app_theme.dart';

class TimelineRibbon extends StatelessWidget {
  final List<Medication> medications;
  final double overlapHours;
  final VoidCallback? onAddMedicationTap;

  const TimelineRibbon({
    super.key,
    required this.medications,
    required this.overlapHours,
    this.onAddMedicationTap,
  });

  @override
  Widget build(BuildContext context) {
    final activeMeds = medications.where((m) => m.isActive).toList();

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.slateBorder),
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
          // Header with metabolic overlap counter
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(Icons.schedule_rounded, color: AppColors.teal, size: 20),
                  SizedBox(width: 8),
                  Text(
                    '24-Hour Metabolic Overlap Ribbon',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: AppColors.slateDark,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: overlapHours > 8.0
                      ? AppColors.riskHighBg
                      : AppColors.tealLight,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  '${overlapHours.toStringAsFixed(1)}h Co-Exposure',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: overlapHours > 8.0
                        ? AppColors.riskHigh
                        : AppColors.tealDark,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            'Demonstrates when morning and evening doses overlap in bloodstream clearance, competing for enzyme pathways.',
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade600,
              height: 1.3,
            ),
          ),
          const SizedBox(height: 18),

          // 24-Hour Segment Bar
          _build24HourScale(),

          const SizedBox(height: 12),

          // Medication active clearance tracks
          ...activeMeds.map((med) => _buildMedicationTrack(med)),

          const SizedBox(height: 14),

          // Summary Legend
          Row(
            children: [
              _buildLegendItem(AppColors.teal, 'Active Clearance Span'),
              const SizedBox(width: 16),
              _buildLegendItem(AppColors.riskHigh, 'High Risk Overlap Window'),
            ],
          ),
        ],
      ),
    );
  }

  Widget _build24HourScale() {
    return Column(
      children: [
        Container(
          height: 24,
          decoration: BoxDecoration(
            color: const Color(0xFFF1F5F9),
            borderRadius: BorderRadius.circular(6),
          ),
          child: const Row(
            children: [
              Expanded(child: Center(child: Text('00:00', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF64748B))))),
              Expanded(child: Center(child: Text('06:00', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF64748B))))),
              Expanded(child: Center(child: Text('12:00', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF64748B))))),
              Expanded(child: Center(child: Text('18:00', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF64748B))))),
              Expanded(child: Center(child: Text('24:00', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF64748B))))),
            ],
          ),
        ),
        const SizedBox(height: 4),
        Row(
          children: [
            _buildTimePeriodLabel('Night', 0.25),
            _buildTimePeriodLabel('Morning', 0.25),
            _buildTimePeriodLabel('Afternoon', 0.25),
            _buildTimePeriodLabel('Evening', 0.25),
          ],
        ),
      ],
    );
  }

  Widget _buildTimePeriodLabel(String text, double flex) {
    return Expanded(
      flex: (flex * 100).toInt(),
      child: Text(
        text,
        textAlign: TextAlign.center,
        style: const TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w500,
          color: Color(0xFF94A3B8),
        ),
      ),
    );
  }

  Widget _buildMedicationTrack(Medication med) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    width: 10,
                    height: 10,
                    decoration: BoxDecoration(
                      color: med.badgeColor,
                      shape: BoxShape.circle,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    '${med.brandName} (${med.genericName})',
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: AppColors.slateDark,
                    ),
                  ),
                ],
              ),
              Text(
                't½: ${med.halfLifeHours >= 24 ? '${(med.halfLifeHours / 24).toStringAsFixed(1)}d' : '${med.halfLifeHours.toStringAsFixed(1)}h'}',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: Colors.grey.shade600,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          // Custom bar showing dosing times and clearance duration
          SizedBox(
            height: 14,
            child: LayoutBuilder(
              builder: (context, constraints) {
                final totalWidth = constraints.maxWidth;
                return Stack(
                  children: [
                    Container(
                      width: totalWidth,
                      height: 8,
                      margin: const EdgeInsets.only(top: 3),
                      decoration: BoxDecoration(
                        color: const Color(0xFFE2E8F0).withOpacity(0.6),
                        borderRadius: BorderRadius.circular(4),
                      ),
                    ),
                    ...med.scheduledTimes.map((timeStr) {
                      final parts = timeStr.split(':');
                      if (parts.length != 2) return const SizedBox.shrink();
                      final hour = int.parse(parts[0]) + int.parse(parts[1]) / 60.0;
                      final startFraction = (hour / 24.0).clamp(0.0, 1.0);
                      // Active presence span: 3 * halfLife / 24
                      final spanFraction = ((med.halfLifeHours * 2.5) / 24.0).clamp(0.15, 0.95);

                      final left = startFraction * totalWidth;
                      final width = (spanFraction * totalWidth).clamp(24.0, totalWidth - left);

                      return Positioned(
                        left: left,
                        child: Container(
                          width: width,
                          height: 14,
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                med.badgeColor.withOpacity(0.9),
                                med.badgeColor.withOpacity(0.25),
                              ],
                            ),
                            borderRadius: BorderRadius.circular(7),
                          ),
                          child: Center(
                            child: Container(
                              width: 6,
                              height: 6,
                              margin: const EdgeInsets.only(left: 4),
                              decoration: const BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ],
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLegendItem(Color color, String text) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 12,
          height: 8,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(4),
          ),
        ),
        const SizedBox(width: 6),
        Text(
          text,
          style: TextStyle(fontSize: 11, color: Colors.grey.shade700, fontWeight: FontWeight.w500),
        ),
      ],
    );
  }
}
