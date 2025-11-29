# Sketch2Code - AI UI to Code Converter

🎨 **Transform hand-drawn UI sketches into functional HTML/CSS code instantly!**

## ✨ Features

### User Interface
- 🎨 **Modern Landing Page** with Hero, Features, Stats, How It Works, CTA, and Footer sections
- ✨ **Smooth Animations** powered by Framer Motion
- 🎯 **Interactive Demo** with drag-and-drop file upload
- 📱 **Fully Responsive** design that works on all devices
- 🌈 **Beautiful Gradients** and modern design aesthetics
- ♿ **Accessible Components** using Radix UI primitives

### Functionality
- 📤 **Upload hand-drawn UI sketches** (JPG, PNG, GIF, BMP)
- 🤖 **Local AI analysis** using Image-JS, TensorFlow.js, and Tesseract OCR
- 💻 **Generate semantic HTML5 + modern CSS**
- 👀 **Live preview** of generated code
- 📦 **Download** complete HTML files
- 📋 **Copy to clipboard** with visual feedback
- 🔒 **100% FREE** - no cloud APIs, no costs, no API keys needed
- 🚀 **Fast processing** with advanced computer vision
- 🎯 **Rate limiting** and security headers built-in

---

## 🏗️ Architecture

### Backend (`/backend`)
- **Node.js + Express** server
- **Image-JS** for shape detection (pure JavaScript, no native dependencies)
- **Tesseract.js** for OCR text extraction
- **Sharp** for image preprocessing
- **TensorFlow.js** for element classification
- **Helmet** for security
- **Express Rate Limit** for API protection

### Frontend (`/frontend`)

## ⚙️ Configuration

### Backend Environment Variables (`.env`)
```bash
# Server
PORT=5000
NODE_ENV=development

# Upload settings
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes

# CORS (comma-separated origins)
CORS_ORIGINS=http://localhost:5173,http://localhost:5000
```

### Rate Limiting
- Default: **10 requests per minute** per IP
- Modify in `server.js`: `analyzeLimiter` configuration

---

## 🔒 Security Features

1. **Helmet.js** - Security headers (XSS protection, etc.)
2. **Rate Limiting** - Prevents API abuse
3. **File Validation** - Only allows image files
4. **Size Limits** - Max 10MB uploads
5. **CORS Protection** - Whitelisted origins only
6. **Error Sanitization** - No internal details leaked in production

---

## 🛠️ Development

### Run in Development Mode
```bash
# Backend (with auto-reload)
cd backend
npm install nodemon --save-dev
npm run dev

# Frontend (Vite hot reload)
cd frontend
npm run dev
```

### Build for Production
```bash
# Frontend only (backend stays as-is)
cd frontend
npm run build
npm run preview
```

---

## 📁 Project Structure
```
├── backend/
│   ├── server.js           # Express server + routes
│   ├── services/
│   │   ├── analyzer.js     # Image analysis logic
│   │   └── htmlGenerator.js# HTML/CSS generation
│   ├── uploads/            # Temporary file storage
│   ├── package.json
│   └── .env                # Configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Hero.tsx           # Landing page hero section
│   │   │   ├── Stats.tsx          # Statistics section
│   │   │   ├── InteractiveDemo.tsx# Main demo with backend integration
│   │   │   ├── Features.tsx       # Features showcase
│   │   │   ├── HowItWorks.tsx     # Process explanation
│   │   │   ├── CTA.tsx            # Call-to-action section
│   │   │   ├── Footer.tsx         # Footer component
│   │   │   ├── ui/                # Radix UI components (48 files)
│   │   │   └── figma/             # Helper components
│   │   ├── App.tsx         # Main React component (TypeScript)
│   │   ├── main.tsx        # Entry point (TypeScript)
│   │   └── index.css       # Tailwind CSS v4 styles
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json       # TypeScript configuration
│   ├── tsconfig.node.json  # TypeScript config for Vite
│   └── vite.config.ts      # Vite configuration (TypeScript)
│
└── PROJECT_REPORT.md       # Detailed technical documentation
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5000 is available: `netstat -ano | findstr :5000`
- Ensure all dependencies installed: `npm install`
- Check Node.js version: `node --version` (needs v16+)

### Frontend won't start
- Ensure backend is running first
- Check if port 5173 is available
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

### "Failed to analyze sketch" error
- Ensure image is valid (JPG, PNG, GIF, BMP)
- Check file size (must be < 10MB)
- Look at backend terminal for detailed error logs

### CORS errors
- Verify `CORS_ORIGINS` in `.env` includes your frontend URL
- Restart backend after changing `.env`

---

## 🎯 Supported Sketch Elements

The AI can detect and convert:
- ✅ Buttons
- ✅ Input fields
- ✅ Navigation bars
- ✅ Cards/Containers
- ✅ Text labels
- ✅ Icons
- ✅ Sidebars
- ✅ Layouts (grid, flex, single column)

---

---

## 📝 License

MIT License - Feel free to use this project for personal or commercial purposes.

---

## 🤝 Contributing

This is a local project. To improve it:
1. Make changes to the code
2. Test thoroughly
3. Update this README if needed

---

## 📧 Support

For issues or questions:
1. Check the `PROJECT_REPORT.md` for technical details
2. Review backend logs in the terminal
3. Check browser console for frontend errors

---

## 📋 Changelog

### Latest Updates (2025-11-26)
- **Removed Docker**: Simplified project by removing all Docker configuration
  - Deleted `docker-compose.yml`, `Dockerfile` files
  - Project now uses manual setup only (npm start)
  
- **Simplified Architecture**: Streamlined to single backend for better maintainability
  - Removed expensive AI backend (screenshot-to-code) to keep project 100% FREE
  - Updated documentation to reflect single backend architecture
  - **100% FREE** - No API keys, no costs, fully local processing
  
- **Integration Verification**: Completed comprehensive project integration check
  - Fixed port configuration mismatch in `backend/.env.example` (PORT 3000 → 5000)
  - Verified all dependencies
  - All core services (frontend, backend) correctly configured

### Previous Updates (2025-11-25)
- **Fixed**: Removed persistent slim black line bug from UI
  - **ROOT CAUSE**: Changed `border: 0 solid` to `border: none` in `index.css` base layer
  - Updated `Card.tsx` component to include `border-0` by default
  - Removed all inline border styles from `InteractiveDemo.tsx`
  - Removed `border-2` classes from `HowItWorks.tsx` and `Features.tsx`
  - All Card components now render without unwanted borders
  - Fixed the rendering artifact that caused the line to disappear in screenshots

---

**Built with ❤️ using 100% local AI processing**

"# sketch2code" 
