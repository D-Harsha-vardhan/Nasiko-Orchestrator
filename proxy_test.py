import requests
from fastapi import FastAPI
from fastapi.responses import Response
import uvicorn

app = FastAPI()

@app.get("/{path:path}")
def proxy_dronahq(path: str):
    if not path:
        path = "chat/26ea5d85-3f9b-4595-a133-885b99f072dd"
    url = f"https://agents.dronahq.com/{path}"
    resp = requests.get(url)
    
    headers = {k.lower(): v for k, v in resp.headers.items()}
    headers.pop("x-frame-options", None)
    headers.pop("content-security-policy", None)
    headers.pop("content-encoding", None)
    headers.pop("transfer-encoding", None)
    headers.pop("connection", None)
    
    content = resp.content
    if "text/html" in headers.get("content-type", ""):
        text = content.decode("utf-8")
        text = text.replace('href="/', 'href="/')
        text = text.replace('src="/', 'src="/')
        content = text.encode("utf-8")
        headers["content-length"] = str(len(content))
        
    return Response(content=content, status_code=resp.status_code, headers=headers)

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=9090)
