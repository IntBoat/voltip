package dev.voltip.rn

import kotlin.math.abs
import kotlin.math.hypot

/**
 * What letting go of a held take does, from how far the finger that started it moved
 * (docs/dictation.md §20.12): it copies the result by default. With auto-paste available
 * (switched on, its accessibility service connected), simply letting go pastes the result into
 * the field focused when the take began; no inward swipe is needed. Sliding farther than the
 * cancel distance cancels, except for the former inward paste position (at least
 * [PASTE_INWARD_DP] toward the middle and within [PASTE_SLACK_DP] of the press's height), which
 * still pastes rather than cancels.
 */
internal enum class BubbleSwipeDecision {
    COPY,
    PASTE,
    CANCEL,
    ;

    companion object {
        const val PASTE_INWARD_DP = 64f
        const val PASTE_SLACK_DP = 48f

        fun decide(
            dx: Float,
            dy: Float,
            dockRight: Boolean,
            pasteAvailable: Boolean,
            density: Float,
            cancelDistancePx: Float,
        ): BubbleSwipeDecision {
            val inward = if (dockRight) -dx else dx
            val inwardPastePosition =
                inward >= PASTE_INWARD_DP * density && abs(dy) <= PASTE_SLACK_DP * density
            if (pasteAvailable && (inwardPastePosition || hypot(dx, dy) <= cancelDistancePx)) {
                return PASTE
            }
            return if (hypot(dx, dy) > cancelDistancePx) CANCEL else COPY
        }
    }
}
