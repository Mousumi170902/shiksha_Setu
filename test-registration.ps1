# Direct API test script
$body = @{
    firstName = "Test"
    lastName = "User"
    emailId = "testuser@example.com"
    phoneNo = "9876543210"
    password = "Test@123"
    role = "ROLE_STUDENT"
    street = "Test Street"
    city = "Test City"
    pincode = 123456
} | ConvertTo-Json

Write-Host "Sending registration request..."
Write-Host "Payload: $body"

$response = Invoke-RestMethod -Uri "http://localhost:8080/api/user/register" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body -ErrorAction Continue

Write-Host "Response Status: $($response.StatusCode)"
Write-Host "Response Body: $(ConvertTo-Json $response)"
