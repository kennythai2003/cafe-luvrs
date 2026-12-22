resource "random_password" "db" {
  length  = 32
  special = false # it goes inside a url
}

resource "random_password" "auth" {
  length = 48
}

resource "aws_db_subnet_group" "main" {
  name       = "cafe-luvrs"
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_db_instance" "main" {
  identifier                 = "cafe-luvrs"
  engine                     = "postgres"
  engine_version             = "17"
  instance_class             = "db.t4g.micro"
  allocated_storage          = 20
  storage_type               = "gp3"
  storage_encrypted          = true
  db_name                    = "cafe_luvrs"
  username                   = "cafe"
  password                   = random_password.db.result
  db_subnet_group_name       = aws_db_subnet_group.main.name
  vpc_security_group_ids     = [aws_security_group.db.id]
  publicly_accessible        = false
  multi_az                   = var.high_availability
  auto_minor_version_upgrade = true

  # this is a demo that gets torn down: everything in it can be imported again
  backup_retention_period = 1
  skip_final_snapshot     = true
  apply_immediately       = true
}

locals {
  secrets = merge(
    {
      DATABASE_URL       = "postgresql://cafe:${random_password.db.result}@${aws_db_instance.main.endpoint}/cafe_luvrs?sslmode=require"
      BETTER_AUTH_SECRET = random_password.auth.result
    },
    var.google_client_id == "" ? {} : {
      GOOGLE_CLIENT_ID     = var.google_client_id
      GOOGLE_CLIENT_SECRET = var.google_client_secret
    },
  )
  secret_names = toset(concat(["DATABASE_URL", "BETTER_AUTH_SECRET"], var.google_client_id == "" ? [] : ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"]))
}

resource "aws_ssm_parameter" "secret" {
  for_each = local.secret_names
  name     = "/cafe-luvrs/${each.key}"
  type     = "SecureString"
  value    = local.secrets[each.key]
}
