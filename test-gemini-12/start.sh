#!/usr/bin/env bash
set -e

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "🐼 Initializing Panda Fact Engine..."

if [ ! -d ".venv" ]; then
    echo "Creating virtual environment..."
    uv venv .venv --python python3.12
    uv pip install --python .venv torch transformers datasets peft accelerate fastapi uvicorn jinja2
fi

if [ ! -f "data/panda_facts.jsonl" ]; then
    echo "Generating Panda facts dataset..."
    .venv/bin/python generate_dataset.py
fi

echo "🚀 Starting Web UI server on http://127.0.0.1:8000 ..."
exec .venv/bin/python -m uvicorn server:app --host 127.0.0.1 --port 8000
