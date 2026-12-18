# Mini Bank (React Native)

A mobile banking demo built with **React Native, Expo and TypeScript**, focused on what banking apps need: secure sessions, token refresh, fast startup and careful handling of money data.

> 🚧 Work in progress. See the roadmap below.

## Features

- ✅ **Login** with form validation (react-hook-form + zod)
- ✅ **Secure token storage** in Keychain / Keystore (expo-secure-store), never AsyncStorage
- ✅ **Automatic token refresh**: on a 401, one refresh call runs, concurrent requests wait for it, then all retry once
- ✅ **Preloaded dashboard**: profile, accounts, cards and promos load concurrently behind the splash screen, so the dashboard opens fully loaded
- ✅ **Critical vs optional data**: `Promise.allSettled` lets the dashboard open without promos, but not without accounts
- ✅ **Masked account numbers** and a show/hide balance toggle
- ✅ Pull to refresh, loading and error states with retry
- ✅ **Transactions**: infinite scroll with cursor pagination (TanStack `useInfiniteQuery` + FlashList), grouped by day
- ✅ **Filters and search**: money in/out, per account, and search with a 300 ms debounce; old results stay visible while new ones load
- ✅ Recent activity on the dashboard, loaded after it opens (non-critical data isn't preloaded)
- ⏳ Transfer: validation → confirm → OTP → receipt, with an idempotency key
- ⏳ Biometric login and PIN, session timeout, app-switcher blur, screenshot blocking
- ⏳ CI with GitHub Actions

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native, Expo, Expo Router (file-based routing) |
| Language | TypeScript (strict) |
| Server state | TanStack Query (incl. infinite queries) |
| Lists | FlashList |
| Client state | Zustand |
| Networking | Axios with an auth interceptor |
| Forms | react-hook-form + zod |
| Secure storage | expo-secure-store |
| Testing | Jest (jest-expo), React Native Testing Library |

## Architecture

```
src/
├── app/            # routes only (Expo Router): (auth) and (app) groups
├── core/           # API clients, auth interceptor, errors, secure storage, query client
├── features/
│   ├── auth/       # login API, session store, login hook and schema
│   ├── accounts/   # accounts, cards and promos API and queries
│   ├── transactions/ # paginated list, filters, day grouping
│   └── dashboard/  # concurrent preload and dashboard components
├── shared/         # theme, formatting, UI components
└── mock/           # mock bank API (an Axios adapter with latency and failures)
```

Screens never see raw HTTP errors: the API layer turns them into a typed `AppError` (`network`, `unauthorized`, `validation`, `server`).

## Backend

- **Auth** uses [DummyJSON](https://dummyjson.com/docs/auth): real JWTs, a refresh endpoint and a profile endpoint. Access tokens are set to expire after 2 minutes, so the refresh flow actually runs.
- **Bank data** comes from a mock API in `src/mock`, served through an Axios adapter. It checks token expiry, adds random latency and sometimes fails the promos endpoint. Pointing `bankClient` at a real backend and removing the adapter is the only change needed.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone. Demo login: `emilys` / `emilyspass`.

## Tests

```bash
npm test
npm run typecheck
```
