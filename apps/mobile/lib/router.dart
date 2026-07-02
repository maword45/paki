import 'package:go_router/go_router.dart';
import 'screens/splash_screen.dart';
import 'screens/map_screen.dart';
import 'screens/lot_detail_screen.dart';
import 'screens/booking_screen.dart';
import 'screens/payment_screen.dart';
import 'screens/qr_screen.dart';
import 'screens/history_screen.dart';
import 'screens/profile_screen.dart';

final goRouter = GoRouter(
  initialLocation: '/',
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const SplashScreen(),
    ),
    GoRoute(
      path: '/map',
      builder: (context, state) => const MapScreen(),
    ),
    GoRoute(
      path: '/lot-detail/:id',
      builder: (context, state) {
        final lotId = state.pathParameters['id']!;
        return LotDetailScreen(lotId: lotId);
      },
    ),
    GoRoute(
      path: '/booking/:lotId/:slotLabel',
      builder: (context, state) {
        final lotId = state.pathParameters['lotId']!;
        final slotLabel = state.pathParameters['slotLabel']!;
        return BookingScreen(lotId: lotId, slotLabel: slotLabel);
      },
    ),
    GoRoute(
      path: '/payment',
      builder: (context, state) => const PaymentScreen(),
    ),
    GoRoute(
      path: '/qr',
      builder: (context, state) => const QRScreen(),
    ),
    GoRoute(
      path: '/history',
      builder: (context, state) => const HistoryScreen(),
    ),
    GoRoute(
      path: '/profile',
      builder: (context, state) => const ProfileScreen(),
    ),
  ],
);
