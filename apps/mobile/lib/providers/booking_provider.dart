import 'package:flutter_riverpod/flutter_riverpod.dart';

class BookingSession {
  final String id;
  final String lotId;
  final String slotLabel;
  final DateTime startTime;
  final DateTime endTime;
  final double amount;
  final String status; // PENDING, ACTIVE, COMPLETED
  final String qrCode;

  BookingSession({
    required this.id,
    required this.lotId,
    required this.slotLabel,
    required this.startTime,
    required this.endTime,
    required this.amount,
    required this.status,
    required this.qrCode,
  });

  BookingSession copyWith({String? status}) {
    return BookingSession(
      id: id,
      lotId: lotId,
      slotLabel: slotLabel,
      startTime: startTime,
      endTime: endTime,
      amount: amount,
      status: status ?? this.status,
      qrCode: qrCode,
    );
  }
}

class BookingNotifier extends StateNotifier<BookingSession?> {
  BookingNotifier() : super(null);

  final List<BookingSession> _history = [];

  List<BookingSession> get history => _history;

  void createSession({
    required String lotId,
    required String slotLabel,
    required int durationHours,
    required double hourlyRate,
  }) {
    final start = DateTime.now();
    final end = start.add(Duration(hours: durationHours));
    final cost = hourlyRate * durationHours;
    final id = 'BK-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}';

    state = BookingSession(
      id: id,
      lotId: lotId,
      slotLabel: slotLabel,
      startTime: start,
      endTime: end,
      amount: cost,
      status: 'PENDING',
      qrCode: 'QR-$id-REF',
    );
  }

  void confirmPayment() {
    if (state != null) {
      state = state!.copyWith(status: 'ACTIVE');
      _history.insert(0, state!);
    }
  }

  void completeSession() {
    if (state != null) {
      final completed = state!.copyWith(status: 'COMPLETED');
      state = null;
      if (_history.isNotEmpty && _history.first.id == completed.id) {
        _history[0] = completed;
      }
    }
  }

  void cancelSession() {
    state = null;
  }
}

final bookingProvider = StateNotifierProvider<BookingNotifier, BookingSession?>((ref) {
  return BookingNotifier();
});
