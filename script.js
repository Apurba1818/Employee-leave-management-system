// --- MOCK BACKEND & DATA PERSISTENCE --- //
function getInitialDatabase() {
  const dbFromStorage = localStorage.getItem('leaveManagementDB');
  if (dbFromStorage) {
    return JSON.parse(dbFromStorage);
  } else {
    // If no data in storage, use this default data and save it.
    const initialDB = {
      users: [
        { id: 1, username: 'user', password: 'password', role: 'user', name: 'Sujit Shaw', email: 'john.doe@example.com' },
        { id: 2, username: 'jane', password: 'password', role: 'user', name: 'Sahil Gupta', email: 'jane.smith@example.com' },
        { id: 3, username: 'admin', password: 'password', role: 'admin', name: 'Samiran Majhi', email: 'admin@example.com' },
        { id: 4, username: 'superadmin', password: 'password', role: 'superadmin', name: 'Apurba Sarkar', email: 'super.admin@example.com' }
      ],
      leaves: [
        { id: 1, userId: 1, userName: 'Sujit Shaw', type: 'Vacation', startDate: '2025-09-10', endDate: '2025-09-15', reason: 'Family trip.', status: 'Approved' },
        { id: 2, userId: 2, userName: 'Sahil Gupta', type: 'Sick Leave', startDate: '2025-09-01', endDate: '2025-09-01', reason: 'Flu.', status: 'Pending' },
        { id: 3, userId: 1, userName: 'Sujit Shaw', type: 'Personal', startDate: '2025-10-05', endDate: '2025-10-06', reason: 'Personal appointment.', status: 'Rejected' },
        { id: 4, userId: 2, userName: 'Sahil Gupta', type: 'Vacation', startDate: '2025-11-20', endDate: '2025-11-25', reason: 'Holiday travel.', status: 'Approved' }
      ]
    };
    localStorage.setItem('leaveManagementDB', JSON.stringify(initialDB));
    return initialDB;
  }
}

let mockDatabase = getInitialDatabase();

// Function to save any changes back to localStorage
function updateStorage() {
  localStorage.setItem('leaveManagementDB', JSON.stringify(mockDatabase));
}

// --- STATE MANAGEMENT ---
let currentUser = null;

// --- UI ELEMENTS ---
const loginView = document.getElementById('login-view');
const appView = document.getElementById('app-view');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const userNameDisplay = document.getElementById('user-name-display');

const dashboards = {
  user: document.getElementById('user-dashboard'),
  admin: document.getElementById('admin-dashboard'),
  superadmin: document.getElementById('superadmin-dashboard')
};

const userLeaveTable = document.getElementById('user-leave-table');
const adminLeaveTable = document.getElementById('admin-leave-table');
const superadminLeaveTable = document.getElementById('superadmin-leave-table');

// Modals & Forms
const leaveFormModal = document.getElementById('leave-form-modal');
const leaveForm = document.getElementById('leave-form');
const passwordModal = document.getElementById('password-modal');
const passwordForm = document.getElementById('password-form');
const emailStep = document.getElementById('email-step');
const otpStep = document.getElementById('otp-step');

// Buttons
const logoutBtn = document.getElementById('logout-btn');
const applyLeaveBtn = document.getElementById('apply-leave-btn');
const cancelLeaveBtn = document.getElementById('cancel-leave-btn');
const changePasswordBtn = document.getElementById('change-password-btn');
const cancelPasswordBtn = document.getElementById('cancel-password-btn');
const sendOtpBtn = document.getElementById('send-otp-btn');

// Toast
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// --- VIEW MANAGEMENT ---
function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');
}

function showDashboard(role) {
  Object.values(dashboards).forEach(d => d.classList.add('hidden'));
  if (dashboards[role]) {
    dashboards[role].classList.remove('hidden');
  }
}

// --- RENDER FUNCTIONS ---
function renderAllDashboards() {
  renderUserDashboard();
  renderAdminDashboard();
  renderSuperAdminDashboard();
}

function renderUserDashboard() {
  if (!currentUser || currentUser.role !== 'user') return;
  userLeaveTable.innerHTML = '';
  const userLeaves = mockDatabase.leaves.filter(l => l.userId === currentUser.id);

  if (userLeaves.length === 0) {
    userLeaveTable.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 1rem;">No leave requests found.</td></tr>';
    return;
  }

  userLeaves.forEach(leave => {
    const row = document.createElement('tr');
    row.innerHTML =
      `<td>${leave.type}</td>
       <td>${leave.startDate}</td>
       <td>${leave.endDate}</td>
       <td><span class="status-badge ${getStatusClass(leave.status)}">${leave.status}</span></td>
       <td>${leave.status === 'Pending' ? `<button data-id="${leave.id}" class="edit-leave-btn btn-link">Change Date</button>` : ''}</td>`;
    userLeaveTable.appendChild(row);
  });
}

function renderAdminDashboard() {
  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'superadmin')) return;
  adminLeaveTable.innerHTML = '';

  mockDatabase.leaves.forEach(leave => {
    const row = document.createElement('tr');
    row.innerHTML =
      `<td>${leave.userName}</td>
       <td>${leave.type}</td>
       <td>${leave.startDate}</td>
       <td>${leave.endDate}</td>
       <td>${leave.reason}</td>
       <td><span class="status-badge ${getStatusClass(leave.status)}">${leave.status}</span></td>`;
    adminLeaveTable.appendChild(row);
  });
}

function renderSuperAdminDashboard() {
  if (!currentUser || currentUser.role !== 'superadmin') return;
  superadminLeaveTable.innerHTML = '';

  mockDatabase.leaves.forEach(leave => {
    const row = document.createElement('tr');
    row.innerHTML =
      `<td>${leave.userName}</td>
       <td>${leave.type}</td>
       <td>${leave.startDate}</td>
       <td>${leave.endDate}</td>
       <td>${leave.reason}</td>
       <td><span class="status-badge ${getStatusClass(leave.status)}">${leave.status}</span></td>
       <td>${leave.status === 'Pending'
        ? `<button data-id="${leave.id}" class="approve-leave-btn btn-link" style="color: #16a34a;">Approve</button>
           <button data-id="${leave.id}" class="reject-leave-btn btn-link" style="color: #dc2626;">Reject</button>`
        : 'No actions'}</td>`;
    superadminLeaveTable.appendChild(row);
  });
}

function getStatusClass(status) {
  switch (status) {
    case 'Approved': return 'status-approved';
    case 'Pending': return 'status-pending';
    case 'Rejected': return 'status-rejected';
    default: return '';
  }
}

// --- AUTHENTICATION ---
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = e.target.username.value;
  const password = e.target.password.value;
  const role = e.target.role.value;

  loginError.classList.add('hidden');

  const user = mockDatabase.users.find(u =>
    u.username === username &&
    u.password === password &&
    u.role === role
  );

  if (user) {
    currentUser = user;
    userNameDisplay.textContent = currentUser.name;
    showView('app-view');
    showDashboard(currentUser.role);
    renderAllDashboards();
    loginForm.reset();
  } else {
    loginError.textContent = 'Invalid credentials or role.';
    loginError.classList.remove('hidden');
  }
});

logoutBtn.addEventListener('click', () => {
  currentUser = null;
  showView('login-view'); // Do not clear storage on logout, so data persists
});

// --- LEAVE MANAGEMENT ---
applyLeaveBtn.addEventListener('click', () => {
  leaveForm.reset();
  document.getElementById('modal-title').textContent = 'Apply for Leave';
  document.getElementById('leave-id').value = '';
  leaveFormModal.classList.remove('hidden');
});

cancelLeaveBtn.addEventListener('click', () => {
  leaveFormModal.classList.add('hidden');
});

leaveForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const leaveId = document.getElementById('leave-id').value;
  const leaveData = {
    type: document.getElementById('leave-type').value,
    startDate: document.getElementById('start-date').value,
    endDate: document.getElementById('end-date').value,
    reason: document.getElementById('reason').value,
  };

  if (new Date(leaveData.endDate) < new Date(leaveData.startDate)) {
    showToast('End date cannot be before start date.', true);
    return;
  }

  if (leaveId) {
    // Editing existing leave
    const leave = mockDatabase.leaves.find(l => l.id == leaveId);
    if (leave) {
      leave.startDate = leaveData.startDate;
      leave.endDate = leaveData.endDate;
      leave.type = leaveData.type;
      leave.reason = leaveData.reason;
    }
    showToast('Leave request updated successfully!');
  } else {
    // Creating new leave
    const newLeave = {
      id: Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      status: 'Pending',
      ...leaveData
    };
    mockDatabase.leaves.push(newLeave);

    // Mock Google Sheets integration
    console.log('MOCK: Storing leave form in Google Sheets', newLeave);
    showToast('Leave request submitted and sent to Google Sheets (mock)!');
  }

  updateStorage();
  leaveFormModal.classList.add('hidden');
  renderAllDashboards();
});

// Event delegation for action buttons
document.body.addEventListener('click', (e) => {
  // User: Change leave date
  if (e.target.classList.contains('edit-leave-btn')) {
    const leaveId = e.target.dataset.id;
    const leave = mockDatabase.leaves.find(l => l.id == leaveId);
    if (leave) {
      document.getElementById('modal-title').textContent = 'Change Leave Date';
      document.getElementById('leave-id').value = leave.id;
      document.getElementById('leave-type').value = leave.type;
      document.getElementById('start-date').value = leave.startDate;
      document.getElementById('end-date').value = leave.endDate;
      document.getElementById('reason').value = leave.reason;
      leaveFormModal.classList.remove('hidden');
    }
  }

  // Super Admin: Approve
  if (e.target.classList.contains('approve-leave-btn')) {
    const leaveId = e.target.dataset.id;
    const leave = mockDatabase.leaves.find(l => l.id == leaveId);
    if (leave) {
      leave.status = 'Approved';
      updateStorage();
      renderAllDashboards();
      showToast(`Leave for ${leave.userName} approved.`);
    }
  }

  // Super Admin: Reject
  if (e.target.classList.contains('reject-leave-btn')) {
    const leaveId = e.target.dataset.id;
    const leave = mockDatabase.leaves.find(l => l.id == leaveId);
    if (leave) {
      leave.status = 'Rejected';
      updateStorage();
      renderAllDashboards();
      showToast(`Leave for ${leave.userName} rejected.`, true);
    }
  }
});

// --- PASSWORD MANAGEMENT ---
changePasswordBtn.addEventListener('click', () => {
  passwordForm.reset();
  emailStep.classList.remove('hidden');
  otpStep.classList.add('hidden');
  document.getElementById('email-for-otp').value = currentUser.email;
  passwordModal.classList.remove('hidden');
});

cancelPasswordBtn.addEventListener('click', () => {
  passwordModal.classList.add('hidden');
});

sendOtpBtn.addEventListener('click', () => {
  const email = document.getElementById('email-for-otp').value;
  if (email) {
    console.log(`MOCK: Sending OTP to ${email}... The mock OTP is 123456`);
    showToast(`OTP sent to ${email} (mock).`);
    emailStep.classList.add('hidden');
    otpStep.classList.remove('hidden');
  } else {
    showToast('Please enter an email address.', true);
  }
});

passwordForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const otp = document.getElementById('otp').value;
  const newPassword = document.getElementById('new-password').value;

  // Mock OTP check
  if (otp === '123456') {
    const userInDb = mockDatabase.users.find(u => u.id === currentUser.id);
    if (userInDb) {
      userInDb.password = newPassword;
    }
    currentUser.password = newPassword;
    updateStorage();
    passwordModal.classList.add('hidden');
    showToast('Password changed successfully!');
    console.log(`Password for ${currentUser.username} updated to ${newPassword}`);
  } else {
    showToast('Invalid OTP. Please try again.', true);
  }
});

// --- UTILITY ---
function showToast(message, isError = false) {
  toastMessage.textContent = message;
  toast.className = 'toast';
  if (isError) {
    toast.classList.add('error');
  }
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}
