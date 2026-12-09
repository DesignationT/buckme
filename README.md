# buckme

**buckme** is a lightweight, fictional banking app for Android. It is for entertainment only: it creates no real accounts, processes no real money, and sends no personal or financial data to a server.

## Features

- Checking and savings balances
- Fictional contacts and fake money transfers
- A PIN-protected settings screen
- A generated fake card
- Dark mode and a savings mascot
- Nearby-ATM search through Android Maps

## Project layout

```text
buckme/
├── app/                         # Android application module
│   └── src/main/
│       ├── AndroidManifest.xml
│       ├── java/com/buckme/app/MainActivity.java
│       ├── res/values/styles.xml
│       └── assets/              # Web app assets used by the WebView
├── build.gradle                 # Android plugin configuration
├── settings.gradle              # Gradle project configuration
├── index.html                   # Browser/WebView entry point
├── app.js                       # Application logic
├── style.css                    # Application styles
└── README.md
```

## Run in Android Studio

1. Open the repository as a Gradle project.
2. Let Android Studio sync Gradle.
3. Run the `app` configuration on an emulator or physical Android device.

## Browser preview

Open `index.html` in a modern browser. Browser and Android behavior may differ for file/image access.

## Privacy

All app state is stored locally using `localStorage`. It includes balances, people, settings, and a hashed PIN. Uninstalling or clearing app data removes the saved state.

## Safety

This project is a simulation. Do not enter real banking information or credentials.
