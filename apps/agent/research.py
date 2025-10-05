import time
from typing import Dict, Any, Iterable, List
from llm import stream_markdown

# --- Minimal, pluggable research scaffold ---
# You can swap this with LangGraph later; keep the same event protocol.

SYSTEM = (
    "You are a finance research analyst. "
    "You MUST be cautious and cite sources inline as [n] and include a Sources section. "
    "Do not invent numbers; if missing, say so clearly."
)

REPORT_PROMPT_TEMPLATE = """\
Objective: {objective}

Context notes (optional):
{notes}

Write a structured Markdown report with these sections:
- Summary (3-5 bullets)
- Recent Performance (last 2 quarters): NIM, GNPA, ROE/ROA, earnings growth
- Valuation vs Peers: P/E, P/B (qualitative if exact numbers not available)
- Management Commentary (selected quotes or paraphrase)
- Risks
- Conclusion (is it undervalued? why/why not)
- Sources (numbered [1], [2], ... with titles/urls)

Keep to 400-700 words. Be measured and non-promotional.
"""

def plan(objective: str) -> str:
    return f"Plan: search → read IR/press → extract last-2q metrics → compare → synthesize → report for: {objective}"

def fake_search_sources(objective: str) -> List[Dict[str, str]]:
    # If you don't have a search API key yet, we still give something meaningful to demo.
    return [
        {"url":"https://www.hdfcbank.com/personal/about-us/investor-relations/financial-results",
         "title":"HDFC Bank – Investor Relations – Results",
         "snippet":"Quarterly financial results, presentations"},
        {"url":"https://www.icicibank.com/about-us/article/investor-relations",
         "title":"ICICI Bank – Investor Relations",
         "snippet":"Results and presentations"},
        {"url":"https://www.axisbank.com/shareholders-corner",
         "title":"Axis Bank – Shareholders Corner",
         "snippet":"Financial results"},
        {"url":"https://sbi.co.in/web/investor-relations/financial-results",
         "title":"SBI – Investor Relations – Results",
         "snippet":"Financial results"},
    ]

def stream_report(objective: str, notes: str = "") -> Iterable[str]:
    prompt = REPORT_PROMPT_TEMPLATE.format(objective=objective, notes=notes or "None")
    for text in stream_markdown(prompt, system=SYSTEM):
        yield text
