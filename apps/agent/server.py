import os, json, time
from fastapi import FastAPI
from pydantic import BaseModel
import redis, httpx

from research import plan, fake_search_sources, stream_report

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
API_URL = os.getenv("API_URL", os.getenv("API_BASE_URL", os.getenv("AGENT_REPORT_API", ""))) or os.getenv("AGENT_BACK_API","")
# We'll post report back to the API using /reports endpoint we already have per thread.
API_SAVE_URL = os.getenv("API_SAVE_URL")  # optional direct url; else we'll skip persistence for now.

r = redis.from_url(REDIS_URL)
app = FastAPI()

class RunReq(BaseModel):
    threadId: str
    runId: str
    userId: str
    messageId: str

def emit(thread_id, run_id, payload: dict):
    chan = f"{thread_id}:{run_id}"
    r.publish(chan, json.dumps(payload))

@app.post("/run")
def run(req: RunReq):
    thread_id, run_id = req.threadId, req.runId

    # STEP 1: plan
    emit(thread_id, run_id, {"type":"trace","step":"plan","note":"Outlining steps"})
    p = plan("last 2 quarters vs peers")

    # STEP 2: search
    emit(thread_id, run_id, {"type":"trace","step":"search","note":"Finding investor relations pages"})
    sources = fake_search_sources("bank comparison")
    emit(thread_id, run_id, {"type":"sources","sources":sources})
    time.sleep(0.1)

    # STEP 3: synthesize/report (Gemini streaming)
    emit(thread_id, run_id, {"type":"trace","step":"synthesize","note":"Drafting report with citations"})
    report_md_accum = []

    for chunk in stream_report("Is HDFC Bank undervalued vs peers in last 2 quarters?"):
        report_md_accum.append(chunk)
        emit(thread_id, run_id, {"type":"report_chunk","format":"md","chunk":chunk})
        # live token-ish stream too
        for ch in chunk:
            emit(thread_id, run_id, {"type":"token","token":ch})

    full_report = "".join(report_md_accum)

    # Optional: save the report back to API (if you wire an endpoint).
    # In the Nest code we provided, /threads/:id/report/latest is read-only. To save, you can add POST /reports.
    # For now we skip persistence and just send 'done'; web can download the latest if saved elsewhere.
    emit(thread_id, run_id, {"type":"done","reportId":"temp"})
    return {"ok": True}
