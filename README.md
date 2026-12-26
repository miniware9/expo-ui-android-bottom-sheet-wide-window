# @expo/ui: on Android, a content-sized BottomSheet lays its content out at the window's width, wider than the sheet

`BottomSheet` from `@expo/ui/community/bottom-sheet` with no `snapPoints`
sizes the sheet to its content. On Android it gives the content view the
window's width (`useWindowDimensions().width`) and hosts it in an `RNHostView`
with `matchContents` on both axes, which lays the view out at that width
(`src/community/bottom-sheet/BottomSheet.android.tsx`). Material 3's
`ModalBottomSheet` is at most 640 dp wide. On a wider window, such as a phone
in landscape, a tablet or an unfolded foldable, the content is laid out wider
than the sheet, and whatever lies past the sheet's edges is cut off: here
both ends of a row, a text at its start and a button at its end, and the end
of a paragraph.

## Versions

expo 59.0.7, @expo/ui 59.0.6, React Native 0.89.1. `BottomSheet.android.tsx`
on `main` at 01bd5f1 is the same as in 59.0.6 (checked 2026-12-26).

## Steps

1. Start an Android phone emulator, then run `npm install` and
   `npx expo run:android`. Android 17 asks whether the app may find nearby
   devices, which the development build needs to load from Metro: allow it.
2. Turn the emulator to landscape. The screen reads "Window width: 923 dp" on
   a Pixel 9a.
3. Press **OPEN SHEET**.

Expected: the content fits the sheet, with "Start of the row" at its left
edge, the **CLOSE** button at its right edge, the paragraph wrapped beside
the gray box, and "Content width: 640 dp" below them.

Actual: the content is 923 dp wide, the window's width. Both ends of the row
are past the sheet's edges, so neither "Start of the row" nor **CLOSE**
shows, the paragraph runs past the right edge, and of the last line only the
"dp" of "Content width: 923 dp" shows, at the sheet's left edge
(`before-fix.png`).

In portrait the window is narrower than 640 dp and the sheet spans it, so
the content fits.

## Cause

```tsx
<RNHostView matchContents={fitToContents}>
  {/* With matchContents, RNHostView lays the hosted view out at its own size, so `width` gives it
      the sheet width while its height stays content-sized. ... */}
  <View style={fitToContents ? { width } : { flexGrow: 1, height: 0 }}>
```

`width` is the window's, which is the sheet's only while the window is at
most 640 dp wide.

## The fix

`RNHostView` takes `matchContents={{ vertical: true }}`, which lays the
hosted view out at the width the sheet gives it, as the iOS file does. That
alone breaks wrapping: the first measure runs before Compose reports the
sheet's width, so it has no width bound, and a `flex: 1` text measures on one
line and stays there, past the sheet's edge, in portrait as well as in
landscape. expo/expo#53401 fixed the same thing on iOS by bounding the first
measure with `boundedByHost`, which the Compose `RNHostView` doesn't have.
Here the content view's `maxWidth: width` gives the same bound, the window's
width, and the sheet's width replaces it once Compose reports it.
`installed-package.patch` makes that change in the `build/` file Metro
bundles and in the `src/` file to match.

## Observed

2026-12-26, Android 17 emulator (Pixel 9a, x86_64, gesture navigation): this
app's JavaScript run in another development build with the same expo,
@expo/ui and React Native versions.

- Without the patch, in landscape: as *Actual* says (`before-fix.png`).
- With `matchContents={{ vertical: true }}` and no bound on the view: the
  content measures 640 dp in landscape and 411 dp in portrait, but the
  paragraph stays on one line and runs past the sheet's right edge in both.
- With `installed-package.patch`:
  - in landscape, the content measures 640 dp, the row is whole and the
    paragraph wraps (`after-fix.png`); **CLOSE** closes the sheet;
  - in portrait, it measures 411 dp, the window's width, and the paragraph
    wraps (`after-fix-portrait.png`);
  - turned from landscape to portrait with the sheet open, it measures
    411 dp, and turned back, 640 dp, with the paragraph wrapped each time;
  - with a row of two texts of `flexBasis: '50%'` added, in landscape, the
    first is about 445 dp wide, half the first measure's 891 dp, and the
    second runs past the sheet's right edge. iOS's `boundedByHost` bounds
    the first measure by the same window-wide `Host`.
- With a `TextInput` added below the paragraph and the same bound: in
  portrait the keyboard lifts the sheet above it with the field in view; in
  landscape the top row stays in view and the field is under the keyboard.
  Without the patch, in landscape, only the drag handle stays in view.
