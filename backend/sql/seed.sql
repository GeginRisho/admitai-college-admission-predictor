-- seed.sql
-- Seed script for AdmitAI Auth Module

-- 1. Insert Roles
INSERT INTO roles (id, role_name) VALUES
(1, 'STUDENT'),
(2, 'ADMIN'),
(3, 'SUPER_ADMIN')
ON CONFLICT (id) DO UPDATE SET role_name = EXCLUDED.role_name;

-- Adjust the sequence value for roles auto-increment
SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));

-- 2. Insert Default Demo Users (password is 'password123' for all)
-- Bcrypt Hash of 'password123': $2b$10$8BVlxWDGitzAMhGiNA6SEuay/zCyHTO5FPfK9rLzxPrWYfb/66x3a
INSERT INTO users (name, email, password_hash, role_id, status) VALUES
('Alex Chen', 'alex.chen@example.com', '$2b$10$8BVlxWDGitzAMhGiNA6SEuay/zCyHTO5FPfK9rLzxPrWYfb/66x3a', 1, 'ACTIVE'),
('Dr. Aris Kumar', 'aris.k@tce.edu', '$2b$10$8BVlxWDGitzAMhGiNA6SEuay/zCyHTO5FPfK9rLzxPrWYfb/66x3a', 2, 'ACTIVE'),
('Sarah Jenkins', 'sarah.j@admitai.com', '$2b$10$8BVlxWDGitzAMhGiNA6SEuay/zCyHTO5FPfK9rLzxPrWYfb/66x3a', 3, 'ACTIVE')
ON CONFLICT (email) DO UPDATE SET 
    name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    role_id = EXCLUDED.role_id,
    status = EXCLUDED.status;
