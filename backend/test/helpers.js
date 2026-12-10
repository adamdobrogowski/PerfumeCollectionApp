const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const app = require('../src/app');
const { getPool } = require('../src/db');
const { removeImagesFromDisk } = require('../src/feed/post-images');

// Minimalny poprawny plik PNG 1x1 (przechodzi walidację magic bytes i jest prawdziwym obrazem).
const TINY_PNG_BASE64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

function createValidPngBuffer() {
    return Buffer.from(TINY_PNG_BASE64, 'base64');
}

async function startTestServer() {
    const server = await new Promise((resolve, reject) => {
        const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
        instance.on('error', reject);
    });
    const { port } = server.address();
    return {
        server,
        baseUrl: `http://127.0.0.1:${port}`,
    };
}

async function stopTestServer(server) {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
    await getPool().end();
}

function createApiClient(baseUrl) {
    const cookies = new Map();

    function storeCookies(response) {
        const setCookies = response.headers.getSetCookie?.() ?? [];
        for (const raw of setCookies) {
            const firstPart = raw.split(';', 1)[0];
            const eqIndex = firstPart.indexOf('=');
            if (eqIndex <= 0) {
                continue;
            }
            const name = firstPart.slice(0, eqIndex).trim();
            const value = firstPart.slice(eqIndex + 1).trim();
            if (value === '') {
                cookies.delete(name);
            } else {
                cookies.set(name, value);
            }
        }
    }

    function cookieHeader() {
        return Array.from(cookies.entries())
            .map(([name, value]) => `${name}=${value}`)
            .join('; ');
    }

    async function request(path, { method = 'GET', body, headers = {} } = {}) {
        const finalHeaders = { ...headers };
        const cookie = cookieHeader();
        if (cookie) {
            finalHeaders.Cookie = cookie;
        }

        let payload;
        if (body !== undefined) {
            if (body instanceof FormData) {
                payload = body;
            } else {
                finalHeaders['Content-Type'] = 'application/json';
                payload = JSON.stringify(body);
            }
        }

        const response = await fetch(`${baseUrl}${path}`, {
            method,
            headers: finalHeaders,
            body: payload,
        });
        storeCookies(response);

        const contentType = response.headers.get('content-type') ?? '';
        let data = null;
        let buffer = null;

        if (response.status !== 204) {
            if (contentType.includes('application/json')) {
                data = await response.json();
            } else {
                buffer = Buffer.from(await response.arrayBuffer());
            }
        }

        return {
            status: response.status,
            headers: response.headers,
            data,
            buffer,
        };
    }

    return { request };
}

async function registerTestUser(baseUrl, label, createdUserIds) {
    const suffix = crypto.randomBytes(4).toString('hex');
    const client = createApiClient(baseUrl);
    const email = `test.${label}.${suffix}@example.com`;
    const displayName = `t_${label}_${suffix}`;
    const password = 'TestPassword123!';

    const res = await client.request('/api/v1/auth/register', {
        method: 'POST',
        body: { email, password, displayName },
    });

    assert.equal(
        res.status,
        201,
        `Rejestracja użytkownika testowego (${label}) nie powiodła się: status ${res.status}, odpowiedź: ${JSON.stringify(res.data)}`
    );

    createdUserIds.push(res.data.userId);
    return {
        id: res.data.userId,
        email,
        displayName,
        password,
        client,
    };
}

async function getSamplePerfumeId() {
    const result = await getPool().query(
        'SELECT perfume_id FROM perfumes ORDER BY perfume_id ASC LIMIT 1'
    );
    assert.ok(result.rows.length > 0, 'Tabela perfumes jest pusta — nie można przetestować SOTD ani półki.');
    return result.rows[0].perfume_id;
}

async function cleanupTestUsers(userIds) {
    if (!userIds || userIds.length === 0) {
        return;
    }

    const pool = getPool();
    const imagesResult = await pool.query(
        `SELECT pi.storage_key
         FROM post_images pi
         JOIN posts p ON p.post_id = pi.post_id
         WHERE p.author_id = ANY($1::uuid[])`,
        [userIds]
    );
    await removeImagesFromDisk(imagesResult.rows.map((row) => row.storage_key));

    await pool.query(
        `DELETE FROM user_sessions
         WHERE sess->>'userId' = ANY($1::text[])`,
        [userIds]
    );
    await pool.query(
        `DELETE FROM users
         WHERE user_id = ANY($1::uuid[])`,
        [userIds]
    );
}

module.exports = {
    createValidPngBuffer,
    startTestServer,
    stopTestServer,
    createApiClient,
    registerTestUser,
    getSamplePerfumeId,
    cleanupTestUsers,
};