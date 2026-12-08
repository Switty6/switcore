const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const read = (convarName, envName) => {
    const v = typeof GetConvar === 'function' ? GetConvar(convarName, '') : '';
    if (v && v !== 'default') return v;
    return process.env[envName] || null;
};
const panel = (name) => read(`switcore_panel_${name}`, `SWITCORE_PANEL_${name.toUpperCase()}`);
const pg = (name) => read(`switcore_postgres_${name}`, `POSTGRES_${name.toUpperCase()}`);

function persisted(file, minLength, generate, onCreate) {
    const p = path.join(__dirname, file);
    try {
        const v = fs.readFileSync(p, 'utf8').trim();
        if (v.length >= minLength) return v;
    } catch { }
    const v = generate();
    try {
        fs.writeFileSync(p, v, { mode: 0o600 });
        onCreate?.(v, p);
    } catch (err) {
        console.warn(`[PANEL] Nu pot scrie ${file}: ${err.message}`);
    }
    return v;
}

const adminPassword = panel('admin_password') || persisted('.admin-password', 12,
    () => crypto.randomBytes(12).toString('base64url'),
    (v, p) => console.log(`\n[PANEL] Parola de admin generată: ${v}\n[PANEL] Salvată în ${p}. Login: admin / parola de mai sus.\n`));

module.exports = {
    port: parseInt(panel('port')) || 8080,
    jwtSecret: panel('jwt_secret') || persisted('.jwt-secret', 32, () => crypto.randomBytes(48).toString('hex')),
    jwtExpiry: '24h',
    admin: {
        username: panel('admin_username') || 'admin',
        password: adminPassword,
    },
    database: {
        host: panel('db_host') || pg('host') || 'localhost',
        port: parseInt(panel('db_port') || pg('port')) || 5432,
        database: panel('db_name') || pg('database') || 'switcore',
        user: panel('db_user') || pg('user') || 'switcore_user',
        password: panel('db_password') || pg('password') || 'switcore',
    },
    corsOrigins: (panel('cors_origins') || 'http://localhost:8080').split(',').map(s => s.trim()).filter(Boolean),
};
