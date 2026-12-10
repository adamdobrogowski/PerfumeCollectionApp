const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { getPool } = require('../src/db');
const { getImageFilePath } = require('../src/feed/post-images');
const {
    createValidPngBuffer,
    startTestServer,
    stopTestServer,
    registerTestUser,
    getSamplePerfumeId,
    cleanupTestUsers,
} = require('./helpers');

describe('Moduł postów, historii edycji i zdjęć', () => {
    let server;
    let baseUrl;
    let alice;
    let bob;
    let admin;
    let perfumeId;
    const createdUserIds = [];

    before(async () => {
        ({ server, baseUrl } = await startTestServer());
        perfumeId = await getSamplePerfumeId();
        alice = await registerTestUser(baseUrl, 'f_a', createdUserIds);
        bob = await registerTestUser(baseUrl, 'f_b', createdUserIds);
        admin = await registerTestUser(baseUrl, 'f_adm', createdUserIds);

        await getPool().query(
            `UPDATE users SET role = 'admin' WHERE user_id = $1`,
            [admin.id]
        );
    });

    after(async () => {
        try {
            await cleanupTestUsers(createdUserIds);
        } finally {
            await stopTestServer(server);
        }
    });

    it('wymaga co najmniej jednych perfum dla SOTD i zapisuje historię edycji', async () => {
        const invalidSotd = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'sotd', body: 'Dzisiejszy zapach bez oznaczenia', perfumeIds: [] },
        });
        assert.equal(invalidSotd.status, 400);
        assert.ok(invalidSotd.data.fields?.perfumeIds);

        const created = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'sotd', body: 'Wersja pierwsza SOTD', perfumeIds: [perfumeId] },
        });
        assert.equal(created.status, 201);
        assert.equal(created.data.perfumes.length, 1);
        assert.equal(created.data.editedAt, null);

        const postId = created.data.id;

        // Bob nie może edytować posta Alice.
        const forbiddenEdit = await bob.client.request(`/api/v1/posts/${postId}`, {
            method: 'PATCH',
            body: { body: 'Próba podmiany' },
        });
        assert.equal(forbiddenEdit.status, 403);

        // Alice edytuje post i sprawdza historię edycji.
        const edited = await alice.client.request(`/api/v1/posts/${postId}`, {
            method: 'PATCH',
            body: { body: 'Wersja druga po edycji' },
        });
        assert.equal(edited.status, 200);
        assert.equal(edited.data.body, 'Wersja druga po edycji');
        assert.ok(edited.data.editedAt);

        const edits = await bob.client.request(`/api/v1/posts/${postId}/edits`);
        assert.equal(edits.status, 200);
        assert.equal(edits.data.items.length, 1);
        assert.equal(edits.data.items[0].body, 'Wersja pierwsza SOTD');
    });

    it('odrzuca plik udający obraz (walidacja magic bytes)', async () => {
        const form = new FormData();
        form.append('kind', 'legitcheck');
        form.append('body', 'Test błędnego pliku');
        form.append('perfumeIds', '[]');
        form.append(
            'images',
            new Blob([Buffer.from('to nie jest prawdziwy plik png')], { type: 'image/png' }),
            'fake.png'
        );

        const res = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: form,
        });
        assert.equal(res.status, 400);
        assert.ok(res.data.fields?.images);
    });

    it('zapisuje zdjęcie, chroni je przy prywatnym profilu i usuwa plik z dysku po DELETE', async () => {
        const pngBytes = createValidPngBuffer();
        const form = new FormData();
        form.append('kind', 'legitcheck');
        form.append('body', 'Proszę o sprawdzenie flakonu');
        form.append('perfumeIds', JSON.stringify([perfumeId]));
        form.append('images', new Blob([pngBytes], { type: 'image/png' }), 'flakon.png');

        const created = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: form,
        });
        assert.equal(created.status, 201);
        assert.equal(created.data.images.length, 1);

        const postId = created.data.id;
        const image = created.data.images[0];

        // Sprawdzamy klucz pliku w bazie i jego obecność na dysku.
        const dbImage = await getPool().query(
            'SELECT storage_key FROM post_images WHERE image_id = $1',
            [image.id]
        );
        assert.equal(dbImage.rows.length, 1);
        const filePath = getImageFilePath(dbImage.rows[0].storage_key);
        await fs.access(filePath);

        // Autorka pobiera zdjęcie z poprawnymi nagłówkami i bajtami.
        const ownImageRes = await alice.client.request(image.url);
        assert.equal(ownImageRes.status, 200);
        assert.equal(ownImageRes.headers.get('content-type'), 'image/png');
        assert.equal(ownImageRes.headers.get('x-content-type-options'), 'nosniff');
        assert.ok(ownImageRes.headers.get('cache-control')?.includes('private'));
        assert.deepEqual(ownImageRes.buffer, pngBytes);

        // Po przełączeniu profilu na prywatny Bob dostaje 404 na poście i na samym URL zdjęcia.
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: true },
        });

        const hiddenPost = await bob.client.request(`/api/v1/posts/${postId}`);
        assert.equal(hiddenPost.status, 404);

        const hiddenImage = await bob.client.request(image.url);
        assert.equal(hiddenImage.status, 404);

        // Przywracamy profil publiczny — Bob wciąż nie może usunąć cudzego posta (403).
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: false },
        });

        const bobDelete = await bob.client.request(`/api/v1/posts/${postId}`, {
            method: 'DELETE',
        });
        assert.equal(bobDelete.status, 403);

        // Autorka usuwa post -> 204, wpis znika, a plik fizyczny zostaje usunięty z dysku.
        const aliceDelete = await alice.client.request(`/api/v1/posts/${postId}`, {
            method: 'DELETE',
        });
        assert.equal(aliceDelete.status, 204);

        const afterDelete = await alice.client.request(`/api/v1/posts/${postId}`);
        assert.equal(afterDelete.status, 404);

        await assert.rejects(() => fs.access(filePath), { code: 'ENOENT' });
    });

    it('pozwala administratorowi usunąć cudzy post', async () => {
        const created = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'free', body: 'Wpis do moderacji przez admina' },
        });
        assert.equal(created.status, 201);

        const adminDelete = await admin.client.request(`/api/v1/posts/${created.data.id}`, {
            method: 'DELETE',
        });
        assert.equal(adminDelete.status, 204);
    });
});