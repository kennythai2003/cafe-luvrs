variable "region" {
  type    = string
  default = "us-west-2" # the open cafe data lives here too, so imports are quick
}

variable "image_tag" {
  type        = string
  default     = "latest"
  description = "Tag of the api and jobs images pushed to ECR."
}

variable "high_availability" {
  type        = bool
  default     = false
  description = "Two api copies and a standby database. About twice the hourly cost."
}

variable "budget_email" {
  type        = string
  description = "Gets an email when the month's spend passes, or is forecast to pass, the budget."
}

variable "monthly_budget_usd" {
  type    = number
  default = 10
}

variable "google_client_id" {
  type    = string
  default = ""
}

variable "google_client_secret" {
  type      = string
  default   = ""
  sensitive = true
}
