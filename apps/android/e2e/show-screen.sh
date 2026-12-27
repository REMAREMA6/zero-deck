#!/bin/sh
# Printed into the job log when an app test fails: what was on screen and what the app said.
adb shell uiautomator dump /sdcard/ui.xml >/dev/null
adb shell cat /sdcard/ui.xml | grep -oE '(text|content-desc)="[^"]+"'
adb logcat -d | grep -E 'ReactNativeJS|AndroidRuntime' | tail -30
exit 1
