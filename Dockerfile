# syntax=docker/dockerfile:1
# 前端 Vue 3 + Vite 构建产物需先存在于 src/dispatch/web/static（CI 的 docker job 会先执行 pnpm build）。
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    DISPATCH_WEB_CONFIG=/app/configs/experiment-smoke.yaml \
    DISPATCH_WEB_DATA_DIR=/app/results/web_state

WORKDIR /app
COPY pyproject.toml README.md ./
COPY src ./src
COPY configs ./configs

RUN pip install --no-cache-dir . \
    && useradd --create-home --uid 10001 dispatch \
    && mkdir -p /app/results/web_state \
    && chown -R dispatch:dispatch /app
USER dispatch

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=4s --start-period=8s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=2)" || exit 1

CMD ["uvicorn", "dispatch.web.app:app", "--host", "0.0.0.0", "--port", "8000"]
