import time
import random
import socket
import threading

class AttackSimulator:
    """
    Simulates malicious cyber attacks against airport infrastructure.
    Supports two methods:
    1. Emulation: Directly injects attack metrics into the Active Sniffer window.
    2. Real Socket Generation: Spawns real TCP/UDP socket calls locally so that a live 
       sniffer (Scapy/Raw Sockets) captures actual loopback network packet spikes!
    """
    def __init__(self, sniffer):
        self.sniffer = sniffer
        self.active_attack = None
        self.attack_thread = None
        self.stop_attack = False

    def trigger_ddos(self, duration=15):
        """Simulates a heavy Distributed Denial of Service (DDoS) flood on Boarding Gates."""
        self.active_attack = "DDoS Flood"
        self.stop_attack = False
        
        target_ip = "192.168.20.5" # Boarding Gate
        print(f"[!] Triggering DDoS Attack Simulation against {target_ip}...")
        
        def run():
            start_time = time.time()
            while time.time() - start_time < duration and not self.stop_attack:
                # 1. PUSH EMULATED METRICS (Instant UI update)
                with self.sniffer.lock:
                    self.sniffer.packet_count += random.randint(150, 300)
                    self.sniffer.byte_count += random.randint(120000, 250000)
                    self.sniffer.src_ips["185.220.101.5"] += random.randint(10, 30) # Rogue Tor Node
                    self.sniffer.dst_ips[target_ip] += random.randint(150, 300)
                    self.sniffer.dst_ports[80] += random.randint(100, 200)
                    self.sniffer.protocols["TCP"] += random.randint(140, 280)
                    
                # 2. GENERATE REAL LOCAL SOCKET TRAFFIC (Real PCAP Capture!)
                try:
                    # Spawn rapid UDP bursts locally to trigger standard sniffer hooks
                    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                    for _ in range(50):
                        s.sendto(b"AERO_DDOS_PAYLOAD_BURST_FLOOD", ("127.0.0.1", 9999))
                except:
                    pass
                time.sleep(0.1)
                
            print("[-] DDoS Attack Simulation finished.")
            self.active_attack = None
            
        self.attack_thread = threading.Thread(target=run, daemon=True)
        self.attack_thread.start()

    def trigger_exfiltration(self, duration=15):
        """Simulates massive database exfiltration from Passenger DB to a rogue external IP."""
        self.active_attack = "Data Exfiltration"
        self.stop_attack = False
        
        db_ip = "10.0.1.100" # Passenger DB
        rogue_ip = "198.51.100.12"
        print(f"[!] Triggering Data Exfiltration Simulation from {db_ip} to {rogue_ip}...")
        
        def run():
            start_time = time.time()
            while time.time() - start_time < duration and not self.stop_attack:
                # 1. PUSH EMULATED METRICS
                with self.sniffer.lock:
                    self.sniffer.packet_count += random.randint(80, 150)
                    self.sniffer.byte_count += random.randint(600000, 1500000) # Heavy bytes
                    self.sniffer.src_ips[db_ip] += random.randint(80, 150)
                    self.sniffer.dst_ips[rogue_ip] += random.randint(80, 150)
                    self.sniffer.protocols["TCP"] += random.randint(70, 140)
                    self.sniffer.payload_entropy_sum += (7.85 * random.randint(80, 150)) # Encrypted high entropy
                    
                # 2. GENERATE REAL LOCAL SOCKET TRAFFIC
                try:
                    # Heavy local payload transmission
                    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                    s.settimeout(0.1)
                    s.connect_ex(("127.0.0.1", 9999))
                    # Send structured random high-entropy bytes
                    high_entropy_data = bytearray(random.getrandbits(8) for _ in range(4096))
                    s.send(high_entropy_data)
                    s.close()
                except:
                    pass
                time.sleep(0.2)
                
            print("[-] Exfiltration Simulation finished.")
            self.active_attack = None
            
        self.attack_thread = threading.Thread(target=run, daemon=True)
        self.attack_thread.start()

    def trigger_lateral_movement(self, duration=15):
        """Simulates SSH Brute Force and lateral propagation attempts starting from CCTV IP to Mainframe."""
        self.active_attack = "Lateral Movement"
        self.stop_attack = False
        
        cctv_ip = "192.168.10.11" # CCTV-02
        mainframe_ip = "10.0.1.101" # Mainframe
        print(f"[!] Triggering Lateral Malware Movement SSH Brute Force from {cctv_ip} to {mainframe_ip}...")
        
        def run():
            start_time = time.time()
            while time.time() - start_time < duration and not self.stop_attack:
                # 1. PUSH EMULATED METRICS
                with self.sniffer.lock:
                    self.sniffer.packet_count += random.randint(40, 90)
                    self.sniffer.byte_count += random.randint(5000, 12000)
                    self.sniffer.src_ips[cctv_ip] += random.randint(40, 90)
                    self.sniffer.dst_ips[mainframe_ip] += random.randint(40, 90)
                    self.sniffer.dst_ports[22] += random.randint(30, 80) # SSH Port 22
                    self.sniffer.protocols["TCP"] += random.randint(40, 90)
                    
                # 2. GENERATE REAL LOCAL SOCKET TRAFFIC
                try:
                    # Repeated quick connections mimicking rapid scanning
                    for port in [22, 23, 80, 443, 8080]:
                        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                        s.settimeout(0.05)
                        s.connect_ex(("127.0.0.1", port))
                        s.close()
                except:
                    pass
                time.sleep(0.25)
                
            print("[-] Lateral Movement Simulation finished.")
            self.active_attack = None
            
        self.attack_thread = threading.Thread(target=run, daemon=True)
        self.attack_thread.start()

    def stop(self):
        """Halts the active attack simulation."""
        self.stop_attack = True
        if self.attack_thread:
            self.attack_thread.join(timeout=1.0)
        self.active_attack = None
        print("[-] Active Attack Simulation cancelled.")
