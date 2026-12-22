# Cafe Luvrs for iPhone and Android

An Expo (React Native) app on the same API and accounts as the website. It shares the API's TypeScript types.

![Home, a shop and a review in the iPhone app](../docs/images/app.jpg)

Start the database and API first (see the [main README](../README.md)), then from this folder:

```bash
npm install
npm run sim        # iPhone simulator, needs Xcode
npm start          # a real phone: scan the code with the Expo Go app, on the same Wi-Fi
npm test           # the real screens against the running API: set EXPO_PUBLIC_API_URL=http://localhost:3001
```

- **Google sign-in** works in the simulator. On a real phone, use email until the API is deployed: Google does
  not send people back to a computer on a home network.
- **Android** is configured but has not been tested yet.
- To use a deployed API, set `EXPO_PUBLIC_API_URL`.
- The session is kept in the iOS keychain or Android keystore. Your position is rounded to about 100 metres before
  it is sent to find cafes near you.
