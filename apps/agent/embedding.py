import os
import google.generativeai as genai
from typing import List

def embed_texts(texts: List[str]) -> List[List[float]]:
    """
    Uses Gemini 'text-embedding-004' by default.
    """
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GOOGLE_API_KEY not set for embeddings")
    genai.configure(api_key=api_key)
    model = os.getenv("EMBEDDINGS_MODEL", "text-embedding-004")
    # google-generativeai batch embedding
    res = genai.embed_content(
        model=model,
        content=texts,
        task_type="RETRIEVAL_DOCUMENT",
    )
    # library returns either 'embedding' or 'embeddings'
    if isinstance(res, dict) and "embeddings" in res:
        return [e["values"] for e in res["embeddings"]]
    if isinstance(res, dict) and "embedding" in res:
        return [res["embedding"]["values"]]
    # fallback: nothing
    return [[] for _ in texts]
