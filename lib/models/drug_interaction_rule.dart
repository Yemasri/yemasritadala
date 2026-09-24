import 'package:flutter/material.dart';
import 'symptom_log.dart';

enum RiskSeverity {
  low(label: 'Low Risk', score: 20, color: Color(0xFF64748B)),
  moderate(label: 'Moderate Risk', score: 55, color: Color(0xFFF59E0B)),
  high(label: 'High Risk', score: 85, color: Color(0xFFEF4444)),
  critical(label: 'Critical Risk', score: 98, color: Color(0xFFDC2626));

  final String label;
  final int score;
  final Color color;
  const RiskSeverity({required this.label, required this.score, required this.color});
}

enum InteractionType {
  pharmacokineticClearance,
  pharmacodynamicSynergy,
  tripleWhammyRenal,
  serotonergicToxicity,
  qtProlongationCascade,
  cnsDepressionPotentiation,
}

/// Definitive multi-drug clinical interaction rule (pairwise or 3+ cluster)
class DrugInteractionRule {
  final String id;
  final String code; // e.g., "TRIAD-AKI-01"
  final String title;
  final RiskSeverity severity;
  final InteractionType type;
  /// Minimum distinct drugs needed to trigger this cluster (e.g., 3 for Triple Whammy)
  final int minimumDrugCount;
  /// List of matching criteria (either therapeutic classes, generic names, or toxicity tags)
  final List<String> requiredTherapeuticClasses;
  final List<String> requiredGenericNames;
  /// Typical onset latency in days after starting the combination
  final int latencyDaysToRiskPeak;
  /// Plain-language, reassuring explanation for patients
  final String patientExplanation;
  /// Rigorous biochemical/pharmacokinetic explanation for clinicians
  final String clinicianMechanism;
  /// Specific actionable guidance for patients
  final String suggestedActionPatient;
  /// Suggested clinical discussion note & lab monitoring for physician
  final String suggestedActionClinician;
  /// Micro-symptoms that serve as early precursors for this toxicity
  final List<SymptomType> primaryPrecursorSymptoms;
  /// PubMed / Clinical pharmacology reference
  final String scientificReference;

  const DrugInteractionRule({
    required this.id,
    required this.code,
    required this.title,
    required this.severity,
    required this.type,
    this.minimumDrugCount = 2,
    this.requiredTherapeuticClasses = const [],
    this.requiredGenericNames = const [],
    required this.latencyDaysToRiskPeak,
    required this.patientExplanation,
    required this.clinicianMechanism,
    required this.suggestedActionPatient,
    required this.suggestedActionClinician,
    required this.primaryPrecursorSymptoms,
    required this.scientificReference,
  });
}
