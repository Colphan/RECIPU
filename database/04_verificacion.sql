USE recipu;
ALTER TABLE usuarios ADD COLUMN correo_verificado DATETIME NULL;
CREATE TABLE IF NOT EXISTS tokens_auth (
 id_usuario INT NOT NULL, tipo ENUM('verificar','restablecer') NOT NULL,
 token_hash CHAR(64) NOT NULL UNIQUE, expira DATETIME NOT NULL,
 PRIMARY KEY(id_usuario,tipo), FOREIGN KEY(id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

--tokens_auth