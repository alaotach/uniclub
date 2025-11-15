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
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from '@mui/material'
import { format } from 'date-fns'
import { useSnackbar } from 'notistack'
import api from '../api/axios'

export default function ApprovalsPage() {
  const [clubProposals, setClubProposals] = useState([])
  const [eventApprovals, setEventApprovals] = useState([])
  const [transactionApprovals, setTransactionApprovals] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const [detailDialog, setDetailDialog] = useState(false)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    loadApprovals()
  }, [])

  const loadApprovals = async () => {
    try {
      const [clubsRes, eventsRes, transactionsRes] = await Promise.all([
        api.get('/admin/club-proposals'),
        api.get('/admin/event-approvals'),
        api.get('/admin/transaction-approvals'),
      ])
      setClubProposals(clubsRes.data.proposals)
      setEventApprovals(eventsRes.data.events)
      setTransactionApprovals(transactionsRes.data.transactions)
    } catch (err) {
      enqueueSnackbar('Failed to load approvals', { variant: 'error' })
    }
  }

  const handleApproveClub = async (proposalId) => {
    try {
      await api.post(`/admin/club-proposals/${proposalId}/approve`)
      enqueueSnackbar('Club proposal approved', { variant: 'success' })
      loadApprovals()
    } catch (err) {
      enqueueSnackbar('Failed to approve proposal', { variant: 'error' })
    }
  }

  const handleRejectClub = async (proposalId) => {
    const reason = prompt('Enter rejection reason:')
    if (!reason) return

    try {
      await api.post(`/admin/club-proposals/${proposalId}/reject`, { reason })
      enqueueSnackbar('Club proposal rejected', { variant: 'success' })
      loadApprovals()
    } catch (err) {
      enqueueSnackbar('Failed to reject proposal', { variant: 'error' })
    }
  }

  const handleApproveEvent = async (eventId, approvalType) => {
    try {
      await api.post(`/events/${eventId}/approve`, { approval_type: approvalType })
      enqueueSnackbar(`Event ${approvalType} approval granted`, { variant: 'success' })
      loadApprovals()
    } catch (err) {
      enqueueSnackbar('Failed to approve event', { variant: 'error' })
    }
  }

  const handleRejectEvent = async (eventId, approvalType) => {
    const reason = prompt('Enter rejection reason:')
    if (!reason) return

    try {
      await api.post(`/events/${eventId}/reject`, { approval_type: approvalType, reason })
      enqueueSnackbar('Event rejected', { variant: 'success' })
      loadApprovals()
    } catch (err) {
      enqueueSnackbar('Failed to reject event', { variant: 'error' })
    }
  }

  const handleApproveTransaction = async (transactionId) => {
    try {
      await api.post(`/transactions/${transactionId}/approve`)
      enqueueSnackbar('Transaction approved', { variant: 'success' })
      loadApprovals()
    } catch (err) {
      enqueueSnackbar('Failed to approve transaction', { variant: 'error' })
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Approvals & Requests
      </Typography>

      {/* Club Proposals */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Club Proposals ({clubProposals.length})
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Club Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Proposer</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {clubProposals.map((proposal) => (
                <TableRow key={proposal.proposal_id}>
                  <TableCell>{proposal.proposed_name}</TableCell>
                  <TableCell>
                    <Chip label={proposal.category} size="small" />
                  </TableCell>
                  <TableCell>{proposal.proposer_name}</TableCell>
                  <TableCell>{format(new Date(proposal.created_at), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      onClick={() => handleApproveClub(proposal.proposal_id)}
                      sx={{ mr: 1 }}
                    >
                      Approve
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      onClick={() => handleRejectClub(proposal.proposal_id)}
                    >
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Event Approvals */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Event Approvals ({eventApprovals.length})
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Event Name</TableCell>
                <TableCell>Club</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Faculty Approval</TableCell>
                <TableCell>Dean Approval</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {eventApprovals.map((event) => (
                <TableRow key={event.event_id}>
                  <TableCell>{event.event_name}</TableCell>
                  <TableCell>{event.club_name}</TableCell>
                  <TableCell>{format(new Date(event.start_time), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <Chip
                      label={event.faculty_approval_status}
                      color={event.faculty_approval_status === 'approved' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={event.dean_approval_status}
                      color={event.dean_approval_status === 'approved' ? 'success' : 'warning'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {event.faculty_approval_status === 'pending' && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={() => handleApproveEvent(event.event_id, 'faculty')}
                          sx={{ mr: 1 }}
                        >
                          Faculty Approve
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => handleRejectEvent(event.event_id, 'faculty')}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                    {event.faculty_approval_status === 'approved' && event.dean_approval_status === 'pending' && (
                      <>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={() => handleApproveEvent(event.event_id, 'dean')}
                          sx={{ mr: 1 }}
                        >
                          Dean Approve
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => handleRejectEvent(event.event_id, 'dean')}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Transaction Approvals */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Transaction Approvals ({transactionApprovals.length})
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Description</TableCell>
                <TableCell>Club</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactionApprovals.map((transaction) => (
                <TableRow key={transaction.transaction_id}>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.club_name}</TableCell>
                  <TableCell>
                    <Typography
                      color={transaction.transaction_type === 'credit' ? 'success.main' : 'error.main'}
                    >
                      {transaction.transaction_type === 'credit' ? '+' : '-'}₹{transaction.amount}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={transaction.transaction_type}
                      color={transaction.transaction_type === 'credit' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{format(new Date(transaction.transaction_date), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      onClick={() => handleApproveTransaction(transaction.transaction_id)}
                    >
                      Approve
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  )
}
