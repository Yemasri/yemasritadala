import 'package:flutter/material.dart';
import '../models/symptom_log.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';

class QuickSymptomLoggerModal extends StatefulWidget {
  const QuickSymptomLoggerModal({super.key});

  static Future<void> show(BuildContext context) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => const QuickSymptomLoggerModal(),
    );
  }

  @override
  State<QuickSymptomLoggerModal> createState() => _QuickSymptomLoggerModalState();
}

class _QuickSymptomLoggerModalState extends State<QuickSymptomLoggerModal> {
  SymptomType _selectedType = SymptomType.dizziness;
  double _severity = 5.0;
  final TextEditingController _notesController = TextEditingController();
  int _selectedHoursAgo = 0; // 0 = just now, 1 = 1 hr ago, 3 = 3 hrs ago

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    final int severityInt = _severity.round();

    Color severityColor = AppColors.riskLow;
    String severityLabel = 'Mild Discomfort';
    if (severityInt >= 4 && severityInt <= 6) {
      severityColor = AppColors.riskMedium;
      severityLabel = 'Moderate / Disruptive';
    } else if (severityInt >= 7) {
      severityColor = AppColors.riskHigh;
      severityLabel = 'Severe / Urgent Warning';
    }

    return Container(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 16,
        bottom: bottomInset + 24,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            // Drag handle
            Center(
              child: Container(
                width: 44,
                height: 5,
                decoration: BoxDecoration(
                  color: AppColors.slateBorder,
                  borderRadius: BorderRadius.circular(3),
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Modal Title
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Row(
                  children: [
                    Icon(Icons.add_alert_rounded, color: AppColors.teal, size: 24),
                    SizedBox(width: 8),
                    Text(
                      'Log Daily Micro-Symptom',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                        color: AppColors.slateDark,
                      ),
                    ),
                  ],
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded, color: AppColors.slateSubtle),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              'PharmacoVigil analyzes timestamped symptoms against medication clearance peaks to catch adverse interactions early.',
              style: TextStyle(fontSize: 13, color: Colors.grey.shade600, height: 1.3),
            ),
            const SizedBox(height: 18),

            // Select Symptom Type (Grid / Chips)
            const Text(
              'Select What You Are Feeling:',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w700,
                color: AppColors.slateDark,
              ),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: SymptomType.values.map((type) {
                final isSelected = _selectedType == type;
                return ChoiceChip(
                  avatar: Icon(
                    type.icon,
                    size: 16,
                    color: isSelected ? AppColors.tealDark : AppColors.slateDark,
                  ),
                  label: Text(
                    type.label.split(' / ').first,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                      color: isSelected ? AppColors.tealDark : AppColors.slateDark,
                    ),
                  ),
                  selected: isSelected,
                  selectedColor: AppColors.tealLight,
                  backgroundColor: const Color(0xFFF1F5F9),
                  side: BorderSide(
                    color: isSelected ? AppColors.teal : AppColors.slateBorder,
                    width: isSelected ? 1.5 : 1.0,
                  ),
                  onSelected: (selected) {
                    if (selected) {
                      setState(() => _selectedType = type);
                    }
                  },
                );
              }).toList(),
            ),

            const SizedBox(height: 20),

            // Severity Slider with Clinical Feedback
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Severity Level (1 - 10):',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: AppColors.slateDark,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: severityColor.withOpacity(0.12),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: severityColor, width: 1),
                  ),
                  child: Text(
                    '$severityInt/10 • $severityLabel',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w800,
                      color: severityColor,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            SliderTheme(
              data: SliderTheme.of(context).copyWith(
                activeTrackColor: severityColor,
                thumbColor: severityColor,
                inactiveTrackColor: AppColors.slateBorder,
                trackHeight: 6,
              ),
              child: Slider(
                value: _severity,
                min: 1.0,
                max: 10.0,
                divisions: 9,
                onChanged: (val) => setState(() => _severity = val),
              ),
            ),

            const SizedBox(height: 12),

            // Onset Timestamp Picker
            const Text(
              'When Did This Start?',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w700,
                color: AppColors.slateDark,
              ),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                _buildTimeChoiceChip('Just now', 0),
                const SizedBox(width: 8),
                _buildTimeChoiceChip('1 hr ago', 1),
                const SizedBox(width: 8),
                _buildTimeChoiceChip('3 hrs ago', 3),
                const SizedBox(width: 8),
                _buildTimeChoiceChip('Earlier today', 6),
              ],
            ),

            const SizedBox(height: 16),

            // Optional Patient Notes
            TextField(
              controller: _notesController,
              decoration: InputDecoration(
                labelText: 'Notes for your doctor (optional)',
                hintText: 'e.g. Occurred 45 minutes after taking afternoon pills',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: const BorderSide(color: AppColors.slateBorder),
                ),
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              ),
              maxLines: 2,
            ),

            const SizedBox(height: 20),

            // Submit Button
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton.icon(
                icon: const Icon(Icons.check_circle_rounded, size: 20),
                label: const Text(
                  'Record & Analyze Impact',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.teal,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                onPressed: () {
                  final timestamp = DateTime.now().subtract(Duration(hours: _selectedHoursAgo));
                  final newLog = SymptomLog(
                    id: 'symp_${DateTime.now().millisecondsSinceEpoch}',
                    type: _selectedType,
                    severity: severityInt,
                    timestamp: timestamp,
                    durationMinutes: 45,
                    notes: _notesController.text.trim().isNotEmpty
                        ? _notesController.text.trim()
                        : null,
                  );

                  RegimenState.of(context).addSymptomLog(newLog);
                  Navigator.pop(context);

                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        'Logged "${_selectedType.label.split(' / ').first}" ($severityInt/10). Risk dashboard updated.',
                      ),
                      backgroundColor: AppColors.slateDark,
                      behavior: SnackBarBehavior.floating,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTimeChoiceChip(String label, int hoursAgo) {
    final isSelected = _selectedHoursAgo == hoursAgo;
    return ChoiceChip(
      label: Text(
        label,
        style: TextStyle(
          fontSize: 12,
          fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
          color: isSelected ? AppColors.tealDark : AppColors.slateDark,
        ),
      ),
      selected: isSelected,
      selectedColor: AppColors.tealLight,
      backgroundColor: const Color(0xFFF1F5F9),
      side: BorderSide(
        color: isSelected ? AppColors.teal : AppColors.slateBorder,
      ),
      onSelected: (selected) {
        if (selected) {
          setState(() => _selectedHoursAgo = hoursAgo);
        }
      },
    );
  }
}
