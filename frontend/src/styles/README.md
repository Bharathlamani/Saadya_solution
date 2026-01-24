# CSS ARCHITECTURE DOCUMENTATION

## Overview

This document outlines the centralized CSS system for the Saadya Solution frontend application. All styling is managed through a modular, maintainable architecture using CSS variables and reusable component classes.

## File Structure

```
frontend/src/
├── styles/
│   ├── theme.css              # Design tokens (colors, spacing, typography)
│   ├── components-dynamic.css # Reusable component styles
│   ├── layouts.css             # Page-specific layouts
│   └── README.md               # CSS documentation
├── index.css                   # Main entry point (imports all CSS)
└── App.css                     # App-specific styles (if needed)
```

## 1. THEME.CSS - Design Tokens

The `theme.css` file defines all design variables and tokens used throughout the application.

### Color System

```css
/* Primary Colors */
--color-primary-dark: #10644a           /* Dark teal */
--color-primary: #148c61                /* Medium teal */
--color-primary-light: #24ad83           /* Light teal */

/* Secondary Colors */
--color-secondary: #f97316              /* Orange */
--color-secondary-dark: #ea580c          /* Dark orange */

/* Neutrals */
--color-white: #ffffff
--color-gray-50: #f9fafb
--color-gray-100: #f3f4f6
--color-gray-200: #e5e7eb
--color-gray-300: #d1d5db
--color-gray-400: #9ca3af
--color-gray-500: #6b7280
--color-gray-600: #4b5563
--color-gray-700: #374151
--color-gray-800: #1f2937
--color-gray-900: #111827
--color-dark-bg: #1a1a1a

/* Status Colors */
--color-success: #10b981
--color-warning: #f59e0b
--color-error: #ef4444
--color-info: #3b82f6
```

### Gradient System

```css
--gradient-primary: linear-gradient(135deg, #10644a 0%, #148c61 100%)
--gradient-secondary: linear-gradient(135deg, #f97316 0%, #ea580c 100%)
--gradient-light: linear-gradient(135deg, #e5f0eb 0%, #f5f9f7 100%)
--gradient-dark-overlay: linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.2) 100%)
```

### Spacing System

```css
--spacing-xs: 0.25rem     /* 4px */
--spacing-sm: 0.5rem      /* 8px */
--spacing-md: 1rem        /* 16px */
--spacing-lg: 1.5rem      /* 24px */
--spacing-xl: 2rem        /* 32px */
--spacing-2xl: 3rem       /* 48px */
--spacing-3xl: 4rem       /* 64px */
--spacing-4xl: 6rem       /* 96px */
```

### Typography System

```css
/* Font Families */
--font-family-base: 'Inter', sans-serif
--font-family-display: 'Manrope', sans-serif
--font-family-mono: 'Monaco', 'Menlo', monospace

/* Font Sizes */
--font-size-xs: 0.75rem    /* 12px */
--font-size-sm: 0.875rem   /* 14px */
--font-size-base: 1rem     /* 16px */
--font-size-lg: 1.125rem   /* 18px */
--font-size-xl: 1.25rem    /* 20px */
--font-size-2xl: 1.5rem    /* 24px */
--font-size-3xl: 1.875rem  /* 30px */
--font-size-4xl: 2.25rem   /* 36px */
--font-size-5xl: 3rem      /* 48px */
--font-size-6xl: 3.75rem   /* 60px */

/* Font Weights */
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
--font-weight-extrabold: 800

/* Line Heights */
--line-height-tight: 1.2
--line-height-snug: 1.375
--line-height-base: 1.5
--line-height-relaxed: 1.625
--line-height-loose: 2
```

### Border & Shadow System

```css
/* Borders */
--border-width: 1px
--border-color: #e5e7eb
--border-color-light: #f3f4f6

--border-radius-sm: 0.25rem
--border-radius-base: 0.5rem
--border-radius-md: 0.75rem
--border-radius-lg: 1rem
--border-radius-xl: 1.5rem
--border-radius-2xl: 2rem
--border-radius-full: 9999px

/* Shadows */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05)
--shadow-base: 0 1px 3px rgba(0,0,0,0.1)
--shadow-md: 0 4px 6px rgba(0,0,0,0.1)
--shadow-lg: 0 10px 15px rgba(0,0,0,0.1)
--shadow-xl: 0 20px 25px rgba(0,0,0,0.1)
--shadow-2xl: 0 25px 50px rgba(0,0,0,0.15)
```

### Transitions & Z-Index

```css
--transition-fast: 0.15s ease-in-out
--transition-base: 0.3s ease-in-out
--transition-slow: 0.5s ease-in-out

--z-dropdown: 1000
--z-fixed: 1030
--z-modal: 1050
```

## 2. COMPONENTS-DYNAMIC.CSS - Component Styles

This file contains pre-built component classes for common UI elements.

### Button System

```css
/* Usage: <button class="btn btn-primary"> */

.btn              /* Base button styles */
.btn-primary      /* Primary teal button */
.btn-secondary    /* Secondary orange button */
.btn-outline      /* Outlined button */
.btn-white        /* White button */
.btn-lg           /* Large button */
.btn-full         /* Full-width button */
```

### Card System

```css
/* Usage: <div class="card"> */

.card              /* Base card with border & shadow */
.card-header       /* Card header section */
.card-body         /* Card body section */
.card-footer       /* Card footer section */
.admin-card        /* Admin-specific card styling */
```

### Form System

```css
/* Usage: <div class="form-group"> */

.form-group        /* Form field container */
.form-label        /* Form label styling */
.form-input        /* Text input styling */
.form-select       /* Select dropdown styling */
.form-textarea     /* Textarea styling */
```

### Navigation

```css
/* Usage: <nav class="navbar"> */

.navbar            /* Navbar container */
.navbar-link       /* Navbar link */
.navbar-cta        /* Call-to-action button in navbar */
.admin-navbar      /* Admin navbar with logo badge */
```

### Headers & Sections

```css
/* Usage: <header class="header header-primary"> */

.header            /* Generic header */
.header-primary    /* Primary colored header */
.section-header    /* Section heading */
.section           /* Generic section */
.section-primary   /* Primary colored section */
.section-white     /* White background section */
.section-gray      /* Gray background section */
.section-container /* Section container with max-width */
```

### Grid System

```css
/* Usage: <div class="grid-3"> */

.grid-2           /* 2-column grid (responsive) */
.grid-3           /* 3-column grid (responsive) */
.grid-4           /* 4-column grid (responsive) */
```

## 3. LAYOUTS.CSS - Page Layouts

This file contains page-specific and layout styles.

### Page Layouts

```css
.page              /* Generic page with proper padding */
.page-with-header  /* Page with fixed header offset */
```

### Contact Header

```css
.contact-header        /* Sticky contact info bar */
.contact-info          /* Contact information container */
.contact-link          /* Individual contact link */
.social-links          /* Social media icons container */
```

### Hero Section

```css
.hero              /* Full-width hero section */
.hero-image        /* Hero background image */
.hero-overlay      /* Dark overlay for hero */
.hero-content      /* Hero text content */
.hero-buttons      /* CTA buttons in hero */
```

### Carousel

```css
.carousel                /* Main carousel container */
.carousel-slide          /* Individual slide */
.carousel-image          /* Slide image */
.carousel-controls       /* Slide indicators */
.carousel-dot            /* Individual dot indicator */
.carousel-nav-button     /* Previous/Next buttons */
```

### Product Grid

```css
.products-grid     /* Grid layout for products */
.product-card      /* Individual product card */
.product-image     /* Product image container */
.product-details   /* Product details section */
.product-name      /* Product name */
.product-price     /* Product price */
.product-category  /* Category badge */
```

### Forms

```css
.form-container    /* Form wrapper */
.form-grid         /* Form layout grid */
.form-grid-2       /* 2-column form grid */
```

### Footer

```css
.footer            /* Footer container */
.footer-container  /* Footer max-width container */
.footer-grid       /* Footer column grid */
.footer-section    /* Individual footer section */
.footer-link       /* Footer link styling */
```

## 4. HOW TO USE

### Using CSS Variables

```jsx
// In your CSS or component styles:
.my-custom-class {
    color: var(--color-primary);
    padding: var(--spacing-lg);
    font-size: var(--font-size-lg);
    background: var(--gradient-primary);
}
```

### Using Component Classes

```jsx
// In your JSX:
<button className="btn btn-primary">Click me</button>

<div className="card">
    <div className="card-header">Header</div>
    <div className="card-body">Content</div>
</div>

<div className="form-group">
    <label className="form-label">Name</label>
    <input type="text" className="form-input" />
</div>
```

### Combining Classes

```jsx
<div className="section section-primary">
    <div className="section-container">
        <h1>Heading</h1>
        <div className="grid-3">
            <div className="card">Content</div>
            <div className="card">Content</div>
            <div className="card">Content</div>
        </div>
    </div>
</div>
```

## 5. UPDATING THE DESIGN SYSTEM

### Changing Colors

1. Open `frontend/src/styles/theme.css`
2. Update the color variable you want to change:
   ```css
   --color-primary: #NEW_COLOR_CODE;
   ```
3. This automatically updates all components using that variable!

### Changing Spacing

1. Open `frontend/src/styles/theme.css`
2. Update spacing variables:
   ```css
   --spacing-lg: 2rem; /* Changed from 1.5rem */
   ```

### Changing Typography

1. Open `frontend/src/styles/theme.css`
2. Update font sizes, weights, or families:
   ```css
   --font-size-lg: 1.25rem; /* Changed from 1.125rem */
   ```

### Adding New Component Styles

1. Open `frontend/src/styles/components-dynamic.css`
2. Add your new component class:
   ```css
   .my-new-component {
       /* Styles here */
       color: var(--color-primary);
       padding: var(--spacing-lg);
   }
   ```
3. Always use CSS variables for consistency!

## 6. MIGRATION GUIDE

### From Inline Tailwind to CSS Classes

**Before:**
```jsx
<button className="bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2 rounded-lg transition">
    Click me
</button>
```

**After:**
```jsx
<button className="btn btn-primary">
    Click me
</button>
```

### Benefits

✅ **Smaller HTML** - No long class strings  
✅ **Single Source of Truth** - Change styling in one place  
✅ **Better Maintenance** - CSS is centralized  
✅ **Consistency** - All buttons look the same  
✅ **Faster Changes** - Update colors globally instantly  
✅ **Reusability** - Use same classes across app  

## 7. FILE IMPORT ORDER

```css
/* index.css imports in this order: */

1. Google Fonts (typography)
2. Tailwind CSS (for shadcn/ui components)
3. theme.css (design tokens)
4. components-dynamic.css (component styles)
5. layouts.css (page-specific styles)
6. Global styles (body, headings, etc.)
```

## 8. BEST PRACTICES

### DO ✅

- Use CSS variables for all colors, spacing, and typography
- Create reusable component classes
- Organize CSS by section with clear comments
- Keep selectors simple and maintainable
- Use flexbox and grid for layouts
- Follow the established color system
- Document new CSS additions

### DON'T ❌

- Don't use inline styles (use CSS classes instead)
- Don't use !important (indicates CSS specificity issue)
- Don't create colors outside the color system
- Don't use px for spacing (use CSS variables)
- Don't add vendor prefixes (modern browsers handle this)
- Don't use outdated CSS features

## 9. RESPONSIVE DESIGN

### Breakpoints

```css
/* Mobile First Approach */
/* Base: 0px - 640px (mobile) */
/* Tablet: 640px+ (sm) */
/* Desktop: 768px+ (md) */
/* Large: 1024px+ (lg) */
/* Extra Large: 1280px+ (xl) */
```

### Using Media Queries

```css
.my-class {
    /* Mobile styles */
    grid-template-columns: 1fr;
}

@media (min-width: 640px) {
    .my-class {
        /* Tablet styles */
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (min-width: 1024px) {
    .my-class {
        /* Desktop styles */
        grid-template-columns: repeat(3, 1fr);
    }
}
```

## 10. ANIMATIONS

### Pre-built Animations

```css
@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes pulseGlow {
    0%, 100% {
        opacity: 1;
    }
    50% {
        opacity: 0.7;
    }
}
```

### Using Animations

```css
.animated-element {
    animation: slideUp var(--transition-base);
}

.glowing-element {
    animation: pulseGlow var(--transition-slow) infinite;
}
```

## 11. TROUBLESHOOTING

### Styles not applying?

1. Check if CSS file is imported in `index.css`
2. Ensure correct class name is used
3. Check browser DevTools for CSS specificity issues
4. Clear browser cache and restart dev server

### Colors not matching design system?

1. Use CSS variable: `color: var(--color-primary);`
2. Don't hardcode colors
3. Check theme.css for correct color names

### Responsive not working?

1. Mobile-first approach: add mobile styles first
2. Use `min-width` media queries (not max-width)
3. Test on actual devices, not just browser resize
4. Use semantic media query sizes

## 12. CONTACT & SUPPORT

For questions or changes to the CSS architecture, review this documentation or check the individual CSS files for implementation details.
