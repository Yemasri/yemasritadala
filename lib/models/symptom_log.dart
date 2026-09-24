import 'package:flutter/material.dart';

/// Patient-reported micro-symptom types tracked for temporal correlation
enum SymptomType {
  dizziness(
    label: 'Dizziness / Lightheadedness',
    clinicalTerm: 'Orthostatic Hypotension / Hypoperfusion',
    icon: Icons.sync_problem_rounded,
    category: 'Cardiovascular / Renal',
  ),
  palpitations(
    label: 'Rapid / Irregular Heartbeat',
    clinicalTerm: 'Arrhythmia / QT Interval Prolongation',
    icon: Icons.monitor_heart_rounded,
    category: 'Cardiac Electrophysiology',
  ),
  musclePain(
    label: 'Muscle Aches / Weakness',
    clinicalTerm: 'Myalgia / Suspected Rhabdomyolysis',
    icon: Icons.fitness_center_rounded,
    category: 'Musculoskeletal / Hepatic',
  ),
  swelling(
    label: 'Swelling in Feet or Ankles',
    clinicalTerm: 'Peripheral Fluid Retention / Reduced GFR',
    icon: Icons.accessibility_new_rounded,
    category: 'Renal / Hemodynamic',
  ),
  nausea(
    label: 'Nausea / Loss of Appetite',
    clinicalTerm: 'Gastrointestinal Toxicity / Uremia',
    icon: Icons.sick_rounded,
    category: 'Gastrointestinal / Systemic',
  ),
  tremor(
    label: 'Shakiness / Tremor / Agitation',
    clinicalTerm: 'Hyperreflexia / Serotonergic Toxicity',
    icon: Icons.vibration_rounded,
    category: 'Neurological / Serotonergic',
  ),
  bruising(
    label: 'Unusual Bruising / Bleeding',
    clinicalTerm: 'Coagulopathy / Antiplatelet Synergism',
    icon: Icons.bloodtype_rounded,
    category: 'Hematological',
  ),
  sedation(
    label: 'Excessive Drowsiness / Confusion',
    clinicalTerm: 'CNS Depression / Sedative Potentiation',
    icon: Icons.bedtime_rounded,
    category: 'Central Nervous System',
  );

  final String label;
  final String clinicalTerm;
  final IconData icon;
  final String category;

  const SymptomType({
    required this.label,
    required this.clinicalTerm,
    required this.icon,
    required this.category,
  });
}

/// A timestamped patient micro-symptom entry
class SymptomLog {
  final String id;
  final SymptomType type;
  /// Severity from 1 (mild/barely perceptible) to 10 (incapacitating)
  final int severity;
  final DateTime timestamp;
  final int? durationMinutes;
  final String? notes;
  /// True if the engine identifies this log as a temporal precursor of an interaction
  final bool isCorrelatedWithInteraction;
  final String? correlatedInteractionTitle;

  const SymptomLog({
    required this.id,
    required this.type,
    required this.severity,
    required this.timestamp,
    this.durationMinutes,
    this.notes,
    this.isCorrelatedWithInteraction = false,
    this.correlatedInteractionTitle,
  });

  String get severityLabel {
    if (severity <= 3) return 'Mild';
    if (severity <= 6) return 'Moderate';
    if (severity <= 8) return 'Severe';
    return 'Critical';
  }

  Color get severityColor {
    if (severity <= 3) return const Color(0xFF64748B); // Slate
    if (severity <= 6) return const Color(0xFFF59E0B); // Amber
    return const Color(0xFFEF4444); // Coral Red
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type.name,
      'severity': severity,
      'timestamp': timestamp.toIso8601String(),
      'durationMinutes': durationMinutes,
      'notes': notes,
      'isCorrelatedWithInteraction': isCorrelatedWithInteraction,
      'correlatedInteractionTitle': correlatedInteractionTitle,
    };
  }

  factory SymptomLog.fromJson(Map<String, dynamic> json) {
    final type = SymptomType.values.firstWhere(
      (t) => t.name == json['type'],
      orElse: () => SymptomType.dizziness,
    );

    return SymptomLog(
      id: json['id'] as String,
      type: type,
      severity: json['severity'] as int,
      timestamp: DateTime.parse(json['timestamp'] as String),
      durationMinutes: json['durationMinutes'] as int?,
      notes: json['notes'] as String?,
      isCorrelatedWithInteraction: json['isCorrelatedWithInteraction'] as bool? ?? false,
      correlatedInteractionTitle: json['correlatedInteractionTitle'] as String?,
    );
  }

  SymptomLog copyWith({
    String? id,
    SymptomType? type,
    int? severity,
    DateTime? timestamp,
    int? durationMinutes,
    String? notes,
    bool? isCorrelatedWithInteraction,
    String? correlatedInteractionTitle,
  }) {
    return SymptomLog(
      id: id ?? this.id,
      type: type ?? this.type,
      severity: severity ?? this.severity,
      timestamp: timestamp ?? this.timestamp,
      durationMinutes: durationMinutes ?? this.durationMinutes,
      notes: notes ?? this.notes,
      isCorrelatedWithInteraction: isCorrelatedWithInteraction ?? this.isCorrelatedWithInteraction,
      correlatedInteractionTitle: correlatedInteractionTitle ?? this.correlatedInteractionTitle,
    );
  }
}
