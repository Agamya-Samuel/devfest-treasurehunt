import mongoose from 'mongoose';
import dbConnect from '../lib/dbConnect';
import User from '../models/User';
import College from '../models/College';
import Question from '../models/Question';
import QRCode from '../models/QRCode';
import { generateQRToken } from '../utils/qrGenerator';

async function seedDatabase() {
  try {
    await dbConnect();
    
    // Clear existing data
    await User.deleteMany({});
    await College.deleteMany({});
    await Question.deleteMany({});
    await QRCode.deleteMany({});
    
    // Create sample colleges
    const mitCollege = await College.create({
      name: 'MIT College',
      timezone: 'Asia/Kolkata',
      defaultStart: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      defaultEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next week
    });
    
    const stanfordCollege = await College.create({
      name: 'Stanford University',
      timezone: 'America/Los_Angeles',
      defaultStart: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      defaultEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next week
    });
    
    // Create sample users
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'super_admin'
    });
    
    const mitAdmin = await User.create({
      name: 'MIT Admin',
      email: 'mit-admin@example.com',
      role: 'event_admin',
      colleges: [mitCollege._id]
    });
    
    const studentUser = await User.create({
      name: 'Student User',
      email: 'student@example.com',
      role: 'student'
    });
    
    // Create sample questions
    const question1 = await Question.create({
      text: 'What is the capital of France?',
      type: 'text',
      answerSpec: {
        type: 'exact',
        value: 'Paris'
      },
      createdBy: adminUser._id
    });
    
    const question2 = await Question.create({
      text: 'What is 2+2?',
      type: 'text',
      answerSpec: {
        type: 'exact',
        value: '4'
      },
      createdBy: adminUser._id
    });
    
    // Create sample QR codes
    const qrCode1 = await QRCode.create({
      collegeId: mitCollege._id,
      descriptiveName: 'Library Entrance',
      qrToken: generateQRToken(),
      qrTokenIssuedAt: new Date(),
      coordinates: {
        lat: 12.9716,
        lon: 77.5946
      },
      radiusMeters: 20,
      startAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // In 1 hour
      endAt: new Date(Date.now() + 5 * 60 * 60 * 1000), // In 5 hours
      questionId: question1._id,
      scanLimit: 10,
      scanCount: 0,
      isActive: true,
      lastModifiedBy: adminUser._id,
      lastModifiedAt: new Date()
    });
    
    const qrCode2 = await QRCode.create({
      collegeId: mitCollege._id,
      descriptiveName: 'Cafeteria',
      qrToken: generateQRToken(),
      qrTokenIssuedAt: new Date(),
      coordinates: {
        lat: 12.9718,
        lon: 77.5948
      },
      radiusMeters: 15,
      startAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // In 2 hours
      endAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // In 6 hours
      questionId: question2._id,
      scanLimit: 5,
      scanCount: 0,
      isActive: true,
      lastModifiedBy: adminUser._id,
      lastModifiedAt: new Date()
    });
    
    console.log('Database seeding completed successfully!');
    console.log('Sample users created:');
    console.log('- Admin:', adminUser.email);
    console.log('- MIT Admin:', mitAdmin.email);
    console.log('- Student:', studentUser.email);
    console.log('Sample colleges created:');
    console.log('- MIT College');
    console.log('- Stanford University');
    console.log('Sample questions created:');
    console.log('-', question1.text);
    console.log('-', question2.text);
    console.log('Sample QR codes created:');
    console.log('- Library Entrance:', qrCode1.qrToken);
    console.log('- Cafeteria:', qrCode2.qrToken);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();