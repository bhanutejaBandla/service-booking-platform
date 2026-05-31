-- Database schema
-- ============================================================
-- SERVICE BOOKING PLATFORM — COMPLETE DATABASE SCHEMA
-- Source of Truth v1.0
-- Engine: MySQL 8.0+
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- ============================================================
-- 1. USERS
-- Purpose: Stores all platform users (customers, workers, admins).
--          Role field drives RBAC. Workers additionally have a
--          row in the `workers` table. Admins have a row in
--          the `admins` table.
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)        NOT NULL,
    email           VARCHAR(191)        NOT NULL,
    password_hash   VARCHAR(255)        NOT NULL,           -- bcrypt hash
    phone           VARCHAR(20)         DEFAULT NULL,
    role            ENUM('customer','worker','admin')
                                        NOT NULL DEFAULT 'customer',
    avatar_url      VARCHAR(500)        DEFAULT NULL,
    is_active       TINYINT(1)          NOT NULL DEFAULT 1, -- soft-disable account
    email_verified  TINYINT(1)          NOT NULL DEFAULT 0,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_users_email   (email),
    INDEX   idx_users_role       (role),
    INDEX   idx_users_phone      (phone),
    INDEX   idx_users_is_active  (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 2. ADMINS
-- Purpose: Extended profile for admin-role users.
--          Separates admin-specific metadata from the core
--          users table. One-to-one with users (role = admin).
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    permissions     JSON                DEFAULT NULL,       -- granular perms e.g. ["manage_workers","view_analytics"]
    last_login_at   DATETIME            DEFAULT NULL,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_admins_user_id (user_id),
    CONSTRAINT fk_admins_user_id
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 3. CATEGORIES
-- Purpose: Top-level service categories (Plumbing, Electrical,
--          etc.). Drives browsing UI and worker skill tagging.
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)        NOT NULL,
    slug            VARCHAR(120)        NOT NULL,           -- URL-friendly identifier
    description     TEXT                DEFAULT NULL,
    icon_url        VARCHAR(500)        DEFAULT NULL,
    is_active       TINYINT(1)          NOT NULL DEFAULT 1,
    sort_order      SMALLINT UNSIGNED   NOT NULL DEFAULT 0,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_categories_slug      (slug),
    UNIQUE  KEY uq_categories_name      (name),
    INDEX   idx_categories_is_active    (is_active),
    INDEX   idx_categories_sort_order   (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 4. SERVICES
-- Purpose: Individual services offered on the platform.
--          Each service belongs to a category. Drives booking
--          flow and pricing.
-- ============================================================
CREATE TABLE IF NOT EXISTS services (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    category_id     INT UNSIGNED        NOT NULL,
    name            VARCHAR(150)        NOT NULL,
    slug            VARCHAR(180)        NOT NULL,
    description     TEXT                DEFAULT NULL,
    base_price      DECIMAL(10,2)       NOT NULL,           -- INR, minimum charge
    duration_mins   SMALLINT UNSIGNED   NOT NULL DEFAULT 60,-- estimated job duration
    is_active       TINYINT(1)          NOT NULL DEFAULT 1,
    image_url       VARCHAR(500)        DEFAULT NULL,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_services_slug            (slug),
    INDEX   idx_services_category_id        (category_id),
    INDEX   idx_services_is_active          (is_active),
    INDEX   idx_services_base_price         (base_price),
    CONSTRAINT fk_services_category_id
        FOREIGN KEY (category_id) REFERENCES categories (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 5. WORKERS
-- Purpose: Extended professional profile for worker-role users.
--          One-to-one with users (role = worker). Tracks
--          approval status, ratings, and earnings.
-- ============================================================
CREATE TABLE IF NOT EXISTS workers (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    bio             TEXT                DEFAULT NULL,
    experience_yrs  TINYINT UNSIGNED    NOT NULL DEFAULT 0,
    status          ENUM('pending','approved','suspended','rejected')
                                        NOT NULL DEFAULT 'pending',
    avg_rating      DECIMAL(3,2)        NOT NULL DEFAULT 0.00, -- maintained via trigger/app
    total_reviews   INT UNSIGNED        NOT NULL DEFAULT 0,
    total_jobs      INT UNSIGNED        NOT NULL DEFAULT 0,
    total_earnings  DECIMAL(12,2)       NOT NULL DEFAULT 0.00, -- cumulative INR
    id_proof_url    VARCHAR(500)        DEFAULT NULL,
    approved_at     DATETIME            DEFAULT NULL,
    created_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                  ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_workers_user_id      (user_id),
    INDEX   idx_workers_status          (status),
    INDEX   idx_workers_avg_rating      (avg_rating),
    CONSTRAINT fk_workers_user_id
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 5a. WORKER_SERVICES  (junction)
-- Purpose: Maps which services a worker can perform.
--          Many-to-many between workers and services.
-- ============================================================
CREATE TABLE IF NOT EXISTS worker_services (
    id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    worker_id   INT UNSIGNED    NOT NULL,
    service_id  INT UNSIGNED    NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_worker_service   (worker_id, service_id),
    INDEX   idx_ws_service_id       (service_id),
    CONSTRAINT fk_ws_worker_id
        FOREIGN KEY (worker_id)  REFERENCES workers  (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ws_service_id
        FOREIGN KEY (service_id) REFERENCES services (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 5b. WORKER_AVAILABILITY
-- Purpose: Weekly availability schedule per worker.
--          Drives slot selection in the booking flow.
-- ============================================================
CREATE TABLE IF NOT EXISTS worker_availability (
    id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    worker_id   INT UNSIGNED    NOT NULL,
    day_of_week ENUM('monday','tuesday','wednesday','thursday',
                     'friday','saturday','sunday') NOT NULL,
    start_time  TIME            NOT NULL,
    end_time    TIME            NOT NULL,
    is_available TINYINT(1)     NOT NULL DEFAULT 1,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                          ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_worker_day       (worker_id, day_of_week),
    CONSTRAINT fk_wa_worker_id
        FOREIGN KEY (worker_id) REFERENCES workers (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_availability_time CHECK (end_time > start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 6. BOOKINGS
-- Purpose: Core transactional table. Records every service
--          booking made by a customer, linking customer,
--          worker, and service. Status machine drives the
--          entire booking lifecycle.
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
    id                  INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    customer_id         INT UNSIGNED        NOT NULL,           -- FK → users.id (role=customer)
    worker_id           INT UNSIGNED        DEFAULT NULL,       -- assigned after acceptance
    service_id          INT UNSIGNED        NOT NULL,
    status              ENUM(
                            'pending',      -- created, awaiting worker acceptance
                            'confirmed',    -- worker accepted
                            'paid',         -- payment captured
                            'in_progress',  -- worker started the job
                            'completed',    -- job finished
                            'cancelled',    -- cancelled by customer or admin
                            'rejected'      -- worker declined
                        ) NOT NULL DEFAULT 'pending',
    scheduled_at        DATETIME            NOT NULL,
    address_line        VARCHAR(255)        NOT NULL,
    city                VARCHAR(100)        NOT NULL,
    pincode             VARCHAR(10)         NOT NULL,
    latitude            DECIMAL(9,6)        DEFAULT NULL,
    longitude           DECIMAL(9,6)        DEFAULT NULL,
    total_price         DECIMAL(10,2)       NOT NULL,           -- final agreed price
    notes               TEXT                DEFAULT NULL,       -- customer instructions
    cancellation_reason TEXT                DEFAULT NULL,
    cancelled_by        ENUM('customer','worker','admin') DEFAULT NULL,
    created_at          DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                      ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX   idx_bookings_customer_id    (customer_id),
    INDEX   idx_bookings_worker_id      (worker_id),
    INDEX   idx_bookings_service_id     (service_id),
    INDEX   idx_bookings_status         (status),
    INDEX   idx_bookings_scheduled_at   (scheduled_at),
    INDEX   idx_bookings_city           (city),

    CONSTRAINT fk_bookings_customer_id
        FOREIGN KEY (customer_id) REFERENCES users    (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_worker_id
        FOREIGN KEY (worker_id)   REFERENCES workers  (id) ON DELETE SET NULL  ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_service_id
        FOREIGN KEY (service_id)  REFERENCES services (id) ON DELETE RESTRICT  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 7. PAYMENTS
-- Purpose: Records every payment attempt linked to a booking.
--          Supports multiple attempts (e.g., retry after
--          failure). Keeps financial audit trail.
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
    id                  INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    booking_id          INT UNSIGNED        NOT NULL,
    amount              DECIMAL(10,2)       NOT NULL,
    currency            CHAR(3)             NOT NULL DEFAULT 'INR',
    method              ENUM('cash','upi','card','netbanking','wallet')
                                            NOT NULL DEFAULT 'cash',
    status              ENUM('pending','success','failed','refunded')
                                            NOT NULL DEFAULT 'pending',
    transaction_id      VARCHAR(191)        DEFAULT NULL,       -- gateway reference
    gateway_response    JSON                DEFAULT NULL,       -- raw gateway payload
    paid_at             DATETIME            DEFAULT NULL,
    refunded_at         DATETIME            DEFAULT NULL,
    refund_amount       DECIMAL(10,2)       DEFAULT NULL,
    created_at          DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                                      ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_payments_transaction_id  (transaction_id),
    INDEX   idx_payments_booking_id         (booking_id),
    INDEX   idx_payments_status             (status),
    INDEX   idx_payments_method             (method),
    INDEX   idx_payments_paid_at            (paid_at),

    CONSTRAINT fk_payments_booking_id
        FOREIGN KEY (booking_id) REFERENCES bookings (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 8. REVIEWS
-- Purpose: Customer-submitted rating and review after a
--          completed booking. One review per booking.
--          Drives worker avg_rating.
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
    id          INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    booking_id  INT UNSIGNED        NOT NULL,
    customer_id INT UNSIGNED        NOT NULL,               -- denormalised for fast queries
    worker_id   INT UNSIGNED        NOT NULL,               -- denormalised for fast queries
    rating      TINYINT UNSIGNED    NOT NULL,               -- 1–5
    review_text TEXT                DEFAULT NULL,
    is_visible  TINYINT(1)          NOT NULL DEFAULT 1,     -- admin can hide abusive reviews
    created_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP
                                              ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE  KEY uq_reviews_booking_id   (booking_id),      -- one review per booking
    INDEX   idx_reviews_worker_id       (worker_id),
    INDEX   idx_reviews_customer_id     (customer_id),
    INDEX   idx_reviews_rating          (rating),

    CONSTRAINT fk_reviews_booking_id
        FOREIGN KEY (booking_id)  REFERENCES bookings (id) ON DELETE CASCADE  ON UPDATE CASCADE,
    CONSTRAINT fk_reviews_customer_id
        FOREIGN KEY (customer_id) REFERENCES users    (id) ON DELETE CASCADE  ON UPDATE CASCADE,
    CONSTRAINT fk_reviews_worker_id
        FOREIGN KEY (worker_id)   REFERENCES workers  (id) ON DELETE CASCADE  ON UPDATE CASCADE,
    CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- 9. NOTIFICATIONS
-- Purpose: In-app notification log for all three user roles.
--          Drives the notification bell in the UI. Supports
--          future push/email dispatch.
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id          INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED        NOT NULL,
    type        VARCHAR(60)         NOT NULL,               -- e.g. 'booking_confirmed','payment_success'
    title       VARCHAR(200)        NOT NULL,
    message     TEXT                NOT NULL,
    is_read     TINYINT(1)          NOT NULL DEFAULT 0,
    metadata    JSON                DEFAULT NULL,           -- e.g. { "booking_id": 42 }
    created_at  DATETIME            NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    INDEX   idx_notifications_user_id   (user_id),
    INDEX   idx_notifications_is_read   (is_read),
    INDEX   idx_notifications_type      (type),
    INDEX   idx_notifications_created   (created_at),

    CONSTRAINT fk_notifications_user_id
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- COMPOSITE / COVERING INDEXES FOR COMMON QUERIES
-- ============================================================

-- "Show all confirmed bookings for a worker sorted by date"
CREATE INDEX idx_bookings_worker_status_date
    ON bookings (worker_id, status, scheduled_at);

-- "Show all bookings for a customer sorted by date"
CREATE INDEX idx_bookings_customer_status_date
    ON bookings (customer_id, status, scheduled_at);

-- "List active services in a category"
CREATE INDEX idx_services_category_active
    ON services (category_id, is_active);

-- "Unread notifications for a user"
CREATE INDEX idx_notifications_user_unread
    ON notifications (user_id, is_read, created_at);


-- ============================================================
-- RE-ENABLE FK CHECKS
-- ============================================================
SET FOREIGN_KEY_CHECKS = 1;