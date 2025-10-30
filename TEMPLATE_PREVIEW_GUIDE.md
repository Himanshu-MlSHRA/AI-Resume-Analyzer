# Template Preview System Guide

This guide explains how the template preview system works and how to add new resume templates.

## Overview

The template preview system displays actual resume template images in the theme selection page, allowing users to see exactly what their resume will look like before selecting a template.

## How It Works

### Template Selection Page (`/builder`)

The main template selection page displays:
- **6 Professional Templates**: Each with a preview image
- **Hover Effects**: Images scale slightly on hover
- **Selection Indicators**: Blue ring and checkmark for selected template
- **Popular Badges**: Green "Popular" badge for recommended templates
- **Error Handling**: Falls back to placeholder if image fails to load

### Template Images

All template preview images are stored in the `/public` folder:
- `classic-executive-resume-template-with-traditional.jpg` (72 KB)
- `creative.jpg` (110 KB)
- `minimal-clean-resume-template-with-simple-layout.jpg` (113 KB)
- `modern-professional-resume-template-with-clean-typ.jpg` (80 KB)
- `academic-scholar-resume-template-with-detailed-sec.jpg` (88 KB)
- `startup-ready-resume-template-with-modern-design.jpg` (93 KB)

## Template Configuration

Templates are defined in `app/builder/page.jsx`:

```javascript
const resumeThemes = [
  {
    id: "classic",
    name: "Classic Executive",
    description: "Traditional format ideal for corporate and executive positions",
    preview: "/classic-executive-resume-template-with-traditional.jpg",
    color: "gray",
    popular: true,
  },
  // ... more templates
]
```

### Template Properties

- **id**: Unique identifier for the template
- **name**: Display name shown to users
- **description**: Brief description of the template
- **preview**: Path to the preview image in `/public` folder
- **color**: Color theme for UI elements
- **popular**: Whether to show "Popular" badge

## Adding New Templates

### Step 1: Add Preview Image

1. Add your template preview image to the `/public` folder
2. Use descriptive filename (e.g., `my-new-template-preview.jpg`)
3. Recommended size: 400x600px or similar aspect ratio
4. Keep file size under 200KB for fast loading

### Step 2: Update Template Configuration

Add your template to the `resumeThemes` array in `app/builder/page.jsx`:

```javascript
{
  id: "my-template",
  name: "My Template Name",
  description: "Description of your template",
  preview: "/my-new-template-preview.jpg",
  color: "blue",
  popular: false,
}
```

### Step 3: Update Resume Model

Add your template ID to the Resume model in `models/Resume.js`:

```javascript
theme: {
  type: String,
  enum: ['classic', 'creative', 'minimal', 'modern', 'executive', 'academic', 'my-template'],
  default: 'modern'
}
```

### Step 4: Implement Template Rendering

Add your template rendering logic in `components/resume-preview.jsx`:

```javascript
const MyTemplate = () => (
  <div className="my-template-styles">
    {/* Your template JSX */}
  </div>
)

// Add to the main component
{theme === 'my-template' && <MyTemplate />}
```

## Testing Templates

### Test Template Images

```bash
npm run test-templates
```

This will verify:
- All template images exist in `/public` folder
- Template configuration matches image files
- File sizes are reasonable

### Manual Testing

1. Start development server: `npm run dev`
2. Navigate to `/builder`
3. Verify all templates show preview images
4. Test hover effects and selection
5. Check responsive design on different screen sizes

## Troubleshooting

### Common Issues

1. **Images not showing**
   - Check file paths in template configuration
   - Verify images exist in `/public` folder
   - Check browser console for 404 errors

2. **Images loading slowly**
   - Optimize image file sizes
   - Consider using WebP format for better compression
   - Add loading states for better UX

3. **Layout issues**
   - Ensure images have consistent aspect ratios
   - Test on different screen sizes
   - Check CSS for proper image scaling

### Debug Steps

1. Check browser developer tools for image loading errors
2. Verify file paths are correct (should start with `/`)
3. Test with different image formats (JPG, PNG, WebP)
4. Check network tab for failed requests

## Best Practices

### Image Optimization

- **Format**: Use JPG for photos, PNG for graphics with transparency
- **Size**: Keep under 200KB per image
- **Dimensions**: Use consistent aspect ratios (e.g., 3:4 or 2:3)
- **Quality**: Balance file size with image quality

### User Experience

- **Loading States**: Show placeholder while images load
- **Error Handling**: Graceful fallback to placeholder
- **Hover Effects**: Subtle animations for better interactivity
- **Responsive Design**: Ensure images look good on all devices

### Performance

- **Lazy Loading**: Consider implementing for better performance
- **Image Compression**: Use tools like TinyPNG or ImageOptim
- **Caching**: Ensure proper cache headers for images

## File Structure

```
public/
├── classic-executive-resume-template-with-traditional.jpg
├── creative.jpg
├── minimal-clean-resume-template-with-simple-layout.jpg
├── modern-professional-resume-template-with-clean-typ.jpg
├── academic-scholar-resume-template-with-detailed-sec.jpg
├── startup-ready-resume-template-with-modern-design.jpg
└── placeholder.svg (fallback image)

app/builder/
└── page.jsx (template configuration)

components/
├── theme-preview.jsx (reusable preview component)
└── resume-preview.jsx (template rendering)

scripts/
└── test-template-previews.js (testing script)
```

## Support

If you encounter issues with template previews:

1. Run the test script: `npm run test-templates`
2. Check browser console for errors
3. Verify image files exist and are accessible
4. Test with different browsers and devices

The template preview system is designed to be robust and provide a great user experience for template selection.
