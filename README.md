# Myriad Scroll Gu

An Android app that turns a photo of your bookshelf into a reading path, styled as a cultivation system.

![Screenshot](docs/screenshot.png)

## Features
- Reads book spines on your phone. No account, API key or internet permission.
- Orders books into three phases, with a core idea, a practice habit, difficulty, reading time and overlap flags.
- Progress, ranks, filters, search, week-by-week timeline, checkpoint notes, JSON backup, light and dark mode.

## Install
Download the APK from **Releases** and open it on Android 10 or newer. Allow "Install unknown apps" if asked.

## Limits
- Full details come from a built-in catalogue of 74 books. Other text may be offered as a suggestion, without study notes.
- Results depend on the photo. Check entries marked unclear.
- A scan can take a few minutes. "Take photo" also saves the picture to your gallery.
- Study notes are short summaries, not a substitute for the books.

## Build
On Ubuntu 24.04:

    sudo apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 openjdk-17-jdk-headless
    ./build.sh

## Layout
- `app/assets/index.html`: the interface
- `app/assets/catalogue.js`: the book list (add new books at the end only)
- `app/assets/match.js`: matching and reading order
- `app/assets/ocr/`: text detection and recognition
- `app/src/MainActivity.java`: Android wrapper

## Credits and licence
Code is MIT licensed. Bundled models and runtime keep their own licences, listed in THIRD_PARTY_NOTICES.md.
The theme is inspired by the web novel *Reverend Insanity*. This is an unofficial fan-styled project, not affiliated with its author or publishers.
