"""Cubby's memory as an MCP server (stdio), so any MCP client can ask what Cubby remembers.

It has no dependencies of its own: it speaks the MCP JSON-RPC protocol over stdin/stdout and calls the running
backend (CUBBY_BACKEND_URL, default http://localhost:8000), so every answer is a live Cognee recall of the same
memory the app uses. Read-only: it can ask questions, it cannot add notes, approve suggestions or reset memory.

Register it with Claude Code:  claude mcp add cubby-memory -- .venv/bin/python backend/mcp_server.py
"""
import json
import os
import sys
import urllib.error
import urllib.request

BASE = os.getenv("CUBBY_BACKEND_URL", "http://localhost:8000").rstrip("/")

TOOLS = [
    {"name": "ask_cubby", "description": "Ask what Cubby remembers about the class (past tests, teacher notes, skill map). "
     "Example: Which students will need help with fractions, and why?",
     "inputSchema": {"type": "object", "properties": {"question": {"type": "string"}}, "required": ["question"]}},
    {"name": "get_student", "description": "A student's page from memory: skills over time, strengths, what has helped, "
     "notes and the suggestion to try next. The student id is the lowercase first name, e.g. maya.",
     "inputSchema": {"type": "object", "properties": {"student_id": {"type": "string"}}, "required": ["student_id"]}},
    {"name": "how_was_cubby_built", "description": "Ask how Cubby was built, answered from our Entire decision checkpoint.",
     "inputSchema": {"type": "object", "properties": {"question": {"type": "string"}}, "required": ["question"]}},
]


def call_backend(path: str, body: dict | None = None) -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(json.load(e).get("detail", f"backend error {e.code}"))
    except urllib.error.URLError:
        raise RuntimeError(f"Cubby's backend is not running at {BASE}. Start it with ./dev.sh.")


def run_tool(name: str, args: dict) -> str:
    if name == "ask_cubby":
        r = call_backend("/ask", {"question": str(args["question"])[:1000]})
        return r["answer"] + "\n\nSources: " + ", ".join(sorted({m["source"] for m in r["memory"]}))
    if name == "get_student":
        sid = "".join(c for c in str(args["student_id"]).lower() if c.isalpha())[:40]
        r = call_backend(f"/students/{sid}")
        skills = "; ".join(f"{s['skill']['name']}: " + ", ".join(
            f"{c['level']} {c['score']['correct']}/{c['score']['total']}" for c in s["cells"] if c["score"]) for s in r["skills"])
        notes = "\n".join(f"- {n['date']} {n['author']}: {n['text']}" for n in r["notes"])
        nxt = r["try_next"]["text"] if r["try_next"] else "none yet"
        return f"{r['student']['name']}\nSkills: {skills}\nNotes:\n{notes}\nTry next: {nxt}"
    if name == "how_was_cubby_built":
        r = call_backend("/build/ask", {"question": str(args["question"])[:1000]})
        return r["answer"] + "\n\nSources: " + ", ".join(s["label"] for s in r["sources"])
    raise RuntimeError(f"Unknown tool {name}")


def handle(msg: dict) -> dict | None:
    method, mid = msg.get("method"), msg.get("id")
    if mid is None:  # notifications need no reply
        return None
    if method == "initialize":
        result = {"protocolVersion": msg.get("params", {}).get("protocolVersion", "2024-11-05"),
                  "capabilities": {"tools": {}}, "serverInfo": {"name": "cubby-memory", "version": "0.1.0"}}
    elif method == "tools/list":
        result = {"tools": TOOLS}
    elif method == "tools/call":
        p = msg.get("params", {})
        try:
            result = {"content": [{"type": "text", "text": run_tool(p.get("name", ""), p.get("arguments", {}))}]}
        except Exception as e:
            result = {"content": [{"type": "text", "text": str(e)}], "isError": True}
    elif method == "ping":
        result = {}
    else:
        return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Method not found: {method}"}}
    return {"jsonrpc": "2.0", "id": mid, "result": result}


def main() -> None:
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            reply = handle(json.loads(line))
        except Exception as e:
            reply = {"jsonrpc": "2.0", "id": None, "error": {"code": -32603, "message": str(e)}}
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
