#!/bin/bash
set -eu
psql -v ON_ERROR_STOP=1 -U postgres -v app="$APP_PASSWORD" -v mon="$MONITOR_PASSWORD" <<'SQL'
CREATE ROLE practice LOGIN PASSWORD :'app';
CREATE DATABASE practice_db OWNER practice;
CREATE ROLE monitor LOGIN PASSWORD :'mon';
GRANT pg_monitor TO monitor;
\c practice_db
SET ROLE practice;
\i /schema.sql
SQL
