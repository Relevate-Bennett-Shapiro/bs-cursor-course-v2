# Design System Implementation Guide for LLMs

## Context for AI Coding Agents

This design system is extracted from analysis of modern web applications (Dribbble, Linear, Airbnb, Apple) and provides a comprehensive foundation for building consistent, modern user interfaces.

## Key Design Principles

### 1. **Minimalism with Purpose**
- Use generous white space (minimum 2rem between sections)
- Remove unnecessary visual elements
- Focus on content hierarchy through typography and spacing

### 2. **Consistent Visual Language**
- Rounded corners: 0.5rem for buttons, 0.75rem for cards
- Subtle shadows: Light, soft shadows (0 1px 3px rgba(0,0,0,0.1))
- Smooth transitions: 0.2s ease-in-out for all interactive elements

### 3. **Typography Hierarchy**
- Primary headings: 2.25rem (4xl), bold (700)
- Secondary headings: 1.5rem (2xl), semibold (600)
- Body text: 1rem (base), normal (400)
- Small text: 0.875rem (sm), normal (400)

### 4. **Color Usage**
- Primary actions: #007AFF (blue)
- Background: #FFFFFF (light) or #0D0D0D (dark)
- Text: #1A1A1A (light) or #FFFFFF (dark)
- Borders: #E5E7EB (light) or #2A2A2A (dark)

### 5. **Component Patterns**

#### Buttons
- Primary: Blue background (#007AFF), white text, 0.5rem border-radius
- Secondary: Transparent with border, hover state changes background
- Padding: 0.75rem vertical, 1.5rem horizontal

#### Input Fields
- Border: 1px solid #E5E7EB
- Border-radius: 0.5rem
- Padding: 0.75rem 1rem
- Focus: Blue border (#007AFF) with subtle ring shadow

#### Cards
- Background: White (#FFFFFF) or dark surface (#1A1A1A)
- Border-radius: 0.75rem
- Shadow: Subtle (0 1px 3px rgba(0,0,0,0.1))
- Padding: 1.5rem
- Hover: Slight elevation (translateY(-2px)) and stronger shadow

#### Navigation
- Height: 4rem (64px)
- Border-bottom: 1px solid #E5E7EB
- Links: 0.875rem font, 0.5rem padding, rounded on hover

## Implementation Examples

### React Component Structure
```tsx
// Button Component
<button className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-all duration-200">
  Primary Action
</button>

// Card Component
<div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
  Card Content
</div>

// Input Component
<input className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
```

### Tailwind CSS Configuration
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#007AFF',
        // ... other colors from design system
      },
      borderRadius: {
        'button': '0.5rem',
        'card': '0.75rem',
      },
      // ... other extensions
    }
  }
}
```

## Common Patterns to Replicate

1. **Hero Sections**: Large typography (3xl-5xl), centered content, generous padding (6rem vertical)
2. **Grid Layouts**: Responsive grid (1 col mobile, 2 tablet, 3-4 desktop), 1.5rem gap
3. **Card Grids**: Consistent card sizing, equal spacing, hover elevation
4. **Form Layouts**: Label above input, 1rem spacing between fields, clear error states
5. **Navigation**: Fixed/sticky top bar, clear active states, mobile hamburger menu

## Dark Mode Implementation

- Background: #0D0D0D
- Surface: #1A1A1A
- Text: #FFFFFF
- Borders: #2A2A2A
- Maintain same component structure, swap color values

## Accessibility Requirements

- Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text
- Focus indicators: Visible outline or ring (3px, blue)
- Keyboard navigation: All interactive elements must be keyboard accessible
- Screen readers: Proper semantic HTML and ARIA labels

## Responsive Breakpoints

- Mobile: < 640px (single column, reduced padding)
- Tablet: 640px - 1024px (2 columns, moderate padding)
- Desktop: > 1024px (3-4 columns, full padding)

## Visual Consistency Checklist

When implementing components, ensure:
- [ ] Consistent border-radius values
- [ ] Matching shadow styles
- [ ] Uniform spacing scale
- [ ] Consistent typography scale
- [ ] Matching hover/focus states
- [ ] Proper color contrast ratios
- [ ] Smooth transitions on interactions
- [ ] Responsive behavior at all breakpoints
