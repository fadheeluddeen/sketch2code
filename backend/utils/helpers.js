import crypto from 'crypto';
import fs from 'fs/promises';

/**
 * Generate hash for file caching
 */
export async function generateFileHash(filePath) {
    const fileBuffer = await fs.readFile(filePath);
    return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

/**
 * Format bytes to human readable format
 */
export function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Optimize image before processing
 */
export async function optimizeImage(inputPath, outputPath) {
    const sharp = (await import('sharp')).default;

    await sharp(inputPath)
        .resize(1920, 1080, {
            fit: 'inside',
            withoutEnlargement: true
        })
        .jpeg({ quality: 85 })
        .toFile(outputPath);

    return outputPath;
}
