# UniClub Backend API

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Run the server:
```bash
# Development
npm run dev

# Production
npm start
```

## Environment Variables

Required variables in `.env`:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_KEY` - Supabase service role key
- `JWT_SECRET` - Secret for JWT signing
- `SMTP_*` - Email configuration
- `UNIVERSITY_NAME` - Your university name
- `EMAIL_DOMAIN` - Allowed email domain (e.g., jnu.ac.in)

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `GET /auth/profile` - Get user profile
- `PUT /auth/profile` - Update profile
- `POST /auth/request-password-reset` - Request password reset
- `POST /auth/reset-password` - Reset password
- `GET /auth/verify-email/:token` - Verify email

### Clubs
- `GET /clubs` - Get all clubs
- `GET /clubs/:id` - Get club by ID
- `POST /clubs/proposals` - Create club proposal
- `POST /clubs/:clubId/join` - Request to join club
- `GET /clubs/:clubId/join-requests` - Get join requests
- `PUT /clubs/:clubId/join-requests/:requestId` - Approve/reject join request
- `PUT /clubs/:clubId/members/:userId/role` - Update member role
- `DELETE /clubs/:clubId/members/:userId` - Remove member

### Events
- `GET /events` - Get all events
- `GET /events/:id` - Get event by ID
- `POST /events` - Create event
- `POST /events/:eventId/submit-approval` - Submit for approval
- `PUT /events/approvals/:approvalId` - Approve/reject event
- `POST /events/:eventId/register` - Register for event
- `POST /events/:eventId/report` - Submit event report

### Attendance
- `POST /attendance/qr-scan` - Mark attendance via QR
- `POST /attendance/events/:eventId/manual` - Mark manual attendance
- `GET /attendance/events/:eventId` - Get event attendance
- `GET /attendance/users/:userId?` - Get user attendance

### Transactions
- `POST /transactions` - Create transaction
- `PUT /transactions/:transactionId/approve` - Approve transaction
- `GET /transactions/clubs/:clubId` - Get club transactions
- `GET /transactions/clubs/:clubId/budget` - Get club budget

### Announcements
- `GET /announcements` - Get announcements
- `GET /announcements/:id` - Get announcement by ID
- `POST /announcements` - Create announcement
- `DELETE /announcements/:id` - Delete announcement

### Leaderboard
- `GET /leaderboard/users` - Get user leaderboard
- `GET /leaderboard/users/:userId/points` - Get user points
- `GET /leaderboard/clubs` - Get club leaderboard

### Admin
- `GET /admin/users` - Get all users
- `GET /admin/proposals` - Get pending proposals
- `PUT /admin/proposals/:proposalId` - Approve club proposal
- `GET /admin/analytics` - Get analytics dashboard

## Testing

```bash
npm test
```

## Deployment

1. Set up production environment variables
2. Configure database
3. Deploy to your hosting platform (Heroku, Railway, etc.)
4. Set up SSL certificate
5. Configure domain and CORS

## Logs

Logs are stored in `logs/` directory:
- `error.log` - Error logs
- `combined.log` - All logs

## Support

For issues, contact: support@uniclub.com
