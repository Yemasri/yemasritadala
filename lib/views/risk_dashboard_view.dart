import 'package:flutter/material.dart';
import '../models/drug_interaction_rule.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';
import '../widgets/risk_gauge.dart';
import '../widgets/drug_cluster_matrix.dart';
import '../widgets/concentration_chart.dart';

class RiskDashboardView extends StatelessWidget {
  const RiskDashboardView({super.key});

  @override
  Widget build(BuildContext context) {
    final state = RegimenState.of(context);
    final assessment = state.currentAssessment;
    final hasThreePlus = assessment.threePlusClusterCount > 0;

    return Scaffold(
      backgroundColor: AppColors.slateLight,
      appBar: AppBar(
        title: const Text('Temporal Risk Dashboard'),
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        children: [
          // Headline Banner
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: assessment.severity == RiskSeverity.low
                  ? AppColors.tealLight
                  : assessment.severity.color.withOpacity(0.12),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: assessment.severity == RiskSeverity.low
                    ? AppColors.teal
                    : assessment.severity.color,
                width: 1.2,
              ),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(
                  assessment.severity == RiskSeverity.low
                      ? Icons.check_circle_rounded
                      : Icons.warning_amber_rounded,
                  color: assessment.severity == RiskSeverity.low
                      ? AppColors.tealDark
                      : assessment.severity.color,
                  size: 24,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        assessment.headline,
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: assessment.severity == RiskSeverity.low
                              ? AppColors.tealDark
                              : assessment.severity.color,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        assessment.patientSummary,
                        style: TextStyle(
                          fontSize: 13,
                          color: AppColors.slateDark.withOpacity(0.85),
                          height: 1.35,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // Primary Gauge Card
          Center(
            child: RiskGauge(
              score: assessment.compositeScore,
              severity: assessment.severity,
              clusterCount: assessment.detectedClusters.length,
              isThreePlusCluster: hasThreePlus,
            ),
          ),

          const SizedBox(height: 16),

          // Key Temporal Pharmacokinetic Metrics Grid
          _buildMetricsGrid(context, assessment),

          const SizedBox(height: 18),

          // Multi-Drug Cluster Matrix Visualizer (USP)
          DrugClusterMatrix(
            medications: state.medications,
            clusters: assessment.detectedClusters,
          ),

          const SizedBox(height: 18),

          // 24-Hour Continuous Serum Concentration Curves
          ConcentrationChart(curves: state.pkCurves),

          const SizedBox(height: 18),

          // Symptom Correlation Panel
          if (assessment.correlatedSymptoms.isNotEmpty)
            _buildSymptomCorrelationCard(context, assessment),

          const SizedBox(height: 24),
        ],
      ),
    );
  }

  Widget _buildMetricsGrid(BuildContext context, dynamic assessment) {
    return Row(
      children: [
        Expanded(
          child: _buildMetricTile(
            title: '24h Overlap',
            value: '${assessment.maxDailyOverlapHours.toStringAsFixed(1)} hrs',
            subtitle: 'Co-circulating in blood',
            icon: Icons.timer_rounded,
            color: assessment.maxDailyOverlapHours > 10
                ? AppColors.riskHigh
                : AppColors.teal,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: _buildMetricTile(
            title: '3+ Drug Cascades',
            value: '${assessment.threePlusClusterCount}',
            subtitle: 'Multi-drug complexes',
            icon: Icons.hub_rounded,
            color: assessment.threePlusClusterCount > 0
                ? AppColors.riskCritical
                : AppColors.riskLow,
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: _buildMetricTile(
            title: 'Symptom Match',
            value: '${assessment.correlatedSymptoms.length}',
            subtitle: 'Precursor markers',
            icon: Icons.warning_rounded,
            color: assessment.correlatedSymptoms.isNotEmpty
                ? AppColors.riskMedium
                : AppColors.riskLow,
          ),
        ),
      ],
    );
  }

  Widget _buildMetricTile({
    required String title,
    required String value,
    required String subtitle,
    required IconData icon,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.slateBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 16, color: color),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF64748B)),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            subtitle,
            style: const TextStyle(fontSize: 10, color: Color(0xFF94A3B8)),
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  Widget _buildSymptomCorrelationCard(BuildContext context, dynamic assessment) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.riskHighBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.riskHigh.withOpacity(0.5), width: 1.2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.link_rounded, color: AppColors.riskHigh, size: 22),
              SizedBox(width: 8),
              Text(
                'Temporal Symptom Precursor Link',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: AppColors.riskHigh,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          const Text(
            'Your reported micro-symptoms temporally match the pharmacological onset window of the active drug cluster:',
            style: TextStyle(fontSize: 13, color: AppColors.slateDark),
          ),
          const SizedBox(height: 10),
          ...assessment.correlatedSymptoms.map((s) => Padding(
                padding: const EdgeInsets.only(bottom: 6.0),
                child: Row(
                  children: [
                    const Icon(Icons.arrow_right_rounded, color: AppColors.riskHigh),
                    Expanded(
                      child: Text(
                        '${s.type.label} (${s.severity}/10) aligns with ${s.correlatedInteractionTitle ?? "Active Cascade"}',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: AppColors.slateDark,
                        ),
                      ),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}
