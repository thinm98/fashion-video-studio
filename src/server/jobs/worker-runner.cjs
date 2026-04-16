/* eslint-disable @typescript-eslint/no-require-imports */
const { createJiti } = require("jiti");

const jiti = createJiti(__filename, {
  interopDefault: true,
});

const { runWorkerLoop } = jiti("./worker.ts");

runWorkerLoop().catch((error) => {
  console.error(error);
  process.exit(1);
});
