import { useState, useEffect, useCallback } from 'react';
import {
  uploadDocument,
  listDocuments,
  deleteDocument,
  createConfig,
  listConfigs,
  listSessions,
  startInterview,
  deleteConfig,
  updateConfig,
  generateDSAProblem,
} from '../services/api';
import type { DocumentInfo, InterviewConfig, DSAProblem, SessionInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNavigate } from 'react-router-dom';
import {
  FolderSimple,
  ChatCircleText,
  Microphone,
  Clock,
  PencilSimple,
  Trash,
  ArrowRight,
  DotsThreeVertical,
  FileText,
  Code,
  Check,
  Copy,
  Sparkle,
  Stack,
  Gauge,
  Trophy,
  BookOpen,
  Play,
} from '@phosphor-icons/react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [configs, setConfigs] = useState<InterviewConfig[]>([]);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');
  const [creating, setCreating] = useState(false);
  const [generatingProblem, setGeneratingProblem] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [editingConfigId, setEditingConfigId] = useState<string | null>(null);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const [title, setTitle] = useState('');
  const [topics, setTopics] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [duration, setDuration] = useState(45);
  const [numQuestions, setNumQuestions] = useState(5);
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [interviewMode, setInterviewMode] = useState<'chat' | 'voice' | 'dsa' | 'system_design' | 'full_flow'>('dsa');
  const [dsaProblems, setDsaProblems] = useState<DSAProblem[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [docRes, cfgRes, sessRes] = await Promise.all([
        listDocuments(),
        listConfigs(),
        listSessions().catch(() => [] as SessionInfo[]),
      ]);
      setDocuments(docRes.documents);
      setConfigs(cfgRes);
      setSessions(sessRes);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg('');
    try {
      const res = await uploadDocument(file);
      setUploadMsg(`${res.message}`);
      loadData();
    } catch (err: any) {
      setUploadMsg(`${err?.response?.data?.detail || 'Upload failed'}`);
      loadData();
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDocument(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteConfig = async (id: string) => {
    try {
      await deleteConfig(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerateProblem = async () => {
    setGeneratingProblem(true);
    try {
      const topicArr = topics.split(',').map((t) => t.trim()).filter(Boolean);
      const mainTopic = topicArr[0] || 'Arrays & Algorithms';
      const prob = await generateDSAProblem(mainTopic, difficulty);
      setDsaProblems((prev) => [...prev, prob]);
      if (!title.trim() && prob.title) {
        setTitle(`DSA Practice: ${prob.title}`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingProblem(false);
    }
  };

  const handleCreateConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const configData = {
        title,
        difficulty,
        duration_minutes: duration,
        num_questions: numQuestions,
        topics: topics.split(',').map((t) => t.trim()).filter(Boolean),
        document_ids: selectedDocs,
        interview_mode: interviewMode,
        dsa_problems: dsaProblems,
      };

      if (editingConfigId) {
        await updateConfig(editingConfigId, configData);
        setEditingConfigId(null);
      } else {
        await createConfig(configData);
      }

      setTitle('');
      setTopics('');
      setSelectedDocs([]);
      setDifficulty('medium');
      setDuration(45);
      setNumQuestions(5);
      setInterviewMode('dsa');
      setDsaProblems([]);
      loadData();
    } catch (e) {
      console.error(e);
    }
    setCreating(false);
  };

  const handleStartInterview = async (configId: string) => {
    try {
      const cfg = configs.find((c) => c.id === configId);
      const res = await startInterview({ config_id: configId, student_id: 'default' });
      if (cfg?.interview_mode === 'dsa') {
        navigate(`/dsa/workspace/${res.session_id}`);
      } else {
        navigate(`/interview/${res.session_id}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const copyShareLink = (inviteCode: string) => {
    const link = `${window.location.origin}/test/invite/${inviteCode}`;
    navigator.clipboard.writeText(link);
    setCopiedInviteId(inviteCode);
    setTimeout(() => setCopiedInviteId(null), 2500);
  };

  const completedSessions = sessions.filter((s) => s.status === 'completed');
  const scoredSessions = completedSessions.filter((s) => typeof s.overall_score === 'number');
  const avgScore = scoredSessions.length
    ? (scoredSessions.reduce((acc, s) => acc + (s.overall_score || 0), 0) / scoredSessions.length).toFixed(1)
    : null;
  const readinessPct = avgScore ? Math.min(100, Math.round((Number(avgScore) / 10) * 100)) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Interview Readiness Hub'}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            Track your readiness, launch adaptive mock interviews, and manage your study context.
          </p>
        </div>
        {configs.length > 0 && (
          <button
            type="button"
            onClick={() => handleStartInterview(configs[0].id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer transition-opacity hover:opacity-90 shrink-0"
            style={{ background: 'var(--color-primary)' }}
          >
            <Play size={15} weight="fill" />
            Quick Start
          </button>
        )}
      </div>

      {/* Readiness Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="rounded-xl p-4"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Readiness Score
            </span>
            <Gauge size={16} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {avgScore ? `${readinessPct}%` : '—'}
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--color-bg-elevated)' }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${readinessPct}%`, background: 'var(--color-primary)' }}
            />
          </div>
        </div>

        <div
          className="rounded-xl p-4"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Completed Interviews
            </span>
            <Trophy size={16} style={{ color: 'var(--color-success)' }} />
          </div>
          <div className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {completedSessions.length}
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
            {sessions.length} total sessions
          </p>
        </div>

        <div
          className="rounded-xl p-4"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Knowledge Base
            </span>
            <BookOpen size={16} style={{ color: 'var(--color-secondary)' }} />
          </div>
          <div className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {documents.length}
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
            Indexed study docs
          </p>
        </div>

        <div
          className="rounded-xl p-4"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Practice Templates
            </span>
            <Stack size={16} style={{ color: 'var(--color-warning)' }} />
          </div>
          <div className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {configs.length}
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
            Ready to launch
          </p>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interview Configurator (7 cols) */}
        <div
          className="lg:col-span-7 rounded-xl p-5"
          style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                {editingConfigId ? 'Edit Practice Template' : 'Create Practice Interview'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                Choose a format, target topics, and difficulty
              </p>
            </div>
            {editingConfigId && (
              <button
                type="button"
                onClick={() => {
                  setEditingConfigId(null);
                  setTitle('');
                  setTopics('');
                  setSelectedDocs([]);
                  setDsaProblems([]);
                }}
                className="text-xs font-medium px-2.5 py-1 rounded-md cursor-pointer"
                style={{ background: 'var(--color-bg-elevated)', color: 'var(--color-text-secondary)' }}
              >
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleCreateConfig} className="space-y-4">
            {/* Mode Selector */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                Interview Format
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {[
                  { id: 'dsa', label: 'DSA', icon: Code },
                  { id: 'system_design', label: 'Sys Design', icon: FileText },
                  { id: 'chat', label: '1-on-1 Chat', icon: ChatCircleText },
                  { id: 'voice', label: 'Voice', icon: Microphone },
                  { id: 'full_flow', label: 'Full Flow', icon: Stack },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = interviewMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setInterviewMode(m.id as any)}
                      className="py-2 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        background: active ? 'var(--color-primary)' : 'var(--color-bg-elevated)',
                        color: active ? '#fff' : 'var(--color-text-secondary)',
                        border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      }}
                    >
                      <Icon size={14} weight={active ? 'fill' : 'regular'} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Backend System Design"
                  required
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    background: 'var(--color-bg-input)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Topics (comma-separated)
                </label>
                <input
                  type="text"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  placeholder="e.g., Trees, Caching, REST"
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    background: 'var(--color-bg-input)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
                  style={{
                    background: 'var(--color-bg-input)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Duration (min)
                </label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  min={5}
                  max={180}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    background: 'var(--color-bg-input)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                  Questions
                </label>
                <input
                  type="number"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  min={1}
                  max={30}
                  className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                  style={{
                    background: 'var(--color-bg-input)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                  }}
                />
              </div>
            </div>

            {(interviewMode === 'dsa' || interviewMode === 'full_flow') && (
              <div
                className="p-3 rounded-lg flex items-center justify-between gap-3"
                style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--color-primary)' }}>
                    <Sparkle size={14} weight="fill" />
                    AI Coding Problem Generator
                  </div>
                  <p className="text-[11px] truncate" style={{ color: 'var(--color-text-muted)' }}>
                    {dsaProblems.length > 0
                      ? `${dsaProblems.length} problem(s) attached`
                      : 'Generate a coding problem with test cases'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateProblem}
                  disabled={generatingProblem}
                  className="px-3 py-1.5 rounded-md text-xs font-medium text-white cursor-pointer shrink-0 disabled:opacity-50"
                  style={{ background: 'var(--color-primary)' }}
                >
                  {generatingProblem ? 'Generating...' : '+ Add Problem'}
                </button>
              </div>
            )}

            {documents.length > 0 && (
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                  Attach Study Documents (Optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {documents.map((doc) => {
                    const selected = selectedDocs.includes(doc.id);
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() =>
                          setSelectedDocs((prev) =>
                            selected ? prev.filter((id) => id !== doc.id) : [...prev, doc.id]
                          )
                        }
                        className="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors"
                        style={{
                          background: selected ? 'rgba(91, 69, 224, 0.12)' : 'var(--color-bg-elevated)',
                          color: selected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                          border: `1px solid ${selected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        }}
                      >
                        {doc.filename}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-lg text-sm font-medium text-white cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ background: 'var(--color-primary)' }}
            >
              {creating ? 'Saving...' : editingConfigId ? 'Update Template' : 'Save Practice Template'}
            </button>
          </form>
        </div>

        {/* Right: Recent Sessions & Knowledge Base (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Sessions */}
          <div
            className="rounded-xl p-5"
            style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                Recent Sessions
              </h2>
              <button
                type="button"
                onClick={() => navigate('/sessions')}
                className="text-xs font-medium flex items-center gap-1 cursor-pointer hover:underline"
                style={{ color: 'var(--color-primary)' }}
              >
                View all <ArrowRight size={12} />
              </button>
            </div>

            {sessions.length === 0 ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--color-text-muted)' }}>
                No interviews yet. Launch a template below to get started.
              </p>
            ) : (
              <div className="space-y-2">
                {sessions.slice(0, 4).map((s) => (
                  <div
                    key={s.session_id}
                    onClick={() =>
                      navigate(s.status === 'completed' ? `/analytics/${s.session_id}` : `/interview/${s.session_id}`)
                    }
                    className="p-3 rounded-lg flex items-center justify-between cursor-pointer transition-colors"
                    style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {s.title || 'Practice Interview'}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                        {s.status === 'completed' ? 'Completed' : 'In Progress'}
                      </p>
                    </div>
                    <div className="text-xs font-semibold shrink-0" style={{ color: 'var(--color-primary)' }}>
                      {typeof s.overall_score === 'number' ? `${s.overall_score.toFixed(1)}/10` : 'Resume →'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Knowledge Base Upload */}
          <div
            className="rounded-xl p-5"
            style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
          >
            <h2 className="text-base font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Knowledge Base (RAG)
            </h2>

            <label
              className="flex flex-col items-center justify-center p-5 rounded-lg border border-dashed cursor-pointer transition-colors"
              style={{ borderColor: 'var(--color-border-light)', background: 'var(--color-bg-elevated)' }}
            >
              <input type="file" accept=".pdf,.docx,.txt" onChange={handleUpload} className="hidden" />
              {uploading ? (
                <LoadingSpinner text="Indexing..." />
              ) : (
                <>
                  <FolderSimple size={24} style={{ color: 'var(--color-primary)' }} className="mb-1.5" />
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
                    Upload Resume or Notes
                  </span>
                  <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    PDF, DOCX, or TXT
                  </span>
                </>
              )}
            </label>

            {uploadMsg && (
              <p className="text-xs mt-2" style={{ color: 'var(--color-primary)' }}>
                {uploadMsg}
              </p>
            )}

            {documents.length > 0 && (
              <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="px-3 py-2 rounded-lg flex items-center justify-between text-xs"
                    style={{ background: 'var(--color-bg-elevated)' }}
                  >
                    <span className="truncate font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {doc.filename}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="p-1 cursor-pointer hover:opacity-75 shrink-0"
                      style={{ color: 'var(--color-danger)' }}
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Saved Templates */}
      <div
        className="rounded-xl p-5"
        style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
      >
        <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>
          Practice Templates ({configs.length})
        </h2>

        {configs.length === 0 ? (
          <p className="text-xs py-6 text-center" style={{ color: 'var(--color-text-muted)' }}>
            No templates yet. Create your first practice interview above.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {configs.map((cfg) => (
              <div
                key={cfg.id}
                className="p-4 rounded-xl flex flex-col justify-between gap-3"
                style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded mb-1.5"
                      style={{ background: 'rgba(91, 69, 224, 0.12)', color: 'var(--color-primary)' }}
                    >
                      {cfg.interview_mode.replace('_', ' ')}
                    </span>
                    <h3 className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {cfg.title}
                    </h3>
                    <p className="text-xs mt-0.5 flex items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
                      <span className="capitalize">{cfg.difficulty}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} /> {cfg.duration_minutes}m
                      </span>
                    </p>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(activeMenuId === cfg.id ? null : cfg.id);
                      }}
                      className="p-1 rounded cursor-pointer"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      <DotsThreeVertical size={16} weight="bold" />
                    </button>
                    {activeMenuId === cfg.id && (
                      <div
                        className="absolute right-0 mt-1 w-32 rounded-lg shadow-lg py-1 z-20"
                        style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setEditingConfigId(cfg.id);
                            setTitle(cfg.title);
                            setTopics(cfg.topics.join(', '));
                            setDifficulty(cfg.difficulty);
                            setDuration(cfg.duration_minutes);
                            setNumQuestions(cfg.num_questions);
                            setInterviewMode(cfg.interview_mode as any);
                            setSelectedDocs(cfg.document_ids || []);
                            setDsaProblems(cfg.dsa_problems || []);
                            setActiveMenuId(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 cursor-pointer"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          <PencilSimple size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleDeleteConfig(cfg.id);
                            setActiveMenuId(null);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 cursor-pointer"
                          style={{ color: 'var(--color-danger)' }}
                        >
                          <Trash size={13} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <button
                    type="button"
                    onClick={() => handleStartInterview(cfg.id)}
                    className="flex-1 py-1.5 px-3 rounded-lg text-xs font-medium text-white cursor-pointer transition-opacity hover:opacity-90"
                    style={{ background: 'var(--color-primary)' }}
                  >
                    Start Interview
                  </button>
                  {cfg.invite_code && (
                    <button
                      type="button"
                      onClick={() => copyShareLink(cfg.invite_code!)}
                      title="Copy invite link"
                      className="p-1.5 rounded-lg cursor-pointer"
                      style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}
                    >
                      {copiedInviteId === cfg.invite_code ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
