import 'package:flutter/material.dart';

/// Role a medication plays with respect to a specific Cytochrome P450 enzyme
enum CypRole {
  substrate,
  inhibitorWeak,
  inhibitorModerate,
  inhibitorStrong,
  inducer,
}

/// Common Cytochrome P450 and phase II metabolic enzyme pathways
enum MetabolicPathway {
  cyp3a4,
  cyp2d6,
  cyp2c9,
  cyp2c19,
  cyp1a2,
  pgpTransporter,
  renalGlomerular,
}

/// Organ/system toxicity profiles for multi-drug pharmacodynamic synergy
enum ToxicityTarget {
  renalHemodynamic, // e.g. GFR reduction, hyperkalemia
  cardiacQtInterval, // e.g. Torsades de Pointes risk
  serotonergic, // e.g. Serotonin syndrome
  cnsDepression, // e.g. Respiratory depression, sedation
  antiplateletBleed, // e.g. GI hemorrhage
  myopathyRhabdo, // e.g. Muscle breakdown from statin accumulation
  hepatotoxicity, // e.g. Transaminase elevation
}

/// Represents an active or historical medication with pharmacokinetic parameters
class Medication {
  final String id;
  final String brandName;
  final String genericName;
  final String dosage;
  final double doseAmountMg;
  final String scheduleDescription;
  /// Scheduled administration times in 24h format (e.g., ["08:00", "20:00"])
  final List<String> scheduledTimes;
  final String therapeuticClass;
  /// Elimination half-life in hours (t1/2)
  final double halfLifeHours;
  /// Time to maximum concentration (Tmax) in hours
  final double timeToPeakHours;
  /// Cytochrome P450 interactions
  final Map<MetabolicPathway, CypRole> cypProfiles;
  /// Pharmacodynamic toxicity targets
  final List<ToxicityTarget> toxicityTargets;
  final DateTime startDate;
  final DateTime? endDate;
  final bool isActive;
  final String indication;
  final String instructions;
  final Color badgeColor;

  const Medication({
    required this.id,
    required this.brandName,
    required this.genericName,
    required this.dosage,
    required this.doseAmountMg,
    required this.scheduleDescription,
    required this.scheduledTimes,
    required this.therapeuticClass,
    required this.halfLifeHours,
    required this.timeToPeakHours,
    required this.cypProfiles,
    required this.toxicityTargets,
    required this.startDate,
    this.endDate,
    this.isActive = true,
    required this.indication,
    required this.instructions,
    this.badgeColor = const Color(0xFF0D9488),
  });

  /// Duration until 97% systemic elimination (5 * t1/2)
  double get fullClearanceHours => halfLifeHours * 5;

  /// Human-readable pathway tags
  List<String> get pathwayChips {
    final chips = <String>[];
    cypProfiles.forEach((pathway, role) {
      final name = pathway.name.toUpperCase();
      final roleStr = switch (role) {
        CypRole.substrate => 'Substrate',
        CypRole.inhibitorStrong => 'Strong Inh.',
        CypRole.inhibitorModerate => 'Mod. Inh.',
        CypRole.inhibitorWeak => 'Weak Inh.',
        CypRole.inducer => 'Inducer',
      };
      chips.add('$name ($roleStr)');
    });
    return chips;
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'brandName': brandName,
      'genericName': genericName,
      'dosage': dosage,
      'doseAmountMg': doseAmountMg,
      'scheduleDescription': scheduleDescription,
      'scheduledTimes': scheduledTimes,
      'therapeuticClass': therapeuticClass,
      'halfLifeHours': halfLifeHours,
      'timeToPeakHours': timeToPeakHours,
      'cypProfiles': cypProfiles.map((k, v) => MapEntry(k.name, v.name)),
      'toxicityTargets': toxicityTargets.map((t) => t.name).toList(),
      'startDate': startDate.toIso8601String(),
      'endDate': endDate?.toIso8601String(),
      'isActive': isActive,
      'indication': indication,
      'instructions': instructions,
      'badgeColor': badgeColor.value,
    };
  }

  factory Medication.fromJson(Map<String, dynamic> json) {
    final cypMap = <MetabolicPathway, CypRole>{};
    if (json['cypProfiles'] != null) {
      (json['cypProfiles'] as Map<String, dynamic>).forEach((k, v) {
        final pathway = MetabolicPathway.values.firstWhere(
          (e) => e.name == k,
          orElse: () => MetabolicPathway.cyp3a4,
        );
        final role = CypRole.values.firstWhere(
          (e) => e.name == v,
          orElse: () => CypRole.substrate,
        );
        cypMap[pathway] = role;
      });
    }

    final targets = <ToxicityTarget>[];
    if (json['toxicityTargets'] != null) {
      for (final item in (json['toxicityTargets'] as List)) {
        final target = ToxicityTarget.values.firstWhere(
          (e) => e.name == item,
          orElse: () => ToxicityTarget.renalHemodynamic,
        );
        targets.add(target);
      }
    }

    return Medication(
      id: json['id'] as String,
      brandName: json['brandName'] as String,
      genericName: json['genericName'] as String,
      dosage: json['dosage'] as String,
      doseAmountMg: (json['doseAmountMg'] as num).toDouble(),
      scheduleDescription: json['scheduleDescription'] as String,
      scheduledTimes: List<String>.from(json['scheduledTimes'] as List),
      therapeuticClass: json['therapeuticClass'] as String,
      halfLifeHours: (json['halfLifeHours'] as num).toDouble(),
      timeToPeakHours: (json['timeToPeakHours'] as num).toDouble(),
      cypProfiles: cypMap,
      toxicityTargets: targets,
      startDate: DateTime.parse(json['startDate'] as String),
      endDate: json['endDate'] != null ? DateTime.parse(json['endDate'] as String) : null,
      isActive: json['isActive'] as bool? ?? true,
      indication: json['indication'] as String,
      instructions: json['instructions'] as String,
      badgeColor: json['badgeColor'] != null ? Color(json['badgeColor'] as int) : const Color(0xFF0D9488),
    );
  }

  Medication copyWith({
    String? id,
    String? brandName,
    String? genericName,
    String? dosage,
    double? doseAmountMg,
    String? scheduleDescription,
    List<String>? scheduledTimes,
    String? therapeuticClass,
    double? halfLifeHours,
    double? timeToPeakHours,
    Map<MetabolicPathway, CypRole>? cypProfiles,
    List<ToxicityTarget>? toxicityTargets,
    DateTime? startDate,
    DateTime? endDate,
    bool? isActive,
    String? indication,
    String? instructions,
    Color? badgeColor,
  }) {
    return Medication(
      id: id ?? this.id,
      brandName: brandName ?? this.brandName,
      genericName: genericName ?? this.genericName,
      dosage: dosage ?? this.dosage,
      doseAmountMg: doseAmountMg ?? this.doseAmountMg,
      scheduleDescription: scheduleDescription ?? this.scheduleDescription,
      scheduledTimes: scheduledTimes ?? this.scheduledTimes,
      therapeuticClass: therapeuticClass ?? this.therapeuticClass,
      halfLifeHours: halfLifeHours ?? this.halfLifeHours,
      timeToPeakHours: timeToPeakHours ?? this.timeToPeakHours,
      cypProfiles: cypProfiles ?? this.cypProfiles,
      toxicityTargets: toxicityTargets ?? this.toxicityTargets,
      startDate: startDate ?? this.startDate,
      endDate: endDate ?? this.endDate,
      isActive: isActive ?? this.isActive,
      indication: indication ?? this.indication,
      instructions: instructions ?? this.instructions,
      badgeColor: badgeColor ?? this.badgeColor,
    );
  }
}
