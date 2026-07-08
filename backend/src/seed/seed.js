// Seed script for Task Management app
// Run with: node src/seed/seed.js
// Updated to create three teams (Design, Development, Marketing) each with a PM and two staff members.

const mongoose = require('mongoose');
const config = require('../config');
const User = require('../models/User');
const Team = require('../models/Team');
const Task = require('../models/Task');

// Helper to create a user (password hashing handled by model)
async function createUser({ name, email, password, role }) {
  const user = new User({ name, email, password, role });
  await user.save();
  return user;
}

async function main() {
  try {
    // Connect to DB
    const dbName = config.dbName || '';
    const baseUrl = config.mongoose.url.replace(/\/+$/, '');
    const fullUrl = dbName ? `${baseUrl}/${dbName}` : baseUrl;
    await mongoose.connect(fullUrl, config.mongoose.options);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (dev only)
    await Promise.all([User.deleteMany({}), Team.deleteMany({}), Task.deleteMany({})]);
    console.log('🗑️  Existing collections cleared');

    // Create Users
    const admin = await createUser({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password123',
      role: 'Admin'
    });

    // Project Managers for each team
    const designPM = await createUser({
      name: 'Design PM',
      email: 'design_pm@example.com',
      password: 'Password123',
      role: 'ProjectManager'
    });
    const developPM = await createUser({
      name: 'Development PM',
      email: 'develop_pm@example.com',
      password: 'Password123',
      role: 'ProjectManager'
    });
    const marketingPM = await createUser({
      name: 'Marketing PM',
      email: 'marketing_pm@example.com',
      password: 'Password123',
      role: 'ProjectManager'
    });

    // Staff members for each team (two per team)
    const designStaff1 = await createUser({
      name: 'Design Staff One',
      email: 'design_staff1@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });
    const designStaff2 = await createUser({
      name: 'Design Staff Two',
      email: 'design_staff2@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });

    const developStaff1 = await createUser({
      name: 'Develop Staff One',
      email: 'develop_staff1@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });
    const developStaff2 = await createUser({
      name: 'Develop Staff Two',
      email: 'develop_staff2@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });

    const marketingStaff1 = await createUser({
      name: 'Marketing Staff One',
      email: 'marketing_staff1@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });
    const marketingStaff2 = await createUser({
      name: 'Marketing Staff Two',
      email: 'marketing_staff2@example.com',
      password: 'Password123',
      role: 'TeamMember'
    });

    console.log('👥 Users created');

    // Create Teams
    const designTeam = new Team({
      name: 'Design',
      ownerId: admin._id,
      members: [designPM._id, designStaff1._id, designStaff2._id]
    });
    await designTeam.save();

    const developTeam = new Team({
      name: 'Development',
      ownerId: admin._id,
      members: [developPM._id, developStaff1._id, developStaff2._id]
    });
    await developTeam.save();

    const marketingTeam = new Team({
      name: 'Marketing',
      ownerId: admin._id,
      members: [marketingPM._id, marketingStaff1._id, marketingStaff2._id]
    });
    await marketingTeam.save();

    console.log('🏢 Teams created');

    // Create sample tasks for each team
    const tasks = [
      // Design team tasks
      {
        title: 'Create brand guidelines',
        description: 'Define colors, typography, and UI components.',
        priority: 'High',
        status: 'To Do',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        teamId: designTeam._id,
        assignedTo: designPM._id,
        userId: admin._id
      },
      {
        title: 'Design homepage mockup',
        description: 'High‑fidelity mockup for the homepage.',
        priority: 'Medium',
        status: 'In Progress',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        teamId: designTeam._id,
        assignedTo: designStaff1._id,
        userId: admin._id
      },
      // Development team tasks
      {
        title: 'Implement task CRUD API',
        description: 'Develop endpoints for task creation, update, and deletion.',
        priority: 'High',
        status: 'To Do',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        teamId: developTeam._id,
        assignedTo: developPM._id,
        userId: admin._id
      },
      {
        title: 'Setup CI/CD pipeline',
        description: 'Configure GitHub Actions for automated builds.',
        priority: 'Medium',
        status: 'In Progress',
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        teamId: developTeam._id,
        assignedTo: developStaff1._id,
        userId: admin._id
      },
      // Marketing team tasks
      {
        title: 'Plan launch campaign',
        description: 'Create social media and email campaign plan.',
        priority: 'High',
        status: 'To Do',
        dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        teamId: marketingTeam._id,
        assignedTo: marketingPM._id,
        userId: admin._id
      },
      {
        title: 'Design flyer',
        description: 'Design flyer for product launch.',
        priority: 'Low',
        status: 'To Do',
        dueDate: null,
        teamId: marketingTeam._id,
        assignedTo: marketingStaff2._id,
        userId: admin._id
      }
    ];

    await Task.insertMany(tasks);
    console.log('🗂️  Sample tasks inserted');

    console.log('🚀 Seed completed!');
    process.exit(0);
  } catch (err) {
    console.error('❗ Seed error:', err);
    process.exit(1);
  }
}

main();
