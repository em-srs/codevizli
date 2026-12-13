import sys
import json
import io
import contextlib
from itertools import islice

frames = []
stack = []
output = io.StringIO()
used = 0
error = None


def simplify(value, depth=0):
    if depth > 4:
        return "…"
    if isinstance(value, (list, tuple, set)):
        return [simplify(item, depth + 1) for item in islice(value, 256)]
    if isinstance(value, dict):
        return {str(k): simplify(v, depth + 1) for k, v in islice(value.items(), 128)}
    if isinstance(value, float) and not (-float("inf") < value < float("inf")):
        return str(value)
    if isinstance(value, (int, float, bool, type(None))):
        return value
    return str(value)[:1024]


def trace(frame, event, arg):
    global used
    if frame.f_code.co_filename != "playground.py":
        return
    if event == "call":
        stack.append("global" if frame.f_code.co_name == "<module>" else frame.f_code.co_name)
    if event in ("line", "return"):
        values = {k: simplify(v) for k, v in frame.f_locals.items()
                  if not k.startswith("__") and not callable(v)}
        step = dict(line=frame.f_lineno, variables=values, stack=stack.copy(), output=output.getvalue())
        used += len(json.dumps(step))
        if len(frames) >= 5000 or used > 8_000_000 or output.tell() > 16000:
            raise RuntimeError("Trace or output limit reached")
        frames.append(step)
    if event == "return":
        stack.pop()
    return trace


sys.stdin = io.StringIO(_input)
try:
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        sys.settrace(trace)
        exec(compile(_source, "playground.py", "exec"), {"__name__": "__main__"})
except BaseException as exc:
    error = f"{type(exc).__name__}: {exc}"
finally:
    sys.settrace(None)

json.dumps(dict(frames=frames, error=error))
