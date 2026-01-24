# Frontend Setup & Maintenance Guide

## Quick Start

### Installation
```bash
cd frontend
npm install
```

### Development Server
```bash
npm start
```

The app will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
```

## Project Structure Overview

### Folders

#### `src/`
Main source code directory

#### `src/styles/`
Centralized CSS management
- `variables.css` - All CSS variables and theme colors
- `global.css` - Main stylesheet that imports all modules
- `base/` - Reset and base element styles
- `components/` - Reusable component styles
- `pages/` - Page-specific styles
- `utilities/` - Helper and utility classes

#### `src/services/`
API service layer
- `api.js` - Base axios configuration
- `authService.js` - Authentication API calls
- `productService.js` - Product operations
- `serviceService.js` - Service operations
- `inquiryService.js` - Inquiry management
- `chatService.js` - Chat/bot integration
- `paymentService.js` - Payment processing
- `index.js` - Centralized exports

#### `src/constants/`
Application-wide constants
- Routes, enums, validation rules, messages
- All magic strings should be defined here

#### `src/components/`
React components
- `common/` - Shared layout components (Navbar, Footer)
- `features/` - Feature-specific components
- `ui/` - Pre-built UI library components

#### `src/pages/`
Page-level components
- HomePage, ProductsPage, AdminDashboard, etc.

#### `src/assets/`
Static files
- `images/` - Image assets
- `icons/` - Icon files

#### `src/hooks/`
Custom React hooks

#### `src/lib/`
Utility functions and helpers

## CSS Guidelines

### 1. Adding New Styles

**For component styles:**
```css
/* Add to styles/components/components.css */
.my-component {
  padding: var(--spacing-md);
  background: hsl(var(--card));
}
```

**For page styles:**
```css
/* Add to styles/pages/pages.css */
.my-page {
  min-height: 100vh;
  padding: var(--spacing-xl);
}
```

**For utilities:**
```css
/* Add to styles/utilities/utilities.css */
.my-utility {
  /* utility class */
}
```

### 2. Using CSS Variables

Always use predefined CSS variables:
```css
/* ✅ Good */
color: hsl(var(--primary));
padding: var(--spacing-lg);
transition: all var(--transition-base);

/* ❌ Bad */
color: #0f172a;
padding: 24px;
transition: all 0.3s;
```

### 3. Responsive Design

Use Tailwind or custom media queries:
```css
/* Using utility classes */
<div className="md-hidden lg-flex">...</div>

/* Using media queries */
@media (max-width: 768px) {
  .my-component {
    /* mobile styles */
  }
}
```

### 4. Color System

Primary colors are defined in CSS variables:
```css
--primary            /* Dark blue #0f172a */
--secondary          /* Orange #f97316 */
--background         /* Light background */
--card               /* Card background */
--border             /* Border color */
--muted              /* Disabled/muted state */
```

## API Services

### 1. Using Services in Components

```javascript
import { productService } from '@/services';

function MyComponent() {
  const [products, setProducts] = useState([]);
  
  useEffect(() => {
    productService.getAll()
      .then(setProducts)
      .catch(error => console.error(error));
  }, []);
  
  return <div>{/* render products */}</div>;
}
```

### 2. Adding New Service Methods

```javascript
// In services/myService.js
export const myService = {
  getAll: async () => {
    const response = await apiClient.get('/endpoint');
    return response.data;
  },
  
  create: async (data) => {
    const response = await apiClient.post('/endpoint', data);
    return response.data;
  },
};
```

### 3. Error Handling

```javascript
try {
  const data = await productService.getAll();
  // success handling
} catch (error) {
  const message = error.response?.data?.message || 'Error occurred';
  console.error(message);
  // show error to user
}
```

## Constants

### Using Constants

```javascript
import { 
  ROUTES, 
  PRODUCT_CATEGORIES, 
  ERROR_MESSAGES 
} from '@/constants';

// Use instead of hardcoding
navigate(ROUTES.PRODUCTS);
handleError(ERROR_MESSAGES.SERVER_ERROR);
categories.map(cat => PRODUCT_CATEGORIES.includes(cat));
```

### Adding New Constants

Add all constants to `src/constants/index.js`:
```javascript
export const MY_FEATURE_CONFIG = {
  OPTION_1: 'value1',
  OPTION_2: 'value2',
};
```

## Common Tasks

### Adding a New Page

1. Create component in `src/pages/`
```javascript
// src/pages/MyPage.jsx
import '@/styles/pages/pages.css';

function MyPage() {
  return <div className="my-page">...</div>;
}

export default MyPage;
```

2. Add route in `App.js`
```javascript
<Route path="/my-page" element={<MyPage />} />
```

3. Add route constant in `constants/index.js`
```javascript
export const ROUTES = {
  // ...
  MY_PAGE: '/my-page',
};
```

4. Add page styles in `styles/pages/pages.css`

### Adding New API Service

1. Create service file: `src/services/myService.js`
```javascript
import apiClient from './api';

export const myService = {
  getAll: async () => { /* ... */ },
  getById: async (id) => { /* ... */ },
  create: async (data) => { /* ... */ },
};

export default myService;
```

2. Export from `services/index.js`
```javascript
export { default as myService } from './myService';
```

### Adding New Component

1. Create component file
```javascript
// src/components/common/MyComponent.jsx
function MyComponent({ title, description }) {
  return (
    <div className="my-component">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default MyComponent;
```

2. Add styles
```css
/* Add to styles/components/components.css */
.my-component {
  padding: var(--spacing-lg);
  background: hsl(var(--card));
  border-radius: var(--radius);
}
```

3. Use in page/component
```javascript
import MyComponent from '@/components/common/MyComponent';

function MyPage() {
  return <MyComponent title="Hello" description="World" />;
}
```

## Styling Best Practices

### 1. Naming Conventions

```css
/* Components: descriptive names */
.product-card { }
.product-card__image { }
.product-card__title { }

/* Utilities: functional names */
.text-center { }
.mt-lg { }
.flex-between { }

/* Modifiers: state-based names */
.product-card.active { }
.button.disabled { }
.form-input.error { }
```

### 2. Organization

Keep related styles together:
```css
/* Group by component */
.card {
  background: hsl(var(--card));
}

.card-header {
  border-bottom: 1px solid hsl(var(--border));
}

.card-body {
  padding: var(--spacing-lg);
}

.card-footer {
  border-top: 1px solid hsl(var(--border));
}
```

### 3. Avoid

- ❌ Inline styles: `style={{ color: 'red' }}`
- ❌ Magic numbers: `padding: 24px` (use `var(--spacing-lg)`)
- ❌ Deep nesting: More than 2 levels
- ❌ `!important`: Indicates specificity issues
- ❌ Hardcoded colors: Use CSS variables

## Performance Tips

1. **CSS**: Only import what you need
2. **Components**: Memoize expensive components
3. **Services**: Cache API responses
4. **Images**: Optimize and lazy-load
5. **Code**: Use React.lazy for route-based splitting

## Troubleshooting

### Styles Not Applied
1. Check CSS import order in `global.css`
2. Verify selector specificity
3. Clear browser cache (Ctrl+Shift+Delete)
4. Check DevTools for CSS errors

### API Calls Not Working
1. Check API_BASE_URL in constants
2. Verify backend is running
3. Check browser console for errors
4. Inspect network tab in DevTools

### Import Errors
1. Check file exists at path
2. Verify export in index.js
3. Check for typos in import path
4. Ensure @ alias is configured in jsconfig.json

## Environment Variables

Create `.env` file in `frontend/` directory:
```env
REACT_APP_API_URL=http://127.0.0.1:8000/api
REACT_APP_ENV=development
```

Note: Variables must start with `REACT_APP_`

## Testing

### Running Tests
```bash
npm test
```

### Writing Tests
```javascript
import { render, screen } from '@testing-library/react';
import MyComponent from './MyComponent';

test('renders correctly', () => {
  render(<MyComponent />);
  expect(screen.getByText('text')).toBeInTheDocument();
});
```

## Deployment

### Build
```bash
npm run build
```

### Build Output
- Location: `build/`
- Ready for deployment to static hosting
- Optimized for production

## Resources

- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [MDN CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS)
- [Axios Documentation](https://axios-http.com)

## Support

For issues or questions:
1. Check this documentation first
2. Review project structure
3. Check console for error messages
4. Review GitHub issues
5. Contact development team
