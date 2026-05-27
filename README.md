# AEROGUARD-AI 🛰️🛡️
> **A Miniature AI-Powered Autonomous Cyber Defense Center & Digital Twin for Airports & Critical Infrastructure.**

AeroGuard-AI functions as a high-fidelity "smart nervous system" for airport security. It sniffs real network packet flows on network adapters, performs real-time feature engineering, feeds data to an AI Threat Engine (LSTM & XGBoost/RandomForest), visualizes the network twin via an interactive topological graph, and deploys autonomous mitigations (simulated quarantined segments and real-time Windows Netsh Firewall blocks).

---

## 🌌 Core System Pipeline & Layers
1. **Airport Infrastructure (Data Source):** Simulated and loopback network adapters representing CCTV cameras, check-in kiosks, operations mainframes, and passenger DB servers.
2. **Data Collection & Sniffing:** A robust capture interface (`backend/app/sniffer.py`) which captures live traffic using **Scapy** (or raw socket binding fallback) and aggregates packets into 5-second sliding feature windows.
3. **Feature Engineering:** Extracts flow-level features (packet rates, byte rates, protocol ratios, average payload lengths, and byte entropy).
4. **AI/ML Threat Brain:** Evaluates anomaly scores (LSTM baseline variance Z-scores) and performs attack classifications (Random Forest) to calculate a 0-100 Threat Score.
5. **MITRE ATT&CK Mapping & Explanations:** Instantly maps high-scoring threats to MITRE tactics (DDoS, Data Exfiltration, Lateral SSH) and builds transparent text explanations for the operator.
6. **Digital Twin Visualization:** Renders the active layout using **React Flow**, featuring moving packet pulses, color-coded node states, and active lateral propagation risks.
7. **Autonomous Response Engine:** Instantly executes device isolation inside the Twin, blocklists malicious IPs, and injects real local **Windows Firewall (`netsh`)** blocking rules dynamically!

---

## 🚀 Single-Click Fast Deployment (Windows)

1. Ensure **Docker** or standard **Python 3.10+** and **NodeJS** are installed on your machine.
2. Ensure you have Npcap (or WinPcap) installed if you wish to sniff raw external network traffic (otherwise, the system automatically falls back to raw sockets or high-fidelity emulators so the UI remains fully interactive!).
3. Simply double-click:
   ```bash
   start.bat
   ```
   This will:
   - Install Python dependencies (`pip install -r backend/requirements.txt`).
   - Run the FastAPI backend at `http://127.0.0.1:8000`.
   - Start the Vite React development server.
   - Automatically launch your browser to `http://localhost:5173`.

---

## 🧠 Tutorial: How to Train Your Own Custom AI Model

This system is specifically engineered to let you **collect real network traffic** and **train your own machine learning model**! Here is the step-by-step guide:

### 1. Data Collection
Every second the sniffer is active, it aggregates live flow features and writes them to a CSV dataset located in:
📂 **`backend/data/collected_traffic.csv`**

Whenever you trigger an attack in the **Attack Simulation Panel** (e.g. DDoS, Database Exfiltration, Lateral Movement), the dataset automatically marks these rows with a **Label: `1` (Anomaly)**. Background baseline traffic is logged as **Label: `0` (Normal)**.

### 2. Dataset Structure
Your collected CSV contains the following feature columns:
- `packet_rate`: Packets ingested per second.
- `byte_rate`: Telemetry bytes per second.
- `unique_src_ips`: Number of unique sending nodes in the active window.
- `unique_dst_ips`: Number of unique receiving nodes.
- `unique_dst_ports`: Number of unique destination ports targeted.
- `tcp_ratio` / `udp_ratio` / `icmp_ratio`: Relative protocol volumes.
- `avg_packet_size`: Mean length of raw packet frames.
- `payload_entropy`: Shannon Entropy level of packet payload (exfiltration detector).
- `label`: `0` for normal baseline, `1` for anomalous cyberattack states.

### 3. Step-by-Step Training script
You can use standard python libraries (like `pandas`, `scikit-learn`, `xgboost`, or `pytorch`) to train your model.

Create a temporary script or run a Jupyter notebook inside `backend/scratch_train.py` with this code:

```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle

# 1. Load the real data you collected!
data_path = "data/collected_traffic.csv"
df = pd.read_csv(data_path)

print(f"[*] Loaded dataset: {df.shape[0]} samples collected.")
print(df["label"].value_counts())

# 2. Extract training features & labels
features = [
    "packet_rate", "byte_rate", "unique_src_ips", "unique_dst_ips", 
    "unique_dst_ports", "tcp_ratio", "udp_ratio", "icmp_ratio", 
    "avg_packet_size", "payload_entropy"
]

X = df[features]
y = df["label"]

# 3. Initialize and train your custom model (e.g., Random Forest or XGBoost)
print("[*] Training Custom AI Threat Classifier...")
custom_model = RandomForestClassifier(n_estimators=100, random_state=42)
custom_model.fit(X, y)
print("[+] Model trained successfully!")

# 4. Save your model into the designated pickle directory
model_out = "data/custom_model.pkl"
with open(model_out, "wb") as f:
    pickle.dump(custom_model, f)
    
print(f"[+] Model saved to {model_out}. The backend will now load this model automatically!")
```

### 4. Deploying Your Custom Model
1. Once you run the training script and overwrite `backend/data/custom_model.pkl`, simply:
   - Click the **Flush Dashboard** or restart the backend terminal.
   - The FastAPI console will print:  
     `[+] AI Engine loaded custom model from data/custom_model.pkl`
   - Your custom model is now fully integrated and driving the live threat scoring pipeline!
