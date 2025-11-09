const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Internship Connect Rwanda - ERD (based on provided image structure)
// Entities: student, company, internship_listing, application, admin
// Relationships: company posts internship_listing; student applies to internship_listing -> application; admin manages internship_listing and application

const mermaidERD = `
erDiagram
    COMPANY ||--o{ INTERNSHIP_LISTING : posts
    STUDENT ||--o{ APPLICATION : applies
    INTERNSHIP_LISTING ||--o{ APPLICATION : receives
    ADMIN ||--o{ INTERNSHIP_LISTING : manages
    ADMIN ||--o{ APPLICATION : manages

    COMPANY {
      string company_id
      string company_name
      string email
      string industry
      string website_url
    }

    INTERNSHIP_LISTING {
      string listing_id
      string title
      string description
      string location
      number stipend
      date start_date
      date end_date
      date application_deadline
      string requirements
      string status
    }

    STUDENT {
      string student_id
      string full_name
      string email
      date   start_date
      date   end_date
      url    profile_photo_url
      url    resume_url
    }

    APPLICATION {
      string application_id
      string status
      date   applied_at
      string student_id FK
      string listing_id FK
      string admin_id FK
    }

    ADMIN {
      string admin_id
      string full_name
      string email
      string password_hash
    }
`;

const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
  <style>
    html, body { margin: 0; padding: 0; background: #ffffff; }
    .wrap { padding: 24px; }
    .title { font: bold 28px/1.2 Arial, Helvetica, sans-serif; color: #000; text-align: center; margin: 8px 0 16px; }
    .mermaid { color: #000; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="title">Internship Connect Rwanda - ERD</div>
    <div class="mermaid">${mermaidERD}</div>
  </div>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: 'neutral',
      securityLevel: 'loose',
      themeVariables: {
        primaryColor: '#ffffff',
        primaryBorderColor: '#000000',
        primaryTextColor: '#000000',
        lineColor: '#000000',
        secondaryColor: '#ffffff',
        tertiaryColor: '#ffffff'
      }
    });
  </script>
</body>
</html>
`;

async function generateERD() {
  const date = new Date().toISOString().split('T')[0];
  const htmlFile = `erd-${date}.html`;
  const pngFile = `erd-${date}.png`;

  fs.writeFileSync(htmlFile, htmlTemplate);

  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  // High-quality 4K landscape render
  await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 2 });
  await page.goto(`file://${path.resolve(htmlFile)}`, { waitUntil: 'networkidle2', timeout: 60000 });

  // Wait for mermaid to finish rendering
  const container = await page.waitForSelector('.mermaid', { visible: true, timeout: 60000 });
  await page.evaluate(() => new Promise(r => setTimeout(r, 4000)));

  try {
    const box = await container.boundingBox();
    if (box) {
      await page.screenshot({
        path: pngFile,
        type: 'png',
        clip: { x: Math.max(box.x - 20, 0), y: Math.max(box.y - 20, 0), width: box.width + 40, height: box.height + 40 }
      });
    } else {
      await page.screenshot({ path: pngFile, type: 'png', fullPage: true });
    }
  } catch (e) {
    // Fallback
    await page.screenshot({ path: pngFile, type: 'png', fullPage: true });
  }
  await browser.close();

  console.log(`✅ ERD generated: ${pngFile}`);
}

generateERD().catch(err => { console.error('❌ Failed to generate ERD:', err); process.exit(1); });


