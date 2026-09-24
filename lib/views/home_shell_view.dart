import 'package:flutter/material.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';
import 'timeline_view.dart';
import 'risk_dashboard_view.dart';
import 'clinical_insight_view.dart';
import 'clinician_export_view.dart';

class HomeShellView extends StatefulWidget {
  const HomeShellView({super.key});

  @override
  State<HomeShellView> createState() => _HomeShellViewState();
}

class _HomeShellViewState extends State<HomeShellView> {
  int _currentIndex = 0;

  final List<Widget> _pages = const [
    TimelineView(),
    RiskDashboardView(),
    ClinicalInsightView(),
    ClinicianExportView(),
  ];

  @override
  Widget build(BuildContext context) {
    final state = RegimenState.of(context);
    final assessment = state.currentAssessment;
    final hasHighRisk = assessment.hasHighRisk;

    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        type: BottomNavigationBarType.fixed,
        selectedItemColor: AppColors.teal,
        unselectedItemColor: AppColors.slateSubtle,
        backgroundColor: Colors.white,
        selectedLabelStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12),
        unselectedLabelStyle: const TextStyle(fontWeight: FontWeight.w500, fontSize: 11),
        items: [
          const BottomNavigationBarItem(
            icon: Icon(Icons.timeline_rounded),
            activeIcon: Icon(Icons.timeline_rounded, color: AppColors.teal),
            label: 'Timeline',
          ),
          BottomNavigationBarItem(
            icon: Badge(
              isLabelVisible: hasHighRisk,
              backgroundColor: AppColors.riskCritical,
              smallSize: 8,
              child: const Icon(Icons.shield_outlined),
            ),
            activeIcon: Badge(
              isLabelVisible: hasHighRisk,
              backgroundColor: AppColors.riskCritical,
              smallSize: 8,
              child: const Icon(Icons.shield_rounded, color: AppColors.teal),
            ),
            label: 'Risk Radar',
          ),
          const BottomNavigationBarItem(
            icon: Icon(Icons.insights_outlined),
            activeIcon: Icon(Icons.insights_rounded, color: AppColors.teal),
            label: 'Insights',
          ),
          const BottomNavigationBarItem(
            icon: Icon(Icons.description_outlined),
            activeIcon: Icon(Icons.description_rounded, color: AppColors.teal),
            label: 'Doctor Card',
          ),
        ],
      ),
    );
  }
}
