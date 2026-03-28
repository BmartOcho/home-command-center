-- ============================================
-- Home Command Center Database Schema
-- ============================================

-- Create enum types
CREATE TYPE project_status AS ENUM ('pending', 'approved', 'scheduled', 'in_progress', 'completed', 'cancelled');
CREATE TYPE user_role AS ENUM ('admin', 'user');

-- Users Table (simple shared PIN access)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  role user_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Project Manager - Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status project_status NOT NULL DEFAULT 'pending',
  scope VARCHAR(255), -- e.g., "kitchen renovation", "fix porch"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  estimated_cost DECIMAL(10, 2),
  approved_by UUID REFERENCES users(id),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_dates CHECK (end_date >= start_date),
  CONSTRAINT no_overlap CHECK (true) -- validated in application
);

-- Projects Audit Trail
CREATE TABLE project_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  action VARCHAR(50) NOT NULL, -- 'created', 'approved', 'scheduled', 'rejected', 'updated'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Costco Submission Form
CREATE TABLE costco_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submitted_by UUID NOT NULL REFERENCES users(id),
  items JSONB NOT NULL, -- Array of {item: string, quantity: number, notes: string}
  total_items INT NOT NULL,
  notes TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Costco Item History (for suggestions)
CREATE TABLE costco_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name VARCHAR(255) NOT NULL UNIQUE,
  frequency INT DEFAULT 1, -- times submitted
  last_submitted TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PT Reminders & Tracker
CREATE TABLE pt_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  exercise_name VARCHAR(255) NOT NULL,
  description TEXT,
  frequency VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'twice_weekly', etc.
  sets INT,
  reps INT,
  notes TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PT Sessions Log
CREATE TABLE pt_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reminder_id UUID NOT NULL REFERENCES pt_reminders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  session_date DATE NOT NULL,
  completed BOOLEAN DEFAULT false,
  notes TEXT,
  duration_minutes INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Email Log
CREATE TABLE email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  email_type VARCHAR(50) NOT NULL, -- 'project_approval', 'costco_reminder', 'pt_reminder'
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'sent', -- 'sent', 'failed', 'bounced'
  error_message TEXT
);

-- Indexes for performance
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_start_date ON projects(start_date);
CREATE INDEX idx_projects_end_date ON projects(end_date);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_costco_submissions_submitted_by ON costco_submissions(submitted_by);
CREATE INDEX idx_costco_submissions_submitted_at ON costco_submissions(submitted_at);
CREATE INDEX idx_pt_reminders_user_id ON pt_reminders(user_id);
CREATE INDEX idx_pt_reminders_active ON pt_reminders(active);
CREATE INDEX idx_pt_sessions_reminder_id ON pt_sessions(reminder_id);
CREATE INDEX idx_pt_sessions_session_date ON pt_sessions(session_date);
CREATE INDEX idx_email_logs_sent_at ON email_logs(sent_at);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE costco_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pt_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE pt_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Policies allow all authenticated users (PIN-based) to access all data
CREATE POLICY "Users can view all projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Users can insert projects" ON projects FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update projects" ON projects FOR UPDATE USING (true);

CREATE POLICY "Users can view all costco submissions" ON costco_submissions FOR SELECT USING (true);
CREATE POLICY "Users can insert costco submissions" ON costco_submissions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update own costco submissions" ON costco_submissions FOR UPDATE USING (submitted_by = auth.uid());

CREATE POLICY "Users can view all pt reminders" ON pt_reminders FOR SELECT USING (true);
CREATE POLICY "Users can insert pt reminders" ON pt_reminders FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update own pt reminders" ON pt_reminders FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can view all pt sessions" ON pt_sessions FOR SELECT USING (true);
CREATE POLICY "Users can insert pt sessions" ON pt_sessions FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can update own pt sessions" ON pt_sessions FOR UPDATE USING (user_id = auth.uid());

-- Seed data (optional - remove after initial setup)
INSERT INTO users (name, email, role) VALUES
  ('Benjamin', 'benjamin@home.local', 'admin'),
  ('Wife', 'wife@home.local', 'user'),
  ('Father-in-law', 'fil@home.local', 'user')
ON CONFLICT DO NOTHING;
