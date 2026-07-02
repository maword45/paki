import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/parking_provider.dart';

class LotDetailScreen extends ConsumerStatefulWidget {
  final String lotId;
  const LotDetailScreen({super.key, required this.lotId});

  @override
  ConsumerState<LotDetailScreen> createState() => _LotDetailScreenState();
}

class _LotDetailScreenState extends ConsumerState<LotDetailScreen> {
  String? selectedSlotLabel;

  @override
  Widget build(BuildContext context) {
    final lots = ref.watch(parkingProvider);
    final lot = lots.firstWhere((l) => l.id == widget.lotId);
    final slots = ref.read(parkingProvider.notifier).getSlotsForLot(widget.lotId);

    return Scaffold(
      backgroundColor: const Color(0xFF0D0F14),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
        title: Text(lot.name, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
      ),
      body: Column(
        children: [
          // Tariff Details Header
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF13161D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFF222838)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Hourly rate', style: TextStyle(color: Colors.grey, fontSize: 12)),
                      const SizedBox(height: 4),
                      Text(
                        'TZS ${lot.hourlyRate.toInt()} / hr',
                        style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      const Text('Available Spaces', style: TextStyle(color: Colors.grey, fontSize: 12)),
                      const SizedBox(height: 4),
                      Text(
                        '${lot.availableSlots} / ${lot.totalSlots}',
                        style: const TextStyle(color: Color(0xFF22A571), fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                    ],
                  )
                ],
              ),
            ),
          ),

          // Layout Map Instruction
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Row(
              children: [
                Icon(Icons.touch_app, color: Colors.grey, size: 16),
                SizedBox(width: 8),
                Text('Tap an available slot (green) to select it', style: TextStyle(color: Colors.grey, fontSize: 12)),
              ],
            ),
          ),

          // Grid View
          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 4,
                crossAxisSpacing: 12,
                mainAxisSpacing: 12,
                childAspectRatio: 0.95,
              ),
              itemCount: slots.length,
              itemBuilder: (context, index) {
                final slot = slots[index];
                final isSelected = selectedSlotLabel == slot.label;
                
                Color cardColor = const Color(0xFF13161D);
                Color textColor = Colors.grey;
                Color borderColor = const Color(0xFF222838);

                if (slot.status == 'AVAILABLE') {
                  cardColor = isSelected ? const Color(0xFF22A571) : const Color(0xFF1E3A2F);
                  textColor = isSelected ? Colors.white : const Color(0xFF47C18C);
                  borderColor = isSelected ? Colors.transparent : const Color(0xFF22A571).withOpacity(0.3);
                } else if (slot.status == 'OCCUPIED') {
                  cardColor = const Color(0xFF2A1F1F);
                  textColor = const Color(0xFFF87171);
                  borderColor = Colors.red.withOpacity(0.1);
                } else if (slot.status == 'RESERVED') {
                  cardColor = const Color(0xFF2E271F);
                  textColor = const Color(0xFFFBBF24);
                  borderColor = Colors.amber.withOpacity(0.1);
                }

                return GestureDetector(
                  onTap: () {
                    if (slot.status == 'AVAILABLE') {
                      setState(() {
                        selectedSlotLabel = isSelected ? null : slot.label;
                      });
                    }
                  },
                  child: Container(
                    decoration: BoxDecoration(
                      color: cardColor,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: borderColor, width: 1.5),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          slot.label,
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: textColor,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          slot.status.toLowerCase().replaceAll('_', ' '),
                          style: TextStyle(
                            fontSize: 8,
                            fontWeight: FontWeight.w600,
                            color: textColor.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),

          // Action Button
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(16.0),
              child: ElevatedButton(
                onPressed: selectedSlotLabel != null
                    ? () {
                        context.push(
                          '/booking/${widget.lotId}/$selectedSlotLabel',
                        );
                      }
                    : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF22A571),
                  foregroundColor: Colors.white,
                  disabledBackgroundColor: const Color(0xFF1E293B),
                  disabledForegroundColor: Colors.grey,
                  minimumSize: const Size(double.infinity, 54),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                ),
                child: Text(
                  selectedSlotLabel != null
                      ? 'Reserve Slot $selectedSlotLabel'
                      : 'Select a Slot to Continue',
                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
              ),
            ),
          )
        ],
      ),
    );
  }
}
