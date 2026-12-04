-- Executado na primeira inicialização do container PostgreSQL.
-- O schema base é criado pelo Flyway (quando habilitado) ou pelo Hibernate (ddl-auto=update).
SELECT 'OpIntel database initialized' AS status;
