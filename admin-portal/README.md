# UniClub Admin Portal

Self-hosted web-based admin portal for managing university club ecosystem.

## Features

- **Dashboard**: Overview of system statistics with charts and analytics
- **Club Management**: View, edit, and manage all clubs
- **Event Management**: Monitor events and their approval status
- **User Management**: Search and manage registered users
- **Approval System**: 
  - Club proposal approvals/rejections
  - Event approvals (faculty + dean workflow)
  - Transaction approvals
- **Transaction Management**: Monitor budgets and financial transactions
- **Analytics Dashboard**:
  - Event turnout trends
  - Club activity metrics
  - User engagement analytics
  - Budget distribution analysis
  - Top participants leaderboard

## Tech Stack

- **Frontend**: React 18 with Vite
- **UI Library**: Material-UI (MUI) v5
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Notifications**: Notistack
- **Date Handling**: date-fns

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Backend server running on `http://localhost:3000` (or custom URL)

### Installation

1. Navigate to the admin portal directory:
```bash
cd admin-portal
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

The portal will be available at `http://localhost:3001`

### Production Build

```bash
npm run build
npm run preview
```

## Configuration

The portal allows configuring the backend URL dynamically on the login page. Default is `http://localhost:3000`.

For universities hosting their own backend, admins can set the custom backend URL before logging in.

## Admin Access

Only users with `is_admin = true` in the database can access the admin portal.

To create an admin user:
```sql
UPDATE users SET is_admin = true WHERE email = 'admin@university.edu';
```

## Available Routes

- `/dashboard` - Main dashboard with statistics
- `/clubs` - Club management
- `/events` - Event monitoring
- `/users` - User management
- `/approvals` - Approval workflows
- `/transactions` - Budget and transactions
- `/analytics` - Advanced analytics

## Self-Hosting

### Docker Deployment (Recommended)

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
RUN npm install -g serve
EXPOSE 3001
CMD ["serve", "-s", "dist", "-l", "3001"]
```

Build and run:
```bash
docker build -t uniclub-admin .
docker run -p 3001:3001 uniclub-admin
```

### Nginx Deployment

1. Build the project:
```bash
npm run build
```

2. Copy `dist` folder to your server

3. Configure Nginx:
```nginx
server {
    listen 80;
    server_name admin.youruniversity.edu;

    root /var/www/uniclub-admin/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. Restart Nginx:
```bash
sudo systemctl restart nginx
```

## Development

### Project Structure

```
admin-portal/
├── src/
│   ├── api/
│   │   └── axios.js          # API client configuration
│   ├── pages/
│   │   ├── LoginPage.jsx     # Login with backend URL config
│   │   ├── DashboardPage.jsx # Main dashboard
│   │   ├── ClubsPage.jsx     # Club management
│   │   ├── EventsPage.jsx    # Event monitoring
│   │   ├── UsersPage.jsx     # User management
│   │   ├── ApprovalsPage.jsx # Approval workflows
│   │   ├── TransactionsPage.jsx # Budget management
│   │   └── AnalyticsPage.jsx # Advanced analytics
│   ├── App.jsx               # Main app with routing
│   ├── main.jsx              # Entry point
│   └── index.css             # Global styles
├── index.html
├── package.json
└── vite.config.js
```

### Adding New Features

1. Create new page component in `src/pages/`
2. Add route in `App.jsx`
3. Add menu item in sidebar navigation
4. Create corresponding API endpoints in backend

## Security Considerations

- All API requests include JWT token in Authorization header
- Automatic redirect to login on 401 responses
- Admin role verification on backend
- HTTPS recommended for production
- CORS configuration on backend

## License

Part of the UniClub university club management system.
