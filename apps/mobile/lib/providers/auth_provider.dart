import 'package:flutter_riverpod/flutter_riverpod.dart';

class DriverProfile {
  final String id;
  final String email;
  final String phone;
  final String firstName;
  final String lastName;
  final String activePlate;

  DriverProfile({
    required this.id,
    required this.email,
    required this.phone,
    required this.firstName,
    required this.lastName,
    required this.activePlate,
  });
}

class AuthNotifier extends StateNotifier<DriverProfile?> {
  AuthNotifier() : super(null);

  void loginMock() {
    state = DriverProfile(
      id: 'driver-9921',
      email: 'john.massawe@paki.tz',
      phone: '+255712345678',
      firstName: 'John',
      lastName: 'Massawe',
      activePlate: 'T 882 DGA',
    );
  }

  void logout() {
    state = null;
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, DriverProfile?>((ref) {
  return AuthNotifier();
});
