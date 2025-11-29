# 🚀 Sketch2Code: Project Report

**Last Updated:** 2025-11-23  
**Status:** 🟢 Production Ready  
**Version:** 3.0 (Modern UI Edition)

This document provides a comprehensive overview of the project setup, architecture, and code explanation. It is automatically updated as the project evolves.

---

## 🏗️ Project Architecture

This project is a **fully local, production-ready** web application with a beautiful modern landing page that converts hand-drawn UI sketches into functional HTML/CSS code. It uses a cutting-edge tech stack with NO cloud dependencies.

### 🔌 Backend (`/backend`)
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Security:** Helmet.js (security headers) + Express Rate Limit
- **Key Libraries:**
  - `image-js`: Advanced computer vision for shape detection (pure JS, no native deps!)
  - `tesseract.js`: OCR for text extraction
  - `sharp`: High-performance image processing
  - `multer`: File upload handling with validation
  - `@tensorflow/tfjs`: Machine learning for element classification

### 💻 Frontend (`/frontend`)
- **Framework:** React 18 (with TypeScript)
- **Build Tool:** Vite 7+ with SWC
- **Styling:** Tailwind CSS v4 + Custom CSS
- **UI Components:** Radix UI (48 accessible primitives)
- **Animations:** Framer Motion
- **Key Libraries:**
  - `axios`: API communication
  - `lucide-react`: Modern icon library
  - `motion`: Smooth animations
  - `class-variance-authority`: Component variants
  - `tailwind-merge`: Utility class merging

---

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm (comes with Node.js)

### 1. Backend Setup
```bash
cd backend
npm install
npm start
```
*Server runs on http://localhost:5000*

### 2. Frontend Setup (New Terminal)
```bash
cd frontend
npm install
npm run dev
```
*App runs on http://localhost:5173*

---

## 🧠 How It Works (Code Explanation)

### 1. Image Analysis Pipeline (`backend/services/analyzer.js`)
The analysis process follows 5 steps:

1. **Preprocessing** (Sharp):
   - Convert to grayscale
   - Normalize brightness
   - Sharpen edges
   
2. **Shape Detection** (Image-JS):
   - Binarize the image using adaptive thresholding
   - Find connected components (regions of interest)
   - Analyze shape properties (aspect ratio, area, vertices)
   - Classify as: button, input, container, sidebar, icon
   
3. **Text Extraction** (Tesseract.js):
   - Run OCR on the preprocessed image
   - Filter low-confidence words (< 60%)
   - Extract text labels and positions
   
4. **Element Classification**:
   - Match text labels with detected shapes
   - Refine element types based on context:
     - "Submit"/"Login" + rectangle = Button
     - "Email"/"Password" + long rectangle = Input field
     - "Nav"/"Menu" + top position = Navbar
   
5. **Layout Analysis**:
   - Sort elements by position
   - Detect grid vs flex layouts
   - Identify header/content structure

### 2. HTML Generation (`backend/services/htmlGenerator.js`)
- Takes the structured JSON output from the analyzer
- Maps detected elements to semantic HTML5 tags
- Groups related elements (forms, cards, navbars)
- Generates modern CSS with:
  - CSS Grid and Flexbox
  - Gradient backgrounds
  - Glassmorphism effects
  - Smooth animations
  - Responsive design (mobile/tablet/desktop)

### 3. Server Architecture (`backend/server.js`)
**Production Features:**
- ✅ **Async File Operations**: No event loop blocking
- ✅ **Multer Error Handling**: Proper HTTP status codes (400/413/500)
- ✅ **Multi-Origin CORS**: Comma-separated whitelist
- ✅ **Helmet Security**: XSS protection, CSP, etc.
- ✅ **Rate Limiting**: 10 requests/minute per IP
- ✅ **Error Sanitization**: No internal details leaked in production
- ✅ **Graceful Cleanup**: Files deleted even on errors

### 4. Frontend Architecture (`frontend/src/`)

#### Main Application (`App.tsx`)
- TypeScript-based React application
- Renders landing page sections in order
- Clean component composition

#### Landing Page Components
1. **Hero.tsx** - Hero section with navigation, animated content, gradient backgrounds
2. **Stats.tsx** - Statistics showcase
3. **InteractiveDemo.tsx** - Main demo with:
   - Drag-and-drop file upload
   - Backend API integration via axios
   - Real-time code generation
   - Copy/download functionality
   - Error handling with visual feedback
4. **Features.tsx** - Feature showcase section
5. **HowItWorks.tsx** - Process explanation
6. **CTA.tsx** - Call-to-action section
7. **Footer.tsx** - Footer with links

#### UI Component Library (`components/ui/`)
- 48 Radix UI wrapper components
- Fully accessible and customizable
- Consistent design system
- TypeScript support

**UX Improvements:**
- ✅ **Memory Leak Prevention**: Object URLs properly revoked
- ✅ **Smart Error Messages**: Context-aware feedback (413, 429, 400, 500)
- ✅ **Copy to Clipboard**: One-click code copying with visual feedback
- ✅ **Download HTML**: Direct file download
- ✅ **Smooth Animations**: Framer Motion transitions
- ✅ **Responsive Design**: Mobile-first approach

---

## 🔒 Security & Production Features

### Backend Security
1. **Helmet.js** - Adds 15+ security headers
2. **Rate Limiting** - Prevents API abuse (10 req/min)
3. **File Validation** - Type and size checks
4. **CORS Whitelist** - Only allowed origins
5. **Error Sanitization** - Generic messages in production
6. **Async Operations** - Non-blocking file I/O

### Frontend Safety
1. **Sandbox iframes** - Generated HTML runs isolated
2. **Input Validation** - File type/size checks client-side
3. **TypeScript** - Type safety throughout the application
4. **Error Boundaries** - Graceful failure handling

---

## 📝 Recent Changes (v3.0)

### Major UI Overhaul
- **TypeScript Migration**: Converted entire frontend from JavaScript to TypeScript
- **Modern Landing Page**: Added Hero, Stats, Features, HowItWorks, CTA, and Footer sections
- **Radix UI Integration**: Implemented 48 accessible UI components
- **Framer Motion**: Added smooth animations and transitions
- **Tailwind CSS v4**: Upgraded to latest Tailwind with new features
- **Component Architecture**: Modular, reusable component structure

### Frontend Enhancements
- Replaced `react-dropzone` with custom drag-and-drop in InteractiveDemo
- Maintained `.gitignore` for version control

---

## 🎯 Performance Metrics

- **Image Processing**: ~2-5 seconds (varies by complexity)
- **OCR Extraction**: ~1-3 seconds
- **HTML Generation**: < 100ms
- **Total Time**: ~3-8 seconds per sketch

---

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| `opencv4nodejs` install fails | Already replaced with `image-js` (pure JS) |
| CORS errors | Check `CORS_ORIGINS` in `.env` |
| Rate limit hit | Wait 1 minute between requests |
| File too large | Compress image to < 10MB |
| Port 3000/5173 in use | Change `PORT` in `.env` or `vite.config.js` |

---

*This file is maintained by the AI Assistant and updates automatically with project changes.*
