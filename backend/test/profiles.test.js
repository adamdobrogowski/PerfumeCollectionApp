const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const {
    startTestServer,
    stopTestServer,
    createApiClient,
    registerTestUser,
    getSamplePerfumeId,
    cleanupTestUsers,
} = require('./helpers');

describe('Moduł profili i prywatności półki', () => {
    let server;
    let baseUrl;
    let alice;
    let bob;
    let perfumeId;
    const createdUserIds = [];

    before(async () => {
        ({ server, baseUrl } = await startTestServer());
        perfumeId = await getSamplePerfumeId();
        alice = await registerTestUser(baseUrl, 'p_a', createdUserIds);
        bob = await registerTestUser(baseUrl, 'p_b', createdUserIds);
    });

    after(async () => {
        try {
            await cleanupTestUsers(createdUserIds);
        } finally {
            await stopTestServer(server);
        }
    });

    it('odrzuca niezalogowane żądanie do /api/v1/profiles/me statusem 401', async () => {
        const guest = createApiClient(baseUrl);
        const res = await guest.request('/api/v1/profiles/me');
        assert.equal(res.status, 401);
    });

    it('zwraca własny profil i pozwala zaktualizować bio oraz wyszukać profil po nicku', async () => {
        const meBefore = await alice.client.request('/api/v1/profiles/me');
        assert.equal(meBefore.status, 200);
        assert.equal(meBefore.data.id, alice.id);
        assert.equal(meBefore.data.followersCount, 0);
        assert.equal(meBefore.data.postsCount, 0);

        const patchRes = await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { bio: 'Kolekcjonerka zapachów niszowych' },
        });
        assert.equal(patchRes.status, 200);
        assert.equal(patchRes.data.bio, 'Kolekcjonerka zapachów niszowych');

        const searchRes = await bob.client.request(
            `/api/v1/profiles?q=${encodeURIComponent(alice.displayName)}`
        );
        assert.equal(searchRes.status, 200);
        assert.ok(searchRes.data.items.some((item) => item.id === alice.id));
    });

    it('zwraca 409 przy próbie ustawienia zajętego nicku', async () => {
        const res = await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { displayName: bob.displayName },
        });
        assert.equal(res.status, 409);
        assert.ok(res.data.fields?.displayName);
    });

    it('respektuje flagi shelfIsPrivate oraz isPrivate dla półki i postów', async () => {
        // 1. Alice dodaje perfumy na swoją półkę (profil jest publiczny, półka domyślnie prywatna).
        const shelfPut = await alice.client.request(`/api/v1/shelf/${perfumeId}`, {
            method: 'PUT',
            body: { opinion: 'liked', likeStrength: 2, placement: 'collection' },
        });
        assert.equal(shelfPut.status, 200, JSON.stringify(shelfPut.data));

        // 2. Domyślnie Bob widzi profil Alice, ale jej półka jest zablokowana (403).
        const profileWithPrivateShelf = await bob.client.request(`/api/v1/profiles/${alice.id}`);
        assert.equal(profileWithPrivateShelf.status, 200);
        assert.equal(profileWithPrivateShelf.data.canViewPosts, true);
        assert.equal(profileWithPrivateShelf.data.canViewShelf, false);

        const blockedShelf = await bob.client.request(`/api/v1/profiles/${alice.id}/shelf`);
        assert.equal(blockedShelf.status, 403);

        // Właścicielka nadal może pobrać własną półkę przez endpoint profilowy.
        const ownShelf = await alice.client.request(`/api/v1/profiles/${alice.id}/shelf`);
        assert.equal(ownShelf.status, 200);
        assert.equal(ownShelf.data.items.length, 1);

        // 3. Alice udostępnia półkę — Bob widzi 1 pozycję bez prywatnego pola hasNote.
        const openShelf = await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { shelfIsPrivate: false },
        });
        assert.equal(openShelf.status, 200);

        const profileWithPublicShelf = await bob.client.request(`/api/v1/profiles/${alice.id}`);
        assert.equal(profileWithPublicShelf.status, 200);
        assert.equal(profileWithPublicShelf.data.canViewShelf, true);

        const publicShelf = await bob.client.request(`/api/v1/profiles/${alice.id}/shelf`);
        assert.equal(publicShelf.status, 200, JSON.stringify(publicShelf.data));
        assert.equal(publicShelf.data.items.length, 1);
        assert.equal(publicShelf.data.items[0].perfume.id, perfumeId);
        assert.equal(Object.hasOwn(publicShelf.data.items[0], 'hasNote'), false);

        // 4. Alice przełącza cały profil na prywatny (mimo publicznej flagi półki) — blokuje to posty i półkę.
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: true, shelfIsPrivate: false },
        });

        const privateProfile = await bob.client.request(`/api/v1/profiles/${alice.id}`);
        assert.equal(privateProfile.status, 200);
        assert.equal(privateProfile.data.canViewPosts, false);
        assert.equal(privateProfile.data.canViewShelf, false);

        const blockedPosts = await bob.client.request(`/api/v1/profiles/${alice.id}/posts`);
        assert.equal(blockedPosts.status, 403);

        const blockedShelfByProfile = await bob.client.request(`/api/v1/profiles/${alice.id}/shelf`);
        assert.equal(blockedShelfByProfile.status, 403);
    });
});