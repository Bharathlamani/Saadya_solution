# Frontend Project Structure

## Overview
This document describes the organized structure of the frontend application, designed for easy maintenance and scalability.

## Directory Structure

```
src/
├── assets/                 # Static assets (images, icons, fonts)
│   ├── images/            # Image files
│   └── icons/             # Icon files
│
├── components/            # React components
│   ├── common/            # Shared components (Navbar, Footer, etc.)
│   ├── features/          # Feature-specific components
│   └── ui/                # UI library components (pre-built)
│
├── constants/             # Application constants
│   └── index.js          # Centralized constants and config
│
├── context/               # React Context providers
│   └── [context files]   # Global state management
│
├── hooks/                 # Custom React hooks
│   ├── use-toast.js      # Toast notification hook
│   └── [other hooks]     # Additional custom hooks
│
├── lib/                   # Utility functions
│   └── utils.js          # Helper functions and utilities
│
├── pages/                 # Page components
│   ├── HomePage.jsx
│   ├── ProductsPage.jsx
│   ├── ProductDetailPage.jsx
│   ├── ServicesPage.jsx
│   ├── ContactPage.jsx
│   ├── AdminLogin.jsx
│   ├── AdminDashboard.jsx
│   └── PaymentSuccessPage.jsx
│
├── services/              # API services
│   ├── api.js            # Base API client configuration
│   ├── authService.js    # Authentication API calls
│   ├── productService.js # Product API calls
│   ├── serviceService.js # Service API calls
│   ├── inquiryService.js # Inquiry API calls
│   ├── chatService.js    # Chat API calls
│   ├── paymentService.js # Payment API calls
│   └── index.js          # Service exports
│
├── styles/                # CSS organization
│   ├── variables.css     # CSS variables and theme
│   ├── global.css        # Main stylesheet that imports all
│   ├── base/
│   │   └── reset.css     # Reset and base styles
│   ├── components/
│   │   └── components.css # Reusable component styles
│   ├── pages/
│   │   └── pages.css     # Page-specific styles
│   └── utilities/
│       └── utilities.css  # Utility classes
│
├── App.jsx               # Main application component
├── index.jsx             # Application entry point
└── index.css             # Legacy (can be removed)
```

## Style Architecture

### CSS Organization

1. **Variables** (`styles/variables.css`)
   - CSS custom properties for colors, spacing, typography
   - Theme variables
   - Responsive breakpoints

2. **Base Styles** (`styles/base/reset.css`)
   - Typography
   - Element resets
   - Foundation styles

3. **Components** (`styles/components/components.css`)
   - Reusable component styles (navbar, cards, buttons, etc.)
   - Component-specific utilities

4. **Pages** (`styles/pages/pages.css`)
   - Page-specific layout styles
   - Page component styles

5. **Utilities** (`styles/utilities/utilities.css`)
   - Helper classes (spacing, text, borders, etc.)
   - Responsive utilities
   - Display utilities

### CSS Naming Conventions

- **BEM for components**: `.component-name__element--modifier`
- **Utility classes**: `.text-center`, `.mt-lg`, `.flex-between`
- **Component classes**: `.navbar`, `.card`, `.product-card`
- **State classes**: `.active`, `.disabled`, `.loading`

### Adding New Styles

1. **Component styles** → Add to `styles/components/components.css`
2. **Page-specific styles** → Add to `styles/pages/pages.css`
3. **Global utilities** → Add to `styles/utilities/utilities.css`
4. **Variables/theme** → Add to `styles/variables.css`

## Services Architecture

### API Client Setup

The `services/api.js` provides:
- Centralized axios configuration
- Request/response interceptors
- Authentication header handling
- Error handling and token refresh

### Service Modules

Each service module exports methods for specific API endpoints:

```javascript
// Example: productService.js
export const productService = {
  getAll: async (filters) => { /* ... */ },
  getById: async (id) => { /* ... */ },
  create: async (data) => { /* ... */ },
  update: async (id, data) => { /* ... */ },
  delete: async (id) => { /* ... */ },
};
```

### Using Services in Components

```javascript
import { productService } from '@/services';

// In component
const products = await productService.getAll();
```

## Constants Organization

All application constants are centralized in `constants/index.js`:

- **Routes**: Application routes
- **Product Categories**: Available window types
- **Status Enums**: Inquiry and payment statuses
- **Validation Rules**: Form validation patterns
- **Error/Success Messages**: User feedback messages
- **Configuration**: API URLs, timeouts, etc.

## Component Organization

### Common Components
Shared components used across multiple pages:
- Navbar
- Footer
- ChatBot
- Sidebar

### Feature Components
Components specific to features:
- Product filters
- Inquiry form
- Admin controls

### UI Components
Pre-built, reusable UI elements:
- Button
- Card
- Input
- Modal
- Alert
- etc.

## Best Practices

### 1. Style Management
- ✅ Use CSS variables for colors and spacing
- ✅ Keep styles organized by type
- ✅ Use utility classes for common patterns
- ✅ Group related styles together
- ❌ Don't mix component and page styles
- ❌ Avoid inline styles

### 2. API Services
- ✅ Use service methods instead of direct API calls
- ✅ Handle errors in services
- ✅ Document service methods with JSDoc
- ✅ Use consistent naming conventions
- ❌ Don't make API calls in components directly
- ❌ Avoid duplicating API logic

### 3. Constants
- ✅ Centralize all constants
- ✅ Use descriptive constant names
- ✅ Group related constants
- ✅ Export from index.js
- ❌ Don't hardcode values in components
- ❌ Avoid scattered magic strings

### 4. Components
- ✅ Keep components focused and single-responsibility
- ✅ Use proper folder structure
- ✅ Document complex components
- ✅ Reuse common components
- ❌ Don't create deeply nested folders
- ❌ Avoid component prop drilling (use context)

## CSS Variables Quick Reference

```css
/* Colors */
--primary              /* Primary brand color */
--secondary            /* Secondary accent color */
--background           /* Page background */
--card                 /* Card background */
--border               /* Border color */
--muted                /* Muted/disabled color */

/* Spacing */
--spacing-xs   (0.25rem)
--spacing-sm   (0.5rem)
--spacing-md   (1rem)
--spacing-lg   (1.5rem)
--spacing-xl   (2rem)
--spacing-2xl  (3rem)

/* Typography */
--font-primary         /* Body text font */
--font-heading         /* Heading font */
--font-mono           /* Code font */

/* Transitions */
--transition-fast     (0.15s)
--transition-base     (0.3s)
--transition-slow     (0.5s)
```

## Migration Guide

If migrating from old structure:

1. Move all styles to `styles/` folder
2. Update CSS imports in components
3. Create service files for API calls
4. Move constants to `constants/index.js`
5. Update component imports
6. Test all functionality

## Performance Tips

1. **CSS**: Lazy-load page-specific styles
2. **Services**: Cache API responses in context
3. **Components**: Use React.memo for expensive components
4. **Images**: Use optimized images in assets/
5. **Code Splitting**: Use lazy loading for pages

## Troubleshooting

### Styles not applying?
- Check import order in `global.css`
- Verify CSS selectors specificity
- Check CSS variable definitions
- Clear browser cache

### API calls failing?
- Check API_BASE_URL in constants
- Verify authentication token in localStorage
- Check network tab in DevTools
- Review error messages in console

### Component not found?
- Check import paths
- Verify file exists in expected folder
- Check __init__.js exports
- Review folder structure

## Future Improvements

- [ ] Add theming system (light/dark mode)
- [ ] Implement CSS-in-JS solution
- [ ] Add Storybook for component documentation
- [ ] Create component templates
- [ ] Add end-to-end testing
- [ ] Performance optimization
- [ ] Accessibility improvements
