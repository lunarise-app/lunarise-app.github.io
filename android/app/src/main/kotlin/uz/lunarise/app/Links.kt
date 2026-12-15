package uz.lunarise.app

import android.net.Uri

/** Small, side-effect-free helpers, kept apart so they can be unit tested. */
internal object Links {

    private const val SOURCE = "source"
    private const val APP = "twa"

    fun isPhone(smallestWidthDp: Int): Boolean = smallestWidthDp in 1 until 600

    /**
     * Marks a LunaRise link as opened from the app (?source=twa), so the web app uses its app layout.
     * Links to other sites, links that already say where they come from and anything that cannot be
     * read are returned unchanged: opening the app must never fail because of a link.
     */
    fun forApp(uri: Uri, host: String): Uri = try {
        if (uri.isHierarchical && uri.scheme == "https" && uri.host.equals(host, ignoreCase = true) &&
            uri.getQueryParameter(SOURCE) == null
        ) {
            uri.buildUpon().appendQueryParameter(SOURCE, APP).build()
        } else {
            uri
        }
    } catch (e: RuntimeException) {
        uri
    }
}
