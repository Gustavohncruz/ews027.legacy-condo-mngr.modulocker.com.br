// Instrumento de investigacao: le o legado de dev com a credencial do .env.dev,
// sem que ela passe pela saida.
const fs = require('fs');
const sql = require('mssql');

const env = Object.fromEntries(fs.readFileSync(process.argv[2], 'utf8')
    .split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));

(async () => {
    const pool = await sql.connect({
        server: env.DATABASE_HOST,
        port: Number(env.DATABASE_PORT) || 1433,
        user: env.DATABASE_USER,
        password: env.DATABASE_PASSWORD,
        database: env.DATABASE_DB,
        options: { encrypt: false, trustServerCertificate: true },
        requestTimeout: 60000,
    });
    const r = await pool.request().query(process.argv[3]);
    console.log(JSON.stringify(r.recordset, null, 1));
    await pool.close();
})().catch((e) => { console.error('ERRO:', e.message); process.exit(1); });
