const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

/**
 * Use Case Diagram Generator for Internship Connect Rwanda
 * Generates a comprehensive use case diagram showing all actors and their interactions
 */

const mermaidDiagram = `
graph TB
    Student[<b>Student</b>]
    School[<b>School/University</b>]
    Company[<b>Company</b>]
    Admin[<b>System Administrator</b>]
    
    UC1[Register]
    UC2[Login]
    UC3[Search Internship]
    UC4[Post Internship]
    UC5[Apply Internship]
    UC6[Update Profile]
    UC7[Manage Students]
    UC8[Manage Internships]
    UC9[Approve/Verify Students]
    UC10[Generate Reports]
    UC11[Upload Documents]
    UC12[Send Messages]
    
    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC5
    Student --> UC6
    Student --> UC11
    Student --> UC12
    
    School --> UC1
    School --> UC7
    School --> UC9
    School --> UC12
    
    Company --> UC1
    Company --> UC2
    Company --> UC4
    Company --> UC6
    Company --> UC8
    Company --> UC12
    
    Admin --> UC2
    Admin --> UC4
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    
    classDef actorClass fill:#FFFFFF,stroke:#000000,stroke-width:6px,color:#000000,font-size:32px
    classDef usecaseClass fill:#FFFFFF,stroke:#000000,stroke-width:5px,color:#000000,font-size:28px
    
    class Student,School,Company,Admin actorClass
    class UC1,UC2,UC3,UC4,UC5,UC6,UC7,UC8,UC9,UC10,UC11,UC12 usecaseClass
`;

const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background: #FFFFFF;
            font-family: Arial, sans-serif;
        }
        .container {
            background: white;
            padding: 60px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            max-width: 100%;
            margin: 0 auto;
        }
        h1 {
            text-align: center;
            color: #000000;
            margin-bottom: 40px;
            font-size: 48px;
            font-weight: bold;
        }
        .mermaid {
            display: flex;
            justify-content: center;
            align-items: center;
            zoom: 1.5;
            width: 100%;
            height: 100%;
            transform: scale(1.2);
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Internship Connect Rwanda - Use Case Diagram</h1>
        <div class="mermaid">
${mermaidDiagram}
        </div>
    </div>
    <script>
        mermaid.initialize({ 
            startOnLoad: true,
            theme: 'default',
            securityLevel: 'loose',
            flowchart: {
                curve: 'basis',
                useMaxWidth: true,
                htmlLabels: true
            },
            themeVariables: {
                primaryColor: '#ffffff',
                primaryTextColor: '#000000',
                primaryBorderColor: '#000000',
                lineColor: '#000000',
                secondaryColor: '#ffffff',
                tertiaryColor: '#ffffff'
            }
        });
    </script>
</body>
</html>
`;

async function generateUseCaseDiagram() {
    const timestamp = new Date().toISOString().split('T')[0];
    const htmlFile = `use-case-diagram-${timestamp}.html`;
    const pngFile = `use-case-diagram-${timestamp}.png`;
    
    console.log('📊 Generating Use Case Diagram...');
    console.log('⏳ Please wait...');
    
    try {
        // Write HTML file
        fs.writeFileSync(htmlFile, htmlTemplate);
        console.log(`✅ HTML file created: ${htmlFile}`);
        
        // Launch browser and generate PNG
        console.log('🌐 Launching browser...');
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        
        // Set viewport for maximum quality and size
        await page.setViewport({
            width: 3840,
            height: 2160,
            deviceScaleFactor: 2
        });
        
        // Load the HTML file
        const htmlPath = path.resolve(htmlFile);
        await page.goto(`file://${htmlPath}`, { 
            waitUntil: 'networkidle0',
            timeout: 60000 
        });
        
        // Wait for Mermaid to render
        await page.waitForSelector('.mermaid', { visible: true });
        
        // Additional wait for complete rendering (using setTimeout in page context)
        await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 5000)));
        
        // Take screenshot
        console.log('📸 Taking screenshot...');
        await page.screenshot({
            path: pngFile,
            fullPage: true,
            type: 'png'
        });
        
        await browser.close();
        
        console.log('✅ Use Case Diagram PNG generated successfully!');
        console.log(`📄 PNG File: ${pngFile}`);
        console.log(`📄 HTML File: ${htmlFile}`);
        console.log(`📊 Format: Use Case Diagram`);
        console.log(`📅 Generated: ${new Date().toLocaleString()}`);
        console.log('\n🎉 Diagram is ready to use!');
        
        return { pngFile, htmlFile };
        
    } catch (error) {
        console.error('❌ Error generating diagram:', error);
        console.log('\n💡 Tip: You can open the HTML file directly in a browser to view the diagram.');
        throw error;
    }
}

// Run the generator
generateUseCaseDiagram().catch(console.error);

