# Background trip planning

Flask accepts a job, RabbitMQ queues it, and a Celery worker runs the existing
LangGraph. MongoDB holds job progress/results and the graph's approval checkpoints.
The recommender polls every 1.5 seconds and shows places after the map stage,
while accommodation, weather, budget and itinerary work continues.

## Run with Docker Desktop on Windows

1. Start Docker Desktop with Linux containers.
2. Keep your provider keys in `backend/.env`; see `backend/.env.queue.example`.
   Compose connects both API and worker to the included local MongoDB by default,
   independently of any old Atlas URI in `backend/.env`. Local data is separate
   from Atlas data; existing Atlas credentials and data are not modified.
   To use a working Atlas cluster instead, set `DOCKER_MONGODB_URI` in the project
   root `.env` or host environment. `DOCKER_CELERY_RESULT_BACKEND` optionally
   overrides the result store; otherwise it uses the same Docker database URI.
   A URI containing `localhost` or `127.0.0.1` points inside each container;
   use `mongodb` for the included database.
3. From the project root:

   ```sh
   docker compose up --build -d
   docker compose logs -f worker
   ```

4. In a second terminal, start the frontend:

   ```sh
   cd frontend
   npm run dev
   ```

API: `http://127.0.0.1:8000`. RabbitMQ management: `http://127.0.0.1:15672`
(local development credentials: `travel` / `travel-dev`). The API and worker
container share the same runtime image. The existing Windows MCP paths are now
resolved from the checkout and Python interpreter, including in Linux containers.
The Google Maps MCP tool uses Node/npx and may download its package on first use.

Stop with `docker compose down`; named volumes retain queued messages and data.
Do not use `down -v` unless you intend to delete the local databases/queues.

## Existing backend environment / WSL

Install only the additional queue dependencies into an otherwise working backend:

```sh
python -m pip install -r backend/requirements-queue.txt
```

For a clean backend environment, use `backend/requirements-runtime.txt`. The old
`requirements.txt` includes development/notebook packages and conflicting pins,
so the container intentionally uses the smaller runtime requirements.

Run RabbitMQ and MongoDB locally or with `docker compose up -d rabbitmq mongodb`.
For Python running outside Docker, use `127.0.0.1` in MongoDB and broker URLs.
Start Flask in one terminal and the worker in Linux/WSL in another:

```sh
cd backend
python app.py
# Second terminal in backend, using its own Linux/WSL Python environment:
python -m celery -A celery_app worker --loglevel=INFO --concurrency=2
```

Celery does not officially support native Windows workers; use the Docker worker
or a Linux/WSL environment. `AVIATIONSTACK_PYTHON` and `WEATHER_MCP_PYTHON` may
override the subprocess interpreter if the MCP tools use a separate environment.

## HTTP contract

| Endpoint | Response |
| --- | --- |
| `POST /api/plan` | Original synchronous response, unchanged |
| `POST /api/approve` | Original synchronous response, unchanged |
| `POST /api/plan/jobs` | `202` with `job_id`, `thread_id`, `status_url` |
| `POST /api/approve/jobs` | `202` with the same job fields |
| `GET /api/jobs/<job_id>` | `queued`, `running`, `succeeded`, or `failed` |

The new POST routes accept the same input fields as their synchronous counterparts.
Running responses include `progress.stages`, `elapsed_seconds`, `stage_seconds`,
and a compact `partial_payload`. Successful responses include `payload`, which
contains the original `thread_id`, `result`, and `waiting_for_approval` fields.
Use that `thread_id` when approving; the worker resumes the MongoDB checkpoint.
Unknown job IDs return 404. Queue/result-store outages return 503. Failures return
a safe message rather than exposing upstream exception contents.

The frontend's original `createPlan` and `submitApproval` helpers are retained.
The recommender uses `createPlanInBackground` / `submitApprovalInBackground`.
Polling stops when the page unmounts, a new request starts, or a 16-minute timeout
is reached. Stopping polling does not cancel a queued or running worker task.
Workers have a 14-minute soft limit and a 15-minute hard limit. Jobs do not retry
automatically, to avoid replaying paid LLM calls or approval actions. RabbitMQ
durably queues jobs that have not started; worker-crash recovery is not claimed.

This change moves work out of HTTP requests and exposes earlier results. It does
not parallelize the existing agents or remove their model/search/image calls.
`stage_seconds` provides measurements for the next optimization pass.

## Offline checks

```sh
python -m unittest discover -s backend/tests -p test_planning_*.py
node --test frontend/tests/planning-api.test.mjs
cd frontend
npm run build
```

The contract tests use fake queue adapters and never call external LLM APIs.
When LangGraph is installed, an additional test checks streaming, interrupts, and
approval/revision using a real local graph with an in-memory checkpointer.
For a real broker/worker/result-store check without provider calls:

```sh
docker compose exec -T worker python scripts/check_queue.py
```

This sends a small echo task through RabbitMQ and the running worker, verifies
queued/progress/completed job status through the API, and removes its own result afterward.
It also loads the travel graph inside an actual worker task. Starting Celery with
`python -m celery` keeps the backend directory on Python's import path for lazy
imports after the worker has forked.
It does not generate a travel recommendation or test model/provider credentials.

If the Flask API is running on the host instead of in Docker, the task-process
check can run independently:

```sh
docker compose exec -T worker python scripts/check_queue.py --runtime-only
```

For a live check after configuration, submit a trip from the recommender, watch
the stage list update, then approve it and verify the final plan uses the same
thread. This live check uses your configured API providers.

References: [Flask background tasks](https://flask.palletsprojects.com/en/stable/patterns/celery/),
[Celery MongoDB backend](https://docs.celeryq.dev/en/stable/userguide/configuration.html#mongodb-backend-settings),
[LangGraph streaming](https://docs.langchain.com/oss/python/langgraph/streaming).
