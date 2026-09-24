import 'dart:convert';
import '../models/medication.dart';
import '../models/symptom_log.dart';

/// Offline-First Data Storage & JSON Persistence Service
/// Enables export, import, and caching of patient regimens and micro-symptom logs.
class OfflineStorageService {
  /// Encodes active regimen and symptoms into a structured JSON string
  static String exportPatientSessionToJson({
    required String patientName,
    required int age,
    required List<Medication> medications,
    required List<SymptomLog> symptoms,
  }) {
    final payload = {
      'version': '1.0.0',
      'exportedAt': DateTime.now().toIso8601String(),
      'patient': {
        'name': patientName,
        'age': age,
      },
      'medications': medications.map((m) => m.toJson()).toList(),
      'symptoms': symptoms.map((s) => s.toJson()).toList(),
    };
    return const JsonEncoder.withIndent('  ').convert(payload);
  }

  /// Parses an imported JSON payload back into strongly-typed models
  static Map<String, dynamic> importPatientSessionFromJson(String jsonString) {
    final Map<String, dynamic> data = jsonDecode(jsonString);

    final meds = <Medication>[];
    if (data['medications'] != null) {
      for (final item in (data['medications'] as List)) {
        meds.add(Medication.fromJson(item as Map<String, dynamic>));
      }
    }

    final symptoms = <SymptomLog>[];
    if (data['symptoms'] != null) {
      for (final item in (data['symptoms'] as List)) {
        symptoms.add(SymptomLog.fromJson(item as Map<String, dynamic>));
      }
    }

    return {
      'patientName': data['patient']?['name'] ?? 'Imported Patient',
      'age': data['patient']?['age'] ?? 60,
      'medications': meds,
      'symptoms': symptoms,
    };
  }
}
