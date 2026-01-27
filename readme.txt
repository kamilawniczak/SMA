================================================================================
            INSTRUKCJA INSTALACJI I URUCHOMIENIA APLIKACJI
                          (Praca Inżynierska)
================================================================================

WYMAGANE OPROGRAMOWANIE:
========================

1. Docker (wersja 20.10 lub nowsza)
   - Docker Engine
   - Docker Compose V2

UWAGA: To jedyne wymagane oprogramowanie. Wszystkie pozostałe komponenty 
(PHP, PostgreSQL, Node.js, itp.) są uruchamiane w kontenerach Docker.


KOMPONENTY URUCHAMIANE W KONTENERACH DOCKER:
============================================

- PHP 8.3 z Laravel 11
- PostgreSQL 17
- pgAdmin 4 (interfejs graficzny do zarządzania bazą danych)
- Node.js (dla Vite i React/TypeScript)
- Laravel Reverb (WebSocket server)
- Laravel Queue Worker


PORTY WYKORZYSTYWANE PRZEZ APLIKACJĘ:
=====================================

- 80 (lub APP_PORT) - Aplikacja Laravel
- 8080 - Laravel Reverb WebSocket
- 5173 (lub VITE_PORT) - Vite dev server (hot reload)
- 5432 - PostgreSQL
- 5050 - pgAdmin


SZYBKA INSTRUKCJA URUCHOMIENIA:
================================

Jeśli chcesz szybko uruchomić projekt bez czytania szczegółów, wykonaj:

1. Rozpakuj archiwum ZIP i przejdź do katalogu projektu

2. Skopiuj plik konfiguracyjny:
   cp .env.example .env

3. Zainstaluj zależności Composer:
   docker run --rm \
       -u "$(id -u):$(id -g)" \
       -v "$(pwd):/var/www/html" \
       -w /var/www/html \
       laravelsail/php83-composer:latest \
       composer install --ignore-platform-reqs

4. Utwórz alias dla Laravel Sail (ZALECANE):
   alias sail='./vendor/bin/sail'
   
   lub na Windows (PowerShell):
   Set-Alias sail "./vendor/bin/sail"

5. Uruchom wszystko jedną komendą:
   sail up -d && sail artisan key:generate && sail npm install && \
   sail artisan migrate:fresh --seed && \
   sail exec -d laravel.test php artisan queue:work && \
   sail exec -d laravel.test php artisan reverb:start && \
   sail npm run dev

6. Otwórz przeglądarkę: http://localhost

Gotowe! Aplikacja działa.


SZCZEGÓŁOWA INSTRUKCJA URUCHOMIENIA:
=====================================

1. PRZYGOTOWANIE PROJEKTU
   -----------------------
   a) Rozpakuj archivum ZIP projektu
   b) Otwórz terminal w katalogu projektu


2. KONFIGURACJA ŚRODOWISKA
   -------------------------
   a) Skopiuj plik konfiguracyjny:
      cp .env.example .env

   b) (OPCJONALNIE) Możesz edytować plik .env:
      - Domyślne ustawienia powinny działać od razu
      - Możesz zmienić hasła i porty jeśli są konflikty


3. INSTALACJA ZALEŻNOŚCI PHP (COMPOSER)
   -------------------------------------
   Wykonaj to polecenie (działa bez zainstalowanego PHP):
   
   docker run --rm \
       -u "$(id -u):$(id -g)" \
       -v "$(pwd):/var/www/html" \
       -w /var/www/html \
       laravelsail/php83-composer:latest \
       composer install --ignore-platform-reqs


4. SKONFIGURUJ ALIAS DLA SAIL (ZALECANE)
   --------------------------------------
   Zamiast pisać ./vendor/bin/sail za każdym razem, utwórz alias:

   Linux/Mac:
   alias sail='./vendor/bin/sail'

   Windows (PowerShell):
   Set-Alias sail "./vendor/bin/sail"

   Dodaj do ~/.bashrc lub ~/.zshrc aby alias był trwały.


5. URUCHOMIENIE APLIKACJI KROK PO KROKU
   -------------------------------------
   a) Uruchom kontenery Docker:
      sail up -d

   b) Wygeneruj klucz aplikacji:
      sail artisan key:generate

   c) Zainstaluj zależności Node.js:
      sail npm install

   d) Uruchom migracje bazy danych i seeder:
      sail artisan migrate:fresh --seed

   e) Uruchom kolejkę zadań (w tle):
      sail exec -d laravel.test php artisan queue:work

   f) Uruchom serwer WebSocket Reverb (w tle):
      sail exec -d laravel.test php artisan reverb:start

   g) Uruchom serwer deweloperski Vite (hot reload):
      sail npm run dev


6. ALTERNATYWNIE: UŻYJ MAKEFILE
   -----------------------------
   Projekt zawiera Makefile, który automatyzuje powyższe kroki:

   make up              - Uruchamia wszystkie serwisy
   make down            - Zatrzymuje kontenery Docker
   make migrate-refresh - Resetuje bazę danych z danymi testowymi
   make typegen         - Generuje typy TypeScript
   make lint            - Formatuje kod PHP


DOSTĘP DO APLIKACJI:
====================

- Aplikacja główna:    http://localhost
- Vite dev server:     http://localhost:5173
- pgAdmin:             http://localhost:5050
  * Email: wartość z PGADMIN_DEFAULT_EMAIL
  * Hasło: wartość z PGADMIN_DEFAULT_PASSWORD


KONFIGURACJA pgAdmin (opcjonalnie):
====================================

1. Zaloguj się do pgAdmin (http://localhost:5050)
2. Dodaj nowy serwer:
   - Host: pgsql
   - Port: 5432
   - Database: sma
   - Username: wartość z DB_USERNAME
   - Password: wartość z DB_PASSWORD


ZATRZYMANIE APLIKACJI:
======================

sail down

lub

make down


PRZYDATNE POLECENIA SAIL:
==========================

Uwaga: Poniższe polecenia zakładają utworzony alias 'sail'.
Bez aliasu użyj: ./vendor/bin/sail

- Sprawdzenie logów:
  sail logs
  sail logs -f          (live logs)

- Wejście do kontenera aplikacji:
  sail shell

- Wykonywanie poleceń Artisan:
  sail artisan <polecenie>
  sail artisan migrate
  sail artisan tinker

- Praca z NPM:
  sail npm install
  sail npm run dev
  sail npm run build
TESTOWE DANE LOGOWANIA:
=======================

Po wykonaniu seedera (migrate:fresh --seed) dostępne są testowe konta:

Administrator:
- Email: admin@admin.com
- Hasło: password


ROZWIĄZYWANIE PROBLEMÓW:
========================

1. Jeśli porty są zajęte, zmień je w pliku .env:
   - APP_PORT=8000
   - VITE_PORT=5174
   - FORWARD_DB_PORT=5433

2. Jeśli masz problemy z uprawnieniami:
   - Ustaw zmienne w .env:
     WWWUSER=1000
     WWWGROUP=1000

3. Jeśli kontenery nie startują:
   - Upewnij się, że Docker działa
   - Sprawdź logi: sail logs

4. Problem: "Vite manifest not found"
   - Uruchom: sail npm run dev
   - Lub zbuduj produkcyjną wersję: sail npm run build

5. Problem z połączeniem WebSocket:
   - Sprawdź czy Reverb działa: sail logs
   - Zrestartuj: sail artisan reverb:restart

6. Czysty restart całej aplikacji:
   sail down
   sail up -d
   sail artisan migrate:fresh --seed
   sail exec -d laravel.test php artisan queue:work
   sail exec -d laravel.test php artisan reverb:start
   sail npm run dev


STRUKTURA PROJEKTU:
===================

- app/              - Kod backendu (Laravel)
  - Events/         - Wydarzenia WebSocket
  - Models/         - Modele Eloquent
  - Services/       - Logika biznesowa
  - Policies/       - Autoryzacja
- database/         - Migracje i seedery
- resources/js/     - Frontend (React + TypeScript)
  - Components/     - Komponenty React
  - Pages/          - Strony Inertia.js
  - store/          - Redux Toolkit
- routes/           - Definicje tras
- tests/            - Testy jednostkowe i funkcjonalne


TECHNOLOGIE UŻYTE W PROJEKCIE:
===============================

Backend:
- Laravel 11 (PHP 8.3)
- PostgreSQL 17
- Laravel Reverb (WebSocket)
- Laravel Sanctum (autentykacja API)
- Spatie Query Builder

Frontend:
- React 18 + TypeScript
- Inertia.js (komunikacja z backendem)
- Redux Toolkit (zarządzanie stanem)
- Tailwind CSS + shadcn/ui
- Vite (bundler)

Narzędzia deweloperskie:
- Laravel Sail (Docker)
- Laravel Telescope (debugging)
- Laravel Pint (formatowanie)
- pgAdmin (zarządzanie bazą)


WSPARCIE:
=========

W przypadku problemów sprawdź:
- Logi aplikacji: storage/logs/
- Logi Docker: sail logs
- Dokumentację Laravel: https://laravel.com/docs
- Dokumentację Sail: https://laravel.com/docs/sail je w pliku .env:
   - APP_PORT=8000
   - VITE_PORT=5174
   - FORWARD_DB_PORT=5433

2. Jeśli masz problemy z uprawnieniami:
   - Ustaw zmienne w .env:
     WWWUSER=1000
     WWWGROUP=1000

3. Jeśli kontenery nie startują:
   - Upewnij się, że Docker działa
   - Sprawdź logi: ./vendor/bin/sail logs


WSPARCIE:
=========

W przypadku problemów sprawdź:
- Dokumentację Laravel: https://laravel.com/docs
- Dokumentację Sail: https://laravel.com/docs/sail
- Logi aplikacji: storage/logs/


================================================================================
