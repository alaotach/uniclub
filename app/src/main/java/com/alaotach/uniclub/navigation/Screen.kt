package com.alaotach.uniclub.navigation

sealed class Screen(val route: String) {
    object BackendSetup : Screen("backend_setup")
    object Login : Screen("login")
    object Register : Screen("register")
    object Home : Screen("home")
    object Clubs : Screen("clubs")
    object ClubDetail : Screen("club/{clubId}") {
        fun createRoute(clubId: String) = "club/$clubId"
    }
    object Events : Screen("events")
    object EventDetail : Screen("event/{eventId}") {
        fun createRoute(eventId: String) = "event/$eventId"
    }
    object Announcements : Screen("announcements")
    object Leaderboard : Screen("leaderboard")
    object Profile : Screen("profile")
    object QrScanner : Screen("qr_scanner")
    object Transactions : Screen("transactions/{clubId}/{clubName}") {
        fun createRoute(clubId: String, clubName: String) = "transactions/$clubId/$clubName"
    }
}
