FROM python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
WORKDIR /app
COPY lite/requirements.lock .
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.lock
USER 10001
COPY lite/api.py lite/catalog.py lite/worker.py /app/
COPY content/problems/ /problems/
COPY content/topics/ /topics/
