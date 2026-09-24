import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../models/symptom_log.dart';
import '../models/risk_assessment.dart';
import '../models/pharmacokinetic_curve.dart';
import '../services/drug_interaction_engine.dart';
import '../services/mock_data_service.dart';

/// Central reactive state for PharmacoVigil's temporal medication analysis
class RegimenState extends ChangeNotifier {
  final DrugInteractionEngine _engine = DrugInteractionEngine();

  late PatientScenario _currentScenario;
  late List<Medication> _medications;
  late List<SymptomLog> _symptomLogs;
  late RiskAssessment _currentAssessment;
  late List<PharmacokineticCurve> _pkCurves;

  RegimenState() {
    // Default to the clinically rich Triple Whammy AKI scenario
    final initialScenario = MockDataService.getScenarios().first;
    _loadScenarioInternal(initialScenario);
  }

  // Getters
  PatientScenario get currentScenario => _currentScenario;
  List<Medication> get medications => List.unmodifiable(_medications);
  List<Medication> get activeMedications => _medications.where((m) => m.isActive).toList();
  List<SymptomLog> get symptomLogs => List.unmodifiable(_symptomLogs);
  RiskAssessment get currentAssessment => _currentAssessment;
  List<PharmacokineticCurve> get pkCurves => List.unmodifiable(_pkCurves);
  List<PatientScenario> get allScenarios => MockDataService.getScenarios();

  void _loadScenarioInternal(PatientScenario scenario) {
    _currentScenario = scenario;
    _medications = List.from(scenario.medications);
    _symptomLogs = List.from(scenario.symptoms);
    _recalculateRisk();
  }

  /// Switch to a different pre-seeded clinical patient profile
  void switchScenario(PatientScenario scenario) {
    _loadScenarioInternal(scenario);
    notifyListeners();
  }

  /// Toggles an active medication on/off to immediately see the impact on multi-drug risk
  void toggleMedicationActive(String medicationId) {
    final index = _medications.indexWhere((m) => m.id == medicationId);
    if (index != -1) {
      final current = _medications[index];
      _medications[index] = current.copyWith(isActive: !current.isActive);
      _recalculateRisk();
      notifyListeners();
    }
  }

  /// Add a new medication to the patient regimen
  void addMedication(Medication newMed) {
    _medications.add(newMed);
    _recalculateRisk();
    notifyListeners();
  }

  /// Remove a medication from the regimen
  void removeMedication(String medicationId) {
    _medications.removeWhere((m) => m.id == medicationId);
    _recalculateRisk();
    notifyListeners();
  }

  /// Log a daily micro-symptom with severity and timestamp
  void addSymptomLog(SymptomLog log) {
    _symptomLogs.insert(0, log); // Newest first
    _recalculateRisk();
    notifyListeners();
  }

  /// Remove a symptom log
  void removeSymptomLog(String logId) {
    _symptomLogs.removeWhere((s) => s.id == logId);
    _recalculateRisk();
    notifyListeners();
  }

  /// Update administration times for temporal testing
  void updateMedicationSchedule(String medicationId, List<String> scheduledTimes) {
    final index = _medications.indexWhere((m) => m.id == medicationId);
    if (index != -1) {
      final current = _medications[index];
      _medications[index] = current.copyWith(scheduledTimes: scheduledTimes);
      _recalculateRisk();
      notifyListeners();
    }
  }

  /// Core recalculation using the DrugInteractionEngine
  void _recalculateRisk() {
    _currentAssessment = _engine.evaluateRegimen(
      medications: _medications,
      symptomLogs: _symptomLogs,
    );
    _pkCurves = _engine.generate24HourPkCurves(
      _medications,
      _currentAssessment,
    );
  }

  /// InheritedWidget access helper
  static RegimenState of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<_RegimenScope>();
    if (scope == null) {
      throw FlutterError('RegimenState.of() called with a context that does not contain a RegimenScope.');
    }
    return scope.notifier!;
  }
}

/// InheritedNotifier to make RegimenState accessible anywhere in the widget tree
class RegimenScope extends InheritedNotifier<RegimenState> {
  const RegimenScope({
    super.key,
    required RegimenState super.notifier,
    required super.child,
  });
}

typedef _RegimenScope = RegimenScope;
