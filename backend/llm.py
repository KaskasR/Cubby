"""The one place the backend calls an LLM directly. It uses the same key and model as Cognee."""
import os

import litellm

from cognee_setup import cognee  # noqa: F401  (loads .env first)

MODEL = os.getenv("LLM_MODEL", "openai/gpt-6-luna")


async def complete(system: str, user: str) -> str:
    resp = await litellm.acompletion(
        model=MODEL,
        api_key=os.getenv("LLM_API_KEY"),
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
        timeout=60,
    )
    return (resp.choices[0].message.content or "").strip()
