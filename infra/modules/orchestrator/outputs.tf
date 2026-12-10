output "security_group_id" {
  value = aws_security_group.orchestrator.id
}

output "role_arn" {
  description = "The only caller allowed on broker-orchestrator."
  value       = aws_iam_role.fn["orchestrator"].arn
}

output "events_queue_arn" {
  value = aws_sqs_queue.events.arn
}

output "events_queue_url" {
  value = aws_sqs_queue.events.url
}

output "function_names" {
  value = { for k, f in aws_lambda_function.fn : k => f.function_name }
}

output "llm_secret_arns" {
  value = { for k, s in aws_secretsmanager_secret.llm : k => s.arn }
}

output "schedule_name" {
  value = aws_scheduler_schedule.hourly.name
}
