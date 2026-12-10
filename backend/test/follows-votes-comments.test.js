const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { getPool } = require('../src/db');
const {
    startTestServer,
    stopTestServer,
    registerTestUser,
    cleanupTestUsers,
} = require('./helpers');

describe('Moduł obserwowania, głosów i komentarzy', () => {
    let server;
    let baseUrl;
    let alice;
    let bob;
    let carol;
    let admin;
    const createdUserIds = [];

    before(async () => {
        ({ server, baseUrl } = await startTestServer());
        alice = await registerTestUser(baseUrl, 's_a', createdUserIds);
        bob = await registerTestUser(baseUrl, 's_b', createdUserIds);
        carol = await registerTestUser(baseUrl, 's_c', createdUserIds);
        admin = await registerTestUser(baseUrl, 's_adm', createdUserIds);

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

    it('obsługuje prośby pending, odrzucenie, akceptację, scope=following oraz usunięcie obserwującego', async () => {
        // Próba obserwowania samego siebie zwraca 400.
        const selfFollow = await alice.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'POST',
        });
        assert.equal(selfFollow.status, 400);

        // Alice ustawia profil prywatny i publikuje wpis.
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: true },
        });
        const postRes = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'free', body: 'Prywatny wpis tylko dla zaakceptowanych' },
        });
        assert.equal(postRes.status, 201);
        const postId = postRes.data.id;

        // Bob i Carol wysyłają prośby o obserwowanie (idempotentne ponowienie zwraca 200).
        const bobReq = await bob.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'POST',
        });
        assert.equal(bobReq.status, 201);
        assert.equal(bobReq.data.status, 'pending');

        const bobReqAgain = await bob.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'POST',
        });
        assert.equal(bobReqAgain.status, 200);
        assert.equal(bobReqAgain.data.status, 'pending');

        const carolReq = await carol.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'POST',
        });
        assert.equal(carolReq.status, 201);
        assert.equal(carolReq.data.status, 'pending');

        // Alice widzi 2 oczekujące prośby w liczniku profilu i na liście próśb.
        const aliceMe = await alice.client.request('/api/v1/profiles/me');
        assert.equal(aliceMe.status, 200);
        assert.equal(aliceMe.data.pendingRequestsCount, 2);

        const requestsList = await alice.client.request('/api/v1/profiles/me/follow-requests');
        assert.equal(requestsList.status, 200);
        assert.equal(requestsList.data.items.length, 2);

        // Przed akceptacją Bob nie ma dostępu do list obserwujących ani wpisu Alice.
        const blockedFollowers = await bob.client.request(`/api/v1/profiles/${alice.id}/followers`);
        assert.equal(blockedFollowers.status, 403);
        const blockedPost = await bob.client.request(`/api/v1/posts/${postId}`);
        assert.equal(blockedPost.status, 404);

        // Alice odrzuca prośbę Carol i akceptuje Boba.
        const rejectCarol = await alice.client.request(
            `/api/v1/profiles/me/follow-requests/${carol.id}`,
            { method: 'DELETE' }
        );
        assert.equal(rejectCarol.status, 204);

        const acceptBob = await alice.client.request(
            `/api/v1/profiles/me/follow-requests/${bob.id}/accept`,
            { method: 'POST' }
        );
        assert.equal(acceptBob.status, 200);
        assert.equal(acceptBob.data.status, 'accepted');

        // Po akceptacji Bob widzi wpis na tablicy obserwowanych oraz listę obserwujących.
        const followingFeed = await bob.client.request('/api/v1/posts?scope=following');
        assert.equal(followingFeed.status, 200);
        assert.ok(followingFeed.data.items.some((item) => item.id === postId));

        const followersVisible = await bob.client.request(`/api/v1/profiles/${alice.id}/followers`);
        assert.equal(followersVisible.status, 200);
        assert.ok(followersVisible.data.items.some((item) => item.id === bob.id));

        const aliceAfter = await alice.client.request('/api/v1/profiles/me');
        assert.equal(aliceAfter.data.pendingRequestsCount, 0);
        assert.equal(aliceAfter.data.followersCount, 1);

        // Alice usuwa Boba z obserwujących — Bob ponownie traci dostęp.
        const removeFollower = await alice.client.request(
            `/api/v1/profiles/me/followers/${bob.id}`,
            { method: 'DELETE' }
        );
        assert.equal(removeFollower.status, 204);

        const postAfterRemoval = await bob.client.request(`/api/v1/posts/${postId}`);
        assert.equal(postAfterRemoval.status, 404);
    });

    it('automatycznie akceptuje oczekujące prośby po zmianie profilu z prywatnego na publiczny', async () => {
        // Alice wciąż ma profil prywatny — Carol wysyła nową prośbę.
        const carolReq = await carol.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'POST',
        });
        assert.equal(carolReq.status, 201);
        assert.equal(carolReq.data.status, 'pending');

        // Przełączenie na publiczny akceptuje oczekującą prośbę Carol.
        const makePublic = await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: false },
        });
        assert.equal(makePublic.status, 200);
        assert.equal(makePublic.data.pendingRequestsCount, 0);
        assert.equal(makePublic.data.followersCount, 1);

        const followers = await carol.client.request(`/api/v1/profiles/${alice.id}/followers`);
        assert.equal(followers.status, 200);
        assert.ok(followers.data.items.some((item) => item.id === carol.id));

        // Carol przestaje obserwować Alice.
        const unfollow = await carol.client.request(`/api/v1/profiles/${alice.id}/follow`, {
            method: 'DELETE',
        });
        assert.equal(unfollow.status, 200);
        assert.equal(unfollow.data.status, null);
    });

    it('obsługuje głosy +1/-1, zmianę i cofnięcie głosu oraz blokuje głosowanie na ukryty post', async () => {
        const postRes = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'free', body: 'Wpis do testu głosowania' },
        });
        assert.equal(postRes.status, 201);
        const postId = postRes.data.id;

        // Błędna wartość głosu zwraca 400.
        const invalidVote = await bob.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'PUT',
            body: { value: 2 },
        });
        assert.equal(invalidVote.status, 400);

        // Bob daje +1, Alice daje -1, Bob zmienia na -1, Alice cofa głos.
        const bobUp = await bob.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'PUT',
            body: { value: 1 },
        });
        assert.equal(bobUp.status, 200, JSON.stringify(bobUp.data));
        assert.deepEqual(bobUp.data, { score: 1, myVote: 1 });

        const aliceDown = await alice.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'PUT',
            body: { value: -1 },
        });
        assert.equal(aliceDown.status, 200);
        assert.deepEqual(aliceDown.data, { score: 0, myVote: -1 });

        const bobDown = await bob.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'PUT',
            body: { value: -1 },
        });
        assert.equal(bobDown.status, 200);
        assert.deepEqual(bobDown.data, { score: -2, myVote: -1 });

        const aliceWithdraw = await alice.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'DELETE',
        });
        assert.equal(aliceWithdraw.status, 200);
        assert.deepEqual(aliceWithdraw.data, { score: -1, myVote: null });

        // Po przełączeniu profilu na prywatny nieobserwujący Bob dostaje 404.
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: true },
        });
        const hiddenVote = await bob.client.request(`/api/v1/posts/${postId}/vote`, {
            method: 'PUT',
            body: { value: 1 },
        });
        assert.equal(hiddenVote.status, 404);

        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: false },
        });
    });

    it('obsługuje komentarze, paginację kursorem, edycję, uprawnienia i moderację admina', async () => {
        const postRes = await alice.client.request('/api/v1/posts', {
            method: 'POST',
            body: { kind: 'free', body: 'Wpis do testu komentarzy' },
        });
        assert.equal(postRes.status, 201);
        const postId = postRes.data.id;

        const c1 = await bob.client.request(`/api/v1/posts/${postId}/comments`, {
            method: 'POST',
            body: { body: 'Pierwszy komentarz Boba' },
        });
        assert.equal(c1.status, 201);
        assert.equal(c1.data.editedAt, null);

        const c2 = await bob.client.request(`/api/v1/posts/${postId}/comments`, {
            method: 'POST',
            body: { body: 'Drugi komentarz Boba' },
        });
        assert.equal(c2.status, 201);

        // Paginacja kursorem po 1 komentarzu (kolejność rosnąca).
        const page1 = await alice.client.request(`/api/v1/posts/${postId}/comments?limit=1`);
        assert.equal(page1.status, 200);
        assert.equal(page1.data.items.length, 1);
        assert.equal(page1.data.items[0].id, c1.data.id);
        assert.equal(page1.data.nextCursor, c1.data.id);

        const page2 = await alice.client.request(
            `/api/v1/posts/${postId}/comments?limit=1&cursor=${page1.data.nextCursor}`
        );
        assert.equal(page2.status, 200);
        assert.equal(page2.data.items.length, 1);
        assert.equal(page2.data.items[0].id, c2.data.id);
        assert.equal(page2.data.nextCursor, null);

        // Alice nie może edytować ani usunąć komentarza Boba (403).
        const forbiddenEdit = await alice.client.request(
            `/api/v1/posts/${postId}/comments/${c1.data.id}`,
            { method: 'PATCH', body: { body: 'Próba edycji przez inną osobę' } }
        );
        assert.equal(forbiddenEdit.status, 403);

        const forbiddenDelete = await alice.client.request(
            `/api/v1/posts/${postId}/comments/${c1.data.id}`,
            { method: 'DELETE' }
        );
        assert.equal(forbiddenDelete.status, 403);

        // Bob edytuje własny komentarz (ustawia się editedAt) i usuwa pierwszy komentarz.
        const edited = await bob.client.request(
            `/api/v1/posts/${postId}/comments/${c2.data.id}`,
            { method: 'PATCH', body: { body: 'Zmieniona treść komentarza' } }
        );
        assert.equal(edited.status, 200);
        assert.equal(edited.data.body, 'Zmieniona treść komentarza');
        assert.ok(edited.data.editedAt);

        const bobDelete = await bob.client.request(
            `/api/v1/posts/${postId}/comments/${c1.data.id}`,
            { method: 'DELETE' }
        );
        assert.equal(bobDelete.status, 204);

        // Administrator może usunąć cudzy komentarz.
        const adminDelete = await admin.client.request(
            `/api/v1/posts/${postId}/comments/${c2.data.id}`,
            { method: 'DELETE' }
        );
        assert.equal(adminDelete.status, 204);

        // Na ukrytym poście prywatnego profilu Bob dostaje 404 na odczyt i dodawanie komentarzy.
        await alice.client.request('/api/v1/profiles/me', {
            method: 'PATCH',
            body: { isPrivate: true },
        });
        const hiddenList = await bob.client.request(`/api/v1/posts/${postId}/comments`);
        assert.equal(hiddenList.status, 404);

        const hiddenCreate = await bob.client.request(`/api/v1/posts/${postId}/comments`, {
            method: 'POST',
            body: { body: 'Komentarz do ukrytego posta' },
        });
        assert.equal(hiddenCreate.status, 404);
    });
});