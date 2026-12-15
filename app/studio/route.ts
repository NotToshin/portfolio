import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { authenticate, lifetime, valid } from "./session";
export const dynamic = "force-dynamic";
const cookie = "studio-access";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
};
function login(error = "") {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in · Toshin Studio</title>
 <link rel="stylesheet" href="/studio-assets/studio.css"></head>
 <body class="login"><main><form class="panel" action="/studio" method="post">
 <img width="70" height="70" alt="" src="/people/head.png"><small>Portfolio studio</small><h1>Welcome back.</h1>
 ${error ? '<div role="alert">' + error + "</div>" : ""}
 <label>Email<input type="email" name="email" autocomplete="username" required maxlength="254"></label>
 <label>Password<input type="password" name="password" autocomplete="current-password" required maxlength="256"></label>
 <button class="primary">Sign in</button><a href="/">Back to portfolio ↗</a></form></main></body></html>`,
    {
      headers: {
        ...headers,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy":
          "default-src 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
      },
    },
  );
}
export async function GET(req: NextRequest) {
  const script = req.nextUrl.searchParams.get("asset") === "client";
  if (!valid(req.cookies.get(cookie)?.value))
    return script ? new Response(null, { status: 401, headers }) : login();
  const asset = await readFile(
    process.cwd() + "/studio-private/" + (script ? "studio.js" : "index.html"),
    "utf8",
  );
  return new Response(asset, {
    headers: {
      ...headers,
      "Content-Type": script
        ? "application/javascript"
        : "text/html; charset=utf-8",
    },
  });
}
let active = 0;
export async function POST(req: NextRequest) {
  if (
    req.headers.get("origin") !== req.nextUrl.origin ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(req.headers.get("content-length")) > 4096
  )
    return new Response(null, { status: 403 });
  const data = new URLSearchParams(await req.text());
  let session = "";
  if (!data.has("logout")) {
    if (active >= 2) return login("Please wait a moment before trying again.");
    active++;
    try {
      session =
        (await authenticate(
          data.get("email") || "",
          data.get("password") || "",
        )) || "";
    } finally {
      active--;
    }
    if (!session) return login("Incorrect email or password.");
  }
  const res = new NextResponse(null, {
    status: 303,
    headers: { ...headers, Location: "/studio" },
  });
  res.cookies.set(cookie, session, {
    httpOnly: true,
    sameSite: "strict",
    secure: req.nextUrl.protocol === "https:",
    path: "/studio",
    maxAge: session ? lifetime : 0,
  });
  return res;
}
