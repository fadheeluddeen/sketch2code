import { GoogleGenAI } from "@google/genai";
import fs from 'fs/promises';

// Prompts ported from reference project (prompt_utils.py)
const DIRECT_SYSTEM_PROMPT = `You are an expert web developer who specializes in HTML and CSS. A user will provide you with a sketch design of the webpage following the wireframing conventions, where images are represented as boxes with an "X" inside, and texts are replaced with curly lines. You need to return a single html file that uses HTML and CSS to produce a webpage that strictly follows the sketch layout. Include all CSS code in the HTML file itself. If it involves any images, use "rick.jpg" as the placeholder name unless specified otherwise. You should try your best to figure out what text should be placed in each text block. In you are unsure, you may use "lorem ipsum..." as the placeholder text. However, you must make sure that the positions and sizes of these placeholder text blocks matches those on the provided sketch.

Do your best to reason out what each element in the sketch represents and write a HTML file with embedded CSS that implements the design. Do not hallucinate any dependencies to external files. Pay attention to things like size and position of all the elements, as well as the overall layout. You may assume that the page is static and ignore any user interactivity.

As a reminder, the "rick.jpg" placeholder is very large (1920 x 1080). So make sure to always specify the correct dimensions for the images in your HTML code, since otherwise the image would likely take up the entire page.

When reading the user-provided sketch, pay attention to whether it is intended to be a regular webpage or a mobile webpage. If the sketch is intended to be a mobile webpage, make sure to enclose all UI components inside a container similar to the size of a mobile screen.`;

const DIRECT_USER_PROMPT = `Here is a sketch design of a webpage. Could you write a HTML+CSS code of this webpage for me?

Please format your code as
\`\`\`html
{{HTML_CSS_CODE}}
\`\`\`
Remember to use "rick.jpg" as the placeholder for any images`;

export async function generateCodeWithGemini(imagePath, apiKey) {
    try {
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is not set");
        }

        // Initialize the new GoogleGenAI client
        // The client gets the API key from the environment variable `GEMINI_API_KEY` automatically if set,
        // but we pass it explicitly here to be safe since we read it from process.env in server.js
        const ai = new GoogleGenAI({ apiKey: apiKey });

        // Read and encode image
        const imageBuffer = await fs.readFile(imagePath);
        const imageBase64 = imageBuffer.toString('base64');

        const prompt = DIRECT_USER_PROMPT;

        // Using the new SDK syntax for gemini-2.5-flash
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                {
                    role: "user",
                    parts: [
                        { text: DIRECT_SYSTEM_PROMPT + "\n\n" + prompt },
                        {
                            inlineData: {
                                data: imageBase64,
                                mimeType: "image/jpeg",
                            }
                        }
                    ]
                }
            ]
        });

        const text = response.text;

        // Extract HTML from code blocks
        const htmlMatch = text.match(/```html\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
        const html = htmlMatch ? htmlMatch[1] : text;

        return {
            html: html,
            raw: text
        };

    } catch (error) {
        console.error("Gemini generation error:", error);
        throw error;
    }
}
