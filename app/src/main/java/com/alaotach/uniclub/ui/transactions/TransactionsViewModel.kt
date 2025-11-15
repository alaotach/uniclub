package com.alaotach.uniclub.ui.transactions

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.alaotach.uniclub.data.model.Transaction
import com.alaotach.uniclub.data.repository.UniClubRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class TransactionsUiState(
    val transactions: List<Transaction> = emptyList(),
    val totalCredit: Double = 0.0,
    val totalDebit: Double = 0.0,
    val balance: Double = 0.0,
    val loading: Boolean = false,
    val error: String? = null,
    val selectedClubId: String? = null
)

@HiltViewModel
class TransactionsViewModel @Inject constructor(
    private val repository: UniClubRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(TransactionsUiState())
    val uiState: StateFlow<TransactionsUiState> = _uiState.asStateFlow()

    fun loadTransactions(clubId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                loading = true,
                selectedClubId = clubId
            )

            repository.getClubTransactions(clubId).fold(
                onSuccess = { transactions ->
                    val credit = transactions.filter { it.transactionType == "credit" }
                        .sumOf { it.amount }
                    val debit = transactions.filter { it.transactionType == "debit" }
                        .sumOf { it.amount }

                    _uiState.value = _uiState.value.copy(
                        transactions = transactions,
                        totalCredit = credit,
                        totalDebit = debit,
                        balance = credit - debit,
                        loading = false,
                        error = null
                    )
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to load transactions"
                    )
                }
            )
        }
    }

    fun createTransaction(
        clubId: String,
        amount: Double,
        type: String,
        category: String,
        description: String
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(loading = true)

            repository.createTransaction(clubId, amount, type, category, description).fold(
                onSuccess = {
                    loadTransactions(clubId)
                },
                onFailure = { throwable ->
                    _uiState.value = _uiState.value.copy(
                        loading = false,
                        error = throwable.message ?: "Failed to create transaction"
                    )
                }
            )
        }
    }
}
