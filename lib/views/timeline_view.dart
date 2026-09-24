import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/medication.dart';
import '../models/symptom_log.dart';
import '../providers/regimen_state.dart';
import '../services/mock_data_service.dart';
import '../theme/app_theme.dart';
import '../widgets/timeline_ribbon.dart';
import '../widgets/quick_symptom_logger.dart';
import '../widgets/add_medication_modal.dart';

class TimelineView extends StatelessWidget {
  const TimelineView({super.key});

  @override
  Widget build(BuildContext context) {
    final state = RegimenState.of(context);
    final scenario = state.currentScenario;
    final assessment = state.currentAssessment;

    return Scaffold(
      backgroundColor: AppColors.slateLight,
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.medication_liquid_rounded, color: AppColors.teal, size: 24),
            SizedBox(width: 8),
            Text(
              'PharmacoVigil',
              style: TextStyle(fontWeight: FontWeight.w800, letterSpacing: -0.5),
            ),
          ],
        ),
        actions: [
          // Patient Scenario Switcher Button
          PopupMenuButton<PatientScenario>(
            tooltip: 'Switch Clinical Demo Scenario',
            icon: const Icon(Icons.people_alt_rounded, color: Colors.white),
            onSelected: (newScenario) {
              state.switchScenario(newScenario);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text('Switched to scenario: ${newScenario.patientName} (${newScenario.scenarioHighlight})'),
                  backgroundColor: AppColors.slateDark,
                  behavior: SnackBarBehavior.floating,
                ),
              );
            },
            itemBuilder: (context) => state.allScenarios.map((sc) {
              final isCurrent = sc.id == scenario.id;
              return PopupMenuItem<PatientScenario>(
                value: sc,
                child: Row(
                  children: [
                    Icon(
                      isCurrent ? Icons.check_circle_rounded : Icons.person_outline_rounded,
                      color: isCurrent ? AppColors.teal : AppColors.slateSubtle,
                      size: 20,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${sc.patientName}, ${sc.age}',
                            style: TextStyle(
                              fontWeight: isCurrent ? FontWeight.w700 : FontWeight.w500,
                              color: isCurrent ? AppColors.tealDark : AppColors.slateDark,
                            ),
                          ),
                          Text(
                            sc.scenarioHighlight,
                            style: TextStyle(fontSize: 11, color: Colors.grey.shade600),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ),
          const SizedBox(width: 8),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: AppColors.teal,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.add_alert_rounded),
        label: const Text('Log Symptom', style: TextStyle(fontWeight: FontWeight.w700)),
        onPressed: () => QuickSymptomLoggerModal.show(context),
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        children: [
          // Active Patient Card
          _buildPatientHeader(context, scenario),

          const SizedBox(height: 14),

          // 24-Hour Metabolic Overlap Ribbon
          TimelineRibbon(
            medications: state.medications,
            overlapHours: assessment.maxDailyOverlapHours,
          ),

          const SizedBox(height: 20),

          // Section Title: Active Medications
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Active Medications (${state.activeMedications.length})',
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w800,
                  color: AppColors.slateDark,
                ),
              ),
              TextButton.icon(
                icon: const Icon(Icons.add_circle_outline_rounded, size: 16, color: AppColors.teal),
                label: const Text('Add Med', style: TextStyle(color: AppColors.teal, fontWeight: FontWeight.w700, fontSize: 13)),
                onPressed: () => AddMedicationModal.show(context),
              ),
            ],
          ),
          const SizedBox(height: 10),

          // Medication List Cards
          ...state.medications.map((med) => _buildMedicationCard(context, med, state)),

          const SizedBox(height: 20),

          // Section Title: Micro-Symptom Logs
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Text(
                    'Daily Micro-Symptom Logs',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.w800,
                      color: AppColors.slateDark,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(
                      color: AppColors.tealLight,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      '${state.symptomLogs.length}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.tealDark,
                      ),
                    ),
                  ),
                ],
              ),
              TextButton.icon(
                icon: const Icon(Icons.add_rounded, size: 18, color: AppColors.teal),
                label: const Text('Add', style: TextStyle(color: AppColors.teal, fontWeight: FontWeight.w700)),
                onPressed: () => QuickSymptomLoggerModal.show(context),
              ),
            ],
          ),
          const SizedBox(height: 8),

          if (state.symptomLogs.isEmpty)
            _buildEmptySymptomsCard(context)
          else
            ...state.symptomLogs.map((log) => _buildSymptomCard(context, log, state)),

          const SizedBox(height: 80), // Padding for FAB
        ],
      ),
    );
  }

  Widget _buildPatientHeader(BuildContext context, PatientScenario scenario) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.slateMidnight,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.08),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              CircleAvatar(
                radius: 20,
                backgroundColor: AppColors.teal,
                child: Text(
                  scenario.patientName.substring(0, 1),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w800,
                    fontSize: 18,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${scenario.patientName}, ${scenario.age} yrs',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text(
                      scenario.clinicalProfileDescription,
                      style: TextStyle(
                        color: Colors.white.withOpacity(0.75),
                        fontSize: 12,
                        height: 1.2,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                const Icon(Icons.psychology_rounded, size: 16, color: AppColors.tealLight),
                const SizedBox(width: 6),
                Expanded(
                  child: Text(
                    scenario.scenarioHighlight,
                    style: const TextStyle(
                      color: AppColors.tealLight,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMedicationCard(BuildContext context, Medication med, RegimenState state) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: med.isActive ? Colors.white : const Color(0xFFF1F5F9),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: med.isActive ? AppColors.slateBorder : const Color(0xFFE2E8F0),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 12,
                height: 12,
                decoration: BoxDecoration(
                  color: med.isActive ? med.badgeColor : Colors.grey.shade400,
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${med.brandName} (${med.dosage})',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: med.isActive ? AppColors.slateDark : AppColors.slateSubtle,
                        decoration: med.isActive ? null : TextDecoration.lineThrough,
                      ),
                    ),
                    Text(
                      '${med.genericName} • ${med.therapeuticClass}',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ),
              ),
              // Pause / Active switch
              Switch(
                value: med.isActive,
                activeColor: AppColors.teal,
                onChanged: (val) {
                  state.toggleMedicationActive(med.id);
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        val
                            ? 'Re-activated ${med.brandName}'
                            : 'Paused ${med.brandName}. Recalculated multi-drug interaction risk.',
                      ),
                      backgroundColor: AppColors.slateDark,
                      duration: const Duration(seconds: 2),
                      behavior: SnackBarBehavior.floating,
                    ),
                  );
                },
              ),
            ],
          ),
          const SizedBox(height: 8),

          // Administration times & half-life chips
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              ...med.scheduledTimes.map((time) => Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF1F5F9),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.access_time_rounded, size: 12, color: AppColors.slateDark),
                        const SizedBox(width: 4),
                        Text(
                          time,
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.slateDark,
                          ),
                        ),
                      ],
                    ),
                  )),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: AppColors.tealLight,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  't½: ${med.halfLifeHours >= 24 ? '${(med.halfLifeHours / 24).toStringAsFixed(1)}d' : '${med.halfLifeHours.toStringAsFixed(1)}h'}',
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: AppColors.tealDark,
                  ),
                ),
              ),
              ...med.pathwayChips.map((chip) => Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFEF3C7),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      chip,
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFFB45309),
                      ),
                    ),
                  )),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            med.instructions,
            style: TextStyle(fontSize: 12, color: Colors.grey.shade700, fontStyle: FontStyle.italic),
          ),
        ],
      ),
    );
  }

  Widget _buildSymptomCard(BuildContext context, SymptomLog log, RegimenState state) {
    final dateFormat = DateFormat('EEE, MMM d • h:mm a');

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: log.isCorrelatedWithInteraction
              ? AppColors.riskHigh.withOpacity(0.5)
              : AppColors.slateBorder,
          width: log.isCorrelatedWithInteraction ? 1.5 : 1.0,
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: log.severityColor.withOpacity(0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(log.type.icon, color: log.severityColor, size: 22),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      log.type.label.split(' / ').first,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: AppColors.slateDark,
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(
                        color: log.severityColor.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        '${log.severity}/10 ${log.severityLabel}',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: log.severityColor,
                        ),
                      ),
                    ),
                  ],
                ),
                Text(
                  dateFormat.format(log.timestamp),
                  style: TextStyle(fontSize: 11, color: Colors.grey.shade500),
                ),
                if (log.notes != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    log.notes!,
                    style: TextStyle(fontSize: 12, color: Colors.grey.shade700),
                  ),
                ],
                if (log.isCorrelatedWithInteraction) ...[
                  const SizedBox(height: 6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.riskHighBg,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.link_rounded, size: 14, color: AppColors.riskHigh),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            'Temporal Precursor: ${log.correlatedInteractionTitle ?? "Active Drug Cascade"}',
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: AppColors.riskHigh,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
          IconButton(
            icon: const Icon(Icons.delete_outline_rounded, size: 18, color: AppColors.slateSubtle),
            onPressed: () => state.removeSymptomLog(log.id),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptySymptomsCard(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.slateBorder),
      ),
      child: Center(
        child: Column(
          children: [
            const Icon(Icons.playlist_add_check_rounded, color: AppColors.teal, size: 32),
            const SizedBox(height: 6),
            const Text(
              'No micro-symptoms logged yet',
              style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.slateDark),
            ),
            const SizedBox(height: 4),
            Text(
              'Tap "Log Symptom" below to record dizziness, nausea, or muscle aches.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 12, color: Colors.grey.shade600),
            ),
          ],
        ),
      ),
    );
  }
}
