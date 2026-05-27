import uvicorn

if __name__ == "__main__":
    print("[*] Launching AeroGuard-AI Cyber Defense Core...")
    uvicorn.run("app.main:app", host="127.0.0.1", port=8050, reload=True)
