/**
 * Enhanced HTML Generator with color palettes, hierarchy support, and responsive design
 */

/**
 * Generate semantic HTML structure from hierarchical elements
 */
function generateHTMLStructure(elements, layout, colorPalette, spacing) {
  let html = '';

  // Sort elements by position
  const sortedElements = [...elements].sort((a, b) => {
    if (Math.abs(a.bounds.y - b.bounds.y) < 50) {
      return a.bounds.x - b.bounds.x;
    }
    return a.bounds.y - b.bounds.y;
  });

  // Group elements by type
  const navbar = sortedElements.filter(el => el.type === 'navbar' || (el.bounds.y < 100 && el.type === 'container'));
  const buttons = sortedElements.filter(el => el.type === 'button');
  const inputs = sortedElements.filter(el => el.type === 'input');
  const cards = sortedElements.filter(el => el.type === 'card');
  const containers = sortedElements.filter(el => el.type === 'container' && el.bounds.y >= 100);

  // Generate navbar
  if (navbar.length > 0) {
    html += '  <nav class="navbar">\n';
    html += '    <div class="nav-brand">Brand</div>\n';
    html += '    <div class="nav-links">\n';
    html += '      <a href="#" class="nav-link">Home</a>\n';
    html += '      <a href="#" class="nav-link">About</a>\n';
    html += '      <a href="#" class="nav-link">Services</a>\n';
    html += '      <a href="#" class="nav-link">Contact</a>\n';
    html += '    </div>\n';
    html += '  </nav>\n\n';
  }

  // Generate main content
  html += '  <main class="main-content">\n';

  // Generate hierarchical structure
  if (inputs.length > 0 && buttons.length > 0) {
    html += '    <div class="form-container">\n';
    html += '      <h2 class="form-title">Form</h2>\n';
    html += '      <form class="form">\n';

    inputs.forEach((input, index) => {
      const label = input.label || `Field ${index + 1}`;
      const inputType = label.toLowerCase().includes('email') ? 'email' :
        label.toLowerCase().includes('password') ? 'password' : 'text';

      html += `        <div class="form-group">\n`;
      html += `          <label for="input-${index}">${capitalize(label)}</label>\n`;
      html += `          <input type="${inputType}" id="input-${index}" class="form-input" placeholder="Enter ${label}" style="border-radius: ${input.borderRadius || '8px'}">\n`;
      html += `        </div>\n`;
    });

    buttons.forEach((button, index) => {
      const buttonText = button.label || 'Submit';
      html += `        <button type="submit" class="btn btn-primary" style="border-radius: ${button.borderRadius || '8px'}">${capitalize(buttonText)}</button>\n`;
    });

    html += '      </form>\n';
    html += '    </div>\n';
  }

  // Generate cards with hierarchy
  if (cards.length > 0) {
    html += `    <div class="cards-container" style="gap: ${spacing?.horizontal || 16}px">\n`;
    cards.forEach((card, index) => {
      html += `      <div class="card" style="border-radius: ${card.borderRadius || '16px'}">\n`;

      // If card has children, render them
      if (card.children && card.children.length > 0) {
        card.children.forEach(child => {
          if (child.type === 'button') {
            html += `        <button class="btn btn-secondary" style="border-radius: ${child.borderRadius || '8px'}">${child.label || 'Action'}</button>\n`;
          } else {
            html += `        <p>${child.label || 'Content'}</p>\n`;
          }
        });
      } else {
        html += '        <div class="card-image"></div>\n';
        html += `        <h3 class="card-title">${card.label || `Card ${index + 1}`}</h3>\n`;
        html += '        <p class="card-description">Description of this card content goes here.</p>\n';
        html += `        <button class="btn btn-secondary" style="border-radius: 8px">Learn More</button>\n`;
      }

      html += '      </div>\n';
    });
    html += '    </div>\n';
  }

  // Generate generic containers
  if (containers.length > 0 && inputs.length === 0 && cards.length === 0) {
    html += '    <div class="content-section">\n';
    html += '      <h1 class="section-title">Welcome</h1>\n';
    html += '      <p class="section-text">This is your generated content based on the sketch.</p>\n';

    buttons.forEach((button, index) => {
      const buttonText = button.label || `Button ${index + 1}`;
      html += `      <button class="btn btn-primary" style="border-radius: ${button.borderRadius || '8px'}">${capitalize(buttonText)}</button>\n`;
    });

    html += '    </div>\n';
  }

  html += '  </main>\n';

  return html;
}

/**
 * Generate modern CSS with custom color palette
 */
function generateCSS(layout, colorPalette, spacing, breakpoints) {
  const primary = colorPalette?.primary || '#667eea';
  const secondary = colorPalette?.secondary || '#764ba2';
  const background = colorPalette?.background || '#ffffff';
  const text = colorPalette?.text || '#333';

  return `/* Reset and Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  min-height: 100vh;
  color: ${text};
  line-height: 1.6;
}

/* Navbar Styles */
.navbar {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-brand {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-link {
  color: ${text};
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
}

.nav-link:hover {
  color: ${primary};
  transform: translateY(-2px);
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 0;
  height: 2px;
  background: ${primary};
  transition: width 0.3s ease;
}

.nav-link:hover::after {
  width: 100%;
}

/* Main Content */
.main-content {
  padding: 3rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* Form Styles */
.form-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  max-width: 500px;
  margin: 0 auto;
  animation: fadeInUp 0.6s ease;
}

.form-title {
  font-size: 2rem;
  margin-bottom: 2rem;
  text-align: center;
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.form-group {
  margin-bottom: ${spacing?.vertical || 16}px;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #555;
}

.form-input {
  width: 100%;
  padding: 0.875rem 1rem;
  border: 2px solid #e0e0e0;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: #fff;
}

.form-input:focus {
  outline: none;
  border-color: ${primary};
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  transform: translateY(-2px);
}

/* Button Styles */
.btn {
  padding: 0.875rem 2rem;
  border: none;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-primary {
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  color: white;
  width: 100%;
  margin-top: 1rem;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(102, 126, 234, 0.6);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background: #fff;
  color: ${primary};
  border: 2px solid ${primary};
}

.btn-secondary:hover {
  background: ${primary};
  color: white;
  transform: translateY(-2px);
}

/* Cards Container */
.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  margin-top: 2rem;
}

.card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 2rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  animation: fadeInUp 0.6s ease;
}

.card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.card-image {
  width: 100%;
  height: 200px;
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  border-radius: 15px;
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: ${text};
}

.card-description {
  color: #666;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

/* Content Section */
.content-section {
  text-align: center;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 4rem 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: fadeInUp 0.6s ease;
}

.section-title {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, ${primary} 0%, ${secondary} 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-text {
  font-size: 1.25rem;
  color: #666;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive Design */
${breakpoints && breakpoints.length > 0 ? breakpoints.map(bp => `
@media (max-width: ${bp.width}px) {
  .navbar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-links {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .form-container {
    padding: 2rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .cards-container {
    grid-template-columns: 1fr;
  }
}`).join('\n') : `
@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-links {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .form-container {
    padding: 2rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .cards-container {
    grid-template-columns: 1fr;
  }
}`}
`;
}

/**
 * Capitalize first letter
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Main HTML generation function with color palette support
 */
export function generateHTML(analysisResult) {
  const { elements, layout, colorPalette, spacing, breakpoints } = analysisResult;

  const htmlBody = generateHTMLStructure(elements, layout, colorPalette, spacing);
  const css = generateCSS(layout, colorPalette, spacing, breakpoints);

  const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated UI from Sketch</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
${css}
  </style>
</head>
<body>
${htmlBody}
</body>
</html>`;

  return {
    html: fullHTML,
    css: css,
    preview: htmlBody
  };
}
