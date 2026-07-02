import 'package:flutter_riverpod/flutter_riverpod.dart';

class ParkingLot {
  final String id;
  final String name;
  final String address;
  final double lat;
  final double lng;
  final double hourlyRate;
  final int totalSlots;
  final int availableSlots;

  ParkingLot({
    required this.id,
    required this.name,
    required this.address,
    required this.lat,
    required this.lng,
    required this.hourlyRate,
    required this.totalSlots,
    required this.availableSlots,
  });

  ParkingLot copyWith({int? availableSlots}) {
    return ParkingLot(
      id: id,
      name: name,
      address: address,
      lat: lat,
      lng: lng,
      hourlyRate: hourlyRate,
      totalSlots: totalSlots,
      availableSlots: availableSlots ?? this.availableSlots,
    );
  }
}

class MobileSlot {
  final String id;
  final String label;
  final String status; // AVAILABLE, OCCUPIED, RESERVED
  final String zone;

  MobileSlot({
    required this.id,
    required this.label,
    required this.status,
    required this.zone,
  });
}

class ParkingNotifier extends StateNotifier<List<ParkingLot>> {
  ParkingNotifier() : super([]) {
    _loadMockLots();
  }

  void _loadMockLots() {
    state = [
      ParkingLot(
        id: 'lot-dar-free-market',
        name: 'Dar Free Market Parking',
        address: 'Oysterbay, Ali Hassan Mwinyi Rd, Dar es Salaam',
        lat: -6.7925,
        lng: 39.2736,
        hourlyRate: 2000,
        totalSlots: 60,
        availableSlots: 42,
      ),
      ParkingLot(
        id: 'lot-mlimani-city',
        name: 'Mlimani City Mall North Lot',
        address: 'Sam Nujoma Rd, Dar es Salaam',
        lat: -6.7712,
        lng: 39.2244,
        hourlyRate: 1500,
        totalSlots: 150,
        availableSlots: 78,
      ),
      ParkingLot(
        id: 'lot-kariakoo-market',
        name: 'Kariakoo Market Smart Parking',
        address: 'Mkunguni St, Kariakoo, Dar es Salaam',
        lat: -6.8202,
        lng: 39.2761,
        hourlyRate: 3000,
        totalSlots: 40,
        availableSlots: 5,
      ),
    ];
  }

  List<MobileSlot> getSlotsForLot(String lotId) {
    final count = lotId == 'lot-kariakoo-market' ? 12 : 24;
    return List.generate(count, (index) {
      final slotIndex = index + 1;
      final isOccupied = slotIndex % 4 == 0;
      final isReserved = slotIndex % 5 == 0 && !isOccupied;
      return MobileSlot(
        id: '$lotId-slot-$slotIndex',
        label: 'A-${slotIndex.toString().padLeft(2, '0')}',
        status: isOccupied
            ? 'OCCUPIED'
            : isReserved
                ? 'RESERVED'
                : 'AVAILABLE',
        zone: slotIndex <= 10 ? 'Zone A' : 'Zone B',
      );
    });
  }

  void updateLotAvailability(String lotId, int count) {
    state = state.map((lot) {
      if (lot.id == lotId) {
        return lot.copyWith(availableSlots: count);
      }
      return lot;
    }).toList();
  }
}

final parkingProvider = StateNotifierProvider<ParkingNotifier, List<ParkingLot>>((ref) {
  return ParkingNotifier();
});
