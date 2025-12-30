$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    name = "Laptop"
    category = "Electronics"
    price = 999.99
    quantity = 50
} | ConvertTo-Json

Write-Host "Adding Laptop..." -ForegroundColor Cyan
$response1 = Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Headers $headers -Body $body
Write-Host "Response: $($response1 | ConvertTo-Json)" -ForegroundColor Green

$body2 = @{
    name = "Wireless Mouse"
    category = "Electronics"
    price = 29.99
    quantity = 5
} | ConvertTo-Json

Write-Host "`nAdding Wireless Mouse..." -ForegroundColor Cyan
$response2 = Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Headers $headers -Body $body2
Write-Host "Response: $($response2 | ConvertTo-Json)" -ForegroundColor Green

$body3 = @{
    name = "Office Chair"
    category = "Furniture"
    price = 199.99
    quantity = 0
} | ConvertTo-Json

Write-Host "`nAdding Office Chair..." -ForegroundColor Cyan
$response3 = Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Headers $headers -Body $body3
Write-Host "Response: $($response3 | ConvertTo-Json)" -ForegroundColor Green

Write-Host "`nFetching all products..." -ForegroundColor Cyan
$allProducts = Invoke-RestMethod -Uri "http://localhost:5000/api/products" -Method GET
Write-Host "Total products: $($allProducts.count)" -ForegroundColor Yellow
Write-Host ($allProducts.data | Format-Table -AutoSize | Out-String) -ForegroundColor White
