import os
import google.generativeai as genai
from typing import Iterable, List, Dict, Any, Optional

GENERATION_CONFIG = {
    "temperature": 0.2,
    "top_p": 0.95,
    "top_k": 40,
    "max_output_tokens": 2048
}

def configure():
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GOOGLE_API_KEY not set")
    genai.configure(api_key=api_key)

def get_model_name() -> str:
    # solid default
    return os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

def stream_markdown(prompt: str, system: Optional[str] = None) -> Iterable[str]:
    """
    Streams Markdown tokens from Gemini.
    """
    configure()
    model = genai.GenerativeModel(
        model_name=get_model_name(),
        system_instruction=system,
        generation_config=GENERATION_CONFIG,
    )
    # stream=True returns a generator of chunks
    for chunk in model.generate_content([prompt], stream=True):
        # chunk may contain multiple parts; extract text if present
        if chunk and getattr(chunk, "text", None):
            yield chunk.text

def generate_text(prompt: str, system: Optional[str] = None) -> str:
    configure()
    model = genai.GenerativeModel(
        model_name=get_model_name(),
        system_instruction=system,
        generation_config=GENERATION_CONFIG,
    )
    out = model.generate_content([prompt])
    return out.text or ""
