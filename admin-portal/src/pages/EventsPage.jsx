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
} from '@mui/material'
import { format } from 'date-fns'
import { useSnackbar } from 'notistack'
import api from '../api/axios'

export default function EventsPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    loadEvents()
  }, [])

  const loadEvents = async () => {
    try {
      const response = await api.get('/events')
      setEvents(response.data.events)
    } catch (err) {
      enqueueSnackbar('Failed to load events', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      upcoming: 'primary',
      ongoing: 'success',
      completed: 'default',
      cancelled: 'error',
    }
    return colors[status] || 'default'
  }

  if (loading) {
    return <Typography>Loading events...</Typography>
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Events Management
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Event Name</TableCell>
              <TableCell>Club</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Start Time</TableCell>
              <TableCell>Venue</TableCell>
              <TableCell>Registrations</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Approvals</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events.map((event) => (
              <TableRow key={event.event_id}>
                <TableCell>{event.event_name}</TableCell>
                <TableCell>{event.club_name}</TableCell>
                <TableCell>
                  <Chip label={event.event_type} size="small" />
                </TableCell>
                <TableCell>
                  {format(new Date(event.start_time), 'MMM dd, yyyy HH:mm')}
                </TableCell>
                <TableCell>{event.venue}</TableCell>
                <TableCell>
                  {event.registration_count || 0} / {event.max_participants || '∞'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={event.status}
                    color={getStatusColor(event.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Chip
                      label={`F: ${event.faculty_approval_status?.substring(0, 1).toUpperCase()}`}
                      color={event.faculty_approval_status === 'approved' ? 'success' : 'default'}
                      size="small"
                    />
                    <Chip
                      label={`D: ${event.dean_approval_status?.substring(0, 1).toUpperCase()}`}
                      color={event.dean_approval_status === 'approved' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
