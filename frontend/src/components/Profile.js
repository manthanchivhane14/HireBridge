import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { profileService, resumeService, projectService } from '../services/api';
import { toast } from 'react-toastify';
import {
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaTools, FaBriefcase, FaGraduationCap, FaEdit, FaTimes, FaSave,
  FaFilePdf, FaUpload, FaRocket, FaPlus, FaTrash, FaMoon, FaSun, FaCamera,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './Profile.css';

const EMPTY_FORM = {
  firstName: '', lastName: '', phone: '', location: '',
  skills: '', experienceYears: '', education: '', about: ''
};

const EMPTY_EDUCATION = {
  level: '10th',
  institute: '',
  field: '',
  startYear: '',
  passOutYear: '',
  score: ''
};

const EMPTY_EXPERIENCE = {
  company: '',
  role: '',
  startYear: '',
  endYear: '',
  description: ''
};

function Profile() {
  const { user: authUser } = useAuth();
  const [profile, setProfile]               = useState(null);
  const [completion, setCompletion]         = useState(0);
  const [editing, setEditing]               = useState(false);
  const [form, setForm]                     = useState(EMPTY_FORM);
  const [saving, setSaving]                 = useState(false);
  const [resumeBlobUrl, setResumeBlobUrl]   = useState(null);
  const [projects, setProjects]             = useState([]);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showImageModal, setShowImageModal]     = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [newProject, setNewProject]         = useState({ title: '', description: '', techStack: '' });
  const [educationList, setEducationList]   = useState([]);
  const [newEducation, setNewEducation]     = useState(EMPTY_EDUCATION);
  const [editingEducationIndex, setEditingEducationIndex] = useState(null);
  const [experienceList, setExperienceList] = useState([]);
  const [newExperience, setNewExperience]   = useState(EMPTY_EXPERIENCE);
  const [editingExperienceIndex, setEditingExperienceIndex] = useState(null);
  const blobUrlRef    = useRef(null);
  const photoInputRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    fetchProfile();
    projectService.getProjects()
      .then(res => setProjects(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    return () => { if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current); };
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await profileService.getProfile();
      const p = res.data.profile;
      setProfile(p);
      setCompletion(res.data.profileCompletion || 0);
      setForm({
        firstName:       p.firstName       || '',
        lastName:        p.lastName        || '',
        phone:           p.phone           || '',
        location:        p.location        || '',
        skills:          p.skills          || '',
        experienceYears: p.experienceYears ?? '',
        education:       p.education       || '',
        about:           p.about           || '',
      });
      if (p.education) {
        try {
          const parsed = JSON.parse(p.education);
          if (Array.isArray(parsed)) {
            setEducationList(parsed);
          } else {
            setEducationList([]);
          }
        } catch {
          setEducationList([]);
        }
      }
      if (p.id) {
        const storedExp = localStorage.getItem(`experience_${p.id}`);
        if (storedExp) {
          try {
            const parsed = JSON.parse(storedExp);
            if (Array.isArray(parsed)) {
              setExperienceList(parsed);
            }
          } catch {
            setExperienceList([]);
          }
        }
      }
      if (p.resumePath) loadResumeBlobUrl();
    } catch {
      toast.error('Failed to load profile.');
    }
  };

  const loadResumeBlobUrl = async () => {
    try {
      const blob = await resumeService.fetchResumeBlob();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      setResumeBlobUrl(url);
    } catch {
      console.warn('Could not load resume preview.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const educationValue = educationList.length > 0 
        ? JSON.stringify(educationList)
        : form.education || null;
      if (experienceList.length > 0) {
        localStorage.setItem(`experience_${profile.id}`, JSON.stringify(experienceList));
      }
      const payload = {
        firstName:       form.firstName       || null,
        lastName:        form.lastName        || null,
        phone:           form.phone           || null,
        location:        form.location        || null,
        skills:          form.skills          || null,
        experienceYears: form.experienceYears !== '' ? Number(form.experienceYears) : null,
        education:       educationValue,
        about:           form.about           || null,
      };
      const res = await profileService.updateProfile(payload);
      const updated    = res.data.profile    ?? res.data;
      const completion = res.data.profileCompletion ?? 0;
      setProfile(updated);
      setCompletion(completion);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      console.error('Profile save error:', err);
      toast.error(err?.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddProject = () => {
    if (!newProject.title.trim()) { toast.error('Title is required.'); return; }
    projectService.addProject(newProject)
      .then(() => {
        setShowProjectModal(false);
        setNewProject({ title: '', description: '', techStack: '' });
        return projectService.getProjects();
      })
      .then(res => setProjects(res.data))
      .catch(err => console.error(err));
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this project?')) return;
    projectService.deleteProject(id)
      .then(() => projectService.getProjects())
      .then(res => setProjects(res.data))
      .catch(err => console.error(err));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file.'); return; }
    const formData = new FormData();
    formData.append('file', file);
    profileService.uploadProfilePhoto(formData)
      .then(() => { toast.success('Photo updated!'); fetchProfile(); })
      .catch(() => toast.error('Photo upload failed.'));
  };

  const handleAddEducation = () => {
    if (!newEducation.institute.trim()) { toast.error('Institute name is required.'); return; }
    if (!newEducation.startYear.trim()) { toast.error('Start year is required.'); return; }
    if (!newEducation.passOutYear.trim()) { toast.error('Pass out year is required.'); return; }
    const startYearNum = parseInt(newEducation.startYear);
    const passOutYearNum = parseInt(newEducation.passOutYear);
    if (isNaN(startYearNum) || newEducation.startYear.length !== 4) { toast.error('Start year must be a valid 4-digit year.'); return; }
    if (isNaN(passOutYearNum) || newEducation.passOutYear.length !== 4) { toast.error('Pass out year must be a valid 4-digit year.'); return; }
    if (startYearNum > passOutYearNum) { toast.error('Invalid year range: Start year must be before or equal to pass out year.'); return; }
    if (editingEducationIndex !== null) {
      const updated = [...educationList];
      updated[editingEducationIndex] = { ...newEducation };
      setEducationList(updated);
      setEditingEducationIndex(null);
    } else {
      setEducationList([...educationList, { ...newEducation }]);
    }
    setNewEducation(EMPTY_EDUCATION);
    setShowEducationModal(false);
  };

  const handleEditEducation = (index) => {
    setNewEducation({ ...educationList[index] });
    setEditingEducationIndex(index);
    setShowEducationModal(true);
  };

  const handleDeleteEducation = (index) => {
    if (!window.confirm('Delete this education entry?')) return;
    const updated = educationList.filter((_, i) => i !== index);
    setEducationList(updated);
  };

  const closeEducationModal = () => {
    setShowEducationModal(false);
    setNewEducation(EMPTY_EDUCATION);
    setEditingEducationIndex(null);
  };

  const handleAddExperience = () => {
    if (!newExperience.company.trim()) { toast.error('Company name is required.'); return; }
    if (!newExperience.role.trim()) { toast.error('Role/Position is required.'); return; }
    if (!newExperience.startYear.trim()) { toast.error('Start year is required.'); return; }
    if (editingExperienceIndex !== null) {
      const updated = [...experienceList];
      updated[editingExperienceIndex] = { ...newExperience };
      setExperienceList(updated);
      setEditingExperienceIndex(null);
    } else {
      setExperienceList([...experienceList, { ...newExperience }]);
    }
    const updatedList = editingExperienceIndex !== null
      ? experienceList.map((exp, i) => i === editingExperienceIndex ? { ...newExperience } : exp)
      : [...experienceList, { ...newExperience }];
    if (profile?.id) {
      localStorage.setItem(`experience_${profile.id}`, JSON.stringify(updatedList));
    }
    setNewExperience(EMPTY_EXPERIENCE);
    setShowExperienceModal(false);
  };

  const handleEditExperience = (index) => {
    setNewExperience({ ...experienceList[index] });
    setEditingExperienceIndex(index);
    setShowExperienceModal(true);
  };

  const handleDeleteExperience = (index) => {
    if (!window.confirm('Delete this experience entry?')) return;
    const updated = experienceList.filter((_, i) => i !== index);
    setExperienceList(updated);
    if (profile?.id) {
      if (updated.length > 0) {
        localStorage.setItem(`experience_${profile.id}`, JSON.stringify(updated));
      } else {
        localStorage.removeItem(`experience_${profile.id}`);
      }
    }
  };

  const closeExperienceModal = () => {
    setShowExperienceModal(false);
    setNewExperience(EMPTY_EXPERIENCE);
    setEditingExperienceIndex(null);
  };

  const field = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const displayName = profile
    ? (profile.firstName || profile.lastName)
        ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
        : profile.fullName || authUser?.email
    : authUser?.email;

  const initials = displayName
    ? displayName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const skillList = profile?.skills
    ? profile.skills.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  if (!profile) return (
    <div className="profile-loading">
      <div className="profile-loading-spinner" />
      <p>Loading profile...</p>
    </div>
  );

  return (
    <div className="profile-page">

      {/* Hero Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-banner" />
        <div className="profile-hero-body">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar" onClick={() => photoInputRef.current.click()} title="Change photo">
              {profile.profileImage
                ? <img src={`http://localhost:8080/${profile.profileImage}`} alt="Profile" className="profile-avatar-img" onClick={() => setShowImageModal(true)} style={{ cursor: "zoom-in" }} />
                : initials}
              <div className="profile-avatar-overlay"><FaCamera /></div>
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoUpload}
            />
          </div>
          <div className="profile-hero-actions">
            <button className="pf-btn pf-theme-toggle" onClick={toggleTheme} title="Toggle theme">
              {theme === 'light' ? <><FaMoon /> Dark</> : <><FaSun /> Light</>}
            </button>
            <button className="pf-btn pf-btn-primary" onClick={() => setEditing(true)}>
              <FaEdit /> Edit Profile
            </button>
          </div>
        </div>
        <div className="profile-hero-info">
          <h1 className="profile-name">{displayName}</h1>
          <span className="profile-role-badge">{profile.role}</span>
          <div className="profile-meta-row">
            {profile.email    && <span><FaEnvelope /> {profile.email}</span>}
            {profile.phone    && <span><FaPhone /> {profile.phone}</span>}
            {profile.location && <span><FaMapMarkerAlt /> {profile.location}</span>}
          </div>
          <div className="completion-wrap">
            <div className="completion-header">
              <span className="completion-label">Profile Completion</span>
              <span className="completion-pct">{completion}%</span>
            </div>
            <div className="completion-milestones">
              {[25, 50, 75, 100].map(m => (
                <span
                  key={m}
                  className={`milestone ${completion >= m ? 'reached' : ''}`}
                  style={{ left: `${m}%` }}
                />
              ))}
              <div className="progress-track">
                <div
                  className="progress-fill progress-fill--gradient"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
            {completion < 100 && profile && (() => {
              const FIELDS = ['firstName','lastName','phone','location','skills','experienceYears','education','about','resumePath'];
              const LABELS = { firstName:'First name', lastName:'Last name', phone:'Phone', location:'Location', skills:'Skills', experienceYears:'Experience', education:'Education', about:'About me', resumePath:'Resume' };
              const missing = FIELDS.filter(f => { const v = profile[f]; return v === null || v === undefined || String(v).trim() === ''; });
              return missing.length > 0 ? (
                <p className="completion-hint">
                  Add:{' '}
                  {missing.slice(0, 3).map((f, i) => (
                    <span key={f} className="completion-missing">
                      {LABELS[f]}{i < Math.min(missing.length, 3) - 1 ? ', ' : ''}
                    </span>
                  ))}
                  {missing.length > 3 && <span className="completion-missing"> +{missing.length - 3} more</span>}
                </p>
              ) : null;
            })()}
            {completion === 100 && <p className="completion-done">Profile complete!</p>}
          </div>
        </div>
      </div>

      {/* ── Profile Summary ── */}
      <div className="pf-summary-card">
        <div className="pf-summary-header">
          <div className="pf-summary-title-row">
            <span className="pf-summary-icon-wrap"><FaUser /></span>
            <h2 className="pf-summary-title">Profile Summary</h2>
          </div>
          <button
            className="pf-btn pf-btn-primary pf-btn-sm"
            onClick={() => setEditing(true)}
            aria-label="Edit profile summary"
          >
            <FaEdit /> {profile.about ? 'Edit' : 'Add Summary'}
          </button>
        </div>

        {profile.about ? (
          <p className="pf-summary-text">{profile.about}</p>
        ) : (
          <div className="pf-summary-empty">
            <span className="pf-summary-empty-icon">✍️</span>
            <p>Add a short profile summary to introduce yourself to recruiters.</p>
            <button className="pf-summary-add-btn" onClick={() => setEditing(true)}>
              + Write your summary
            </button>
          </div>
        )}
      </div>

      {/* Two-column grid */}
      <div className="pf-grid">
        <div className="pf-card">
          <div className="pf-card-header"><FaTools className="pf-icon" /><h3>Skills</h3></div>
          {skillList.length > 0 ? (
            <div className="pf-skill-tags">
              {skillList.map((s, i) => <span key={i} className="pf-skill-tag">{s}</span>)}
            </div>
          ) : <p className="pf-empty">No skills added yet.</p>}
        </div>

        <div className="pf-card">
          <div className="pf-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaBriefcase className="pf-icon" /><h3>Experience</h3>
            </div>
            <button className="pf-btn pf-btn-primary pf-btn-sm" onClick={() => setShowExperienceModal(true)}>
              <FaPlus /> Add Experience
            </button>
          </div>
          {profile.experienceYears != null && (
            <div className="pf-exp-summary">
              <div className="pf-exp-icon"><FaBriefcase /></div>
              <div className="pf-exp-text">
                <span className="pf-exp-years">{profile.experienceYears} yr{profile.experienceYears !== 1 ? 's' : ''}</span>
                <span className="pf-exp-label">Total experience</span>
              </div>
            </div>
          )}
          {experienceList.length > 0 ? (
            <div className="pf-experience-grid">
              {experienceList.map((exp, index) => (
                <div key={index} className="pf-experience-card">
                  <div className="pf-experience-top">
                    <div>
                      <h4 className="pf-experience-role">{exp.role}</h4>
                      <p className="pf-experience-company">{exp.company}</p>
                    </div>
                    <div className="pf-experience-actions">
                      <button className="pf-btn-icon" onClick={() => handleEditExperience(index)} title="Edit"><FaEdit /></button>
                      <button className="pf-btn-icon pf-btn-icon-delete" onClick={() => handleDeleteExperience(index)} title="Delete"><FaTrash /></button>
                    </div>
                  </div>
                  <div className="pf-experience-period">{exp.startYear} - {exp.endYear || 'Present'}</div>
                  {exp.description && <p className="pf-experience-desc">{exp.description}</p>}
                </div>
              ))}
            </div>
          ) : (
            <>{!profile.experienceYears && <p className="pf-empty">No experience added yet.</p>}</>
          )}
        </div>

        <div className="pf-card">
          <div className="pf-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaGraduationCap className="pf-icon" /><h3>Education</h3>
            </div>
            <button className="pf-btn pf-btn-primary pf-btn-sm" onClick={() => setShowEducationModal(true)}>
              <FaPlus /> Add Education
            </button>
          </div>
          {educationList.length > 0 ? (
            <div className="pf-education-grid">
              {educationList.map((edu, index) => (
                <div key={index} className="pf-education-card">
                  <div className="pf-education-top">
                    <div className="pf-education-level-badge">{edu.level}</div>
                    <div className="pf-education-actions">
                      <button className="pf-btn-icon" onClick={() => handleEditEducation(index)} title="Edit"><FaEdit /></button>
                      <button className="pf-btn-icon pf-btn-icon-delete" onClick={() => handleDeleteEducation(index)} title="Delete"><FaTrash /></button>
                    </div>
                  </div>
                  <h4 className="pf-education-field">{edu.field || 'Not specified'}</h4>
                  <p className="pf-education-institute">{edu.institute}</p>
                  <div className="pf-education-meta">
                    {edu.startYear && edu.passOutYear ? (
                      <span>{edu.startYear} - {edu.passOutYear}</span>
                    ) : edu.year ? (
                      <span>{edu.year}</span>
                    ) : (
                      <span>Year not specified</span>
                    )}
                    {edu.score && <span className="pf-education-score">{edu.score}</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {profile.education && !educationList.length ? (
                <p className="pf-detail pf-legacy-education">{profile.education}</p>
              ) : (
                <p className="pf-empty">No education added yet.</p>
              )}
            </>
          )}
        </div>

        <div className="pf-card">
          <div className="pf-card-header"><FaFilePdf className="pf-icon" /><h3>Resume</h3></div>
          {profile.resumePath ? (
            <div className="pf-resume-row">
              <span className="pf-resume-badge">&#10003; Uploaded</span>
              <Link to="/upload-resume" className="pf-btn pf-btn-outline"><FaUpload /> Re-upload</Link>
            </div>
          ) : (
            <div className="pf-resume-row">
              <p className="pf-empty">No resume uploaded yet.</p>
              <Link to="/upload-resume" className="pf-btn pf-btn-primary"><FaUpload /> Upload</Link>
            </div>
          )}
          {resumeBlobUrl && (
            <div className="pf-resume-preview">
              <iframe src={resumeBlobUrl} width="100%" height="420px" title="Resume Preview" className="pf-iframe" />
            </div>
          )}
        </div>
      </div>

      {/* Projects */}
      <div className="pf-card">
        <div className="pf-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaRocket className="pf-icon" /><h3>Projects</h3>
          </div>
          <button className="pf-btn pf-btn-primary pf-btn-sm" onClick={() => setShowProjectModal(true)}>
            <FaPlus /> Add Project
          </button>
        </div>
        {projects.length === 0 ? (
          <p className="pf-empty">No projects added yet. Showcase your work!</p>
        ) : (
          <div className="pf-projects-grid">
            {projects.map(proj => (
              <div key={proj.id} className="pf-project-card">
                <div className="pf-project-top">
                  <h4 className="pf-project-title">{proj.title}</h4>
                  <button className="pf-btn-delete" onClick={() => handleDelete(proj.id)} title="Delete"><FaTrash /></button>
                </div>
                {proj.description && <p className="pf-project-desc">{proj.description}</p>}
                {proj.techStack && (
                  <div className="pf-tech-tags">
                    {proj.techStack.split(',').map(t => t.trim()).filter(Boolean).map((t, i) => (
                      <span key={i} className="pf-tech-tag">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Education Modal */}
      {showEducationModal && (
        <div className="pf-modal-overlay" onClick={closeEducationModal}>
          <div className="pf-modal" onClick={e => e.stopPropagation()}>
            <div className="pf-modal-header">
              <h3>{editingEducationIndex !== null ? 'Edit Education' : 'Add Education'}</h3>
              <button className="pf-modal-close" onClick={closeEducationModal}><FaTimes /></button>
            </div>
            <div className="pf-modal-body">
              <div className="pf-form-group">
                <label>Level *</label>
                <select className="pf-input" value={newEducation.level} onChange={e => setNewEducation({ ...newEducation, level: e.target.value })}>
                  <option value="10th">10th</option>
                  <option value="12th">12th</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Degree">Degree</option>
                  <option value="PG">PG</option>
                </select>
              </div>
              <div className="pf-form-group">
                <label>Institute Name *</label>
                <input className="pf-input" placeholder="e.g. RTMNU University" value={newEducation.institute} onChange={e => setNewEducation({ ...newEducation, institute: e.target.value })} />
              </div>
              <div className="pf-form-group">
                <label>Field / Branch</label>
                <input className="pf-input" placeholder="e.g. B.Sc Biotechnology" value={newEducation.field} onChange={e => setNewEducation({ ...newEducation, field: e.target.value })} />
              </div>
              <div className="pf-form-row">
                <div className="pf-form-group">
                  <label>Start Year *</label>
                  <input className="pf-input" placeholder="e.g. 2022" maxLength="4" value={newEducation.startYear} onChange={e => setNewEducation({ ...newEducation, startYear: e.target.value })} />
                </div>
                <div className="pf-form-group">
                  <label>Pass Out Year *</label>
                  <input className="pf-input" placeholder="e.g. 2025" maxLength="4" value={newEducation.passOutYear} onChange={e => setNewEducation({ ...newEducation, passOutYear: e.target.value })} />
                </div>
              </div>
              <div className="pf-form-group">
                <label>Percentage / CGPA</label>
                <input className="pf-input" placeholder="e.g. 75% or 8.5 CGPA" value={newEducation.score} onChange={e => setNewEducation({ ...newEducation, score: e.target.value })} />
              </div>
              <div className="pf-modal-actions">
                <button className="pf-btn pf-btn-primary" onClick={handleAddEducation}><FaSave /> {editingEducationIndex !== null ? 'Update' : 'Save'}</button>
                <button className="pf-btn pf-btn-ghost" onClick={closeEducationModal}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Experience Modal */}
      {showExperienceModal && (
        <div className="pf-modal-overlay" onClick={closeExperienceModal}>
          <div className="pf-modal" onClick={e => e.stopPropagation()}>
            <div className="pf-modal-header">
              <h3>{editingExperienceIndex !== null ? 'Edit Experience' : 'Add Experience'}</h3>
              <button className="pf-modal-close" onClick={closeExperienceModal}><FaTimes /></button>
            </div>
            <div className="pf-modal-body">
              <div className="pf-form-group">
                <label>Company Name *</label>
                <input className="pf-input" placeholder="e.g. ABC Company" value={newExperience.company} onChange={e => setNewExperience({ ...newExperience, company: e.target.value })} />
              </div>
              <div className="pf-form-group">
                <label>Role / Position *</label>
                <input className="pf-input" placeholder="e.g. Software Developer" value={newExperience.role} onChange={e => setNewExperience({ ...newExperience, role: e.target.value })} />
              </div>
              <div className="pf-form-row">
                <div className="pf-form-group">
                  <label>Start Year *</label>
                  <input className="pf-input" placeholder="e.g. 2023" value={newExperience.startYear} onChange={e => setNewExperience({ ...newExperience, startYear: e.target.value })} />
                </div>
                <div className="pf-form-group">
                  <label>End Year</label>
                  <input className="pf-input" placeholder="e.g. 2025 or Present" value={newExperience.endYear} onChange={e => setNewExperience({ ...newExperience, endYear: e.target.value })} />
                </div>
              </div>
              <div className="pf-form-group">
                <label>Description</label>
                <textarea className="pf-input" rows="4" placeholder="Describe your role and responsibilities..." value={newExperience.description} onChange={e => setNewExperience({ ...newExperience, description: e.target.value })} />
              </div>
              <div className="pf-modal-actions">
                <button className="pf-btn pf-btn-primary" onClick={handleAddExperience}><FaSave /> {editingExperienceIndex !== null ? 'Update' : 'Save'}</button>
                <button className="pf-btn pf-btn-ghost" onClick={closeExperienceModal}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {showProjectModal && (
        <div className="pf-modal-overlay" onClick={() => setShowProjectModal(false)}>
          <div className="pf-modal" onClick={e => e.stopPropagation()}>
            <div className="pf-modal-header">
              <h3>Add Project</h3>
              <button className="pf-modal-close" onClick={() => setShowProjectModal(false)}><FaTimes /></button>
            </div>
            <div className="pf-modal-body">
              <div className="pf-form-group">
                <label>Title *</label>
                <input className="pf-input" placeholder="e.g. Job Portal App" value={newProject.title} onChange={e => setNewProject({ ...newProject, title: e.target.value })} />
              </div>
              <div className="pf-form-group">
                <label>Description</label>
                <textarea className="pf-input" rows="3" placeholder="What does this project do?" value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })} />
              </div>
              <div className="pf-form-group">
                <label>Tech Stack <span className="pf-hint">(comma separated)</span></label>
                <input className="pf-input" placeholder="React, Spring Boot, MySQL" value={newProject.techStack} onChange={e => setNewProject({ ...newProject, techStack: e.target.value })} />
              </div>
              <div className="pf-modal-actions">
                <button className="pf-btn pf-btn-primary" onClick={handleAddProject}><FaSave /> Save</button>
                <button className="pf-btn pf-btn-ghost" onClick={() => setShowProjectModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editing && (
        <div className="pf-modal-overlay" onClick={() => setEditing(false)}>
          <div className="pf-modal pf-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="pf-modal-header">
              <h3>Edit Profile</h3>
              <button className="pf-modal-close" onClick={() => setEditing(false)}><FaTimes /></button>
            </div>
            <form onSubmit={handleSave} className="pf-modal-body">
              <div className="pf-form-row">
                <div className="pf-form-group">
                  <label>First Name</label>
                  <input className="pf-input" value={form.firstName} onChange={field('firstName')} placeholder="First name" />
                </div>
                <div className="pf-form-group">
                  <label>Last Name</label>
                  <input className="pf-input" value={form.lastName} onChange={field('lastName')} placeholder="Last name" />
                </div>
              </div>
              <div className="pf-form-row">
                <div className="pf-form-group">
                  <label>Phone</label>
                  <input className="pf-input" value={form.phone} onChange={field('phone')} placeholder="Phone number" />
                </div>
                <div className="pf-form-group">
                  <label>Location</label>
                  <input className="pf-input" value={form.location} onChange={field('location')} placeholder="City, State" />
                </div>
              </div>
              <div className="pf-form-row">
                <div className="pf-form-group">
                  <label>Experience (years)</label>
                  <input className="pf-input" type="number" min="0" value={form.experienceYears} onChange={field('experienceYears')} placeholder="e.g. 2" />
                </div>
                <div className="pf-form-group">
                  <label>Highest Degree</label>
                  <input className="pf-input" value={form.education} onChange={field('education')} placeholder="e.g. B.Tech Computer Science" />
                </div>
              </div>
              <div className="pf-form-group">
                <label>Skills <span className="pf-hint">(comma separated)</span></label>
                <input className="pf-input" value={form.skills} onChange={field('skills')} placeholder="Java, Spring Boot, React, SQL" />
              </div>
              <div className="pf-form-group">
                <label>About Me / Profile Summary</label>
                <textarea className="pf-input" rows="4" value={form.about} onChange={field('about')} placeholder="Write your profile summary — your background, strengths, and career goals..." />
              </div>
              <div className="pf-modal-actions">
                <button type="submit" className="pf-btn pf-btn-primary" disabled={saving}><FaSave /> {saving ? 'Saving...' : 'Save Changes'}</button>
                <button type="button" className="pf-btn pf-btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image View Modal */}
      {showImageModal && profile.profileImage && (
        <div className="image-modal" onClick={() => setShowImageModal(false)}>
          <img
            src={`http://localhost:8080/${profile.profileImage}`}
            alt="Profile"
            className="image-preview"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default Profile;
