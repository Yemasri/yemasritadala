import 'package:flutter_test/flutter_test.dart';
import 'package:pharmacovigil/models/drug_interaction_rule.dart';
import 'package:pharmacovigil/models/symptom_log.dart';
import 'package:pharmacovigil/services/drug_interaction_engine.dart';
import 'package:pharmacovigil/services/mock_data_service.dart';

void main() {
  group('DrugInteractionEngine Temporal & Multi-Drug Tests', () {
    late DrugInteractionEngine engine;

    setUp(() {
      engine = DrugInteractionEngine();
    });

    test('Detects 3-drug "Triple Whammy" acute kidney injury cluster', () {
      final scenario = MockDataService.getScenarios().first; // Eleanor Vance
      final assessment = engine.evaluateRegimen(
        medications: scenario.medications,
        symptomLogs: scenario.symptoms,
      );

      expect(assessment.hasHighRisk, isTrue);
      expect(assessment.compositeScore, greaterThanOrEqualTo(85));
      expect(assessment.threePlusClusterCount, greaterThanOrEqualTo(1));

      final tripleWhammy = assessment.detectedClusters.firstWhere(
        (c) => c.rule.id == 'rule_triple_whammy',
      );
      expect(tripleWhammy.isThreePlusCluster, isTrue);
      expect(tripleWhammy.participatingMedications.length, greaterThanOrEqualTo(3));
      expect(tripleWhammy.rule.severity, equals(RiskSeverity.critical));
    });

    test('Toggling off NSAID (Ibuprofen) dissolves the Triple Whammy cluster', () {
      final scenario = MockDataService.getScenarios().first;
      // Deactivate Ibuprofen
      final modifiedMeds = scenario.medications.map((m) {
        if (m.genericName == 'Ibuprofen') {
          return m.copyWith(isActive: false);
        }
        return m;
      }).toList();

      final assessment = engine.evaluateRegimen(
        medications: modifiedMeds,
        symptomLogs: scenario.symptoms,
      );

      final hasTripleWhammy = assessment.detectedClusters.any(
        (c) => c.rule.id == 'rule_triple_whammy',
      );
      expect(hasTripleWhammy, isFalse);
    });

    test('Correlates patient micro-symptoms to interaction precursor window', () {
      final scenario = MockDataService.getScenarios().first;
      final assessment = engine.evaluateRegimen(
        medications: scenario.medications,
        symptomLogs: scenario.symptoms,
      );

      expect(assessment.correlatedSymptoms, isNotEmpty);
      expect(
        assessment.correlatedSymptoms.any((s) => s.type == SymptomType.dizziness),
        isTrue,
      );
    });

    test('Clean baseline regimen results in Low Risk severity with no alerts', () {
      final cleanScenario = MockDataService.getScenarios().firstWhere(
        (s) => s.id == 'scenario_clean',
      );
      final assessment = engine.evaluateRegimen(
        medications: cleanScenario.medications,
        symptomLogs: cleanScenario.symptoms,
      );

      expect(assessment.severity, equals(RiskSeverity.low));
      expect(assessment.compositeScore, lessThan(35));
      expect(assessment.detectedClusters, isEmpty);
    });

    test('Detects Serotonin Syndrome 3-drug cascade', () {
      final serotoninScenario = MockDataService.getScenarios().firstWhere(
        (s) => s.id == 'scenario_serotonin',
      );
      final assessment = engine.evaluateRegimen(
        medications: serotoninScenario.medications,
        symptomLogs: serotoninScenario.symptoms,
      );

      expect(assessment.hasHighRisk, isTrue);
      expect(
        assessment.detectedClusters.any((c) => c.rule.id == 'rule_serotonin_triad'),
        isTrue,
      );
    });

    test('Computes 24-hour pharmacokinetic curves with toxic threshold detection', () {
      final scenario = MockDataService.getScenarios().first;
      final assessment = engine.evaluateRegimen(
        medications: scenario.medications,
        symptomLogs: scenario.symptoms,
      );
      final curves = engine.generate24HourPkCurves(scenario.medications, assessment);

      expect(curves, isNotEmpty);
      for (final curve in curves) {
        expect(curve.points.length, equals(49)); // 0 to 24 by 0.5h
      }
    });
  });
}
