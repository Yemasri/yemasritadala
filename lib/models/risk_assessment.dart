import 'package:flutter/material.dart';
import 'medication.dart';
import 'symptom_log.dart';
import 'drug_interaction_rule.dart';

/// Represents a validated interaction cluster detected across 2, 3, or more medications
class DetectedInteractionCluster {
  final DrugInteractionRule rule;
  final List<Medication> participatingMedications;
  final bool isThreePlusCluster;
  /// Number of days these drugs have overlapped temporally
  final int daysOfTemporalOverlap;
  /// Multiplier of estimated serum accumulation due to metabolic clearance inhibition
  final double estimatedAccumulationFactor;
  /// Daily hours during which pharmacologically active levels concurrently circulate
  final double dailyConcurrentExposureHours;
  /// Logged symptoms that match known precursor symptoms of this interaction
  final List<SymptomLog> correlatedSymptoms;
  /// Calculated confidence score (0.0 to 1.0) based on timing, dose, and symptoms
  final double detectionConfidence;

  const DetectedInteractionCluster({
    required this.rule,
    required this.participatingMedications,
    required this.isThreePlusCluster,
    required this.daysOfTemporalOverlap,
    required this.estimatedAccumulationFactor,
    required this.dailyConcurrentExposureHours,
    required this.correlatedSymptoms,
    required this.detectionConfidence,
  });

  String get clusterBadgeText =>
      isThreePlusCluster ? '${participatingMedications.length}-DRUG CLUSTER' : '2-DRUG PAIR';

  Color get badgeColor => rule.severity.color;
}

/// Aggregated longitudinal risk assessment for the entire patient regimen
class RiskAssessment {
  /// Overall composite risk index (0 to 100)
  final int compositeScore;
  final RiskSeverity severity;
  final List<DetectedInteractionCluster> detectedClusters;
  final List<SymptomLog> correlatedSymptoms;
  final double maxDailyOverlapHours;
  final DateTime evaluationDate;
  final int totalActiveMedications;
  final String headline;
  final String patientSummary;
  final String clinicianSummary;

  const RiskAssessment({
    required this.compositeScore,
    required this.severity,
    required this.detectedClusters,
    required this.correlatedSymptoms,
    required this.maxDailyOverlapHours,
    required this.evaluationDate,
    required this.totalActiveMedications,
    required this.headline,
    required this.patientSummary,
    required this.clinicianSummary,
  });

  bool get hasHighRisk =>
      severity == RiskSeverity.high || severity == RiskSeverity.critical;

  int get threePlusClusterCount =>
      detectedClusters.where((c) => c.isThreePlusCluster).length;

  static RiskAssessment cleanBaseline(int activeMedCount) {
    return RiskAssessment(
      compositeScore: 12,
      severity: RiskSeverity.low,
      detectedClusters: const [],
      correlatedSymptoms: const [],
      maxDailyOverlapHours: 4.0,
      evaluationDate: DateTime.now(),
      totalActiveMedications: activeMedCount,
      headline: 'Low Interaction Risk Detected',
      patientSummary:
          'Your current medication schedule demonstrates standard metabolic clearance with no dangerous multi-drug overlaps detected.',
      clinicianSummary:
          'No significant CYP enzymatic inhibition, renal hemodynamic antagonism, or QT interval prolongation clusters identified across current active regimen.',
    );
  }
}
