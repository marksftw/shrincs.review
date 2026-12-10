output "security_group_id" {
  value = aws_security_group.orchestrator.id
}

output "role_arn" {
  description = "The only caller allowed on broker-orchestrator."
  value       = aws_iam_role.orchestrator.arn
}

output "events_queue_arn" {
  value = aws_sqs_queue.events.arn
}

output "events_queue_url" {
  value = aws_sqs_queue.events.url
}

output "function_name" {
  value = aws_lambda_function.orchestrator.function_name
}

output "budget_table_name" {
  value = aws_dynamodb_table.budget.name
}

output "provider_key_secret_arns" {
  value = { for k, s in aws_secretsmanager_secret.provider_key : k => s.arn }
}

output "schedule_name" {
  value = aws_scheduler_schedule.hourly.name
}
