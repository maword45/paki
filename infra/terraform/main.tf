terraform {
  required_version = ">= 1.5.0"
  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~> 1.43.0"
    }
  }
}

provider "hcloud" {
  token = var.hcloud_token
}

# ─── Private Network ──────────────────────────────────────────────────────────

resource "hcloud_network" "paki_net" {
  name     = "paki-private-net"
  ip_range = "10.0.0.0/16"
}

resource "hcloud_network_subnet" "paki_subnet" {
  type         = "cloud"
  network_id   = hcloud_network.paki_net.id
  range        = "10.0.1.0/24"
  network_zone = "eu-central"
}

# ─── Firewalls ────────────────────────────────────────────────────────────────

resource "hcloud_firewall" "paki_fw" {
  name = "paki-firewall"

  # Allow HTTP/HTTPS public ingress
  rule {
    direction = "in"
    protocol  = "tcp"
    port      = "80"
    ips       = ["0.0.0.0/0", "::/0"]
  }

  rule {
    direction = "in"
    protocol  = "tcp"
    port      = "443"
    ips       = ["0.0.0.0/0", "::/0"]
  }

  # Allow public api-gateway access
  rule {
    direction = "in"
    protocol  = "tcp"
    port      = "3000"
    ips       = ["0.0.0.0/0", "::/0"]
  }

  # Allow SSH for administration
  rule {
    direction = "in"
    protocol  = "tcp"
    port      = "22"
    ips       = var.admin_ips
  }
}

# ─── Compute Resources ────────────────────────────────────────────────────────

# CX21 for API and Core microservices
resource "hcloud_server" "paki_core" {
  name        = "paki-core-node"
  server_type = "cx21"
  image       = "ubuntu-22.04"
  location    = "nbg1"
  ssh_keys    = [var.ssh_key_name]
  firewall_ids = [hcloud_firewall.paki_fw.id]

  network {
    network_id = hcloud_network.paki_net.id
    ip         = "10.0.1.10"
  }

  depends_on = [hcloud_network_subnet.paki_subnet]
}

# CX31 for Computer Vision inference nodes (higher CPU demand)
resource "hcloud_server" "paki_cv" {
  name        = "paki-cv-node"
  server_type = "cx31"
  image       = "ubuntu-22.04"
  location    = "nbg1"
  ssh_keys    = [var.ssh_key_name]
  firewall_ids = [hcloud_firewall.paki_fw.id]

  network {
    network_id = hcloud_network.paki_net.id
    ip         = "10.0.1.11"
  }

  depends_on = [hcloud_network_subnet.paki_subnet]
}

# ─── Managed DB & Cache Stubs (Hetzner Managed DB or custom cluster) ──────────

# PostgreSQL 15 Instance Stub
# Hetzner Cloud doesn't offer native managed DBs inside TF provider hcloud directly, 
# so we document setting up postgres inside a server block or using a database partner.
# Here we define local VM resources or reference managed deployment variables.
