import random
import socket
import math
from typing import List

class DigitalTwin:
    """
    Digital Twin Engine for AEROGUARD-AI.
    Manages a live graph representing the physical airport network topology.
    Simulates lateral threat propagation risk and quarantined node isolation.
    """
    def get_active_ip(self):
        """Detect the active local IP address connected to the network."""
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
            s.close()
            return ip
        except Exception:
            return "192.168.1.15"

    def __init__(self):
        local_ip = self.get_active_ip()
        
        # Core Static Airport Infrastructure Nodes
        self.nodes = {
            "border_router": {
                "name": "Border Gateway Router",
                "type": "networking",
                "segment": "Networking Perimeter",
                "status": "SAFE",
                "ip": "192.168.1.1",
                "x": 530,
                "y": 30,
            },
            "firewall_01": {
                "name": "Edge Firewall Switch",
                "type": "networking",
                "segment": "Networking Perimeter",
                "status": "SAFE",
                "ip": "192.168.1.2",
                "x": 530,
                "y": 140,
            },
            "passenger_db": {
                "name": "Passenger Database Mainframe",
                "type": "server",
                "segment": "Core Data Mainframe",
                "status": "SAFE",
                "ip": "192.168.1.100",
                "x": 150,
                "y": 250,
            },
            "flight_scheduler": {
                "name": "Flight Scheduler Server",
                "type": "server",
                "segment": "Core Data Mainframe",
                "status": "SAFE",
                "ip": "192.168.1.101",
                "x": 150,
                "y": 370,
            },
            "host": {
                "name": "SOC Analyst Operator Host",
                "type": "endpoint",
                "segment": "Local",
                "status": "SAFE",
                "ip": local_ip,
                "x": 910,
                "y": 250,
            },
            "checkin_kiosk_01": {
                "name": "Passenger Check-In Kiosk 01",
                "type": "endpoint",
                "segment": "Kiosk Subnet",
                "status": "SAFE",
                "ip": "192.168.1.50",
                "x": 910,
                "y": 370,
            },
            "cctv_01": {
                "name": "Terminal 1 CCTV Camera 01",
                "type": "iot",
                "segment": "OT Subnet",
                "status": "SAFE",
                "ip": "192.168.1.10",
                "x": 80,
                "y": 490,
            },
            "cctv_02": {
                "name": "Passenger CCTV Camera 02",
                "type": "iot",
                "segment": "OT Subnet",
                "status": "SAFE",
                "ip": "192.168.1.11",
                "x": 260,
                "y": 490,
            },
            "baggage_carousel": {
                "name": "Baggage Carousel Scanner PLC",
                "type": "iot",
                "segment": "OT Subnet",
                "status": "SAFE",
                "ip": "192.168.1.20",
                "x": 440,
                "y": 490,
            },
            "boarding_01": {
                "name": "Boarding Gate Agent Terminal 01",
                "type": "endpoint",
                "segment": "Gate Access",
                "status": "SAFE",
                "ip": "192.168.1.5",
                "x": 620,
                "y": 490,
            },
            "biometric_gate_01": {
                "name": "Biometric Access Gate Turnstile",
                "type": "iot",
                "segment": "Gate Access",
                "status": "SAFE",
                "ip": "192.168.1.40",
                "x": 800,
                "y": 490,
            },
            "fuel_pump": {
                "name": "Refuel Station IoT Pump Controller",
                "type": "iot",
                "segment": "Fuel Operations",
                "status": "SAFE",
                "ip": "192.168.1.30",
                "x": 980,
                "y": 490,
            }
        }

        # Central Switch Star topology definition
        self.edges = [
            ("border_router", "firewall_01", 100),
            ("firewall_01", "passenger_db", 1000),
            ("firewall_01", "flight_scheduler", 1000),
            ("firewall_01", "host", 1000),
            ("firewall_01", "checkin_kiosk_01", 100),
            ("firewall_01", "cctv_01", 10),
            ("firewall_01", "cctv_02", 10),
            ("firewall_01", "baggage_carousel", 100),
            ("firewall_01", "boarding_01", 100),
            ("firewall_01", "biometric_gate_01", 100),
            ("firewall_01", "fuel_pump", 10)
        ]

        # Lateral propagation weights representing physical network vulnerability
        self.propagation_weights = {
            ("firewall_01", "passenger_db"): 0.85,
            ("firewall_01", "flight_scheduler"): 0.70,
            ("firewall_01", "cctv_01"): 0.40,
            ("firewall_01", "cctv_02"): 0.40,
            ("firewall_01", "baggage_carousel"): 0.50,
            ("firewall_01", "boarding_01"): 0.60,
            ("firewall_01", "biometric_gate_01"): 0.55,
            ("firewall_01", "fuel_pump"): 0.45,
            ("firewall_01", "host"): 0.30,
            ("firewall_01", "checkin_kiosk_01"): 0.50,
            ("border_router", "firewall_01"): 0.90
        }

    def update_discovered_nodes(self, ip_list: List[str]):
        """Dynamically discover any active subnet IPs and map them to the twin topology using an arch layout."""
        existing_ips = {info["ip"] for info in self.nodes.values()}
        for ip in ip_list:
            if ip in existing_ips:
                continue
            
            # Calculate a radial index to distribute dynamic nodes in an arc around the firewall
            discovered_index = len(self.nodes) - 12
            angle_step = 30 # degrees
            start_angle = 30 # degrees
            radius = 210 # pixels
            
            # Calculate angle in radians
            angle_rad = math.radians(start_angle + discovered_index * angle_step)
            
            # Project coordinates out from firewall_01 (x=530, y=140)
            new_x = int(530 + radius * math.cos(angle_rad))
            new_y = int(140 + radius * math.sin(angle_rad))
            
            new_id = f"device_{len(self.nodes)}"
            self.nodes[new_id] = {
                "name": f"Discovered Endpoint {len(self.nodes) - 11}",
                "type": "endpoint",
                "segment": "Dynamic Subnet",
                "status": "SAFE",
                "ip": ip,
                "x": new_x,
                "y": new_y,
            }
            self.edges.append(("firewall_01", new_id, 100))
            self.propagation_weights[("firewall_01", new_id)] = 0.50

    def mark_threat(self, threat_ip: str, threat_score: float) -> str:
        """Mark a device matching threat_ip as INFECTED or SUSPICIOUS based on threat_score."""
        for nid, info in self.nodes.items():
            if info["ip"] == threat_ip and info["status"] != "QUARANTINED":
                if threat_score > 75.0:
                    info["status"] = "INFECTED"
                else:
                    info["status"] = "SUSPICIOUS"
                return nid
        return None

    def calculate_propagation_risks(self) -> List[dict]:
        """Compute the lateral attack spreading risk to adjacent hosts from infected devices."""
        risks = []
        infected_nodes = [nid for nid, info in self.nodes.items() if info["status"] == "INFECTED"]
        
        for inf_id in infected_nodes:
            inf_info = self.nodes[inf_id]
            # Since everything connects to firewall_01 in our star, compute risk to adjacent devices
            for edge_src, edge_dst in self.propagation_weights.keys():
                target_id = None
                if edge_src == inf_id:
                    target_id = edge_dst
                elif edge_dst == inf_id:
                    target_id = edge_src
                
                # If target is firewall_01, project risk out to other sensitive devices!
                if target_id == "firewall_01":
                    for other_id, other_info in self.nodes.items():
                        if other_id != inf_id and other_info["status"] == "SAFE" and other_id not in ["border_router", "firewall_01"]:
                            weight = self.propagation_weights.get(("firewall_01", other_id), 0.5)
                            spread_risk = int(weight * 100)
                            risks.append({
                                "from_node": inf_info["name"],
                                "from_ip": inf_info["ip"],
                                "to_node": other_info["name"],
                                "to_ip": other_info["ip"],
                                "spread_risk": spread_risk,
                                "target_segment": other_info["segment"]
                            })
        return risks

    def export_graph_data(self) -> dict:
        """Format node positions and edges formatted cleanly for ReactFlow."""
        react_nodes = []
        for nid, info in self.nodes.items():
            react_nodes.append({
                "id": nid,
                "type": "customNode",
                "position": {"x": info["x"], "y": info["y"]},
                "data": {
                  "label": info["name"],
                  "ip": info["ip"],
                  "type": info["type"],
                  "segment": info["segment"],
                  "status": info["status"]
                }
            })

        react_edges = []
        for src, dst, _ in self.edges:
            edge_id = f"e_{src}_{dst}"
            
            # Determine connection animation based on threat state
            src_info = self.nodes.get(src, {})
            dst_info = self.nodes.get(dst, {})
            
            is_compromised = (src_info.get("status") in ["INFECTED", "SUSPICIOUS"]) or (dst_info.get("status") in ["INFECTED", "SUSPICIOUS"])
            is_isolated = (src_info.get("status") == "QUARANTINED") or (dst_info.get("status") == "QUARANTINED")
            
            edge_style = {}
            if is_compromised:
                edge_style = {"stroke": "var(--cyber-danger)", "strokeWidth": 2}
            elif is_isolated:
                edge_style = {"stroke": "var(--cyber-inactive)", "strokeDasharray": "5,5", "opacity": 0.5}
            else:
                edge_style = {"stroke": "var(--cyber-accent)", "opacity": 0.4}

            react_edges.append({
                "id": edge_id,
                "source": src,
                "target": dst,
                "animated": is_compromised and not is_isolated,
                "style": edge_style
            })

        return {"nodes": react_nodes, "edges": react_edges}

    def reset_network_status(self):
        """Reset all nodes back to SAFE baseline status."""
        for info in self.nodes.values():
            info["status"] = "SAFE"

    def apply_quarantine(self, node_id: str):
        """Quarantine a node inside the topology."""
        if node_id in self.nodes:
            self.nodes[node_id]["status"] = "QUARANTINED"

    def remove_quarantine(self, node_id: str):
        """Remove quarantine and restore a node to SAFE baseline."""
        if node_id in self.nodes:
            self.nodes[node_id]["status"] = "SAFE"
