package com.alaotach.uniclub.ui.qr

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class QrScannerUiState(
    val isScanning: Boolean = false,
    val scanResult: String? = null,
    val attendanceMarked: Boolean = false,
    val error: String? = null,
    val loading: Boolean = false
)

@HiltViewModel
class QrScannerViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(QrScannerUiState())
    val uiState: StateFlow<QrScannerUiState> = _uiState.asStateFlow()

    fun onQrCodeScanned(qrData: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                loading = true,
                error = null,
                scanResult = qrData
            )

            repository.markAttendanceWithQr(qrData).fold(
                onSuccess = {
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        attendanceMarked = true,
                        error = null
                    )
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to mark attendance"
                    )
                }
            )
        }
    }

    fun resetScanState() {
        _uiState.value = QrScannerUiState()
    }

    fun startScanning() {
        _uiState.value = _uiState.value.copy(isScanning = true)
    }

    fun stopScanning() {
        _uiState.value = _uiState.value.copy(isScanning = false)
    }
}
