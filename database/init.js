require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'sanatorium_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password'
});

const initDatabase = async () => {
    try {
        // Create tables
        await pool.query(`
            -- Users table (administrators)
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                full_name VARCHAR(100) NOT NULL,
                email VARCHAR(100),
                role VARCHAR(20) DEFAULT 'admin',
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Room categories
            CREATE TABLE IF NOT EXISTS room_categories (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                base_price DECIMAL(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Rooms table
            CREATE TABLE IF NOT EXISTS rooms (
                id SERIAL PRIMARY KEY,
                room_number VARCHAR(10) UNIQUE NOT NULL,
                category_id INTEGER REFERENCES room_categories(id),
                floor INTEGER,
                capacity INTEGER DEFAULT 1,
                area DECIMAL(6,2),
                has_balcony BOOLEAN DEFAULT false,
                has_sea_view BOOLEAN DEFAULT false,
                status VARCHAR(20) DEFAULT 'available',
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Clients table
            CREATE TABLE IF NOT EXISTS clients (
                id SERIAL PRIMARY KEY,
                first_name VARCHAR(50) NOT NULL,
                last_name VARCHAR(50) NOT NULL,
                middle_name VARCHAR(50),
                birth_date DATE,
                gender VARCHAR(10),
                phone VARCHAR(20),
                email VARCHAR(100),
                passport_series VARCHAR(10),
                passport_number VARCHAR(20),
                passport_issued_by TEXT,
                passport_issued_date DATE,
                address TEXT,
                medical_notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Services table
            CREATE TABLE IF NOT EXISTS services (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                category VARCHAR(50),
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                duration INTEGER,
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Staff table
            CREATE TABLE IF NOT EXISTS staff (
                id SERIAL PRIMARY KEY,
                first_name VARCHAR(50) NOT NULL,
                last_name VARCHAR(50) NOT NULL,
                middle_name VARCHAR(50),
                position VARCHAR(100) NOT NULL,
                department VARCHAR(100),
                phone VARCHAR(20),
                email VARCHAR(100),
                hire_date DATE,
                salary DECIMAL(10,2),
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Bookings table
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                client_id INTEGER REFERENCES clients(id),
                room_id INTEGER REFERENCES rooms(id),
                check_in_date DATE NOT NULL,
                check_out_date DATE NOT NULL,
                status VARCHAR(20) DEFAULT 'pending',
                total_price DECIMAL(10,2),
                payment_status VARCHAR(20) DEFAULT 'unpaid',
                notes TEXT,
                created_by INTEGER REFERENCES users(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Booking services (many-to-many)
            CREATE TABLE IF NOT EXISTS booking_services (
                id SERIAL PRIMARY KEY,
                booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
                service_id INTEGER REFERENCES services(id),
                quantity INTEGER DEFAULT 1,
                scheduled_date DATE,
                scheduled_time TIME,
                staff_id INTEGER REFERENCES staff(id),
                status VARCHAR(20) DEFAULT 'scheduled',
                price DECIMAL(10,2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            -- Payments table
            CREATE TABLE IF NOT EXISTS payments (
                id SERIAL PRIMARY KEY,
                booking_id INTEGER REFERENCES bookings(id),
                amount DECIMAL(10,2) NOT NULL,
                payment_method VARCHAR(50),
                payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                receipt_number VARCHAR(50),
                notes TEXT,
                created_by INTEGER REFERENCES users(id)
            );

            -- Activity log
            CREATE TABLE IF NOT EXISTS activity_log (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                action VARCHAR(100) NOT NULL,
                entity_type VARCHAR(50),
                entity_id INTEGER,
                details TEXT,
                ip_address VARCHAR(45),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('Tables created successfully');

        // Check if admin user exists
        const adminCheck = await pool.query('SELECT id FROM users WHERE username = $1', ['admin']);
        
        if (adminCheck.rows.length === 0) {
            // Create default admin user
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await pool.query(
                'INSERT INTO users (username, password, full_name, email, role) VALUES ($1, $2, $3, $4, $5)',
                ['admin', hashedPassword, 'Administrator', 'admin@sanatorium.com', 'superadmin']
            );
            console.log('Default admin user created (username: admin, password: admin123)');
        }

        // Insert sample room categories
        const categoryCheck = await pool.query('SELECT id FROM room_categories LIMIT 1');
        if (categoryCheck.rows.length === 0) {
            await pool.query(`
                INSERT INTO room_categories (name, description, base_price) VALUES
                ('Standard', 'Standard room with basic amenities', 3000.00),
                ('Comfort', 'Comfortable room with additional amenities', 4500.00),
                ('Suite', 'Spacious suite with premium amenities', 7000.00),
                ('Deluxe', 'Deluxe room with luxury amenities and sea view', 10000.00)
            `);
            console.log('Sample room categories created');
        }

        // Insert sample rooms
        const roomCheck = await pool.query('SELECT id FROM rooms LIMIT 1');
        if (roomCheck.rows.length === 0) {
            await pool.query(`
                INSERT INTO rooms (room_number, category_id, floor, capacity, area, has_balcony, has_sea_view, status) VALUES
                ('101', 1, 1, 2, 25.5, false, false, 'available'),
                ('102', 1, 1, 2, 25.5, false, false, 'available'),
                ('103', 2, 1, 2, 32.0, true, false, 'available'),
                ('201', 2, 2, 3, 35.0, true, false, 'available'),
                ('202', 3, 2, 2, 45.0, true, true, 'available'),
                ('301', 3, 3, 3, 50.0, true, true, 'available'),
                ('302', 4, 3, 4, 65.0, true, true, 'available'),
                ('401', 4, 4, 2, 70.0, true, true, 'available')
            `);
            console.log('Sample rooms created');
        }

        // Insert sample services
        const serviceCheck = await pool.query('SELECT id FROM services LIMIT 1');
        if (serviceCheck.rows.length === 0) {
            await pool.query(`
                INSERT INTO services (name, category, description, price, duration, is_active) VALUES
                ('General medical consultation', 'Medical', 'Initial consultation with therapist', 1500.00, 30, true),
                ('Therapeutic massage', 'Spa', 'Full body therapeutic massage', 2500.00, 60, true),
                ('Mineral bath', 'Spa', 'Healing mineral water bath', 1800.00, 30, true),
                ('Mud therapy', 'Spa', 'Therapeutic mud treatment', 2200.00, 45, true),
                ('Physiotherapy', 'Medical', 'Physical therapy session', 2000.00, 45, true),
                ('Dietary consultation', 'Medical', 'Consultation with nutritionist', 1200.00, 30, true),
                ('Swimming pool access', 'Recreation', 'Pool access for one day', 500.00, 480, true),
                ('Yoga class', 'Recreation', 'Group yoga session', 800.00, 60, true),
                ('Cardiogram', 'Diagnostics', 'ECG examination', 900.00, 15, true),
                ('Blood test', 'Diagnostics', 'General blood analysis', 700.00, 10, true)
            `);
            console.log('Sample services created');
        }

        // Insert sample staff
        const staffCheck = await pool.query('SELECT id FROM staff LIMIT 1');
        if (staffCheck.rows.length === 0) {
            await pool.query(`
                INSERT INTO staff (first_name, last_name, middle_name, position, department, phone, hire_date, salary, is_active) VALUES
                ('Ivan', 'Petrov', 'Sergeevich', 'Chief Physician', 'Medical', '+7-900-111-2233', '2020-03-15', 85000.00, true),
                ('Elena', 'Sidorova', 'Nikolaevna', 'Therapist', 'Medical', '+7-900-222-3344', '2021-06-01', 55000.00, true),
                ('Alexey', 'Kozlov', 'Ivanovich', 'Massage Therapist', 'Spa', '+7-900-333-4455', '2019-08-20', 45000.00, true),
                ('Maria', 'Volkova', 'Alexandrovna', 'Nurse', 'Medical', '+7-900-444-5566', '2022-01-10', 35000.00, true),
                ('Dmitry', 'Sokolov', 'Petrovich', 'Administrator', 'Reception', '+7-900-555-6677', '2020-11-05', 40000.00, true),
                ('Anna', 'Lebedeva', 'Dmitrievna', 'Nutritionist', 'Medical', '+7-900-666-7788', '2021-03-22', 50000.00, true),
                ('Sergey', 'Morozov', 'Andreevich', 'Physiotherapist', 'Medical', '+7-900-777-8899', '2020-07-14', 52000.00, true),
                ('Olga', 'Novikova', 'Vladimirovna', 'Receptionist', 'Reception', '+7-900-888-9900', '2022-05-01', 30000.00, true)
            `);
            console.log('Sample staff created');
        }

        // Insert sample clients
        const clientCheck = await pool.query('SELECT id FROM clients LIMIT 1');
        if (clientCheck.rows.length === 0) {
            await pool.query(`
                INSERT INTO clients (first_name, last_name, middle_name, birth_date, gender, phone, email, passport_series, passport_number, address) VALUES
                ('Petr', 'Ivanov', 'Aleksandrovich', '1975-05-12', 'male', '+7-901-123-4567', 'p.ivanov@mail.ru', '4512', '123456', 'Moscow, Lenina st., 15-45'),
                ('Svetlana', 'Kuznetsova', 'Ivanovna', '1982-09-23', 'female', '+7-902-234-5678', 's.kuznetsova@gmail.com', '4513', '234567', 'Saint-Petersburg, Nevsky pr., 100-12'),
                ('Mikhail', 'Smirnov', 'Petrovich', '1968-03-08', 'male', '+7-903-345-6789', 'm.smirnov@yandex.ru', '4514', '345678', 'Kazan, Pushkina st., 25-8'),
                ('Natalia', 'Popova', 'Sergeevna', '1990-12-15', 'female', '+7-904-456-7890', 'n.popova@mail.ru', '4515', '456789', 'Sochi, Morskaya st., 5-15'),
                ('Andrey', 'Vasiliev', 'Dmitrievich', '1955-07-30', 'male', '+7-905-567-8901', 'a.vasiliev@gmail.com', '4516', '567890', 'Krasnodar, Krasnaya st., 50-22')
            `);
            console.log('Sample clients created');
        }

        console.log('Database initialization completed successfully!');
        process.exit(0);

    } catch (error) {
        console.error('Database initialization error:', error);
        process.exit(1);
    }
};

initDatabase();
