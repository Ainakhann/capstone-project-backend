const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Workspace = require('./models/Workspace');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Milestone = require('./models/Milestone');
const Activity = require('./models/Activity');
const Notification = require('./models/Notification');
const Comment = require('./models/Comment');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow_db');
    console.log('Connected to MongoDB for Seeding...');

    // Clear existing collections
    await User.deleteMany();
    await Workspace.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();
    await Milestone.deleteMany();
    await Activity.deleteMany();
    await Notification.deleteMany();
    await Comment.deleteMany();

    console.log('Cleared existing data.');

    // 1. Create Users for each of the 3 roles
    const adminUser = new User({
      name: 'Alex Johnson (Admin)',
      email: 'admin@taskflow.com',
      password: 'password123',
      role: 'Admin',
      title: 'Head of Engineering & Workspace Owner',
      department: 'Executive',
      bio: 'Leading product initiatives and orchestrating cross-functional delivery.',
    });
    await adminUser.save();

    const pmUser = new User({
      name: 'Sarah Connor (PM)',
      email: 'pm@taskflow.com',
      password: 'password123',
      role: 'Project Manager',
      title: 'Senior Technical Project Manager',
      department: 'Product Management',
      bio: 'Agile enthusiast, sprint master, and timeline optimizer.',
    });
    await pmUser.save();

    const devUser1 = new User({
      name: 'David Miller (Dev)',
      email: 'dev@taskflow.com',
      password: 'password123',
      role: 'Team Member',
      title: 'Full-Stack Developer',
      department: 'Engineering',
      bio: 'Building responsive React frontends and scalable Node backends.',
    });
    await devUser1.save();

    const devUser2 = new User({
      name: 'Emma Watson (Designer)',
      email: 'emma@taskflow.com',
      password: 'password123',
      role: 'Team Member',
      title: 'UI/UX Product Designer',
      department: 'Design',
      bio: 'Crafting pixel-perfect user journeys and clean design systems.',
    });
    await devUser2.save();

    console.log('Created Users.');

    // 2. Create Workspace
    const workspace = await Workspace.create({
      name: 'Acme Global Innovations',
      description: 'Primary workspace for enterprise cloud and mobile product engineering.',
      joinCode: 'TF-ACME26',
      owner: adminUser._id,
      members: [
        { user: adminUser._id, role: 'Admin' },
        { user: pmUser._id, role: 'Project Manager' },
        { user: devUser1._id, role: 'Team Member' },
        { user: devUser2._id, role: 'Team Member' },
      ],
    });

    // Link workspace to users
    await User.updateMany(
      { _id: { $in: [adminUser._id, pmUser._id, devUser1._id, devUser2._id] } },
      { $set: { currentWorkspace: workspace._id, workspaces: [workspace._id] } }
    );

    console.log('Created Workspace.');

    // 3. Create Projects
    const project1 = await Project.create({
      name: 'TaskFlow Web SaaS Platform',
      description: 'Comprehensive project management platform with Kanban, milestones, role-based workflows, and analytics.',
      workspace: workspace._id,
      projectManager: pmUser._id,
      members: [adminUser._id, pmUser._id, devUser1._id, devUser2._id],
      status: 'Active',
      startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
      endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // in 20 days
      color: '#4f46e5',
      createdBy: adminUser._id,
    });

    const project2 = await Project.create({
      name: 'Mobile App Companion (iOS & Android)',
      description: 'Native mobile companion for team alerts, push notifications, and daily task review.',
      workspace: workspace._id,
      projectManager: pmUser._id,
      members: [pmUser._id, devUser1._id],
      status: 'Planning',
      startDate: new Date(),
      endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      color: '#0891b2',
      createdBy: pmUser._id,
    });

    const project3 = await Project.create({
      name: 'Customer Billing & Stripe Integration',
      description: 'Automated subscription tiers, invoice generation, and tier upgrade flows.',
      workspace: workspace._id,
      projectManager: adminUser._id,
      members: [adminUser._id, devUser1._id],
      status: 'Completed',
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      color: '#10b981',
      createdBy: adminUser._id,
    });

    console.log('Created Projects.');

    // 4. Create Milestones
    const m1 = await Milestone.create({
      title: 'Milestone 1: Backend Architecture & Auth',
      description: 'Implement JWT authentication, role guards, and MongoDB models.',
      project: project1._id,
      workspace: workspace._id,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: 'Completed',
      createdBy: pmUser._id,
    });

    const m2 = await Milestone.create({
      title: 'Milestone 2: Interactive Kanban & Analytics',
      description: 'Drag & drop task board, filter system, and real-time MongoDB dashboard analytics.',
      project: project1._id,
      workspace: workspace._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'Pending',
      createdBy: pmUser._id,
    });

    const m3 = await Milestone.create({
      title: 'Milestone 3: Capstone Viva & Final Release',
      description: 'End-to-end verification, demo dataset validation, and project presentation.',
      project: project1._id,
      workspace: workspace._id,
      dueDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      status: 'Pending',
      createdBy: adminUser._id,
    });

    console.log('Created Milestones.');

    // 5. Create Tasks across the 4 Kanban columns
    const task1 = await Task.create({
      title: 'Design high-fidelity Figma UI system',
      description: 'Create tokens for slate color palette, typography hierarchy, and card elevations.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [devUser2._id],
      priority: 'High',
      status: 'Done',
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      labels: ['Design', 'UI/UX'],
      attachmentUrl: 'https://figma.com/sample-spec',
      attachmentName: 'TaskFlow_UI_Tokens.fig',
      milestone: m1._id,
      createdBy: pmUser._id,
    });

    const task2 = await Task.create({
      title: 'Configure Express REST API & Mongoose schemas',
      description: 'Setup models for User, Workspace, Project, Task, Comment, and Notification.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [devUser1._id],
      priority: 'Urgent',
      status: 'Done',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      labels: ['Backend', 'Database'],
      attachmentUrl: 'https://github.com/expressjs/express',
      attachmentName: 'Backend_Architecture_Diagram.pdf',
      milestone: m1._id,
      createdBy: pmUser._id,
    });

    const task3 = await Task.create({
      title: 'Build interactive Kanban board with status transitions',
      description: 'Develop columns for To Do, In Progress, Review, and Done with instantaneous backend sync.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [devUser1._id, devUser2._id],
      priority: 'High',
      status: 'In Progress',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      labels: ['Frontend', 'Kanban'],
      milestone: m2._id,
      createdBy: pmUser._id,
    });

    const task4 = await Task.create({
      title: 'Implement role-based authorization check on all APIs',
      description: 'Ensure Admin, Project Manager, and Team Member roles are strictly checked on server routes.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [devUser1._id],
      priority: 'Urgent',
      status: 'Review',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      labels: ['Security', 'Auth'],
      milestone: m2._id,
      createdBy: adminUser._id,
    });

    const task5 = await Task.create({
      title: 'Setup automated in-app notification center',
      description: 'Trigger notifications whenever a user is assigned, commented on, or task status advances.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [devUser1._id],
      priority: 'Medium',
      status: 'To Do',
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      labels: ['Feature', 'Notifications'],
      milestone: m2._id,
      createdBy: pmUser._id,
    });

    const task6 = await Task.create({
      title: 'Perform end-to-end user testing & capstone viva prep',
      description: 'Verify login, project creation, task assignment, role permissions, and metrics.',
      project: project1._id,
      workspace: workspace._id,
      assignedTo: [adminUser._id, pmUser._id, devUser1._id, devUser2._id],
      priority: 'Low',
      status: 'To Do',
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      labels: ['QA', 'Viva'],
      milestone: m3._id,
      createdBy: adminUser._id,
    });

    // Create a task for Project 2
    await Task.create({
      title: 'Initialize React Native / Flutter scaffold',
      description: 'Setup boilerplates and native build configs.',
      project: project2._id,
      workspace: workspace._id,
      assignedTo: [devUser1._id],
      priority: 'Medium',
      status: 'To Do',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      labels: ['Mobile'],
      createdBy: pmUser._id,
    });

    console.log('Created Tasks.');

    // 6. Create Task Comments
    await Comment.create({
      task: task3._id,
      user: pmUser._id,
      content: 'Please ensure column counts and drag updates refresh smoothly in real-time!',
    });

    await Comment.create({
      task: task3._id,
      user: devUser1._id,
      content: 'Completed the card component with priority color badges. Hooking up dropdown & drag listeners now.',
    });

    await Comment.create({
      task: task4._id,
      user: adminUser._id,
      content: 'Verified the middleware: Team Members receive 403 when attempting to delete workspace or project.',
    });

    console.log('Created Comments.');

    // 7. Create Activities
    await Activity.create({
      workspace: workspace._id,
      user: adminUser._id,
      action: 'Created Workspace',
      details: 'Initialized Acme Global Innovations workspace with TF-ACME26 code',
    });

    await Activity.create({
      workspace: workspace._id,
      user: pmUser._id,
      action: 'Created Project',
      details: 'Created project "TaskFlow Web SaaS Platform"',
      project: project1._id,
    });

    await Activity.create({
      workspace: workspace._id,
      user: devUser1._id,
      action: 'Moved Task',
      details: 'Moved "Build interactive Kanban board with status transitions" to "In Progress"',
      project: project1._id,
      task: task3._id,
    });

    await Activity.create({
      workspace: workspace._id,
      user: devUser1._id,
      action: 'Added Comment',
      details: 'Commented on task "Build interactive Kanban board with status transitions"',
      project: project1._id,
      task: task3._id,
    });

    console.log('Created Activities.');

    // 8. Create In-App Notifications
    await Notification.create({
      recipient: devUser1._id,
      sender: pmUser._id,
      workspace: workspace._id,
      title: 'New Task Assigned',
      message: 'You have been assigned to "Build interactive Kanban board with status transitions"',
      link: `/projects/${project1._id}`,
      type: 'TASK_ASSIGNED',
      isRead: false,
    });

    await Notification.create({
      recipient: devUser1._id,
      sender: adminUser._id,
      workspace: workspace._id,
      title: 'Security Review Requested',
      message: 'Alex requested review on "Implement role-based authorization check"',
      link: `/projects/${project1._id}`,
      type: 'TASK_STATUS',
      isRead: false,
    });

    await Notification.create({
      recipient: pmUser._id,
      sender: devUser1._id,
      workspace: workspace._id,
      title: 'Task Status Updated',
      message: 'David moved task "Configure Express REST API" to Done',
      link: `/projects/${project1._id}`,
      type: 'TASK_STATUS',
      isRead: true,
    });

    console.log('Created Notifications.');

    console.log('--- SEEDING COMPLETED SUCCESSFULLY ---');
    console.log('Login credentials:');
    console.log('Admin: admin@taskflow.com / password123');
    console.log('PM:    pm@taskflow.com / password123');
    console.log('Dev:   dev@taskflow.com / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
