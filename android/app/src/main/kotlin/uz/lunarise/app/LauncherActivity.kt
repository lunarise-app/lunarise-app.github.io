package uz.lunarise.app

import android.content.pm.ActivityInfo
import android.net.Uri
import android.os.Bundle
import android.widget.ImageView
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

/**
 * Opens LunaRise.
 *
 * What the user sees, with nothing black or white in between:
 *  1. the phone's own launch screen: the LunaRise icon on the night sky (#070B16);
 *  2. the same picture, held while Chrome starts (this activity's window and Chrome's splash use it);
 *  3. the web app's own opening, then sign-up or the Hub.
 *
 * Everything else (choosing Chrome, checking the site's Digital Asset Links, falling back to another
 * browser, notifications) is done by Google's Android Browser Helper, which this class extends.
 */
class LauncherActivity : com.google.androidbrowserhelper.trusted.LauncherActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        // must run before super.onCreate: it shows the launch screen and then switches to Theme.LunaRise
        installSplashScreen()
        super.onCreate(savedInstanceState)
        // phones stay upright, as the web app is laid out for portrait there; tablets turn freely
        requestedOrientation = if (Links.isPhone(resources.configuration.smallestScreenWidthDp)) {
            ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        } else {
            ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
        }
    }

    // Chrome keeps the launch picture at its real size in the middle, exactly like the screens before it
    override fun getSplashImageScaleType(): ImageView.ScaleType = ImageView.ScaleType.CENTER

    override fun getLaunchingUrl(): Uri = Links.forApp(super.getLaunchingUrl(), getString(R.string.hostName))
}
