import 'package:flutter/material.dart';
import 'providers/regimen_state.dart';
import 'theme/app_theme.dart';
import 'views/home_shell_view.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const PharmacoVigilApp());
}

/// Root Application Widget for PharmacoVigil
class PharmacoVigilApp extends StatefulWidget {
  const PharmacoVigilApp({super.key});

  @override
  State<PharmacoVigilApp> createState() => _PharmacoVigilAppState();
}

class _PharmacoVigilAppState extends State<PharmacoVigilApp> {
  late final RegimenState _regimenState;

  @override
  void initState() {
    super.initState();
    _regimenState = RegimenState();
  }

  @override
  void dispose() {
    _regimenState.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RegimenScope(
      notifier: _regimenState,
      child: MaterialApp(
        title: 'PharmacoVigil',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        home: const HomeShellView(),
      ),
    );
  }
}
