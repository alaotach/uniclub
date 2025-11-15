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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material'
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import api from '../api/axios'

export default function ClubsPage() {
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [editDialog, setEditDialog] = useState(false)
  const [selectedClub, setSelectedClub] = useState(null)
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    loadClubs()
  }, [])

  const loadClubs = async () => {
    try {
      const response = await api.get('/clubs')
      setClubs(response.data.clubs)
    } catch (err) {
      enqueueSnackbar('Failed to load clubs', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleEditClub = (club) => {
    setSelectedClub(club)
    setEditDialog(true)
  }

  const handleSaveClub = async () => {
    try {
      await api.put(`/clubs/${selectedClub.club_id}`, selectedClub)
      enqueueSnackbar('Club updated successfully', { variant: 'success' })
      loadClubs()
      setEditDialog(false)
    } catch (err) {
      enqueueSnackbar('Failed to update club', { variant: 'error' })
    }
  }

  const handleDeleteClub = async (clubId) => {
    if (!confirm('Are you sure you want to delete this club?')) return

    try {
      await api.delete(`/clubs/${clubId}`)
      enqueueSnackbar('Club deleted successfully', { variant: 'success' })
      loadClubs()
    } catch (err) {
      enqueueSnackbar('Failed to delete club', { variant: 'error' })
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      Technical: 'primary',
      'Non-Technical': 'secondary',
      Cultural: 'success',
      Sports: 'warning',
      Social: 'info',
    }
    return colors[category] || 'default'
  }

  if (loading) {
    return <Typography>Loading clubs...</Typography>
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Clubs Management</Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Add Club
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Members</TableCell>
              <TableCell>Budget</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clubs.map((club) => (
              <TableRow key={club.club_id}>
                <TableCell>{club.club_name}</TableCell>
                <TableCell>
                  <Chip
                    label={club.category}
                    color={getCategoryColor(club.category)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{club.member_count || 0}</TableCell>
                <TableCell>₹{club.budget || 0}</TableCell>
                <TableCell>
                  <Chip
                    label={club.is_active ? 'Active' : 'Inactive'}
                    color={club.is_active ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEditClub(club)} size="small">
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDeleteClub(club.club_id)} size="small" color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Club</DialogTitle>
        <DialogContent>
          {selectedClub && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                label="Club Name"
                value={selectedClub.club_name}
                onChange={(e) => setSelectedClub({ ...selectedClub, club_name: e.target.value })}
                fullWidth
              />
              <TextField
                label="Description"
                value={selectedClub.description || ''}
                onChange={(e) => setSelectedClub({ ...selectedClub, description: e.target.value })}
                multiline
                rows={3}
                fullWidth
              />
              <TextField
                label="Budget"
                type="number"
                value={selectedClub.budget || 0}
                onChange={(e) => setSelectedClub({ ...selectedClub, budget: parseFloat(e.target.value) })}
                fullWidth
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveClub} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
