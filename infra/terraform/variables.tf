variable "hcloud_token" {
  description = "Hetzner Cloud API Token"
  type        = string
  sensitive   = true
}

variable "ssh_key_name" {
  description = "Name of the SSH key registered in Hetzner Cloud to associate with servers"
  type        = string
}

variable "admin_ips" {
  description = "List of administrator IP addresses allowed to SSH into the nodes"
  type        = list(string)
  default     = ["0.0.0.0/0"] # Default to open but should be restricted in production
}
