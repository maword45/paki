import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final driver = ref.watch(authProvider);

    return Scaffold(
      backgroundColor: const Color(0xFF0D0F14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.go('/map'),
        ),
        title: const Text('My Profile', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            const SizedBox(height: 16),
            // Avatar Info
            CircleAvatar(
              radius: 40,
              backgroundColor: const Color(0xFF22A571).withOpacity(0.1),
              child: const Text(
                'JM',
                style: TextStyle(fontSize: 28, color: Color(0xFF22A571), fontWeight: FontWeight.bold),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              driver != null ? '${driver.firstName} ${driver.lastName}' : 'Guest Driver',
              style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            Text(
              driver?.email ?? 'no-email@paki.tz',
              style: const TextStyle(color: Colors.grey, fontSize: 13),
            ),
            const SizedBox(height: 32),

            // Profile info cards
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF13161D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFF222838)),
              ),
              child: Column(
                children: [
                  _buildProfileRow(
                    icon: Icons.phone,
                    label: 'Phone number',
                    value: driver?.phone ?? 'N/A',
                  ),
                  const Divider(color: Color(0xFF222838), height: 24),
                  _buildProfileRow(
                    icon: Icons.directions_car,
                    label: 'Active Plate',
                    value: driver?.activePlate ?? 'N/A',
                  ),
                ],
              ),
            ),
            const Spacer(),

            // Logout Action Button
            ElevatedButton(
              onPressed: () {
                ref.read(authProvider.notifier).logout();
                context.go('/');
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2A1F1F),
                foregroundColor: const Color(0xFFF87171),
                side: BorderSide(color: Colors.red.withOpacity(0.2)),
                minimumSize: const Size(double.infinity, 54),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              child: const Text('Log Out Account', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildProfileRow({required IconData icon, required String label, required String value}) {
    return Row(
      children: [
        Icon(icon, color: Colors.grey, size: 20),
        const SizedBox(width: 16),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(color: Colors.grey, fontSize: 11)),
            const SizedBox(height: 4),
            Text(
              value,
              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
            ),
          ],
        )
      ],
    );
  }
}
