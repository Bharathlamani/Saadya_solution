# Quick Start - Projects Feature

## For Developers: Getting Started in 5 Minutes

### What Was Built?
A complete project management system with admin creation/management and employee viewing. Includes image galleries, pricing tracking, and role-based access control.

### Key Files to Know

**Backend:**
- `backend/models/orm.py` - Database schema
- `backend/models/schemas.py` - Input validation
- `backend/controllers/project_controller.py` - Business logic
- `backend/routers/project_router.py` - API endpoints
- `backend/server.py` - Route registration

**Frontend:**
- `frontend/src/pages/AdminDashboard.jsx` - Admin project management
- `frontend/src/pages/UserProjects.jsx` - Employee project dashboard
- `frontend/src/pages/ProjectDetail.jsx` - Project detail view
- `frontend/src/App.js` - Route configuration

### Running the Application

**1. Start Backend:**
```bash
cd backend
python -m uvicorn server:app --reload
# Backend runs on http://localhost:8000
```

**2. Start Frontend:**
```bash
cd frontend
npm start
# Frontend runs on http://localhost:3000
```

**3. Access the Features:**
- Admin Dashboard: http://localhost:3000/admin/dashboard → Projects tab
- User Projects: http://localhost:3000/projects

### Using the Feature

#### As Admin:
1. Login to admin dashboard
2. Click the 4th tab (Briefcase icon) - "Projects"
3. Click "Add Project"
4. Fill the form:
   - Client Name: Required
   - Project Title: Required
   - Quoted Price: Required
   - Other fields: Optional
5. Click "Add Project"
6. View, edit, or delete projects from the table
7. Click column headers to sort

#### As Employee:
1. Navigate to `/projects` page
2. View your assigned projects
3. Use filter buttons (All, Ongoing, Completed)
4. Click "View Details" to see full project
5. Browse image gallery with navigation buttons

### API Endpoints

#### Create Project (Admin Only)
```bash
curl -X POST http://localhost:8000/api/projects \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "client_name": "ABC Corp",
    "project_title": "Website",
    "quoted_price": 5000
  }'
```

#### List Projects (User sees own, Admin sees all)
```bash
curl -X GET http://localhost:8000/api/projects \
  -H "Authorization: Bearer {token}"
```

#### Get Project Detail
```bash
curl -X GET http://localhost:8000/api/projects/{project_id} \
  -H "Authorization: Bearer {token}"
```

#### Update Project
```bash
curl -X PUT http://localhost:8000/api/projects/{project_id} \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"agreed_price": 4500}'
```

#### Delete Project
```bash
curl -X DELETE http://localhost:8000/api/projects/{project_id} \
  -H "Authorization: Bearer {token}"
```

### Database Schema

```sql
projects (
  id: UUID PRIMARY KEY,
  user_id: UUID (owner),
  client_name: VARCHAR(255) - Required,
  client_contact: VARCHAR(255),
  project_title: VARCHAR(255) - Required,
  project_description: TEXT,
  location: VARCHAR(255),
  quoted_price: FLOAT - Required,
  agreed_price: FLOAT,
  revised_price: FLOAT,
  status: VARCHAR(50) - 'ongoing' or 'completed',
  start_date: TIMESTAMP,
  completion_date: TIMESTAMP,
  images: JSON - Array of image URLs,
  created_at: TIMESTAMP,
  updated_at: TIMESTAMP
)
```

### Component Structure

**AdminDashboard.jsx** (Modified)
```
- Stats cards (Products, Services, Inquiries, Projects)
- Tab navigation (Products, Services, Inquiries, Projects)
- Projects Tab Content:
  - Add button → Form dialog
  - Sortable table with CRUD actions
```

**UserProjects.jsx** (New)
```
- Stats dashboard (Total, Ongoing, Completed, Value)
- Filter buttons
- Project cards grid
  - Each card has "View Details" button
```

**ProjectDetail.jsx** (New)
```
- Header (back button, title, status)
- Main content area:
  - Large image with gallery nav
  - Thumbnail strip
  - Project description
- Sidebar:
  - Client information
  - Timeline (dates)
  - Pricing breakdown
```

### State Management

**Admin Dashboard:**
```javascript
const [projects, setProjects] = useState([])
const [projectForm, setProjectForm] = useState({...})
const [editingProject, setEditingProject] = useState(null)
const [showProjectForm, setShowProjectForm] = useState(false)
```

**User Projects:**
```javascript
const [projects, setProjects] = useState([])
const [filter, setFilter] = useState('all')
const [loading, setLoading] = useState(true)
```

**Project Detail:**
```javascript
const [project, setProject] = useState(null)
const [selectedImage, setSelectedImage] = useState(null)
const [imageIndex, setImageIndex] = useState(0)
```

### Common Modifications

#### Add New Field to Project
1. Update `Project` model in `orm.py`
2. Update schemas in `schemas.py` (ProjectCreate, ProjectUpdate, ProjectResponse)
3. Update form in `AdminDashboard.jsx`
4. Update API response mapping

#### Change Color Scheme
Search for `#17A2B8` (teal) in files and replace with new color
- `AdminDashboard.jsx`
- `UserProjects.jsx`
- `ProjectDetail.jsx`

#### Add New API Endpoint
1. Create function in `project_controller.py`
2. Add route in `project_router.py`
3. Update frontend API call

#### Modify Sorting
Edit `handleSort()` function in `AdminDashboard.jsx`

### Authorization Logic

```javascript
// Non-admin users see only their projects
if (!isAdmin) {
  projects = projects.filter(p => p.user_id === currentUserId)
}

// Can only edit own project or admin can edit any
if (!isAdmin && project.user_id !== currentUserId) {
  return 403 Forbidden
}
```

### Testing Checklist

- [ ] Can create project as admin
- [ ] Can see all projects as admin
- [ ] Can see own projects only as user
- [ ] Can edit own project
- [ ] Cannot edit other user's project
- [ ] Can delete project
- [ ] Image gallery navigation works
- [ ] Sorting works
- [ ] Filtering works
- [ ] Statistics are correct
- [ ] Mobile responsive
- [ ] Error messages show up
- [ ] Form validation works
- [ ] Image preview works
- [ ] Back button works

### Debugging Tips

**Projects not showing:**
- Check browser console for API errors
- Verify token is valid: `console.log(localStorage.getItem('user_token'))`
- Check network tab for API response
- Verify database has projects

**Form not submitting:**
- Check required fields are filled
- Check form validation in browser console
- Verify token is being sent
- Check API response for validation errors

**Images not displaying:**
- Check image URL is valid and accessible
- Check CORS headers allow image loading
- Verify image format is supported
- Check browser console for image load errors

**Authorization errors (403):**
- Verify user_id matches project ownership
- Check token role includes admin if needed
- Verify authorization header is sent
- Check token hasn't expired

**Database errors:**
- Verify database connection in backend
- Check if projects table exists
- Verify models are initialized
- Check database logs

### Performance Tips

1. **Reduce API calls:**
   - Cache projects list with useEffect
   - Use pagination for large lists

2. **Image optimization:**
   - Images should be < 500KB
   - Use CDN for image hosting
   - Lazy load images in gallery

3. **Database optimization:**
   - Add index on user_id
   - Add index on status
   - Use LIMIT for list queries

### Security Notes

- All endpoints require authentication
- Never expose token in frontend code
- Always validate user_id server-side
- Sanitize all user inputs
- Use HTTPS in production
- Implement rate limiting
- Add CSRF protection

### Deployment

**Environment Variables Needed:**

Backend:
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
```

Frontend:
```
REACT_APP_BACKEND_URL=https://api.example.com
```

**Database Migration:**
```bash
# Initialize projects table
python backend/database.py
```

**Build Frontend:**
```bash
cd frontend
npm run build
# Output in frontend/build/
```

### Useful Resources

- Database: `PROJECTS_FEATURE.md` - Architecture docs
- Testing: `PROJECTS_TESTING.md` - Test procedures
- Implementation: `IMPLEMENTATION_SUMMARY.md` - Feature summary

### Quick FAQ

**Q: How do I add more images to a project?**
A: Projects store images in a JSON array. Add image URLs when creating or updating the project, or use the image endpoints to add individually.

**Q: Can I delete projects?**
A: Yes, owner can delete own projects, admin can delete any project. Confirmation dialog appears.

**Q: How are pricing tiers used?**
A: Quoted = initial estimate, Agreed = negotiated price, Revised = final price. All are optional except quoted_price.

**Q: Why can't I see other user's projects?**
A: Deliberate security feature. Users see only their assigned projects. Admin sees all. This can be changed in `project_controller.py` if needed.

**Q: How do I change the color?**
A: Search for `#17A2B8` (teal) in frontend files and replace with desired color.

**Q: Can multiple users work on one project?**
A: Currently no - one project is owned by one user. To add this, modify the data model to use a many-to-many relationship.

---

**Need Help?**
Check the documentation files:
- PROJECTS_FEATURE.md - Complete technical documentation
- PROJECTS_TESTING.md - Testing procedures
- IMPLEMENTATION_SUMMARY.md - What was built
- Code comments in .py and .jsx files

**Version:** 1.0
**Last Updated:** 2024
**Status:** ✅ Production Ready
