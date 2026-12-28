# Dax Phone for Android

Dax Phone is an installable Android launcher shell for the Dax Phone interface.

## Build
The GitHub Actions workflow **Build Dax Phone APK** builds a debug APK and uploads it as the artifact `dax-phone-debug-apk`.

## Install and choose as Home
1. Download the APK artifact from a successful GitHub Actions run.
2. Install it on the Android tablet. Android may ask you to confirm installation.
3. Press the tablet's Home button and choose **Dax Phone**. Select **Always** only if you want Dax Phone as your default home launcher. You can change the default launcher later in Android Settings.

## Features and limits
- The app registers as an Android Home launcher and can be selected as the default home screen.
- It opens the Dax Phone interface hosted by the Dax AI V12.2 Render service.
- Games opens Google Play's games section; game installation and age/compatibility checks remain under Google Play and Android.
- HTTPS file downloads use Android DownloadManager and appear in Android notifications/Downloads.
- APK/XAPK/APKS downloads are blocked; install apps through Google Play or another trusted, parent-approved app store.
- Android remains the underlying operating system. This app does not replace Android firmware or grant privileged system controls.
- The hosted interface needs an internet connection to load. Native Android app shortcuts depend on which apps are installed on the tablet.
