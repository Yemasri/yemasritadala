import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../models/symptom_log.dart';

class PatientScenario {
  final String id;
  final String patientName;
  final int age;
  final String clinicalProfileDescription;
  final String scenarioHighlight;
  final List<Medication> medications;
  final List<SymptomLog> symptoms;

  const PatientScenario({
    required this.id,
    required this.patientName,
    required this.age,
    required this.clinicalProfileDescription,
    required this.scenarioHighlight,
    required this.medications,
    required this.symptoms,
  });
}

class MockDataService {
  static List<PatientScenario> getScenarios() {
    return [
      _tripleWhammyScenario,
      _serotoninSyndromeScenario,
      _qtProlongationScenario,
      _cleanBaselineScenario,
    ];
  }

  /// Scenario 1: The Triple Whammy Acute Kidney Injury Triad + CYP3A4 Statin Overlap
  static final PatientScenario _tripleWhammyScenario = PatientScenario(
    id: 'scenario_triple_whammy',
    patientName: 'Eleanor Vance',
    age: 68,
    clinicalProfileDescription:
        'Hypertension, Osteoarthritis flare, Hyperlipidemia. Recently added OTC Ibuprofen for severe knee pain.',
    scenarioHighlight:
        'Critical 3-Drug Triad: Lisinopril + HCTZ + Ibuprofen (The Triple Whammy) + CYP3A4 Statin Accumulation',
    medications: [
      Medication(
        id: 'med_lisinopril',
        brandName: 'Prinivil',
        genericName: 'Lisinopril',
        dosage: '20 mg',
        doseAmountMg: 20,
        scheduleDescription: 'Once daily in the morning with water',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'ACE Inhibitor / ARB',
        halfLifeHours: 12.0,
        timeToPeakHours: 6.0,
        cypProfiles: const {},
        toxicityTargets: const [ToxicityTarget.renalHemodynamic],
        startDate: DateTime.now().subtract(const Duration(days: 180)),
        indication: 'Essential Hypertension',
        instructions: 'Take 1 tablet every morning at 8:00 AM',
        badgeColor: const Color(0xFF0284C7), // Sky Blue
      ),
      Medication(
        id: 'med_hctz',
        brandName: 'Microzide',
        genericName: 'Hydrochlorothiazide',
        dosage: '25 mg',
        doseAmountMg: 25,
        scheduleDescription: 'Once daily in the morning',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'Thiazide / Loop Diuretic',
        halfLifeHours: 9.5,
        timeToPeakHours: 2.5,
        cypProfiles: const {},
        toxicityTargets: const [ToxicityTarget.renalHemodynamic],
        startDate: DateTime.now().subtract(const Duration(days: 180)),
        indication: 'Hypertension & Fluid Balance',
        instructions: 'Take 1 tablet every morning with breakfast',
        badgeColor: const Color(0xFF0D9488), // Teal
      ),
      Medication(
        id: 'med_ibuprofen',
        brandName: 'Advil / Motrin',
        genericName: 'Ibuprofen',
        dosage: '400 mg',
        doseAmountMg: 400,
        scheduleDescription: 'Three times daily with meals (OTC)',
        scheduledTimes: ['09:00', '14:00', '20:00'],
        therapeuticClass: 'NSAID',
        halfLifeHours: 2.5,
        timeToPeakHours: 1.5,
        cypProfiles: const {
          MetabolicPathway.cyp2c9: CypRole.substrate,
        },
        toxicityTargets: const [
          ToxicityTarget.renalHemodynamic,
          ToxicityTarget.antiplateletBleed,
        ],
        startDate: DateTime.now().subtract(const Duration(days: 5)),
        indication: 'Severe Osteoarthritis Knee Flare',
        instructions: 'Taken with food for acute joint pain flare-up',
        badgeColor: const Color(0xFFE11D48), // Rose Red
      ),
      Medication(
        id: 'med_atorvastatin',
        brandName: 'Lipitor',
        genericName: 'Atorvastatin',
        dosage: '40 mg',
        doseAmountMg: 40,
        scheduleDescription: 'Once daily at bedtime',
        scheduledTimes: ['21:00'],
        therapeuticClass: 'HMG-CoA Reductase Inhibitor',
        halfLifeHours: 14.0,
        timeToPeakHours: 2.0,
        cypProfiles: const {
          MetabolicPathway.cyp3a4: CypRole.substrate,
        },
        toxicityTargets: const [ToxicityTarget.myopathyRhabdo],
        startDate: DateTime.now().subtract(const Duration(days: 90)),
        indication: 'Hyperlipidemia / Cardiovascular Prophylaxis',
        instructions: 'Take 1 tablet every night before bed',
        badgeColor: const Color(0xFF8B5CF6), // Purple
      ),
      Medication(
        id: 'med_diltiazem',
        brandName: 'Cardizem CD',
        genericName: 'Diltiazem',
        dosage: '120 mg',
        doseAmountMg: 120,
        scheduleDescription: 'Twice daily (morning & evening)',
        scheduledTimes: ['08:00', '20:00'],
        therapeuticClass: 'CYP3A4 Inhibitor',
        halfLifeHours: 4.5,
        timeToPeakHours: 3.0,
        cypProfiles: const {
          MetabolicPathway.cyp3a4: CypRole.inhibitorModerate,
        },
        toxicityTargets: const [ToxicityTarget.cardiacQtInterval],
        startDate: DateTime.now().subtract(const Duration(days: 60)),
        indication: 'Rate Control / Hypertension',
        instructions: 'Take 1 capsule morning and evening',
        badgeColor: const Color(0xFFF59E0B), // Amber
      ),
    ],
    symptoms: [
      SymptomLog(
        id: 'symp_1',
        type: SymptomType.dizziness,
        severity: 6,
        timestamp: DateTime.now().subtract(const Duration(days: 2, hours: 3)),
        durationMinutes: 45,
        notes: 'Felt lightheaded when getting out of bed in the morning.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'The "Triple Whammy" Acute Kidney Injury Triad',
      ),
      SymptomLog(
        id: 'symp_2',
        type: SymptomType.swelling,
        severity: 5,
        timestamp: DateTime.now().subtract(const Duration(days: 1, hours: 5)),
        durationMinutes: 240,
        notes: 'Noticeable swelling around both ankles and shoes feel tight.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'The "Triple Whammy" Acute Kidney Injury Triad',
      ),
      SymptomLog(
        id: 'symp_3',
        type: SymptomType.musclePain,
        severity: 4,
        timestamp: DateTime.now().subtract(const Duration(hours: 8)),
        durationMinutes: 120,
        notes: 'Deep aching feeling in thighs and lower back without exertion.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'CYP3A4 Clearance Blockade & Statin Toxicity',
      ),
    ],
  );

  /// Scenario 2: Multi-Agent Serotonin Syndrome Cascade
  static final PatientScenario _serotoninSyndromeScenario = PatientScenario(
    id: 'scenario_serotonin',
    patientName: 'David Miller',
    age: 42,
    clinicalProfileDescription:
        'Major Depressive Disorder, Chronic Low Back Pain, Acute Upper Respiratory Infection.',
    scenarioHighlight:
        'High Risk 3-Drug Serotonergic Triad: Sertraline + Tramadol + Dextromethorphan',
    medications: [
      Medication(
        id: 'med_sertraline',
        brandName: 'Zoloft',
        genericName: 'Sertraline',
        dosage: '100 mg',
        doseAmountMg: 100,
        scheduleDescription: 'Once daily in the morning',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'SSRI / SNRI Antidepressant',
        halfLifeHours: 26.0,
        timeToPeakHours: 6.0,
        cypProfiles: const {
          MetabolicPathway.cyp2d6: CypRole.substrate,
        },
        toxicityTargets: const [ToxicityTarget.serotonergic],
        startDate: DateTime.now().subtract(const Duration(days: 120)),
        indication: 'Major Depressive Disorder',
        instructions: 'Take 1 tablet in the morning',
        badgeColor: const Color(0xFF0284C7),
      ),
      Medication(
        id: 'med_tramadol',
        brandName: 'Ultram',
        genericName: 'Tramadol',
        dosage: '50 mg',
        doseAmountMg: 50,
        scheduleDescription: 'Twice daily for back pain',
        scheduledTimes: ['12:00', '18:00'],
        therapeuticClass: 'Serotonergic Analgesic',
        halfLifeHours: 6.3,
        timeToPeakHours: 2.0,
        cypProfiles: const {
          MetabolicPathway.cyp2d6: CypRole.substrate,
        },
        toxicityTargets: const [ToxicityTarget.serotonergic],
        startDate: DateTime.now().subtract(const Duration(days: 14)),
        indication: 'Chronic Lumbar Pain',
        instructions: 'Take with water for moderate breakthrough pain',
        badgeColor: const Color(0xFFE11D48),
      ),
      Medication(
        id: 'med_dextromethorphan',
        brandName: 'Delsym / Robitussin DM',
        genericName: 'Dextromethorphan',
        dosage: '30 mg',
        doseAmountMg: 30,
        scheduleDescription: 'Twice daily (OTC syrup)',
        scheduledTimes: ['10:00', '21:00'],
        therapeuticClass: 'Cough / 5HT Modulator',
        halfLifeHours: 4.0,
        timeToPeakHours: 2.5,
        cypProfiles: const {
          MetabolicPathway.cyp2d6: CypRole.substrate,
        },
        toxicityTargets: const [ToxicityTarget.serotonergic],
        startDate: DateTime.now().subtract(const Duration(days: 2)),
        indication: 'Acute Viral Cough & Bronchitis',
        instructions: '10 mL taken every 12 hours as needed',
        badgeColor: const Color(0xFFF59E0B),
      ),
    ],
    symptoms: [
      SymptomLog(
        id: 'symp_s1',
        type: SymptomType.tremor,
        severity: 7,
        timestamp: DateTime.now().subtract(const Duration(hours: 6)),
        durationMinutes: 60,
        notes: 'Involuntary shivering and shaking hands while resting.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'Multi-Agent Serotonin Syndrome Cascade',
      ),
      SymptomLog(
        id: 'symp_s2',
        type: SymptomType.palpitations,
        severity: 6,
        timestamp: DateTime.now().subtract(const Duration(hours: 4)),
        durationMinutes: 30,
        notes: 'Heart felt like it was racing while sitting down.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'Multi-Agent Serotonin Syndrome Cascade',
      ),
    ],
  );

  /// Scenario 3: QT Interval Prolongation Cascade
  static final PatientScenario _qtProlongationScenario = PatientScenario(
    id: 'scenario_qt',
    patientName: 'Margaret Chen',
    age: 74,
    clinicalProfileDescription:
        'Atrial Fibrillation, Generalized Anxiety Disorder, Acute Bacterial Sinusitis.',
    scenarioHighlight:
        'Additive QTc Prolongation Risk: Citalopram + Azithromycin + Amiodarone',
    medications: [
      Medication(
        id: 'med_citalopram',
        brandName: 'Celexa',
        genericName: 'Citalopram',
        dosage: '40 mg',
        doseAmountMg: 40,
        scheduleDescription: 'Once daily in the morning',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'QT-Prolonging Antidepressant',
        halfLifeHours: 35.0,
        timeToPeakHours: 4.0,
        cypProfiles: const {
          MetabolicPathway.cyp2c19: CypRole.substrate,
        },
        toxicityTargets: const [ToxicityTarget.cardiacQtInterval],
        startDate: DateTime.now().subtract(const Duration(days: 150)),
        indication: 'Generalized Anxiety Disorder',
        instructions: 'Take 1 tablet every morning',
        badgeColor: const Color(0xFF0284C7),
      ),
      Medication(
        id: 'med_azithromycin',
        brandName: 'Zithromax (Z-Pak)',
        genericName: 'Azithromycin',
        dosage: '500 mg',
        doseAmountMg: 500,
        scheduleDescription: 'Once daily morning',
        scheduledTimes: ['09:00'],
        therapeuticClass: 'QT-Prolonging Antimicrobial',
        halfLifeHours: 68.0,
        timeToPeakHours: 2.5,
        cypProfiles: const {
          MetabolicPathway.cyp3a4: CypRole.inhibitorWeak,
        },
        toxicityTargets: const [ToxicityTarget.cardiacQtInterval],
        startDate: DateTime.now().subtract(const Duration(days: 3)),
        indication: 'Acute Bacterial Sinusitis',
        instructions: 'Take Day 3 dose with plenty of water',
        badgeColor: const Color(0xFFE11D48),
      ),
      Medication(
        id: 'med_amiodarone',
        brandName: 'Cordarone',
        genericName: 'Amiodarone',
        dosage: '200 mg',
        doseAmountMg: 200,
        scheduleDescription: 'Once daily in evening',
        scheduledTimes: ['20:00'],
        therapeuticClass: 'Calcium Channel Blocker / Antiarrhythmic',
        halfLifeHours: 58.0 * 24.0, // Extremely long half-life
        timeToPeakHours: 5.0,
        cypProfiles: const {
          MetabolicPathway.cyp3a4: CypRole.inhibitorModerate,
          MetabolicPathway.cyp2d6: CypRole.inhibitorModerate,
        },
        toxicityTargets: const [ToxicityTarget.cardiacQtInterval],
        startDate: DateTime.now().subtract(const Duration(days: 365)),
        indication: 'Atrial Fibrillation Maintenance',
        instructions: 'Take with evening meal',
        badgeColor: const Color(0xFFF59E0B),
      ),
    ],
    symptoms: [
      SymptomLog(
        id: 'symp_qt1',
        type: SymptomType.palpitations,
        severity: 7,
        timestamp: DateTime.now().subtract(const Duration(hours: 12)),
        durationMinutes: 40,
        notes: 'Sudden episode of fluttering heartbeat and lightheadedness.',
        isCorrelatedWithInteraction: true,
        correlatedInteractionTitle: 'Additive hERG Blockade & QTc Prolongation Cascade',
      ),
    ],
  );

  /// Scenario 4: Clean Baseline Regimen
  static final PatientScenario _cleanBaselineScenario = PatientScenario(
    id: 'scenario_clean',
    patientName: 'Robert King',
    age: 55,
    clinicalProfileDescription: 'Type 2 Diabetes, Mild Hypertension. Well-managed stable regimen.',
    scenarioHighlight: 'Low Interaction Profile: Non-overlapping metabolic pathways',
    medications: [
      Medication(
        id: 'med_metformin',
        brandName: 'Glucophage',
        genericName: 'Metformin',
        dosage: '500 mg',
        doseAmountMg: 500,
        scheduleDescription: 'Twice daily with meals',
        scheduledTimes: ['08:00', '20:00'],
        therapeuticClass: 'Biguanide Antidiabetic',
        halfLifeHours: 6.2,
        timeToPeakHours: 2.5,
        cypProfiles: const {},
        toxicityTargets: const [],
        startDate: DateTime.now().subtract(const Duration(days: 300)),
        indication: 'Type 2 Diabetes Mellitus',
        instructions: 'Take with breakfast and dinner',
        badgeColor: const Color(0xFF0D9488),
      ),
      Medication(
        id: 'med_amlodipine',
        brandName: 'Norvasc',
        genericName: 'Amlodipine',
        dosage: '5 mg',
        doseAmountMg: 5,
        scheduleDescription: 'Once daily morning',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'Dihydropyridine Calcium Channel Blocker',
        halfLifeHours: 35.0,
        timeToPeakHours: 6.0,
        cypProfiles: const {
          MetabolicPathway.cyp3a4: CypRole.substrate,
        },
        toxicityTargets: const [],
        startDate: DateTime.now().subtract(const Duration(days: 200)),
        indication: 'Essential Hypertension',
        instructions: 'Take 1 tablet every morning',
        badgeColor: const Color(0xFF0284C7),
      ),
      Medication(
        id: 'med_vitamind',
        brandName: 'Cholecalciferol',
        genericName: 'Vitamin D3',
        dosage: '1000 IU',
        doseAmountMg: 0.025,
        scheduleDescription: 'Once daily morning',
        scheduledTimes: ['08:00'],
        therapeuticClass: 'Nutritional Supplement',
        halfLifeHours: 15.0 * 24.0,
        timeToPeakHours: 12.0,
        cypProfiles: const {},
        toxicityTargets: const [],
        startDate: DateTime.now().subtract(const Duration(days: 90)),
        indication: 'Vitamin D Deficiency Prophylaxis',
        instructions: 'Take with morning meal',
        badgeColor: const Color(0xFF10B981),
      ),
    ],
    symptoms: const [],
  );
}
