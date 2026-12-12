# Releasing a new version (maintainer only)

## Testing first: the dev branch

New work happens on the `dev` branch. Nothing on `dev` reaches other people.

- **Quick test:** double-click `scripts\start-test.bat`. It opens **Run Compass (Test)** with the files in this folder, including changes you haven't committed. Close it and start it again to see new edits.
- **Test installer:** every push to `dev` builds `RunCompass-Test-Setup.exe` (about 3 minutes). In the **Actions** tab, open the latest "Build the test app" run and download it under **Artifacts**. It installs next to the real app.
- The test version has a teal icon with a TEST band, an orange bar at the top, its own progress (`%APPDATA%\Run Compass Test`) and never offers updates. Your real runs are never touched.

When it's good: switch to `main`, merge `dev` into it, then release as below.

1. Add what changed at the top of `CHANGELOG.md`, under a heading with the new number (`## 1.2.0`). The app shows this text in its update message.
2. Put the same number in `"version"` in `package.json`, and push.
3. GitHub builds the installer (about 5 minutes, see the **Actions** tab) and puts it on the **Releases** page as a **draft**. Try it out, then click **Publish release**. From then on, everyone's app shows the update.

Pushes that don't change the version number don't release anything.

## Accepting a contribution

1. Open the pull request and read the **Files changed** tab.
2. Check the green ✓ on the pull request. For someone's first pull request, GitHub asks you to approve the check first.
3. **Merge pull request** when it's good. It's in the next version you release.
