import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import morgan from 'morgan';
import NodeCache from 'node-cache';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import { analyzeSketch } from './services/sketchAnalyzer.js';
import { generateHTML } from './services/htmlGenerator.js';
import { generateCodeWithGemini } from './services/geminiService.js';
import { generateFileHash, optimizeImage } from './utils/helpers.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000; // Hardcoded to match frontend proxy
const isProd = process.env.NODE_ENV === 'production';

// Initialize cache (10 minute TTL, check every 2 minutes)
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

// Security middleware
app.use(helmet());

// Compression middleware
app.use(compression());

// Request logging
if (isProd) {
    app.use(morgan('combined'));
} else {
    app.use(morgan('dev'));
}

// CORS configuration with multiple origins support
const allowedOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
            cb(null, true);
        } else {
            cb(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadDir = process.env.UPLOAD_DIR || './uploads';
try {
    await fs.mkdir(uploadDir, { recursive: true });
} catch (error) {
    console.error('Failed to create upload directory:', error);
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'sketch-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|bmp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'));
        }
    }
});

// Rate limiting for analyze endpoint
const analyzeLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per minute
    message: {
        success: false,
        error: 'Too many requests. Please try again in a minute.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Routes

// Health check with detailed stats
app.get('/api/health', (req, res) => {
    const memUsage = process.memoryUsage();
    const cacheStats = cache.getStats();

    res.json({
        status: 'ok',
        message: 'Sketch-to-HTML Backend is running',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        memory: {
            used: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
            total: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
            rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`
        },
        cache: {
            keys: cacheStats.keys,
            hits: cacheStats.hits,
            misses: cacheStats.misses,
            hitRate: cacheStats.hits > 0
                ? `${Math.round((cacheStats.hits / (cacheStats.hits + cacheStats.misses)) * 100)}%`
                : '0%'
        },
        environment: process.env.NODE_ENV || 'development'
    });
});

// Analyze sketch endpoint with caching and optimization
app.post(
    '/api/analyze',
    analyzeLimiter,
    (req, res, next) => {
        upload.single('sketch')(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(413).json({
                        success: false,
                        error: 'File too large. Maximum size is 10MB.'
                    });
                }
                return res.status(400).json({
                    success: false,
                    error: `Upload error: ${err.message}`
                });
            }
            if (err) {
                return res.status(400).json({
                    success: false,
                    error: err.message
                });
            }
            next();
        });
    },
    async (req, res) => {
        let filePath = null;
        let optimizedPath = null;
        const startTime = Date.now();

        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: 'No image file uploaded'
                });
            }

            filePath = req.file.path;
            console.log(`Processing sketch: ${req.file.filename}`);

            // Generate hash for caching
            const fileHash = await generateFileHash(filePath);
            const cacheKey = `analysis_${fileHash}`;

            // Check cache first
            const cachedResult = cache.get(cacheKey);
            if (cachedResult) {
                console.log('✅ Cache hit! Returning cached result');
                await fs.unlink(filePath);
                return res.json({
                    success: true,
                    data: cachedResult,
                    cached: true,
                    processingTime: Date.now() - startTime
                });
            }

            // Optimize image before processing
            optimizedPath = filePath.replace(path.extname(filePath), '-optimized.jpg');
            await optimizeImage(filePath, optimizedPath);
            console.log('🖼️  Image optimized');

            // Analyze the sketch using Image-JS, TensorFlow, and Tesseract (or Gemini)
            const analysisResult = await analyzeSketch(optimizedPath);

            let htmlCode;


            // Validate analysis result
            if (!analysisResult || !analysisResult.elements) {
                throw new Error('Analysis failed to produce valid results');
            }

            // Generate HTML code from analysis
            htmlCode = generateHTML(analysisResult);

            // Validate generated HTML
            if (!htmlCode || !htmlCode.html) {
                throw new Error('HTML generation failed to produce valid output');
            }

            const result = {
                analysis: analysisResult, // Keep original analysis data
                html: htmlCode.html,
                css: htmlCode.css,
                preview: htmlCode.preview
            };

            // Cache the result
            cache.set(cacheKey, result);
            console.log('💾 Result cached');

            // Clean up uploaded files (async)
            await fs.unlink(filePath);
            await fs.unlink(optimizedPath);
            filePath = null;
            optimizedPath = null;

            const processingTime = Date.now() - startTime;
            console.log(`⏱️  Processing completed in ${processingTime}ms`);

            res.json({
                success: true,
                data: result,
                cached: false,
                processingTime
            });

        } catch (error) {
            console.error('Error processing sketch:', error);

            // Clean up files if they still exist
            if (filePath) {
                try {
                    await fs.unlink(filePath);
                } catch (cleanupError) {
                    console.error('Failed to cleanup file:', cleanupError);
                }
            }
            if (optimizedPath) {
                try {
                    await fs.unlink(optimizedPath);
                } catch (cleanupError) {
                    console.error('Failed to cleanup optimized file:', cleanupError);
                }
            }

            res.status(500).json({
                success: false,
                error: isProd ? 'Failed to process sketch' : error.message,
                processingTime: Date.now() - startTime
            });
        }
    }
);

// VLM Generation Endpoint (Gemini)
app.post(
    '/api/generate-vlm',
    analyzeLimiter,
    (req, res, next) => {
        upload.single('sketch')(req, res, (err) => {
            if (err) return res.status(400).json({ success: false, error: err.message });
            next();
        });
    },
    async (req, res) => {
        let filePath = null;
        try {
            if (!req.file) throw new Error('No image file uploaded');
            filePath = req.file.path;

            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) throw new Error('GEMINI_API_KEY is not configured on the server');

            console.log(`Processing VLM sketch: ${req.file.filename}`);
            const result = await generateCodeWithGemini(filePath, apiKey);

            await fs.unlink(filePath);
            filePath = null;

            res.json({
                success: true,
                data: {
                    html: result.html,
                    raw: result.raw
                }
            });

        } catch (error) {
            console.error('VLM Error:', error);
            if (filePath) {
                try { await fs.unlink(filePath); } catch (e) { }
            }
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(error.status || 500).json({
        success: false,
        error: isProd ? 'Internal server error' : error.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Sketch-to-HTML Backend Server`);
    console.log(`📡 Server running on http://localhost:${PORT}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📁 Upload directory: ${uploadDir}`);
    console.log(`🔒 Security: Helmet enabled`);
    console.log(`📦 Compression: Enabled`);
    console.log(`📝 Logging: ${isProd ? 'Combined' : 'Dev'} mode`);
    console.log(`💾 Cache: 10 minute TTL`);
    console.log(`⏱️  Rate limiting: 10 requests/minute`);
    console.log(`\n✅ Ready to process sketches!\n`);
});
