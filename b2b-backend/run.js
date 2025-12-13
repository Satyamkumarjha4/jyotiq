// run.js
const { exec } = require("child_process");

function run(command) {
  return new Promise((resolve, reject) => {
    const process = exec(command, { shell: true });

    process.stdout.on("data", (data) => console.log(data.trim()));
    process.stderr.on("data", (data) => console.error(data.trim()));

    process.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} failed with exit code ${code}`));
    });
  });
}

(async () => {
  try {
    console.log("📦 Installing dependencies...");
    await run("npm install");

    console.log("🔧 Generating Prisma Client...");
    await run("npx prisma generate");

    console.log("🟥 Starting Redis (Ubuntu)...");
    
    // Start Redis in background (non-blocking)
    await run("sudo service redis-server start");

    // If your Ubuntu uses systemd instead of service, use this one:
    // await run("sudo systemctl start redis-server");

    console.log("🚀 Starting development server...");
    await run("npm run dev");

  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
})();
