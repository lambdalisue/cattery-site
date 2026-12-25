---
title: Install
description: How to install Cattery on macOS, Linux and Windows.
---

Cattery brings the felis it is built with. You do not need to install felis.

## macOS

On an Apple silicon Mac, with [Homebrew](https://brew.sh):

```sh
brew install --cask lambdalisue/cattery/cattery
```

Without Homebrew, download the disk image from the [latest release](https://github.com/lambdalisue/cattery/releases/latest) and drag Cattery to Applications. Cattery is signed with a self-signed certificate, not an Apple Developer ID, so macOS stops a downloaded copy from opening. Either allow it in **System Settings → Privacy & Security**, or remove its quarantine:

```sh
xattr -dr com.apple.quarantine /Applications/Cattery.app
```

The Homebrew cask does this for you.

## Linux

Download the archive for x86_64 or aarch64 from the [latest release](https://github.com/lambdalisue/cattery/releases/latest) and unpack it. The `cattery` program inside runs from any folder; put it on your `PATH` to start it by name.

## Windows

Download the zip archive for x86_64 from the [latest release](https://github.com/lambdalisue/cattery/releases/latest), unpack it, and start `cattery.exe`.

## Nix

On Linux, and on Apple silicon Macs:

```sh
nix profile add github:lambdalisue/cattery
```

This builds the newest code. For a release, add its tag, as in `github:lambdalisue/cattery/v0.6.1`. Prebuilt packages are in the `cattery` Cachix cache.

On macOS the package holds `Applications/Cattery.app`, which Finder, Launchpad and the Dock show as Cattery. The `cattery` on your `PATH` is the same app.

## Next

Open Cattery and [get started](/docs/getting-started/).
