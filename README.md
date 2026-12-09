# SwitCore

Framework de roleplay pentru FiveM. PostgreSQL pentru date, Lua 5.4 pentru scripturi, Node.js pentru conectorul DB și panoul de setări. Toate setările trăiesc în baza de date, nu editezi `config.lua`.

## Module

- **Fundație:** `postgres`, `player-data`, `settings`
- **Core:** `core` (grupuri, permisiuni, moderare), `characters` (multi-char + stats)
- **UI / onboarding:** `loadscreen`, `intro`, `welcome`, `hud`, `notifications`, `proximity`
- **Gameplay:** `inventory`, `banking` (multi-valută, credite, conturi org), `needs`, `clothing`, `shops`, `interiors`
- **Vehicule:** `vehicles` (ownership, chei, fuel, damage), `garages`, `showroom`, `tuning`
- **Joburi:** `jobs` + `police`, `ems`, `mecanic`, `medical`, `taxi`, `garbage`
- **Admin:** `admin`, `mdt`, `blips`, `government`, `settings-panel`

## Instalare

Ai nevoie de:
- **txAdmin / FXServer** (artifact 6683+), de pe [runtime.fivem.net](https://runtime.fivem.net/artifacts/fivem/)
- **PostgreSQL 14+**: cel mai simplu cu Docker, sau [installer-ul oficial](https://www.postgresql.org/download/)
- **Cheie de licență** gratuită de pe [portal.cfx.re](https://portal.cfx.re/)

Nu ai nevoie de Node.js și nici de `npm install`: release-ul vine cu dependențele incluse.

### 1. Baza de date

```bash
docker compose up -d
```

Folosește `docker-compose.yml` din release (sau din repo). Creează baza `switcore` cu userul `switcore_user` și parola `switcore`. Pentru alt server PostgreSQL, schimbi `switcore_postgres_*` din `server.cfg`.

**Fără Docker (PostgreSQL instalat local, pgAdmin):** deschide Query Tool ca `postgres` și rulează:

```sql
CREATE USER switcore_user WITH PASSWORD 'switcore';
CREATE DATABASE switcore OWNER switcore_user;
```

Dacă baza există deja, rulează în ea:

```sql
ALTER DATABASE switcore OWNER TO switcore_user;
ALTER SCHEMA public OWNER TO switcore_user;
```

Din PostgreSQL 15, un user care nu e owner nu poate crea tabele în `public`, iar schemele nu se aplică.

### 2. Serverul

**Cu txAdmin (recomandat):** la setup alegi **Remote URL Template** și pui:
```
https://raw.githubusercontent.com/Switty6/switcore/main/recipe.yaml
```
Pe ecranul de review poți schimba datele bazei (`pgHost`, `pgPassword` etc.).

**Manual:** descarci `switcore.zip` din [Releases](https://github.com/Switty6/switcore/releases/latest), copiezi `resources/` în folderul serverului și `server.cfg.example` ca `server.cfg`, apoi pui cheia de licență.

### 3. Pornește

Schemele bazei se aplică singure. Dacă baza nu răspunde, `postgres` reîncearcă la 10 secunde și îți spune ce să verifici.

Panoul de setări pornește pe `http://localhost:8080`. La prima pornire generează parola de admin, o afișează în consolă și o salvează în `resources/[switcore]/settings-panel/.admin-password`. O poți fixa cu `set switcore_panel_admin_password "..."`.

### Din sursă (dezvoltare)

```bash
git clone https://github.com/Switty6/switcore.git
```

Rulezi `npm install` în `[switcore]/postgres` și `[switcore]/settings-panel`. `scripts/package.sh` construiește același ZIP ca release-ul.

## Configurare runtime

Setările trăiesc în tabela `settings`:

```lua
local val = exports.settings:GetSetting('modul.cheie', 'implicit')
```

Le modifici din panoul web sau direct în DB; reîncărci cu `exports.settings:ReloadSettings()`, fără restart.

## Documentație

- [Arhitectură](docs/architecture.md)
- [Bibliotecă shared `Sw` & Secure Events](docs/modules/lib.md)
- [Core](docs/modules/core.md) · [Characters](docs/modules/characters.md) · [Banking](docs/modules/banking.md)
- [Jobs](docs/modules/jobs.md) · [Vehicles](docs/modules/vehicles.md) · [Inventory](docs/modules/inventory.md)

## Altele

- [CONTRIBUTING.md](CONTRIBUTING.md): cum trimiți un PR
- [SECURITY.md](SECURITY.md): raportare vulnerabilități (privat)
- [CHANGELOG.md](CHANGELOG.md)

## Licență

[MIT](LICENSE)
