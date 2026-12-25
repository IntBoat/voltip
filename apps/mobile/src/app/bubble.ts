import { addPluginListener, invoke, type PluginListener } from "@tauri-apps/api/core";
import { useBackend, useUiState } from "@voltip/ui";
import { useEffect } from "react";

/** The Android floating bubble's plugin (`apps/mobile/src-tauri/src/bubble.rs`, `BubblePlugin.kt`). */
export const BUBBLE_PLUGIN = "voltip-bubble";

/** The next pinned scene after `current` in the scene list, wrapping; `undefined` = no scene.
 *  The bubble's long-press cycles through the list, including no scene. */
export function nextPinnedScene(
  scenes: readonly { id: string }[],
  current: string | undefined,
): string | undefined {
  const ids: (string | undefined)[] = [undefined, ...scenes.map((s) => s.id)];
  const i = ids.indexOf(current);
  return i < 0 ? scenes[0]?.id : ids[(i + 1) % ids.length];
}

/** Show the bubble while mounted (only when the overlay permission is granted), hide it after.
 *  Tap toggles the phone take; long-press cycles the pinned scene. No-op off Android. */
export function useBubble() {
  const { backend } = useBackend();
  const { scenes, settings, dictation } = useUiState();
  const running = dictation.phase.phase === "listening" || dictation.phase.phase === "processing";

  useEffect(() => {
    void invoke(`plugin:${BUBBLE_PLUGIN}|can_draw`)
      .then((r) => ((r as { canDraw: boolean }).canDraw ? invoke(`plugin:${BUBBLE_PLUGIN}|show`) : undefined))
      .catch(() => undefined);
    return () => {
      void invoke(`plugin:${BUBBLE_PLUGIN}|hide`).catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    let tap: Promise<PluginListener> | undefined;
    let press: Promise<PluginListener> | undefined;
    tap = addPluginListener(BUBBLE_PLUGIN, "bubble-tap", () => {
      void backend.invoke(running ? "dictation_stop" : "dictation_start").catch(() => undefined);
    });
    press = addPluginListener(BUBBLE_PLUGIN, "bubble-long-press", () => {
      void backend
        .invoke("settings_set_pinned_scene", {
          id: nextPinnedScene(scenes, settings.pinned_scene) ?? null,
        })
        .catch(() => undefined);
    });
    return () => {
      void tap?.then((l) => l.unregister());
      void press?.then((l) => l.unregister());
    };
  }, [backend, running, scenes, settings.pinned_scene]);
}
