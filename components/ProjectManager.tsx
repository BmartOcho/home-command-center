import React, { useState, useEffect } from 'react';
import { getAuthFromStorage } from '@/lib/auth';
import { downloadICS, generateICS } from '@/lib/calendar';

interface Project {
  id: string;
  title: string;
  description?: string;
  scope?: string;
  status: 'pending' | 'approved' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  start_date: string;
  end_date: string;
  estimated_cost?: number;
  created_by: string;
  created_at: string;
}

export const ProjectManager: React.FC = () => {
  const { userId } = getAuthFromStorage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scope: '',
    startDate: '',
    endDate: '',
    estimatedCost: '',
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      if (data.success) {
        setProjects(data.data || []);
      }
    } catch (err) {
      setError('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setError('End date must be after start date');
      return;
    }

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          scope: formData.scope,
          startDate: formData.startDate,
          endDate: formData.endDate,
          estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : null,
          createdBy: userId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to create project');
        return;
      }

      setSuccess('Project created successfully');
      setFormData({ title: '', description: '', scope: '', startDate: '', endDate: '', estimatedCost: '' });
      setShowForm(false);
      await fetchProjects();
    } catch (err) {
      setError('Failed to create project');
    }
  };

  const handleApprove = async (projectId: string, status: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          approvedBy: userId,
        }),
      });

      if (response.ok) {
        setSuccess(`Project ${status}`);
        await fetchProjects();
      } else {
        setError('Failed to update project');
      }
    } catch (err) {
      setError('Failed to update project');
    }
  };

  const downloadProjectsCalendar = () => {
    const events = projects
      .filter((p) => p.status !== 'cancelled' && p.status !== 'pending')
      .map((p) => ({
        title: p.title,
        description: `${p.scope || 'Project'} - Status: ${p.status}`,
        startDate: p.start_date,
        endDate: p.end_date,
      }));

    const icsContent = generateICS(events);
    downloadICS(icsContent, 'home-projects.ics');
    setSuccess('Calendar downloaded!');
  };

  if (loading) {
    return <div className="text-center py-8">Loading projects...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Project Manager</h2>
        <div className="flex gap-4">
          <button
            onClick={downloadProjectsCalendar}
            className="btn btn-secondary"
            disabled={projects.length === 0}
          >
            📅 Download Calendar
          </button>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'Cancel' : '+ New Project'}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{success}</div>}

      {showForm && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Scope</label>
                <input
                  type="text"
                  value={formData.scope}
                  onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                  placeholder="e.g., Kitchen Renovation"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Start Date *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">End Date *</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Est. Cost ($)</label>
                <input
                  type="number"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                  step="0.01"
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success w-full">
              Create Project
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Projects ({projects.length})</h3>

        {projects.length === 0 ? (
          <div className="card text-center text-gray-500">No projects yet. Create one to get started!</div>
        ) : (
          projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onApprove={handleApprove}
            />
          ))
        )}
      </div>
    </div>
  );
};

interface ProjectCardProps {
  project: Project;
  onApprove: (id: string, status: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onApprove }) => {
  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    approved: 'bg-green-50 border-green-200 text-green-700',
    scheduled: 'bg-blue-50 border-blue-200 text-blue-700',
    in_progress: 'bg-purple-50 border-purple-200 text-purple-700',
    completed: 'bg-gray-50 border-gray-200 text-gray-700',
    cancelled: 'bg-red-50 border-red-200 text-red-700',
  };

  return (
    <div className={`card border ${statusColors[project.status]}`}>
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-lg font-semibold">{project.title}</h4>
        <span className="text-xs font-medium uppercase px-2 py-1 bg-white rounded">
          {project.status}
        </span>
      </div>

      {project.description && <p className="text-sm mb-2">{project.description}</p>}

      <div className="grid grid-cols-2 gap-2 text-sm mb-3">
        <div>
          <span className="font-medium">Scope:</span> {project.scope || 'N/A'}
        </div>
        <div>
          <span className="font-medium">Duration:</span> {project.start_date} → {project.end_date}
        </div>
        {project.estimated_cost && (
          <div>
            <span className="font-medium">Estimated Cost:</span> ${project.estimated_cost.toFixed(2)}
          </div>
        )}
      </div>

      {project.status === 'pending' && (
        <div className="flex gap-2">
          <button
            onClick={() => onApprove(project.id, 'approved')}
            className="btn btn-success flex-1"
          >
            ✓ Approve
          </button>
          <button
            onClick={() => onApprove(project.id, 'cancelled')}
            className="btn btn-danger flex-1"
          >
            ✗ Reject
          </button>
        </div>
      )}
    </div>
  );
};
