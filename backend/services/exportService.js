/**
 * Export formats for different frameworks
 */

/**
 * Generate React component from analysis
 */
export function generateReact(analysisResult, colorPalette) {
    const { elements, layout } = analysisResult;

    const componentName = 'GeneratedUI';
    const jsx = generateJSX(elements, 0);
    const styles = generateReactStyles(colorPalette);

    return `import React from 'react';
import './styles.css';

const ${componentName} = () => {
  return (
${jsx}
  );
};

export default ${componentName};

// styles.css
${styles}`;
}

/**
 * Generate JSX from elements
 */
function generateJSX(elements, indent = 0) {
    const spaces = '  '.repeat(indent + 2);
    let jsx = '';

    elements.forEach(el => {
        if (el.type === 'button') {
            jsx += `${spaces}<button className="btn btn-primary">${el.label || 'Button'}</button>\n`;
        } else if (el.type === 'input') {
            jsx += `${spaces}<input type="text" className="form-input" placeholder="${el.label || 'Enter text'}" />\n`;
        } else if (el.type === 'navbar') {
            jsx += `${spaces}<nav className="navbar">\n`;
            jsx += `${spaces}  <div className="nav-brand">Brand</div>\n`;
            jsx += `${spaces}  <div className="nav-links">\n`;
            jsx += `${spaces}    <a href="#" className="nav-link">Home</a>\n`;
            jsx += `${spaces}    <a href="#" className="nav-link">About</a>\n`;
            jsx += `${spaces}  </div>\n`;
            jsx += `${spaces}</nav>\n`;
        } else if (el.type === 'card') {
            jsx += `${spaces}<div className="card">\n`;
            jsx += `${spaces}  <h3>${el.label || 'Card Title'}</h3>\n`;
            jsx += `${spaces}  <p>Card content goes here.</p>\n`;
            jsx += `${spaces}</div>\n`;
        } else {
            jsx += `${spaces}<div className="container">${el.label || 'Content'}</div>\n`;
        }
    });

    return jsx;
}

/**
 * Generate Vue component from analysis
 */
export function generateVue(analysisResult, colorPalette) {
    const { elements } = analysisResult;
    const template = generateVueTemplate(elements);
    const styles = generateReactStyles(colorPalette); // Reuse CSS

    return `<template>
${template}
</template>

<script>
export default {
  name: 'GeneratedUI',
  data() {
    return {
      // Add your data here
    };
  }
};
</script>

<style scoped>
${styles}
</style>`;
}

function generateVueTemplate(elements, indent = 1) {
    const spaces = '  '.repeat(indent);
    let template = `${spaces}<div class="app">\n`;

    elements.forEach(el => {
        if (el.type === 'button') {
            template += `${spaces}  <button class="btn btn-primary">${el.label || 'Button'}</button>\n`;
        } else if (el.type === 'input') {
            template += `${spaces}  <input type="text" class="form-input" placeholder="${el.label || 'Enter text'}" />\n`;
        } else if (el.type === 'navbar') {
            template += `${spaces}  <nav class="navbar">\n`;
            template += `${spaces}    <div class="nav-brand">Brand</div>\n`;
            template += `${spaces}  </nav>\n`;
        }
    });

    template += `${spaces}</div>\n`;
    return template;
}

/**
 * Generate Tailwind HTML from analysis
 */
export function generateTailwind(analysisResult, colorPalette) {
    const { elements } = analysisResult;
    let html = '';

    elements.forEach(el => {
        if (el.type === 'button') {
            html += `  <button class="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition">${el.label || 'Button'}</button>\n`;
        } else if (el.type === 'input') {
            html += `  <input type="text" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" placeholder="${el.label || 'Enter text'}" />\n`;
        } else if (el.type === 'navbar') {
            html += `  <nav class="bg-white shadow-lg px-6 py-4 flex justify-between items-center">\n`;
            html += `    <div class="text-xl font-bold text-indigo-600">Brand</div>\n`;
            html += `    <div class="flex gap-6">\n`;
            html += `      <a href="#" class="text-gray-700 hover:text-indigo-600">Home</a>\n`;
            html += `      <a href="#" class="text-gray-700 hover:text-indigo-600">About</a>\n`;
            html += `    </div>\n`;
            html += `  </nav>\n`;
        } else if (el.type === 'card') {
            html += `  <div class="bg-white rounded-xl shadow-lg p-6">\n`;
            html += `    <h3 class="text-xl font-bold mb-2">${el.label || 'Card Title'}</h3>\n`;
            html += `    <p class="text-gray-600">Card content goes here.</p>\n`;
            html += `  </div>\n`;
        }
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated UI - Tailwind</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50">
  <div class="container mx-auto p-8">
${html}
  </div>
</body>
</html>`;
}

function generateReactStyles(colorPalette) {
    return `.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  background: ${colorPalette.primary};
  color: white;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-2px);
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 0.5rem;
  font-size: 1rem;
}

.form-input:focus {
  outline: none;
  border-color: ${colorPalette.primary};
}

.navbar {
  background: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.card {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
}`;
}
