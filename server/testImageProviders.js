const {
  searchProvider
} = require("./imageProviders");

async function main() {
  const query =
    process.argv.slice(2).join(" ") ||
    "university library";

  const providers = [
    "pixabay",
    "unsplash",
    "openverse",
    "wikimedia"
  ];

  console.log(
    "\nUNLIVED — IMAGE ENGINE TEST"
  );

  console.log("Query:", query);
  console.log("-------------------------");

  const results = await Promise.all(
    providers.map(async name => {
      const start = Date.now();

      const photos = await searchProvider(
        name,
        query
      );

      return {
        provider: name,
        results: photos.length,

        duration:
          `${((Date.now() - start) / 1000).toFixed(1)}s`,

        status:
          photos.length > 0
            ? "OK"
            : "NO RESULTS"
      };
    })
  );

  console.table(results);

  const total = results.reduce(
    (sum, item) => sum + item.results,
    0
  );

  console.log(
    `Total photographs found: ${total}`
  );
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});