/*
 * LunaRise for Android.
 *
 * The app opens the LunaRise web app (https://lunarise-app.github.io) full screen in Chrome, as a
 * Trusted Web Activity: the same engine as the app installed from the website, so everything works
 * the same, including "Continue with Google" (Google does not allow sign-in inside a plain WebView).
 *
 * Signing: the upload key is never stored in this folder. Pass it when building a release:
 *   ./gradlew bundleRelease -Plr.keystore=/path/upload.jks -Plr.alias=lunarise -Plr.pass=...
 */
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val host = "lunarise-app.github.io"
val launchPath = "/app.html?source=twa"
val night = "#070B16"

android {
    namespace = "uz.lunarise.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "uz.lunarise.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 4
        versionName = "2.2.0"

        resValue("string", "appName", "LunaRise — Learn English")
        resValue("string", "launcherName", "LunaRise")
        resValue("string", "hostName", host)
        resValue("string", "launchUrl", "https://$host$launchPath")
        resValue("string", "webManifestUrl", "https://$host/manifest.json")
        resValue("string", "providerAuthority", "uz.lunarise.app.fileprovider")
        resValue("string", "shareTarget", "{\\\"action\\\":\\\"https://$host/app.html\\\",\\\"method\\\":\\\"GET\\\",\\\"params\\\":{\\\"title\\\":\\\"title\\\",\\\"text\\\":\\\"text\\\"}}")  // quotes escaped for the XML string
        resValue("color", "night", night)
    }

    val ks = providers.gradleProperty("lr.keystore").orNull
    signingConfigs {
        if (ks != null) {
            create("upload") {
                storeFile = file(ks)
                storePassword = providers.gradleProperty("lr.pass").get()
                keyAlias = providers.gradleProperty("lr.alias").getOrElse("lunarise")
                keyPassword = providers.gradleProperty("lr.pass").get()
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (ks != null) signingConfig = signingConfigs.getByName("upload")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }

    lint {
        abortOnError = true
        checkReleaseBuilds = true
        disable += setOf("MissingTranslation")
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.8.0")
    implementation("androidx.core:core-splashscreen:1.2.0")
    testImplementation("junit:junit:4.13.2")
}
