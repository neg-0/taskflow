const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Load tasks from file
function loadTasks() {
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

// Save tasks to file
function saveTasks(tasks) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

// Add a new task with optional priority
function addTask(title, priority = 'normal') {
  const tasks = loadTasks();
  const task = {
    id: tasks.length + 1,
    title,
    priority,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  saveTasks(tasks);
  const priorityIcon = priority === 'high' ? '🔴' : priority === 'low' ? '🟢' : '🟡';
  console.log(`✅ Added ${priorityIcon} task #${task.id}: "${title}"`);
}

// List all tasks
function listTasks(filter = 'all') {
  let tasks = loadTasks();
  
  if (filter === 'done') {
    tasks = tasks.filter(t => t.completed);
  } else if (filter === 'pending') {
    tasks = tasks.filter(t => !t.completed);
  }
  
  if (tasks.length === 0) {
    console.log('📭 No tasks found.');
    return;
  }
  
  console.log('\n📋 Your Tasks:\n');
  tasks.forEach(task => {
    const status = task.completed ? '✅' : '⬜';
    const priorityIcon = task.priority === 'high' ? '🔴' : task.priority === 'low' ? '🟢' : '🟡';
    console.log(`  ${status} ${priorityIcon} #${task.id} - ${task.title}`);
  });
  console.log('');
}

// Complete a task
function completeTask(id) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === parseInt(id));
  if (!task) {
    console.log(`❌ Task #${id} not found`);
    return;
  }
  task.completed = true;
  task.completedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`🎉 Completed task #${id}: "${task.title}"`);
}

// Delete a task
function deleteTask(id) {
  let tasks = loadTasks();
  const task = tasks.find(t => t.id === parseInt(id));
  if (!task) {
    console.log(`❌ Task #${id} not found`);
    return;
  }
  tasks = tasks.filter(t => t.id !== parseInt(id));
  saveTasks(tasks);
  console.log(`🗑️ Deleted task #${id}: "${task.title}"`);
}

// CLI
const [,, command, ...args] = process.argv;

switch (command) {
  case 'add':
    addTask(args.join(' '));
    break;
  case 'list':
    listTasks();
    break;
  case 'complete':
    completeTask(args[0]);
    break;
  case 'delete':
    deleteTask(args[0]);
    break;
  default:
    console.log(`
TaskFlow - Simple CLI Task Manager

Usage:
  node index.js add <task>      Add a new task
  node index.js list            List all tasks
  node index.js complete <id>   Mark task as complete
  node index.js delete <id>     Delete a task
`);
}
