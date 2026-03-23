import { createServer } from "./src/server.js";

const { app, config } = await createServer();

app.listen(config.port, () => {
  console.log(`WhatsApp-menss listening on http://localhost:${config.port}`);
  console.log(`Provider: ${config.dataProvider}`);
});
