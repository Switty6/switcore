const fs = require('fs');
const path = require('path');

const DEFAULTS = {
    host: 'localhost',
    port: 5432,
    database: 'switcore',
    user: 'switcore_user',
    password: 'switcore',
    ssl: false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
    queryDebug: false,
    queryWarnMs: 150,
    queryCriticalMs: 500,
};

const convar = (name) => {
    if (typeof GetConvar !== 'function') return null;
    const v = GetConvar(`switcore_postgres_${name}`, '');
    return v === '' ? null : v;
};

function fromEnv() {
    const e = process.env;
    if (!(e.POSTGRES_HOST || e.POSTGRES_PORT || e.POSTGRES_DATABASE || e.POSTGRES_USER || e.POSTGRES_PASSWORD)) return null;
    return {
        host: e.POSTGRES_HOST,
        port: parseInt(e.POSTGRES_PORT) || undefined,
        database: e.POSTGRES_DATABASE,
        user: e.POSTGRES_USER,
        password: e.POSTGRES_PASSWORD,
        ssl: e.POSTGRES_SSL === 'true' ? { rejectUnauthorized: false } : false,
        max: parseInt(e.POSTGRES_MAX) || undefined,
        idleTimeoutMillis: parseInt(e.POSTGRES_IDLE_TIMEOUT) || undefined,
        connectionTimeoutMillis: parseInt(e.POSTGRES_CONNECTION_TIMEOUT) || undefined,
        queryDebug: e.POSTGRES_QUERY_DEBUG === 'true',
        queryWarnMs: parseInt(e.POSTGRES_QUERY_WARN_MS) || undefined,
        queryCriticalMs: parseInt(e.POSTGRES_QUERY_CRITICAL_MS) || undefined,
    };
}

function fromLocalFile() {
    const p = path.join(__dirname, 'config.local.js');
    if (!fs.existsSync(p)) return null;
    try {
        return require(p);
    } catch (err) {
        throw new Error(`[POSTGRES] config.local.js invalid: ${err.message}`);
    }
}

function fromConvars() {
    const c = {
        host: convar('host'),
        port: parseInt(convar('port')) || undefined,
        database: convar('database'),
        user: convar('user'),
        password: convar('password'),
        ssl: convar('ssl') === 'true' ? { rejectUnauthorized: false } : undefined,
    };
    return Object.values(c).some(v => v != null) ? c : null;
}

const sources = [['variabile de mediu', fromEnv], ['config.local.js', fromLocalFile], ['server.cfg', fromConvars]];
let source = 'valori implicite (docker-compose)';
let override = {};
for (const [name, load] of sources) {
    const c = load();
    if (c) { source = name; override = c; break; }
}

const config = { ...DEFAULTS };
for (const [k, v] of Object.entries(override)) if (v != null) config[k] = v;

console.log(`[POSTGRES] Configurație din ${source}: ${config.user}@${config.host}:${config.port}/${config.database}`);
if (config.password === DEFAULTS.password) console.warn('[POSTGRES] Parola implicită "switcore" e activă. Schimb-o înainte să deschizi serverul public.');

module.exports = config;
