![DUNA: your monthly expenses, under control](public/duna-banner-3.png)

![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular&logoColor=white) ![Capacitor](https://img.shields.io/badge/Capacitor-9-119EFF?style=for-the-badge&logo=capacitor&logoColor=white) ![Android](https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)

DUNA is an Android app to track your monthly expenses by category, set monthly limits and review your
history. Everything is stored on the phone: no accounts, no server, and your data never leaves the device.

## Use of AI

Part of the code has been generated with AI models, as part of my work and study on code generation with
them. It is not a project generated end to end by an AI: every change is reviewed, tested and adapted to my
own criteria for architecture, data and design. Product decisions, final review and responsibility are mine.

## Stack

- **Angular 22**: standalone components and signals, for the application and UI.
- **TypeScript**: all the code.
- **Sass**: design tokens and custom components, no UI library.
- **Capacitor 9**: packages the web app as an Android APK.
- **`@capacitor/preferences`**: local storage in a single JSON.
- **Vitest**: tests for the logic.

## Getting started

Requires Node.js 22.12+ and npm 11.

```bash
npm install
npm start      # http://localhost:4620
npm test
```

To try it on a phone connected by USB, with live reload (Linux and Windows):

```bash
npm run android        # starts the server, installs the app and opens it
npm run android:stop   # closes the app and the server
```

It needs USB debugging enabled on the phone and the Android SDK (it comes with Android Studio). With several
phones connected: `npm run android -- --target <id>`.

To build the APK you also need Android Studio with the Android SDK:

```bash
npm run build
npx cap sync android
npx cap open android
```

## Data

All data lives in one JSON under the `duna-data` key of `@capacitor/preferences`, with `version`,
`settings`, `categories`, `expenses` and `limits`. Amounts are stored as strings with two decimals
(`"30.50"`) and handled in memory as integer cents, so floats are never used. The JSON is validated on
load; if it cannot be read, the app warns you and does not overwrite it.

## Contributing

DUNA is a personal learning project, so there are no deadlines or support commitments. Bug reports and
ideas are welcome: [open an issue](https://github.com/ilymaiki/duna/issues). For larger changes, please
discuss them in an issue first.
