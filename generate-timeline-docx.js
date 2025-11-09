const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, AlignmentType, TextRun } = require('docx');
const fs = require('fs');

// Project timeline data
const timelineData = [
  {
    id: 1,
    task: "Requirements Gathering & Analysis",
    startDate: "20/04/2024",
    endDate: "15/05/2024",
    duration: "3.5",
    april: "XXXXX",
    may: "",
    june: "",
    july: "",
    august: ""
  },
  {
    id: 2,
    task: "System Design (Architecture, Database)",
    startDate: "16/05/2024",
    endDate: "15/06/2024",
    duration: "4.5",
    april: "",
    may: "XXXXX",
    june: "XXXXX",
    july: "",
    august: ""
  },
  {
    id: 3,
    task: "Frontend Development (UI/UX)",
    startDate: "16/06/2024",
    endDate: "15/07/2024",
    duration: "4.5",
    april: "",
    may: "",
    june: "XXXXX",
    july: "XXXXX",
    august: ""
  },
  {
    id: 4,
    task: "Backend Development & API Integration",
    startDate: "16/06/2024",
    endDate: "20/07/2024",
    duration: "5",
    april: "",
    may: "",
    june: "XXXXX",
    july: "XXXXX",
    august: ""
  },
  {
    id: 5,
    task: "Database Implementation & Data Seeding",
    startDate: "01/07/2024",
    endDate: "25/07/2024",
    duration: "3.5",
    april: "",
    may: "",
    june: "",
    july: "XXXXX",
    august: ""
  },
  {
    id: 6,
    task: "System Integration & Comprehensive Testing",
    startDate: "26/07/2024",
    endDate: "09/08/2024",
    duration: "2",
    april: "",
    may: "",
    june: "",
    july: "",
    august: "XXXXX"
  },
  {
    id: 7,
    task: "Documentation & Final Report Writing",
    startDate: "10/08/2024",
    endDate: "15/08/2024",
    duration: "1",
    april: "",
    may: "",
    june: "",
    july: "",
    august: "XXXXX"
  }
];

async function createTimelineDocument() {
  try {
    // Create table rows
    const tableRows = [
      // Header row
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "ID", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 5, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "Task", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 30, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "Start Date", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 10, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "End Date", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 10, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "Duration (Weeks)", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 10, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "April", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 7, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "May", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 7, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "June", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 7, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "July", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 7, type: WidthType.PERCENTAGE }
          }),
          new TableCell({
            children: [new Paragraph({
              children: [new TextRun({ text: "August", bold: true })],
              alignment: AlignmentType.CENTER
            })],
            width: { size: 7, type: WidthType.PERCENTAGE }
          })
        ]
      })
    ];

    // Add data rows
    timelineData.forEach(item => {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.id.toString() })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.task })]
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.startDate })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.endDate })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.duration })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.april })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.may })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.june })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.july })],
                alignment: AlignmentType.CENTER
              })]
            }),
            new TableCell({
              children: [new Paragraph({
                children: [new TextRun({ text: item.august })],
                alignment: AlignmentType.CENTER
              })]
            })
          ]
        })
      );
    });

    // Create the document
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: "Internship Connect Rwanda - Project Timeline",
                bold: true,
                size: 32
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 }
          }),
          
          // Subtitle
          new Paragraph({
            children: [
              new TextRun({
                text: "Development Project Schedule and Milestones",
                size: 24,
                color: "666666"
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 600 }
          }),

          // Table
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: tableRows,
            borders: {
              top: { size: 1, color: "000000" },
              bottom: { size: 1, color: "000000" },
              left: { size: 1, color: "000000" },
              right: { size: 1, color: "000000" },
              insideHorizontal: { size: 1, color: "000000" },
              insideVertical: { size: 1, color: "000000" },
            },
          }),

          // Summary section
          new Paragraph({
            children: [
              new TextRun({
                text: "\nProject Summary:",
                bold: true,
                size: 28
              })
            ],
            spacing: { before: 600, after: 200 }
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "• Total Project Duration: 16 weeks (April - August 2024)",
                size: 20
              })
            ],
            spacing: { after: 100 }
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "• Key Phases: Requirements → Design → Development → Testing → Documentation",
                size: 20
              })
            ],
            spacing: { after: 100 }
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "• Parallel Development: Frontend and Backend development run concurrently",
                size: 20
              })
            ],
            spacing: { after: 100 }
          }),

          new Paragraph({
            children: [
              new TextRun({
                text: "• Final Deliverable: Complete Internship Connect Rwanda Platform",
                size: 20
              })
            ],
            spacing: { after: 200 }
          }),

          // Footer
          new Paragraph({
            children: [
              new TextRun({
                text: "Generated on: " + new Date().toLocaleDateString(),
                size: 16,
                color: "999999"
              })
            ],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 }
          })
        ],
      }],
    });

    // Generate the document
    const buffer = await Packer.toBuffer(doc);
    
    // Write to file
    const fileName = `Internship_Connect_Timeline_${new Date().toISOString().split('T')[0]}.docx`;
    fs.writeFileSync(fileName, buffer);
    
    console.log(`✅ Document created successfully: ${fileName}`);
    console.log(`📄 File size: ${(buffer.length / 1024).toFixed(2)} KB`);
    console.log(`📅 Generated on: ${new Date().toLocaleString()}`);
    
  } catch (error) {
    console.error('❌ Error creating document:', error);
  }
}

// Run the function
createTimelineDocument();





