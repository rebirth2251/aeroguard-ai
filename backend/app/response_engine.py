import os
import sys
import time
import subprocess
from datetime import datetime

class ResponseEngine:
    """
    Autonomous Response Engine for AEROGUARD-AI.
    Coordinates incident mitigation:
    - Automatically isolates/quarantines nodes in the Digital Twin.
    - Adds IP blocks to an active threat list.
    - Executes real local Windows Firewall rules (if administrative rights allow).
    - Logs all activity in a structural audit trail.
    """
    def __init__(self, digital_twin):
        self.digital_twin = digital_twin
        self.autonomous_mode = True  # True = Auto-Defense, False = Manual SOC Operator Approval
        self.action_logs = []
        self.blocked_ips = set()
        
        # Log initialization
        self.log_action("SYSTEM", "INIT", "Autonomous Cyber Defense Engine active. Mode: AUTOMATIC.")

    def log_action(self, source, action_type, description):
        """Append a clean audit log entry."""
        log_entry = {
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "source": source, # SYSTEM, AUTO, MANUAL
            "action_type": action_type, # INIT, QUARANTINE, BLOCK, RESTORE, FLUSH
            "description": description
        }
        self.action_logs.append(log_entry)
        # Keep logs capped to prevent memory bloat
        if len(self.action_logs) > 100:
            self.action_logs.pop(0)
        print(f"[*] [{log_entry['timestamp']}] [{source}] [{action_type}] {description}")

    def toggle_mode(self):
        """Toggles between Autonomous Auto-Defense and Manual SOC Control."""
        self.autonomous_mode = not self.autonomous_mode
        mode_str = "AUTOMATIC" if self.autonomous_mode else "MANUAL (SOC OPERATOR CONTROL)"
        self.log_action("SYSTEM", "MODE_CHANGE", f"Defensive operation mode changed to {mode_str}.")
        return self.autonomous_mode

    def quarantine_device(self, node_id, reason="Threat score exceeded threshold"):
        """Quarantines a compromised device inside the Digital Twin topology."""
        if node_id not in self.digital_twin.nodes:
            return False
            
        node = self.digital_twin.nodes[node_id]
        if node["status"] == "QUARANTINED":
            return False # Already isolated
            
        source = "AUTO" if self.autonomous_mode else "MANUAL"
        
        # Mark in digital twin
        self.digital_twin.apply_quarantine(node_id)
        
        self.log_action(
            source, 
            "QUARANTINE", 
            f"Isolated device '{node['name']}' ({node['ip']}) on segment '{node['segment']}'. Reason: {reason}."
        )
        
        # Block the device's IP at network/firewall level
        self.block_ip(node["ip"], reason=f"Quarantine isolation for {node_id}")
        return True

    def restore_device(self, node_id):
        """Restores a quarantined device to normal network status."""
        if node_id not in self.digital_twin.nodes:
            return False
            
        node = self.digital_twin.nodes[node_id]
        if node["status"] != "QUARANTINED":
            return False
            
        source = "MANUAL" # Re-joining network segments always requires manual operator override
        self.digital_twin.remove_quarantine(node_id)
        self.log_action(source, "RESTORE", f"Restored device '{node['name']}' ({node['ip']}) back to network segment '{node['segment']}'.")
        
        # Unblock the IP
        self.unblock_ip(node["ip"])
        return True

    def block_ip(self, ip_address, reason="Suspicious activity"):
        """
        Adds an IP to the active blocklist and attempts to apply 
        a real local firewall blocking rule on Windows.
        """
        if ip_address in self.blocked_ips:
            return
            
        self.blocked_ips.add(ip_address)
        source = "AUTO" if self.autonomous_mode else "MANUAL"
        
        # Windows Netsh Firewall blocking rule (Real Cyber Defense!)
        if sys.platform == "win32":
            try:
                # Add rule using netsh
                rule_name = f"AeroGuard_AutoBlock_{ip_address.replace('.', '_')}"
                cmd = f'netsh advfirewall firewall add rule name="{rule_name}" dir=in action=block remoteip={ip_address}'
                
                # We execute in a sandboxed/non-blocking fashion. If it fails due to permissions, it falls back silently.
                res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                if res.returncode == 0:
                    self.log_action(source, "FIREWALL_BLOCK", f"APPLIED REAL WINDOWS FIREWALL RULE: Blocked inbound traffic from {ip_address}.")
                else:
                    # Permission error fallback (Expected if not run as Admin)
                    self.log_action(source, "FIREWALL_BLOCK", f"Simulated Firewall Inbound block applied for {ip_address} (Admin privileges required for netsh).")
            except Exception as e:
                self.log_action(source, "FIREWALL_BLOCK", f"Simulated Firewall Inbound block applied for {ip_address}. {e}")
        else:
            # Linux IPTables/UFW mock
            self.log_action(source, "FIREWALL_BLOCK", f"Simulated iptables -A INPUT -s {ip_address} -j DROP completed.")

    def unblock_ip(self, ip_address):
        """Removes IP from blocks and deletes the firewall rule."""
        if ip_address not in self.blocked_ips:
            return
            
        self.blocked_ips.remove(ip_address)
        
        if sys.platform == "win32":
            try:
                rule_name = f"AeroGuard_AutoBlock_{ip_address.replace('.', '_')}"
                cmd = f'netsh advfirewall firewall delete rule name="{rule_name}"'
                res = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                if res.returncode == 0:
                    self.log_action("MANUAL", "FIREWALL_UNBLOCK", f"DELETED WINDOWS FIREWALL RULE: Restored inbound traffic from {ip_address}.")
                else:
                    self.log_action("MANUAL", "FIREWALL_UNBLOCK", f"Simulated Firewall Inbound unblocked for {ip_address}.")
            except Exception as e:
                self.log_action("MANUAL", "FIREWALL_UNBLOCK", f"Simulated Firewall Inbound unblocked for {ip_address}.")
        else:
            self.log_action("MANUAL", "FIREWALL_UNBLOCK", f"Simulated iptables block removed for {ip_address}.")

if __name__ == "__main__":
    from digital_twin import DigitalTwin
    twin = DigitalTwin()
    re = ResponseEngine(twin)
    
    # Trigger quarantine
    re.quarantine_device("cctv_01", reason="DDoS spike")
    print(re.action_logs)
    
    # Restore
    re.restore_device("cctv_01")
    print(re.action_logs)
