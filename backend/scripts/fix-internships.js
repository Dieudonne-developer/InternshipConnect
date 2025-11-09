const mongoose = require('mongoose');
require('dotenv').config();

// Import the Internship model
const Internship = require('../models/Internship');

async function fixInternships() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/internship-connect", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log("Connected to MongoDB");

    // Find all internships with status "Active" but adminApproval.approved is false or missing
    const internshipsToFix = await Internship.find({
      status: "Active",
      $or: [
        { "adminApproval.approved": false },
        { "adminApproval.approved": { $exists: false } }
      ]
    });

    console.log(`Found ${internshipsToFix.length} internships to fix`);

    if (internshipsToFix.length > 0) {
      // Update all these internships to have adminApproval.approved = true
      const result = await Internship.updateMany(
        {
          status: "Active",
          $or: [
            { "adminApproval.approved": false },
            { "adminApproval.approved": { $exists: false } }
          ]
        },
        {
          $set: {
            "adminApproval.approved": true,
            "adminApproval.approvalDate": new Date()
          }
        }
      );

      console.log(`Updated ${result.modifiedCount} internships`);
      
      // List the updated internships
      const updatedInternships = await Internship.find({
        status: "Active",
        "adminApproval.approved": true
      }).select('title companyId status adminApproval');
      
      console.log("Updated internships:");
      updatedInternships.forEach(internship => {
        console.log(`- ${internship.title} (ID: ${internship._id})`);
      });
    }

    console.log("Fix completed successfully!");
    
  } catch (error) {
    console.error("Error fixing internships:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

// Run the fix
fixInternships();

