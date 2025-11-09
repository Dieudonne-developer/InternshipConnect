# Internship Connect Rwanda - Design System Documentation

## Overview

This document outlines the design system implemented for the Internship Connect Rwanda platform. The system provides a comprehensive set of design tokens, components, and guidelines to ensure consistency and maintainability across the entire frontend application.

## Design Philosophy

The design system follows modern e-recruitment platform standards with a focus on:
- **Professional Appearance**: Clean, minimal design that inspires trust
- **User Experience**: Intuitive navigation and clear information hierarchy
- **Accessibility**: WCAG 2.1 AA compliance with proper contrast ratios and keyboard navigation
- **Responsiveness**: Mobile-first approach ensuring optimal experience across all devices
- **Performance**: Optimized components with efficient rendering and minimal bundle size

## Color Palette

### Primary Colors
The primary color palette uses professional blue tones that convey trust and reliability:

```css
primary: {
  50: '#eff6ff',   /* Very light blue for backgrounds */
  100: '#dbeafe',  /* Light blue for hover states */
  200: '#bfdbfe',  /* Soft blue for disabled states */
  300: '#93c5fd',  /* Medium light blue */
  400: '#60a5fa',  /* Medium blue */
  500: '#3b82f6',  /* Main primary blue */
  600: '#2563eb',  /* Dark primary blue (most used) */
  700: '#1d4ed8',  /* Darker blue for active states */
  800: '#1e40af',  /* Very dark blue */
  900: '#1e3a8a',  /* Darkest blue */
}
```

### Semantic Colors

#### Success Colors
Used for positive actions, confirmations, and success states:
```css
success: {
  50: '#ecfdf5',   /* Light green background */
  100: '#d1fae5',  /* Success message backgrounds */
  500: '#10b981',  /* Main success color */
  600: '#059669',  /* Dark success for text */
}
```

#### Warning Colors
Used for caution, pending states, and important notices:
```css
warning: {
  50: '#fffbeb',   /* Light yellow background */
  100: '#fef3c7',  /* Warning message backgrounds */
  500: '#f59e0b',  /* Main warning color */
  600: '#d97706',  /* Dark warning for text */
}
```

#### Error Colors
Used for errors, validation failures, and destructive actions:
```css
error: {
  50: '#fef2f2',   /* Light red background */
  100: '#fee2e2',  /* Error message backgrounds */
  500: '#ef4444',  /* Main error color */
  600: '#dc2626',  /* Dark error for text */
}
```

### Gray Scale
Used for text, borders, backgrounds, and neutral elements:
```css
gray: {
  50: '#f9fafb',   /* Lightest gray for backgrounds */
  100: '#f3f4f6',  /* Light gray for cards */
  200: '#e5e7eb',  /* Border gray */
  300: '#d1d5db',  /* Disabled text */
  400: '#9ca3af',  /* Placeholder text */
  500: '#6b7280',  /* Secondary text */
  600: '#4b5563',  /* Primary text */
  700: '#374151',  /* Dark text */
  800: '#1f2937',  /* Very dark text */
  900: '#111827',  /* Darkest text */
}
```

## Typography

### Font Family
The system uses **Inter** as the primary font family, providing excellent readability and modern appearance:
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

### Font Weights
- **Light (300)**: Used sparingly for large headings
- **Regular (400)**: Body text and standard content
- **Medium (500)**: Emphasis and secondary headings
- **Semibold (600)**: Primary headings and important labels
- **Bold (700)**: Strong emphasis and primary CTAs

### Typography Scale
```css
/* Headings */
h1: 2.25rem (36px) - font-bold
h2: 1.875rem (30px) - font-bold
h3: 1.5rem (24px) - font-semibold
h4: 1.25rem (20px) - font-semibold
h5: 1.125rem (18px) - font-semibold
h6: 1rem (16px) - font-semibold

/* Body Text */
text-lg: 1.125rem (18px) - Large body text
text-base: 1rem (16px) - Default body text
text-sm: 0.875rem (14px) - Small text, captions
text-xs: 0.75rem (12px) - Very small text, labels
```

## Spacing System

The spacing system uses a consistent 4px base unit:
```css
0: 0px
1: 4px
2: 8px
3: 12px
4: 16px
5: 20px
6: 24px
8: 32px
10: 40px
12: 48px
16: 64px
20: 80px
24: 96px
```

## Shadow System

Three levels of shadows provide depth and hierarchy:

### Soft Shadow
Used for subtle elevation and hover states:
```css
box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
```

### Medium Shadow
Used for cards and important elements:
```css
box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
```

### Strong Shadow
Used for modals and elevated content:
```css
box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
```

## Border Radius

Consistent border radius values for different element types:
```css
rounded-sm: 2px    /* Small elements */
rounded: 4px       /* Default buttons, inputs */
rounded-md: 6px    /* Medium elements */
rounded-lg: 8px    /* Cards, larger elements */
rounded-xl: 12px   /* Large cards, modals */
rounded-2xl: 16px  /* Hero sections, special elements */
```

## Component Library

### Buttons

#### Primary Button
The main call-to-action button with high emphasis:
```css
.btn-primary {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.2s;
}
```

#### Secondary Button
Alternative action button with medium emphasis:
```css
.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.2s;
}
```

### Cards

#### Basic Card
Standard container for content grouping:
```css
.card {
  background: white;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.card-body {
  padding: 1.5rem;
}
```

#### Stat Card
Specialized card for displaying statistics:
- Large number display
- Supporting text
- Optional icon
- Change indicator

#### Feature Card
Used for showcasing features and benefits:
- Centered icon
- Title and description
- Optional call-to-action

### Forms

#### Input Fields
Consistent styling for all form inputs:
```css
.form-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}
```

#### Validation States
- **Default**: Gray border
- **Focus**: Blue border with ring
- **Error**: Red border with error message
- **Success**: Green border (when applicable)

### Badges

Status indicators with semantic colors:
```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}
```

Variants:
- **Primary**: Blue background
- **Success**: Green background
- **Warning**: Yellow background
- **Error**: Red background

## Layout System

### Grid System
Uses CSS Grid and Flexbox for responsive layouts:
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Consistent spacing using the 4px base unit

### Container Widths
```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

## Accessibility Guidelines

### Color Contrast
All color combinations meet WCAG 2.1 AA standards:
- Normal text: 4.5:1 minimum contrast ratio
- Large text: 3:1 minimum contrast ratio
- Interactive elements: Clear focus indicators

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Logical tab order throughout the application
- Visual focus indicators on all focusable elements
- Escape key support for modals and dropdowns

### Screen Reader Support
- Semantic HTML structure
- ARIA labels and descriptions where needed
- Proper heading hierarchy (h1-h6)
- Alt text for all images
- Form labels associated with inputs

### Motion and Animation
- Smooth transitions (200ms duration)
- Respects user's motion preferences
- No auto-playing animations
- Hover effects provide clear feedback

## Responsive Design

### Mobile-First Approach
All components are designed mobile-first and enhanced for larger screens:

#### Breakpoint Strategy
- **Mobile (default)**: 320px - 639px
- **Tablet (sm)**: 640px - 767px
- **Desktop (md)**: 768px - 1023px
- **Large Desktop (lg)**: 1024px+

#### Key Responsive Patterns
- Stacked layouts on mobile, side-by-side on desktop
- Collapsible navigation on mobile
- Touch-friendly button sizes (minimum 44px)
- Readable text sizes across all devices

## Performance Considerations

### Bundle Optimization
- Tree-shaking enabled for unused code removal
- CSS purging removes unused Tailwind classes
- Component lazy loading where appropriate
- Optimized image formats and sizes

### Loading States
- Skeleton screens for content loading
- Spinner components for actions
- Progressive enhancement approach
- Graceful degradation for slow connections

## Usage Guidelines

### Do's
- Use consistent spacing from the spacing system
- Follow the color palette for all UI elements
- Implement proper focus states for accessibility
- Test components on multiple screen sizes
- Use semantic HTML elements

### Don'ts
- Don't use arbitrary colors outside the palette
- Don't skip focus indicators for interactive elements
- Don't use inconsistent spacing values
- Don't ignore mobile experience
- Don't sacrifice accessibility for aesthetics

## Component Examples

### Button Usage
```jsx
// Primary action
<Button variant="primary" size="md">
  Sign Up Now
</Button>

// Secondary action
<Button variant="secondary" size="md">
  Learn More
</Button>

// With loading state
<Button variant="primary" loading={true}>
  Creating Account...
</Button>
```

### Card Usage
```jsx
// Basic card
<Card title="User Profile" padding="md">
  <p>Card content goes here</p>
</Card>

// Stat card
<StatCard 
  title="Total Users" 
  value="5,000+" 
  change="+12% this month"
  changeType="positive"
/>
```

### Form Usage
```jsx
// Input with validation
<div>
  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
    Email Address
  </label>
  <input
    id="email"
    type="email"
    className="form-input"
    placeholder="Enter your email"
  />
</div>
```

## Maintenance and Updates

### Version Control
- All design tokens are centralized in the Tailwind configuration
- Component changes should be tested across all usage contexts
- Breaking changes require version bumping and migration guides

### Documentation Updates
- Keep this document updated with any design system changes
- Include examples for new components
- Document any accessibility considerations
- Provide migration guides for breaking changes

## Tools and Resources

### Development Tools
- **Tailwind CSS**: Utility-first CSS framework
- **Heroicons**: Icon library for consistent iconography
- **React**: Component library framework
- **Vite**: Build tool for development and production

### Design Tools
- **Figma**: Design system source of truth
- **Color Oracle**: Color blindness simulator
- **WebAIM**: Accessibility testing tools
- **Lighthouse**: Performance and accessibility auditing

---

This design system serves as the foundation for the Internship Connect Rwanda platform, ensuring consistency, accessibility, and maintainability across all frontend components and pages.

