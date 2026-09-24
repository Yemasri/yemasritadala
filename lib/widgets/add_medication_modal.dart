import 'package:flutter/material.dart';
import '../models/medication.dart';
import '../providers/regimen_state.dart';
import '../theme/app_theme.dart';

class AddMedicationModal extends StatefulWidget {
  const AddMedicationModal({super.key});

  static Future<void> show(BuildContext context) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => const AddMedicationModal(),
    );
  }

  @override
  State<AddMedicationModal> createState() => _AddMedicationModalState();
}

class _AddMedicationModalState extends State<AddMedicationModal> {
  final _formKey = GlobalKey<FormState>();
  final TextEditingController _brandNameController = TextEditingController();
  final TextEditingController _genericNameController = TextEditingController();
  final TextEditingController _dosageController = TextEditingController(text: '20 mg');
  final TextEditingController _indicationController = TextEditingController();

  String _selectedClass = 'NSAID';
  final List<String> _selectedTimes = ['08:00'];
  double _halfLifeHours = 6.0;

  final List<String> _therapeuticClasses = [
    'NSAID',
    'ACE Inhibitor / ARB',
    'Thiazide / Loop Diuretic',
    'HMG-CoA Reductase Inhibitor',
    'CYP3A4 Inhibitor',
    'SSRI / SNRI Antidepressant',
    'Serotonergic Analgesic',
    'Cough / 5HT Modulator',
    'QT-Prolonging Antimicrobial',
    'Biguanide Antidiabetic',
    'General / Other',
  ];

  @override
  void dispose() {
    _brandNameController.dispose();
    _genericNameController.dispose();
    _dosageController.dispose();
    _indicationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;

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
        child: Form(
          key: _formKey,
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

              // Title
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.add_circle_outline_rounded, color: AppColors.teal, size: 24),
                      SizedBox(width: 8),
                      Text(
                        'Add Active Medication',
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
                'Enter medication details. PharmacoVigil will immediately evaluate metabolic half-life and multi-drug interaction clusters.',
                style: TextStyle(fontSize: 12, color: Colors.grey.shade600),
              ),
              const SizedBox(height: 16),

              // Brand & Generic Names
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _brandNameController,
                      decoration: const InputDecoration(
                        labelText: 'Brand Name',
                        hintText: 'e.g. Advil',
                        border: OutlineInputBorder(),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextFormField(
                      controller: _genericNameController,
                      decoration: const InputDecoration(
                        labelText: 'Generic Name',
                        hintText: 'e.g. Ibuprofen',
                        border: OutlineInputBorder(),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // Dosage & Therapeutic Class
              Row(
                children: [
                  SizedBox(
                    width: 120,
                    child: TextFormField(
                      controller: _dosageController,
                      decoration: const InputDecoration(
                        labelText: 'Dosage',
                        hintText: '20 mg',
                        border: OutlineInputBorder(),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      validator: (v) => v == null || v.trim().isEmpty ? 'Required' : null,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      value: _selectedClass,
                      decoration: const InputDecoration(
                        labelText: 'Therapeutic Class',
                        border: OutlineInputBorder(),
                        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      items: _therapeuticClasses.map((c) {
                        return DropdownMenuItem(value: c, child: Text(c, style: const TextStyle(fontSize: 12)));
                      }).toList(),
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedClass = val);
                      },
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),

              // Administration Time Slots
              const Text(
                'Daily Administration Schedule:',
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.slateDark),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: ['08:00', '12:00', '14:00', '18:00', '20:00', '21:00'].map((time) {
                  final isSelected = _selectedTimes.contains(time);
                  return FilterChip(
                    label: Text(time, style: TextStyle(fontSize: 12, fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500)),
                    selected: isSelected,
                    selectedColor: AppColors.tealLight,
                    onSelected: (selected) {
                      setState(() {
                        if (selected) {
                          _selectedTimes.add(time);
                        } else {
                          if (_selectedTimes.length > 1) _selectedTimes.remove(time);
                        }
                      });
                    },
                  );
                }).toList(),
              ),

              const SizedBox(height: 14),

              // Half-life Slider
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Elimination Half-Life (t½):',
                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.slateDark),
                  ),
                  Text(
                    '${_halfLifeHours.toStringAsFixed(1)} hours',
                    style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.teal),
                  ),
                ],
              ),
              Slider(
                value: _halfLifeHours,
                min: 1.0,
                max: 48.0,
                divisions: 47,
                activeColor: AppColors.teal,
                onChanged: (val) => setState(() => _halfLifeHours = val),
              ),

              const SizedBox(height: 16),

              // Submit Button
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton.icon(
                  icon: const Icon(Icons.check_circle_rounded, size: 20),
                  label: const Text('Add to Active Regimen', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.teal,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  onPressed: () {
                    if (_formKey.currentState?.validate() ?? false) {
                      final newMed = Medication(
                        id: 'med_${DateTime.now().millisecondsSinceEpoch}',
                        brandName: _brandNameController.text.trim(),
                        genericName: _genericNameController.text.trim(),
                        dosage: _dosageController.text.trim(),
                        doseAmountMg: double.tryParse(_dosageController.text.replaceAll(RegExp(r'[^0-9.]'), '')) ?? 20.0,
                        scheduleDescription: 'Scheduled daily',
                        scheduledTimes: List.from(_selectedTimes),
                        therapeuticClass: _selectedClass,
                        halfLifeHours: _halfLifeHours,
                        timeToPeakHours: 2.0,
                        cypProfiles: const {},
                        toxicityTargets: const [ToxicityTarget.renalHemodynamic],
                        startDate: DateTime.now(),
                        indication: _indicationController.text.trim().isNotEmpty
                            ? _indicationController.text.trim()
                            : 'Patient Regimen',
                        instructions: 'Take as directed',
                        badgeColor: const Color(0xFF0284C7),
                      );

                      RegimenState.of(context).addMedication(newMed);
                      Navigator.pop(context);

                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text('Added "${newMed.brandName}". Temporal risk recalculated.'),
                          backgroundColor: AppColors.slateDark,
                          behavior: SnackBarBehavior.floating,
                        ),
                      );
                    }
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
