import fs from 'fs/promises';
import sharp from 'sharp';
import { Image } from 'image-js';
import Tesseract from 'tesseract.js';
import logger from '../utils/logger.js';
import { extractColors, generateColorPalette, calculateBorderRadius } from './colorExtractor.js';
import { buildHierarchy, detectSpacing, detectResponsiveBreakpoints, calculateConfidence } from './hierarchyBuilder.js';
import { getCachedOCR, setCachedOCR } from '../utils/cache.js';


/**
 * Advanced sketch analyzer with caching, color extraction, and hierarchy detection
 */

/**
 * Preprocess image for better detection
 */
async function preprocessImage(imagePath) {
    try {
        logger.info('Preprocessing image', { imagePath });

        const processedBuffer = await sharp(imagePath)
            .greyscale()
            .normalize()
            .sharpen()
            .toBuffer();

        const tempPath = imagePath.replace(/\.[^.]+$/, '-processed.png');
        await sharp(processedBuffer).toFile(tempPath);

        return tempPath;
    } catch (error) {
        logger.error('Error preprocessing image', { error: error.message });
        throw error;
    }
}

/**
 * Detect shapes using Image-JS
 */
async function detectShapes(imagePath) {
    try {
        logger.info('Detecting shapes with Image-JS');

        const image = await Image.load(imagePath);
        const grey = image.grey();
        const mask = grey.mask({ algorithm: 'li' });

        const roiManager = image.getRoiManager();
        roiManager.fromMask(mask);

        const rois = roiManager.getRois({ minSurface: 100 });

        const detectedElements = [];

        rois.forEach((roi, index) => {
            const surface = roi.surface;
            const width = roi.width;
            const height = roi.height;
            const aspectRatio = width / height;

            let elementType = 'unknown';
            let shape = 'unknown';

            if (aspectRatio > 4) {
                elementType = 'input';
                shape = 'rectangle-horizontal';
            } else if (aspectRatio < 0.25) {
                elementType = 'sidebar';
                shape = 'rectangle-vertical';
            } else if (aspectRatio >= 0.8 && aspectRatio <= 1.2 && surface < 5000) {
                elementType = 'button';
                shape = 'square';
            } else if (surface > 20000) {
                elementType = 'container';
                shape = 'rectangle';
            } else {
                elementType = 'button';
                shape = 'rectangle';
            }

            const element = {
                id: `element-${index}`,
                type: elementType,
                shape: shape,
                bounds: {
                    x: roi.minX,
                    y: roi.minY,
                    width: width,
                    height: height
                },
                area: surface,
                borderRadius: calculateBorderRadius({ bounds: { width, height }, vertices: roi.points?.length || 4 })
            };

            detectedElements.push(element);
        });

        logger.info(`Detected ${detectedElements.length} shapes`);
        return detectedElements;
    } catch (error) {
        logger.error('Error detecting shapes', { error: error.message });
        return [];
    }
}

/**
 * Extract text using Tesseract OCR with caching
 */
async function extractText(imagePath, cacheKey) {
    try {
        // Check cache first
        const cached = getCachedOCR(cacheKey);
        if (cached) {
            logger.info('Using cached OCR results');
            return cached;
        }

        logger.info('Extracting text with Tesseract OCR');

        const result = await Tesseract.recognize(imagePath, 'eng', {
            logger: () => { } // Silent logger
        });

        const textBlocks = [];

        if (result.data.words && result.data.words.length > 0) {
            result.data.words.forEach((word, index) => {
                if (word.confidence > 60) {
                    textBlocks.push({
                        id: `text-${index}`,
                        text: word.text,
                        confidence: word.confidence,
                        bounds: {
                            x: word.bbox.x0,
                            y: word.bbox.y0,
                            width: word.bbox.x1 - word.bbox.x0,
                            height: word.bbox.y1 - word.bbox.y0
                        }
                    });
                }
            });
        }

        // Cache the results
        setCachedOCR(cacheKey, textBlocks);

        logger.info(`Extracted ${textBlocks.length} text blocks`);
        return textBlocks;
    } catch (error) {
        logger.error('Error extracting text', { error: error.message });
        return [];
    }
}

/**
 * Classify UI elements
 */
function classifyElements(shapes, texts) {
    const elements = [];

    shapes.forEach(shape => {
        const associatedTexts = texts.filter(text => {
            const xOverlap = Math.max(0, Math.min(shape.bounds.x + shape.bounds.width, text.bounds.x + text.bounds.width) - Math.max(shape.bounds.x, text.bounds.x));
            const yOverlap = Math.max(0, Math.min(shape.bounds.y + shape.bounds.height, text.bounds.y + text.bounds.height) - Math.max(shape.bounds.y, text.bounds.y));
            return (xOverlap > 0 && yOverlap > 0);
        });

        const textContent = associatedTexts.map(t => t.text).join(' ').toLowerCase();
        let refinedType = shape.type;

        if (textContent.includes('submit') || textContent.includes('login') ||
            textContent.includes('sign') || textContent.includes('btn')) {
            refinedType = 'button';
        } else if (textContent.includes('email') || textContent.includes('pass') ||
            textContent.includes('user') || textContent.includes('search')) {
            refinedType = 'input';
        } else if (textContent.includes('nav') || textContent.includes('menu') || textContent.includes('home')) {
            refinedType = 'navbar';
        } else if (textContent.includes('card') || textContent.includes('title')) {
            refinedType = 'card';
        }

        if (refinedType === 'container' && (textContent.includes('click') || textContent.includes('go'))) {
            refinedType = 'button';
        }

        const element = {
            ...shape,
            type: refinedType,
            label: textContent || '',
            texts: associatedTexts,
            confidence: calculateConfidence({ ...shape, texts: associatedTexts, type: refinedType })
        };

        elements.push(element);
    });

    logger.info('Classified elements with confidence scores');
    return elements;
}

/**
 * Detect layout structure
 */
function detectLayout(elements) {
    if (elements.length === 0) return 'single';

    const sortedByY = [...elements].sort((a, b) => a.bounds.y - b.bounds.y);
    const topElements = sortedByY.filter(el => el.bounds.y < 100);

    if (topElements.length > 2) return 'header-content';

    const rows = [];
    let currentRow = [];
    let lastY = -1;

    sortedByY.forEach(el => {
        if (lastY === -1 || Math.abs(el.bounds.y - lastY) < 50) {
            currentRow.push(el);
        } else {
            if (currentRow.length > 0) rows.push(currentRow);
            currentRow = [el];
        }
        lastY = el.bounds.y;
    });
    if (currentRow.length > 0) rows.push(currentRow);

    const hasMultipleColumns = rows.some(row => row.length > 2);
    return hasMultipleColumns ? 'grid' : 'flex-column';
}

/**
 * Main analysis function with all enhancements
 */


/**
 * Main analysis function (formerly legacy)
 */
export async function analyzeSketch(imagePath, cacheKey = null) {
    logger.info('Starting sketch analysis', { imagePath });


    logger.info('Starting legacy sketch analysis', { imagePath });


    try {
        // Step 1: Preprocess image
        const processedPath = await preprocessImage(imagePath);

        // Step 2: Extract colors
        logger.info('Extracting colors from sketch');
        const colors = await extractColors(processedPath);
        const colorPalette = generateColorPalette(colors);

        // Step 3: Detect shapes
        const shapes = await detectShapes(processedPath);

        // Step 4: Extract text (with caching)
        const texts = await extractText(processedPath, cacheKey);

        // Step 5: Classify elements
        const elements = classifyElements(shapes, texts);

        // Step 6: Build hierarchy
        logger.info('Building element hierarchy');
        const hierarchy = buildHierarchy(elements);

        // Step 7: Detect layout
        const layout = detectLayout(elements);

        // Step 8: Detect spacing
        const spacing = detectSpacing(elements);

        // Step 9: Detect responsive breakpoints
        const breakpoints = detectResponsiveBreakpoints(elements);

        // Clean up temporary file
        try {
            await fs.unlink(processedPath);
        } catch (e) {
            logger.warn('Failed to cleanup processed image', { error: e.message });
        }

        logger.info('Analysis complete', {
            totalElements: elements.length,
            hierarchyDepth: hierarchy.length,
            colorsExtracted: colors.length
        });

        return {
            elements: hierarchy, // Return hierarchical structure
            layout: layout,
            colors: colors,
            colorPalette: colorPalette,
            spacing: spacing,
            breakpoints: breakpoints,
            metadata: {
                totalElements: elements.length,
                totalTexts: texts.length,
                detectedTypes: [...new Set(elements.map(el => el.type))],
                avgConfidence: elements.reduce((sum, el) => sum + el.confidence, 0) / elements.length
            }
        };

    } catch (error) {
        logger.error('Error in sketch analysis', { error: error.message, stack: error.stack });
        throw error;
    }
}
