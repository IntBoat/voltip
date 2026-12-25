//! Android floating bubble (docs/dictation.md §20): `BubblePlugin.kt` draws a mic icon over
//! other apps; tap starts/stops the phone take, long-press cycles the pinned scene. The page
//! talks to the plugin itself (`apps/mobile/src/app/bubble.ts`); the Rust side only registers it.

use tauri::Runtime;

/// The plugin's name: the page's commands are `plugin:voltip-bubble|…`.
pub const PLUGIN: &str = "voltip-bubble";

/// Registers the Android bubble plugin; a no-op elsewhere.
pub fn init<R: Runtime>() -> tauri::plugin::TauriPlugin<R> {
    tauri::plugin::Builder::new(PLUGIN)
        .setup(|_app, _api| {
            #[cfg(target_os = "android")]
            _api.register_android_plugin("dev.voltip.mobile", "BubblePlugin")?;
            Ok(())
        })
        .build()
}
