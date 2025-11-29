import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Load env vars
dotenv.config();

console.log('Checking environment...');
if (process.env.GEMINI_API_KEY) {
    console.log('✅ GEMINI_API_KEY found:', process.env.GEMINI_API_KEY.substring(0, 10) + '...');
} else {
    console.error('❌ GEMINI_API_KEY is missing!');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testKey() {
    try {
        console.log('🧪 Testing API key with gemini-1.5-flash...');
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello");
        console.log('✅ gemini-1.5-flash worked!');
        console.log('Response:', result.response.text());
    } catch (error) {
        console.error('❌ gemini-1.5-flash failed:', error.message);

        try {
            console.log('Attempting with gemini-pro...');
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result = await model.generateContent("Hello");
            console.log('✅ gemini-pro worked!');
        } catch (e2) {
            console.error('❌ gemini-pro failed:', e2.message);
            console.error('\n❌ API TEST FAILED');
            if (e2.response) {
                console.error('Response:', JSON.stringify(e2.response, null, 2));
            }
            process.exit(1);
        }
    }
}

testKey();
