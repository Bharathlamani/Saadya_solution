import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, MapPin, Calendar, Clock } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProjectDetail() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("user_token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchProject();
  }, [projectId]);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("user_token")}` },
  });

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/projects/${projectId}`, getAuthHeader());
      setProject(response.data);
      if (response.data.images && response.data.images.length > 0) {
        setSelectedImage(response.data.images[0]);
        setImageIndex(0);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/");
        return;
      }
      toast.error("Failed to fetch project details");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  const nextImage = () => {
    if (project.images && project.images.length > 0) {
      const newIndex = (imageIndex + 1) % project.images.length;
      setImageIndex(newIndex);
      setSelectedImage(project.images[newIndex]);
    }
  };

  const prevImage = () => {
    if (project.images && project.images.length > 0) {
      const newIndex = (imageIndex - 1 + project.images.length) % project.images.length;
      setImageIndex(newIndex);
      setSelectedImage(project.images[newIndex]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f3f4f6" }}>
        <div className="text-center">
          <div className="text-gray-600 font-semibold">Loading project details...</div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#f3f4f6" }}>
        <div className="text-center">
          <div className="text-gray-600 font-semibold">Project not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f3f4f6" }}>
      {/* Header */}
      <div className="border-b" style={{ backgroundColor: "#17A2B8", borderColor: "#17A2B8" }}>
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center gap-4">
          <button
            onClick={() => navigate("/projects")}
            className="text-white hover:opacity-80 transition-opacity"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white">{project.project_title}</h1>
            <p className="text-blue-100 mt-1">{project.client_name}</p>
          </div>
          <span
            className={`px-4 py-2 rounded text-white text-sm font-semibold ${
              project.status === "completed" ? "bg-green-600" : "bg-yellow-600"
            }`}
          >
            {project.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Image Gallery */}
          <div className="md:col-span-2">
            <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
              {project.images && project.images.length > 0 ? (
                <div>
                  <div className="mb-4 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={selectedImage}
                      alt={`Project ${imageIndex + 1}`}
                      className="w-full h-96 object-cover"
                    />
                  </div>

                  {project.images.length > 1 && (
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <button
                          onClick={prevImage}
                          className="px-4 py-2 bg-gray-400 text-white hover:bg-gray-500 transition-colors rounded"
                        >
                          ← Previous
                        </button>
                        <span className="text-gray-700 font-semibold">
                          {imageIndex + 1} / {project.images.length}
                        </span>
                        <button
                          onClick={nextImage}
                          className="px-4 py-2 text-white transition-colors rounded"
                          style={{ backgroundColor: "#17A2B8" }}
                          onMouseEnter={(e) => e.target.style.opacity = "0.8"}
                          onMouseLeave={(e) => e.target.style.opacity = "1"}
                        >
                          Next →
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {project.images.map((img) => (
                          <button
                            key={img}
                            onClick={() => {
                              setSelectedImage(img);
                              setImageIndex(idx);
                            }}
                            className={`border-2 rounded-lg overflow-hidden transition-all ${
                              imageIndex === project.images.indexOf(img)
                                ? "border-blue-600"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                          >
                            <img src={img} alt="Thumbnail" className="w-full h-20 object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
                  <div className="text-center">
                    <Building2 size={48} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600">No images uploaded yet</p>
                  </div>
                </div>
              )}
            </div>

            {/* Project Description */}
            <div className="bg-white border border-gray-400 p-6 mt-6 rounded-lg shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-3">About This Project</h3>
              <p className="text-gray-700 leading-relaxed">
                {project.project_description || "No description provided"}
              </p>
            </div>
          </div>

          {/* Sidebar - Project Info */}
          <div>
            {/* Client Information */}
            <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Client Information</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">CLIENT NAME</p>
                  <p className="text-gray-900 font-semibold">{project.client_name}</p>
                </div>
                {project.client_contact && (
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">CONTACT</p>
                    <p className="text-gray-900">{project.client_contact}</p>
                  </div>
                )}
                {project.location && (
                  <div className="flex items-start gap-2 pt-2">
                    <MapPin size={16} style={{ color: "#17A2B8" }} className="mt-1" />
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">LOCATION</p>
                      <p className="text-gray-900">{project.location}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Project Timeline */}
            <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Timeline</h3>
              <div className="space-y-3">
                {project.start_date && (
                  <div className="flex items-start gap-2">
                    <Calendar size={16} style={{ color: "#17A2B8" }} className="mt-1" />
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">START DATE</p>
                      <p className="text-gray-900">{new Date(project.start_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
                {project.completion_date && (
                  <div className="flex items-start gap-2">
                    <Clock size={16} style={{ color: "#17A2B8" }} className="mt-1" />
                    <div>
                      <p className="text-sm text-gray-600 font-semibold">COMPLETION DATE</p>
                      <p className="text-gray-900">{new Date(project.completion_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Project Pricing */}
            <div className="bg-white border border-gray-400 p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Pricing</h3>
              <div className="space-y-3">
                <div className="pb-3 border-b border-gray-300">
                  <p className="text-sm text-gray-600 font-semibold">QUOTED PRICE</p>
                  <p className="text-2xl font-bold" style={{ color: "#17A2B8" }}>
                    ${Number.parseFloat(project.quoted_price).toFixed(2)}
                  </p>
                </div>
                {project.agreed_price && (
                  <div className="pb-3 border-b border-gray-300">
                    <p className="text-sm text-gray-600 font-semibold">AGREED PRICE</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${Number.parseFloat(project.agreed_price).toFixed(2)}
                    </p>
                  </div>
                )}
                {project.revised_price && (
                  <div>
                    <p className="text-sm text-gray-600 font-semibold">REVISED PRICE</p>
                    <p className="text-2xl font-bold text-orange-600">
                      ${Number.parseFloat(project.revised_price).toFixed(2)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
