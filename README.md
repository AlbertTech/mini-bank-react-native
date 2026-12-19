# Mini Bank (React Native)

[![CI](https://github.com/AlbertTech/mini-bank-react-native/actions/workflows/ci.yml/badge.svg)](https://github.com/AlbertTech/mini-bank-react-native/actions/workflows/ci.yml)

A mobile banking demo built with **React Native, Expo and TypeScript**. It focuses on what banking apps need: secure sessions, safe money transfers, fast startup and careful handling of sensitive data.

**[⬇ Download the Android APK](https://github.com/AlbertTech/mini-bank-react-native/releases/latest)** · Demo login `emilys` / `emilyspass` · Transfer OTP `123456`

<p align="center">
  <img src="docs/screenshots/dashboard.png" width="250" alt="Dashboard with balance and accounts">
  &nbsp;
  <img src="docs/screenshots/activity.png" width="250" alt="Activity with filters, grouped by day">
  &nbsp;
  <img src="docs/screenshots/receipt.png" width="250" alt="Transfer receipt">
</p>

## Features

### Sign-in and session
- **Login** with form validation (react-hook-form + zod)
- **Secure token storage** in Keychain / Keystore (expo-secure-store), never AsyncStorage
- **Automatic token refresh**: on a 401, one refresh call runs, concurrent requests wait for it, then each retries once
- **Session timeout**: logged out after 5 minutes without activity, with a clear message on the login screen

### Dashboard
- **Preloaded behind the splash screen**: profile, accounts, cards and promos load concurrently, so the dashboard opens fully loaded
- **Critical vs optional data**: `Promise.allSettled` lets the dashboard open without promos, but not without accounts
- **Masked account numbers** and a show/hide balances toggle that's remembered between launches
- Recent activity, loaded after the dashboard opens

### Transactions
- **Infinite scroll with cursor pagination** (TanStack `useInfiniteQuery` + FlashList), grouped by day
- **Filters and search**: money in/out, per account, and search with a 300 ms debounce

### Transfers
- **Form → review → OTP → receipt**, with validation for format, limit (₱50,000) and available balance
- **Idempotency key per transfer**: retries after a dropped connection return the original receipt instead of sending money twice
- **OTP** with expiry countdown, 3 attempts, and resend
- Balances and activity refresh automatically after a transfer

### Device security
- **App lock with a 6-digit PIN** (salted hash in secure storage; weak PINs like 123456 are rejected)
- **Biometric unlock** (fingerprint / face) with PIN fallback
- **Locks again** after 30 seconds in the background; **logs out** after 5 wrong PINs
- **Screenshots and screen recording blocked** while signed in (release builds; debug builds allow them for development)
- **App switcher privacy**: the screen is covered when the app isn't in front

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native, Expo, Expo Router (file-based routing) |
| Language | TypeScript (strict) |
| Server state | TanStack Query (incl. infinite queries and mutations) |
| Client state | Zustand (with persisted preferences) |
| Networking | Axios with an auth interceptor |
| Forms | react-hook-form + zod |
| Lists | FlashList |
| Security | expo-secure-store, expo-local-authentication, expo-screen-capture, expo-crypto |
| Testing | Jest (jest-expo) |
| CI | GitHub Actions: type check and tests on every push |

## Architecture

```
src/
├── app/              # routes only (Expo Router)
│   ├── (auth)/       # login
│   ├── (app)/        # signed-in tabs: home, activity, transfer flow, profile
│   └── set-pin.tsx   # modal
├── core/             # API clients, auth interceptor, errors, secure storage, config
├── features/
│   ├── auth/         # login, session store with sign-out reasons
│   ├── accounts/     # accounts, cards and promos
│   ├── dashboard/    # concurrent preload and dashboard components
│   ├── transactions/ # paginated list, filters, day grouping
│   ├── transfer/     # transfer flow, schema, idempotent submission
│   ├── security/     # PIN, biometrics, lock screen, session guard
│   └── preferences/  # persisted UI preferences
├── shared/           # theme, formatting, hooks, UI components
└── mock/             # mock bank API (an Axios adapter)
```

- Screens never see raw HTTP errors: the API layer turns them into a typed `AppError` (`network`, `unauthorized`, `validation`, `server`).
- Server data lives in TanStack Query; only client state (session, transfer in progress, settings) lives in Zustand.
- A transfer in progress is kept in memory only and cleared on sign-out.

## Backend

- **Auth** uses [DummyJSON](https://dummyjson.com/docs/auth): real JWTs, a refresh endpoint and a profile endpoint. Access tokens expire after 2 minutes, so the refresh flow actually runs.
- **Bank data and transfers** come from a mock API in `src/mock`, served through an Axios adapter. It checks token expiry, adds latency, validates transfers, enforces OTP rules and honours idempotency keys. Pointing `bankClient` at a real backend and removing the adapter is the only change needed.

## Run it

```bash
npm install
npx expo start
```

Open it in **Expo Go** (scan the QR code) or press `a` for the Android emulator.

- Login: `emilys` / `emilyspass`
- Transfer OTP: `123456`

## Tests

```bash
npm test
npm run typecheck
```

Covered: the token refresh interceptor, concurrent preload, error mapping, cursor pagination, filters, day grouping, the transfer schema, the mock bank's transfer rules (balance, limit, OTP attempts, idempotency), session timers and PIN rules.
