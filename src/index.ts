import cors from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { Config } from "./config";
import { musicApiRoute } from "./musicapi";
import { logger } from "@grotto/logysia";


const app = new Elysia();

app.use(cors(
  {
    origin: ["https://flwn.dev", "https://basil.florist"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  },
));
app.use(openapi({
  documentation: {
    info: {
      title: "FLWN Music API",
      version: process.version,
    },
  },
}));
app.use(logger({
  logIP: false,
  writer: {
    write(msg: string) {
      if (msg.includes("favicon.ico")) return;
      console.log(msg)
    }
  }
}))

app.get("/health", () => "OK!");
app.use(musicApiRoute);
app.listen(Config.port);

console.log(`API running on ${Config.host}`);