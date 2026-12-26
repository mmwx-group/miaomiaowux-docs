---
title: "Android TV"
description: "Install MeowX on Android TVs and TV boxes: installing from a USB drive or a computer, signing in and importing subscriptions by scanning a QR code, TVs without a VPN window, the local proxy, per-app proxy, updates and FAQ"
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

MeowX for Android TV (called “MeowX TV” once installed) runs on **TVs and TV boxes with Android 6 or later** and is controlled entirely with the arrow, OK and Back keys of the remote. You sign in and import subscriptions by scanning a QR code with your phone, so there are no long addresses to type on the TV.

![MeowX for Android TV Home page: connected, with the current node, mode switch, speed and subscription usage](../../../assets/screenshots/client-android-tv-home.webp)

> MeowX for Android TV is new and has been tested in Android 6 and Android 15 emulators. TV makers change the system a lot. If it doesn't work on your TV, open “Settings → Diagnostics and speed”, run “Diagnose” and include a photo of the result in your report.

The interface is in Chinese; the labels below are translations.

## Requirements

- A TV or box with Android 6.0 or later (Android TV and Google TV included) and an ARM processor.
- One package covers 32-bit and 64-bit, so there is nothing to choose. Many boxes with a 64-bit chip run a 32-bit system; they work too.
- A subscription in Clash / mihomo format, or an account on a MiaoMiaoWu X panel.

It uses MeowX's own core written in Rust, which supports Shadowsocks, VMess, VLESS, Trojan, AnyTLS, Hysteria 2, WireGuard, Snell, Mieru, Miu, NaiveProxy, SSH, SOCKS5 and HTTP. **TUIC, SSR and Hysteria 1 nodes don't work.**

## Installation

Download `MeowX-TV-<version>.apk` from [Client Downloads](/docs/en/client-download), then install it whichever way is easier.

### From a USB drive

1. Copy the package to a USB drive and plug it into the TV.
2. Open the drive in the TV's file manager or media player and select the package.
3. If installing from unknown sources isn't allowed: on Android 8 or later, allow the file manager you are using to install apps; on Android 6 / 7, turn on “Unknown sources” under “Settings → Security”.
4. Select “Install”.

### From a computer

1. In the TV's “Settings → About”, press OK on the build number several times to turn on developer options.
2. Under “Developer options”, turn on “USB debugging” and, if there is one, “Network debugging” (ADB over network).
3. With the computer on the same network and [Android platform-tools](https://developer.android.com/tools/releases/platform-tools) installed, run the following and accept the debugging request on the TV:

   ```shell
   adb connect <TV IP>:5555
   adb install MeowX-TV-<version>.apk
   ```

Turn network debugging off again afterwards: while it is on, any device on the network can ask to control the TV.

## Sign in and import subscriptions

The first time you open it, MeowX TV shows a QR code. The phone and the TV must be on **the same network**.

![MeowX for Android TV welcome page: three steps on the left, a QR code on the right](../../../assets/screenshots/client-android-tv-setup.webp)

### Scan with MeowX on an iPhone / iPad

1. Sign in to the panel or import a subscription in MeowX on the phone first.
2. On the “Me” page, tap the scan button and point the camera at the QR code on the TV.
3. Choose what to send (the sign-in, the current profile) and tap “Send”. The TV signs in and imports by itself.

What is sent is encrypted for this TV only, and the sign-in uses a one-time code that is valid for 5 minutes. If iOS asks whether MeowX may find devices on your local network, allow it.

Current iOS versions say “Send to Apple TV” on this page; it works for Android TV as well.

### Import with the phone's browser

For Android phones, or phones without MeowX:

1. On the TV, select “Web import”.
2. Scan the new QR code with the camera or a browser to open a small web page served by the TV.
3. Paste the subscription address and submit it.

The page is not encrypted, so use it only on your home network. It closes when you leave this page on the TV, and it never asks for your account or password.

### Type on the TV

- **Account sign-in**: enter the panel address, username and password, plus the verification code if two-step verification is on. For what the master needs first, see [Signing in to the Master from the Client](/docs/en/client-login).
- **Enter address**: type the subscription address.

Later on, the QR code is on the “Settings” page and the import buttons are on the “Profiles” page. After signing in, the account's other subscriptions are listed on “Profiles” too; press OK to import one. Changes made in the panel are synced to the TV while it is connected.

## Connecting

Press “Connect” on the Home page. The first time, the system asks for VPN permission; choose “OK”. MeowX then handles the traffic of the whole TV and routes it by the rules in your subscription. Addresses on your home network stay out of the VPN, so casting and phone remotes are normally not affected.

![MeowX for Android TV Nodes page: proxy groups on the left, nodes and latency on the right](../../../assets/screenshots/client-android-tv-nodes.webp)

On the “Nodes” page, pick a proxy group on the left and a node on the right; “Test” measures the group's latency. Groups that choose a node automatically can't be changed by hand.

### TVs without the VPN window

Some TV makers removed this window: “Connect” fails, or the window flashes and disappears. MeowX then shows a page that helps you approve it once:

- **On the TV**: press “Approve in one step”, tick “Always allow” in the debugging request and accept it. Network debugging must be on under “Developer options”; the page has a button that opens it.
- **From a computer** on the same network, if that doesn't work:

  ```shell
  adb connect <TV IP>:5555
  adb shell appops set net.meowx.tv ACTIVATE_VPN allow
  ```

The TV connects by itself once approved. If neither works, use the local proxy below.

### Local proxy

With “Settings → Connection method” set to “Local proxy”, MeowX opens an HTTP / SOCKS5 proxy on the TV itself (`127.0.0.1`, port `7890`) instead of a VPN. **Only apps that follow the system proxy use it, and many players don't**, so use the VPN if your TV supports it.

- **Automatic (recommended)**: press “Approve in one step”, or run the command below from a computer. The system proxy is then set when connecting and cleared when disconnecting.

  ```shell
  adb shell pm grant net.meowx.tv android.permission.WRITE_SECURE_SETTINGS
  ```

- **Manual**: in the TV's advanced Wi-Fi settings, set the proxy to “Manual”, host `127.0.0.1`, port `7890`. Set it back to “None” before disconnecting, or the TV will have no internet access.

### Per-app proxy

“Settings → Per-app proxy” has three choices: all apps (default), only the selected apps, or the selected apps don't use the proxy. If a local TV app won't play with the proxy on, exclude it here. Changes apply when you leave the page, with one reconnect. This isn't available with the local proxy.

### Connect at startup

On by default: if the TV was connected when it was switched off, it connects again when it starts. If it doesn't, allow MeowX TV to start by itself in the TV's own “manager” app.

## Updating and uninstalling

When there is a new version, “Settings → Check for updates” shows it. Press “Download and install” and confirm in the system window. Profiles and settings are kept, and a TV that was connected reconnects after the update. If the system doesn't allow it, let MeowX TV install apps as prompted (“Unknown sources” on Android 6 / 7), then go back and press “Install”.

Disconnect before uninstalling. If you entered the system proxy by hand, set the Wi-Fi proxy back to “None”.

## FAQ

### Sending from the phone fails

The phone and the TV must be on the same network; guest Wi-Fi and routers with device isolation don't work. Keep the QR code page open on the TV while sending. On iPhone, allow MeowX under “Settings → Privacy & Security → Local Network”, and turn off other VPNs on the phone first. If it still fails, use “Web import”.

### Importing says it is not a Clash configuration

The TV edition only reads subscriptions in Clash / mihomo format, not lists of share links (`ss://`, `vmess://` and so on).

### The Home page says the TV's time is wrong

Turn on automatic time in the system settings. Many boxes lose the time when unplugged, and most nodes can't connect with the wrong time.

### It disconnects while watching

If the system ends MeowX to free memory, it normally recovers within a few seconds. “Settings → Diagnostics and speed → Connection history” shows how long each connection lasted and how it ended. If it often says the process was killed, allow MeowX TV to run in the background in the TV's own “manager” app.

### No internet access after using the local proxy

The system proxy is still set. Open MeowX TV once or restart the TV to clear the proxy it set; one you entered by hand has to be set back to “None” by you.

### Updating says the signatures don't match

The installed copy wasn't downloaded from here. Uninstall it and install again; profiles have to be imported again.

## Source code

The Android TV edition is open source under GPL-3.0: the app is in [meowX-tv](https://github.com/mmwx-group/meowX-tv) and the core in [meowX-rust-core](https://github.com/mmwx-group/meowX-rust-core).
