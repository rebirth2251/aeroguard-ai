import os
import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Import local modules
from app.sniffer import PacketSniffer
from app.ai_engine import AIEngine
from app.digital_twin import DigitalTwin
from app.response_engine import ResponseEngine
from app.simulator import AttackSimulator

app = FastAPI(
    title="AeroGuard-AI Autonomous Cyber Defense API",
    description="Miniature Autonomous SOC and Digital Twin Coordinator for Airports.",
    version="1.0.0"
)

# Enable CORS for React Frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Scaffolding global states
db_csv = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "collected_traffic.csv")
sniffer = PacketSniffer(output_csv=db_csv)
ai_engine = AIEngine(model_path=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "custom_model.pkl"))
twin = DigitalTwin()
response_engine = ResponseEngine(twin)
simulator = AttackSimulator(sniffer)

# Active WebSocket Connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"[+] Dashboard Client Connected. Active connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            print(f"[-] Dashboard Client Disconnected. Active connections: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Handle dead connections gracefully
                pass

manager = ConnectionManager()

# Background telemetry worker
telemetry_task = None

async def telemetry_broadcast_loop():
    """
    Core dynamic pipeline loop.
    1. Extracts live packet features.
    2. Runs AI Threat Evaluation & Anomaly scoring.
    3. Handles Autonomous Defense quarantine hooks.
    4. Packs graph topology coordinate metrics.
    5. Streams unified update state frame to dashboard clients via WebSocket.
    """
    print("[*] Telemetry Broadcast Loop initiated.")
    try:
        while True:
            # 1. Fetch aggregated packet metrics and extract active seen IPs
            features = sniffer.extract_features()
            active_ips = features.pop("active_ips_seen", [])
            
            # Dynamically discover nodes and map them to the Digital Twin graph!
            twin.update_discovered_nodes(active_ips)
            
            # 2. Run AI assessment
            threat_analysis = ai_engine.predict_threat(features)
            
            # 3. Automatically logs the telemetry into the CSV for the user to train custom ML
            label = 1 if threat_analysis["threat_score"] > 75.0 else 0
            sniffer.log_features_to_csv(features, label=label)
            
            # 4. Map active threats to physical Digital Twin nodes & Trigger Auto Quarantines
            threat_ip = None
            compromised_node_id = None
            
            if threat_analysis["threat_score"] > 40.0:
                # Find matching node IP dynamically based on active subnet
                if threat_analysis["mitre_code"] == "T1498":
                    # DDoS attack targets boarding gate IP
                    threat_ip = twin.nodes.get("boarding_01", {}).get("ip", "192.168.1.5")
                elif threat_analysis["mitre_code"] == "T1048":
                    # Exfiltration leaves passenger DB
                    threat_ip = twin.nodes.get("passenger_db", {}).get("ip", "192.168.1.100")
                else:
                    # SSH lateral targets mainframe or leaves CCTV-02
                    threat_ip = twin.nodes.get("cctv_02", {}).get("ip", "192.168.1.11")
                    
                # Mark status in Digital Twin
                compromised_node_id = twin.mark_threat(threat_ip, threat_analysis["threat_score"])
                
                # Trigger Autonomous Quarantine if threshold is met
                if threat_analysis["threat_score"] > 75.0 and compromised_node_id:
                    reason = f"AI flagged {threat_analysis['threat_type']} (Score: {threat_analysis['threat_score']})"
                    response_engine.quarantine_device(compromised_node_id, reason=reason)
            else:
                # Normal baseline -> check if infected nodes are restored or still active
                for nid, info in list(twin.nodes.items()):
                    if info["status"] in ["INFECTED", "SUSPICIOUS"]:
                        # Decay state back to safe if threat drops
                        info["status"] = "SAFE"
            
            # 5. Evaluate lateral risks
            propagation_risks = twin.calculate_propagation_risks()
            
            # 6. Build unified JSON frame
            dashboard_frame = {
                "system_status": {
                    "mode": "AUTOMATIC" if response_engine.autonomous_mode else "MANUAL",
                    "sniffer_mode": sniffer.sniffer_mode,
                    "packets_total": sniffer.total_packets,
                    "active_attack": simulator.active_attack,
                    "active_threat_level": "RED" if threat_analysis["threat_score"] > 75.0 else ("YELLOW" if threat_analysis["threat_score"] > 40.0 else "GREEN")
                },
                "traffic_metrics": features,
                "ai_threat_evaluation": threat_analysis,
                "digital_twin_topology": twin.export_graph_data(),
                "propagation_risks": propagation_risks,
                "defense_logs": list(reversed(response_engine.action_logs))[:15], # Show latest 15 logs
                "blocked_ips": list(response_engine.blocked_ips)
            }
            
            # 7. Push to frontend via WebSocket
            await manager.broadcast(dashboard_frame)
            
            # Broadcast interval: 2 seconds
            await asyncio.sleep(2.0)
    except asyncio.CancelledError:
        print("[-] Telemetry Loop stopped.")
    except Exception as e:
        print(f"[!] Error in Telemetry Loop: {e}")

# Scaffolding startup/shutdown lifecycles
@app.on_event("startup")
async def startup_event():
    global telemetry_task
    # Start packet capture engine
    sniffer.start()
    # Run the background WebSocket broadcaster
    telemetry_task = asyncio.create_task(telemetry_broadcast_loop())

@app.on_event("shutdown")
async def shutdown_event():
    global telemetry_task
    # Stop sniffer
    sniffer.stop()
    # Stop simulator if running
    simulator.stop()
    # Cancel task
    if telemetry_task:
        telemetry_task.cancel()

# --- API REST ENDPOINTS ---

@app.get("/api/status")
def get_status():
    return {
        "status": "online",
        "sniffer": sniffer.sniffer_mode,
        "autonomous_mode": response_engine.autonomous_mode,
        "active_attack": simulator.active_attack,
        "collected_csv_size": os.path.exists(db_csv) and os.path.getsize(db_csv) or 0
    }

@app.post("/api/toggle-mode")
def toggle_mode():
    is_auto = response_engine.toggle_mode()
    return {"autonomous_mode": is_auto}

@app.post("/api/quarantine/{node_id}")
def manual_quarantine(node_id: str):
    success = response_engine.quarantine_device(node_id, reason="Manual operator override isolation request.")
    return {"success": success, "nodes": twin.export_graph_data()["nodes"]}

@app.post("/api/restore/{node_id}")
def manual_restore(node_id: str):
    success = response_engine.restore_device(node_id)
    return {"success": success, "nodes": twin.export_graph_data()["nodes"]}

@app.post("/api/trigger-attack/{attack_type}")
def trigger_attack(attack_type: str):
    if attack_type.upper() == "DDOS":
        simulator.trigger_ddos()
    elif attack_type.upper() == "EXFILTRATION":
        simulator.trigger_exfiltration()
    elif attack_type.upper() == "LATERAL":
        simulator.trigger_lateral_movement()
    else:
        return {"error": "Invalid attack type selection"}
    return {"success": True, "attack": attack_type}

@app.post("/api/stop-attack")
def stop_attack():
    simulator.stop()
    return {"success": True}

@app.post("/api/flush-logs")
def flush_logs():
    twin.reset_network_status()
    response_engine.blocked_ips.clear()
    response_engine.action_logs = []
    response_engine.log_action("SYSTEM", "FLUSH", "All telemetry alerts and quarantined isolations cleared.")
    return {"success": True}

@app.post("/api/train-model")
def train_model():
    """
    Exposes an API that the user can call to train their model 
    on the currently collected dataset CSV!
    """
    try:
        ai_engine.load_model() # Reload/Re-evaluate if custom pkl exists
        return {
            "success": True, 
            "message": "AI Engine models re-synchronized. Custom pickle model has been loaded successfully."
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

# --- WEBSOCKET SUBSCRIPTION ---

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Handle messages from clients if needed (currently client only listens)
            data = await websocket.receive_text()
            # Simple ping-pong to keep connection alive
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"[!] WebSocket disconnected abnormally: {e}")
        manager.disconnect(websocket)
