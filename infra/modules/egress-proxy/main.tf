# egress-proxy: the orchestrator's only path to the internet. Domain allow-list (03 §2.3 C, §3.2).
# Threats T-19, T-20 (no URL-fetching reach), A-01.

terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

locals {
  domains = distinct(concat(
    [for l in split("\n", trimspace(file("${path.module}/allowlist.txt"))) : trimspace(l) if trimspace(l) != ""],
    var.extra_allowed_domains,
  ))
  squid_conf = templatefile("${path.module}/squid.conf.tftpl", {
    listen_port = var.listen_port
    client_cidr = var.client_cidr
    domains     = local.domains
  })
}

resource "aws_security_group" "proxy" {
  name        = "${var.name_prefix}-egress-proxy"
  description = "Egress proxy: listen port from the orchestrator SG only"
  vpc_id      = var.vpc_id
  tags        = { "shrincs:role" = "proxy" }
}

resource "aws_vpc_security_group_ingress_rule" "from_orchestrator" {
  security_group_id            = aws_security_group.proxy.id
  ip_protocol                  = "tcp"
  from_port                    = var.listen_port
  to_port                      = var.listen_port
  referenced_security_group_id = var.client_security_group_id
}

resource "aws_vpc_security_group_egress_rule" "https" {
  security_group_id = aws_security_group.proxy.id
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
  cidr_ipv4         = "0.0.0.0/0"
  description       = "CONNECT to allow-listed names only; enforced by squid ACL"
}

resource "aws_vpc_security_group_egress_rule" "dns_udp" {
  security_group_id = aws_security_group.proxy.id
  ip_protocol       = "udp"
  from_port         = 53
  to_port           = 53
  cidr_ipv4         = var.vpc_resolver_cidr
}

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "proxy" {
  name               = "${var.name_prefix}-egress-proxy"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
  tags               = { "shrincs:role" = "proxy" }
}

# SSM only (03 §3.2).
resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.proxy.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

resource "aws_iam_instance_profile" "proxy" {
  name = "${var.name_prefix}-egress-proxy"
  role = aws_iam_role.proxy.name
}

resource "aws_instance" "proxy" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  subnet_id              = var.subnet_id
  vpc_security_group_ids = [aws_security_group.proxy.id]
  iam_instance_profile   = aws_iam_instance_profile.proxy.name
  source_dest_check      = true

  credit_specification {
    cpu_credits = "standard"
  }

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  root_block_device {
    volume_type = "gp3"
    volume_size = var.root_volume_gib
    encrypted   = true
  }

  user_data = <<-EOT
    #!/bin/sh
    set -eu
    cat > /etc/squid/squid.conf <<'CONF'
    ${indent(4, local.squid_conf)}
    CONF
    systemctl restart squid
  EOT

  user_data_replace_on_change = true

  tags = { Name = "${var.name_prefix}-egress-proxy", "shrincs:role" = "proxy" }
}

resource "aws_eip" "proxy" {
  domain   = "vpc"
  instance = aws_instance.proxy.id
  tags     = { Name = "${var.name_prefix}-egress-proxy", "shrincs:role" = "proxy" }
}
