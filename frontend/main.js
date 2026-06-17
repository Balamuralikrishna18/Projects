// Mock Data for Tasks
const tasks = [
    {
        id: 1,
        title: "Design new landing page",
        description: "Create high-fidelity mockups for the new marketing landing page featuring 3D illustrations.",
        status: "todo",
        tags: [{ name: "Design", class: "design" }],
        comments: 3,
        attachments: 2,
        assignees: ["/avatar.png"]
    },
    {
        id: 2,
        title: "API Authentication Setup",
        description: "Implement JWT based authentication in the Node.js backend.",
        status: "todo",
        tags: [{ name: "Dev", class: "dev" }],
        comments: 5,
        attachments: 0,
        assignees: ["/avatar.png", "/avatar.png"]
    },
    {
        id: 3,
        title: "User Interview Analysis",
        description: "Synthesize findings from last week's user interviews and create a presentation.",
        status: "in-progress",
        tags: [{ name: "Research", class: "research" }],
        comments: 1,
        attachments: 4,
        assignees: ["/avatar.png"]
    },
    {
        id: 4,
        title: "Fix Navigation Bug",
        description: "The mobile sidebar doesn't close when a link is clicked on iOS devices.",
        status: "in-progress",
        tags: [{ name: "Dev", class: "dev" }],
        comments: 2,
        attachments: 1,
        assignees: ["/avatar.png"]
    },
    {
        id: 5,
        title: "Review Component Library",
        description: "Ensure all new UI components follow the accessibility guidelines.",
        status: "review",
        tags: [{ name: "Design", class: "design" }],
        comments: 8,
        attachments: 0,
        assignees: ["/avatar.png", "/avatar.png", "/avatar.png"]
    }
];

// Function to render tasks
function renderTasks() {
    const todoList = document.getElementById('todo-list');
    const inProgressList = document.getElementById('in-progress-list');
    const reviewList = document.getElementById('review-list');
    
    // Clear existing
    todoList.innerHTML = '';
    inProgressList.innerHTML = '';
    reviewList.innerHTML = '';

    tasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = 'task-item';
        taskEl.draggable = true;
        
        // Tags HTML
        const tagsHtml = task.tags.map(tag => `<span class="tag ${tag.class}">${tag.name}</span>`).join('');
        
        // Assignees HTML
        const assigneesHtml = task.assignees.map(img => `<img src="${img}" alt="Assignee">`).join('');

        taskEl.innerHTML = `
            <div class="task-tags">
                ${tagsHtml}
            </div>
            <h4 class="task-title">${task.title}</h4>
            <p class="task-desc">${task.description}</p>
            <div class="task-footer">
                <div class="task-meta">
                    <span><i class="fa-regular fa-comment"></i> ${task.comments}</span>
                    <span><i class="fa-solid fa-paperclip"></i> ${task.attachments}</span>
                </div>
                <div class="task-assignees">
                    ${assigneesHtml}
                </div>
            </div>
        `;

        if (task.status === 'todo') todoList.appendChild(taskEl);
        if (task.status === 'in-progress') inProgressList.appendChild(taskEl);
        if (task.status === 'review') reviewList.appendChild(taskEl);
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
});
