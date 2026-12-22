# Cafe Luvrs on AWS

CloudFront serves the web app from S3 and sends `/api/*` through a private load balancer to the API on ECS
Fargate, which uses RDS PostgreSQL. It is meant to be created for a demo and destroyed afterwards: it costs
money for every hour it exists.

`terraform test` checks the plan against a pretend AWS. It needs no account.

## Create

Needs the AWS CLI (signed in), Terraform and Docker. Run from this folder.

```bash
cp example.tfvars terraform.tfvars      # set budget_email
terraform init
terraform apply -target=aws_ecr_repository.app      # the image registry first

REGISTRY=$(terraform output -raw registry)
aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin $REGISTRY
for t in api jobs; do
  docker build --platform linux/arm64 --target $t -t $REGISTRY/cafe-luvrs-$t:latest ../../server
  docker push $REGISTRY/cafe-luvrs-$t:latest
done

terraform apply
```

Create the tables, then import a city:

```bash
job() { aws ecs run-task --region us-west-2 --cluster cafe-luvrs --launch-type FARGATE --task-definition cafe-luvrs-jobs \
  --network-configuration "$(terraform output -raw job_network)" \
  --overrides "{\"containerOverrides\":[{\"name\":\"jobs\",\"command\":$1}]}"; }
job '["npm","run","db:migrate"]'        # wait for it to finish: aws logs tail /cafe-luvrs --region us-west-2
job '["npm","run","import:cafes","--","San Francisco"]'
```

Upload the web app:

```bash
(cd ../.. && npm run build)
aws s3 sync ../../dist s3://$(terraform output -raw web_bucket) --delete
aws cloudfront create-invalidation --distribution-id $(terraform output -raw distribution_id) --paths '/*'
terraform output url
```

For Google sign-in, set the two Google variables and add `terraform output google_redirect_uri` to the OAuth client.

## Destroy

```bash
terraform destroy
```

This deletes the database too. Check the AWS billing page the next day to confirm nothing is left.

## Choices

- `high_availability = true` runs two API copies and a standby database. The default is one of each.
- There is no NAT gateway: API tasks sit in public subnets, and their security group admits only the load balancer.
- The Terraform state holds the database password, so it stays out of git.
