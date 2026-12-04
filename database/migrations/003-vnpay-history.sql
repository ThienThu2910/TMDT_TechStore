CREATE TABLE IF NOT EXISTS vnpay_attempt_events (
  txn_ref VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  event_type ENUM('created','paid','failed') NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  occurred_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  response_code CHAR(2),
  transaction_status CHAR(2),
  transaction_no VARCHAR(15),
  PRIMARY KEY (txn_ref, event_type),
  FOREIGN KEY (txn_ref) REFERENCES vnpay_attempts(txn_ref) ON DELETE CASCADE
) ENGINE=InnoDB;
