# RouteCraft
An itinerary organiser and AI travel planning companion.

## Setup
Install Flutter 3.24+ and Android Studio or Xcode. Run `bash bootstrap.sh` once to create the native platform shells with your installed Flutter SDK, then `flutter run` and `flutter test`. The archive contains the Dart application, domain logic, tests, dependency manifest and native bootstrap; generated platform shells are intentionally created by the SDK. Local entries work without AI credentials.

For AI, run the included Node bridge in backend/ (see its README), configure the URL in Settings, then explicitly send a request. Android emulator uses http://10.0.2.2:8787. For iOS simulator use localhost; on physical devices use your computer's LAN IP and configure development networking. A supported provider model and credentials are required. Never embed provider secrets in apps.

## Features
Plan multiple days, store itinerary stops with time and cost, track aggregate estimated cost, and generate suggested plans through AI. Tap a saved stop to open its location search in Google Maps. Live route calculation, actual booking and real-time weather are not included.
Data is stored on the device via SharedPreferences. Delete entries in the overview. No automatic upload; the Assistant sends displayed record context and any attachment only when Analyse is selected.

## Validation and deployment
Domain tests are supplied; compile and test with the Flutter and device toolchain before release. Development cleartext HTTP is enabled for Android local testing; restrict it and use HTTPS in production. The bridge has automated provider-contract tests. No store signing, account or credentials included.
