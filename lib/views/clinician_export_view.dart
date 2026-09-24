import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';

class ClinicianExportView extends StatelessWidget {
  const ClinicianExportView({super.key});

  @override
  Widget build(BuildContext context) {
    final state = RegimenState.of(context);
    final scenario = state.currentScenario;
    final assessment = state.currentAssessment;
    final dateStr = DateFormat('MMMM dd, yyyy • HH:mm').format(DateTime.now());

    return Scaffold(
      backgroundColor: AppColors.slateLight,
      appBar: AppBar(
        title: const Text('Doctor Summary Report'),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_rounded, color: Colors.white),
            tooltip: 'Share Report',
            onPressed: () => _copyReportToClipboard(context, state),
          ),
          IconButton(
            icon: const Icon(Icons.copy_all_rounded, color: Colors.white),
            tooltip: 'Copy Text',
            onPressed: () => _copyReportToClipboard(context, state),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        children: [
          // Action banner
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.tealLight,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.teal),
            ),
            child: Row(
              children: [
                const Icon(Icons.print_rounded, color: AppColors.tealDark, size: 24),
                const SizedBox(width: 10),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Ready for Physician Consultation',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                          color: AppColors.tealDark,
                        ),
                      ),
                      Text(
                        'Bring this structured temporal summary to your primary care doctor, cardiologist, or pharmacist.',
                        style: TextStyle(fontSize: 11, color: AppColors.tealDark),
                      ),
                    ],
                  ),
                ),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.tealDark,
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    minimumSize: const Size(60, 36),
                  ),
                  onPressed: () => _copyReportToClipboard(context, state),
                  child: const Text('Export', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Structured Medical Document Paper Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.slateBorder, width: 1.5),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.06),
                  blurRadius: 16,
                  offset: const Offset(0, 6),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Medical Document Header
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'PHARMACOVIGIL CDS REPORT',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w900,
                            color: AppColors.slateDark,
                            letterSpacing: 0.5,
                          ),
                        ),
                        Text(
                          'Longitudinal Adverse Drug Interaction Analysis',
                          style: TextStyle(fontSize: 11, color: Colors.grey.shade600),
                        ),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: assessment.severity.color.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: assessment.severity.color),
                      ),
                      child: Text(
                        assessment.severity.label.toUpperCase(),
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: assessment.severity.color,
                        ),
                      ),
                    ),
                  ],
                ),

                const Divider(height: 24, thickness: 1.5),

                // Patient Details Row
                _buildReportField('PATIENT NAME', '${scenario.patientName} (Age: ${scenario.age})'),
                _buildReportField('CLINICAL PROFILE', scenario.clinicalProfileDescription),
                _buildReportField('EVALUATION TIMESTAMP', dateStr),
                _buildReportField('DAILY CO-EXPOSURE', '${assessment.maxDailyOverlapHours.toStringAsFixed(1)} hours concurrent systemic exposure'),

                const Divider(height: 24),

                // Section 1: Active Regimen
                const Text(
                  '1. ACTIVE MEDICATION REGIMEN & SCHEDULE',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.slateDark, letterSpacing: 0.5),
                ),
                const SizedBox(height: 8),
                ...state.activeMedications.map((m) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3.0),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('• ', style: TextStyle(fontWeight: FontWeight.bold)),
                          Expanded(
                            child: RichText(
                              text: TextSpan(
                                style: const TextStyle(fontSize: 12, color: AppColors.slateText),
                                children: [
                                  TextSpan(text: '${m.brandName} (${m.genericName}) ', style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.slateDark)),
                                  TextSpan(text: '${m.dosage} | Times: [${m.scheduledTimes.join(", ")}] | t½: ${m.halfLifeHours}h'),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    )),

                const Divider(height: 24),

                // Section 2: Flagged Multi-Drug Interactions
                const Text(
                  '2. FLAGGED MULTI-DRUG INTERACTION CLUSTERS',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.slateDark, letterSpacing: 0.5),
                ),
                const SizedBox(height: 8),
                if (assessment.detectedClusters.isEmpty)
                  const Text('No critical multi-drug interaction clusters identified.', style: TextStyle(fontSize: 12, fontStyle: FontStyle.italic))
                else
                  ...assessment.detectedClusters.map((c) => Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: AppColors.slateBorder),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${c.rule.code}: ${c.rule.title} [${c.clusterBadgeText}]',
                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.slateDark),
                            ),
                            const SizedBox(height: 4),
                            Text('Agents: ${c.participatingMedications.map((m) => m.brandName).join(" + ")}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
                            const SizedBox(height: 2),
                            Text('Mechanism: ${c.rule.clinicianMechanism}', style: const TextStyle(fontSize: 11, color: AppColors.slateText)),
                            const SizedBox(height: 4),
                            Text('Exposure: ${c.daysOfTemporalOverlap} days continuous overlap | ${c.estimatedAccumulationFactor}x serum accumulation factor', style: const TextStyle(fontSize: 10, color: Color(0xFF64748B), fontWeight: FontWeight.w600)),
                          ],
                        ),
                      )),

                const Divider(height: 24),

                // Section 3: Patient Symptom Precursors
                const Text(
                  '3. TEMPORALLY CORRELATED MICRO-SYMPTOMS',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.slateDark, letterSpacing: 0.5),
                ),
                const SizedBox(height: 8),
                if (assessment.correlatedSymptoms.isEmpty)
                  const Text('No precursor symptoms currently reported by patient.', style: TextStyle(fontSize: 12, fontStyle: FontStyle.italic))
                else
                  ...assessment.correlatedSymptoms.map((s) => Padding(
                        padding: const EdgeInsets.symmetric(vertical: 2.0),
                        child: Text(
                          '• ${s.type.label}: Severity ${s.severity}/10 logged on ${DateFormat("MMM d, h:mm a").format(s.timestamp)} (${s.notes ?? "No patient note"})',
                          style: const TextStyle(fontSize: 11, color: AppColors.slateDark, fontWeight: FontWeight.w500),
                        ),
                      )),

                const Divider(height: 24),

                // Section 4: Recommended Action
                const Text(
                  '4. PROPOSED CLINICAL ADJUSTMENTS',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.slateDark, letterSpacing: 0.5),
                ),
                const SizedBox(height: 8),
                if (assessment.detectedClusters.isNotEmpty)
                  ...assessment.detectedClusters.map((c) => Padding(
                        padding: const EdgeInsets.only(bottom: 6.0),
                        child: Text(
                          '• ${c.rule.suggestedActionClinician}',
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFFB45309)),
                        ),
                      ))
                else
                  const Text('Continue routine monitoring; maintain current therapeutic dosing.', style: TextStyle(fontSize: 12)),

                const SizedBox(height: 20),

                // Digital Verification Seal
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          Icon(Icons.verified_rounded, size: 16, color: AppColors.teal),
                          SizedBox(width: 6),
                          Text('PharmacoVigil PK Engine v1.0 Validated', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slateDark)),
                        ],
                      ),
                      Text('CDS Class II', style: TextStyle(fontSize: 10, color: Color(0xFF64748B))),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),
        ],
      ),
    );
  }

  Widget _buildReportField(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 140,
            child: Text(
              label,
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFF64748B)),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.slateDark),
            ),
          ),
        ],
      ),
    );
  }

  void _copyReportToClipboard(BuildContext context, RegimenState state) {
    final scenario = state.currentScenario;
    final assessment = state.currentAssessment;

    final buffer = StringBuffer();
    buffer.writeln('=== PHARMACOVIGIL CLINICAL CDS SUMMARY ===');
    buffer.writeln('Patient: ${scenario.patientName} (Age: ${scenario.age})');
    buffer.writeln('Profile: ${scenario.clinicalProfileDescription}');
    buffer.writeln('Risk Score: ${assessment.compositeScore}/100 [${assessment.severity.label}]');
    buffer.writeln('Daily Co-Exposure Window: ${assessment.maxDailyOverlapHours.toStringAsFixed(1)} hours');
    buffer.writeln('\nACTIVE MEDICATIONS:');
    for (final m in state.activeMedications) {
      buffer.writeln('- ${m.brandName} (${m.genericName}) ${m.dosage}, Times: [${m.scheduledTimes.join(", ")}], t1/2: ${m.halfLifeHours}h');
    }
    buffer.writeln('\nFLAGGED INTERACTION CLUSTERS:');
    for (final c in assessment.detectedClusters) {
      buffer.writeln('[${c.rule.code}] ${c.rule.title} (${c.clusterBadgeText})');
      buffer.writeln('Mechanism: ${c.rule.clinicianMechanism}');
      buffer.writeln('Suggested Orders: ${c.rule.suggestedActionClinician}');
    }
    buffer.writeln('\nPATIENT SYMPTOMS:');
    for (final s in assessment.correlatedSymptoms) {
      buffer.writeln('- ${s.type.label} (${s.severity}/10): ${s.notes ?? ""}');
    }

    Clipboard.setData(ClipboardData(text: buffer.toString()));

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text('Clinical summary copied to clipboard! Ready to send to physician.'),
        backgroundColor: AppColors.slateDark,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }
}
