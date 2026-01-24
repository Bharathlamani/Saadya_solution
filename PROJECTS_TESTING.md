# Projects Module - Quick Testing Guide

## Backend Testing

### 1. Test Project Creation
```bash
# Using curl or Postman
POST http://localhost:8000/api/projects
Headers:
  Authorization: Bearer <admin_token>
  Content-Type: application/json

Body:
{
  "client_name": "Test Client",
  "client_contact": "contact@test.com",
  "project_title": "Test Project",
  "project_description": "A test project for verification",
  "location": "New York",
  "quoted_price": 10000,
  "agreed_price": 9500,
  "status": "ongoing",
  "start_date": "2024-01-15",
  "completion_date": "2024-03-15"
}

Response (201):
{
  "id": "uuid-here",
  "user_id": "admin-uuid",
  "client_name": "Test Client",
  ...
}
```

### 2. Test Project Listing
```bash
GET http://localhost:8000/api/projects
Headers:
  Authorization: Bearer <user_token>

# Response: User sees only their projects
# Response (Admin): Sees all projects
```

### 3. Test Project Detail
```bash
GET http://localhost:8000/api/projects/{project_id}
Headers:
  Authorization: Bearer <user_token>

# Returns full project details or 403 if not owner/admin
```

### 4. Test Project Update
```bash
PUT http://localhost:8000/api/projects/{project_id}
Headers:
  Authorization: Bearer <user_token>
  Content-Type: application/json

Body:
{
  "agreed_price": 9000,
  "status": "completed"
}

# Returns 403 if user is not owner or admin
```

### 5. Test Project Deletion
```bash
DELETE http://localhost:8000/api/projects/{project_id}
Headers:
  Authorization: Bearer <user_token>

# Returns 204 No Content if successful
# Returns 403 if unauthorized
```

### 6. Test Statistics
```bash
GET http://localhost:8000/api/projects/stats
Headers:
  Authorization: Bearer <user_token>

Response:
{
  "total_projects": 5,
  "total_value": 50000.00,
  "ongoing_count": 3,
  "completed_count": 2
}
```

## Frontend Testing

### 1. Admin Dashboard - Projects Tab

**Test Steps:**
1. Login to admin dashboard at `/admin`
2. Click on the 4th tab (Briefcase icon) - "Projects"
3. Verify stats card shows project counts
4. Click "Add Project" button
5. Fill all required fields:
   - Client Name: "Test Corp"
   - Project Title: "Website Redesign"
   - Quoted Price: "5000"
   - Select status and dates
6. Click "Add Project"
7. Verify success notification appears
8. Verify new project appears in table

**Test Sorting:**
1. Click on "Client" column header
2. Verify client names sort A-Z
3. Click again, verify sort reverses
4. Repeat for "Title" and "Amount"

**Test Edit:**
1. Click edit icon (pencil) on a project
2. Verify form populates with data
3. Change one field
4. Click "Update Project"
5. Verify success message and data updated

**Test Delete:**
1. Click delete icon (trash) on a project
2. Confirm deletion in dialog
3. Verify project removed from table

### 2. User Projects Dashboard

**Navigation:**
1. User login at `http://localhost:3000/projects`
2. Should show their assigned projects

**Test Statistics:**
1. Verify stats cards show:
   - TOTAL PROJECTS: correct count
   - ONGOING: projects with status="ongoing"
   - COMPLETED: projects with status="completed"
   - TOTAL VALUE: sum of agreed_price or quoted_price

**Test Filtering:**
1. Click "All Projects" - shows all
2. Click "Ongoing" - shows only status="ongoing"
3. Click "Completed" - shows only status="completed"

**Test Project Cards:**
1. Verify each card shows:
   - Project title and status badge
   - Client name
   - Location (if set)
   - Start date (if set)
   - Pricing info
   - First 3 images (if exist)
2. Click "View Details" button

### 3. Project Detail Page

**Navigation:**
1. From user projects, click "View Details"
2. Should navigate to `/project/{projectId}`
3. Should show full project info

**Test Image Gallery:**
1. Verify main image displays
2. Click "Next" button
3. Verify image changes
4. Click "Previous" button
5. Verify image goes back
6. Click thumbnail at bottom
7. Verify main image updates to that thumbnail
8. Verify image counter updates

**Test Information Display:**
1. Left side shows full description
2. Right sidebar shows:
   - Client name and contact
   - Location with icon
   - Start and completion dates
   - Quoted, agreed, and revised prices

**Test Responsive:**
1. Resize browser to mobile
2. Verify layout stacks vertically
3. Verify image gallery still works
4. Click back arrow
5. Should return to projects list

## Authorization Testing

### Test 1: User Can't View Other User's Project
```bash
# User A logged in, tries to access User B's project
GET /api/projects/{user_b_project_id}
Authorization: Bearer <user_a_token>

# Expected: 403 Forbidden
```

### Test 2: User Can Only Edit Own Projects
```bash
# User A tries to update User B's project
PUT /api/projects/{user_b_project_id}
Authorization: Bearer <user_a_token>

# Expected: 403 Forbidden
```

### Test 3: Admin Can See All Projects
```bash
GET /api/projects
Authorization: Bearer <admin_token>

# Expected: Returns all projects from all users
```

### Test 4: Admin Can Edit Any Project
```bash
PUT /api/projects/{any_user_project_id}
Authorization: Bearer <admin_token>

# Expected: 200 OK, project updated
```

## Edge Cases Testing

### Test 1: Empty Project List
- Create new user with no projects
- Navigate to `/projects`
- Verify "No Projects Found" message

### Test 2: Project with No Images
- Create project without images
- View detail page
- Verify image area shows "No images uploaded yet"

### Test 3: Missing Required Fields
- Try to create project without client_name
- Verify form validation shows error
- Try to submit without quoted_price
- Verify error message

### Test 4: Invalid Date
- Enter completion date before start date
- Verify form accepts (no validation rule)
- Can add validation if needed

### Test 5: Very Long Strings
- Test with 500+ character description
- Verify display doesn't break layout
- Verify truncation on card view works

### Test 6: Special Characters
- Test with project title containing: "&<>\"'"
- Verify proper HTML escaping in display

### Test 7: Price Edge Cases
- Test with price = 0
- Test with price = 999999.99
- Test with negative price (should prevent or handle)

## Performance Testing

### Test 1: List with Many Projects
- Create 50+ projects in database
- Navigate to projects list
- Verify page loads within 2 seconds
- Verify table scrolls smoothly

### Test 2: Large Image Gallery
- Add project with 20+ images
- Navigate to detail page
- Click through images
- Verify no lag in image switching

### Test 3: Concurrent Users
- Open projects page in multiple browser tabs
- Make changes in one tab
- Verify other tabs show update (if auto-refresh enabled)
- Or verify manual refresh shows updates

## Browser Compatibility Testing

Test on:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

Check:
- [ ] Layout renders correctly
- [ ] Images display properly
- [ ] Buttons are clickable
- [ ] Forms are usable
- [ ] Dates work in date pickers

## Error Handling Testing

### Test 1: Network Error During Create
1. Disconnect network
2. Click "Add Project"
3. Verify error message appears
4. Reconnect network
5. Try again, should work

### Test 2: 401 Unauthorized
1. Open projects page
2. Clear localStorage (remove token)
3. Refresh page
4. Should redirect to home

### Test 3: 404 Project Not Found
1. Navigate directly to `/project/invalid-uuid`
2. Should show "Project not found" message
3. Back button should work

### Test 4: 403 Access Denied
1. Get valid project UUID from another user
2. Try to navigate to their project detail
3. Should show error or redirect

## Success Checklist

- [ ] Admin can create projects
- [ ] Admin can view all projects
- [ ] Admin can edit any project
- [ ] Admin can delete projects
- [ ] User can view only own projects
- [ ] User can see project details
- [ ] Image gallery works
- [ ] Sorting works on all columns
- [ ] Filtering works
- [ ] Statistics are accurate
- [ ] Authorization prevents unauthorized access
- [ ] Mobile responsive
- [ ] Error messages are helpful
- [ ] Forms validate correctly
- [ ] Dates work in all browsers
- [ ] Images load correctly
- [ ] Performance is acceptable

## Test Data Generator

To quickly create test data, run this SQL:

```sql
-- Create test projects
INSERT INTO projects (
  id, user_id, client_name, project_title, 
  quoted_price, agreed_price, status, start_date
) VALUES 
(
  'uuid-1', 'admin-uuid', 'Test Corp', 'Website Project', 
  5000, 4500, 'ongoing', '2024-01-01'
),
(
  'uuid-2', 'admin-uuid', 'Another Client', 'App Development', 
  15000, 14000, 'completed', '2024-02-01'
);
```

## Known Limitations

1. Images must be provided as URLs (no upload yet)
2. No pagination on large project lists
3. No project search functionality
4. No bulk operations
5. No project templates or duplication
6. No project archiving (only delete)

## Next Steps After Testing

1. ✅ All tests pass
2. Fix any bugs found
3. Add additional validations if needed
4. Set up automated tests
5. Performance optimization if needed
6. Deploy to staging
7. User acceptance testing
8. Deploy to production

---

**Test Duration:** Approximately 30-45 minutes for complete testing
**Status:** Ready for QA
