import NodeCache from 'node-cache';
import crypto from 'crypto';

// Cache with 1 hour TTL
const cache = new NodeCache({
    stdTTL: 3600,
    checkperiod: 120,
    useClones: false
});

/**
 * Generate cache key from file buffer
 */
export function generateCacheKey(fileBuffer) {
    return crypto.createHash('md5').update(fileBuffer).digest('hex');
}

/**
 * Get cached analysis result
 */
export function getCachedAnalysis(key) {
    return cache.get(`analysis_${key}`);
}

/**
 * Store analysis result in cache
 */
export function setCachedAnalysis(key, data) {
    cache.set(`analysis_${key}`, data);
}

/**
 * Get cached OCR result
 */
export function getCachedOCR(key) {
    return cache.get(`ocr_${key}`);
}

/**
 * Store OCR result in cache
 */
export function setCachedOCR(key, data) {
    cache.set(`ocr_${key}`, data);
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
    return cache.getStats();
}

/**
 * Clear all cache
 */
export function clearCache() {
    cache.flushAll();
}

export default cache;
