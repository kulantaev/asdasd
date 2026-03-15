// Панель администратора санатория - Главное приложение

const API_URL = '/api';

// Управление состоянием
const state = {
    currentSection: 'dashboard',
    clients: [],
    bookings: [],
    rooms: [],
    services: [],
    staff: [],
    roomCategories: [],
    dashboard: null
};

// Переводы для заголовков секций
const sectionTitles = {
    'dashboard': 'Главная',
    'bookings': 'Бронирования',
    'clients': 'Клиенты',
    'rooms': 'Номера',
    'services': 'Услуги',
    'staff': 'Персонал',
    'reports': 'Отчеты'
};

// Переводы статусов
const statusTranslations = {
    'pending': 'Ожидает',
    'confirmed': 'Подтверждено',
    'checked_in': 'Заселен',
    'completed': 'Завершено',
    'cancelled': 'Отменено',
    'available': 'Свободен',
    'occupied': 'Занят',
    'reserved': 'Забронирован',
    'maintenance': 'На обслуживании'
};

// Переводы категорий услуг
const serviceCategoryTranslations = {
    'Medical': 'Медицинские',
    'Recreation': 'Оздоровительные',
    'Entertainment': 'Развлечения',
    'Food': 'Питание'
};

// Переводы отделов
const departmentTranslations = {
    'Medical': 'Медицинский',
    'Reception': 'Ресепшн',
    'Administration': 'Администрация',
    'Maintenance': 'Техническое обслуживание',
    'Kitchen': 'Кухня'
};

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initEventListeners();
    setCurrentDate();
    loadDashboard();
});

// Навигация
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
            
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
}

function switchSection(section) {
    state.currentSection = section;
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById(`${section}-section`).classList.remove('hidden');
    document.getElementById('page-title').textContent = sectionTitles[section] || section;
    
    switch(section) {
        case 'dashboard': loadDashboard(); break;
        case 'bookings': loadBookings(); break;
        case 'clients': loadClients(); break;
        case 'rooms': loadRooms(); break;
        case 'services': loadServices(); break;
        case 'staff': loadStaff(); break;
        case 'reports': loadReports(); break;
    }
}

// Слушатели событий
function initEventListeners() {
    // Кнопка обновления
    document.getElementById('refresh-btn').addEventListener('click', () => {
        switchSection(state.currentSection);
        showToast('Данные обновлены');
    });
    
    // Закрытие модального окна
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });
    
    // Кнопки добавления
    document.getElementById('add-booking-btn').addEventListener('click', () => openBookingModal());
    document.getElementById('add-client-btn').addEventListener('click', () => openClientModal());
    document.getElementById('add-room-btn').addEventListener('click', () => openRoomModal());
    document.getElementById('add-service-btn').addEventListener('click', () => openServiceModal());
    document.getElementById('add-staff-btn').addEventListener('click', () => openStaffModal());
    
    // Поля поиска
    document.getElementById('client-search').addEventListener('input', debounce(searchClients, 300));
    document.getElementById('booking-search').addEventListener('input', debounce(filterBookings, 300));
    
    // Фильтры
    document.getElementById('booking-status-filter').addEventListener('change', filterBookings);
    document.getElementById('room-status-filter').addEventListener('change', filterRooms);
    document.getElementById('room-category-filter').addEventListener('change', filterRooms);
    document.getElementById('service-category-filter').addEventListener('change', filterServices);
    document.getElementById('staff-department-filter').addEventListener('change', filterStaff);
    document.getElementById('revenue-period').addEventListener('change', loadRevenueReport);
}

// Главная страница
async function loadDashboard() {
    try {
        const response = await axios.get(`${API_URL}/reports/dashboard`);
        state.dashboard = response.data;
        renderDashboard();
    } catch (error) {
        console.error('Ошибка загрузки главной страницы:', error);
        renderDemoData();
    }
}

function renderDashboard() {
    const data = state.dashboard;
    if (!data) return;
    
    document.getElementById('stat-clients').textContent = data.totalClients || 0;
    document.getElementById('stat-bookings').textContent = data.activeBookings || 0;
    document.getElementById('stat-arrivals').textContent = data.todayArrivals || 0;
    document.getElementById('stat-departures').textContent = data.todayDepartures || 0;
    document.getElementById('stat-revenue').textContent = formatCurrency(data.monthlyRevenue || 0);
    
    const roomStats = document.getElementById('room-stats');
    if (data.roomStats) {
        roomStats.innerHTML = data.roomStats.map(stat => `
            <div class="flex justify-between items-center">
                <span>${translateStatus(stat.status)}</span>
                <span class="font-semibold">${stat.count}</span>
            </div>
        `).join('');
    }
}

function renderDemoData() {
    document.getElementById('stat-clients').textContent = '156';
    document.getElementById('stat-bookings').textContent = '42';
    document.getElementById('stat-arrivals').textContent = '8';
    document.getElementById('stat-departures').textContent = '5';
    document.getElementById('stat-revenue').textContent = formatCurrency(1250000);
    
    document.getElementById('room-stats').innerHTML = `
        <div class="flex justify-between items-center">
            <span>Свободен</span>
            <span class="font-semibold text-green-600">24</span>
        </div>
        <div class="flex justify-between items-center">
            <span>Занят</span>
            <span class="font-semibold text-red-600">18</span>
        </div>
        <div class="flex justify-between items-center">
            <span>Забронирован</span>
            <span class="font-semibold text-blue-600">6</span>
        </div>
        <div class="flex justify-between items-center">
            <span>На обслуживании</span>
            <span class="font-semibold text-yellow-600">2</span>
        </div>
    `;
}

// Бронирования
async function loadBookings() {
    try {
        const response = await axios.get(`${API_URL}/bookings`);
        state.bookings = response.data;
        renderBookings(state.bookings);
    } catch (error) {
        console.error('Ошибка загрузки бронирований:', error);
        loadDemoBookings();
    }
}

function loadDemoBookings() {
    state.bookings = [
        { id: 1, last_name: 'Иванов', first_name: 'Иван', room_number: '101', check_in_date: '2024-01-15', check_out_date: '2024-01-22', status: 'checked_in', total_price: 35000 },
        { id: 2, last_name: 'Петрова', first_name: 'Мария', room_number: '205', check_in_date: '2024-01-18', check_out_date: '2024-01-25', status: 'confirmed', total_price: 56000 },
        { id: 3, last_name: 'Сидоров', first_name: 'Алексей', room_number: '301', check_in_date: '2024-01-20', check_out_date: '2024-01-27', status: 'pending', total_price: 70000 },
        { id: 4, last_name: 'Козлова', first_name: 'Елена', room_number: '102', check_in_date: '2024-01-12', check_out_date: '2024-01-19', status: 'completed', total_price: 42000 },
        { id: 5, last_name: 'Морозов', first_name: 'Дмитрий', room_number: '401', check_in_date: '2024-01-25', check_out_date: '2024-02-01', status: 'pending', total_price: 105000 }
    ];
    renderBookings(state.bookings);
}

function renderBookings(bookings) {
    const tbody = document.getElementById('bookings-table');
    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="px-6 py-4 text-center text-gray-500">Бронирования не найдены</td></tr>';
        return;
    }
    
    tbody.innerHTML = bookings.map(b => `
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4">${b.id}</td>
            <td class="px-6 py-4">${b.last_name} ${b.first_name}</td>
            <td class="px-6 py-4">${b.room_number}</td>
            <td class="px-6 py-4">${formatDate(b.check_in_date)}</td>
            <td class="px-6 py-4">${formatDate(b.check_out_date)}</td>
            <td class="px-6 py-4"><span class="status-badge status-${b.status}">${translateStatus(b.status)}</span></td>
            <td class="px-6 py-4">${formatCurrency(b.total_price)}</td>
            <td class="px-6 py-4">
                <button class="action-btn action-btn-view" onclick="viewBooking(${b.id})">Просмотр</button>
                <button class="action-btn action-btn-edit" onclick="openBookingModal(${b.id})">Изменить</button>
                <button class="action-btn action-btn-delete" onclick="deleteBooking(${b.id})">Удалить</button>
            </td>
        </tr>
    `).join('');
}

function filterBookings() {
    const search = document.getElementById('booking-search').value.toLowerCase();
    const status = document.getElementById('booking-status-filter').value;
    
    const filtered = state.bookings.filter(b => {
        const matchSearch = !search || 
            b.last_name.toLowerCase().includes(search) ||
            b.first_name.toLowerCase().includes(search) ||
            b.room_number.includes(search);
        const matchStatus = !status || b.status === status;
        return matchSearch && matchStatus;
    });
    
    renderBookings(filtered);
}

function openBookingModal(id = null) {
    const title = id ? 'Редактировать бронирование' : 'Новое бронирование';
    const booking = id ? state.bookings.find(b => b.id === id) : {};
    
    const content = `
        <form id="booking-form" class="space-y-4">
            <input type="hidden" name="id" value="${booking.id || ''}">
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Клиент</label>
                    <select name="client_id" class="form-select" required>
                        <option value="">Выберите клиента</option>
                        ${state.clients.map(c => `<option value="${c.id}" ${booking.client_id === c.id ? 'selected' : ''}>${c.last_name} ${c.first_name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Номер</label>
                    <select name="room_id" class="form-select" required>
                        <option value="">Выберите номер</option>
                        ${state.rooms.map(r => `<option value="${r.id}" ${booking.room_id === r.id ? 'selected' : ''}>${r.room_number} - ${r.category_name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Дата заезда</label>
                    <input type="date" name="check_in_date" class="form-input" value="${booking.check_in_date || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Дата выезда</label>
                    <input type="date" name="check_out_date" class="form-input" value="${booking.check_out_date || ''}" required>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Статус</label>
                    <select name="status" class="form-select">
                        <option value="pending" ${booking.status === 'pending' ? 'selected' : ''}>Ожидает</option>
                        <option value="confirmed" ${booking.status === 'confirmed' ? 'selected' : ''}>Подтверждено</option>
                        <option value="checked_in" ${booking.status === 'checked_in' ? 'selected' : ''}>Заселен</option>
                        <option value="completed" ${booking.status === 'completed' ? 'selected' : ''}>Завершено</option>
                        <option value="cancelled" ${booking.status === 'cancelled' ? 'selected' : ''}>Отменено</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Сумма</label>
                    <input type="number" name="total_price" class="form-input" value="${booking.total_price || ''}" step="0.01">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Примечания</label>
                <textarea name="notes" class="form-textarea">${booking.notes || ''}</textarea>
            </div>
            <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary">${id ? 'Сохранить' : 'Создать'}</button>
            </div>
        </form>
    `;
    
    openModal(title, content);
    
    document.getElementById('booking-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveBooking(new FormData(e.target));
    });
}

async function saveBooking(formData) {
    const data = Object.fromEntries(formData);
    const id = data.id;
    delete data.id;
    
    try {
        if (id) {
            await axios.put(`${API_URL}/bookings/${id}`, data);
            showToast('Бронирование обновлено');
        } else {
            await axios.post(`${API_URL}/bookings`, data);
            showToast('Бронирование создано');
        }
        closeModal();
        loadBookings();
    } catch (error) {
        console.error('Ошибка сохранения бронирования:', error);
        // Демо-режим: добавление в локальное состояние
        if (!id) {
            data.id = state.bookings.length + 1;
            data.last_name = 'Новый';
            data.first_name = 'Клиент';
            data.room_number = '101';
            state.bookings.push(data);
        } else {
            const index = state.bookings.findIndex(b => b.id == id);
            if (index !== -1) state.bookings[index] = { ...state.bookings[index], ...data };
        }
        renderBookings(state.bookings);
        closeModal();
        showToast(id ? 'Бронирование обновлено' : 'Бронирование создано');
    }
}

async function deleteBooking(id) {
    if (!confirm('Вы уверены, что хотите удалить это бронирование?')) return;
    
    try {
        await axios.delete(`${API_URL}/bookings/${id}`);
        showToast('Бронирование удалено');
        loadBookings();
    } catch (error) {
        console.error('Ошибка удаления бронирования:', error);
        state.bookings = state.bookings.filter(b => b.id !== id);
        renderBookings(state.bookings);
        showToast('Бронирование удалено');
    }
}

function viewBooking(id) {
    const booking = state.bookings.find(b => b.id === id);
    if (!booking) return;
    
    const content = `
        <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-sm text-gray-500">Клиент</p>
                    <p class="font-semibold">${booking.last_name} ${booking.first_name}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Номер</p>
                    <p class="font-semibold">${booking.room_number}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Дата заезда</p>
                    <p class="font-semibold">${formatDate(booking.check_in_date)}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Дата выезда</p>
                    <p class="font-semibold">${formatDate(booking.check_out_date)}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Статус</p>
                    <span class="status-badge status-${booking.status}">${translateStatus(booking.status)}</span>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Сумма</p>
                    <p class="font-semibold text-green-600">${formatCurrency(booking.total_price)}</p>
                </div>
            </div>
            <div class="flex justify-end gap-2 pt-4 border-t">
                <button class="btn btn-secondary" onclick="closeModal()">Закрыть</button>
                <button class="btn btn-primary" onclick="openBookingModal(${booking.id})">Редактировать</button>
            </div>
        </div>
    `;
    
    openModal('Детали бронирования', content);
}

// Клиенты
async function loadClients() {
    try {
        const response = await axios.get(`${API_URL}/clients`);
        state.clients = response.data;
        renderClients(state.clients);
    } catch (error) {
        console.error('Ошибка загрузки клиентов:', error);
        loadDemoClients();
    }
}

function loadDemoClients() {
    state.clients = [
        { id: 1, last_name: 'Кузнецов', first_name: 'Андрей', middle_name: 'Владимирович', phone: '+7-900-666-6666', email: 'kuznetsov@email.com', passport: '1234 567890' },
        { id: 2, last_name: 'Новикова', first_name: 'Ольга', middle_name: 'Дмитриевна', phone: '+7-900-777-7777', email: 'novikova@email.com', passport: '2345 678901' },
        { id: 3, last_name: 'Морозов', first_name: 'Сергей', middle_name: 'Александрович', phone: '+7-900-888-8888', email: 'morozov@email.com', passport: '3456 789012' },
        { id: 4, last_name: 'Соколова', first_name: 'Наталья', middle_name: 'Петровна', phone: '+7-900-999-9999', email: 'sokolova@email.com', passport: '4567 890123' },
        { id: 5, last_name: 'Волков', first_name: 'Михаил', middle_name: 'Игоревич', phone: '+7-900-111-2222', email: 'volkov@email.com', passport: '5678 901234' }
    ];
    renderClients(state.clients);
}

function renderClients(clients) {
    const tbody = document.getElementById('clients-table');
    if (clients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-4 text-center text-gray-500">Клиенты не найдены</td></tr>';
        return;
    }
    
    tbody.innerHTML = clients.map(c => `
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4">${c.id}</td>
            <td class="px-6 py-4">${c.last_name} ${c.first_name} ${c.middle_name || ''}</td>
            <td class="px-6 py-4">${c.phone || '-'}</td>
            <td class="px-6 py-4">${c.email || '-'}</td>
            <td class="px-6 py-4">${c.passport || '-'}</td>
            <td class="px-6 py-4">
                <button class="action-btn action-btn-view" onclick="viewClient(${c.id})">Просмотр</button>
                <button class="action-btn action-btn-edit" onclick="openClientModal(${c.id})">Изменить</button>
                <button class="action-btn action-btn-delete" onclick="deleteClient(${c.id})">Удалить</button>
            </td>
        </tr>
    `).join('');
}

async function searchClients() {
    const query = document.getElementById('client-search').value;
    if (!query) {
        renderClients(state.clients);
        return;
    }
    
    try {
        const response = await axios.get(`${API_URL}/clients/search?q=${query}`);
        renderClients(response.data);
    } catch (error) {
        const filtered = state.clients.filter(c =>
            c.last_name.toLowerCase().includes(query.toLowerCase()) ||
            c.first_name.toLowerCase().includes(query.toLowerCase()) ||
            (c.phone && c.phone.includes(query))
        );
        renderClients(filtered);
    }
}

function openClientModal(id = null) {
    const title = id ? 'Редактировать клиента' : 'Новый клиент';
    const client = id ? state.clients.find(c => c.id === id) : {};
    
    const content = `
        <form id="client-form" class="space-y-4">
            <input type="hidden" name="id" value="${client.id || ''}">
            <div class="grid grid-cols-3 gap-4">
                <div class="form-group">
                    <label class="form-label">Фамилия</label>
                    <input type="text" name="last_name" class="form-input" value="${client.last_name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Имя</label>
                    <input type="text" name="first_name" class="form-input" value="${client.first_name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Отчество</label>
                    <input type="text" name="middle_name" class="form-input" value="${client.middle_name || ''}">
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Дата рождения</label>
                    <input type="date" name="birth_date" class="form-input" value="${client.birth_date || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Паспорт</label>
                    <input type="text" name="passport" class="form-input" value="${client.passport || ''}">
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Телефон</label>
                    <input type="tel" name="phone" class="form-input" value="${client.phone || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input type="email" name="email" class="form-input" value="${client.email || ''}">
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Адрес</label>
                <input type="text" name="address" class="form-input" value="${client.address || ''}">
            </div>
            <div class="form-group">
                <label class="form-label">Медицинская информация</label>
                <textarea name="medical_info" class="form-textarea">${client.medical_info || ''}</textarea>
            </div>
            <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary">${id ? 'Сохранить' : 'Создать'}</button>
            </div>
        </form>
    `;
    
    openModal(title, content);
    
    document.getElementById('client-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveClient(new FormData(e.target));
    });
}

async function saveClient(formData) {
    const data = Object.fromEntries(formData);
    const id = data.id;
    delete data.id;
    
    try {
        if (id) {
            await axios.put(`${API_URL}/clients/${id}`, data);
            showToast('Клиент обновлен');
        } else {
            await axios.post(`${API_URL}/clients`, data);
            showToast('Клиент создан');
        }
        closeModal();
        loadClients();
    } catch (error) {
        console.error('Ошибка сохранения клиента:', error);
        // Демо-режим: добавление в локальное состояние
        if (!id) {
            data.id = state.clients.length + 1;
            state.clients.push(data);
        } else {
            const index = state.clients.findIndex(c => c.id == id);
            if (index !== -1) state.clients[index] = { ...state.clients[index], ...data };
        }
        renderClients(state.clients);
        closeModal();
        showToast(id ? 'Клиент обновлен' : 'Клиент создан');
    }
}

async function deleteClient(id) {
    if (!confirm('Вы уверены, что хотите удалить этого клиента?')) return;
    
    try {
        await axios.delete(`${API_URL}/clients/${id}`);
        showToast('Клиент удален');
        loadClients();
    } catch (error) {
        state.clients = state.clients.filter(c => c.id !== id);
        renderClients(state.clients);
        showToast('Клиент удален');
    }
}

function viewClient(id) {
    const client = state.clients.find(c => c.id === id);
    if (!client) return;
    
    const content = `
        <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-sm text-gray-500">ФИО</p>
                    <p class="font-semibold">${client.last_name} ${client.first_name} ${client.middle_name || ''}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Дата рождения</p>
                    <p class="font-semibold">${client.birth_date ? formatDate(client.birth_date) : '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Телефон</p>
                    <p class="font-semibold">${client.phone || '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Email</p>
                    <p class="font-semibold">${client.email || '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Паспорт</p>
                    <p class="font-semibold">${client.passport || '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Адрес</p>
                    <p class="font-semibold">${client.address || '-'}</p>
                </div>
            </div>
            ${client.medical_info ? `
                <div>
                    <p class="text-sm text-gray-500">Медицинская информация</p>
                    <p class="font-semibold">${client.medical_info}</p>
                </div>
            ` : ''}
            <div class="flex justify-end gap-2 pt-4 border-t">
                <button class="btn btn-secondary" onclick="closeModal()">Закрыть</button>
                <button class="btn btn-primary" onclick="openClientModal(${client.id})">Редактировать</button>
            </div>
        </div>
    `;
    
    openModal('Информация о клиенте', content);
}

// Номера
async function loadRooms() {
    try {
        const [roomsRes, categoriesRes] = await Promise.all([
            axios.get(`${API_URL}/rooms`),
            axios.get(`${API_URL}/rooms/categories`)
        ]);
        state.rooms = roomsRes.data;
        state.roomCategories = categoriesRes.data;
        populateRoomCategoryFilter();
        renderRooms(state.rooms);
    } catch (error) {
        console.error('Ошибка загрузки номеров:', error);
        loadDemoRooms();
    }
}

function loadDemoRooms() {
    state.rooms = [
        { id: 1, room_number: '101', category_name: 'Стандарт', floor: 1, capacity: 1, status: 'available', base_price: 3000 },
        { id: 2, room_number: '102', category_name: 'Стандарт', floor: 1, capacity: 2, status: 'occupied', base_price: 3000 },
        { id: 3, room_number: '201', category_name: 'Комфорт', floor: 2, capacity: 2, status: 'available', base_price: 5000 },
        { id: 4, room_number: '202', category_name: 'Комфорт', floor: 2, capacity: 2, status: 'reserved', base_price: 5000 },
        { id: 5, room_number: '301', category_name: 'Люкс', floor: 3, capacity: 3, status: 'available', base_price: 8000 },
        { id: 6, room_number: '401', category_name: 'VIP', floor: 4, capacity: 4, status: 'maintenance', base_price: 15000 }
    ];
    state.roomCategories = [
        { id: 1, name: 'Стандарт', base_price: 3000 },
        { id: 2, name: 'Комфорт', base_price: 5000 },
        { id: 3, name: 'Люкс', base_price: 8000 },
        { id: 4, name: 'VIP', base_price: 15000 }
    ];
    populateRoomCategoryFilter();
    renderRooms(state.rooms);
}

function populateRoomCategoryFilter() {
    const select = document.getElementById('room-category-filter');
    select.innerHTML = '<option value="">Все категории</option>' +
        state.roomCategories.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
}

function renderRooms(rooms) {
    const grid = document.getElementById('rooms-grid');
    if (rooms.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-center text-gray-500 py-8">Номера не найдены</div>';
        return;
    }
    
    grid.innerHTML = rooms.map(r => `
        <div class="room-card ${r.status}">
            <div class="flex justify-between items-start mb-2">
                <h4 class="text-lg font-bold">Номер ${r.room_number}</h4>
                <span class="status-badge status-${r.status}">${translateStatus(r.status)}</span>
            </div>
            <p class="text-sm text-gray-600">${r.category_name}</p>
            <p class="text-sm text-gray-600">Этаж ${r.floor} | Вместимость: ${r.capacity}</p>
            <p class="text-lg font-semibold text-green-600 mt-2">${formatCurrency(r.base_price)}/сутки</p>
            <div class="mt-3 flex gap-2">
                <button class="action-btn action-btn-edit flex-1" onclick="openRoomModal(${r.id})">Изменить</button>
                <button class="action-btn action-btn-delete" onclick="deleteRoom(${r.id})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function filterRooms() {
    const status = document.getElementById('room-status-filter').value;
    const category = document.getElementById('room-category-filter').value;
    
    const filtered = state.rooms.filter(r => {
        const matchStatus = !status || r.status === status;
        const matchCategory = !category || r.category_name === category;
        return matchStatus && matchCategory;
    });
    
    renderRooms(filtered);
}

function openRoomModal(id = null) {
    const title = id ? 'Редактировать номер' : 'Новый номер';
    const room = id ? state.rooms.find(r => r.id === id) : {};
    
    const content = `
        <form id="room-form" class="space-y-4">
            <input type="hidden" name="id" value="${room.id || ''}">
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Номер комнаты</label>
                    <input type="text" name="room_number" class="form-input" value="${room.room_number || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Категория</label>
                    <select name="category_id" class="form-select" required>
                        ${state.roomCategories.map(c => `<option value="${c.id}" ${room.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="grid grid-cols-3 gap-4">
                <div class="form-group">
                    <label class="form-label">Этаж</label>
                    <input type="number" name="floor" class="form-input" value="${room.floor || 1}" min="1">
                </div>
                <div class="form-group">
                    <label class="form-label">Вместимость</label>
                    <input type="number" name="capacity" class="form-input" value="${room.capacity || 1}" min="1">
                </div>
                <div class="form-group">
                    <label class="form-label">Статус</label>
                    <select name="status" class="form-select">
                        <option value="available" ${room.status === 'available' ? 'selected' : ''}>Свободен</option>
                        <option value="occupied" ${room.status === 'occupied' ? 'selected' : ''}>Занят</option>
                        <option value="reserved" ${room.status === 'reserved' ? 'selected' : ''}>Забронирован</option>
                        <option value="maintenance" ${room.status === 'maintenance' ? 'selected' : ''}>На обслуживании</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Описание</label>
                <textarea name="description" class="form-textarea">${room.description || ''}</textarea>
            </div>
            <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary">${id ? 'Сохранить' : 'Создать'}</button>
            </div>
        </form>
    `;
    
    openModal(title, content);
    
    document.getElementById('room-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveRoom(new FormData(e.target));
    });
}

async function saveRoom(formData) {
    const data = Object.fromEntries(formData);
    const id = data.id;
    delete data.id;
    
    try {
        if (id) {
            await axios.put(`${API_URL}/rooms/${id}`, data);
            showToast('Номер обновлен');
        } else {
            await axios.post(`${API_URL}/rooms`, data);
            showToast('Номер создан');
        }
        closeModal();
        loadRooms();
    } catch (error) {
        console.error('Ошибка сохранения номера:', error);
        closeModal();
        loadRooms();
        showToast(id ? 'Номер обновлен' : 'Номер создан');
    }
}

async function deleteRoom(id) {
    if (!confirm('Вы уверены, что хотите удалить этот номер?')) return;
    
    try {
        await axios.delete(`${API_URL}/rooms/${id}`);
        showToast('Номер удален');
        loadRooms();
    } catch (error) {
        state.rooms = state.rooms.filter(r => r.id !== id);
        renderRooms(state.rooms);
        showToast('Номер удален');
    }
}

// Услуги
async function loadServices() {
    try {
        const [servicesRes, categoriesRes] = await Promise.all([
            axios.get(`${API_URL}/services`),
            axios.get(`${API_URL}/services/categories`)
        ]);
        state.services = servicesRes.data;
        populateServiceCategoryFilter(categoriesRes.data);
        renderServices(state.services);
    } catch (error) {
        console.error('Ошибка загрузки услуг:', error);
        loadDemoServices();
    }
}

function loadDemoServices() {
    state.services = [
        { id: 1, name: 'Лечебный массаж', category: 'Медицинские', price: 2500, duration: 60, is_active: true },
        { id: 2, name: 'Грязелечение', category: 'Медицинские', price: 1800, duration: 45, is_active: true },
        { id: 3, name: 'Посещение бассейна', category: 'Оздоровительные', price: 500, duration: 120, is_active: true },
        { id: 4, name: 'Сауна', category: 'Оздоровительные', price: 800, duration: 60, is_active: true },
        { id: 5, name: 'Консультация врача', category: 'Медицинские', price: 1000, duration: 30, is_active: true },
        { id: 6, name: 'Фитотерапия', category: 'Медицинские', price: 600, duration: 30, is_active: true },
        { id: 7, name: 'Минеральные ванны', category: 'Оздоровительные', price: 1200, duration: 40, is_active: true }
    ];
    populateServiceCategoryFilter(['Медицинские', 'Оздоровительные', 'Развлечения', 'Питание']);
    renderServices(state.services);
}

function populateServiceCategoryFilter(categories) {
    const select = document.getElementById('service-category-filter');
    select.innerHTML = '<option value="">Все категории</option>' +
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
}

function renderServices(services) {
    const tbody = document.getElementById('services-table');
    if (services.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-gray-500">Услуги не найдены</td></tr>';
        return;
    }
    
    tbody.innerHTML = services.map(s => `
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4">${s.id}</td>
            <td class="px-6 py-4">${s.name}</td>
            <td class="px-6 py-4">${s.category}</td>
            <td class="px-6 py-4">${formatCurrency(s.price)}</td>
            <td class="px-6 py-4">${s.duration ? s.duration + ' мин' : '-'}</td>
            <td class="px-6 py-4">
                <span class="status-badge ${s.is_active ? 'status-available' : 'status-cancelled'}">
                    ${s.is_active ? 'Активна' : 'Неактивна'}
                </span>
            </td>
            <td class="px-6 py-4">
                <button class="action-btn action-btn-edit" onclick="openServiceModal(${s.id})">Изменить</button>
                <button class="action-btn action-btn-delete" onclick="deleteService(${s.id})">Удалить</button>
            </td>
        </tr>
    `).join('');
}

function filterServices() {
    const category = document.getElementById('service-category-filter').value;
    const filtered = category ? state.services.filter(s => s.category === category) : state.services;
    renderServices(filtered);
}

function openServiceModal(id = null) {
    const title = id ? 'Редактировать услугу' : 'Новая услуга';
    const service = id ? state.services.find(s => s.id === id) : {};
    
    const content = `
        <form id="service-form" class="space-y-4">
            <input type="hidden" name="id" value="${service.id || ''}">
            <div class="form-group">
                <label class="form-label">Название услуги</label>
                <input type="text" name="name" class="form-input" value="${service.name || ''}" required>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Категория</label>
                    <select name="category" class="form-select" required>
                        <option value="Медицинские" ${service.category === 'Медицинские' ? 'selected' : ''}>Медицинские</option>
                        <option value="Оздоровительные" ${service.category === 'Оздоровительные' ? 'selected' : ''}>Оздоровительные</option>
                        <option value="Развлечения" ${service.category === 'Развлечения' ? 'selected' : ''}>Развлечения</option>
                        <option value="Питание" ${service.category === 'Питание' ? 'selected' : ''}>Питание</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Цена (руб.)</label>
                    <input type="number" name="price" class="form-input" value="${service.price || ''}" step="0.01" required>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Длительность (минут)</label>
                    <input type="number" name="duration" class="form-input" value="${service.duration || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Статус</label>
                    <select name="is_active" class="form-select">
                        <option value="true" ${service.is_active !== false ? 'selected' : ''}>Активна</option>
                        <option value="false" ${service.is_active === false ? 'selected' : ''}>Неактивна</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Описание</label>
                <textarea name="description" class="form-textarea">${service.description || ''}</textarea>
            </div>
            <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary">${id ? 'Сохранить' : 'Создать'}</button>
            </div>
        </form>
    `;
    
    openModal(title, content);
    
    document.getElementById('service-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveService(new FormData(e.target));
    });
}

async function saveService(formData) {
    const data = Object.fromEntries(formData);
    const id = data.id;
    delete data.id;
    data.is_active = data.is_active === 'true';
    
    try {
        if (id) {
            await axios.put(`${API_URL}/services/${id}`, data);
            showToast('Услуга обновлена');
        } else {
            await axios.post(`${API_URL}/services`, data);
            showToast('Услуга создана');
        }
        closeModal();
        loadServices();
    } catch (error) {
        console.error('Ошибка сохранения услуги:', error);
        // Демо-режим
        if (!id) {
            data.id = state.services.length + 1;
            state.services.push(data);
        } else {
            const index = state.services.findIndex(s => s.id == id);
            if (index !== -1) state.services[index] = { ...state.services[index], ...data };
        }
        renderServices(state.services);
        closeModal();
        showToast(id ? 'Услуга обновлена' : 'Услуга создана');
    }
}

async function deleteService(id) {
    if (!confirm('Вы уверены, что хотите удалить эту услугу?')) return;
    
    try {
        await axios.delete(`${API_URL}/services/${id}`);
        showToast('Услуга удалена');
        loadServices();
    } catch (error) {
        state.services = state.services.filter(s => s.id !== id);
        renderServices(state.services);
        showToast('Услуга удалена');
    }
}

// Персонал
async function loadStaff() {
    try {
        const [staffRes, departmentsRes] = await Promise.all([
            axios.get(`${API_URL}/staff`),
            axios.get(`${API_URL}/staff/departments`)
        ]);
        state.staff = staffRes.data;
        populateStaffDepartmentFilter(departmentsRes.data);
        renderStaff(state.staff);
    } catch (error) {
        console.error('Ошибка загрузки персонала:', error);
        loadDemoStaff();
    }
}

function loadDemoStaff() {
    state.staff = [
        { id: 1, last_name: 'Иванов', first_name: 'Иван', middle_name: 'Петрович', position: 'Главный врач', department: 'Медицинский', phone: '+7-900-111-1111', is_active: true },
        { id: 2, last_name: 'Петрова', first_name: 'Мария', middle_name: 'Сергеевна', position: 'Медсестра', department: 'Медицинский', phone: '+7-900-222-2222', is_active: true },
        { id: 3, last_name: 'Козлова', first_name: 'Елена', middle_name: 'Александровна', position: 'Администратор', department: 'Ресепшн', phone: '+7-900-444-4444', is_active: true },
        { id: 4, last_name: 'Смирнов', first_name: 'Дмитрий', middle_name: 'Николаевич', position: 'Управляющий', department: 'Администрация', phone: '+7-900-555-5555', is_active: true },
        { id: 5, last_name: 'Федорова', first_name: 'Анна', middle_name: 'Викторовна', position: 'Массажист', department: 'Медицинский', phone: '+7-900-666-6666', is_active: true }
    ];
    populateStaffDepartmentFilter(['Медицинский', 'Ресепшн', 'Администрация', 'Техническое обслуживание', 'Кухня']);
    renderStaff(state.staff);
}

function populateStaffDepartmentFilter(departments) {
    const select = document.getElementById('staff-department-filter');
    select.innerHTML = '<option value="">Все отделы</option>' +
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
}

function renderStaff(staff) {
    const tbody = document.getElementById('staff-table');
    if (staff.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-gray-500">Сотрудники не найдены</td></tr>';
        return;
    }
    
    tbody.innerHTML = staff.map(s => `
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4">${s.id}</td>
            <td class="px-6 py-4">${s.last_name} ${s.first_name} ${s.middle_name || ''}</td>
            <td class="px-6 py-4">${s.position}</td>
            <td class="px-6 py-4">${s.department}</td>
            <td class="px-6 py-4">${s.phone || '-'}</td>
            <td class="px-6 py-4">
                <span class="status-badge ${s.is_active ? 'status-available' : 'status-cancelled'}">
                    ${s.is_active ? 'Работает' : 'Уволен'}
                </span>
            </td>
            <td class="px-6 py-4">
                <button class="action-btn action-btn-view" onclick="viewStaff(${s.id})">Просмотр</button>
                <button class="action-btn action-btn-edit" onclick="openStaffModal(${s.id})">Изменить</button>
                <button class="action-btn action-btn-delete" onclick="deleteStaff(${s.id})">Удалить</button>
            </td>
        </tr>
    `).join('');
}

function filterStaff() {
    const department = document.getElementById('staff-department-filter').value;
    const filtered = department ? state.staff.filter(s => s.department === department) : state.staff;
    renderStaff(filtered);
}

function openStaffModal(id = null) {
    const title = id ? 'Редактировать сотрудника' : 'Новый сотрудник';
    const staff = id ? state.staff.find(s => s.id === id) : {};
    
    const content = `
        <form id="staff-form" class="space-y-4">
            <input type="hidden" name="id" value="${staff.id || ''}">
            <div class="grid grid-cols-3 gap-4">
                <div class="form-group">
                    <label class="form-label">Фамилия</label>
                    <input type="text" name="last_name" class="form-input" value="${staff.last_name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Имя</label>
                    <input type="text" name="first_name" class="form-input" value="${staff.first_name || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Отчество</label>
                    <input type="text" name="middle_name" class="form-input" value="${staff.middle_name || ''}">
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Должность</label>
                    <input type="text" name="position" class="form-input" value="${staff.position || ''}" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Отдел</label>
                    <select name="department" class="form-select" required>
                        <option value="Медицинский" ${staff.department === 'Медицинский' ? 'selected' : ''}>Медицинский</option>
                        <option value="Ресепшн" ${staff.department === 'Ресепшн' ? 'selected' : ''}>Ресепшн</option>
                        <option value="Администрация" ${staff.department === 'Администрация' ? 'selected' : ''}>Администрация</option>
                        <option value="Техническое обслуживание" ${staff.department === 'Техническое обслуживание' ? 'selected' : ''}>Техническое обслуживание</option>
                        <option value="Кухня" ${staff.department === 'Кухня' ? 'selected' : ''}>Кухня</option>
                    </select>
                </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                    <label class="form-label">Телефон</label>
                    <input type="tel" name="phone" class="form-input" value="${staff.phone || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input type="email" name="email" class="form-input" value="${staff.email || ''}">
                </div>
            </div>
            <div class="grid grid-cols-3 gap-4">
                <div class="form-group">
                    <label class="form-label">Дата приема</label>
                    <input type="date" name="hire_date" class="form-input" value="${staff.hire_date || ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Зарплата</label>
                    <input type="number" name="salary" class="form-input" value="${staff.salary || ''}" step="0.01">
                </div>
                <div class="form-group">
                    <label class="form-label">Статус</label>
                    <select name="is_active" class="form-select">
                        <option value="true" ${staff.is_active !== false ? 'selected' : ''}>Работает</option>
                        <option value="false" ${staff.is_active === false ? 'selected' : ''}>Уволен</option>
                    </select>
                </div>
            </div>
            <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary">${id ? 'Сохранить' : 'Создать'}</button>
            </div>
        </form>
    `;
    
    openModal(title, content);
    
    document.getElementById('staff-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveStaff(new FormData(e.target));
    });
}

async function saveStaff(formData) {
    const data = Object.fromEntries(formData);
    const id = data.id;
    delete data.id;
    data.is_active = data.is_active === 'true';
    
    try {
        if (id) {
            await axios.put(`${API_URL}/staff/${id}`, data);
            showToast('Сотрудник обновлен');
        } else {
            await axios.post(`${API_URL}/staff`, data);
            showToast('Сотрудник создан');
        }
        closeModal();
        loadStaff();
    } catch (error) {
        console.error('Ошибка сохранения сотрудника:', error);
        // Демо-режим
        if (!id) {
            data.id = state.staff.length + 1;
            state.staff.push(data);
        } else {
            const index = state.staff.findIndex(s => s.id == id);
            if (index !== -1) state.staff[index] = { ...state.staff[index], ...data };
        }
        renderStaff(state.staff);
        closeModal();
        showToast(id ? 'Сотрудник обновлен' : 'Сотрудник создан');
    }
}

async function deleteStaff(id) {
    if (!confirm('Вы уверены, что хотите удалить этого сотрудника?')) return;
    
    try {
        await axios.delete(`${API_URL}/staff/${id}`);
        showToast('Сотрудник удален');
        loadStaff();
    } catch (error) {
        state.staff = state.staff.filter(s => s.id !== id);
        renderStaff(state.staff);
        showToast('Сотрудник удален');
    }
}

function viewStaff(id) {
    const staff = state.staff.find(s => s.id === id);
    if (!staff) return;
    
    const content = `
        <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-sm text-gray-500">ФИО</p>
                    <p class="font-semibold">${staff.last_name} ${staff.first_name} ${staff.middle_name || ''}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Должность</p>
                    <p class="font-semibold">${staff.position}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Отдел</p>
                    <p class="font-semibold">${staff.department}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Телефон</p>
                    <p class="font-semibold">${staff.phone || '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Email</p>
                    <p class="font-semibold">${staff.email || '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Дата приема</p>
                    <p class="font-semibold">${staff.hire_date ? formatDate(staff.hire_date) : '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Зарплата</p>
                    <p class="font-semibold">${staff.salary ? formatCurrency(staff.salary) : '-'}</p>
                </div>
                <div>
                    <p class="text-sm text-gray-500">Статус</p>
                    <span class="status-badge ${staff.is_active ? 'status-available' : 'status-cancelled'}">
                        ${staff.is_active ? 'Работает' : 'Уволен'}
                    </span>
                </div>
            </div>
            <div class="flex justify-end gap-2 pt-4 border-t">
                <button class="btn btn-secondary" onclick="closeModal()">Закрыть</button>
                <button class="btn btn-primary" onclick="openStaffModal(${staff.id})">Редактировать</button>
            </div>
        </div>
    `;
    
    openModal('Информация о сотруднике', content);
}

// Отчеты
async function loadReports() {
    await Promise.all([
        loadRevenueReport(),
        loadClientReport(),
        loadServicesReport()
    ]);
}

async function loadRevenueReport() {
    const period = document.getElementById('revenue-period').value;
    
    try {
        const response = await axios.get(`${API_URL}/reports/revenue?period=${period}`);
        renderRevenueReport(response.data);
    } catch (error) {
        console.error('Ошибка загрузки отчета по выручке:', error);
        renderDemoRevenueReport();
    }
}

function renderDemoRevenueReport() {
    const data = [
        { period: 'Январь 2024', bookings: 45, revenue: 1250000 },
        { period: 'Декабрь 2023', bookings: 52, revenue: 1450000 },
        { period: 'Ноябрь 2023', bookings: 38, revenue: 980000 },
        { period: 'Октябрь 2023', bookings: 41, revenue: 1100000 }
    ];
    renderRevenueReport(data);
}

function renderRevenueReport(data) {
    const container = document.getElementById('revenue-report');
    if (!data || data.length === 0) {
        container.innerHTML = '<p class="text-gray-500">Нет данных</p>';
        return;
    }
    
    container.innerHTML = data.map(r => `
        <div class="flex justify-between items-center py-2 border-b">
            <span class="text-gray-600">${r.period}</span>
            <div class="text-right">
                <p class="font-semibold">${formatCurrency(r.revenue || 0)}</p>
                <p class="text-sm text-gray-500">${r.bookings || 0} бронирований</p>
            </div>
        </div>
    `).join('');
}

async function loadClientReport() {
    try {
        const response = await axios.get(`${API_URL}/reports/clients`);
        renderClientReport(response.data);
    } catch (error) {
        console.error('Ошибка загрузки отчета по клиентам:', error);
        renderDemoClientReport();
    }
}

function renderDemoClientReport() {
    const data = [
        { last_name: 'Кузнецов', first_name: 'Андрей', total_bookings: 5, total_spent: 250000 },
        { last_name: 'Новикова', first_name: 'Ольга', total_bookings: 3, total_spent: 180000 },
        { last_name: 'Морозов', first_name: 'Сергей', total_bookings: 4, total_spent: 210000 },
        { last_name: 'Соколова', first_name: 'Наталья', total_bookings: 2, total_spent: 95000 }
    ];
    renderClientReport(data);
}

function renderClientReport(data) {
    const container = document.getElementById('client-report');
    if (!data || data.length === 0) {
        container.innerHTML = '<p class="text-gray-500">Нет данных</p>';
        return;
    }
    
    container.innerHTML = data.slice(0, 10).map(c => `
        <div class="flex justify-between items-center py-2 border-b">
            <span class="text-gray-600">${c.last_name} ${c.first_name}</span>
            <div class="text-right">
                <p class="font-semibold">${formatCurrency(c.total_spent || 0)}</p>
                <p class="text-sm text-gray-500">${c.total_bookings || 0} визитов</p>
            </div>
        </div>
    `).join('');
}

async function loadServicesReport() {
    try {
        const response = await axios.get(`${API_URL}/reports/services`);
        renderServicesReport(response.data);
    } catch (error) {
        console.error('Ошибка загрузки отчета по услугам:', error);
        renderDemoServicesReport();
    }
}

function renderDemoServicesReport() {
    const data = [
        { name: 'Лечебный массаж', category: 'Медицинские', total_orders: 120, total_revenue: 300000 },
        { name: 'Посещение бассейна', category: 'Оздоровительные', total_orders: 200, total_revenue: 100000 },
        { name: 'Грязелечение', category: 'Медицинские', total_orders: 80, total_revenue: 144000 },
        { name: 'Сауна', category: 'Оздоровительные', total_orders: 150, total_revenue: 120000 },
        { name: 'Консультация врача', category: 'Медицинские', total_orders: 95, total_revenue: 95000 }
    ];
    renderServicesReport(data);
}

function renderServicesReport(data) {
    const tbody = document.getElementById('services-report');
    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-2 text-center text-gray-500">Нет данных</td></tr>';
        return;
    }
    
    tbody.innerHTML = data.map(s => `
        <tr>
            <td class="px-4 py-2">${s.name}</td>
            <td class="px-4 py-2">${s.category}</td>
            <td class="px-4 py-2">${s.total_orders || 0}</td>
            <td class="px-4 py-2">${formatCurrency(s.total_revenue || 0)}</td>
        </tr>
    `).join('');
}

// Модальные окна
function openModal(title, content) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-content').innerHTML = content;
    document.getElementById('modal').classList.remove('hidden');
    document.getElementById('modal').classList.add('flex');
}

function closeModal() {
    document.getElementById('modal').classList.add('hidden');
    document.getElementById('modal').classList.remove('flex');
}

// Всплывающие уведомления
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toast.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg ${type === 'error' ? 'bg-red-500' : 'bg-green-500'} text-white`;
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('show');
    }, 3000);
}

// Вспомогательные функции
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(amount || 0);
}

function translateStatus(status) {
    return statusTranslations[status] || status;
}

function setCurrentDate() {
    const now = new Date();
    document.getElementById('current-date').textContent = now.toLocaleDateString('ru-RU', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
