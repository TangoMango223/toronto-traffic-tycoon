#!/bin/zsh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
wheel="$HOME/Downloads/specify_cli-1.5.1-py3-none-any.whl"
expected=3b4d533ea8c08d8e005fc1cd8d3dcd45c5980ce56f24a480ff27f4b15d3b7f01
base="$HOME/.local/share/speckit-mcp"
envdir="$base/1.5.1"
server="$envdir/bin/specify"
cd "$HOME"
if codex mcp get speckit >/dev/null 2>&1; then
  echo 'Codex already has an entry called speckit. Leaving it unchanged.'
  codex mcp get speckit
  exit 0
fi
if [[ ! -f "$wheel" || "$(shasum -a 256 "$wheel" | cut -d ' ' -f 1)" != "$expected" ]]; then
  echo "Missing or invalid Spec Kit download at $wheel" >&2
  exit 1
fi
echo 'Installing Spec Kit and its dependencies in an isolated Python environment…'
mkdir -p "$base"
if [[ ! -e "$envdir" ]]; then
  /opt/homebrew/bin/python3 -m venv "$envdir"
fi
"$envdir/bin/python" -m pip --isolated install --disable-pip-version-check --index-url https://pypi.org/simple --only-binary=:all: "$wheel"
"$envdir/bin/python" -m pip check
echo 'Testing the local MCP connection…'
"$envdir/bin/python" - "$server" <<'PY'
import json, subprocess, sys, threading
p = subprocess.Popen([sys.argv[1], "mcp"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
def send(i, method, params):
    message = dict(jsonrpc="2.0", method=method, params=params)
    if i is not None:
        message["id"] = i
    print(json.dumps(message), file=p.stdin, flush=True)
    if i is not None:
        for line in p.stdout:
            msg = json.loads(line)
            if msg.get("id") == i:
                if "error" in msg:
                    sys.exit(msg["error"])
                return msg["result"]
        sys.exit("Spec Kit stopped before responding. Codex was left unchanged.")
timer = threading.Timer(45, p.kill)
timer.start()
try:
    send(1, "initialize", dict(protocolVersion="2025-11-25", capabilities={}, clientInfo=dict(name="setup",version="1")))
    send(None, "notifications/initialized", {})
    tools = [t["name"] for t in send(2, "tools/list", {})["tools"]]
    if "specify_version" not in tools:
        sys.exit("Spec Kit did not report its MCP tools. Codex was left unchanged.")
    print("Available tools:", ", ".join(tools))
finally:
    timer.cancel()
    p.stdin.close()
    try:
        p.wait(timeout=4)
    except subprocess.TimeoutExpired:
        p.kill()
        p.wait()
PY
codex mcp add speckit -- "$server" mcp
codex mcp get speckit
echo 'Spec Kit is ready. Open a new Codex session and type /mcp to check it.'
