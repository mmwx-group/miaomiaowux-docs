---
title: "MMWX App Privacy Policy"
description: "What the MMWX app for iPhone and iPad handles: sign-in credentials stay on your device and your own master, and our service only receives the small amount of data needed to relay push notifications and recognize master versions"
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

_Last updated: December 20, 2026_

This policy explains what information Meow Networks LLC ("we", "us") handles when you use the MMWX app for iPhone and iPad, and what we do with it.

**In short:** MMWX is a management client for a MiaomiaowuX master that you host yourself. The data you view and change in the app lives on your own (or your provider's) master and does not pass through us. The app does not require an account with us and contains no advertising, analytics or tracking SDKs. We only receive two small kinds of data: a device token used to relay push notifications if you turn them on, and app verification data used to recognize your master's version.

## What stays on your device

The following is stored on your device and is never sent to us:

- the master addresses you add, their names and your interface settings;
- the sign-in token you get after signing in to a master, kept in the system Keychain. The app does not store your password;
- the private key that decrypts notifications, generated on your device and kept in the system Keychain;
- the dashboard snapshot shown by the Home Screen and Lock Screen widgets, and which notifications you removed from the list.

Signing out removes the sign-in token for that account. Deleting the app removes the settings it stored; Keychain items are managed by the system and may remain after deletion, so sign out before you delete the app.

## What is sent to your master

The username, password, verification code or passkey you sign in with, and everything you view or change afterwards, goes directly from the app to the master address you entered. Images (an avatar or provider logo) and files you choose to upload also go only to your master. The app can only access the photo you pick in the system picker, not the rest of your library.

The master is run by you or your provider, not by us. It sees your IP address and keeps data and logs according to its own settings. If someone else gave you the account, ask them about their privacy practices.

## What we receive

### Push notifications (optional)

This only happens if you allow notifications and the master has app push enabled. Apple requires notifications to be sent by the app developer's server, so your master hands them to Apple through our relay service (`license.miaomiaowux.com`). We receive:

- the push token Apple assigned to the device, and an account identifier computed by the master. The identifier is derived with a key that never leaves the master, so we cannot recover the username from it;
- which master, under which license, registered the device, and the time and result of registrations and deliveries;
- the encrypted notification. **The title and text are encrypted on your master and decrypted on your device; neither we nor Apple can read them**, and we do not store them.

When you turn notifications off in the app or sign out, the master unregisters the device with us and the record is deleted. Devices unused for more than 90 days are deleted automatically, and delivery records are kept for 30 days.

### Recognizing the master's version

Before talking to a master, the app needs to know which release it runs. When it meets a version it does not know, it asks the same service and uses Apple's App Attest to show that the request comes from the genuine app. We receive:

- the key identifier and public key App Attest created for this installation. They are not a hardware identifier or an advertising identifier, and reinstalling the app creates new ones;
- the version signature presented by the master, and the version found and the time of the query.

Query records are kept for 7 days. The App Attest public key is kept so that later requests can be verified. We do not store your master's address.

### Basic request data

Like any server, our service sees the IP address a request comes from. We use it only to limit request rates and prevent abuse.

## Third-party services

- **Apple:** notifications are delivered by the Apple Push Notification service and app verification uses Apple App Attest, under Apple's privacy policy.
- **Icons and rules:** some pages load icons, logos and rule content from GitHub, jsDelivr or addresses set by you or your master. Those services see your IP address.
- **Plugin pages:** if your master has plugins installed, the app opens the plugin pages served by the master in a built-in web view. What they do is up to the plugin.

## How we use and share information

We use the information above only to provide and protect the push relay and version recognition. We do not sell or rent personal information, we do not use it for advertising, and we do not track you across other companies' apps or websites. We share it only:

- with providers that host our servers on our behalf;
- when required by law or valid legal process;
- when needed to protect the rights and safety of our users, the public or us.

## Your choices

- Turn notifications off at any time in system settings or in the app's notification settings.
- Sign out, or remove a master you added, at any time.
- Email [support@meowx.net](mailto:support@meowx.net) to ask us to access, correct or delete information we hold about you. Depending on where you live, you may have additional rights under local law.

## Children

MMWX is a tool for server administrators. It is not directed to children, and we do not knowingly collect their personal information.

## Changes

If this policy changes, we will update this page and the date at the top.

## Contact

Meow Networks LLC, 30 N Gould St Unit 338, Sheridan, WY 82801, United States. Email: [support@meowx.net](mailto:support@meowx.net).
