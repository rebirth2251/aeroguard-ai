import os
import sys
import time
import math
import csv
import threading
import socket
from collections import defaultdict

# Try importing Scapy for packet capture
try:
    from scapy.all import sniff, IP, TCP, UDP, ICMP
    SCAPY_AVAILABLE = True
except ImportError:
    SCAPY_AVAILABLE = False

# Import DigitalTwin for real‑time topology updates
from .digital_twin import DigitalTwin


class PacketSniffer:
    """A robust packet sniffer that captures real network traffic, falls back to raw sockets,
    and provides a high‑fidelity emulator when needed. It also streams discovered active IPs
    to the DigitalTwin instance for live topology visualization.
    """

    def get_active_ip(self) -> str:
        """Detect the active local IP address used for outbound traffic."""
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
            s.close()
            return ip
        except Exception:
            return "127.0.0.1"

    def __init__(self, output_csv: str = "data/collected_traffic.csv", window_size: int = 5):
        self.output_csv = output_csv
        self.window_size = window_size
        self.running = False

        # In‑memory metrics for the active time window
        self.lock = threading.Lock()
        self.reset_window_stats()

        # Historical aggregate data
        self.total_packets = 0
        self.active_interface = "None"
        self.sniffer_mode = "None"

        # Detect the host IP and instantiate the DigitalTwin engine
        self.local_ip = self.get_active_ip()
        self.digital_twin = DigitalTwin()

        # Ensure the output directory exists
        os.makedirs(os.path.dirname(self.output_csv), exist_ok=True)
        self.init_csv()

    # ---------------------------------------------------------------------
    # Window handling utilities
    # ---------------------------------------------------------------------
    def reset_window_stats(self) -> None:
        """Reset the aggregators for the current sliding window."""
        self.window_start = time.time()
        self.packet_count = 0
        self.byte_count = 0
        self.protocols = defaultdict(int)  # e.g. {'TCP': 10, 'UDP': 5}
        self.src_ips = defaultdict(int)
        self.dst_ips = defaultdict(int)
        self.dst_ports = defaultdict(int)
        self.payload_entropy_sum = 0.0
        self.tcp_flags = defaultdict(int)

    def init_csv(self) -> None:
        """Create the CSV file with a header if it does not already exist."""
        if not os.path.exists(self.output_csv):
            with open(self.output_csv, "w", newline="") as f:
                writer = csv.writer(f)
                writer.writerow([
                    "timestamp",
                    "packet_rate",
                    "byte_rate",
                    "unique_src_ips",
                    "unique_dst_ips",
                    "unique_dst_ports",
                    "tcp_ratio",
                    "udp_ratio",
                    "icmp_ratio",
                    "avg_packet_size",
                    "payload_entropy",
                    "label",
                ])

    # ---------------------------------------------------------------------
    # Helper functions
    # ---------------------------------------------------------------------
    def calculate_entropy(self, data: bytes) -> float:
        """Shannon entropy of a payload – useful for detecting encrypted traffic."""
        if not data:
            return 0.0
        entropy = 0.0
        length = len(data)
        frequencies = defaultdict(int)
        for b in data:
            frequencies[b] += 1
        for count in frequencies.values():
            p = count / length
            entropy -= p * math.log2(p)
        return entropy

    def process_packet_fields(
        self,
        src_ip: str,
        dst_ip: str,
        proto,
        size: int,
        payload: bytes | None = None,
        flags: str | None = None,
    ) -> None:
        """Aggregate raw packet fields into the per‑window statistics."""
        with self.lock:
            self.packet_count += 1
            self.byte_count += size
            self.total_packets += 1

            self.src_ips[src_ip] += 1
            self.dst_ips[dst_ip] += 1

            # Protocol counting
            if proto == 6 or proto == "TCP":
                self.protocols["TCP"] += 1
            elif proto == 17 or proto == "UDP":
                self.protocols["UDP"] += 1
            elif proto == 1 or proto == "ICMP":
                self.protocols["ICMP"] += 1
            else:
                self.protocols["OTHER"] += 1

            if payload:
                self.payload_entropy_sum += self.calculate_entropy(payload)
            if flags:
                self.tcp_flags[flags] += 1

    # ---------------------------------------------------------------------
    # Scapy callback
    # ---------------------------------------------------------------------
    def handle_scapy_packet(self, pkt) -> None:
        """Callback invoked by Scapy for each captured packet."""
        if pkt.haslayer(IP):
            ip_layer = pkt[IP]
            src_ip = ip_layer.src
            dst_ip = ip_layer.dst
            proto = ip_layer.proto
            size = len(pkt)

            payload = None
            flags = None
            if pkt.haslayer(TCP):
                payload = bytes(pkt[TCP].payload)
                flags = pkt[TCP].flags
            elif pkt.haslayer(UDP):
                payload = bytes(pkt[UDP].payload)

            self.process_packet_fields(src_ip, dst_ip, proto, size, payload, flags)

    # ---------------------------------------------------------------------
    # Feature extraction – the core of the ML/AI pipeline
    # ---------------------------------------------------------------------
    def extract_features(self) -> dict:
        """Calculate the feature vector for the completed window and update the DigitalTwin.
        Returns a dict ready for CSV logging.
        """
        with self.lock:
            now = time.time()
            duration = max(now - self.window_start, 0.1)

            # Basic rate calculations
            packet_rate = self.packet_count / duration
            byte_rate = self.byte_count / duration

            unique_src = len(self.src_ips)
            unique_dst = len(self.dst_ips)
            unique_ports = len(self.dst_ports)

            # Active IP collection for topology
            active_ips = list(self.src_ips.keys()) + list(self.dst_ips.keys())
            active_ips_seen = list(set(active_ips))

            # Push new nodes to the DigitalTwin
            self.digital_twin.update_discovered_nodes(active_ips_seen)

            total_window_pkts = max(self.packet_count, 1)
            tcp_ratio = self.protocols["TCP"] / total_window_pkts
            udp_ratio = self.protocols["UDP"] / total_window_pkts
            icmp_ratio = self.protocols["ICMP"] / total_window_pkts

            avg_size = self.byte_count / total_window_pkts
            avg_entropy = self.payload_entropy_sum / total_window_pkts

            features = {
                "timestamp": now,
                "packet_rate": round(packet_rate, 2),
                "byte_rate": round(byte_rate, 2),
                "unique_src_ips": unique_src,
                "unique_dst_ips": unique_dst,
                "unique_dst_ports": unique_ports,
                "tcp_ratio": round(tcp_ratio, 3),
                "udp_ratio": round(udp_ratio, 3),
                "icmp_ratio": round(icmp_ratio, 3),
                "avg_packet_size": round(avg_size, 2),
                "payload_entropy": round(avg_entropy, 3),
                "active_ips_seen": active_ips_seen,
            }

            # Reset for the next window
            self.reset_window_stats()
            return features

    # ---------------------------------------------------------------------
    # CSV logging helper
    # ---------------------------------------------------------------------
    def log_features_to_csv(self, features: dict, label: int = 0) -> None:
        """Append a feature row to the CSV output file."""
        try:
            with open(self.output_csv, "a", newline="") as f:
                writer = csv.writer(f)
                writer.writerow([
                    features["timestamp"],
                    features["packet_rate"],
                    features["byte_rate"],
                    features["unique_src_ips"],
                    features["unique_dst_ips"],
                    features["unique_dst_ports"],
                    features["tcp_ratio"],
                    features["udp_ratio"],
                    features["icmp_ratio"],
                    features["avg_packet_size"],
                    features["payload_entropy"],
                    label,
                ])
        except Exception as e:
            print(f"[!] Error writing to CSV: {e}", file=sys.stderr)

    # ---------------------------------------------------------------------
    # Capture loops – Scapy, raw sockets, and emulator fallback
    # ---------------------------------------------------------------------
    def _scapy_sniff_loop(self) -> None:
        """Scapy sniffing thread runner targeting the active interface."""
        print("[+] Starting Scapy Sniff Engine...")
        self.sniffer_mode = "Scapy"
        iface_to_use = None
        if sys.platform == "win32":
            try:
                from scapy.all import get_windows_if_list
                for iface in get_windows_if_list():
                    for ip_addr in iface.get("ips", []):
                        if ip_addr == self.local_ip:
                            iface_to_use = iface.get("name")
                            print(
                                f"[+] Auto‑detected active network card: {iface.get('description')} ({iface_to_use})"
                            )
                            break
            except Exception as e:
                print(f"[-] Scapy interface lookup failed: {e}", file=sys.stderr)

        try:
            if iface_to_use:
                self.active_interface = iface_to_use
                sniff(
                    iface=iface_to_use,
                    prn=self.handle_scapy_packet,
                    store=0,
                    stop_filter=lambda x: not self.running,
                )
            else:
                self.active_interface = "Default Adapter"
                sniff(
                    prn=self.handle_scapy_packet,
                    store=0,
                    stop_filter=lambda x: not self.running,
                )
        except Exception as e:
            print(
                f"[-] Scapy sniff failed ({iface_to_use or 'default'}): {e}. Switching to raw sockets...",
                file=sys.stderr,
            )
            self._raw_socket_sniff_loop()

    def _raw_socket_sniff_loop(self) -> None:
        """Fallback raw‑socket sniffing (IPv4/TCP/UDP) for environments without Scapy."""
        print("[+] Starting Raw Socket Sniff Engine...")
        self.sniffer_mode = "Raw Sockets"
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_RAW, socket.IPPROTO_IP)
            s.bind(("0.0.0.0", 0))
            s.setsockopt(socket.IPPROTO_IP, socket.IP_HDRINCL, 1)
            if sys.platform == "win32":
                s.ioctl(socket.SIO_RCVALL, socket.RCVALL_ON)
            s.settimeout(1.0)
        except Exception as e:
            print(f"[-] Raw socket init failed: {e}", file=sys.stderr)
            print("[*] Falling back to high‑fidelity emulator.", file=sys.stderr)
            self._emulator_loop()
            return

        while self.running:
            try:
                packet, _ = s.recvfrom(65565)
                ip_header = packet[0:20]
                iph = struct.unpack("!BBHHHBBH4s4s", ip_header)
                version_ihl = iph[0]
                ihl = version_ihl & 0xF
                iph_length = ihl * 4
                protocol = iph[6]
                src_ip = socket.inet_ntoa(iph[8])
                dst_ip = socket.inet_ntoa(iph[9])
                size = len(packet)
                payload = packet[iph_length:]
                self.process_packet_fields(src_ip, dst_ip, protocol, size, payload)
            except socket.timeout:
                continue
            except Exception as e:
                if self.running:
                    print(f"[-] Raw socket error: {e}", file=sys.stderr)

        if sys.platform == "win32":
            try:
                s.ioctl(socket.SIO_RCVALL, socket.RCVALL_OFF)
            except Exception:
                pass

    def _emulator_loop(self) -> None:
        """High‑fidelity traffic emulator used when privileged capture is unavailable."""
        print("[+] Starting Network Flow Emulator (no admin privileges) ...")
        self.sniffer_mode = "High‑Fidelity Emulator"
        parts = self.local_ip.split('.')
        subnet = f"{parts[0]}.{parts[1]}.{parts[2]}." if len(parts) == 4 else "192.168.1."

        # Pre‑defined device pools aligned with the detected subnet
        cctvs = [f"{subnet}10", f"{subnet}11", f"{subnet}12"]
        gates = [f"{subnet}5", f"{subnet}6", f"{subnet}7"]
        desks = [f"{subnet}15", f"{subnet}16", f"{subnet}17"]
        servers = [f"{subnet}100", f"{subnet}101", f"{subnet}50"]  # DB, Mainframe, Firewall
        office_lans = [
            f"{subnet}44",
            f"{subnet}72",
            f"{subnet}115",
            f"{subnet}182",
            f"{subnet}208",
        ]
        print(f"[+] Emulator simulating subnet {subnet}*")

        while self.running:
            burst_size = random.randint(15, 45)
            for _ in range(burst_size):
                src_type = random.choice(["cctv", "gate", "desk", "office_lan", "external"])
                if src_type == "cctv":
                    src = random.choice(cctvs)
                    dst = servers[2]
                    proto = "UDP"
                    size = random.randint(1000, 1450)
                elif src_type == "gate":
                    src = random.choice(gates)
                    dst = servers[0]
                    proto = "TCP"
                    size = random.randint(200, 800)
                elif src_type == "desk":
                    src = random.choice(desks)
                    dst = random.choice(servers)
                    proto = "TCP"
                    size = random.randint(150, 1200)
                elif src_type == "office_lan":
                    src = random.choice(office_lans)
                    dst = random.choice(servers)
                    proto = random.choice(["TCP", "UDP"])
                    size = random.randint(64, 512)
                else:
                    src = f"8.8.8.{random.randint(1, 254)}"
                    dst = servers[2]
                    proto = random.choice(["TCP", "UDP"])
                    size = random.randint(64, 1500)
                self.process_packet_fields(src, dst, proto, size)
            time.sleep(random.uniform(0.1, 0.5))

    # ---------------------------------------------------------------------
    # Public control methods
    # ---------------------------------------------------------------------
    def start(self) -> None:
        if self.running:
            return
        self.running = True
        self.reset_window_stats()
        if SCAPY_AVAILABLE:
            self.thread = threading.Thread(target=self._scapy_sniff_loop, daemon=True)
        else:
            self.thread = threading.Thread(target=self._raw_socket_sniff_loop, daemon=True)
        self.thread.start()
        print(f"[*] AeroGuard Packet Capture Engine Started (Mode: {self.sniffer_mode})")

    def stop(self) -> None:
        self.running = False
        if hasattr(self, "thread"):
            self.thread.join(timeout=2.0)
        print("[-] AeroGuard Packet Capture Engine Stopped.")

if __name__ == "__main__":
    sniffer = PacketSniffer(output_csv="../data/test_traffic.csv")
    sniffer.start()
    try:
        for i in range(3):
            time.sleep(3)
            feats = sniffer.extract_features()
            print(f"Window {i+1} Aggregated Features: {feats}")
            sniffer.log_features_to_csv(feats, label=0)
    finally:
        sniffer.stop()
