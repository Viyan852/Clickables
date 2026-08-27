const fs = require("fs");
const path = require("path");

const gamesDir = path.join(process.cwd(), "games");
const tilesDir = path.join(process.cwd(), "assets", "tiles");
const outputFile = path.join(process.cwd(), "games.json");

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".gif"];

function titleFromFilename(filename) {
    return filename
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, char => char.toUpperCase());
}

function getGames() {
    if (!fs.existsSync(gamesDir)) {
        console.error("games/ directory not found.");
        process.exit(1);
    }

    const files = fs.readdirSync(gamesDir);

    const games = [];

    for (const file of files) {
        const extension = path.extname(file).toLowerCase();

        if (extension !== ".html") {
            continue;
        }

        const slug = path.basename(file, ".html");

        let tile = null;

        for (const imageExtension of IMAGE_EXTENSIONS) {
            const possibleTile = path.join(
                tilesDir,
                `${slug}${imageExtension}`
            );

            if (fs.existsSync(possibleTile)) {
                tile = `assets/tiles/${slug}${imageExtension}`;
                break;
            }
        }

        games.push({
            id: slug,
            title: titleFromFilename(file),
            url: `games/${file}`,
            thumbnail: tile
        });
    }

    games.sort((a, b) =>
        a.title.localeCompare(b.title)
    );

    return games;
}

const games = getGames();

fs.writeFileSync(
    outputFile,
    JSON.stringify(games, null, 2),
    "utf8"
);

console.log(`Generated games.json with ${games.length} games.`);

for (const game of games) {
    if (!game.thumbnail) {
        console.warn(
            `Warning: No thumbnail found for "${game.title}" (${game.id})`
        );
    }
}