/*
 * Copyright 2020 Google Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package uz.lunarise.app;

import android.app.ActivityOptions;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.widget.ImageView;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;



public class LauncherActivity
        extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    

    

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Setting an orientation crashes the app due to the transparent background on Android 8.0
        // Oreo and below. We only set the orientation on Oreo and above. This only affects the
        // splash screen and Chrome will still respect the orientation.
        // See https://github.com/GoogleChromeLabs/bubblewrap/issues/496 for details.
        // Phones stay upright (the app is laid out for portrait there); tablets turn freely.
        // The web page locks the same way, so the splash and the app always match.
        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.O) {
            boolean phone = getResources().getConfiguration().smallestScreenWidthDp < 600;
            setRequestedOrientation(phone ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
                    : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        }
    }

    // The launch picture (the first frame of the app's opening) fills the screen, as the page's opening does.
    @Override
    protected ImageView.ScaleType getSplashImageScaleType() {
        return ImageView.ScaleType.CENTER_CROP;
    }

    // Chrome opens the app with a short fade, not Android's sideways slide, so the launch picture turns
    // straight into the opening animation.
    @Override
    public void startActivity(Intent intent, Bundle options) {
        if (options == null) {
            try {
                options = ActivityOptions.makeCustomAnimation(this, R.anim.lr_fade_in, R.anim.lr_hold).toBundle();
            } catch (RuntimeException e) {
                options = null;
            }
        }
        super.startActivity(intent, options);
        try {
            overridePendingTransition(R.anim.lr_fade_in, R.anim.lr_hold);
        } catch (RuntimeException e) {
            // keep the default transition
        }
    }

    @Override
    protected Uri getLaunchingUrl() {
        // Get the original launch Url.
        Uri uri = super.getLaunchingUrl();

        

        return uri;
    }
}
