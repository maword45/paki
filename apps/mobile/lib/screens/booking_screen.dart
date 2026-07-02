import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/parking_provider.dart';
import '../providers/booking_provider.dart';
import '../providers/auth_provider.dart';

class BookingScreen extends ConsumerStatefulWidget {
  final String lotId;
  final String slotLabel;

  const BookingScreen({
    super.key,
    required this.lotId,
    required this.slotLabel,
  });

  @override
  ConsumerState<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends ConsumerState<BookingScreen> {
  int durationHours = 2; // Default 2 hours

  @override
  Widget build(BuildContext context) {
    final lots = ref.watch(parkingProvider);
    final lot = lots.firstWhere((l) => l.id == widget.lotId);
    final driver = ref.watch(authProvider);

    final totalCost = lot.hourlyRate * durationHours;

    return Scaffold(
      backgroundColor: const Color(0xFF0D0F14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
        title: const Text('Confirm Booking Details', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Target Spot Metadata
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF13161D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFF222838)),
              ),
              child: Row(
                children: [
                  Container(
                    width: 50,
                    height: 50,
                    decoration: BoxDecoration(
                      color: const Color(0xFF22A571).withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.local_parking, color: Color(0xFF22A571)),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          lot.name,
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Selected space: Slot ${widget.slotLabel}',
                          style: const TextStyle(color: Color(0xFF22A571), fontSize: 13, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  )
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Select Duration Section
            const Text(
              'Select Parking Duration',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
            ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [1, 2, 3, 4, 8].map((h) {
                final isSelected = durationHours == h;
                return GestureDetector(
                  onTap: () {
                    setState(() {
                      durationHours = h;
                    });
                  },
                  child: Container(
                    width: 60,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF22A571) : const Color(0xFF13161D),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isSelected ? Colors.transparent : const Color(0xFF222838),
                      ),
                    ),
                    child: Center(
                      child: Text(
                        '${h}h',
                        style: TextStyle(
                          color: isSelected ? Colors.white : Colors.grey,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 24),

            // Vehicle Plate Info
            const Text(
              'Vehicle Plate',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF13161D),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFF222838)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.credit_card, color: Colors.grey, size: 20),
                      const SizedBox(width: 12),
                      Text(
                        driver?.activePlate ?? 'T 000 AAA',
                        style: const TextStyle(
                          color: Colors.white,
                          fontFamily: 'monospace',
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  const Text('Active', style: TextStyle(color: Color(0xFF22A571), fontSize: 12)),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Bill Breakdown
            const Spacer(),
            Container(
              padding: const EdgeInsets.all(20),
              decoration: const BoxDecoration(
                color: Color(0xFF13161D),
                borderRadius: BorderRadius.all(Radius.circular(24)),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Hourly Pricing', style: TextStyle(color: Colors.grey, fontSize: 13)),
                      Text('TZS ${lot.hourlyRate.toInt()} x ${durationHours}h', style: const TextStyle(color: Colors.white, fontSize: 13)),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Divider(color: Color(0xFF222838)),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Total billing cost', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15)),
                      Text(
                        'TZS ${totalCost.toInt()}',
                        style: const TextStyle(color: Color(0xFF22A571), fontWeight: FontWeight.bold, fontSize: 18),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Proceed Button
            ElevatedButton(
              onPressed: () {
                ref.read(bookingProvider.notifier).createSession(
                      lotId: widget.lotId,
                      slotLabel: widget.slotLabel,
                      durationHours: durationHours,
                      hourlyRate: lot.hourlyRate,
                    );
                context.push('/payment');
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF22A571),
                foregroundColor: Colors.white,
                minimumSize: const Size(double.infinity, 54),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              child: const Text('Proceed to Payment', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }
}
