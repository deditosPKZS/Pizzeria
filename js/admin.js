// ===================================
// ADMIN PANEL JAVASCRIPT
// ===================================

// Default credentials
const DEFAULT_USERNAME = 'admin';
const DEFAULT_PASSWORD = 'admin123';

// Current logged in user
let currentUser = null;

// Data storage
let employees = [];
let attendanceRecords = [];
let orders = [];

// Settings
let settings = {
    workStartTime: '09:00',
    workEndTime: '18:00',
    breakDuration: 60,
    dailyWorkHours: 8,
    businessWhatsapp: '+51984123456'
};

// ===================================
// INITIALIZATION
// ===================================
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromStorage();
    initializeLoginForm();
    checkAutoLogin();
    updateDateTime();
    setInterval(updateDateTime, 1000);
});

function loadDataFromStorage() {
    // Load employees
    const savedEmployees = localStorage.getItem('pizzeria_employees');
    if (savedEmployees) {
        employees = JSON.parse(savedEmployees);
    } else {
        // Initialize with sample data
        employees = [
            {
                id: 1,
                name: 'Marco Rodríguez',
                dni: '12345678',
                position: 'Maestro Pizzero',
                phone: '+51 984 123 456',
                email: 'marco@paladardelinka.com',
                startDate: '2024-01-15',
                salary: 2500,
                schedule: 'full',
                workHours: 8,
                status: 'active'
            },
            {
                id: 2,
                name: 'Carmen Quispe',
                dni: '87654321',
                position: 'Mesero',
                phone: '+51 984 654 321',
                email: 'carmen@paladardelinka.com',
                startDate: '2024-03-01',
                salary: 1800,
                schedule: 'afternoon',
                workHours: 8,
                status: 'active'
            }
        ];
        saveEmployees();
    }

    // Load attendance
    const savedAttendance = localStorage.getItem('pizzeria_attendance');
    if (savedAttendance) {
        attendanceRecords = JSON.parse(savedAttendance);
    }

    // Load orders
    const savedOrders = localStorage.getItem('pizzeria_orders');
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
    }

    // Load settings
    const savedSettings = localStorage.getItem('pizzeria_settings');
    if (savedSettings) {
        settings = JSON.parse(savedSettings);
    }
}

function saveEmployees() {
    localStorage.setItem('pizzeria_employees', JSON.stringify(employees));
}

function saveAttendance() {
    localStorage.setItem('pizzeria_attendance', JSON.stringify(attendanceRecords));
}

function saveSettings() {
    localStorage.setItem('pizzeria_settings', JSON.stringify(settings));
}

// ===================================
// LOGIN SYSTEM
// ===================================
function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    // Check credentials
    const savedPassword = localStorage.getItem('admin_password') || DEFAULT_PASSWORD;
    
    if (username === DEFAULT_USERNAME && password === savedPassword) {
        currentUser = { username: username };
        localStorage.setItem('admin_logged_in', 'true');
        showDashboard();
    } else {
        showNotification('Usuario o contraseña incorrectos', 'error');
    }
}

function checkAutoLogin() {
    const isLoggedIn = localStorage.getItem('admin_logged_in');
    if (isLoggedIn === 'true') {
        currentUser = { username: DEFAULT_USERNAME };
        showDashboard();
    }
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    document.getElementById('adminUsername').textContent = currentUser.username;
    
    initializeDashboard();
    initializeNavigation();
}

function logout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        localStorage.removeItem('admin_logged_in');
        currentUser = null;
        location.reload();
    }
}

// ===================================
// DASHBOARD INITIALIZATION
// ===================================
function initializeDashboard() {
    updateDashboardStats();
    renderRecentOrders();
    renderPresentEmployees();
    renderOrders();
    renderEmployees();
    renderAttendance();
    populateEmployeeSelects();
    initializeForms();
}

function updateDashboardStats() {
    // Total orders
    document.getElementById('totalOrders').textContent = orders.length;
    
    // Pending orders
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    
    // Total employees
    const activeEmployees = employees.filter(e => e.status === 'active').length;
    document.getElementById('totalEmployees').textContent = activeEmployees;
    
    // Total revenue this month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = orders
        .filter(o => {
            const orderDate = new Date(o.date);
            return orderDate.getMonth() === currentMonth && 
                   orderDate.getFullYear() === currentYear;
        })
        .reduce((sum, o) => sum + o.total, 0);
    
    document.getElementById('totalRevenue').textContent = `S/ ${monthlyRevenue.toFixed(2)}`;
}

function renderRecentOrders() {
    const container = document.getElementById('recentOrdersList');
    const recentOrders = orders.slice(-5).reverse();
    
    if (recentOrders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No hay pedidos recientes</p>';
        return;
    }
    
    container.innerHTML = recentOrders.map(order => `
        <div style="padding: 1rem; border-bottom: 1px solid #e0e0e0; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${order.customer.name}</strong>
                <p style="font-size: 0.9rem; color: #666; margin: 0.3rem 0;">
                    ${order.items.length} items - S/ ${order.total.toFixed(2)}
                </p>
            </div>
            <span class="status-badge status-${order.status}">${getStatusText(order.status)}</span>
        </div>
    `).join('');
}

function renderPresentEmployees() {
    const container = document.getElementById('presentEmployeesList');
    const today = new Date().toISOString().split('T')[0];
    
    const todayAttendance = attendanceRecords.filter(a => a.date === today);
    
    if (todayAttendance.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No hay registros de asistencia hoy</p>';
        return;
    }
    
    container.innerHTML = todayAttendance.map(record => {
        const employee = employees.find(e => e.id === record.employeeId);
        return `
            <div style="padding: 1rem; border-bottom: 1px solid #e0e0e0; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${employee ? employee.name : 'Desconocido'}</strong>
                    <p style="font-size: 0.9rem; color: #666; margin: 0.3rem 0;">
                        Entrada: ${record.checkIn} ${record.checkOut ? `- Salida: ${record.checkOut}` : ''}
                    </p>
                </div>
                <span class="status-badge status-present">Presente</span>
            </div>
        `;
    }).join('');
}

function getStatusText(status) {
    const statusTexts = {
        pending: 'Pendiente',
        confirmed: 'Confirmado',
        delivered: 'Entregado',
        cancelled: 'Cancelado'
    };
    return statusTexts[status] || status;
}

// ===================================
// NAVIGATION
// ===================================
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const section = this.getAttribute('data-section');
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Update section title
            document.getElementById('sectionTitle').textContent = this.querySelector('span').textContent;
            
            // Show section
            document.querySelectorAll('.admin-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(`section-${section}`).classList.add('active');
            
            // Refresh section data
            if (section === 'dashboard') {
                updateDashboardStats();
                renderRecentOrders();
                renderPresentEmployees();
            } else if (section === 'orders') {
                renderOrders();
            } else if (section === 'attendance') {
                renderAttendance();
            } else if (section === 'employees') {
                renderEmployees();
            } else if (section === 'settings') {
                loadSettings();
            }
        });
    });
}

// ===================================
// ORDERS MANAGEMENT
// ===================================
function renderOrders() {
    const tbody = document.getElementById('ordersTableBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #666;">No hay pedidos registrados</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.id.toString().slice(-6)}</td>
            <td>${order.customer.name}</td>
            <td>${order.customer.phone}</td>
            <td>${order.customer.address}</td>
            <td>S/ ${order.total.toFixed(2)}</td>
            <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
            <td>${new Date(order.date).toLocaleDateString()}</td>
            <td>
                <button class="action-btn" onclick="viewOrderDetails(${order.id})" title="Ver detalles">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn delete" onclick="deleteOrder(${order.id})" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewOrderDetails(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    let itemsList = order.items.map(item => 
        `${item.quantity}x ${item.name} (${item.size}) - S/ ${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');
    
    alert(`DETALLES DEL PEDIDO #${order.id}\n\n` +
          `Cliente: ${order.customer.name}\n` +
          `Teléfono: ${order.customer.phone}\n` +
          `Dirección: ${order.customer.address}\n` +
          `Referencia: ${order.customer.reference || 'N/A'}\n\n` +
          `ITEMS:\n${itemsList}\n\n` +
          `Subtotal: S/ ${order.subtotal.toFixed(2)}\n` +
          `Delivery: S/ ${order.delivery.toFixed(2)}\n` +
          `TOTAL: S/ ${order.total.toFixed(2)}\n\n` +
          `Estado: ${getStatusText(order.status)}\n` +
          `Fecha: ${new Date(order.date).toLocaleString()}`
    );
}

function deleteOrder(orderId) {
    if (confirm('¿Estás seguro de que deseas eliminar este pedido?')) {
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('pizzeria_orders', JSON.stringify(orders));
        renderOrders();
        updateDashboardStats();
        showNotification('Pedido eliminado correctamente', 'success');
    }
}

// ===================================
// EMPLOYEES MANAGEMENT
// ===================================
function renderEmployees() {
    const container = document.getElementById('employeesGrid');
    
    if (employees.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 2rem; color: #666;">No hay empleados registrados</p>';
        return;
    }
    
    container.innerHTML = employees.map(employee => `
        <div class="employee-card">
            <div class="employee-avatar">
                ${employee.name.charAt(0).toUpperCase()}
            </div>
            <h3>${employee.name}</h3>
            <p class="position">${employee.position}</p>
            <div class="employee-info">
                <p><span>DNI:</span> <strong>${employee.dni}</strong></p>
                <p><span>Teléfono:</span> <strong>${employee.phone || 'N/A'}</strong></p>
                <p><span>Horario:</span> <strong>${getScheduleText(employee.schedule)}</strong></p>
                <p><span>Horas/día:</span> <strong>${employee.workHours}h</strong></p>
                <p><span>Salario:</span> <strong>S/ ${employee.salary.toFixed(2)}</strong></p>
            </div>
            <div class="employee-actions">
                <button class="btn-edit-employee" onclick="editEmployee(${employee.id})">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn-delete-employee" onclick="deleteEmployee(${employee.id})">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        </div>
    `).join('');
}

function getScheduleText(schedule) {
    const schedules = {
        morning: 'Mañana',
        afternoon: 'Tarde',
        night: 'Noche',
        full: 'Tiempo Completo'
    };
    return schedules[schedule] || schedule;
}

function openEmployeeModal(employeeId = null) {
    const modal = document.getElementById('employeeModal');
    const form = document.getElementById('employeeForm');
    
    form.reset();
    
    if (employeeId) {
        const employee = employees.find(e => e.id === employeeId);
        if (employee) {
            document.getElementById('employeeModalTitle').textContent = 'Editar Empleado';
            document.getElementById('employeeId').value = employee.id;
            document.getElementById('employeeName').value = employee.name;
            document.getElementById('employeeDNI').value = employee.dni;
            document.getElementById('employeePosition').value = employee.position;
            document.getElementById('employeePhone').value = employee.phone || '';
            document.getElementById('employeeEmail').value = employee.email || '';
            document.getElementById('employeeStartDate').value = employee.startDate;
            document.getElementById('employeeSalary').value = employee.salary;
            document.getElementById('employeeSchedule').value = employee.schedule;
            document.getElementById('employeeWorkHours').value = employee.workHours;
        }
    } else {
        document.getElementById('employeeModalTitle').textContent = 'Nuevo Empleado';
        document.getElementById('employeeStartDate').value = new Date().toISOString().split('T')[0];
    }
    
    modal.classList.add('active');
}

function closeEmployeeModal() {
    document.getElementById('employeeModal').classList.remove('active');
}

function editEmployee(employeeId) {
    openEmployeeModal(employeeId);
}

function deleteEmployee(employeeId) {
    if (confirm('¿Estás seguro de que deseas eliminar este empleado?')) {
        employees = employees.filter(e => e.id !== employeeId);
        saveEmployees();
        renderEmployees();
        updateDashboardStats();
        showNotification('Empleado eliminado correctamente', 'success');
    }
}

// ===================================
// ATTENDANCE MANAGEMENT
// ===================================
function renderAttendance() {
    const tbody = document.getElementById('attendanceTableBody');
    
    if (attendanceRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: #666;">No hay registros de asistencia</td></tr>';
        return;
    }
    
    const sortedRecords = [...attendanceRecords].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    tbody.innerHTML = sortedRecords.map(record => {
        const employee = employees.find(e => e.id === record.employeeId);
        return `
            <tr>
                <td>${employee ? employee.name : 'Desconocido'}</td>
                <td>${new Date(record.date).toLocaleDateString()}</td>
                <td>${record.checkIn}</td>
                <td>${record.checkOut || '-'}</td>
                <td>${record.breakMinutes || 0}</td>
                <td>${record.totalHours.toFixed(2)}h</td>
                <td><span class="status-badge status-present">Presente</span></td>
                <td>
                    <button class="action-btn delete" onclick="deleteAttendance('${record.id}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function openAttendanceModal() {
    const modal = document.getElementById('attendanceModal');
    const form = document.getElementById('attendanceForm');
    
    form.reset();
    document.getElementById('attendanceFormDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('attendanceSummary').style.display = 'none';
    
    modal.classList.add('active');
}

function closeAttendanceModal() {
    document.getElementById('attendanceModal').classList.remove('active');
}

function filterAttendance() {
    const date = document.getElementById('attendanceDate').value;
    const employeeId = document.getElementById('attendanceEmployee').value;
    
    let filtered = attendanceRecords;
    
    if (date) {
        filtered = filtered.filter(r => r.date === date);
    }
    
    if (employeeId && employeeId !== 'all') {
        filtered = filtered.filter(r => r.employeeId === parseInt(employeeId));
    }
    
    // Render filtered results
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = filtered.map(record => {
        const employee = employees.find(e => e.id === record.employeeId);
        return `
            <tr>
                <td>${employee ? employee.name : 'Desconocido'}</td>
                <td>${new Date(record.date).toLocaleDateString()}</td>
                <td>${record.checkIn}</td>
                <td>${record.checkOut || '-'}</td>
                <td>${record.breakMinutes || 0}</td>
                <td>${record.totalHours.toFixed(2)}h</td>
                <td><span class="status-badge status-present">Presente</span></td>
                <td>
                    <button class="action-btn delete" onclick="deleteAttendance('${record.id}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteAttendance(recordId) {
    if (confirm('¿Estás seguro de que deseas eliminar este registro?')) {
        attendanceRecords = attendanceRecords.filter(r => r.id !== recordId);
        saveAttendance();
        renderAttendance();
        showNotification('Registro eliminado correctamente', 'success');
    }
}

function calculateAttendanceHours() {
    const checkIn = document.getElementById('attendanceCheckIn').value;
    const checkOut = document.getElementById('attendanceCheckOut').value;
    const breakMinutes = parseInt(document.getElementById('attendanceBreak').value) || 0;
    
    if (checkIn && checkOut) {
        const start = new Date(`2000-01-01 ${checkIn}`);
        const end = new Date(`2000-01-01 ${checkOut}`);
        
        const totalMinutes = (end - start) / 60000;
        const totalHours = totalMinutes / 60;
        const workHours = totalHours - (breakMinutes / 60);
        
        document.getElementById('totalHours').textContent = totalHours.toFixed(2);
        document.getElementById('workHours').textContent = workHours.toFixed(2);
        document.getElementById('attendanceSummary').style.display = 'block';
        
        return { totalHours, workHours };
    }
    
    return null;
}

// ===================================
// FORMS INITIALIZATION
// ===================================
function initializeForms() {
    // Employee Form
    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', handleEmployeeSubmit);
    }
    
    // Attendance Form
    const attendanceForm = document.getElementById('attendanceForm');
    if (attendanceForm) {
        attendanceForm.addEventListener('submit', handleAttendanceSubmit);
        
        // Calculate hours on input change
        document.getElementById('attendanceCheckIn').addEventListener('change', calculateAttendanceHours);
        document.getElementById('attendanceCheckOut').addEventListener('change', calculateAttendanceHours);
        document.getElementById('attendanceBreak').addEventListener('input', calculateAttendanceHours);
    }
    
    // Work Schedule Form
    const workScheduleForm = document.getElementById('workScheduleForm');
    if (workScheduleForm) {
        workScheduleForm.addEventListener('submit', handleWorkScheduleSubmit);
    }
    
    // WhatsApp Settings Form
    const whatsappForm = document.getElementById('whatsappSettingsForm');
    if (whatsappForm) {
        whatsappForm.addEventListener('submit', handleWhatsappSubmit);
    }
    
    // Password Change Form
    const passwordForm = document.getElementById('passwordChangeForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', handlePasswordChange);
    }
}

function handleEmployeeSubmit(e) {
    e.preventDefault();
    
    const employeeId = document.getElementById('employeeId').value;
    const employeeData = {
        name: document.getElementById('employeeName').value,
        dni: document.getElementById('employeeDNI').value,
        position: document.getElementById('employeePosition').value,
        phone: document.getElementById('employeePhone').value,
        email: document.getElementById('employeeEmail').value,
        startDate: document.getElementById('employeeStartDate').value,
        salary: parseFloat(document.getElementById('employeeSalary').value),
        schedule: document.getElementById('employeeSchedule').value,
        workHours: parseFloat(document.getElementById('employeeWorkHours').value),
        status: 'active'
    };
    
    if (employeeId) {
        // Update existing employee
        const index = employees.findIndex(e => e.id === parseInt(employeeId));
        if (index !== -1) {
            employees[index] = { ...employees[index], ...employeeData };
            showNotification('Empleado actualizado correctamente', 'success');
        }
    } else {
        // Add new employee
        employeeData.id = Date.now();
        employees.push(employeeData);
        showNotification('Empleado agregado correctamente', 'success');
    }
    
    saveEmployees();
    renderEmployees();
    populateEmployeeSelects();
    closeEmployeeModal();
    updateDashboardStats();
}

function handleAttendanceSubmit(e) {
    e.preventDefault();
    
    const employeeId = parseInt(document.getElementById('attendanceEmployeeSelect').value);
    const date = document.getElementById('attendanceFormDate').value;
    const checkIn = document.getElementById('attendanceCheckIn').value;
    const checkOut = document.getElementById('attendanceCheckOut').value;
    const breakMinutes = parseInt(document.getElementById('attendanceBreak').value) || 0;
    const notes = document.getElementById('attendanceNotes').value;
    
    const hours = calculateAttendanceHours();
    
    if (!hours) {
        showNotification('Por favor ingresa la hora de entrada y salida', 'error');
        return;
    }
    
    const record = {
        id: Date.now().toString(),
        employeeId: employeeId,
        date: date,
        checkIn: checkIn,
        checkOut: checkOut,
        breakMinutes: breakMinutes,
        totalHours: hours.workHours,
        notes: notes
    };
    
    attendanceRecords.push(record);
    saveAttendance();
    renderAttendance();
    renderPresentEmployees();
    closeAttendanceModal();
    showNotification('Asistencia registrada correctamente', 'success');
}

function handleWorkScheduleSubmit(e) {
    e.preventDefault();
    
    settings.workStartTime = document.getElementById('workStartTime').value;
    settings.workEndTime = document.getElementById('workEndTime').value;
    settings.breakDuration = parseInt(document.getElementById('breakDuration').value);
    settings.dailyWorkHours = parseFloat(document.getElementById('dailyWorkHours').value);
    
    saveSettings();
    showNotification('Configuración guardada correctamente', 'success');
}

function handleWhatsappSubmit(e) {
    e.preventDefault();
    
    settings.businessWhatsapp = document.getElementById('businessWhatsapp').value;
    saveSettings();
    showNotification('Número de WhatsApp actualizado correctamente', 'success');
}

function handlePasswordChange(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    const savedPassword = localStorage.getItem('admin_password') || DEFAULT_PASSWORD;
    
    if (currentPassword !== savedPassword) {
        showNotification('La contraseña actual es incorrecta', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showNotification('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showNotification('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    localStorage.setItem('admin_password', newPassword);
    showNotification('Contraseña cambiada correctamente', 'success');
    document.getElementById('passwordChangeForm').reset();
}

function loadSettings() {
    document.getElementById('workStartTime').value = settings.workStartTime;
    document.getElementById('workEndTime').value = settings.workEndTime;
    document.getElementById('breakDuration').value = settings.breakDuration;
    document.getElementById('dailyWorkHours').value = settings.dailyWorkHours;
    document.getElementById('businessWhatsapp').value = settings.businessWhatsapp;
}

function populateEmployeeSelects() {
    const selects = [
        document.getElementById('attendanceEmployee'),
        document.getElementById('attendanceEmployeeSelect')
    ];
    
    selects.forEach(select => {
        if (select) {
            const currentValue = select.value;
            const options = employees.map(e => 
                `<option value="${e.id}">${e.name} - ${e.position}</option>`
            ).join('');
            
            if (select.id === 'attendanceEmployee') {
                select.innerHTML = '<option value="all">Todos los Empleados</option>' + options;
            } else {
                select.innerHTML = '<option value="">Seleccionar empleado...</option>' + options;
            }
            
            select.value = currentValue;
        }
    });
}

// ===================================
// REPORTS
// ===================================
function generateMonthlyReport() {
    const month = parseInt(document.getElementById('reportMonth').value
        );
    const year = parseInt(document.getElementById('reportYear').value);
    
    // Filter attendance records for the selected month
    const monthRecords = attendanceRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getMonth() === month && recordDate.getFullYear() === year;
    });
    
    if (monthRecords.length === 0) {
        showNotification('No hay registros de asistencia para el mes seleccionado', 'error');
        return;
    }
    
    // Generate report data
    const employeeStats = {};
    
    employees.forEach(emp => {
        employeeStats[emp.id] = {
            name: emp.name,
            position: emp.position,
            totalDays: 0,
            totalHours: 0,
            expectedHours: emp.workHours * getDaysInMonth(month, year)
        };
    });
    
    monthRecords.forEach(record => {
        if (employeeStats[record.employeeId]) {
            employeeStats[record.employeeId].totalDays++;
            employeeStats[record.employeeId].totalHours += record.totalHours;
        }
    });
    
    // Create report HTML
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    let reportHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px;">
            <h2 style="color: var(--primary-color); text-align: center; margin-bottom: 2rem;">
                Reporte de Asistencia - ${monthNames[month]} ${year}
            </h2>
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Empleado</th>
                        <th>Cargo</th>
                        <th>Días Trabajados</th>
                        <th>Horas Totales</th>
                        <th>Horas Esperadas</th>
                        <th>Cumplimiento</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    Object.values(employeeStats).forEach(stat => {
        const compliance = ((stat.totalHours / stat.expectedHours) * 100).toFixed(1);
        const complianceColor = compliance >= 90 ? '#28a745' : compliance >= 75 ? '#ffc107' : '#dc3545';
        
        reportHTML += `
            <tr>
                <td>${stat.name}</td>
                <td>${stat.position}</td>
                <td>${stat.totalDays}</td>
                <td>${stat.totalHours.toFixed(2)}h</td>
                <td>${stat.expectedHours.toFixed(2)}h</td>
                <td style="color: ${complianceColor}; font-weight: 700;">${compliance}%</td>
            </tr>
        `;
    });
    
    reportHTML += `
                </tbody>
            </table>
            <div style="margin-top: 2rem; text-align: center;">
                <button class="btn btn-primary" onclick="printReport()">
                    <i class="fas fa-print"></i> Imprimir Reporte
                </button>
                <button class="btn btn-secondary" onclick="downloadReportPDF()">
                    <i class="fas fa-file-pdf"></i> Descargar PDF
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('reportPreview').innerHTML = reportHTML;
    showNotification('Reporte generado correctamente', 'success');
}

function generateSalesReport() {
    const startDate = document.getElementById('salesStartDate').value;
    const endDate = document.getElementById('salesEndDate').value;
    
    if (!startDate || !endDate) {
        showNotification('Por favor selecciona ambas fechas', 'error');
        return;
    }
    
    const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.date).toISOString().split('T')[0];
        return orderDate >= startDate && orderDate <= endDate;
    });
    
    if (filteredOrders.length === 0) {
        showNotification('No hay pedidos en el rango de fechas seleccionado', 'error');
        return;
    }
    
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredOrders.length;
    const averageOrder = totalRevenue / totalOrders;
    
    let reportHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px;">
            <h2 style="color: var(--primary-color); text-align: center; margin-bottom: 2rem;">
                Reporte de Ventas
            </h2>
            <p style="text-align: center; color: #666; margin-bottom: 2rem;">
                Del ${new Date(startDate).toLocaleDateString()} al ${new Date(endDate).toLocaleDateString()}
            </p>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; margin-bottom: 2rem;">
                <div style="background: var(--bg-cream); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <h3 style="color: var(--primary-color); font-size: 2rem; margin-bottom: 0.5rem;">
                        ${totalOrders}
                    </h3>
                    <p style="color: #666;">Pedidos Totales</p>
                </div>
                <div style="background: var(--bg-cream); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <h3 style="color: var(--primary-color); font-size: 2rem; margin-bottom: 0.5rem;">
                        S/ ${totalRevenue.toFixed(2)}
                    </h3>
                    <p style="color: #666;">Ingresos Totales</p>
                </div>
                <div style="background: var(--bg-cream); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <h3 style="color: var(--primary-color); font-size: 2rem; margin-bottom: 0.5rem;">
                        S/ ${averageOrder.toFixed(2)}
                    </h3>
                    <p style="color: #666;">Ticket Promedio</p>
                </div>
            </div>
            
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    filteredOrders.forEach(order => {
        reportHTML += `
            <tr>
                <td>${new Date(order.date).toLocaleDateString()}</td>
                <td>${order.customer.name}</td>
                <td>${order.items.length}</td>
                <td>S/ ${order.total.toFixed(2)}</td>
                <td><span class="status-badge status-${order.status}">${getStatusText(order.status)}</span></td>
            </tr>
        `;
    });
    
    reportHTML += `
                </tbody>
            </table>
            <div style="margin-top: 2rem; text-align: center;">
                <button class="btn btn-primary" onclick="downloadSalesExcel()">
                    <i class="fas fa-file-excel"></i> Descargar Excel
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('reportPreview').innerHTML = reportHTML;
    showNotification('Reporte de ventas generado correctamente', 'success');
}

function generateEmployeeReport() {
    const type = document.getElementById('employeeReportType').value;
    
    let filteredEmployees = employees;
    if (type === 'active') {
        filteredEmployees = employees.filter(e => e.status === 'active');
    } else if (type === 'inactive') {
        filteredEmployees = employees.filter(e => e.status === 'inactive');
    }
    
    if (filteredEmployees.length === 0) {
        showNotification('No hay empleados que coincidan con el filtro', 'error');
        return;
    }
    
    let reportHTML = `
        <div style="background: white; padding: 2rem; border-radius: 15px;">
            <h2 style="color: var(--primary-color); text-align: center; margin-bottom: 2rem;">
                Reporte de Empleados - ${type === 'all' ? 'Todos' : type === 'active' ? 'Activos' : 'Inactivos'}
            </h2>
            
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>DNI</th>
                        <th>Cargo</th>
                        <th>Teléfono</th>
                        <th>Fecha Ingreso</th>
                        <th>Salario</th>
                        <th>Horario</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    filteredEmployees.forEach(emp => {
        reportHTML += `
            <tr>
                <td>${emp.name}</td>
                <td>${emp.dni}</td>
                <td>${emp.position}</td>
                <td>${emp.phone || 'N/A'}</td>
                <td>${new Date(emp.startDate).toLocaleDateString()}</td>
                <td>S/ ${emp.salary.toFixed(2)}</td>
                <td>${getScheduleText(emp.schedule)}</td>
            </tr>
        `;
    });
    
    reportHTML += `
                </tbody>
            </table>
            <div style="margin-top: 2rem; text-align: center;">
                <button class="btn btn-primary" onclick="downloadEmployeeCSV()">
                    <i class="fas fa-file-csv"></i> Descargar CSV
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('reportPreview').innerHTML = reportHTML;
    showNotification('Reporte de empleados generado correctamente', 'success');
}

function printReport() {
    window.print();
}

function downloadReportPDF() {
    showNotification('Función de descarga PDF en desarrollo. Por ahora usa la opción de imprimir.', 'info');
}

function downloadSalesExcel() {
    const startDate = document.getElementById('salesStartDate').value;
    const endDate = document.getElementById('salesEndDate').value;
    
    const filteredOrders = orders.filter(order => {
        const orderDate = new Date(order.date).toISOString().split('T')[0];
        return orderDate >= startDate && orderDate <= endDate;
    });
    
    // Create CSV content
    let csvContent = 'Fecha,Cliente,Teléfono,Dirección,Items,Total,Estado\n';
    
    filteredOrders.forEach(order => {
        const items = order.items.map(i => `${i.quantity}x ${i.name}`).join('; ');
        csvContent += `${new Date(order.date).toLocaleDateString()},${order.customer.name},${order.customer.phone},${order.customer.address},"${items}",${order.total},${getStatusText(order.status)}\n`;
    });
    
    // Download CSV
    downloadCSV(csvContent, `ventas_${startDate}_${endDate}.csv`);
    showNotification('Archivo Excel descargado correctamente', 'success');
}

function downloadEmployeeCSV() {
    const type = document.getElementById('employeeReportType').value;
    
    let filteredEmployees = employees;
    if (type === 'active') {
        filteredEmployees = employees.filter(e => e.status === 'active');
    } else if (type === 'inactive') {
        filteredEmployees = employees.filter(e => e.status === 'inactive');
    }
    
    // Create CSV content
    let csvContent = 'Nombre,DNI,Cargo,Teléfono,Email,Fecha Ingreso,Salario,Horario,Horas/día\n';
    
    filteredEmployees.forEach(emp => {
        csvContent += `${emp.name},${emp.dni},${emp.position},${emp.phone || ''},${emp.email || ''},${emp.startDate},${emp.salary},${getScheduleText(emp.schedule)},${emp.workHours}\n`;
    });
    
    // Download CSV
    downloadCSV(csvContent, `empleados_${new Date().toISOString().split('T')[0]}.csv`);
    showNotification('Archivo CSV descargado correctamente', 'success');
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (navigator.msSaveBlob) {
        navigator.msSaveBlob(blob, filename);
    } else {
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// ===================================
// UTILITY FUNCTIONS
// ===================================
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    
    const dateTimeElement = document.getElementById('currentDateTime');
    if (dateTimeElement) {
        dateTimeElement.textContent = now.toLocaleDateString('es-PE', options);
    }
}

function getDaysInMonth(month, year) {
    return new Date(year, month + 1, 0).getDate();
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 5px 25px rgba(0,0,0,0.3);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ===================================
// CONSOLE MESSAGE
// ===================================
console.log('%c🔐 Panel de Administración - El Paladar del Inka', 'color: #8B1538; font-size: 18px; font-weight: bold;');
console.log('%cCredenciales por defecto:', 'color: #666; font-size: 14px;');
console.log('%cUsuario: admin | Contraseña: admin123', 'color: #C9A961; font-size: 14px; font-weight: bold;');