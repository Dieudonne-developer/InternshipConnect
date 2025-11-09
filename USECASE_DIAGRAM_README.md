# Use Case Diagram Generator

## 📊 Generated Files

The use case diagram has been successfully generated with two file formats:

1. **PNG Image** - `use-case-diagram-2025-10-27.png`
   - High-quality PNG image
   - Ready to insert into documents
   - Can be viewed in any image viewer

2. **HTML File** - `use-case-diagram-2025-10-27.html`
   - Interactive HTML version
   - Can be viewed in any web browser
   - Includes the same diagram content

## 🎯 How to View

### View PNG Image
1. Navigate to the project directory
2. Open `use-case-diagram-2025-10-27.png` with any image viewer
3. Or open with any photo editing software

### View HTML Version
1. Double-click `use-case-diagram-2025-10-27.html`
2. It will open in your default web browser
3. The diagram will be fully interactive

## 📋 Diagram Contents

The use case diagram shows:

### Actors (4 Main Roles)
1. **👨‍🎓 Student**
2. **🏢 Company**
3. **🏫 School/University**
4. **👨‍💼 Administrator**

### System Components
- **Internship Connect Rwanda Platform** (Main System)
- **Authentication System** (Login/Register)
- **MongoDB Database** (Data Storage)
- **Socket.IO** (Real-time Updates)
- **AI Engine** (Matching)

### Student Use Cases (10)
- Browse Internships
- Search & Filter
- AI Recommendations
- Apply to Internships
- Track Applications
- Manage Profile
- Upload Documents
- Send Messages
- View Notifications
- Save Favorites

### Company Use Cases (9)
- Post Internships
- Manage Applications
- Review Candidates
- Shortlist Candidates
- Hire Candidates
- Send Messages
- View Analytics
- Manage Team
- Update Profile

### School Use Cases (8)
- Verify Students
- Register Students
- Track Applications
- View Reports
- Generate Analytics
- Endorse Applications
- Send Messages
- Update Institution Info

### Admin Use Cases (10)
- Approve Users
- Manage All Users
- Approve Internships
- Content Moderation
- System Configuration
- View Analytics
- Generate Reports
- Manage Support Tickets
- Fraud Detection
- Platform Monitoring

## 🔄 Regenerating the Diagram

To generate a new diagram with updated content:

```bash
node generate-usecase-diagram.js
```

Or use npm script:

```bash
npm run generate:usecase
```

A new file with today's date will be created.

## 📝 Customization

To modify the diagram:

1. Edit the `generate-usecase-diagram.js` file
2. Locate the `mermaidDiagram` variable
3. Modify the diagram content
4. Run the script again

## 📦 Dependencies

The following packages are required:
- **puppeteer**: For browser automation and screenshot generation
- **mermaid**: For diagram rendering (loaded via CDN in HTML)

## 🎨 Diagram Style

The diagram uses color coding:
- **Blue** - Actors (Users)
- **Green** - Main System
- **Orange** - Authentication System
- **Purple** - System Components (Database, WebSocket, AI)

## ✅ Success!

Your use case diagram is ready to use!

**File Location:**
```
C:\Users\Jean Dieudonne\Music\gr\gr\use-case-diagram-2025-10-27.png
C:\Users\Jean Dieudonne\Music\gr\gr\use-case-diagram-2025-10-27.html
```

## 💡 Usage Tips

1. **For Presentations**: Use the PNG file in PowerPoint/Google Slides
2. **For Web**: Use the HTML file or convert PNG to base64 for web embedding
3. **For Documents**: Insert PNG into Word docs, PDFs, etc.
4. **For Printing**: PNG supports high-resolution printing

## 🔧 Troubleshooting

### Cannot open HTML file
- Make sure you're opening `.html` file, not `.js` file
- Right-click and select "Open with" → Choose your browser

### PNG is not high quality
- The script generates at 2x device scale factor
- For higher quality, modify `deviceScaleFactor` in the script

### Want to change the design
- Edit the Mermaid diagram syntax in the script
- Reference: [Mermaid Diagram Documentation](https://mermaid.js.org/)

---

**Generated:** Use Case Diagram for Internship Connect Rwanda Platform  
**Date:** October 27, 2025  
**Status:** ✅ Ready to Use



