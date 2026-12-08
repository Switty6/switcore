const convar = (name, fallback) => {
    const v = typeof GetConvar === 'function' ? GetConvar(`switcore_postgres_${name}`, '') : '';
    return v === '' ? fallback : v;
};

const config = {
    host: convar('host', 'localhost'),
    port: parseInt(convar('port', '5432')),
    database: convar('database', 'switcore'),
    user: convar('user', 'switcore_user'),
    password: convar('password', 'switcore'),
    ssl: convar('ssl', 'false') === 'true' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
    queryDebug: convar('query_debug', 'false') === 'true',
    queryWarnMs: parseInt(convar('query_warn_ms', '150')),
    queryCriticalMs: parseInt(convar('query_critical_ms', '500')),
};

console.log(`[POSTGRES] Conectare la ${config.user}@${config.host}:${config.port}/${config.database}`);
if (config.password === 'switcore') console.warn('[POSTGRES] Parola implicită "switcore" e activă. Schimb-o înainte să deschizi serverul public.');

module.exports = config;
