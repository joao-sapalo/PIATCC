-- ============================================================
-- DASHBOARD DATABASE - Schema completo
-- Executar este ficheiro para criar toda a base de dados
-- ============================================================

CREATE DATABASE IF NOT EXISTS ricardo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ricardo;

-- ──────────────────────────────────────
-- Tabela: users
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100)    NOT NULL,
  email       VARCHAR(150)    NOT NULL UNIQUE,
  password    VARCHAR(255)    NOT NULL,
  role        ENUM('admin', 'user', 'moderator') NOT NULL DEFAULT 'user',
  is_active   TINYINT(1)      NOT NULL DEFAULT 1,
  last_login  DATETIME        NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_email (email),
  INDEX idx_role  (role),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────
-- Tabela: refresh_tokens
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED    NOT NULL,
  token       TEXT            NOT NULL,
  revoked     TINYINT(1)      NOT NULL DEFAULT 0,
  expires_at  DATETIME        NOT NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_user_id (user_id),
  INDEX idx_revoked (revoked),
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────
-- Tabela: audit_logs (registo de ações)
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED    NULL,
  action      VARCHAR(100)    NOT NULL,
  entity      VARCHAR(50)     NULL,
  entity_id   INT UNSIGNED    NULL,
  details     JSON            NULL,
  ip_address  VARCHAR(45)     NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_user_id  (user_id),
  INDEX idx_action   (action),
  INDEX idx_created  (created_at),
  CONSTRAINT fk_al_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────
-- Tabela: user_profiles (informação extra)
-- ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_profiles (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED    NOT NULL UNIQUE,
  avatar_url  VARCHAR(500)    NULL,
  phone       VARCHAR(20)     NULL,
  address     VARCHAR(255)    NULL,
  bio         TEXT            NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_up_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ──────────────────────────────────────
-- Dados iniciais: Admin padrão
-- Password: Admin@123  (já com bcrypt hash)
-- ATENÇÃO: Alterar a password após o primeiro login!
-- ──────────────────────────────────────
INSERT INTO users (name, email, password, role) VALUES
('Administrador', 'admin@dashboard.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iQ7i', 'admin')
ON DUPLICATE KEY UPDATE id = id;

-- Limpar tokens expirados (pode agendar como evento)
-- DELETE FROM refresh_tokens WHERE expires_at < NOW() OR revoked = 1;
