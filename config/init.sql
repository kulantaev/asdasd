-- Удаление таблиц если существуют
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS booking_services CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- Таблица клиентов
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    familiya VARCHAR(100) NOT NULL,
    imya VARCHAR(100) NOT NULL,
    otchestvo VARCHAR(100),
    data_rozhdeniya DATE,
    pasport_seriya VARCHAR(10),
    pasport_nomer VARCHAR(20),
    telefon VARCHAR(20),
    email VARCHAR(100),
    adres TEXT,
    diagnoz TEXT,
    primechanie TEXT,
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_obnovleniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица номеров
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    nomer_komnaty VARCHAR(10) NOT NULL UNIQUE,
    kategoriya VARCHAR(50) NOT NULL,
    vmestimost INTEGER DEFAULT 1,
    tsena_sutki DECIMAL(10, 2) NOT NULL,
    opisanie TEXT,
    udobstva TEXT,
    status VARCHAR(20) DEFAULT 'dostupno',
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_obnovleniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица услуг
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    nazvanie VARCHAR(200) NOT NULL,
    kategoriya VARCHAR(100) NOT NULL,
    opisanie TEXT,
    tsena DECIMAL(10, 2) NOT NULL,
    dlitelnost_minut INTEGER,
    aktivna BOOLEAN DEFAULT TRUE,
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_obnovleniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица персонала
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    familiya VARCHAR(100) NOT NULL,
    imya VARCHAR(100) NOT NULL,
    otchestvo VARCHAR(100),
    dolzhnost VARCHAR(100) NOT NULL,
    otdel VARCHAR(100) NOT NULL,
    telefon VARCHAR(20),
    email VARCHAR(100),
    data_priema DATE,
    zarplata DECIMAL(10, 2),
    status VARCHAR(20) DEFAULT 'rabotaet',
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_obnovleniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица бронирований
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    data_zaezda DATE NOT NULL,
    data_vyezda DATE NOT NULL,
    kolichestvo_gostey INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'ozhidanie',
    obshaya_summa DECIMAL(10, 2),
    predoplata DECIMAL(10, 2) DEFAULT 0,
    primechanie TEXT,
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_obnovleniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица услуг в бронировании
CREATE TABLE booking_services (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    kolichestvo INTEGER DEFAULT 1,
    tsena DECIMAL(10, 2) NOT NULL,
    data_okazaniya DATE,
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица платежей
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    summa DECIMAL(10, 2) NOT NULL,
    sposob_oplaty VARCHAR(50) NOT NULL,
    data_platezha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    primechanie TEXT,
    data_sozdaniya TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для быстрого поиска
CREATE INDEX idx_clients_familiya ON clients(familiya);
CREATE INDEX idx_clients_telefon ON clients(telefon);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_rooms_kategoriya ON rooms(kategoriya);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_data_zaezda ON bookings(data_zaezda);
CREATE INDEX idx_bookings_data_vyezda ON bookings(data_vyezda);
CREATE INDEX idx_bookings_client ON bookings(client_id);
CREATE INDEX idx_bookings_room ON bookings(room_id);
CREATE INDEX idx_services_kategoriya ON services(kategoriya);
CREATE INDEX idx_staff_otdel ON staff(otdel);
CREATE INDEX idx_payments_booking ON payments(booking_id);

-- Тестовые данные: Клиенты
INSERT INTO clients (familiya, imya, otchestvo, data_rozhdeniya, pasport_seriya, pasport_nomer, telefon, email, adres, diagnoz) VALUES
('Иванов', 'Иван', 'Иванович', '1985-03-15', '4512', '123456', '+7 (900) 111-22-33', 'ivanov@mail.ru', 'г. Москва, ул. Ленина, д. 10, кв. 5', 'Остеохондроз поясничного отдела'),
('Петрова', 'Мария', 'Сергеевна', '1990-07-22', '4508', '654321', '+7 (900) 222-33-44', 'petrova@mail.ru', 'г. Санкт-Петербург, пр. Невский, д. 25, кв. 12', 'Артрит коленного сустава'),
('Сидоров', 'Алексей', 'Николаевич', '1978-11-08', '4515', '789012', '+7 (900) 333-44-55', 'sidorov@mail.ru', 'г. Казань, ул. Баумана, д. 5, кв. 8', 'Гипертония 2 степени'),
('Козлова', 'Елена', 'Александровна', '1995-01-30', '4520', '345678', '+7 (900) 444-55-66', 'kozlova@mail.ru', 'г. Новосибирск, ул. Красный проспект, д. 50, кв. 3', 'Хронический бронхит'),
('Морозов', 'Дмитрий', 'Владимирович', '1982-09-12', '4505', '901234', '+7 (900) 555-66-77', 'morozov@mail.ru', 'г. Екатеринбург, ул. Мира, д. 15, кв. 20', 'Язвенная болезнь желудка');

-- Тестовые данные: Номера
INSERT INTO rooms (nomer_komnaty, kategoriya, vmestimost, tsena_sutki, opisanie, udobstva, status) VALUES
('101', 'Стандарт', 1, 2500.00, 'Стандартный одноместный номер', 'Кровать, ТВ, холодильник, душ', 'dostupno'),
('102', 'Стандарт', 2, 3500.00, 'Стандартный двухместный номер', 'Две кровати, ТВ, холодильник, душ', 'zanyato'),
('201', 'Комфорт', 2, 5000.00, 'Комфортный номер с балконом', 'Двуспальная кровать, ТВ, холодильник, ванна, балкон', 'dostupno'),
('202', 'Комфорт', 2, 5000.00, 'Комфортный номер с видом на парк', 'Двуспальная кровать, ТВ, мини-бар, ванна', 'obsluzhivanie'),
('301', 'Люкс', 3, 8000.00, 'Люкс с гостиной', 'Спальня, гостиная, ТВ, мини-бар, джакузи', 'dostupno'),
('401', 'VIP', 4, 15000.00, 'VIP апартаменты', 'Две спальни, гостиная, кухня, сауна, терраса', 'dostupno');

-- Тестовые данные: Услуги
INSERT INTO services (nazvanie, kategoriya, opisanie, tsena, dlitelnost_minut, aktivna) VALUES
('Лечебный массаж спины', 'Медицинские', 'Классический лечебный массаж спины', 1500.00, 45, TRUE),
('Грязелечение', 'Медицинские', 'Аппликации лечебной грязи', 2000.00, 30, TRUE),
('Минеральные ванны', 'Оздоровительные', 'Ванны с минеральной водой', 1200.00, 20, TRUE),
('Посещение бассейна', 'Оздоровительные', 'Неограниченное посещение бассейна', 500.00, 60, TRUE),
('Фитотерапия', 'Медицинские', 'Лечение травяными настоями', 800.00, 30, TRUE),
('Иглоукалывание', 'Медицинские', 'Сеанс иглорефлексотерапии', 2500.00, 40, TRUE),
('Завтрак шведский стол', 'Питание', 'Завтрак по системе шведский стол', 600.00, 60, TRUE),
('Экскурсия по окрестностям', 'Развлечения', 'Автобусная экскурсия с гидом', 1500.00, 180, TRUE);

-- Тестовые данные: Персонал
INSERT INTO staff (familiya, imya, otchestvo, dolzhnost, otdel, telefon, email, data_priema, zarplata, status) VALUES
('Смирнов', 'Андрей', 'Петрович', 'Главный врач', 'Медицинский', '+7 (900) 100-00-01', 'smirnov@sanatorium.ru', '2015-03-01', 120000.00, 'rabotaet'),
('Кузнецова', 'Ольга', 'Ивановна', 'Медсестра', 'Медицинский', '+7 (900) 100-00-02', 'kuznetsova@sanatorium.ru', '2018-06-15', 45000.00, 'rabotaet'),
('Новиков', 'Сергей', 'Александрович', 'Массажист', 'Медицинский', '+7 (900) 100-00-03', 'novikov@sanatorium.ru', '2019-01-10', 55000.00, 'rabotaet'),
('Федорова', 'Анна', 'Михайловна', 'Администратор', 'Ресепшн', '+7 (900) 100-00-04', 'fedorova@sanatorium.ru', '2020-02-20', 40000.00, 'rabotaet'),
('Волков', 'Игорь', 'Дмитриевич', 'Повар', 'Кухня', '+7 (900) 100-00-05', 'volkov@sanatorium.ru', '2017-09-05', 50000.00, 'rabotaet');

-- Тестовые данные: Бронирования
INSERT INTO bookings (client_id, room_id, data_zaezda, data_vyezda, kolichestvo_gostey, status, obshaya_summa, predoplata, primechanie) VALUES
(1, 3, '2024-01-15', '2024-01-25', 2, 'zaversheno', 65000.00, 30000.00, 'Постоянный клиент, скидка 10%'),
(2, 5, '2024-02-01', '2024-02-14', 2, 'zaversheno', 120000.00, 60000.00, 'Требуется диетическое питание'),
(3, 1, '2024-03-10', '2024-03-20', 1, 'podtverzhdeno', 25000.00, 10000.00, NULL),
(4, 2, '2024-03-15', '2024-03-22', 2, 'ozhidanie', 24500.00, 0.00, 'Первое посещение');

-- Тестовые данные: Услуги в бронированиях
INSERT INTO booking_services (booking_id, service_id, kolichestvo, tsena, data_okazaniya) VALUES
(1, 1, 5, 1500.00, '2024-01-16'),
(1, 3, 10, 1200.00, '2024-01-17'),
(2, 2, 7, 2000.00, '2024-02-02'),
(2, 6, 5, 2500.00, '2024-02-03'),
(3, 4, 10, 500.00, '2024-03-11'),
(3, 7, 10, 600.00, '2024-03-11');

-- Тестовые данные: Платежи
INSERT INTO payments (booking_id, summa, sposob_oplaty, data_platezha, primechanie) VALUES
(1, 30000.00, 'Банковская карта', '2024-01-10 10:30:00', 'Предоплата'),
(1, 35000.00, 'Банковская карта', '2024-01-25 09:00:00', 'Окончательный расчет'),
(2, 60000.00, 'Банковский перевод', '2024-01-25 14:00:00', 'Предоплата'),
(2, 60000.00, 'Наличные', '2024-02-14 10:00:00', 'Окончательный расчет'),
(3, 10000.00, 'Банковская карта', '2024-03-05 16:30:00', 'Предоплата');

-- Представление: Отчет по бронированиям
CREATE OR REPLACE VIEW v_otchet_bronirovanie AS
SELECT 
    b.id AS nomer_broni,
    c.familiya || ' ' || c.imya || ' ' || COALESCE(c.otchestvo, '') AS klient,
    c.telefon AS telefon_klienta,
    r.nomer_komnaty,
    r.kategoriya AS kategoriya_nomera,
    b.data_zaezda,
    b.data_vyezda,
    (b.data_vyezda - b.data_zaezda) AS kolichestvo_dney,
    b.kolichestvo_gostey,
    b.status,
    b.obshaya_summa,
    b.predoplata,
    (b.obshaya_summa - b.predoplata) AS ostatok_k_oplate
FROM bookings b
JOIN clients c ON b.client_id = c.id
JOIN rooms r ON b.room_id = r.id
ORDER BY b.data_zaezda DESC;

-- Представление: Загруженность номеров
CREATE OR REPLACE VIEW v_zagruzhennost_nomerov AS
SELECT 
    r.kategoriya,
    COUNT(*) AS vsego_nomerov,
    SUM(CASE WHEN r.status = 'dostupno' THEN 1 ELSE 0 END) AS dostupno,
    SUM(CASE WHEN r.status = 'zanyato' THEN 1 ELSE 0 END) AS zanyato,
    SUM(CASE WHEN r.status = 'obsluzhivanie' THEN 1 ELSE 0 END) AS na_obsluzhivanii,
    ROUND(SUM(CASE WHEN r.status = 'zanyato' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*)::NUMERIC * 100, 2) AS procent_zagruzki
FROM rooms r
GROUP BY r.kategoriya
ORDER BY r.kategoriya;

-- Представление: Популярные услуги
CREATE OR REPLACE VIEW v_populyarnye_uslugi AS
SELECT 
    s.nazvanie,
    s.kategoriya,
    s.tsena,
    COUNT(bs.id) AS kolichestvo_zakazov,
    SUM(bs.kolichestvo) AS vsego_okazano,
    SUM(bs.kolichestvo * bs.tsena) AS obshaya_vyruchka
FROM services s
LEFT JOIN booking_services bs ON s.id = bs.service_id
GROUP BY s.id, s.nazvanie, s.kategoriya, s.tsena
ORDER BY kolichestvo_zakazov DESC;

-- Представление: Статистика по клиентам
CREATE OR REPLACE VIEW v_statistika_klientov AS
SELECT 
    c.id,
    c.familiya || ' ' || c.imya AS klient,
    c.telefon,
    c.email,
    COUNT(b.id) AS kolichestvo_bronirovaniy,
    SUM(b.obshaya_summa) AS obshaya_summa_bronirovaniy,
    MAX(b.data_vyezda) AS poslednie_poseshenie
FROM clients c
LEFT JOIN bookings b ON c.id = b.client_id
GROUP BY c.id, c.familiya, c.imya, c.telefon, c.email
ORDER BY obshaya_summa_bronirovaniy DESC NULLS LAST;

-- Функция для автообновления даты изменения
CREATE OR REPLACE FUNCTION obnovit_data_izmeneniya()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_obnovleniya = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Триггеры для автообновления даты изменения
CREATE TRIGGER trigger_clients_update
    BEFORE UPDATE ON clients
    FOR EACH ROW
    EXECUTE FUNCTION obnovit_data_izmeneniya();

CREATE TRIGGER trigger_rooms_update
    BEFORE UPDATE ON rooms
    FOR EACH ROW
    EXECUTE FUNCTION obnovit_data_izmeneniya();

CREATE TRIGGER trigger_services_update
    BEFORE UPDATE ON services
    FOR EACH ROW
    EXECUTE FUNCTION obnovit_data_izmeneniya();

CREATE TRIGGER trigger_staff_update
    BEFORE UPDATE ON staff
    FOR EACH ROW
    EXECUTE FUNCTION obnovit_data_izmeneniya();

CREATE TRIGGER trigger_bookings_update
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION obnovit_data_izmeneniya();