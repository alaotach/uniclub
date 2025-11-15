import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material'
import { format } from 'date-fns'
import { useSnackbar } from 'notistack'
import api from '../api/axios'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [budgetSummary, setBudgetSummary] = useState({
    totalCredit: 0,
    totalDebit: 0,
    balance: 0,
  })
  const [loading, setLoading] = useState(true)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    loadTransactions()
  }, [])

  const loadTransactions = async () => {
    try {
      const [transactionsRes, summaryRes] = await Promise.all([
        api.get('/admin/transactions'),
        api.get('/admin/budget-summary'),
      ])
      setTransactions(transactionsRes.data.transactions)
      setBudgetSummary(summaryRes.data.summary)
    } catch (err) {
      enqueueSnackbar('Failed to load transactions', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Typography>Loading transactions...</Typography>
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Transactions & Budget
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#4CAF50', color: 'white' }}>
            <CardContent>
              <Typography variant="h5">Total Credits</Typography>
              <Typography variant="h4">₹{budgetSummary.totalCredit}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#F44336', color: 'white' }}>
            <CardContent>
              <Typography variant="h5">Total Debits</Typography>
              <Typography variant="h4">₹{budgetSummary.totalDebit}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#2196F3', color: 'white' }}>
            <CardContent>
              <Typography variant="h5">Net Balance</Typography>
              <Typography variant="h4">₹{budgetSummary.balance}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Club</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Approved By</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.transaction_id}>
                <TableCell>
                  {format(new Date(transaction.transaction_date), 'MMM dd, yyyy')}
                </TableCell>
                <TableCell>{transaction.club_name}</TableCell>
                <TableCell>{transaction.description}</TableCell>
                <TableCell>
                  <Chip label={transaction.category} size="small" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={transaction.transaction_type}
                    color={transaction.transaction_type === 'credit' ? 'success' : 'error'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography
                    color={transaction.transaction_type === 'credit' ? 'success.main' : 'error.main'}
                    fontWeight="bold"
                  >
                    {transaction.transaction_type === 'credit' ? '+' : '-'}₹{transaction.amount}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={transaction.status}
                    color={transaction.status === 'approved' ? 'success' : transaction.status === 'pending' ? 'warning' : 'error'}
                    size="small"
                  />
                </TableCell>
                <TableCell>{transaction.approved_by_name || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
