buckme

A pretend banking app for Android. No real money, no real accounts, nothing leaves the phone.

What it does

• Home screen with a checking account, a savings pot and a mascot who gets happier as your savings grow
• Pick a 4 digit PIN on first launch (needed for settings, showing the card and sending money)
• Send fake money to fake people you create in settings (name + profile picture)
• Move money between checking and savings
• Fake card with made-up numbers
• ATM finder that opens Google Maps
• Settings behind the cog (top right): edit balances, add people, dark mode, change PIN, reset
• Amounts are in pounds

How it's built

The app is a small WebView wrapper around a web page.

app/src/main/
  java/com/buckme/app/MainActivity.java   WebView host, image picker, ATM finder
  assets/index.html                       page shell
  assets/style.css                        styles
  assets/app.js                           all of the app logic
  assets/*.png, mascot.webp               logo, background pattern, mascot

All the data (balances, people, PIN hash) is kept in localStorage, so uninstalling the app wipes it.

Building

Open the project in Android Studio and run it, or from a terminal with Gradle installed:

gradle assembleDebug

The web part can also be opened straight in a browser: open app/src/main/assets/index.html.

A prebuilt, signed APK is in releases.
