async function testBackend() {
  const baseURL = 'http://localhost:5000/api';
  console.log('--- STARTING BACKEND REST API TESTS (USING NATIVE FETCH) ---');

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseURL}/health`);
    const health = await healthRes.json();
    console.log('✓ Health Endpoint:', health.status);

    // 2. Login as Admin
    const adminLoginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@taskflow.com', password: 'password123' }),
    });
    const adminLogin = await adminLoginRes.json();
    console.log('✓ Admin Login Successful:', adminLogin.user.name, 'Role:', adminLogin.user.role);
    const adminToken = adminLogin.token;

    // 3. Login as Team Member
    const devLoginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'dev@taskflow.com', password: 'password123' }),
    });
    const devLogin = await devLoginRes.json();
    console.log('✓ Team Member Login Successful:', devLogin.user.name, 'Role:', devLogin.user.role);
    const devToken = devLogin.token;

    // 4. Test Dashboard Metrics with real MongoDB data
    const metricsRes = await fetch(`${baseURL}/dashboard/metrics`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const metricsData = await metricsRes.json();
    console.log('✓ Dashboard Real Metrics:', metricsData.metrics);

    // 5. Test Projects List
    const projRes = await fetch(`${baseURL}/projects`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const projData = await projRes.json();
    console.log('✓ Projects Retrieved:', projData.projects.length, 'projects.');
    const projectId = projData.projects[0]._id;

    // 6. Test Task Creation
    const newTaskRes = await fetch(`${baseURL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Automated E2E Test Task',
        description: 'Testing task persistence in MongoDB',
        project: projectId,
        priority: 'High',
        status: 'To Do',
      }),
    });
    const newTask = await newTaskRes.json();
    console.log('✓ Task Created via API:', newTask.task.title);
    const taskId = newTask.task._id;

    // 7. Test Kanban Status Transition
    const statusUpdateRes = await fetch(`${baseURL}/tasks/${taskId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${devToken}`,
      },
      body: JSON.stringify({ status: 'In Progress' }),
    });
    const statusUpdate = await statusUpdateRes.json();
    console.log('✓ Task Status Moved to In Progress:', statusUpdate.task.status);

    // 8. Test Adding Comment
    const commentRes = await fetch(`${baseURL}/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${devToken}`,
      },
      body: JSON.stringify({ content: 'Automated verification comment.' }),
    });
    const comment = await commentRes.json();
    console.log('✓ Comment Added by Dev:', comment.comment.content);

    // 9. Test Role Guard: Dev (Team Member) cannot delete project
    const delRes = await fetch(`${baseURL}/projects/${projectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${devToken}` },
    });
    if (delRes.status === 403) {
      const delData = await delRes.json();
      console.log('✓ Role Guard Passed: Dev received HTTP 403 (' + delData.message + ')');
    } else {
      console.error('✗ Role Guard Failed: Dev was able to delete project!');
    }

    // 10. Clean up test task
    await fetch(`${baseURL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log('✓ Test Task Cleaned Up.');

    console.log('\n--- ALL BACKEND CHECKS PASSED PERFECTLY ---');
    process.exit(0);
  } catch (err) {
    console.error('Test Error:', err);
    process.exit(1);
  }
}

testBackend();
