package com.alaotach.uniclub

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class UniClubApplication : Application() {
    override fun onCreate() {
        super.onCreate()
    }
}
