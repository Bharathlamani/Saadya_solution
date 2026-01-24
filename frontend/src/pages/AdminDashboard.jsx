import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Edit2, Trash2, Clock, User, Package, Wrench, MessageSquare, ChevronUp, ChevronDown, Briefcase, Shield } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [adminName, setAdminName] = useState("");
  const [timeSpent, setTimeSpent] = useState(0);
  const [activeTab, setActiveTab] = useState("products");
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [twoFALoading, setTwoFALoading] = useState(false);

  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    description: "",
    features: "",
    price_range: "",
    image_url: "",
    is_featured: false,
  });

  const [serviceForm, setServiceForm] = useState({
    title: "",
    description: "",
    icon: "",
    features: "",
  });

  const [projectForm, setProjectForm] = useState({
    client_name: "",
    client_contact: "",
    project_title: "",
    project_description: "",
    location: "",
    quoted_price: "",
    agreed_price: "",
    revised_price: "",
    status: "ongoing",
    start_date: "",
    completion_date: "",
    images: [],
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const name = localStorage.getItem("admin_name");
    const twoFAStatus = localStorage.getItem("admin_2fa_enabled");
    if (!token) {
      navigate("/admin");
      return;
    }
    setAdminName(name || "Admin");
    setTwoFAEnabled(twoFAStatus === "true");
  }, [navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    fetchData();
  }, []);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSort = (key, data, setData) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    
    const sortedData = [...data].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];
      
      if (typeof aValue === 'string') {
        return direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      return direction === 'asc' 
        ? aValue - bValue
        : bValue - aValue;
    });
    
    setData(sortedData);
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <ChevronUp size={14} className="opacity-30" />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const compressImage = (file, maxWidth = 800, maxHeight = 600) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions maintaining aspect ratio
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convert to blob with quality compression
          canvas.toBlob(
            (blob) => {
              const compressedFile = new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() });
              const reader = new FileReader();
              reader.readAsDataURL(compressedFile);
              reader.onloadend = () => {
                resolve(reader.result);
              };
            },
            'image/jpeg',
            0.85 // 85% quality for good balance between quality and size
          );
        };
      };
    });
  };

  const handleImageUpload = async (event, isProduct = true) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const compressedImage = await compressImage(file);
      if (isProduct) {
        setProductForm({ ...productForm, image_url: compressedImage });
      } else {
        setServiceForm({ ...serviceForm, icon: compressedImage });
      }
      toast.success('Image uploaded and optimized');
    } catch (error) {
      toast.error('Failed to process image');
    }
  };

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` },
  });

  const fetchData = async () => {
    try {
      const [productsRes, servicesRes, inquiriesRes, projectsRes] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/services`),
        axios.get(`${API}/inquiries`, getAuthHeader()),
        axios.get(`${API}/projects`, getAuthHeader()),
      ]);
      setProducts(productsRes.data || []);
      setServices(servicesRes.data || []);
      setInquiries(inquiriesRes.data || []);
      setProjects(projectsRes.data || []);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/admin");
        return;
      }
      toast.error("Failed to fetch data");
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.category || !productForm.price_range) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await axios.post(`${API}/products`, productForm, getAuthHeader());
      toast.success("Product added successfully");
      setProductForm({
        name: "",
        category: "",
        description: "",
        features: "",
        price_range: "",
        image_url: "",
        is_featured: false,
      });
      setShowProductForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to add product");
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `${API}/products/${editingProduct.id}`,
        productForm,
        getAuthHeader()
      );
      toast.success("Product updated successfully");
      setEditingProduct(null);
      setProductForm({
        name: "",
        category: "",
        description: "",
        features: "",
        price_range: "",
        image_url: "",
        is_featured: false,
      });
      setShowProductForm(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to update product");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`${API}/products/${id}`, getAuthHeader());
        toast.success("Product deleted successfully");
        fetchData();
      } catch (error) {
        toast.error("Failed to delete product");
      }
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!serviceForm.title || !serviceForm.description) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await axios.post(`${API}/services`, serviceForm, getAuthHeader());
      toast.success("Service added successfully");
      setServiceForm({
        title: "",
        description: "",
        icon: "",
        features: "",
      });
      setShowServiceForm(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to add service");
    }
  };

  const handleUpdateService = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `${API}/services/${editingService.id}`,
        serviceForm,
        getAuthHeader()
      );
      toast.success("Service updated successfully");
      setEditingService(null);
      setServiceForm({
        title: "",
        description: "",
        icon: "",
        features: "",
      });
      setShowServiceForm(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to update service");
    }
  };

  const handleDeleteService = async (id) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        await axios.delete(`${API}/services/${id}`, getAuthHeader());
        toast.success("Service deleted successfully");
        fetchData();
      } catch (error) {
        toast.error("Failed to delete service");
      }
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!projectForm.client_name || !projectForm.project_title || !projectForm.quoted_price) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        ...projectForm,
        quoted_price: parseFloat(projectForm.quoted_price),
        agreed_price: projectForm.agreed_price ? parseFloat(projectForm.agreed_price) : null,
        revised_price: projectForm.revised_price ? parseFloat(projectForm.revised_price) : null,
      };

      await axios.post(`${API}/projects`, payload, getAuthHeader());
      toast.success("Project added successfully");
      setProjectForm({
        client_name: "",
        client_contact: "",
        project_title: "",
        project_description: "",
        location: "",
        quoted_price: "",
        agreed_price: "",
        revised_price: "",
        status: "ongoing",
        start_date: "",
        completion_date: "",
        images: [],
      });
      setShowProjectForm(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to add project");
    }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...projectForm,
        quoted_price: parseFloat(projectForm.quoted_price),
        agreed_price: projectForm.agreed_price ? parseFloat(projectForm.agreed_price) : null,
        revised_price: projectForm.revised_price ? parseFloat(projectForm.revised_price) : null,
      };

      await axios.put(
        `${API}/projects/${editingProject.id}`,
        payload,
        getAuthHeader()
      );
      toast.success("Project updated successfully");
      setEditingProject(null);
      setProjectForm({
        client_name: "",
        client_contact: "",
        project_title: "",
        project_description: "",
        location: "",
        quoted_price: "",
        agreed_price: "",
        revised_price: "",
        status: "ongoing",
        start_date: "",
        completion_date: "",
        images: [],
      });
      setShowProjectForm(false);
      fetchData();
    } catch (error) {
      toast.error("Failed to update project");
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await axios.delete(`${API}/projects/${id}`, getAuthHeader());
        toast.success("Project deleted successfully");
        fetchData();
      } catch (error) {
        toast.error("Failed to delete project");
      }
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setProjectForm({
      client_name: project.client_name,
      client_contact: project.client_contact,
      project_title: project.project_title,
      project_description: project.project_description,
      location: project.location,
      quoted_price: project.quoted_price,
      agreed_price: project.agreed_price,
      revised_price: project.revised_price,
      status: project.status,
      start_date: project.start_date?.split('T')[0] || "",
      completion_date: project.completion_date?.split('T')[0] || "",
      images: project.images || [],
    });
    setShowProjectForm(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    navigate("/admin");
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      features: product.features,
      price_range: product.price_range,
      image_url: product.image_url,
      is_featured: product.is_featured,
    });
    setShowProductForm(true);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceForm({
      title: service.title,
      description: service.description,
      icon: service.icon,
      features: service.features,
    });
    setShowServiceForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="border-b sticky top-0 z-10" style={{backgroundColor: '#17A2B8', borderColor: '#17A2B8'}}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-white">
              <User size={18} />
              <span className="font-semibold">{adminName}</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <Clock size={18} />
              <span>{formatTime(timeSpent)}</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 hover:bg-red-700 transition-colors flex items-center gap-2"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-gray-400 p-6">
            <div className="text-gray-600 text-sm font-semibold">TOTAL PRODUCTS</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{products.length}</div>
          </div>
          <div className="bg-white border border-gray-400 p-6">
            <div className="text-gray-600 text-sm font-semibold">TOTAL SERVICES</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{services.length}</div>
          </div>
          <div className="bg-white border border-gray-400 p-6">
            <div className="text-gray-600 text-sm font-semibold">NEW INQUIRIES</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">
              {inquiries.filter((i) => i.status === "new").length}
            </div>
          </div>
          <div className="bg-white border border-gray-400 p-6">
            <div className="text-gray-600 text-sm font-semibold">TOTAL PROJECTS</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">{projects.length}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6 border-b border-gray-400">
          <div className="flex gap-0">
            <button
              onClick={() => setActiveTab("products")}
              className={`px-6 py-3 font-semibold border-b-4 transition-colors flex items-center gap-2 ${
                activeTab === "products"
                  ? "text-white border-transparent"
                  : "border-transparent text-gray-700 hover:text-gray-900"
              }`}
              style={activeTab === "products" ? {borderBottomColor: '#17A2B8', color: '#17A2B8'} : {}}
              title="Products"
            >
              <Package size={20} />
              {activeTab !== "products" && `Products (${products.length})`}
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`px-6 py-3 font-semibold border-b-4 transition-colors flex items-center gap-2 ${
                activeTab === "services"
                  ? "text-white border-transparent"
                  : "border-transparent text-gray-700 hover:text-gray-900"
              }`}
              style={activeTab === "services" ? {borderBottomColor: '#17A2B8', color: '#17A2B8'} : {}}
              title="Services"
            >
              <Wrench size={20} />
              {activeTab !== "services" && `Services (${services.length})`}
            </button>
            <button
              onClick={() => setActiveTab("inquiries")}
              className={`px-6 py-3 font-semibold border-b-4 transition-colors flex items-center gap-2 ${
                activeTab === "inquiries"
                  ? "text-white border-transparent"
                  : "border-transparent text-gray-700 hover:text-gray-900"
              }`}
              style={activeTab === "inquiries" ? {borderBottomColor: '#17A2B8', color: '#17A2B8'} : {}}
              title="Inquiries"
            >
              <MessageSquare size={20} />
              {activeTab !== "inquiries" && `Inquiries (${inquiries.length})`}
            </button>
            <button
              onClick={() => setActiveTab("projects")}
              className={`px-6 py-3 font-semibold border-b-4 transition-colors flex items-center gap-2 ${
                activeTab === "projects"
                  ? "text-white border-transparent"
                  : "border-transparent text-gray-700 hover:text-gray-900"
              }`}
              style={activeTab === "projects" ? {borderBottomColor: '#17A2B8', color: '#17A2B8'} : {}}
              title="Projects"
            >
              <Briefcase size={20} />
              {activeTab !== "projects" && `Projects (${projects.length})`}
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`px-6 py-3 font-semibold border-b-4 transition-colors flex items-center gap-2 ${
                activeTab === "security"
                  ? "text-white border-transparent"
                  : "border-transparent text-gray-700 hover:text-gray-900"
              }`}
              style={activeTab === "security" ? {borderBottomColor: '#17A2B8', color: '#17A2B8'} : {}}
              title="Security"
            >
              <Shield size={20} />
              Security Settings
            </button>
          </div>
        </div>

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="bg-white border border-gray-400">
            <div className="p-6">
              <button
                onClick={() => {
                  setShowProductForm(!showProductForm);
                  setEditingProduct(null);
                  setProductForm({
                    name: "",
                    category: "",
                    description: "",
                    features: "",
                    price_range: "",
                    image_url: "",
                    is_featured: false,
                  });
                }}
                className="text-white px-4 py-2 transition-all flex items-center gap-2 mb-6 font-bold border-0 cursor-pointer"
                style={{backgroundColor: '#17A2B8'}}
                onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                <Plus size={18} />
                Add Product
              </button>

              {/* Product Form */}
              {showProductForm && (
                <div className="bg-gray-50 border border-gray-400 p-6 mb-6">
                  <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          value={productForm.name}
                          onChange={(e) =>
                            setProductForm({ ...productForm, name: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Category *
                        </label>
                        <select
                          value={productForm.category}
                          onChange={(e) =>
                            setProductForm({ ...productForm, category: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          required
                        >
                          <option value="">Select Category</option>
                          <option value="electronics">Electronics</option>
                          <option value="clothing">Clothing</option>
                          <option value="home">Home</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Description
                      </label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({ ...productForm, description: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        rows="3"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Price Range *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., $10 - $50"
                          value={productForm.price_range}
                          onChange={(e) =>
                            setProductForm({ ...productForm, price_range: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Image URL
                        </label>
                        <div className="space-y-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, true)}
                            className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          />
                          {productForm.image_url && (
                            <div className="mt-2">
                              <img 
                                src={productForm.image_url} 
                                alt="Product preview" 
                                className="max-w-48 max-h-48 object-contain border border-gray-300 rounded"
                              />
                              <button
                                type="button"
                                onClick={() => setProductForm({ ...productForm, image_url: "" })}
                                className="mt-2 text-sm text-red-600 hover:text-red-700"
                              >
                                Remove Image
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Features
                      </label>
                      <textarea
                        value={productForm.features}
                        onChange={(e) =>
                          setProductForm({ ...productForm, features: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        rows="3"
                      />
                    </div>

                    <div className="mb-4">
                      <label className="flex items-center gap-2 text-gray-700">
                        <input
                          type="checkbox"
                          checked={productForm.is_featured}
                          onChange={(e) =>
                            setProductForm({ ...productForm, is_featured: e.target.checked })
                          }
                        />
                        <span className="text-sm font-semibold">Featured Product</span>
                      </label>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="text-white px-4 py-2 transition-all font-bold border-0 cursor-pointer"
                        style={{backgroundColor: '#17A2B8'}}
                        onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.target.style.opacity = '1'}
                      >
                        {editingProduct ? "Update" : "Add"} Product
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProductForm(false);
                          setEditingProduct(null);
                        }}
                        className="bg-gray-400 text-white px-4 py-2 hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Products Table */}
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 border border-gray-400">
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('name', products, setProducts)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Name <SortIcon columnKey="name" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('category', products, setProducts)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Category <SortIcon columnKey="category" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('price_range', products, setProducts)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Price Range <SortIcon columnKey="price_range" />
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400">
                      Featured
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) => (
                    <tr
                      key={product.id}
                      className={`border border-gray-400 ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {product.name}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {product.category}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {product.price_range}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400"> ? "Yes" : "No"}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="text-white px-3 py-1 transition-all mr-2"
                          style={{backgroundColor: '#17A2B8'}}
                          onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                          onMouseLeave={(e) => e.target.style.opacity = '1'}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="bg-red-600 text-white px-3 py-1 hover:bg-red-700 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SERVICES TAB */}
        {activeTab === "services" && (
          <div className="bg-white border border-gray-400">
            <div className="p-6">
              <button
                onClick={() => {
                  setShowServiceForm(!showServiceForm);
                  setEditingService(null);
                  setServiceForm({
                    title: "",
                    description: "",
                    icon: "",
                    features: "",
                  });
                }}
                className="text-white px-4 py-2 transition-all flex items-center gap-2 mb-6"
                style={{backgroundColor: '#17A2B8'}}
                onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                <Plus size={18} />
                Add Service
              </button>

              {/* Service Form */}
              {showServiceForm && (
                <div className="bg-gray-50 border border-gray-400 p-6 mb-6">
                  <form onSubmit={editingService ? handleUpdateService : handleAddService}>
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Service Title *
                      </label>
                      <input
                        type="text"
                        value={serviceForm.title}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, title: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Description *
                      </label>
                      <textarea
                        value={serviceForm.description}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, description: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        rows="3"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Icon/Image
                        </label>
                        <div className="space-y-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, false)}
                            className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          />
                          {serviceForm.icon && (
                            <div className="mt-2">
                              {serviceForm.icon.startsWith('data:') ? (
                                <>
                                  <img 
                                    src={serviceForm.icon} 
                                    alt="Service preview" 
                                    className="max-w-24 max-h-24 object-contain border border-gray-300 rounded"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setServiceForm({ ...serviceForm, icon: "" })}
                                    className="block mt-2 text-sm text-red-600 hover:text-red-700"
                                  >
                                    Remove Image
                                  </button>
                                </>
                              ) : (
                                <div className="text-2xl">{serviceForm.icon}</div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Features
                      </label>
                      <textarea
                        value={serviceForm.features}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, features: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        rows="3"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="text-white px-4 py-2 transition-all font-bold border-0 cursor-pointer"
                        style={{backgroundColor: '#17A2B8'}}
                        onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.target.style.opacity = '1'}
                      >
                        {editingService ? "Update" : "Add"} Service
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowServiceForm(false);
                          setEditingService(null);
                        }}
                        className="bg-gray-400 text-white px-4 py-2 hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Services Table */}
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 border border-gray-400">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400">
                      Icon
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('title', services, setServices)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Title <SortIcon columnKey="title" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('description', services, setServices)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Description <SortIcon columnKey="description" />
                      </div>
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service, index) => (
                    <tr
                      key={service.id}
                      className={`border border-gray-400 ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {service.icon}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {service.title}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {service.description.substring(0, 50)}...
                      </td>
                      <td className="px-6 py-3 text-center">
                        <button
                          onClick={() => handleEditService(service)}
                          className="text-white px-3 py-1 transition-all mr-2"
                          style={{backgroundColor: '#17A2B8'}}
                          onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                          onMouseLeave={(e) => e.target.style.opacity = '1'}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteService(service.id)}
                          className="bg-red-600 text-white px-3 py-1 hover:bg-red-700 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === "inquiries" && (
          <div className="bg-white border border-gray-400">
            <div className="p-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 border border-gray-400">
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('name', inquiries, setInquiries)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Name <SortIcon columnKey="name" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('email', inquiries, setInquiries)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Email <SortIcon columnKey="email" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('phone', inquiries, setInquiries)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Phone <SortIcon columnKey="phone" />
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400">
                      Message
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400">
                      Status
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('created_at', inquiries, setInquiries)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Date <SortIcon columnKey="created_at" />
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inquiry, index) => (
                    <tr
                      key={inquiry.id}
                      className={`border border-gray-400 ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {inquiry.name}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {inquiry.email}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {inquiry.phone}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700 border-r border-gray-400">
                        {inquiry.message.substring(0, 40)}...
                      </td>
                      <td className="px-6 py-3 text-sm border-r border-gray-400">
                        <select
                          value={inquiry.status}
                          onChange={(e) => {
                            toast.success("Status updated");
                          }}
                          className="px-2 py-1 border border-gray-400"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="quoted">Quoted</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-700">
                        {new Date(inquiry.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="bg-white border border-gray-400">
            <div className="p-6">
              <button
                onClick={() => {
                  setShowProjectForm(!showProjectForm);
                  setEditingProject(null);
                  setProjectForm({
                    client_name: "",
                    client_contact: "",
                    project_title: "",
                    project_description: "",
                    location: "",
                    quoted_price: "",
                    agreed_price: "",
                    revised_price: "",
                    status: "ongoing",
                    start_date: "",
                    completion_date: "",
                    images: [],
                  });
                }}
                className="text-white px-4 py-2 transition-all flex items-center gap-2 mb-6 font-bold border-0 cursor-pointer"
                style={{backgroundColor: '#17A2B8'}}
                onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
              >
                <Plus size={18} />
                Add Project
              </button>

              {/* Project Form */}
              {showProjectForm && (
                <div className="bg-gray-50 border border-gray-400 p-6 mb-6">
                  <form onSubmit={editingProject ? handleUpdateProject : handleAddProject}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Client Name *
                        </label>
                        <input
                          type="text"
                          value={projectForm.client_name}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, client_name: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Client Contact
                        </label>
                        <input
                          type="text"
                          value={projectForm.client_contact}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, client_contact: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        value={projectForm.project_title}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, project_title: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Description
                      </label>
                      <textarea
                        value={projectForm.project_description}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, project_description: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        rows="3"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Location
                        </label>
                        <input
                          type="text"
                          value={projectForm.location}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, location: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Status
                        </label>
                        <select
                          value={projectForm.status}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, status: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        >
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Quoted Price *
                        </label>
                        <input
                          type="number"
                          value={projectForm.quoted_price}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, quoted_price: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          step="0.01"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Agreed Price
                        </label>
                        <input
                          type="number"
                          value={projectForm.agreed_price}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, agreed_price: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Revised Price
                        </label>
                        <input
                          type="number"
                          value={projectForm.revised_price}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, revised_price: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={projectForm.start_date}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, start_date: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2">
                          Completion Date
                        </label>
                        <input
                          type="date"
                          value={projectForm.completion_date}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, completion_date: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-gray-400 bg-white text-gray-900"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="text-white px-4 py-2 transition-all font-bold border-0 cursor-pointer"
                        style={{backgroundColor: '#17A2B8'}}
                        onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.target.style.opacity = '1'}
                      >
                        {editingProject ? "Update" : "Add"} Project
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProjectForm(false);
                          setEditingProject(null);
                        }}
                        className="bg-gray-400 text-white px-4 py-2 hover:bg-gray-500 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Projects Table */}
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100 border border-gray-400">
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('client_name', projects, setProjects)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Client <SortIcon columnKey="client_name" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('project_title', projects, setProjects)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Title <SortIcon columnKey="project_title" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('status', projects, setProjects)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Status <SortIcon columnKey="status" />
                      </div>
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-sm font-semibold text-gray-900 border-r border-gray-400 cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('agreed_price', projects, setProjects)}
                    >
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        Amount <SortIcon columnKey="agreed_price" />
                      </div>
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project, index) => (
                    <tr
                      key={project.id}
                      className={`border border-gray-400 ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {project.client_name}
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        {project.project_title.substring(0, 30)}
                      </td>
                      <td className="px-6 py-3 text-sm border-r border-gray-400">
                        <span className={`px-3 py-1 rounded text-white text-xs font-semibold ${
                          project.status === 'completed' ? 'bg-green-600' : 'bg-yellow-600'
                        }`}>
                          {project.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm text-gray-900 border-r border-gray-400">
                        ${project.agreed_price || project.quoted_price}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="text-white px-3 py-1 transition-all mr-2"
                          style={{backgroundColor: '#17A2B8'}}
                          onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                          onMouseLeave={(e) => e.target.style.opacity = '1'}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="bg-red-600 text-white px-3 py-1 hover:bg-red-700 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECURITY SETTINGS TAB */}
        {activeTab === "security" && (
          <div className="bg-white border border-gray-400 p-8">
            <h2 className="text-2xl font-bold text-blue-600 mb-6 flex items-center gap-2">
              <Shield size={24} />
              Security Settings
            </h2>

            <div className="max-w-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Two-Factor Authentication (2FA)</h3>
              
              <div className="bg-gray-50 border border-gray-300 p-4 rounded-lg mb-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-semibold text-gray-900">Status</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {twoFAEnabled 
                        ? "✓ Two-factor authentication is enabled" 
                        : "Two-factor authentication is disabled"}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-white text-xs font-semibold ${
                    twoFAEnabled ? 'bg-green-600' : 'bg-gray-600'
                  }`}>
                    {twoFAEnabled ? 'ENABLED' : 'DISABLED'}
                  </div>
                </div>

                <p className="text-sm text-gray-700 mb-4">
                  {twoFAEnabled 
                    ? "Your account is protected with two-factor authentication. You'll need to enter a code from your authenticator app when logging in."
                    : "Enable two-factor authentication to add an extra layer of security to your account. You'll need to use an authenticator app like Google Authenticator, Authy, or Microsoft Authenticator."}
                </p>

                <div className="flex gap-3">
                  {!twoFAEnabled ? (
                    <button
                      onClick={() => navigate("/admin/2fa-setup")}
                      className="px-4 py-2 text-white font-semibold rounded transition-all"
                      style={{backgroundColor: '#17A2B8'}}
                      onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                      onMouseLeave={(e) => e.target.style.opacity = '1'}
                    >
                      <Shield size={16} className="inline mr-2" />
                      Enable 2FA
                    </button>
                  ) : (
                    <button
                      onClick={async () => {
                        const adminEmail = localStorage.getItem("admin_email");
                        if (!adminEmail) {
                          toast.error("Admin email not found");
                          return;
                        }
                        
                        if (window.confirm("Are you sure you want to disable two-factor authentication?")) {
                          setTwoFALoading(true);
                          try {
                            await axios.post(`${API}/admin/2fa/disable?email=${adminEmail}`);
                            localStorage.removeItem("admin_2fa_enabled");
                            setTwoFAEnabled(false);
                            toast.success("2FA disabled successfully");
                          } catch (error) {
                            console.error("Disable 2FA error:", error);
                            toast.error(error.response?.data?.detail || "Failed to disable 2FA");
                          } finally {
                            setTwoFALoading(false);
                          }
                        }
                      }}
                      disabled={twoFALoading}
                      className="px-4 py-2 text-white font-semibold rounded transition-all bg-red-600 hover:bg-red-700"
                    >
                      {twoFALoading ? "Disabling..." : "Disable 2FA"}
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Recommended Authenticator Apps:</strong>
                </p>
                <ul className="text-sm text-blue-900 mt-2 ml-4 list-disc">
                  <li>Google Authenticator</li>
                  <li>Authy</li>
                  <li>Microsoft Authenticator</li>
                  <li>FreeOTP</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
