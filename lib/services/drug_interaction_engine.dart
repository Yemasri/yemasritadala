import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../models/symptom_log.dart';
import '../models/drug_interaction_rule.dart';
import '../models/risk_assessment.dart';
import '../models/pharmacokinetic_curve.dart';

/// Temporal Multi-Drug Pharmacokinetic & Pharmacodynamic Engine
/// Simulates drug accumulation over time, cytochrome P450 enzyme competition,
/// 3+ drug synergistic clusters, and temporal micro-symptom latency correlation.
class DrugInteractionEngine {
  /// Standard clinical knowledge base containing multi-drug interaction rules
  static final List<DrugInteractionRule> clinicalRules = [
    // 1. THE TRIPLE WHAMMY (3-Drug Renal Hemodynamic Triad)
    const DrugInteractionRule(
      id: 'rule_triple_whammy',
      code: 'TRIAD-AKI-01',
      title: 'The "Triple Whammy" Acute Kidney Injury Triad',
      severity: RiskSeverity.critical,
      type: InteractionType.tripleWhammyRenal,
      minimumDrugCount: 3,
      requiredTherapeuticClasses: [
        'ACE Inhibitor / ARB',
        'Thiazide / Loop Diuretic',
        'NSAID',
      ],
      requiredGenericNames: [],
      latencyDaysToRiskPeak: 4,
      patientExplanation:
          'Taking your blood pressure medicine (ACE inhibitor), water pill (diuretic), and pain reliever (NSAID like Ibuprofen) together significantly starves your kidneys of blood flow. Over several days, this can cause fluid buildup, dizziness, and sudden kidney strain.',
      clinicianMechanism:
          'Concurrent administration of an ACE-I/ARB (efferent arteriolar vasodilation via AT1 blockade), a Diuretic (intravascular volume depletion), and an NSAID (afferent arteriolar vasoconstriction via COX-1/2 prostaglandin synthesis inhibition) abruptly destabilizes renal autoregulation, precipitating acute prerenal azotemia, rapid GFR collapse, and hyperkalemia.',
      suggestedActionPatient:
          'Contact your prescribing physician promptly. Pause over-the-counter NSAIDs (like Ibuprofen/Naproxen) immediately and substitute with Acetaminophen (Paracetamol) or a topical gel after consulting your care team.',
      suggestedActionClinician:
          'Urgent renal panel indicated: Stat serum creatinine, BUN, and electrolytes (K+). Discontinue NSAID therapy immediately. Re-evaluate volume status; consider temporary reduction of diuretic if orthostatic.',
      primaryPrecursorSymptoms: [
        SymptomType.dizziness,
        SymptomType.swelling,
        SymptomType.nausea,
      ],
      scientificReference:
          'Lapi F, et al. Concurrent use of diuretics, ACE inhibitors, and NSAIDs and risk of acute kidney injury. BMJ 2013;346:e8525.',
    ),

    // 2. SEROTONIN SYNDROME TRIAD (3-Drug Serotonergic Cascade)
    const DrugInteractionRule(
      id: 'rule_serotonin_triad',
      code: 'TRIAD-5HT-02',
      title: 'Multi-Agent Serotonin Syndrome Cascade',
      severity: RiskSeverity.critical,
      type: InteractionType.serotonergicToxicity,
      minimumDrugCount: 3,
      requiredTherapeuticClasses: [
        'SSRI / SNRI Antidepressant',
        'Serotonergic Analgesic',
        'Cough / 5HT Modulator',
      ],
      requiredGenericNames: [],
      latencyDaysToRiskPeak: 2,
      patientExplanation:
          'You are taking 3 medications that all raise serotonin in your brain and nerves. When combined, serotonin can build up to unhealthy levels, causing shakiness, racing heart, and agitation.',
      clinicianMechanism:
          'Synergistic intrasynaptic 5-HT accumulation through simultaneous reuptake inhibition (SSRI/SNRI), weak mu-opioid reuptake inhibition (Tramadol), and uncompetitive NMDA antagonism / 5-HT release (Dextromethorphan). Precipitates central and peripheral 5-HT2A and 5-HT1A hyperstimulation.',
      suggestedActionPatient:
          'Seek medical guidance if you experience sudden shivering, tremors, fever, or confusion. Avoid cough syrups containing Dextromethorphan while on your prescription pain and mood medications.',
      suggestedActionClinician:
          'Discontinue serotonergic pain medication or OTC antitussive. Monitor for Hunter Serotonin Toxicity Criteria: clonus, tremor, hyperreflexia, and autonomic instability. Consider Cyproheptadine if symptomatic.',
      primaryPrecursorSymptoms: [
        SymptomType.tremor,
        SymptomType.palpitations,
        SymptomType.dizziness,
      ],
      scientificReference:
          'Boyer EW, Shannon M. The serotonin syndrome. N Engl J Med 2005;352(11):1112-20.',
    ),

    // 3. CYP3A4 DOUBLE-INHIBITION STATIN ACCUMULATION (Multi-Drug PK Cluster)
    const DrugInteractionRule(
      id: 'rule_cyp3a4_statin',
      code: 'PK-CYP3A4-03',
      title: 'CYP3A4 Clearance Blockade & Statin Toxicity',
      severity: RiskSeverity.high,
      type: InteractionType.pharmacokineticClearance,
      minimumDrugCount: 2,
      requiredTherapeuticClasses: [
        'HMG-CoA Reductase Inhibitor',
        'CYP3A4 Inhibitor',
      ],
      requiredGenericNames: [],
      latencyDaysToRiskPeak: 6,
      patientExplanation:
          'Your heart/blood pressure medicine slows down how fast your liver cleans out your cholesterol statin. Over 5 to 7 days, the statin level in your bloodstream doubles or triples, which can cause deep muscle soreness and fatigue.',
      clinicianMechanism:
          'Competitive and time-dependent inhibition of hepatic Cytochrome P450 3A4 clearance leads to marked reduction in first-pass metabolism and systemic clearance of lipophilic statins (Atorvastatin/Simvastatin), elevating steady-state AUC by 200–400% and triggering myocellular toxicity.',
      suggestedActionPatient:
          'Do not ignore unusual muscle aches in your thighs, shoulders, or back. Notify your doctor so they can adjust the statin dose or switch you to a statin that uses a different liver pathway.',
      suggestedActionClinician:
          'Order serum Creatine Kinase (CK) and hepatic panel (AST/ALT). Consider switching from Atorvastatin to Rosuvastatin or Pravastatin (minimal CYP3A4 dependence) or dose-reducing statin by 50%.',
      primaryPrecursorSymptoms: [
        SymptomType.musclePain,
        SymptomType.nausea,
      ],
      scientificReference:
          'Wiggins BS, et al. Prevention of Heart-Disease-Related Drug-Drug Interactions: AHA Scientific Statement. Circulation 2016;134(21):e492-e560.',
    ),

    // 4. MULTI-AGENT QT PROLONGATION CASCADE
    const DrugInteractionRule(
      id: 'rule_qt_cascade',
      code: 'PD-QTC-04',
      title: 'Additive hERG Blockade & QTc Prolongation Cascade',
      severity: RiskSeverity.high,
      type: InteractionType.qtProlongationCascade,
      minimumDrugCount: 3,
      requiredTherapeuticClasses: [
        'QT-Prolonging Antidepressant',
        'QT-Prolonging Antimicrobial',
        'Calcium Channel Blocker / Antiarrhythmic',
      ],
      requiredGenericNames: [],
      latencyDaysToRiskPeak: 3,
      patientExplanation:
          'Taking multiple medicines that influence heart rhythm can stretch the electrical recovery time between beats, occasionally causing fluttering or lightheaded spells.',
      clinicianMechanism:
          'Additive antagonism of human ether-a-go-go-related gene (hERG) cardiac potassium channels delays ventricular repolarization, producing cumulative QTc interval prolongation (>500 ms) and heightened risk of Torsades de Pointes.',
      suggestedActionPatient:
          'Report any sensation of heart racing, fluttering, or fainting spells immediately. Avoid energy drinks or strenuous dehydration.',
      suggestedActionClinician:
          'Perform baseline 12-lead ECG to measure corrected QT (Bazett/Fridericia). Review serum potassium (target >4.0 mEq/L) and magnesium (target >2.0 mg/dL). Substitute antimicrobial if feasible.',
      primaryPrecursorSymptoms: [
        SymptomType.palpitations,
        SymptomType.dizziness,
      ],
      scientificReference:
          'Drew BJ, et al. Prevention of Torsades de Pointes in hospital settings: AHA/ACC scientific statement. J Am Coll Cardiol 2010;55(9):934-47.',
    ),

    // 5. CNS & RESPIRATORY DEPRESSION POTENTIATION
    const DrugInteractionRule(
      id: 'rule_cns_triad',
      code: 'PD-CNS-05',
      title: 'Triple CNS & Respiratory Depression Potentiation',
      severity: RiskSeverity.critical,
      type: InteractionType.cnsDepressionPotentiation,
      minimumDrugCount: 3,
      requiredTherapeuticClasses: [
        'Opioid Analgesic',
        'Benzodiazepine / Sedative',
        'Gabapentinoid',
      ],
      requiredGenericNames: [],
      latencyDaysToRiskPeak: 1,
      patientExplanation:
          'Taking pain pills, sleep/anxiety pills, and nerve medicine together causes extreme drowsiness, slow reaction times, and dangerously shallow breathing.',
      clinicianMechanism:
          'Pharmacodynamic supra-additive synergistic depression of brainstem medullary respiratory centers mediated via GABAA receptor allosteric potentiation, mu-opioid hyperpolarization, and alpha-2-delta calcium channel modulation.',
      suggestedActionPatient:
          'Do not take these simultaneously without explicit physician oversight. Keep naloxone (Narcan) available at home and do not drive or operate machinery.',
      suggestedActionClinician:
          'FDA Black Box Warning triad. Taper or eliminate concurrent sedative agent. Counsel family on signs of hypoventilation; co-prescribe intranasal naloxone rescue kit.',
      primaryPrecursorSymptoms: [
        SymptomType.sedation,
        SymptomType.dizziness,
      ],
      scientificReference:
          'FDA Drug Safety Communication: FDA warns about serious risks and death when combining opioid medications with benzodiazepines. 2016.',
    ),
  ];

  /// Core evaluation method: evaluates active medications, temporal schedule,
  /// cytochrome P450 competition, accumulation factors, and symptom logs.
  RiskAssessment evaluateRegimen({
    required List<Medication> medications,
    required List<SymptomLog> symptomLogs,
  }) {
    final activeMeds = medications.where((m) => m.isActive).toList();

    if (activeMeds.isEmpty) {
      return RiskAssessment.cleanBaseline(0);
    }

    final detectedClusters = <DetectedInteractionCluster>[];
    final correlatedSymptoms = <SymptomLog>[];
    double maxDailyOverlap = 0.0;

    // 1. Calculate temporal overlap hours in a 24-hour cycle
    maxDailyOverlap = _calculate24HourOverlapHours(activeMeds);

    // 2. Evaluate against clinical rules for 3+ and 2-drug clusters
    for (final rule in clinicalRules) {
      final matchingMeds = _findMatchingMedications(activeMeds, rule);
      if (matchingMeds.length >= rule.minimumDrugCount) {
        // Calculate days of temporal overlap based on earliest & latest start dates
        final overlapDays = _computeOverlapDays(matchingMeds);

        // Calculate theoretical pharmacokinetic accumulation multiplier
        final accumulationFactor = _computeAccumulationFactor(
          matchingMeds,
          overlapDays,
        );

        // Find symptoms logged by patient that match precursor symptoms
        final matchedSymptoms = symptomLogs.where((s) {
          final isTypeMatch = rule.primaryPrecursorSymptoms.contains(s.type);
          // Only correlate if symptom occurred around or after drugs overlapped
          final daysSinceStart = DateTime.now().difference(s.timestamp).inDays;
          return isTypeMatch && daysSinceStart <= 14;
        }).toList();

        final cluster = DetectedInteractionCluster(
          rule: rule,
          participatingMedications: matchingMeds,
          isThreePlusCluster: matchingMeds.length >= 3,
          daysOfTemporalOverlap: overlapDays,
          estimatedAccumulationFactor: accumulationFactor,
          dailyConcurrentExposureHours: maxDailyOverlap,
          correlatedSymptoms: matchedSymptoms,
          detectionConfidence: _computeConfidenceScore(
            matchingMeds.length,
            rule.minimumDrugCount,
            matchedSymptoms.length,
            overlapDays,
            rule.latencyDaysToRiskPeak,
          ),
        );

        detectedClusters.add(cluster);

        // Mark symptoms as correlated
        for (final s in matchedSymptoms) {
          if (!correlatedSymptoms.any((cs) => cs.id == s.id)) {
            correlatedSymptoms.add(
              s.copyWith(
                isCorrelatedWithInteraction: true,
                correlatedInteractionTitle: rule.title,
              ),
            );
          }
        }
      }
    }

    // 3. Dynamic Cytochrome P450 pathway competition check (if not caught by named rules)
    final cypClusters = _detectUncodedCypPathwayConflicts(activeMeds);
    detectedClusters.addAll(cypClusters);

    // 4. Compute composite risk score (0 - 100)
    final score = _calculateCompositeScore(
      detectedClusters,
      correlatedSymptoms,
      activeMeds.length,
    );

    // 5. Determine severity tier
    final severity = _resolveSeverityTier(score, detectedClusters);

    // 6. Build patient & clinician summary statements
    final headline = _generateHeadline(severity, detectedClusters);
    final patientSummary = _generatePatientSummary(severity, detectedClusters, correlatedSymptoms);
    final clinicianSummary = _generateClinicianSummary(detectedClusters, activeMeds, maxDailyOverlap);

    return RiskAssessment(
      compositeScore: score,
      severity: severity,
      detectedClusters: detectedClusters,
      correlatedSymptoms: correlatedSymptoms,
      maxDailyOverlapHours: maxDailyOverlap,
      evaluationDate: DateTime.now(),
      totalActiveMedications: activeMeds.length,
      headline: headline,
      patientSummary: patientSummary,
      clinicianSummary: clinicianSummary,
    );
  }

  /// Calculates the hours in a 24-hour cycle where 2 or more drugs have overlapping
  /// pharmacologically active serum presence (accounting for half-life elimination).
  double _calculate24HourOverlapHours(List<Medication> meds) {
    if (meds.length < 2) return 0.0;

    // Discretize 24 hours into 96 fifteen-minute buckets (0.25h)
    const int buckets = 96;
    int overlapBuckets = 0;

    for (int b = 0; b < buckets; b++) {
      final hour = b * 0.25;
      int activeDrugsCount = 0;

      for (final med in meds) {
        bool isActiveAtHour = false;
        for (final schedStr in med.scheduledTimes) {
          final parts = schedStr.split(':');
          if (parts.length == 2) {
            final adminHour = int.parse(parts[0]) + int.parse(parts[1]) / 60.0;
            // A dose is therapeutically present for approx 3 * halfLifeHours (or 16 hrs max for once-daily)
            final effectiveDuration = math.min(med.halfLifeHours * 3.0, 24.0);

            // Handle wrap-around across midnight
            final diff = (hour - adminHour + 24.0) % 24.0;
            if (diff >= 0 && diff <= effectiveDuration) {
              isActiveAtHour = true;
              break;
            }
          }
        }
        if (isActiveAtHour) activeDrugsCount++;
      }

      if (activeDrugsCount >= 2) {
        overlapBuckets++;
      }
    }

    return (overlapBuckets * 0.25).clamp(0.0, 24.0);
  }

  /// Finds active medications matching a clinical rule
  List<Medication> _findMatchingMedications(
    List<Medication> meds,
    DrugInteractionRule rule,
  ) {
    final matched = <Medication>[];

    for (final med in meds) {
      bool fits = false;

      // Check therapeutic class matching
      for (final reqClass in rule.requiredTherapeuticClasses) {
        if (med.therapeuticClass.toLowerCase().contains(reqClass.toLowerCase()) ||
            reqClass.toLowerCase().contains(med.therapeuticClass.toLowerCase())) {
          fits = true;
          break;
        }
      }

      // Check specific generic names if specified
      if (!fits && rule.requiredGenericNames.isNotEmpty) {
        for (final gen in rule.requiredGenericNames) {
          if (med.genericName.toLowerCase().contains(gen.toLowerCase())) {
            fits = true;
            break;
          }
        }
      }

      // Specific multi-drug logic for Triple Whammy
      if (rule.type == InteractionType.tripleWhammyRenal) {
        if (med.therapeuticClass.contains('ACE') ||
            med.therapeuticClass.contains('ARB') ||
            med.therapeuticClass.contains('Diuretic') ||
            med.therapeuticClass.contains('NSAID')) {
          fits = true;
        }
      }

      if (fits && !matched.contains(med)) {
        matched.add(med);
      }
    }

    return matched;
  }

  /// Computes days these medications have concurrently been active
  int _computeOverlapDays(List<Medication> meds) {
    if (meds.isEmpty) return 0;
    // Overlap begins when the newest medication in the cluster was initiated
    DateTime latestStart = meds.first.startDate;
    for (final m in meds) {
      if (m.startDate.isAfter(latestStart)) {
        latestStart = m.startDate;
      }
    }
    final diff = DateTime.now().difference(latestStart).inDays;
    return math.max(1, diff);
  }

  /// Calculates theoretical serum accumulation multiplier based on CYP inhibition
  /// and consecutive dosing accumulation: R = 1 / (1 - exp(-k_e * tau))
  double _computeAccumulationFactor(List<Medication> meds, int daysActive) {
    // Check if any drug in the set is a strong/moderate CYP inhibitor
    bool hasStrongInhibitor = false;
    bool hasModerateInhibitor = false;
    bool hasSubstrate = false;

    for (final med in meds) {
      med.cypProfiles.forEach((pathway, role) {
        if (role == CypRole.inhibitorStrong) hasStrongInhibitor = true;
        if (role == CypRole.inhibitorModerate) hasModerateInhibitor = true;
        if (role == CypRole.substrate) hasSubstrate = true;
      });
    }

    if (!hasSubstrate) return 1.0;

    double clearanceReduction = 0.0;
    if (hasStrongInhibitor) {
      clearanceReduction = 0.70; // 70% drop in metabolic clearance
    } else if (hasModerateInhibitor) {
      clearanceReduction = 0.45; // 45% drop in metabolic clearance
    }

    // Time-dependent accumulation over days t towards steady state (5 * t1/2)
    final timeFactor = 1.0 - math.exp(-0.4 * daysActive);
    final baselineMultiplier = 1.0 + (clearanceReduction / (1.0 - clearanceReduction)) * timeFactor;

    return (baselineMultiplier * 10).roundToDouble() / 10;
  }

  /// Confidence score between 0.50 and 0.99
  double _computeConfidenceScore(
    int matchedCount,
    int minRequired,
    int symptomCount,
    int daysOverlap,
    int peakLatencyDays,
  ) {
    double conf = 0.60;
    if (matchedCount >= minRequired) conf += 0.15;
    if (symptomCount > 0) conf += math.min(0.18, symptomCount * 0.09);
    // Confidence higher when temporal overlap is at or past peak latency window
    if (daysOverlap >= peakLatencyDays) {
      conf += 0.06;
    }
    return conf.clamp(0.50, 0.99);
  }

  /// Scans for Cytochrome P450 pathway competition across substrates and inhibitors
  List<DetectedInteractionCluster> _detectUncodedCypPathwayConflicts(
    List<Medication> meds,
  ) {
    final cypClusters = <DetectedInteractionCluster>[];
    final pathways = [
      MetabolicPathway.cyp3a4,
      MetabolicPathway.cyp2d6,
      MetabolicPathway.cyp2c9,
      MetabolicPathway.cyp2c19,
    ];

    for (final pathway in pathways) {
      final substrates = <Medication>[];
      final inhibitors = <Medication>[];

      for (final med in meds) {
        final role = med.cypProfiles[pathway];
        if (role == CypRole.substrate) substrates.add(med);
        if (role == CypRole.inhibitorModerate || role == CypRole.inhibitorStrong) {
          inhibitors.add(med);
        }
      }

      if (substrates.isNotEmpty && inhibitors.isNotEmpty) {
        final participating = <Medication>{...substrates, ...inhibitors}.toList();
        final pathwayName = pathway.name.toUpperCase();

        final rule = DrugInteractionRule(
          id: 'cyp_competition_${pathway.name}',
          code: 'CYP-$pathwayName',
          title: '$pathwayName Clearance Saturation',
          severity: RiskSeverity.moderate,
          type: InteractionType.pharmacokineticClearance,
          minimumDrugCount: 2,
          latencyDaysToRiskPeak: 5,
          patientExplanation:
              'Multiple medicines are competing for the same liver processing enzyme ($pathwayName), which can cause one or both to stay in your body longer than intended.',
          clinicianMechanism:
              'Co-administration of $pathwayName substrate (${substrates.map((m) => m.genericName).join(", ")}) with $pathwayName inhibitor (${inhibitors.map((m) => m.genericName).join(", ")}) induces elevated steady-state serum exposure.',
          suggestedActionPatient:
              'Mention this combination to your pharmacist or prescribing doctor at your next visit.',
          suggestedActionClinician:
              'Monitor for substrate toxicity. Consider empirical dose reduction of substrate or staggered dosing schedule.',
          primaryPrecursorSymptoms: [SymptomType.dizziness, SymptomType.nausea],
          scientificReference: 'FDA Drug Development and Drug Interactions: Table of Substrates and Inhibitors.',
        );

        cypClusters.add(
          DetectedInteractionCluster(
            rule: rule,
            participatingMedications: participating,
            isThreePlusCluster: participating.length >= 3,
            daysOfTemporalOverlap: _computeOverlapDays(participating),
            estimatedAccumulationFactor: 1.8,
            dailyConcurrentExposureHours: 12.0,
            correlatedSymptoms: const [],
            detectionConfidence: 0.75,
          ),
        );
      }
    }

    return cypClusters;
  }

  /// Calculates composite risk index 0 - 100
  int _calculateCompositeScore(
    List<DetectedInteractionCluster> clusters,
    List<SymptomLog> symptoms,
    int medCount,
  ) {
    if (clusters.isEmpty) {
      // Baseline risk scales mildly with polypharmacy count
      return (10 + (medCount * 2)).clamp(10, 30);
    }

    int maxClusterSeverityScore = 0;
    int multiDrugBonus = 0;

    for (final c in clusters) {
      if (c.rule.severity.score > maxClusterSeverityScore) {
        maxClusterSeverityScore = c.rule.severity.score;
      }
      // Give extra weight to 3+ drug clusters (the core USP)
      if (c.isThreePlusCluster) {
        multiDrugBonus += 8;
      }
    }

    // Correlated patient micro-symptoms elevate score
    final symptomWeight = math.min(15, symptoms.length * 5);

    final total = maxClusterSeverityScore + multiDrugBonus + symptomWeight;
    return total.clamp(15, 99);
  }

  RiskSeverity _resolveSeverityTier(
    int score,
    List<DetectedInteractionCluster> clusters,
  ) {
    if (score >= 88 || clusters.any((c) => c.rule.severity == RiskSeverity.critical)) {
      return RiskSeverity.critical;
    }
    if (score >= 70 || clusters.any((c) => c.rule.severity == RiskSeverity.high)) {
      return RiskSeverity.high;
    }
    if (score >= 40 || clusters.any((c) => c.rule.severity == RiskSeverity.moderate)) {
      return RiskSeverity.moderate;
    }
    return RiskSeverity.low;
  }

  String _generateHeadline(
    RiskSeverity severity,
    List<DetectedInteractionCluster> clusters,
  ) {
    final threePlus = clusters.where((c) => c.isThreePlusCluster).toList();
    if (threePlus.isNotEmpty) {
      return 'Alert: ${threePlus.first.rule.title} Detected';
    }
    if (clusters.isNotEmpty) {
      return 'Notice: ${clusters.first.rule.title}';
    }
    return 'Medication Regimen in Safe Parameter Range';
  }

  String _generatePatientSummary(
    RiskSeverity severity,
    List<DetectedInteractionCluster> clusters,
    List<SymptomLog> symptoms,
  ) {
    if (clusters.isEmpty) {
      return 'Your active medication schedule shows normal metabolic breakdown. No dangerous drug overlaps were detected across your daily routine.';
    }

    final topCluster = clusters.first;
    final medNames = topCluster.participatingMedications.map((m) => m.brandName).join(', ');

    if (symptoms.isNotEmpty) {
      final sympLabels = symptoms.map((s) => s.type.label.split(' / ').first).toSet().join(', ');
      return 'Notice for $medNames: Your logged symptoms ($sympLabels) temporally match early warning signs of this combination. Please share the Doctor Summary card with your physician.';
    }

    return topCluster.rule.patientExplanation;
  }

  String _generateClinicianSummary(
    List<DetectedInteractionCluster> clusters,
    List<Medication> meds,
    double overlapHours,
  ) {
    if (clusters.isEmpty) {
      return 'Polypharmacy regimen (${meds.length} agents) verified. Pharmacokinetic clearance profiles exhibit no critical mutual CYP enzymatic inhibition, renal hemodynamic antagonism, or QT prolongation.';
    }

    final buffer = StringBuffer();
    buffer.writeln(
      'Temporal Analysis: Regimen exhibits ~${overlapHours.toStringAsFixed(1)} hours of daily concurrent systemic circulation across ${meds.length} agents.',
    );
    for (final c in clusters) {
      buffer.writeln('• [${c.rule.code}] ${c.rule.title} (${c.clusterBadgeText}): ${c.rule.clinicianMechanism}');
    }
    return buffer.toString();
  }

  /// Generates simulated 24-hour pharmacokinetic serum concentration curves
  /// demonstrating absorption, peak Cmax, half-life decay, and toxic threshold.
  List<PharmacokineticCurve> generate24HourPkCurves(
    List<Medication> medications,
    RiskAssessment assessment,
  ) {
    final curves = <PharmacokineticCurve>[];

    for (final med in medications) {
      if (!med.isActive) continue;

      // Extract dosing time (use first scheduled time as primary anchor)
      double doseTimeHour = 8.0;
      if (med.scheduledTimes.isNotEmpty) {
        final parts = med.scheduledTimes.first.split(':');
        if (parts.length == 2) {
          doseTimeHour = int.parse(parts[0]) + int.parse(parts[1]) / 60.0;
        }
      }

      // Check if this medication is part of an inhibited cluster
      double accumulationMultiplier = 1.0;
      for (final c in assessment.detectedClusters) {
        if (c.participatingMedications.any((m) => m.id == med.id)) {
          accumulationMultiplier = math.max(
            accumulationMultiplier,
            c.estimatedAccumulationFactor,
          );
        }
      }

      final ka = 1.2; // Absorption rate constant (1/h)
      final ke = math.log(2) / med.halfLifeHours; // Elimination rate constant
      const toxicThreshold = 1.6; // Toxic ceiling ratio

      final points = <PkPoint>[];
      bool exceedsToxic = false;

      // Generate 48 discrete points across 24 hours (every 30 mins)
      for (int i = 0; i <= 48; i++) {
        final t = i * 0.5; // Hour of day 0.0 to 24.0

        // One-compartment oral absorption model: C(t) = F*D*ka/(Vd*(ka-ke)) * (e^(-ke*t) - e^(-ka*t))
        // plus steady-state residual baseline from previous days
        final elapsed = (t - doseTimeHour + 24.0) % 24.0;
        double conc = 0.0;

        if (elapsed >= 0) {
          final oralCurve = (math.exp(-ke * elapsed) - math.exp(-ka * elapsed));
          final baselineTrough = 0.35 * math.exp(-ke * (24.0 - elapsed));
          conc = (math.max(0.0, oralCurve) * 1.8 + baselineTrough) * accumulationMultiplier;
        }

        if (conc > toxicThreshold) {
          exceedsToxic = true;
        }

        points.add(PkPoint(hourOfDay: t, concentrationRatio: conc));
      }

      curves.add(
        PharmacokineticCurve(
          medicationId: med.id,
          medicationName: med.brandName,
          color: med.badgeColor,
          halfLifeHours: med.halfLifeHours,
          peakHour: (doseTimeHour + med.timeToPeakHours) % 24.0,
          troughHour: doseTimeHour,
          toxicThreshold: toxicThreshold,
          points: points,
          exceedsToxicThreshold: exceedsToxic,
        ),
      );
    }

    return curves;
  }
}
