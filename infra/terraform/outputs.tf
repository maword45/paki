output "core_node_public_ip" {
  description = "Public IP address of the core microservices node"
  value       = hcloud_server.paki_core.ipv4_address
}

output "core_node_private_ip" {
  description = "Private IP address of the core microservices node"
  value       = hcloud_server.paki_core.network[*].ip
}

output "cv_node_public_ip" {
  description = "Public IP address of the computer vision inference node"
  value       = hcloud_server.paki_cv.ipv4_address
}

output "cv_node_private_ip" {
  description = "Private IP address of the computer vision inference node"
  value       = hcloud_server.paki_cv.network[*].ip
}

output "private_network_id" {
  description = "ID of the private network"
  value       = hcloud_network.paki_net.id
}
