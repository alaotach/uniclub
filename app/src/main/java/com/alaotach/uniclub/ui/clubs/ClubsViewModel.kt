package com.alaotach.uniclub.ui.clubs

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.Club
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ClubsUiState(
    val clubs: List<Club> = emptyList(),
    val isLoading: Boolean = false,
    val error: String? = null,
    val selectedCategory: String = "All"
)

@HiltViewModel
class ClubsViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ClubsUiState())
    val uiState: StateFlow<ClubsUiState> = _uiState.asStateFlow()

    init {
        loadClubs()
    }

    fun loadClubs(category: String? = null) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            
            val result = repository.getAllClubs(category)
            
            result.fold(
                onSuccess = { clubs ->
                    _uiState.value = _uiState.value.copy(
                        clubs = clubs,
                        isLoading = false,
                        selectedCategory = category ?: "All"
                    )
                },
                onFailure = { error ->
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        error = error.message ?: "Failed to load clubs"
                    )
                }
            )
        }
    }

    fun joinClub(clubId: String, message: String?) {
        viewModelScope.launch {
            val result = repository.joinClub(clubId, message)
            result.fold(
                onSuccess = {
                    // Show success message
                },
                onFailure = { error ->
                    _uiState.value = _uiState.value.copy(
                        error = error.message ?: "Failed to join club"
                    )
                }
            )
        }
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }
}
