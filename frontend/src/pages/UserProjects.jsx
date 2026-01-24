import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Building2, MapPin, Calendar } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, ongoing, completed

  useEffect(() => {
    const token = localStorage.getItem("user_token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchProjects();
  }, []);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("user_token")}` },
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/projects`, getAuthHeader());
      setProjects(response.data || []);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/");
        return;
      }
      toast.error("Failed to fetch projects");
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter((project) => {
    if (filter === "ongoing") return project.status === "ongoing";
    if (filter === "completed") return project.status === "completed";
    return true;
  });

  const stats = {
    total: projects.length,
    ongoing: projects.filter((p) => p.status === "ongoing").length,
    completed: projects.filter((p) => p.status === "completed").length,
    totalValue: projects.reduce((sum, p) => sum + (p.agreed_price || p.quoted_price || 0), 0),
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f3f4f6" }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: "#17A2B8", borderColor: "#17A2B8" }}>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Building2 size={32} className="text-white" />
            <h1 className="text-3xl font-bold text-white">My Projects</h1>
          </div>
          <p className="text-blue-100 mt-2">Track and manage your assigned projects</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
            <div className="text-gray-600 text-sm font-semibold">TOTAL PROJECTS</div>
            <div className="text-3xl font-bold mt-2" style={{ color: "#17A2B8" }}>
              {stats.total}
            </div>
          </div>
          <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
            <div className="text-gray-600 text-sm font-semibold">ONGOING</div>
            <div className="text-3xl font-bold text-yellow-600 mt-2">{stats.ongoing}</div>
          </div>
          <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
            <div className="text-gray-600 text-sm font-semibold">COMPLETED</div>
            <div className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</div>
          </div>
          <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
            <div className="text-gray-600 text-sm font-semibold">TOTAL VALUE</div>
            <div className="text-2xl font-bold text-blue-600 mt-2">${stats.totalValue.toFixed(2)}</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 font-semibold transition-colors border-2 ${
              filter === "all"
                ? "text-white border-transparent"
                : "bg-white text-gray-700 border-gray-400 hover:border-gray-600"
            }`}
            style={filter === "all" ? { backgroundColor: "#17A2B8", borderColor: "#17A2B8" } : {}}
          >
            All Projects
          </button>
          <button
            onClick={() => setFilter("ongoing")}
            className={`px-4 py-2 font-semibold transition-colors border-2 ${
              filter === "ongoing"
                ? "bg-yellow-600 text-white border-yellow-600"
                : "bg-white text-gray-700 border-gray-400 hover:border-gray-600"
            }`}
          >
            Ongoing
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 font-semibold transition-colors border-2 ${
              filter === "completed"
                ? "bg-green-600 text-white border-green-600"
                : "bg-white text-gray-700 border-gray-400 hover:border-gray-600"
            }`}
          >
            Completed
          </button>
        </div>

        {/* Projects List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">Loading projects...</div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white border border-gray-400 p-12 text-center rounded-lg">
            <Building2 size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Projects Found</h3>
            <p className="text-gray-600">
              {filter === "all" 
                ? "You don't have any projects yet." 
                : `You don't have any ${filter} projects.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white border border-gray-400 overflow-hidden hover:shadow-lg transition-shadow rounded-lg"
              >
                {/* Project Header */}
                <div className="p-6 border-b border-gray-400">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-gray-900 flex-1">{project.project_title}</h3>
                    <span
                      className={`px-3 py-1 rounded text-white text-xs font-semibold ${
                        project.status === "completed" ? "bg-green-600" : "bg-yellow-600"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <p className="text-gray-700 font-semibold mb-1">{project.client_name}</p>
                  {project.client_contact && (
                    <p className="text-gray-600 text-sm">{project.client_contact}</p>
                  )}
                </div>

                {/* Project Details */}
                <div className="p-6 space-y-3">
                  {project.project_description && (
                    <div>
                      <p className="text-sm text-gray-600 line-clamp-2">{project.project_description}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {project.location && (
                      <div className="flex items-center gap-2">
                        <MapPin size={16} style={{ color: "#17A2B8" }} />
                        <span className="text-gray-700">{project.location}</span>
                      </div>
                    )}
                    {project.start_date && (
                      <div className="flex items-center gap-2">
                        <Calendar size={16} style={{ color: "#17A2B8" }} />
                        <span className="text-gray-700">
                          {new Date(project.start_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-300">
                    <div>
                      <p className="text-xs text-gray-600 font-semibold">QUOTED PRICE</p>
                      <p className="text-lg font-bold" style={{ color: "#17A2B8" }}>
                        ${project.quoted_price}
                      </p>
                    </div>
                    {project.agreed_price && (
                      <div>
                        <p className="text-xs text-gray-600 font-semibold">AGREED PRICE</p>
                        <p className="text-lg font-bold" style={{ color: "#17A2B8" }}>
                          ${project.agreed_price}
                        </p>
                      </div>
                    )}
                  </div>

                  {project.images && project.images.length > 0 && (
                    <div className="pt-3 border-t border-gray-300">
                      <p className="text-xs text-gray-600 font-semibold mb-2">
                        IMAGES ({project.images.length})
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {project.images.slice(0, 3).map((image) => (
                          <img
                            key={image}
                            src={image}
                            alt="Project gallery"
                            className="w-full h-24 object-cover border border-gray-300 rounded"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* View Details Button */}
                <div className="p-6 border-t border-gray-400 bg-gray-50">
                  <button
                    onClick={() => navigate(`/project/${project.id}`)}
                    className="w-full text-white py-2 font-semibold transition-colors flex items-center justify-center gap-2"
                    style={{ backgroundColor: "#17A2B8" }}
                    onMouseEnter={(e) => e.target.style.opacity = "0.8"}
                    onMouseLeave={(e) => e.target.style.opacity = "1"}
                  >
                    View Details
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
