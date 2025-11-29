/**
 * Build element hierarchy from flat list of elements
 */
export function buildHierarchy(elements) {
    if (!elements || elements.length === 0) return [];

    // Sort by area (largest first) to identify containers
    const sorted = [...elements].sort((a, b) => b.area - a.area);

    const hierarchy = [];
    const processed = new Set();

    sorted.forEach(element => {
        if (processed.has(element.id)) return;

        // Find children (elements contained within this element)
        const children = sorted.filter(other => {
            if (other.id === element.id || processed.has(other.id)) return false;
            return isContainedIn(other.bounds, element.bounds);
        });

        // Mark children as processed
        children.forEach(child => processed.add(child.id));

        // Add to hierarchy
        hierarchy.push({
            ...element,
            children: children.length > 0 ? children : undefined,
            isContainer: children.length > 0
        });

        processed.add(element.id);
    });

    return hierarchy;
}

/**
 * Check if bounds A is contained within bounds B
 */
function isContainedIn(boundsA, boundsB) {
    return (
        boundsA.x >= boundsB.x &&
        boundsA.y >= boundsB.y &&
        boundsA.x + boundsA.width <= boundsB.x + boundsB.width &&
        boundsA.y + boundsA.height <= boundsB.y + boundsB.height
    );
}

/**
 * Calculate confidence score for element detection
 */
export function calculateConfidence(element) {
    let confidence = 0.5; // Base confidence

    // Boost confidence if text was found
    if (element.texts && element.texts.length > 0) {
        const avgTextConfidence = element.texts.reduce((sum, t) => sum + t.confidence, 0) / element.texts.length;
        confidence += (avgTextConfidence / 100) * 0.3;
    }

    // Boost confidence for well-defined shapes
    if (element.shape && element.shape !== 'unknown') {
        confidence += 0.1;
    }

    // Boost confidence for recognized types
    if (element.type && !['unknown', 'container'].includes(element.type)) {
        confidence += 0.1;
    }

    // Penalize very small or very large elements
    if (element.area < 100 || element.area > 50000) {
        confidence -= 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
}

/**
 * Detect spacing between elements
 */
export function detectSpacing(elements) {
    if (elements.length < 2) return { horizontal: 16, vertical: 16 };

    const horizontalGaps = [];
    const verticalGaps = [];

    // Sort by position
    const sortedByX = [...elements].sort((a, b) => a.bounds.x - b.bounds.x);
    const sortedByY = [...elements].sort((a, b) => a.bounds.y - b.bounds.y);

    // Calculate horizontal gaps
    for (let i = 0; i < sortedByX.length - 1; i++) {
        const gap = sortedByX[i + 1].bounds.x - (sortedByX[i].bounds.x + sortedByX[i].bounds.width);
        if (gap > 0 && gap < 200) horizontalGaps.push(gap);
    }

    // Calculate vertical gaps
    for (let i = 0; i < sortedByY.length - 1; i++) {
        const gap = sortedByY[i + 1].bounds.y - (sortedByY[i].bounds.y + sortedByY[i].bounds.height);
        if (gap > 0 && gap < 200) verticalGaps.push(gap);
    }

    // Use median gap as spacing
    const medianH = horizontalGaps.length > 0 ? median(horizontalGaps) : 16;
    const medianV = verticalGaps.length > 0 ? median(verticalGaps) : 16;

    return {
        horizontal: Math.round(medianH),
        vertical: Math.round(medianV)
    };
}

function median(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/**
 * Detect if layout is responsive
 */
export function detectResponsiveBreakpoints(elements) {
    const widths = elements.map(el => el.bounds.x + el.bounds.width);
    const maxWidth = Math.max(...widths);

    // Suggest breakpoints based on content width
    const breakpoints = [];

    if (maxWidth > 1200) breakpoints.push({ name: 'desktop', width: 1200 });
    if (maxWidth > 768) breakpoints.push({ name: 'tablet', width: 768 });
    if (maxWidth > 480) breakpoints.push({ name: 'mobile', width: 480 });

    return breakpoints;
}
