ALTER TABLE orders MODIFY payment_method ENUM('COD','SIMULATED','BANK_TRANSFER','MOMO','VNPAY','DEMO_QR') NOT NULL DEFAULT 'COD';
ALTER TABLE payments MODIFY method ENUM('COD','SIMULATED','BANK_TRANSFER','MOMO','VNPAY','DEMO_QR') NOT NULL;

CREATE TABLE IF NOT EXISTS vnpay_attempts (
  txn_ref VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  bank_code VARCHAR(12) NOT NULL,
  status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
  provider_txn VARCHAR(15) UNIQUE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_vnpay_order (order_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS demo_qr_tokens (
  order_id BIGINT UNSIGNED PRIMARY KEY,
  token_hash BINARY(32) NOT NULL,
  expires_at_ms BIGINT UNSIGNED NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;
