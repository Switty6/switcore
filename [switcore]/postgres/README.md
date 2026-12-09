# SwitCore PostgreSQL

Conexiunea la PostgreSQL pentru toate modulele SwitCore. Aplică schemele automat la pornire.

## Configurare

Din `server.cfg`. Valorile implicite sunt cele din `docker-compose.yml`:

```
set switcore_postgres_host     "localhost"
set switcore_postgres_port     "5432"
set switcore_postgres_database "switcore"
set switcore_postgres_user     "switcore_user"
set switcore_postgres_password "switcore"
```

Opționale: `switcore_postgres_ssl`, `switcore_postgres_query_debug`, `switcore_postgres_query_warn_ms`, `switcore_postgres_query_critical_ms`.

Dacă baza nu răspunde sau schemele nu se pot aplica, resursa reîncearcă la 10 secunde. `postgres:ready` se emite doar după ce schemele sunt aplicate.

Userul trebuie să fie owner pe bază și pe schema `public` (obligatoriu din PostgreSQL 15). Altfel apare `permission denied for schema public` și consola îți arată comenzile `ALTER ... OWNER` de rulat.

## 💻 Utilizare

### Din Server-Side Lua

```lua
-- Obține datele unui jucător
local result = exports.postgres:query('SELECT * FROM players WHERE id = $1', {playerId})
if result and result.rows and result.rows[1] then
    print('Jucător: ' .. result.rows[1].name)
end

-- Obține un singur rând
local user = exports.postgres:queryOne('SELECT * FROM users WHERE id = $1', {userId})

-- Obține toate rândurile
local players = exports.postgres:queryAll('SELECT * FROM players')

-- Inserează date
local newPlayer = exports.postgres:insert('players', {
    name = 'Ion Popescu',
    money = 5000
})

-- Actualizează date
local updated = exports.postgres:update('players', {
    money = 10000
}, 'id = $1', {playerId})

-- Șterge date
local deleted = exports.postgres:delete('players', 'id = $1', {playerId})

-- Tranzacție (pentru operații complexe)
exports.postgres:transaction(function(client)
    client.query('UPDATE players SET money = money - 100 WHERE id = 1')
    client.query('UPDATE players SET money = money + 100 WHERE id = 2')
end)
```

### Din Resurse Node.js

```javascript
const postgres = exports.postgres;

const result = await postgres.query('SELECT * FROM users WHERE id = $1', [userId]);
const user = await postgres.queryOne('SELECT * FROM users WHERE id = $1', [userId]);
const users = await postgres.queryAll('SELECT * FROM users');
const newUser = await postgres.insert('users', { name: 'Ion', email: 'ion@example.com' });
const updated = await postgres.update('users', { name: 'Maria' }, 'id = $1', [userId]);
const deleted = await postgres.delete('users', 'id = $1', [userId]);
```

---

## 📚 API Reference

### `query(queryText, params)`
Execută o interogare SQL și returnează rezultatul complet.

```lua
local result = exports.postgres:query('SELECT * FROM players WHERE id = $1', {5})
print(result.rowCount) -- numărul de rânduri
print(result.rows[1].name) -- primul rând
```

### `queryOne(queryText, params)`
Obține un singur rând sau `nil`.

```lua
local player = exports.postgres:queryOne('SELECT * FROM players WHERE id = $1', {5})
```

### `queryAll(queryText, params)`
Obține toate rândurile ca array.

```lua
local players = exports.postgres:queryAll('SELECT * FROM players')
```

### `insert(table, data)`
Inserează un rând nou și îl returnează.

```lua
local newPlayer = exports.postgres:insert('players', {
    name = 'Ion',
    money = 1000
})
print('ID: ' .. newPlayer.id)
```

### `update(table, data, where, whereParams)`
Actualizează rânduri și returnează rândurile actualizate.

```lua
local updated = exports.postgres:update('players', {
    money = 5000
}, 'id = $1', {1})
```

### `delete(table, where, params)`
Șterge rânduri și returnează numărul de rânduri șterse.

```lua
local deleted = exports.postgres:delete('players', 'id = $1', {999})
```

### `transaction(callback)`
Execută mai multe interogări într-o tranzacție (tot sau nimic).

```lua
exports.postgres:transaction(function(client)
    client.query('UPDATE players SET money = money - 100 WHERE id = 1')
    client.query('UPDATE players SET money = money + 100 WHERE id = 2')
end)
```

### `isReady()`
Verifică dacă conexiunea este gata.

```lua
if exports.postgres:isReady() then
    print('Baza de date este gata!')
end
```

---


## Securitate
### ✅ Protecție SQL Injection

**Toate interogările folosesc statement-uri parametrizate automat.** NICIODATĂ nu folosi string concatenation!

```lua
-- ❌ GRESIT - PERICULOS!
local query = "SELECT * FROM players WHERE name = '" .. playerName .. "'"

-- ✅ CORECT - SIGUR!
local result = exports.postgres:query('SELECT * FROM players WHERE name = $1', {playerName})
```

