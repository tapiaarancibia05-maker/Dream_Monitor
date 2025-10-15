export interface RouterConnection {
  id: string;
  name: string;
  ip: string;
  username: string;
  password?: string;
  status: 'connected' | 'disconnected' | 'error' | 'connecting';
  lastSeen: Date;
  deviceType?: 'cisco' | 'juniper' | 'huawei' | 'generic';
  capabilities?: string[];
}

export interface Interface {
  name: string;
  status: 'up' | 'down' | 'admin-down';
  description: string;
  vlan?: number;
  ip?: string;
  subnet?: string;
  speed?: string;
  duplex?: 'full' | 'half' | 'auto';
  mtu?: number;
  type?: 'ethernet' | 'serial' | 'loopback' | 'tunnel';
  // Nueva información RESTCONF
  enabled?: boolean;
  ipv4_address?: string;
  ipv4_netmask?: string;
  ipv4_forwarding?: boolean;
  ipv6_addresses?: string[];
  ipv6_forwarding?: boolean;
}

export interface Vlan {
  id: number;
  name: string;
  description: string;
  interfaces: string[];
  ip?: string;
  subnet?: string;
  status: 'active' | 'inactive';
}

export interface ShowRunConfig {
  hostname: string;
  version: string;
  interfaces: Interface[];
  vlans: Vlan[];
  routing: any[];
  acl: any[];
  rawConfig: string;
  lastUpdated: Date;
}

export interface NetworkDevice {
  id: string;
  name: string;
  ip: string;
  type: 'router' | 'switch' | 'firewall' | 'access-point';
  vendor: string;
  model: string;
  os: string;
  version: string;
  uptime: number;
  interfaces: Interface[];
  status: 'online' | 'offline' | 'maintenance';
}

export interface ConnectionTest {
  ping: boolean;
  telnet: boolean;
  ssh: boolean;
  snmp: boolean;
  lastTest: Date;
  responseTime?: number;
}

export interface SDNConfig {
  routers: RouterConnection[];
  defaultCredentials: {
    username: string;
    password: string;
  };
  connectionTimeout: number;
  retryAttempts: number;
  autoRefresh: boolean;
  refreshInterval: number;
}

export interface CommandResult {
  command: string;
  output: string;
  success: boolean;
  timestamp: Date;
  error?: string;
}

export interface InterfaceStats {
  name: string;
  bytesIn: number;
  bytesOut: number;
  packetsIn: number;
  packetsOut: number;
  errorsIn: number;
  errorsOut: number;
  dropsIn: number;
  dropsOut: number;
  utilization: number;
  lastUpdated: Date;
}

export interface VlanAssignment {
  interface: string;
  vlanId: number;
  mode: 'access' | 'trunk' | 'hybrid';
  nativeVlan?: number;
  allowedVlans?: number[];
}

export interface NetworkTopology {
  devices: NetworkDevice[];
  connections: {
    from: string;
    to: string;
    interface: string;
    type: 'ethernet' | 'serial' | 'wireless';
  }[];
  vlans: Vlan[];
}

export interface BackupConfig {
  id: string;
  deviceName: string;
  configType: 'running' | 'startup' | 'vlan';
  content: string;
  timestamp: Date;
  size: number;
  checksum: string;
}

export interface SDNError {
  code: string;
  message: string;
  device?: string;
  command?: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
}
