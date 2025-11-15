-- UniClub Database Schema for Supabase (PostgreSQL)
-- Complete schema for university club management system

-- ============================================
-- 1. USERS & AUTHENTICATION
-- ============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(50) UNIQUE NOT NULL,
    batch_year INTEGER NOT NULL,
    department VARCHAR(100) NOT NULL,
    cgpa DECIMAL(3,2),
    phone VARCHAR(20),
    profile_photo_url TEXT,
    linkedin_url TEXT,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP,
    CHECK (cgpa >= 0.0 AND cgpa <= 10.0)
);

CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE university_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_name VARCHAR(255) NOT NULL,
    university_code VARCHAR(50) UNIQUE NOT NULL,
    email_domain VARCHAR(100) NOT NULL, -- e.g., @jnu.ac.in
    backend_url TEXT NOT NULL,
    logo_url TEXT,
    primary_color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. ROLES & PERMISSIONS
-- ============================================

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name VARCHAR(50) UNIQUE NOT NULL,
    role_level INTEGER NOT NULL, -- 1=SuperAdmin, 2=Admin/Chairperson, 3=Faculty, 4=Club Core, 5=Club Executive, 6=Member
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default roles
INSERT INTO roles (role_name, role_level, description) VALUES
('SuperAdmin', 1, 'University super administrator'),
('Admin', 2, 'SoE Technical/Non-Technical Committee'),
('Chairperson', 2, 'Event Committee Chairperson'),
('Faculty', 3, 'Faculty Coordinator'),
('Dean', 3, 'Dean for event approvals'),
('President', 4, 'Club President'),
('VicePresident', 4, 'Club Vice President'),
('Secretary', 4, 'Club Secretary'),
('Treasurer', 4, 'Club Treasurer'),
('SeniorCoreMentor', 4, 'Senior Core Team Mentor'),
('HeadExecutive', 5, 'Head of Executive Team'),
('Executive', 5, 'Club Executive'),
('SocialMediaHead', 5, 'Social Media Team Head'),
('OutreachHead', 5, 'Outreach Team Head'),
('DesignHead', 5, 'Design Team Head'),
('Member', 6, 'Regular Club Member');

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default permissions
INSERT INTO permissions (permission_name, description) VALUES
('manage_users', 'Add/remove/edit users'),
('manage_clubs', 'Create/edit/delete clubs'),
('approve_clubs', 'Approve new club proposals'),
('create_events', 'Create new events'),
('approve_events', 'Approve event proposals'),
('manage_finances', 'Manage club budgets and transactions'),
('manage_members', 'Add/remove club members'),
('create_announcements', 'Post announcements'),
('mark_attendance', 'Mark attendance for events'),
('view_analytics', 'Access analytics dashboard'),
('manage_roles', 'Assign/change user roles');

CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ============================================
-- 3. CLUBS
-- ============================================

CREATE TABLE clubs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_name VARCHAR(255) NOT NULL,
    club_code VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL, -- Technical/Non-Technical/Cultural/Sports
    description TEXT,
    logo_url TEXT,
    purpose TEXT,
    is_approved BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    established_date DATE,
    compliance_score INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (category IN ('Technical', 'Non-Technical', 'Cultural', 'Sports', 'Social'))
);

CREATE TABLE club_proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_name VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    purpose TEXT NOT NULL,
    proposed_by UUID REFERENCES users(id),
    mentor_id UUID REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending', -- pending/approved/rejected
    approved_by UUID REFERENCES users(id),
    approval_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IN ('pending', 'approved', 'rejected'))
);

CREATE TABLE club_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    is_core_team BOOLEAN DEFAULT FALSE,
    is_old_core BOOLEAN DEFAULT FALSE,
    academic_year VARCHAR(20), -- e.g., "2024-2025"
    UNIQUE(club_id, user_id, academic_year)
);

CREATE TABLE club_join_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending', -- pending/approved/rejected
    message TEXT,
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IN ('pending', 'approved', 'rejected')),
    UNIQUE(club_id, user_id)
);

CREATE TABLE faculty_coordinators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    designation VARCHAR(100),
    department VARCHAR(100),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(club_id, user_id)
);

-- ============================================
-- 4. EVENTS
-- ============================================

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    event_name VARCHAR(255) NOT NULL,
    event_type VARCHAR(50), -- Workshop/Seminar/Competition/Cultural/Sports
    description TEXT,
    venue VARCHAR(255),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    max_participants INTEGER,
    registration_deadline TIMESTAMP,
    event_status VARCHAR(20) DEFAULT 'draft', -- draft/pending_approval/approved/ongoing/completed/cancelled
    qr_code_data TEXT UNIQUE,
    banner_url TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (event_status IN ('draft', 'pending_approval', 'approved', 'ongoing', 'completed', 'cancelled', 'archived')),
    CHECK (end_time > start_time)
);

CREATE TABLE event_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    approver_type VARCHAR(20) NOT NULL, -- faculty/dean/chairperson
    approver_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending', -- pending/approved/rejected
    comments TEXT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (approver_type IN ('faculty', 'dean', 'chairperson')),
    CHECK (status IN ('pending', 'approved', 'rejected')),
    UNIQUE(event_id, approver_type, approver_id)
);

CREATE TABLE event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    registration_status VARCHAR(20) DEFAULT 'registered', -- registered/attended/cancelled
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (registration_status IN ('registered', 'attended', 'cancelled')),
    UNIQUE(event_id, user_id)
);

CREATE TABLE event_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    submitted_by UUID REFERENCES users(id),
    report_text TEXT NOT NULL,
    participants_count INTEGER,
    feedback_summary TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_approved BOOLEAN DEFAULT FALSE,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP
);

CREATE TABLE event_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    report_id UUID REFERENCES event_reports(id) ON DELETE CASCADE,
    media_type VARCHAR(20) NOT NULL, -- photo/video/document
    media_url TEXT NOT NULL,
    caption TEXT,
    uploaded_by UUID REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (media_type IN ('photo', 'video', 'document'))
);

-- ============================================
-- 5. ATTENDANCE
-- ============================================

CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    marked_by UUID REFERENCES users(id), -- NULL if self-scanned, otherwise organizer
    attendance_type VARCHAR(20) DEFAULT 'qr_scan', -- qr_scan/manual
    device_id VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    CHECK (attendance_type IN ('qr_scan', 'manual')),
    UNIQUE(event_id, user_id)
);

-- ============================================
-- 6. BUDGET & FINANCE
-- ============================================

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    transaction_type VARCHAR(20) NOT NULL, -- income/expense
    category VARCHAR(50), -- sponsorship/donation/event_cost/equipment/travel
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT,
    receipt_url TEXT,
    transaction_date DATE NOT NULL,
    academic_year VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending', -- pending/approved/rejected
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (transaction_type IN ('income', 'expense')),
    CHECK (status IN ('pending', 'approved', 'rejected')),
    CHECK (amount > 0)
);

CREATE TABLE club_budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    academic_year VARCHAR(20) NOT NULL,
    allocated_budget DECIMAL(10, 2) DEFAULT 0,
    current_balance DECIMAL(10, 2) DEFAULT 0,
    total_income DECIMAL(10, 2) DEFAULT 0,
    total_expense DECIMAL(10, 2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(club_id, academic_year)
);

-- ============================================
-- 7. ANNOUNCEMENTS
-- ============================================

CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    announcement_type VARCHAR(50), -- general/urgent/event/achievement
    target_audience VARCHAR(50) DEFAULT 'all', -- all/members/core_team
    is_pinned BOOLEAN DEFAULT FALSE,
    posted_by UUID REFERENCES users(id),
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    CHECK (announcement_type IN ('general', 'urgent', 'event', 'achievement')),
    CHECK (target_audience IN ('all', 'members', 'core_team'))
);

CREATE TABLE announcement_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    announcement_id UUID NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_type VARCHAR(50),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 8. MEETINGS
-- ============================================

CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_type VARCHAR(50) NOT NULL, -- president_chairperson/core_team/general
    club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
    meeting_title VARCHAR(255) NOT NULL,
    meeting_date TIMESTAMP NOT NULL,
    venue VARCHAR(255),
    agenda TEXT,
    minutes TEXT,
    organized_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (meeting_type IN ('president_chairperson', 'core_team', 'general', 'faculty'))
);

CREATE TABLE meeting_attendees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    attended BOOLEAN DEFAULT FALSE,
    marked_at TIMESTAMP,
    UNIQUE(meeting_id, user_id)
);

-- ============================================
-- 9. GAMIFICATION & LEADERBOARD
-- ============================================

CREATE TABLE user_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
    points INTEGER DEFAULT 0,
    activity_type VARCHAR(50), -- event_attendance/event_organization/volunteering/achievement
    activity_id UUID, -- Reference to event_id, announcement_id, etc.
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    academic_year VARCHAR(20),
    CHECK (activity_type IN ('event_attendance', 'event_organization', 'volunteering', 'achievement', 'registration'))
);

CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    club_id UUID REFERENCES clubs(id) ON DELETE CASCADE,
    achievement_title VARCHAR(255) NOT NULL,
    achievement_type VARCHAR(50), -- competition/award/certification/milestone
    description TEXT,
    date_achieved DATE,
    certificate_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (achievement_type IN ('competition', 'award', 'certification', 'milestone'))
);

-- ============================================
-- 10. NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL, -- event/announcement/approval/reminder
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    reference_id UUID, -- event_id, announcement_id, etc.
    reference_type VARCHAR(50), -- event/announcement/club/transaction
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (notification_type IN ('event', 'announcement', 'approval', 'reminder', 'achievement'))
);

CREATE TABLE fcm_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_token TEXT NOT NULL,
    device_type VARCHAR(20), -- android/ios
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, device_token)
);

-- ============================================
-- 11. AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50), -- user/club/event/transaction
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 12. VIEWS FOR ANALYTICS
-- ============================================

-- Club performance view
CREATE OR REPLACE VIEW club_performance AS
SELECT 
    c.id as club_id,
    c.club_name,
    c.category,
    COUNT(DISTINCT e.id) as total_events,
    COUNT(DISTINCT cm.user_id) as total_members,
    COALESCE(SUM(t.amount) FILTER (WHERE t.transaction_type = 'income'), 0) as total_income,
    COALESCE(SUM(t.amount) FILTER (WHERE t.transaction_type = 'expense'), 0) as total_expense,
    c.compliance_score,
    c.is_active
FROM clubs c
LEFT JOIN events e ON c.id = e.club_id AND e.event_status = 'completed'
LEFT JOIN club_members cm ON c.id = cm.club_id AND cm.left_at IS NULL
LEFT JOIN transactions t ON c.id = t.club_id AND t.status = 'approved'
GROUP BY c.id, c.club_name, c.category, c.compliance_score, c.is_active;

-- User leaderboard view with window function
CREATE OR REPLACE VIEW user_leaderboard AS
SELECT 
    u.id as user_id,
    u.full_name,
    u.roll_number,
    u.department,
    COALESCE(SUM(up.points), 0) as total_points,
    COUNT(DISTINCT a.id) as events_attended,
    COUNT(DISTINCT ach.id) as achievements_count,
    RANK() OVER (ORDER BY COALESCE(SUM(up.points), 0) DESC) as rank
FROM users u
LEFT JOIN user_points up ON u.id = up.user_id
LEFT JOIN attendance a ON u.id = a.user_id
LEFT JOIN achievements ach ON u.id = ach.user_id
WHERE u.is_active = TRUE
GROUP BY u.id, u.full_name, u.roll_number, u.department;

-- Event statistics view
CREATE OR REPLACE VIEW event_statistics AS
SELECT 
    e.id as event_id,
    e.event_name,
    e.club_id,
    c.club_name,
    e.event_type,
    e.event_status,
    COUNT(DISTINCT er.id) as total_registrations,
    COUNT(DISTINCT a.id) as total_attendance,
    CASE 
        WHEN COUNT(DISTINCT er.id) > 0 
        THEN ROUND((COUNT(DISTINCT a.id)::DECIMAL / COUNT(DISTINCT er.id)) * 100, 2)
        ELSE 0 
    END as attendance_percentage,
    e.start_time,
    e.end_time
FROM events e
JOIN clubs c ON e.club_id = c.id
LEFT JOIN event_registrations er ON e.id = er.event_id
LEFT JOIN attendance a ON e.id = a.event_id
GROUP BY e.id, e.event_name, e.club_id, c.club_name, e.event_type, e.event_status, e.start_time, e.end_time;

-- ============================================
-- 13. INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_roll_number ON users(roll_number);
CREATE INDEX idx_club_members_club_id ON club_members(club_id);
CREATE INDEX idx_club_members_user_id ON club_members(user_id);
CREATE INDEX idx_events_club_id ON events(club_id);
CREATE INDEX idx_events_status ON events(event_status);
CREATE INDEX idx_attendance_event_id ON attendance(event_id);
CREATE INDEX idx_attendance_user_id ON attendance(user_id);
CREATE INDEX idx_transactions_club_id ON transactions(club_id);
CREATE INDEX idx_announcements_club_id ON announcements(club_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_user_points_user_id ON user_points(user_id);

-- ============================================
-- 14. TRIGGERS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON clubs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update club budget on transaction approval
CREATE OR REPLACE FUNCTION update_club_budget()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
        INSERT INTO club_budgets (club_id, academic_year, current_balance, total_income, total_expense)
        VALUES (NEW.club_id, NEW.academic_year, 0, 0, 0)
        ON CONFLICT (club_id, academic_year) DO NOTHING;
        
        IF NEW.transaction_type = 'income' THEN
            UPDATE club_budgets 
            SET total_income = total_income + NEW.amount,
                current_balance = current_balance + NEW.amount
            WHERE club_id = NEW.club_id AND academic_year = NEW.academic_year;
        ELSE
            UPDATE club_budgets 
            SET total_expense = total_expense + NEW.amount,
                current_balance = current_balance - NEW.amount
            WHERE club_id = NEW.club_id AND academic_year = NEW.academic_year;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_club_budget
AFTER UPDATE ON transactions
FOR EACH ROW EXECUTE FUNCTION update_club_budget();

-- Flag inactive clubs (< 3 events per year)
CREATE OR REPLACE FUNCTION check_club_activity()
RETURNS void AS $$
BEGIN
    UPDATE clubs c
    SET compliance_score = (
        SELECT COUNT(*)
        FROM events e
        WHERE e.club_id = c.id 
        AND e.event_status = 'completed'
        AND e.start_time >= CURRENT_DATE - INTERVAL '1 year'
    );
    
    UPDATE clubs
    SET is_active = FALSE
    WHERE compliance_score < 3;
END;
$$ LANGUAGE plpgsql;

-- Prevent duplicate QR scans
CREATE OR REPLACE FUNCTION prevent_duplicate_attendance()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM attendance 
        WHERE event_id = NEW.event_id 
        AND user_id = NEW.user_id
    ) THEN
        RAISE EXCEPTION 'Attendance already marked for this event';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_duplicate_attendance
BEFORE INSERT ON attendance
FOR EACH ROW EXECUTE FUNCTION prevent_duplicate_attendance();

-- ============================================
-- 15. CONSTRAINTS
-- ============================================

-- Note: Cannot use CHECK constraints with subqueries in PostgreSQL
-- Use triggers or application logic to enforce pending report validation
