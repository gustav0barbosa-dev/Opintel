-- Executado na primeira inicialização do container PostgreSQL.
-- O esquema é criado exclusivamente pelas migrações do Flyway, executadas pelo
-- backend na inicialização. Este arquivo apenas registra a inicialização.
SELECT 'OpIntel database initialized' AS status;
