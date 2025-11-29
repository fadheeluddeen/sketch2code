import sharp from 'sharp';

/**
 * Extract dominant colors from image using sharp
 */
export async function extractColors(imagePath) {
    try {
        // Use sharp to get image stats
        const { dominant } = await sharp(imagePath).stats();

        // Return a basic color palette
        return [
            {
                hex: rgbToHex(dominant.r, dominant.g, dominant.b),
                rgb: [dominant.r, dominant.g, dominant.b],
                luminosity: (dominant.r * 0.299 + dominant.g * 0.587 + dominant.b * 0.114) / 255
            }
        ];

    } catch (error) {
        console.error('Error extracting colors:', error);
        return [];
    }
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/**
 * Detect if image uses dark or light theme
 */
export function detectTheme(colors) {
    if (colors.length === 0) return 'light';

    const avgLuminosity = colors.reduce((sum, c) => sum + c.luminosity, 0) / colors.length;
    return avgLuminosity < 0.5 ? 'dark' : 'light';
}

/**
 * Generate CSS color palette from extracted colors
 */
export function generateColorPalette(colors) {
    if (colors.length === 0) {
        return {
            primary: '#667eea',
            secondary: '#764ba2',
            accent: '#f093fb',
            background: '#ffffff',
            text: '#1a1a2e'
        };
    }

    // Sort by luminosity to assign roles
    const sorted = [...colors].sort((a, b) => a.luminosity - b.luminosity);

    return {
        primary: sorted[Math.floor(sorted.length / 2)]?.hex || '#667eea',
        secondary: sorted[sorted.length - 1]?.hex || '#764ba2',
        accent: sorted[0]?.hex || '#f093fb',
        background: sorted[sorted.length - 1]?.luminosity > 0.7 ? sorted[sorted.length - 1].hex : '#ffffff',
        text: sorted[0]?.luminosity < 0.3 ? sorted[0].hex : '#1a1a2e'
    };
}

/**
 * Detect rounded corners in shapes
 */
export function detectRoundedCorners(shape) {
    // Heuristic: if vertices < 4 but area suggests rectangle, likely rounded
    if (shape.vertices && shape.vertices >= 6 && shape.vertices <= 12) {
        const aspectRatio = shape.bounds.width / shape.bounds.height;
        if (aspectRatio > 0.5 && aspectRatio < 2) {
            return true;
        }
    }
    return false;
}

/**
 * Calculate border radius based on shape size
 */
export function calculateBorderRadius(shape) {
    if (!detectRoundedCorners(shape)) return '0px';

    const minDimension = Math.min(shape.bounds.width, shape.bounds.height);

    if (minDimension < 50) return '4px';
    if (minDimension < 100) return '8px';
    if (minDimension < 200) return '12px';
    return '16px';
}
