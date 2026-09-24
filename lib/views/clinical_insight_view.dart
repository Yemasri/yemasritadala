import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../models/risk_assessment.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';

class ClinicalInsightView extends StatefulWidget {
  const ClinicalInsightView({super.key});

  @override
  State<ClinicalInsightView> createState() => _ClinicalInsightViewState();
}

class _ClinicalInsightViewState extends State<ClinicalInsightView> {
  // Mode toggle: 0 = Patient Reassuring View, 1 = Clinician PK View
  int _viewMode = 0;

  @override
  Widget build(BuildContext context) {
    final state = RegimenState.of(context);
    final assessment = state.currentAssessment;
    final clusters = assessment.detectedClusters;

    return Scaffold(
      backgroundColor: AppColors.slateLight,
      appBar: AppBar(
        title: const Text('Pharmacological Insights'),
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        children: [
          // Cognitive Load Optimization Toggle
          Container(
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: const Color(0xFFE2E8F0),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Row(
              children: [
                Expanded(
                  child: _buildModeTab(
                    index: 0,
                    icon: Icons.person_outline_rounded,
                    label: 'Patient Reassurance',
                  ),
                ),
                Expanded(
                  child: _buildModeTab(
                    index: 1,
                    icon: Icons.biotech_rounded,
                    label: 'Clinician Pharmacokinetics',
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Context Explanation Banner
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: AppColors.slateBorder),
            ),
            child: Row(
              children: [
                Icon(
                  _viewMode == 0 ? Icons.favorite_border_rounded : Icons.science_outlined,
                  color: AppColors.teal,
                  size: 20,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    _viewMode == 0
                        ? 'Calm, non-alarmist explanations designed for patients and caregivers.'
                        : 'Detailed cytochrome P450 pathways, half-life mechanics, and clinical citations for providers.',
                    style: const TextStyle(fontSize: 12, color: AppColors.slateText),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          if (clusters.isEmpty)
            _buildNoInteractionsCard()
          else
            ...clusters.map((c) => _buildClusterInsightCard(context, c)),

          const SizedBox(height: 24),
        ],
      ),
    );
  }

  Widget _buildModeTab({required int index, required IconData icon, required String label}) {
    final isSelected = _viewMode == index;
    return GestureDetector(
      onTap: () => setState(() => _viewMode = index),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? Colors.white : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.06),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  )
                ]
              : null,
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              size: 16,
              color: isSelected ? AppColors.tealDark : AppColors.slateSubtle,
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: TextStyle(
                fontSize: 13,
                fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
                color: isSelected ? AppColors.tealDark : AppColors.slateDark,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildClusterInsightCard(BuildContext context, DetectedInteractionCluster cluster) {
    final rule = cluster.rule;
    final isThreePlus = cluster.isThreePlusCluster;

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(
          color: isThreePlus
              ? AppColors.riskCritical.withOpacity(0.4)
              : AppColors.slateBorder,
          width: isThreePlus ? 1.5 : 1.0,
        ),
        boxShadow: [
          BoxShadow(
            color: isThreePlus
                ? AppColors.riskCritical.withOpacity(0.04)
                : AppColors.slateDark.withOpacity(0.03),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: isThreePlus ? AppColors.riskCriticalBg : const Color(0xFFF8FAFC),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(17)),
            ),
            child: Row(
              children: [
                Icon(
                  isThreePlus ? Icons.warning_rounded : Icons.info_outline_rounded,
                  color: isThreePlus ? AppColors.riskCritical : AppColors.teal,
                  size: 20,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    rule.title,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                      color: isThreePlus ? AppColors.riskCritical : AppColors.slateDark,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    cluster.clusterBadgeText,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w800,
                      color: isThreePlus ? AppColors.riskCritical : AppColors.riskMedium,
                    ),
                  ),
                ),
              ],
            ),
          ),

          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Suspected Combination Pills
                const Text(
                  'SUSPECTED COMBINATION:',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFF64748B),
                    letterSpacing: 0.8,
                  ),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: cluster.participatingMedications.map((m) {
                    return Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: m.badgeColor.withOpacity(0.1),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: m.badgeColor),
                      ),
                      child: Text(
                        '${m.brandName} (${m.genericName})',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: m.badgeColor,
                        ),
                      ),
                    );
                  }).toList(),
                ),

                const Divider(height: 24),

                // Content changes based on Mode Toggle!
                if (_viewMode == 0)
                  _buildPatientModeContent(cluster)
                else
                  _buildClinicianModeContent(cluster),

                const Divider(height: 24),

                // One-Tap Clinician Discussion Note Generator
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF1F5F9),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Row(
                            children: [
                              Icon(Icons.notes_rounded, size: 16, color: AppColors.teal),
                              SizedBox(width: 6),
                              Text(
                                'Suggested Discussion Note for Doctor:',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.slateDark,
                                ),
                              ),
                            ],
                          ),
                          TextButton.icon(
                            icon: const Icon(Icons.copy_rounded, size: 14, color: AppColors.teal),
                            label: const Text('Copy', style: TextStyle(fontSize: 12, color: AppColors.teal, fontWeight: FontWeight.w700)),
                            onPressed: () {
                              final textToCopy =
                                  'PharmacoVigil Alert: [${rule.code}] ${rule.title}. Regimen co-administers ${cluster.participatingMedications.map((m) => m.brandName).join(" + ")}. Recommendation: ${rule.suggestedActionClinician}';
                              Clipboard.setData(ClipboardData(text: textToCopy));
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: const Text('Discussion note copied to clipboard!'),
                                  backgroundColor: AppColors.slateDark,
                                  behavior: SnackBarBehavior.floating,
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                                ),
                              );
                            },
                          ),
                        ],
                      ),
                      Text(
                        '“Dr. Smith, my PharmacoVigil app flagged a temporal interaction between ${cluster.participatingMedications.map((m) => m.brandName).join(", ")}. Should we review adjusting these doses?”',
                        style: const TextStyle(
                          fontSize: 12,
                          fontStyle: FontStyle.italic,
                          color: AppColors.slateDark,
                          height: 1.3,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPatientModeContent(DetectedInteractionCluster cluster) {
    final rule = cluster.rule;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'WHAT IS HAPPENING IN YOUR BODY:',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: Color(0xFF64748B),
            letterSpacing: 0.8,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          rule.patientExplanation,
          style: const TextStyle(
            fontSize: 14,
            color: AppColors.slateDark,
            height: 1.45,
          ),
        ),
        const SizedBox(height: 14),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppColors.tealLight,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.recommend_rounded, color: AppColors.tealDark, size: 20),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Suggested Action for You:',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        color: AppColors.tealDark,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      rule.suggestedActionPatient,
                      style: const TextStyle(
                        fontSize: 13,
                        color: AppColors.tealDark,
                        height: 1.35,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildClinicianModeContent(DetectedInteractionCluster cluster) {
    final rule = cluster.rule;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'PHARMACOKINETIC / DYNAMIC MECHANISM:',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: Color(0xFF64748B),
            letterSpacing: 0.8,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          rule.clinicianMechanism,
          style: const TextStyle(
            fontSize: 13,
            color: AppColors.slateDark,
            height: 1.4,
            fontWeight: FontWeight.w500,
          ),
        ),
        const SizedBox(height: 12),
        // Temporal PK metrics
        Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: const Color(0xFFF8FAFC),
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: AppColors.slateBorder),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildClinicianStat('Onset Latency', '${rule.latencyDaysToRiskPeak} days'),
              _buildClinicianStat('Serum Multiplier', '${cluster.estimatedAccumulationFactor}x AUC'),
              _buildClinicianStat('Active Overlap', '${cluster.daysOfTemporalOverlap} days'),
            ],
          ),
        ),
        const SizedBox(height: 12),
        const Text(
          'RECOMMENDED CLINICAL ORDERS:',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: Color(0xFF64748B),
            letterSpacing: 0.8,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          rule.suggestedActionClinician,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: Color(0xFFB45309),
            height: 1.35,
          ),
        ),
        const SizedBox(height: 10),
        Text(
          'Ref: ${rule.scientificReference}',
          style: TextStyle(
            fontSize: 11,
            color: Colors.grey.shade600,
            fontStyle: FontStyle.italic,
          ),
        ),
      ],
    );
  }

  Widget _buildClinicianStat(String label, String value) {
    return Column(
      children: [
        Text(label, style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8))),
        const SizedBox(height: 2),
        Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.slateDark)),
      ],
    );
  }

  Widget _buildNoInteractionsCard() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.slateBorder),
      ),
      child: const Center(
        child: Column(
          children: [
            Icon(Icons.verified_user_rounded, color: AppColors.teal, size: 48),
            SizedBox(height: 12),
            Text(
              'No Significant Multi-Drug Cascades',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.slateDark),
            ),
            SizedBox(height: 6),
            Text(
              'All current medications have safe clearance pathways and dosing schedules.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 13, color: AppColors.slateSubtle),
            ),
          ],
        ),
      ),
    );
  }
}
