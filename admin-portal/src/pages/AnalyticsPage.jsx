import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useSnackbar } from 'notistack'
import api from '../api/axios'

const COLORS = ['#6200EE', '#03DAC6', '#FF6F00', '#B00020', '#018786', '#6D4C41']

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('month')
  const [eventTurnout, setEventTurnout] = useState([])
  const [clubActivity, setClubActivity] = useState([])
  const [userEngagement, setUserEngagement] = useState([])
  const [budgetAnalysis, setBudgetAnalysis] = useState([])
  const [topParticipants, setTopParticipants] = useState([])
  const { enqueueSnackbar } = useSnackbar()

  useEffect(() => {
    loadAnalytics()
  }, [timeRange])

  const loadAnalytics = async () => {
    try {
      const [turnoutRes, activityRes, engagementRes, budgetRes, participantsRes] = await Promise.all([
        api.get(`/admin/analytics/event-turnout?range=${timeRange}`),
        api.get(`/admin/analytics/club-activity?range=${timeRange}`),
        api.get(`/admin/analytics/user-engagement?range=${timeRange}`),
        api.get(`/admin/analytics/budget?range=${timeRange}`),
        api.get(`/admin/analytics/top-participants`),
      ])

      setEventTurnout(turnoutRes.data.data)
      setClubActivity(activityRes.data.data)
      setUserEngagement(engagementRes.data.data)
      setBudgetAnalysis(budgetRes.data.data)
      setTopParticipants(participantsRes.data.data)
    } catch (err) {
      enqueueSnackbar('Failed to load analytics', { variant: 'error' })
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Analytics Dashboard</Typography>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Time Range</InputLabel>
          <Select
            value={timeRange}
            label="Time Range"
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <MenuItem value="week">Last Week</MenuItem>
            <MenuItem value="month">Last Month</MenuItem>
            <MenuItem value="quarter">Last Quarter</MenuItem>
            <MenuItem value="year">Last Year</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {/* Event Turnout Trend */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Event Turnout Trend
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={eventTurnout}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="registrations" stroke="#6200EE" fill="#6200EE" fillOpacity={0.3} />
                <Area type="monotone" dataKey="attendance" stroke="#03DAC6" fill="#03DAC6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Club Activity */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Club Activity (Events Organized)
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={clubActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="club_name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="event_count" fill="#6200EE" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* User Engagement */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              User Engagement (Active Users)
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userEngagement}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="active_users" stroke="#03DAC6" strokeWidth={2} />
                <Line type="monotone" dataKey="new_users" stroke="#FF6F00" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Budget Analysis */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Budget Distribution by Category
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={budgetAnalysis}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => `${entry.category}: ₹${entry.amount}`}
                >
                  {budgetAnalysis.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Top Participants */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Top Participants (Leaderboard)
            </Typography>
            <Grid container spacing={2}>
              {topParticipants.slice(0, 6).map((participant, index) => (
                <Grid item xs={12} sm={6} md={4} key={participant.user_id}>
                  <Card sx={{ bgcolor: index < 3 ? '#FFD700' : '#f5f5f5' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="h4">#{index + 1}</Typography>
                          <Typography variant="h6">{participant.full_name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {participant.department} - {participant.batch_year}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="h5" color="primary">
                            {participant.total_points}
                          </Typography>
                          <Typography variant="caption">points</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                        <Typography variant="caption">
                          Events: {participant.events_attended}
                        </Typography>
                        <Typography variant="caption">
                          Clubs: {participant.clubs_joined}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
