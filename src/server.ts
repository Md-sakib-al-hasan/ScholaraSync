import { Server } from "http";
import app from "./app";
import config from "./config";
import { seedSuperAdmin } from "./app/utils/seed";

const port = config.port;

async function main() {
    await seedSuperAdmin();
    const server: Server = app.listen(port, () => {
        console.log(`ScholaraSync server is running on port ${port}`)
    })
}

main()