package com.alaotach.uniclub

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import com.alaotach.uniclub.data.repository.UniClubRepository
import com.alaotach.uniclub.navigation.UniClubNavigation
import com.alaotach.uniclub.ui.theme.UniClubTheme
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject
    lateinit var dataStore: DataStore<Preferences>

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        
        setContent {
            UniClubTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    val hasBackendUrl = remember {
                        runBlocking {
                            dataStore.data.first()[UniClubRepository.BACKEND_URL_KEY] != null
                        }
                    }
                    
                    val isLoggedIn = remember {
                        runBlocking {
                            dataStore.data.first()[UniClubRepository.TOKEN_KEY] != null
                        }
                    }

                    UniClubNavigation(
                        isLoggedIn = isLoggedIn,
                        hasBackendUrl = hasBackendUrl,
                        onLogout = {
                            runBlocking {
                                dataStore.edit { it.clear() }
                            }
                            recreate()
                        }
                    )
                }
            }
        }
    }
}
