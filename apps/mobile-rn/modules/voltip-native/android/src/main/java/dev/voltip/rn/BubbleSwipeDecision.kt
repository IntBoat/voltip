package dev.voltip.rn

import kotlin.math.abs
import kotlin.math.hypot

/**
 * What letting go of a held take does, from how far the finger that started it moved
 * (docs/dictation.md §20.12): it copies the result by default. With gesture paste available
 * (switched on, its accessibility service connected), moving at least [PASTE_INWARD_DP] toward
 * the middle and staying within [PASTE_SLACK_DP] of the press's height pastes. The optional
 * direct-paste setting additionally makes simply letting go paste. Sliding farther than the
 * cancel distance otherwise cancels; the inward paste position still pastes rather than cancels.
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
            directPasteAvailable: Boolean = false,
            density: Float,
            cancelDistancePx: Float,
        ): BubbleSwipeDecision {
            val inward = if (dockRight) -dx else dx
            val inwardPastePosition =
                inward >= PASTE_INWARD_DP * density && abs(dy) <= PASTE_SLACK_DP * density
            if (pasteAvailable && (inwardPastePosition || (directPasteAvailable && hypot(dx, dy) <= cancelDistancePx))) {
                return PASTE
            }
            return if (hypot(dx, dy) > cancelDistancePx) CANCEL else COPY
        }
    }
}
