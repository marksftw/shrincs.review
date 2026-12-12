output "function_name" {
  description = "Set AUTO_REVIEW_FUNCTION_NAME to this in /etc/shrincs/api.env."
  value       = aws_lambda_function.auto_reviewer.function_name
}

output "function_arn" {
  value = aws_lambda_function.auto_reviewer.arn
}

output "role_arn" {
  value = aws_iam_role.auto_reviewer.arn
}

output "alarm_names" {
  value = concat([for a in aws_cloudwatch_metric_alarm.alert : a.alarm_name], [aws_cloudwatch_metric_alarm.errors.alarm_name])
}
