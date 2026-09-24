import 'package:flutter_test/flutter_test.dart';
import 'package:pharmacovigil/services/mock_data_service.dart';
import 'package:pharmacovigil/services/offline_storage_service.dart';

void main() {
  group('OfflineStorageService JSON Serialization Tests', () {
    test('Serializes patient session to JSON and restores with fidelity', () {
      final scenario = MockDataService.getScenarios().first; // Eleanor Vance

      final jsonOutput = OfflineStorageService.exportPatientSessionToJson(
        patientName: scenario.patientName,
        age: scenario.age,
        medications: scenario.medications,
        symptoms: scenario.symptoms,
      );

      expect(jsonOutput, isNotEmpty);
      expect(jsonOutput.contains('Eleanor Vance'), isTrue);
      expect(jsonOutput.contains('Lisinopril'), isTrue);

      final restored = OfflineStorageService.importPatientSessionFromJson(jsonOutput);
      expect(restored['patientName'], equals(scenario.patientName));
      expect(restored['age'], equals(scenario.age));

      final restoredMeds = restored['medications'] as List;
      expect(restoredMeds.length, equals(scenario.medications.length));

      final restoredSymptoms = restored['symptoms'] as List;
      expect(restoredSymptoms.length, equals(scenario.symptoms.length));
    });
  });
}
