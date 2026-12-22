# Plans the whole stack against a pretend aws: no account, no cost.
mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = { names = ["us-west-2a", "us-west-2b"] }
  }
}

variables {
  budget_email = "test@example.com"
}

run "cheap_by_default" {
  command = plan
  assert {
    condition     = aws_ecs_service.api.desired_count == 1 && !aws_db_instance.main.multi_az
    error_message = "the default must be the cheap single-copy setup"
  }
  assert {
    condition     = !aws_db_instance.main.publicly_accessible && aws_lb.main.internal
    error_message = "the database and load balancer must not be public"
  }
  assert {
    condition     = length(aws_ssm_parameter.secret) == 2
    error_message = "google keys should only exist when they are provided"
  }
}

run "high_availability" {
  command = plan
  variables {
    high_availability    = true
    google_client_id     = "id"
    google_client_secret = "secret"
  }
  assert {
    condition     = aws_ecs_service.api.desired_count == 2 && aws_db_instance.main.multi_az
    error_message = "high availability needs two copies and a standby database"
  }
  assert {
    condition     = length(aws_ssm_parameter.secret) == 4
    error_message = "google keys should reach the api"
  }
}
