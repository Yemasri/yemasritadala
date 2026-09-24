import 'package:flutter/material.dart';

class AppColors {
  // Primary Palette
  static const Color slateDark = Color(0xFF1E293B); // Slate 800 - Primary Clinical Dark
  static const Color slateMidnight = Color(0xFF0F172A); // Slate 900 - Deep Navigation/Hero
  static const Color slateLight = Color(0xFFF8FAFC); // Slate 50 - Background
  static const Color slateBorder = Color(0xFFE2E8F0); // Slate 200 - Borders & Dividers
  static const Color slateSubtle = Color(0xFF94A3B8); // Slate 400 - Secondary Muted Text
  static const Color slateText = Color(0xFF334155); // Slate 700 - Body Reading Text

  // Medical Accents
  static const Color teal = Color(0xFF0D9488); // Teal 600 - Primary Brand Accent
  static const Color tealLight = Color(0xFFCCFBF1); // Teal 100 - Soft Pill Badge Background
  static const Color tealDark = Color(0xFF115E59); // Teal 800 - Deep Active Elements
  static const Color skyBlue = Color(0xFF0284C7); // Sky 600 - Cardiovascular / Timeline

  // Color-Coded Risk Indicators
  static const Color riskLow = Color(0xFF64748B); // Slate 500 - Low Risk
  static const Color riskLowBg = Color(0xFFF1F5F9);
  static const Color riskMedium = Color(0xFFF59E0B); // Amber 500 - Moderate Risk
  static const Color riskMediumBg = Color(0xFFFEF3C7);
  static const Color riskHigh = Color(0xFFEF4444); // Coral Red 500 - High Risk
  static const Color riskHighBg = Color(0xFFFEE2E2);
  static const Color riskCritical = Color(0xFFDC2626); // Red 600 - 3+ Drug Acute Warning
  static const Color riskCriticalBg = Color(0xFFFFE4E6);

  // Surface & Elevation
  static const Color cardSurface = Colors.white;
  static const Color elevatedSurface = Color(0xFFF8FAFC);
}

class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: AppColors.slateLight,
      colorScheme: const ColorScheme.light(
        primary: AppColors.teal,
        onPrimary: Colors.white,
        secondary: AppColors.slateDark,
        onSecondary: Colors.white,
        surface: AppColors.cardSurface,
        onSurface: AppColors.slateDark,
        error: AppColors.riskHigh,
        onError: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.slateDark,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: Colors.white,
          fontSize: 20,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.3,
        ),
      ),
      cardTheme: CardTheme(
        color: AppColors.cardSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.slateBorder, width: 1),
        ),
        margin: EdgeInsets.zero,
      ),
      textTheme: const TextTheme(
        headlineLarge: TextStyle(
          color: AppColors.slateDark,
          fontSize: 26,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.5,
          height: 1.2,
        ),
        headlineMedium: TextStyle(
          color: AppColors.slateDark,
          fontSize: 20,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.3,
          height: 1.3,
        ),
        titleLarge: TextStyle(
          color: AppColors.slateDark,
          fontSize: 17,
          fontWeight: FontWeight.w600,
          letterSpacing: -0.2,
        ),
        titleMedium: TextStyle(
          color: AppColors.slateDark,
          fontSize: 15,
          fontWeight: FontWeight.w600,
        ),
        bodyLarge: TextStyle(
          color: AppColors.slateText,
          fontSize: 15,
          fontWeight: FontWeight.w400,
          height: 1.5,
        ),
        bodyMedium: TextStyle(
          color: AppColors.slateText,
          fontSize: 13,
          fontWeight: FontWeight.w400,
          height: 1.4,
        ),
        labelLarge: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.1,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.teal,
          foregroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size.fromHeight(50),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.slateDark,
          side: const BorderSide(color: AppColors.slateBorder, width: 1.5),
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: AppColors.slateLight,
        selectedColor: AppColors.tealLight,
        labelStyle: const TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: AppColors.slateDark,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
          side: const BorderSide(color: AppColors.slateBorder),
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: Colors.white,
        selectedItemColor: AppColors.teal,
        unselectedItemColor: AppColors.slateSubtle,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
        selectedLabelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 12),
        unselectedLabelStyle: TextStyle(fontWeight: FontWeight.w500, fontSize: 11),
      ),
    );
  }
}
