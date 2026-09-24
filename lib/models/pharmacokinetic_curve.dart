import 'package:flutter/material.dart';

/// A point in time along a drug's serum concentration profile
class PkPoint {
  final double hourOfDay; // 0.0 to 24.0
  final double concentrationRatio; // Normalized relative to Minimum Effective Concentration (1.0 = MEC, >2.0 = Toxic)

  const PkPoint({required this.hourOfDay, required this.concentrationRatio});
}

/// Pharmacokinetic profile curve representing simulated serum concentration over 24 hours
class PharmacokineticCurve {
  final String medicationId;
  final String medicationName;
  final Color color;
  final double halfLifeHours;
  final double peakHour; // Time of Cmax
  final double troughHour; // Time of Cmin
  final double toxicThreshold; // Relative ratio above which toxic adverse effects arise
  final List<PkPoint> points;
  final bool exceedsToxicThreshold;

  const PharmacokineticCurve({
    required this.medicationId,
    required this.medicationName,
    required this.color,
    required this.halfLifeHours,
    required this.peakHour,
    required this.troughHour,
    required this.toxicThreshold,
    required this.points,
    required this.exceedsToxicThreshold,
  });
}
