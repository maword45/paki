import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/booking_provider.dart';
import '../providers/auth_provider.dart';

class PaymentScreen extends ConsumerStatefulWidget {
  const PaymentScreen({super.key});

  @override
  ConsumerState<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends ConsumerState<PaymentScreen> {
  String selectedProvider = 'M-Pesa';
  final TextEditingController phoneController = TextEditingController();

  @override
  void initState() {
    super.initState();
    final driver = ref.read(authProvider);
    if (driver != null) {
      // Show phone number locally formatted (e.g. 0712345678 instead of +255712345678)
      phoneController.text = driver.phone.replaceAll('+255', '0');
    }
  }

  @override
  void dispose() {
    phoneController.dispose();
    super.dispose();
  }

  void _triggerPaymentPush() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) {
        return _PaymentPushProgressDialog(
          provider: selectedProvider,
          phoneNumber: phoneController.text,
          onSuccess: () {
            ref.read(bookingProvider.notifier).confirmPayment();
            Navigator.pop(context); // Close dialog
            context.go('/qr'); // Go to QR Ticket screen
          },
          onFailure: (reason) {
            Navigator.pop(context);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Payment push failed: $reason')),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final session = ref.watch(bookingProvider);

    if (session == null) {
      return const Scaffold(
        body: Center(child: Text('No active booking details found.')),
      );
    }

    final providers = [
      {'name': 'M-Pesa', 'color': Colors.red, 'sub': 'Vodacom Tanzania'},
      {'name': 'Tigo Pesa', 'color': Colors.blue, 'sub': 'Tigo Tanzania'},
      {'name': 'Airtel Money', 'color': Colors.red[800], 'sub': 'Airtel Tanzania'},
    ];

    return Scaffold(
      backgroundColor: const Color(0xFF0D0F14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
        title: const Text('Checkout Pay', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Bill cost HUD
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: const Color(0xFF13161D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFF222838)),
              ),
              child: Column(
                children: [
                  const Text('Total Outstanding Amount', style: TextStyle(color: Colors.grey, fontSize: 12)),
                  const SizedBox(height: 8),
                  Text(
                    'TZS ${session.amount.toInt()}',
                    style: const TextStyle(
                      color: Color(0xFF22A571),
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Select provider
            const Text(
              'Select Mobile Money Network',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
            ),
            const SizedBox(height: 12),
            ...providers.map((p) {
              final isSelected = selectedProvider == p['name'];
              return GestureDetector(
                onTap: () {
                  setState(() {
                    selectedProvider = p['name'] as String;
                  });
                },
                child: Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: const Color(0xFF13161D),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: isSelected ? const Color(0xFF22A571) : const Color(0xFF222838),
                      width: 1.5,
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(
                          color: p['color'] as Color,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              p['name'] as String,
                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                            ),
                            Text(
                              p['sub'] as String,
                              style: const TextStyle(color: Colors.grey, fontSize: 11),
                            ),
                          ],
                        ),
                      ),
                      if (isSelected)
                        const Icon(Icons.check_circle, color: Color(0xFF22A571), size: 20),
                    ],
                  ),
                ),
              );
            }),
            const SizedBox(height: 16),

            // Input Mobile Money Wallet Phone Number
            const Text(
              'Mobile Money Wallet Number',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: phoneController,
              keyboardType: TextInputType.phone,
              style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w600),
              decoration: InputDecoration(
                filled: true,
                fillColor: const Color(0xFF13161D),
                hintText: 'e.g. 0712345678',
                hintStyle: const TextStyle(color: Colors.grey),
                prefixIcon: const Icon(Icons.phone, color: Colors.grey, size: 20),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: const BorderSide(color: Color(0xFF222838)),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: const BorderSide(color: Color(0xFF22A571)),
                ),
              ),
            ),
            const Spacer(),

            // Pay Button
            ElevatedButton(
              onPressed: _triggerPaymentPush,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF22A571),
                foregroundColor: Colors.white,
                minimumSize: const Size(double.infinity, 54),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              child: Text(
                'Request TZS ${session.amount.toInt()} STK Push',
                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// Payment push simulation dialog widget helper
class _PaymentPushProgressDialog extends StatefulWidget {
  final String provider;
  final String phoneNumber;
  final VoidCallback onSuccess;
  final Function(String) onFailure;

  const _PaymentPushProgressDialog({
    required this.provider,
    required this.phoneNumber,
    required this.onSuccess,
    required this.onFailure,
  });

  @override
  State<_PaymentPushProgressDialog> createState() => _PaymentPushProgressDialogState();
}

class _PaymentPushProgressDialogState extends State<_PaymentPushProgressDialog> {
  String statusText = 'Sending payment request...';
  double progress = 0.1;

  @override
  void initState() {
    super.initState();
    _simulateProgress();
  }

  void _simulateProgress() async {
    await Future.delayed(const Duration(milliseconds: 1000));
    if (!mounted) return;
    setState(() {
      statusText = 'STK Push sent to ${widget.phoneNumber}. Awaiting PIN verification...';
      progress = 0.5;
    });

    await Future.delayed(const Duration(milliseconds: 2500));
    if (!mounted) return;
    setState(() {
      statusText = 'PIN entered. Settling reservation amount...';
      progress = 0.85;
    });

    await Future.delayed(const Duration(milliseconds: 1200));
    if (!mounted) return;
    widget.onSuccess();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      backgroundColor: const Color(0xFF13161D),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      content: Padding(
        padding: const EdgeInsets.symmetric(vertical: 12.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const CircularProgressIndicator(color: Color(0xFF22A571)),
            const SizedBox(height: 24),
            Text(
              '${widget.provider} Payment Push',
              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16),
            ),
            const SizedBox(height: 12),
            Text(
              statusText,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.grey, fontSize: 12),
            ),
          ],
        ),
      ),
    );
  }
}
