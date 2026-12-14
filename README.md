# Assignment 8 – Study Programme Information Server (Node.js + Express 5)

**Student:** Abdurrahman Gözen – 230408029
**Course:** CMP309 Web Programming

## How to install and run
```
npm install          # installs express (node_modules is not in the repository)
npm start            # node server.js
npm run dev          # node --watch server.js  (restarts automatically on file changes)
```
The server listens on `process.env.PORT`, or on port 3000 when `PORT` is not set:
```
PORT=4000 npm start
```
Then open http://localhost:3000 in the browser.

## File organization
```
assignment8/
├─ public/
│  ├─ index.html      Page about the programme, one button per API route, a <pre> for the result
│  ├─ styles.css      External stylesheet
│  └─ app.js          fetch() calls with relative URLs, shows status code and body
├─ server.js          Express app: data, middleware, routes, static files, 404 fallback
├─ package.json       "type": "module", express dependency, start/dev scripts
├─ package-lock.json  Exact dependency versions (committed)
├─ .gitignore         node_modules/ and .env
└─ README.md
```

## Routes
| Method and path | Response |
|---|---|
| GET `/` | `public/index.html` (express.static) |
| GET `/hello` | text: `Hello from Abdurrahman's server` |
| GET `/robots.txt` | plain text with `Content-Type: text/plain` |
| GET `/old-page` | 302 redirect to `/hello` |
| GET `/api/courses` | JSON array of 4 courses (`id`, `title`, `credits`) |
| GET `/api/status` | `{ status, nodeVersion, uptimeSeconds }` from `process.version` and `process.uptime()` |
| GET `/api/headers` | echoes the `User-Agent` and `Accept` request headers |
| POST `/api/subscribe` | 201 `{ "subscribed": true }` |
| GET `/api/admin` | 403 `{ "error": "Forbidden" }` |
| GET `/api/stats` | `{ "requestsServed": <number> }` |
| anything else | 404: JSON `{ "error": "Not found" }` under `/api`, plain text otherwise |

## Middleware and order
`server.js` registers, in this order:
1. **requestLogger** – prints `[timestamp] METHOD URL` and calls `next()`.
2. **requestCounter** – increases `requestsServed` and calls `next()`.
3. **express.static** for `public/`.
4. The routes.
5. The **404 fallback** (`app.use` with no path), last.

The logger and counter are first so that *every* request is logged and counted before anything
can answer it. **Counting rule:** every request that reaches the server is counted – static files
(`/`, `/styles.css`, `/app.js`), API calls, redirects and 404s, including the `/api/stats` request
itself. I chose this because the counter means "requests served by this server", and a static
file or a 404 is also work the server did. (If the counter were placed after `express.static`,
static files would not be counted, because `express.static` answers them and does not call
`next()`.)

The 404 fallback must be last: Express tries handlers in the order they were registered, and the
fallback matches every path, so anything registered after it can never be reached.
The server uses `import.meta.url` to build the absolute path of `public/`, so it works no matter
which folder it is started from (I tested it by starting it from `/tmp`).

## Testing evidence (`curl --include`)
```
$ curl --include http://localhost:3000/api/courses
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 207
ETag: W/"cf-i3z0Odtnjhu0Z+Py8YQmt4uaszA"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"title":"Introduction to Programming","credits":6},{"id":2,"title":"Web Programming","credits":5},{"id":3,"title":"Database Systems","credits":5},{"id":4,"title":"Software Engineering","credits":4}]

$ curl --include -X POST http://localhost:3000/api/subscribe
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 19
ETag: W/"13-oWAPIqDXuocNexKhPYW9ayyk98c"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"subscribed":true}

$ curl --include http://localhost:3000/api/admin
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-TLNzmZqKxaTuFdX/dVWWPBu44/c"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden"}

$ curl --include http://localhost:3000/old-page
HTTP/1.1 302 Found
X-Powered-By: Express
Location: /hello
Vary: Accept
Content-Type: text/plain; charset=utf-8
Content-Length: 28
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Found. Redirecting to /hello

$ curl --include http://localhost:3000/api/nope
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}

$ curl --include http://localhost:3000/nope
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 21
ETag: W/"15-o+niRM6mpkOxJ7mcVvkkpvwkLEI"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Page not found: /nope

$ curl --include http://localhost:3000/robots.txt
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 35
ETag: W/"23-AFlBEdGVlEiTRhyly9yF5dDLJM0"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

User-agent: *
Disallow: /api/admin


$ curl --include http://localhost:3000/api/status
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-apP//GqSo4kshy8II8J2+2gQ4LQ"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"ok","nodeVersion":"v22.23.5","uptimeSeconds":2}

$ curl --include http://localhost:3000/api/headers
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 41
ETag: W/"29-VnAhJt4KiV0BsVpoESlDb+ygkyU"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"userAgent":"curl/8.5.0","accept":"*/*"}

$ curl --include http://localhost:3000/api/stats
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-377RHb+fs5m7JgR3meGKOe0hbQc"
Date: Mon, 14 Dec 2026 10:01:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"requestsServed":10}
```

## Reasoning questions

**Route order.** I moved the 404 fallback to the top of `server.js` (before the middleware and
the routes) and restarted. Every request then answered 404: `GET /api/courses` returned
`{"error":"Not found"}`, `GET /` and `GET /hello` returned `Page not found`. The server log did not
even show the requests, because the fallback answered before the logger ran. Express runs
handlers in registration order and stops at the first one that sends a response, so a handler
that matches everything hides everything after it.

**Middleware.** I removed `next()` from the logger. The server still printed the log line
(`[...] GET /`), but nothing else happened: the browser kept loading the page (the tab spinner
never stopped; my test browser gave up after 8 seconds), and `curl --max-time 5` ended with
exit code 28 (timeout) and no response. Without `next()` the request never reaches the next
handler and no response is ever sent, so the connection stays open.

**Status codes.** 201 Created tells the client that the request succeeded *and* created
something new (a subscription); 200 only says "OK". A missing page is 404 because the status code
is what programs (browsers, search engines, `fetch`'s `response.ok`, monitoring tools) look at; a
200 with an error message would tell them that the page exists and everything worked.

**Configuration.** The port is decided by the environment the server runs in. Another program
may already use 3000, and hosting platforms give the app a port through `PORT`. Reading it from
the environment lets the same code run anywhere without editing it; 3000 is only the fallback for
local development.

**Dependencies.** `node_modules` can be rebuilt exactly from `package.json` and
`package-lock.json`, it is very large, and it can contain platform-specific files. After cloning,
a teammate only has to run `npm install` (or `npm ci`) in the project folder and then `npm start`.

**Same origin.** If `index.html` is opened directly from disk (`file:///...`), the relative URL
`/api/courses` points to a file on the disk, not to the server, so every request fails. Even with
a full URL like `http://localhost:3000/api/courses`, the page's origin (`file://`) is different
from the server's origin, and the browser blocks the response because the server sends no CORS
headers. This restriction is called the **same-origin policy** (relaxed only through **CORS**).

## Self-study notes
- **Node version and uptime:** the Node documentation of the `process` object: `process.version`
  gives the version string (e.g. `v22.x`) and `process.uptime()` gives the running time in seconds
  (I round it with `Math.round`).
- **Content type for robots.txt:** `res.type('text/plain')` sets `Content-Type: text/plain;
  charset=utf-8` before `res.send()`. Without it Express would send `text/html` for a string.
- **Showing JSON nicely:** `JSON.stringify(data, null, 2)` adds line breaks and 2-space indentation;
  I put the result in a `<pre>` element so the spacing is kept.
- **Paths in ES modules:** `__dirname` does not exist in ES modules, so I build it with
  `path.dirname(fileURLToPath(import.meta.url))`.

## Challenges
- Understanding why the order of `app.use` lines changes the behaviour; the two experiments made it
  clear.
- Express 5 no longer accepts `app.get('*', ...)`, so the fallback is written as `app.use(...)`
  without a path.
- Deciding which requests the counter should include.
