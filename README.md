# Study Tracker

## Run with Docker
1. Copy `.env.example` to `.env` and set `MONGO_USER`, `MONGO_PASSWORD` (letters and digits).
2. `docker compose up -d --build`
3. Seed: `docker compose exec api node seed.js`
4. Open http://localhost:8080 (or the `WEB_PORT` you set; my run used 8081 because 8080 was taken)

## Run without Docker
- MongoDB: `docker run -d --name study-mongo -p 127.0.0.1:27017:27017 mongo:8`
- Server (port 3000): copy `server/.env.example` to `server/.env`, then `npm install` and `npm run dev` in `server/`
- Client (port 5173): `npm install` and `npm run dev` in `client/`. Vite proxies `/api` to port 3000.

The server loads `.env` with Node's `--env-file`, because it is built in and needs no extra package.

## Files
- `server/routes/courses.js`, `tasks.js`: one router per resource
- `server/middleware/`: `HttpError`, `notFound` (unknown URL to 404), `errorHandler` (one JSON error shape)
- `server/config.js`: the only reader of the environment in the server (except `seed.js`)
- `client/src/api/`: fetch wrapper and API calls

## Evidence
Response headers are omitted and long lists are shortened with `...`. Request bodies are in small JSON files because of PowerShell quoting.

### 1. Published ports
```
> docker compose ps
NAME                    SERVICE   STATUS                    PORTS
study-tracker-api-1     api       Up 11 minutes
study-tracker-mongo-1   mongo     Up 11 minutes (healthy)   27017/tcp
study-tracker-nginx-1   nginx     Up 7 minutes              0.0.0.0:8081->80/tcp, [::]:8081->80/tcp
```
(IMAGE, COMMAND and CREATED columns removed.) Only nginx is published; `27017/tcp` is internal.

### 2. Errors
Malformed JSON (`bad.json`: `{bozuk`)
```
> curl.exe -s -i -X POST http://localhost:8081/api/courses -H "Content-Type:application/json" -d "@bad.json"
HTTP/1.1 400 Bad Request

{"error":{"status":400,"message":"Invalid JSON","details":[]}}
```
Malformed id
```
> curl.exe -s -i http://localhost:8081/api/tasks/123
HTTP/1.1 400 Bad Request

{"error":{"status":400,"message":"Invalid id","details":[]}}
```
Unknown id
```
> curl.exe -s -i http://localhost:8081/api/tasks/000000000000000000000000
HTTP/1.1 404 Not Found

{"error":{"status":404,"message":"Task not found","details":[]}}
```
Validation failure (`val.json`: `{"title":""}`)
```
> curl.exe -s -i -X POST http://localhost:8081/api/tasks -H "Content-Type:application/json" -d "@val.json"
HTTP/1.1 400 Bad Request

{"error":{"status":400,"message":"Validation failed","details":[{"field":"title","message":"Path `title` is required."},{"field":"course","message":"Path `course` is required."}]}}
```
Duplicate course code
```
> curl.exe -s -i -X POST http://localhost:8081/api/courses -H "Content-Type:application/json" -d "@dup.json"
HTTP/1.1 409 Conflict

{"error":{"status":409,"message":"Duplicate value","details":[]}}
```
Deleting a course that has tasks
```
> curl.exe -s -i -X DELETE http://localhost:8081/api/courses/6b2d7c6f6f9242e1f3d34971
HTTP/1.1 409 Conflict

{"error":{"status":409,"message":"Course still has tasks","details":[]}}
```
Unknown URL
```
> curl.exe -s -i http://localhost:8081/api/yok
HTTP/1.1 404 Not Found

{"error":{"status":404,"message":"Cannot GET /api/yok","details":[]}}
```

### 3. Task listing
Status filter
```
> curl.exe -s -i "http://localhost:8081/api/tasks?status=todo"
HTTP/1.1 200 OK

{"items":[...],"page":1,"limit":10,"total":4}
```
Course filter
```
> curl.exe -s -i "http://localhost:8081/api/tasks?course=6b2d7c6f6f9242e1f3d34971"
HTTP/1.1 200 OK

{"items":[{"title":"Build the React client","status":"todo",...},{"title":"Write the Express API","status":"todo",...}],"page":1,"limit":10,"total":2}
```
Page two
```
> curl.exe -s -i "http://localhost:8081/api/tasks?limit=2&page=2"
HTTP/1.1 200 OK

{"items":[{"title":"Build the React client",...},{"title":"Write the Express API",...}],"page":2,"limit":2,"total":4}
```

### 4. Persistence
```
> curl.exe -s -i -X POST http://localhost:8081/api/tasks -H "Content-Type:application/json" -d "@task.json"
HTTP/1.1 201 Created

{"title":"Persistence test",...,"status":"todo","id":"6b2d805525fe9a989c2cd8b6"}
```
```
> docker compose down
> docker compose up -d
> curl.exe -s -i "http://localhost:8081/api/tasks?limit=1"
HTTP/1.1 200 OK

{"items":[{"title":"Persistence test",...,"id":"6b2d805525fe9a989c2cd8b6"}],"page":1,"limit":1,"total":5}
```
`docker compose down -v` would also have deleted the named volume, so the task would be gone.

### 5. Client refresh
Refreshing on `/courses/<id>` shows the course page again.

![Refresh on a course page](refresh.png)

### 6. API stopped
```
> docker compose stop api
> curl.exe -s -i http://localhost:8081/api/tasks
HTTP/1.1 502 Bad Gateway
Content-Type: text/html

<center><h1>502 Bad Gateway</h1></center>
```
nginx is still running but cannot reach the API, so nginx itself answers 502 with its own HTML page. Then `docker compose start api`.

### 7. Authentication
```
> docker compose exec mongo mongosh --quiet --eval "db.adminCommand('listDatabases')"
MongoServerError: Command listDatabases requires authentication
```
```
> docker compose exec mongo mongosh -u <user> -p --authenticationDatabase admin --quiet --eval "db.adminCommand('listDatabases')"
{
databases: [
    { name: 'admin', sizeOnDisk: Long('102400'), empty: false },
    { name: 'config', sizeOnDisk: Long('106496'), empty: false },
    { name: 'local', sizeOnDisk: Long('81920'), empty: false },
    { name: 'study-tracker', sizeOnDisk: Long('184320'), empty: false }
  ],
  totalSize: Long('475136'),
  totalSizeMb: Long('0'),
  ok: 1
}
```

## Reasoning questions
1. `app.js` only builds the Express app, while `server.js` connects to the database and starts listening. This keeps startup separate from the request logic, and the app can be used without opening a port.
2. Express runs middleware in registration order. The error handler must come after the routers to receive their errors; registered before them, it would be skipped and Express would answer with its default HTML error page.
3. `/courses/:id` is a React Router path, not a file on disk, so a plain file server answers 404. `try_files` falls back to `index.html`, and React Router then shows the right page.
4. In Compose every service is a separate container reachable by its service name. Inside the API container `localhost` means the API container itself, where no MongoDB runs.
5. Only the API needs the database, over the internal network. Docker writes its own firewall rules for published ports, so a host firewall such as ufw can be bypassed.
6. With Express one process serves both the files and the API, which is simple and fits small projects. nginx serves static files efficiently and proxies the API, which fits projects where the parts are built and deployed separately.
7. `down` removes containers and the network but keeps named volumes. `down -v` removes the volumes too, deleting the database data.

## Self-study
- Waiting for MongoDB: I used a `healthcheck` that pings with `mongosh`, and `depends_on` with `condition: service_healthy`, so the API starts after the database answers. `restart: unless-stopped` covers later crashes.
- Pagination: `sort` orders, `skip` jumps over earlier pages, `limit` sets the page size and `countDocuments` gives the total. A maximum stops one request from loading the whole collection.
- Compose environment: `${VAR}` is filled in from the root `.env` when Compose reads the file, `environment` sets variables inside a container, and `env_file` passes a whole file to it. I used interpolation with `environment`.

## Challenges
- PowerShell blocked `npm.ps1`, so I used `npm.cmd`.
- Some new files were empty because they were not pasted and saved, so the server exited or reported a missing variable.
- A curl command broke into two lines and returned 404 instead of 400.
- Port 8080 was already in use, so I set `WEB_PORT=8081`.
