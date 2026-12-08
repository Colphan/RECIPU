const session = require('express-session');
const db = require('./db');
class MySQLStore extends session.Store {
  get(sid, cb) {
    db.execute('SELECT datos FROM sesiones WHERE sid=? AND expira>NOW(3)', [sid])
      .then(([rows]) => cb(null, rows.length ? (typeof rows[0].datos === 'string' ? JSON.parse(rows[0].datos) : rows[0].datos) : null)).catch(cb);
  }
  set(sid, data, cb = () => {}) {
    const expira = new Date(data.cookie.expires || Date.now()+8*3600000);
    db.execute('INSERT INTO sesiones (sid,datos,expira) VALUES (?,?,?) ON DUPLICATE KEY UPDATE datos=VALUES(datos),expira=VALUES(expira)', [sid, JSON.stringify(data), expira]).then(()=>cb()).catch(cb);
  }
  destroy(sid, cb = () => {}) { db.execute('DELETE FROM sesiones WHERE sid=?',[sid]).then(()=>cb()).catch(cb); }
  touch(sid, data, cb = () => {}) { this.set(sid,data,cb); }
}
module.exports = MySQLStore;
