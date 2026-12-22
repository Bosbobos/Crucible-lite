FROM python:3.11-slim@sha256:07d4824036af339fa1b6ef769cc99d9c10a141769538b52b3b597c84f7a7b535
WORKDIR /app
COPY lite/requirements.lock .
RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.lock
USER 10001
COPY lite/api.py lite/catalog.py lite/worker.py /app/
COPY content/problems/P-001.yaml content/problems/P-003.yaml content/problems/P-004.yaml content/problems/P-005.yaml /problems/
COPY content/topics/d140-ch02-calculating-chances/ /topics/d140-ch02-calculating-chances/
COPY content/topics/d140-ch08-expectation/ /topics/d140-ch08-expectation/
