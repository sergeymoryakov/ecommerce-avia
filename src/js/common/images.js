// Product photos: file name (e.g. "img_eng_01.jpeg") → URL that works in dev and in the build.
// Vite finds every photo in src/images/ at build time (import.meta.glob).

const imageModules = import.meta.glob("../../images/*.jpeg", {
    eager: true,
    import: "default",
});

// Turn "../../images/img_eng_01.jpeg" keys into plain "img_eng_01.jpeg" keys
const imageUrlsByName = new Map(
    Object.entries(imageModules).map(([path, url]) => [
        path.split("/").pop(),
        url,
    ])
);

// Neutral grey placeholder (inline SVG), shown when a photo name is unknown
const PLACEHOLDER_IMAGE =
    "data:image/svg+xml," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
            '<rect width="100%" height="100%" fill="#e5e7eb"/>' +
            '<text x="50%" y="50%" fill="#6b7280" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle">No photo</text>' +
            "</svg>"
    );

export const getImageUrl = (imageName) =>
    imageUrlsByName.get(imageName) ?? PLACEHOLDER_IMAGE;
