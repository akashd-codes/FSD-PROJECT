import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Code2,
  Plus,
  Search,
  FolderOpen,
  Clock3,
  Trash2,
  ExternalLink,
  Filter,
  FileCode2,
  X,
  Pencil,
  LoaderCircle,
} from "lucide-react";
import { apiRequest } from "../utils/api.js";
import "../styles/ivory-theme.css";

const emptyForm = {
  name: "",
  description: "",
  language: "JavaScript",
  code: "",
  status: "In progress",
};

function formatUpdated(dateValue) {
  if (!dateValue) return "Recently";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Recently";

  const elapsed = Date.now() - date.getTime();
  const minutes = Math.floor(elapsed / 60000);
  const hours = Math.floor(elapsed / 3600000);
  const days = Math.floor(elapsed / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

function Projects() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("All");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const loadProjects = async () => {
    try {
      setPageError("");
      const data = await apiRequest("/api/projects");
      setProjects(Array.isArray(data.projects) ? data.projects : []);
    } catch (error) {
      setPageError(error.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const name = (project.name || "").toLowerCase();
      const description = (project.description || "").toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch = name.includes(query) || description.includes(query);
      const matchesLanguage =
        languageFilter === "All" || project.language === languageFilter;

      return matchesSearch && matchesLanguage;
    });
  }, [projects, search, languageFilter]);

  const languages = useMemo(
    () => [...new Set(projects.map((project) => project.language).filter(Boolean))],
    [projects]
  );

  const completedCount = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  const inProgressCount = projects.filter(
    (project) => project.status === "In progress"
  ).length;

  const getLanguageColor = (language) => {
    const colors = {
      Java: "text-orange-700 bg-orange-400/10",
      JavaScript: "text-amber-700 bg-yellow-300/20",
      Python: "text-sky-700 bg-sky-400/10",
      "C++": "text-purple-700 bg-purple-400/10",
      SQL: "text-green-700 bg-lime-400/15",
    };

    return colors[language] || "text-[#6B5F45] bg-[#C9A227]/[0.08]";
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name || "",
      description: project.description || "",
      language: project.language || "JavaScript",
      code: project.code || "",
      status: project.status || "In progress",
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingProject(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim() || !form.language.trim()) {
      setFormError("Project name and programming language are required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        language: form.language.trim(),
        code: form.code,
        status: form.status,
      };

      if (editingProject) {
        await apiRequest(`/api/projects/${editingProject._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setModalOpen(false);
      setEditingProject(null);
      setForm(emptyForm);
      await loadProjects();
    } catch (error) {
      setFormError(error.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(project._id);

    try {
      await apiRequest(`/api/projects/${project._id}`, {
        method: "DELETE",
      });
      setProjects((current) =>
        current.filter((item) => item._id !== project._id)
      );
    } catch (error) {
      setPageError(error.message || "Unable to delete project.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <header className="flex items-center justify-between border-b border-[#C9A227]/25 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-lg gt-gold text-[#2A1E05] p-2">
              <Code2 size={20} />
            </div>
            <span className="text-xl font-bold">codepilot</span>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="text-sm text-[#6B5F45] hover:text-[#8A6508]"
        >
          Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-[#8A6508]">
              <FolderOpen size={16} />
              Your Workspace
            </div>

            <h1 className="text-3xl font-bold md:text-4xl">My Projects</h1>

            <p className="mt-3 text-sm text-[#6B5F45]">
              Manage and organize all your coding projects in one place.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] px-5 py-3 text-sm font-semibold"
          >
            <Plus size={18} />
            New Project
          </button>
        </section>

        <section className="gt-stagger mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <p className="text-sm text-[#6B5F45]">Total Projects</p>
            <h2 className="mt-3 text-3xl font-bold">{projects.length}</h2>
          </div>

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <p className="text-sm text-[#6B5F45]">Completed</p>
            <h2 className="mt-3 text-3xl font-bold text-[#8A6508]">
              {completedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <p className="text-sm text-[#6B5F45]">In Progress</p>
            <h2 className="mt-3 text-3xl font-bold text-[#8A6508]">
              {inProgressCount}
            </h2>
          </div>
        </section>

        <section className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6C4C]"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-[#C9A227]/25 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#C9A227]"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white px-3">
            <Filter size={17} className="text-[#7A6C4C]" />

            <select
              value={languageFilter}
              onChange={(event) => setLanguageFilter(event.target.value)}
              className="bg-transparent py-3 text-sm text-[#4A3F28] outline-none"
            >
              <option value="All">All Languages</option>
              {languages.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
          </div>
        </section>

        {pageError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-700"
          >
            {pageError}
            <button
              onClick={loadProjects}
              className="ml-3 underline hover:text-[#8A6508]"
            >
              Retry
            </button>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">All Projects</h2>
            <span className="text-xs text-[#7A6C4C]">
              {filteredProjects.length} projects found
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#C9A227]/25 bg-white py-16 text-sm text-[#6B5F45]">
              <LoaderCircle className="animate-spin" size={18} />
              Loading your projects...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-[#C9A227]/25 bg-white py-16 text-center">
              <FolderOpen
                size={35}
                className="mx-auto mb-4 text-[#7A6C4C]"
              />
              <h3 className="font-semibold">
                {projects.length === 0 ? "No projects yet" : "No projects found"}
              </h3>
              <p className="mt-2 text-sm text-[#7A6C4C]">
                {projects.length === 0
                  ? "Create your first project to get started."
                  : "Try changing your search or language filter."}
              </p>
              {projects.length === 0 && (
                <button
                  onClick={openCreateModal}
                  className="mt-5 rounded-xl gt-gold text-[#2A1E05] px-4 py-2 text-sm font-semibold"
                >
                  Create your first project
                </button>
              )}
            </div>
          ) : (
            <div className="gt-stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <article
                  key={project._id}
                  className="rounded-2xl border border-[#C9A227]/25 bg-white p-5 transition hover:border-[#C9A227]/50"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <div className="rounded-xl bg-[#C9A227]/10 p-3">
                      <FileCode2 size={22} className="text-[#8A6508]" />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(project)}
                        className="rounded-lg p-2 text-[#7A6C4C] hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
                        title="Edit project"
                        aria-label={`Edit ${project.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => deleteProject(project)}
                        disabled={deletingId === project._id}
                        className="rounded-lg p-2 text-[#7A6C4C] hover:bg-red-500/10 hover:text-red-700 disabled:opacity-50"
                        title="Delete project"
                        aria-label={`Delete ${project.name}`}
                      >
                        {deletingId === project._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-semibold">{project.name}</h3>

                  <p className="mt-2 min-h-10 text-sm leading-5 text-[#7A6C4C]">
                    {project.description || "No description added."}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${getLanguageColor(
                        project.language
                      )}`}
                    >
                      {project.language}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        project.status === "Completed"
                          ? "bg-green-50 text-green-700"
                          : project.status === "Archived"
                          ? "bg-[#C9A227]/[0.08] text-[#6B5F45]"
                          : "bg-[#C9A227]/10 text-[#8A6508]"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#C9A227]/25 pt-4">
                    <span className="flex items-center gap-2 text-xs text-[#7A6C4C]">
                      <Clock3 size={14} />
                      {formatUpdated(project.updatedAt)}
                    </span>

                    <button
                      onClick={() => navigate("/code-generator")}
                      className="flex items-center gap-1 text-xs font-medium text-[#8A6508] hover:text-[#8A6508]"
                    >
                      Open <ExternalLink size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-[#C9A227]/25 pt-5 text-center text-xs text-[#8C7D5A]">
          © 2026 CodePilot. Built for developers.
        </footer>
      </main>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#3A2E14]/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="gt-pop my-auto w-full max-w-xl rounded-2xl border border-[#C9A227]/25 bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingProject ? "Edit Project" : "Create Project"}
                </h2>
                <p className="mt-1 text-sm text-[#7A6C4C]">
                  {editingProject
                    ? "Update your project details."
                    : "Add a project to your CodePilot workspace."}
                </p>
              </div>
              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#6B5F45] hover:bg-[#C9A227]/[0.08] hover:text-[#8A6508]"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-[#4A3F28]">
                  Project name *
                </label>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Portfolio Website"
                  className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none focus:border-[#C9A227]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#4A3F28]">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="What are you building?"
                  className="w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none focus:border-[#C9A227]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-[#4A3F28]">
                    Programming language *
                  </label>
                  <select
                    required
                    value={form.language}
                    onChange={(event) =>
                      setForm({ ...form, language: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm text-[#3A2F17] outline-none focus:border-[#C9A227]"
                  >
                    {[
                      "JavaScript",
                      "Java",
                      "Python",
                      "C",
                      "C++",
                      "C#",
                      "TypeScript",
                      "HTML/CSS",
                      "SQL",
                      "Other",
                    ].map((language) => (
                      <option key={language} value={language}>
                        {language}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4A3F28]">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({ ...form, status: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm text-[#3A2F17] outline-none focus:border-[#C9A227]"
                  >
                    <option value="In progress">In progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#C9A227]/25 px-5 py-3 text-sm text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingProject
                    ? "Save Changes"
                    : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;