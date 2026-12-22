resource "aws_ecr_repository" "app" {
  for_each     = toset(["api", "jobs"])
  name         = "cafe-luvrs-${each.key}"
  force_delete = true
  image_scanning_configuration { scan_on_push = true }
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/cafe-luvrs"
  retention_in_days = 7
}

resource "aws_ecs_cluster" "main" {
  name = "cafe-luvrs"
}

# lets ecs pull the images, write logs and read exactly these secrets. the app itself gets no aws access
resource "aws_iam_role" "execution" {
  name = "cafe-luvrs-execution"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "ecs-tasks.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy_attachment" "execution" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "secrets" {
  name = "read-secrets"
  role = aws_iam_role.execution.id
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "ssm:GetParameters", Resource = [for p in aws_ssm_parameter.secret : p.arn] }]
  })
}

locals {
  secrets_for_ecs = [for name in sort(tolist(local.secret_names)) : { name = name, valueFrom = aws_ssm_parameter.secret[name].arn }]
  logs = { for name in ["api", "jobs"] : name => {
    logDriver = "awslogs"
    options   = { awslogs-group = aws_cloudwatch_log_group.app.name, awslogs-region = var.region, awslogs-stream-prefix = name }
  } }
}

resource "aws_ecs_task_definition" "api" {
  family                   = "cafe-luvrs-api"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 256
  memory                   = 512
  execution_role_arn       = aws_iam_role.execution.arn
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "ARM64" # cheaper, and matches images built on an apple silicon mac
  }
  container_definitions = jsonencode([{
    name             = "api"
    image            = "${aws_ecr_repository.app["api"].repository_url}:${var.image_tag}"
    essential        = true
    portMappings     = [{ containerPort = 3001 }]
    environment      = [{ name = "BETTER_AUTH_URL", value = "https://${aws_cloudfront_distribution.main.domain_name}" }]
    secrets          = local.secrets_for_ecs
    logConfiguration = local.logs["api"]
  }])
}

# migrations and imports: run by hand, see README.md
resource "aws_ecs_task_definition" "jobs" {
  family                   = "cafe-luvrs-jobs"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 1024
  memory                   = 4096
  execution_role_arn       = aws_iam_role.execution.arn
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "ARM64"
  }
  container_definitions = jsonencode([{
    name             = "jobs"
    image            = "${aws_ecr_repository.app["jobs"].repository_url}:${var.image_tag}"
    essential        = true
    secrets          = local.secrets_for_ecs
    logConfiguration = local.logs["jobs"]
  }])
}

# only cloudfront can reach it: it has no public address
resource "aws_lb" "main" {
  name               = "cafe-luvrs"
  internal           = true
  load_balancer_type = "application"
  subnets            = aws_subnet.private[*].id
  security_groups    = [aws_security_group.lb.id]
}

resource "aws_lb_target_group" "api" {
  name                 = "cafe-luvrs-api"
  port                 = 3001
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = aws_vpc.main.id
  deregistration_delay = 15
  health_check {
    path                = "/api/health"
    interval            = 10
    healthy_threshold   = 2
    unhealthy_threshold = 2
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}

resource "aws_ecs_service" "api" {
  name            = "api"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.api.arn
  desired_count   = var.high_availability ? 2 : 1
  launch_type     = "FARGATE"

  # public subnets save the price of a nat gateway; the security group still only admits the load balancer
  network_configuration {
    subnets          = aws_subnet.public[*].id
    security_groups  = [aws_security_group.api.id]
    assign_public_ip = true
  }
  load_balancer {
    target_group_arn = aws_lb_target_group.api.arn
    container_name   = "api"
    container_port   = 3001
  }
  # a release that never becomes healthy is undone automatically
  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
  depends_on = [aws_lb_listener.http, aws_iam_role_policy.secrets, aws_iam_role_policy_attachment.execution]
}
