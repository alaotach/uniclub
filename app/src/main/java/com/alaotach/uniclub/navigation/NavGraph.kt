package com.alaotach.uniclub.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.alaotach.uniclub.ui.announcements.AnnouncementsScreen
import com.alaotach.uniclub.ui.auth.BackendUrlSetupScreen
import com.alaotach.uniclub.ui.auth.LoginScreen
import com.alaotach.uniclub.ui.auth.RegisterScreen
import com.alaotach.uniclub.ui.clubs.ClubDetailScreen
import com.alaotach.uniclub.ui.clubs.ClubsScreen
import com.alaotach.uniclub.ui.events.EventDetailScreen
import com.alaotach.uniclub.ui.events.EventsScreen
import com.alaotach.uniclub.ui.home.HomeScreen
import com.alaotach.uniclub.ui.leaderboard.LeaderboardScreen
import com.alaotach.uniclub.ui.profile.ProfileScreen
import com.alaotach.uniclub.ui.qr.QrScannerScreen
import com.alaotach.uniclub.ui.transactions.TransactionsScreen

data class BottomNavItem(
    val title: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
    val screen: Screen
)

val bottomNavItems = listOf(
    BottomNavItem("Home", Icons.Default.Home, Screen.Home),
    BottomNavItem("Clubs", Icons.Default.Groups, Screen.Clubs),
    BottomNavItem("Events", Icons.Default.Event, Screen.Events),
    BottomNavItem("Leaderboard", Icons.Default.EmojiEvents, Screen.Leaderboard),
    BottomNavItem("Profile", Icons.Default.Person, Screen.Profile)
)

@Composable
fun UniClubNavigation(
    isLoggedIn: Boolean,
    hasBackendUrl: Boolean,
    onLogout: () -> Unit
) {
    val navController = rememberNavController()

    NavHost(
        navController = navController,
        startDestination = when {
            !hasBackendUrl -> Screen.BackendSetup.route
            !isLoggedIn -> Screen.Login.route
            else -> Screen.Home.route
        }
    ) {
        // Auth Flow
        composable(Screen.BackendSetup.route) {
            BackendUrlSetupScreen(
                onUrlSet = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(Screen.BackendSetup.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.Login.route) {
            LoginScreen(
                onLoginSuccess = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                },
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                }
            )
        }

        composable(Screen.Register.route) {
            RegisterScreen(
                onRegisterSuccess = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(Screen.Register.route) { inclusive = true }
                    }
                },
                onNavigateToLogin = {
                    navController.popBackStack()
                }
            )
        }

        // Main App with Bottom Navigation
        composable(Screen.Home.route) {
            MainScreen(
                navController = navController,
                onLogout = onLogout
            )
        }

        composable(Screen.Clubs.route) {
            MainScreen(
                navController = navController,
                onLogout = onLogout
            )
        }

        composable(Screen.Events.route) {
            MainScreen(
                navController = navController,
                onLogout = onLogout
            )
        }

        composable(Screen.Leaderboard.route) {
            MainScreen(
                navController = navController,
                onLogout = onLogout
            )
        }

        composable(Screen.Profile.route) {
            MainScreen(
                navController = navController,
                onLogout = onLogout
            )
        }

        // Detail Screens
        composable(
            route = Screen.ClubDetail.route,
            arguments = listOf(navArgument("clubId") { type = NavType.StringType })
        ) { backStackEntry ->
            val clubId = backStackEntry.arguments?.getString("clubId") ?: return@composable
            ClubDetailScreen(
                clubId = clubId,
                onNavigateBack = { navController.popBackStack() }
            )
        }

        composable(
            route = Screen.EventDetail.route,
            arguments = listOf(navArgument("eventId") { type = NavType.StringType })
        ) { backStackEntry ->
            val eventId = backStackEntry.arguments?.getString("eventId") ?: return@composable
            EventDetailScreen(
                eventId = eventId,
                onNavigateBack = { navController.popBackStack() }
            )
        }

        // Other Screens
        composable(Screen.Announcements.route) {
            AnnouncementsScreen()
        }

        composable(Screen.QrScanner.route) {
            QrScannerScreen(
                onNavigateBack = { navController.popBackStack() },
                onScanQR = { /* no-op hook for now */ }
            )
        }

        composable(
            route = Screen.Transactions.route,
            arguments = listOf(
                navArgument("clubId") { type = NavType.StringType },
                navArgument("clubName") { type = NavType.StringType }
            )
        ) { backStackEntry ->
            val clubId = backStackEntry.arguments?.getString("clubId") ?: return@composable
            val clubName = backStackEntry.arguments?.getString("clubName") ?: return@composable
            TransactionsScreen(
                clubId = clubId,
                clubName = clubName,
                onNavigateBack = { navController.popBackStack() }
            )
        }
    }
}

@Composable
fun MainScreen(
    navController: NavHostController,
    onLogout: () -> Unit
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination

    Scaffold(
        bottomBar = {
            NavigationBar {
                bottomNavItems.forEach { item ->
                    NavigationBarItem(
                        icon = { Icon(item.icon, contentDescription = item.title) },
                        label = { Text(item.title) },
                        selected = currentDestination?.hierarchy?.any { it.route == item.screen.route } == true,
                        onClick = {
                            navController.navigate(item.screen.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        },
        floatingActionButton = {
            if (currentDestination?.route == Screen.Home.route) {
                FloatingActionButton(
                    onClick = { navController.navigate(Screen.QrScanner.route) }
                ) {
                    Icon(Icons.Default.QrCodeScanner, "Scan QR")
                }
            }
        }
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
            when (currentDestination?.route) {
                Screen.Home.route -> HomeScreen(
                    onNavigateToAnnouncements = {
                        navController.navigate(Screen.Announcements.route)
                    },
                    onNavigateToQrScanner = {
                        navController.navigate(Screen.QrScanner.route)
                    }
                )
                Screen.Clubs.route -> ClubsScreen(
                    onClubClick = { clubId ->
                        navController.navigate(Screen.ClubDetail.createRoute(clubId))
                    }
                )
                Screen.Events.route -> EventsScreen(
                    onEventClick = { eventId ->
                        navController.navigate(Screen.EventDetail.createRoute(eventId))
                    },
                    onScanQR = {
                        navController.navigate(Screen.QrScanner.route)
                    }
                )
                Screen.Leaderboard.route -> LeaderboardScreen()
                Screen.Profile.route -> ProfileScreen(
                    onNavigateBack = { },
                    onLogout = onLogout
                )
            }
        }
    }
}
