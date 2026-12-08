USE recipu;
CREATE TABLE IF NOT EXISTS sesiones (
  sid VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  datos JSON NOT NULL,
  expira DATETIME(3) NOT NULL,
  INDEX idx_expira (expira)
) ENGINE=InnoDB;
