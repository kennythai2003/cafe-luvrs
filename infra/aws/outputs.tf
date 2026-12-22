output "url" {
  value = "https://${aws_cloudfront_distribution.main.domain_name}"
}

output "google_redirect_uri" {
  value       = "https://${aws_cloudfront_distribution.main.domain_name}/api/auth/callback/google"
  description = "Add this to the Google OAuth client."
}

output "web_bucket" {
  value = aws_s3_bucket.web.id
}

output "distribution_id" {
  value = aws_cloudfront_distribution.main.id
}

output "registry" {
  value = split("/", aws_ecr_repository.app["api"].repository_url)[0]
}

output "job_network" {
  value = "awsvpcConfiguration={subnets=[${aws_subnet.public[0].id}],securityGroups=[${aws_security_group.api.id}],assignPublicIp=ENABLED}"
}
