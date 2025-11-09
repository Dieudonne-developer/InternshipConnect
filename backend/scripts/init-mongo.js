// MongoDB initialization script for Docker
db = db.getSiblingDB('internship-connect');

// Create collections with indexes
db.createCollection('users');
db.createCollection('students');
db.createCollection('companies');
db.createCollection('schools');
db.createCollection('admins');
db.createCollection('internships');
db.createCollection('applications');
db.createCollection('notifications');
db.createCollection('messages');
db.createCollection('conversations');

// Create indexes for better performance
// Users collection
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ accountStatus: 1 });
db.users.createIndex({ createdAt: -1 });

// Students collection
db.students.createIndex({ userId: 1 }, { unique: true });
db.students.createIndex({ nationalId: 1 }, { unique: true });
db.students.createIndex({ 'academic.institutionId': 1 });
db.students.createIndex({ 'academic.programOfStudy': 1 });
db.students.createIndex({ 'academic.level': 1 });
db.students.createIndex({ 'skills.name': 1 });
db.students.createIndex({ 'verificationStatus.profileVerified': 1 });

// Companies collection
db.companies.createIndex({ userId: 1 }, { unique: true });
db.companies.createIndex({ companyRegistrationNumber: 1 }, { unique: true });
db.companies.createIndex({ industrySector: 1 });
db.companies.createIndex({ companySize: 1 });
db.companies.createIndex({ 'address.province': 1 });
db.companies.createIndex({ accountStatus: 1 });

// Schools collection
db.schools.createIndex({ userId: 1 }, { unique: true });
db.schools.createIndex({ registrationNumber: 1 }, { unique: true });
db.schools.createIndex({ institutionType: 1 });
db.schools.createIndex({ accreditationStatus: 1 });
db.schools.createIndex({ 'address.province': 1 });

// Internships collection
db.internships.createIndex({ companyId: 1 });
db.internships.createIndex({ status: 1 });
db.internships.createIndex({ 'adminApproval.approved': 1 });
db.internships.createIndex({ 'applicationProcess.deadline': 1 });
db.internships.createIndex({ 'location.province': 1 });
db.internships.createIndex({ 'requirements.education.level': 1 });
db.internships.createIndex({ 'requirements.skills.name': 1 });
db.internships.createIndex({ createdAt: -1 });

// Applications collection
db.applications.createIndex({ studentId: 1 });
db.applications.createIndex({ internshipId: 1 });
db.applications.createIndex({ status: 1 });
db.applications.createIndex({ appliedAt: -1 });
db.applications.createIndex({ 'schoolApproval.approved': 1 });

// Notifications collection
db.notifications.createIndex({ userId: 1 });
db.notifications.createIndex({ read: 1 });
db.notifications.createIndex({ type: 1 });
db.notifications.createIndex({ createdAt: -1 });

// Messages collection
db.messages.createIndex({ conversationId: 1 });
db.messages.createIndex({ senderId: 1 });
db.messages.createIndex({ recipientId: 1 });
db.messages.createIndex({ sentAt: -1 });

// Conversations collection
db.conversations.createIndex({ participants: 1 });
db.conversations.createIndex({ lastMessageAt: -1 });

print('MongoDB initialization completed with indexes created');

