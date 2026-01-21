import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogOut, Plus, Edit, Trash2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showServiceDialog, setShowServiceDialog] = useState(false);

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

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      navigate("/admin");
      return;
    }
    fetchData();
  }, [navigate]);

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` },
  });

  const fetchData = async () => {
    try {
      const [productsRes, servicesRes, inquiriesRes] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/services`),
        axios.get(`${API}/inquiries`, getAuthHeader()),
      ]);
      setProducts(productsRes.data);
      setServices(servicesRes.data);
      setInquiries(inquiriesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        navigate("/admin");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_name");
    navigate("/admin");
    toast.success("Logged out successfully");
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...productForm,
        features: productForm.features.split("\n").filter(f => f.trim()),
        specifications: {},
      };

      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct}`, data, getAuthHeader());
        toast.success("Product updated");
      } else {
        await axios.post(`${API}/products`, data, getAuthHeader());
        toast.success("Product created");
      }

      setShowProductDialog(false);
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
      fetchData();
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error("Failed to save product");
    }
  };

  const handleProductEdit = (product) => {
    setEditingProduct(product.id);
    setProductForm({
      name: product.name,
      category: product.category,
      description: product.description,
      features: product.features.join("\n"),
      price_range: product.price_range,
      image_url: product.image_url,
      is_featured: product.is_featured,
    });
    setShowProductDialog(true);
  };

  const handleProductDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/products/${id}`, getAuthHeader());
      toast.success("Product deleted");
      fetchData();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product");
    }
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...serviceForm,
        features: serviceForm.features.split("\n").filter(f => f.trim()),
      };

      if (editingService) {
        await axios.put(`${API}/services/${editingService}`, data, getAuthHeader());
        toast.success("Service updated");
      } else {
        await axios.post(`${API}/services`, data, getAuthHeader());
        toast.success("Service created");
      }

      setShowServiceDialog(false);
      setEditingService(null);
      setServiceForm({ title: "", description: "", icon: "", features: "" });
      fetchData();
    } catch (error) {
      console.error("Error saving service:", error);
      toast.error("Failed to save service");
    }
  };

  const handleServiceEdit = (service) => {
    setEditingService(service.id);
    setServiceForm({
      title: service.title,
      description: service.description,
      icon: service.icon,
      features: service.features?.join("\n") || "",
    });
    setShowServiceDialog(true);
  };

  const handleServiceDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await axios.delete(`${API}/services/${id}`, getAuthHeader());
      toast.success("Service deleted");
      fetchData();
    } catch (error) {
      console.error("Error deleting service:", error);
      toast.error("Failed to delete service");
    }
  };

  const updateInquiryStatus = async (id, status) => {
    try {
      await axios.put(`${API}/inquiries/${id}?status=${status}`, {}, getAuthHeader());
      toast.success("Status updated");
      fetchData();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-extrabold text-slate-900" data-testid="dashboard-title">Glazing Hub Admin</h1>
          <Button onClick={handleLogout} variant="outline" data-testid="logout-button">
            <LogOut size={20} className="mr-2" /> Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="products">
          <TabsList>
            <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
            <TabsTrigger value="services" data-testid="tab-services">Services</TabsTrigger>
            <TabsTrigger value="inquiries" data-testid="tab-inquiries">Inquiries</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Products</CardTitle>
                    <CardDescription>Manage your product catalog</CardDescription>
                  </div>
                  <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
                    <DialogTrigger asChild>
                      <Button onClick={() => { setEditingProduct(null); setProductForm({ name: "", category: "", description: "", features: "", price_range: "", image_url: "", is_featured: false }); }} data-testid="add-product-button">
                        <Plus size={20} className="mr-2" /> Add Product
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingProduct ? "Edit Product" : "Add Product"}</DialogTitle>
                        <DialogDescription>Fill in the product details</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleProductSubmit} className="space-y-4" data-testid="product-form">
                        <div>
                          <Label>Name</Label>
                          <Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required data-testid="product-input-name" />
                        </div>
                        <div>
                          <Label>Category</Label>
                          <Select value={productForm.category} onValueChange={(val) => setProductForm({ ...productForm, category: val })}>
                            <SelectTrigger data-testid="product-select-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Windows">Windows</SelectItem>
                              <SelectItem value="Doors">Doors</SelectItem>
                              <SelectItem value="Conservatories">Conservatories</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} required data-testid="product-input-description" />
                        </div>
                        <div>
                          <Label>Features (one per line)</Label>
                          <Textarea value={productForm.features} onChange={(e) => setProductForm({ ...productForm, features: e.target.value })} rows={5} data-testid="product-input-features" />
                        </div>
                        <div>
                          <Label>Price Range</Label>
                          <Input value={productForm.price_range} onChange={(e) => setProductForm({ ...productForm, price_range: e.target.value })} placeholder="e.g., £500 - £1,500" required data-testid="product-input-price" />
                        </div>
                        <div>
                          <Label>Image URL</Label>
                          <Input value={productForm.image_url} onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })} required data-testid="product-input-image" />
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" checked={productForm.is_featured} onChange={(e) => setProductForm({ ...productForm, is_featured: e.target.checked })} data-testid="product-checkbox-featured" />
                          <Label>Featured Product</Label>
                        </div>
                        <Button type="submit" className="w-full" data-testid="product-submit-button">Save Product</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Featured</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id} data-testid={`product-row-${product.id}`}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>{product.price_range}</TableCell>
                        <TableCell>{product.is_featured ? "Yes" : "No"}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleProductEdit(product)} data-testid={`product-edit-${product.id}`}>
                              <Edit size={16} />
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleProductDelete(product.id)} data-testid={`product-delete-${product.id}`}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Services</CardTitle>
                    <CardDescription>Manage your services</CardDescription>
                  </div>
                  <Dialog open={showServiceDialog} onOpenChange={setShowServiceDialog}>
                    <DialogTrigger asChild>
                      <Button onClick={() => { setEditingService(null); setServiceForm({ title: "", description: "", icon: "", features: "" }); }} data-testid="add-service-button">
                        <Plus size={20} className="mr-2" /> Add Service
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingService ? "Edit Service" : "Add Service"}</DialogTitle>
                        <DialogDescription>Fill in the service details</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleServiceSubmit} className="space-y-4" data-testid="service-form">
                        <div>
                          <Label>Title</Label>
                          <Input value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} required data-testid="service-input-title" />
                        </div>
                        <div>
                          <Label>Icon (emoji)</Label>
                          <Input value={serviceForm.icon} onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })} placeholder="🪟" required data-testid="service-input-icon" />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Textarea value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} required data-testid="service-input-description" />
                        </div>
                        <div>
                          <Label>Features (one per line)</Label>
                          <Textarea value={serviceForm.features} onChange={(e) => setServiceForm({ ...serviceForm, features: e.target.value })} rows={5} data-testid="service-input-features" />
                        </div>
                        <Button type="submit" className="w-full" data-testid="service-submit-button">Save Service</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Icon</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {services.map((service) => (
                      <TableRow key={service.id} data-testid={`service-row-${service.id}`}>
                        <TableCell className="text-2xl">{service.icon}</TableCell>
                        <TableCell className="font-medium">{service.title}</TableCell>
                        <TableCell>{service.description.substring(0, 60)}...</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleServiceEdit(service)} data-testid={`service-edit-${service.id}`}>
                              <Edit size={16} />
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => handleServiceDelete(service.id)} data-testid={`service-delete-${service.id}`}>
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inquiries" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer Inquiries</CardTitle>
                <CardDescription>Manage customer inquiries and quotes</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inquiries.map((inquiry) => (
                      <TableRow key={inquiry.id} data-testid={`inquiry-row-${inquiry.id}`}>
                        <TableCell className="font-medium">{inquiry.name}</TableCell>
                        <TableCell>{inquiry.email}</TableCell>
                        <TableCell>{inquiry.phone}</TableCell>
                        <TableCell>{inquiry.message.substring(0, 50)}...</TableCell>
                        <TableCell>
                          <Select value={inquiry.status} onValueChange={(val) => updateInquiryStatus(inquiry.id, val)}>
                            <SelectTrigger className="w-32" data-testid={`inquiry-status-${inquiry.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="contacted">Contacted</SelectItem>
                              <SelectItem value="quoted">Quoted</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{new Date(inquiry.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
