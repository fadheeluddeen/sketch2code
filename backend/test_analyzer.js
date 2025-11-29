import { analyzeSketch } from './services/analyzer.js';
import logger from './utils/logger.js';

console.log('Successfully imported analyzeSketch');
console.log('analyzeSketch type:', typeof analyzeSketch);
console.log('logger type:', typeof logger);

try {
    // We won't actually call it because it needs an image, but just importing it proves syntax is valid
    // and top-level variables are resolved.
    console.log('Test passed');
} catch (error) {
    console.error('Test failed:', error);
}
