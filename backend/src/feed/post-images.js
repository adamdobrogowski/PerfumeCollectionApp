const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const multer = require('multer');

const MAX_IMAGES_PER_POST = 4;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const UPLOADS_DIR = path.resolve(__dirname, '..', '..', 'uploads', 'posts');

const uploadPostImages = multer({
    storage: multer.memoryStorage(),
    limits: {
        files: MAX_IMAGES_PER_POST,
        fileSize: MAX_IMAGE_SIZE_BYTES,
    },
}).array('images', MAX_IMAGES_PER_POST);

function detectImageFormat(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return null;
    }
    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return { mimeType: 'image/jpeg', ext: '.jpg' };
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
    ) {
        return { mimeType: 'image/png', ext: '.png' };
    }
    // WebP: RIFF....WEBP
    if (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
        return { mimeType: 'image/webp', ext: '.webp' };
    }
    return null;
}

function validateUploadedImages(files) {
    if (!files || files.length === 0) {
        return { images: [] };
    }
    if (files.length > MAX_IMAGES_PER_POST) {
        return {
            error: `Możesz dodać maksymalnie ${MAX_IMAGES_PER_POST} zdjęcia do jednego posta.`,
        };
    }

    const validated = [];
    for (const file of files) {
        if (!file.buffer || file.buffer.length === 0) {
            return { error: 'Przesłany plik graficzny jest pusty.' };
        }
        if (file.buffer.length > MAX_IMAGE_SIZE_BYTES) {
            return { error: `Każde zdjęcie może mieć maksymalnie ${MAX_IMAGE_SIZE_MB} MB.` };
        }
        const format = detectImageFormat(file.buffer);
        if (!format) {
            return { error: 'Dozwolone są wyłącznie zdjęcia w formacie JPEG, PNG lub WebP.' };
        }
        validated.push({
            buffer: file.buffer,
            mimeType: format.mimeType,
            ext: format.ext,
            byteSize: file.buffer.length,
        });
    }

    return { images: validated };
}

function getImageFilePath(storageKey) {
    return path.join(UPLOADS_DIR, path.basename(storageKey));
}

async function saveImagesToDisk(validatedImages) {
    if (validatedImages.length === 0) {
        return [];
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const saved = [];

    try {
        for (const image of validatedImages) {
            const storageKey = `${crypto.randomUUID()}${image.ext}`;
            await fs.writeFile(getImageFilePath(storageKey), image.buffer, { flag: 'wx' });
            saved.push({
                storageKey,
                mimeType: image.mimeType,
                byteSize: image.byteSize,
            });
        }
        return saved;
    } catch (err) {
        await removeImagesFromDisk(saved.map((item) => item.storageKey));
        throw err;
    }
}

async function removeImagesFromDisk(storageKeys) {
    if (!storageKeys || storageKeys.length === 0) {
        return;
    }
    await Promise.all(
        storageKeys.map(async (storageKey) => {
            try {
                await fs.unlink(getImageFilePath(storageKey));
            } catch (err) {
                if (err.code !== 'ENOENT') {
                    console.error(`Nie udało się usunąć pliku ${storageKey}:`, err.message);
                }
            }
        })
    );
}

module.exports = {
    MAX_IMAGES_PER_POST,
    MAX_IMAGE_SIZE_MB,
    uploadPostImages,
    validateUploadedImages,
    getImageFilePath,
    saveImagesToDisk,
    removeImagesFromDisk,
};