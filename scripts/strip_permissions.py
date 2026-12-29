#!/usr/bin/env python3
"""Remove sensitive permissions the apps do not use from a generated AndroidManifest.

Run after `expo prebuild`, before the Gradle build. It deletes the app's own
<uses-permission> declarations for the blocked list and declares them removed with
tools:node="remove", which also strips the ones libraries contribute at merge time.
"""
import re
import sys

BLOCKED = [
    "RECORD_AUDIO",
    "SYSTEM_ALERT_WINDOW",
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE",
    "USE_BIOMETRIC",
    "USE_FINGERPRINT",
    "VIBRATE",
    "CAMERA",
]


def main(path):
    with open(path, encoding="utf-8") as fh:
        s = fh.read()

    if "xmlns:tools" not in s:
        s = s.replace("<manifest ", '<manifest xmlns:tools="http://schemas.android.com/tools" ', 1)

    for perm in BLOCKED:
        s = re.sub(
            r'\s*<uses-permission[^>]*android:name="android\.permission\.' + perm + r'"[^>]*/>',
            "",
            s,
        )

    inject = "".join(
        '    <uses-permission android:name="android.permission.%s" tools:node="remove" />\n' % perm
        for perm in BLOCKED
    )
    s = s.replace("<application", inject + "    <application", 1)

    with open(path, "w", encoding="utf-8") as fh:
        fh.write(s)
    print("declared removal for %d permissions in %s" % (len(BLOCKED), path))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "android/app/src/main/AndroidManifest.xml")
