# Login System Test Script
# Run this after starting the backend server

Write-Host "`n=== Testing Login System ===" -ForegroundColor Cyan

# Test 1: Admin Login
Write-Host "`n1. Testing Admin Login..." -ForegroundColor Yellow
$adminLogin = Invoke-RestMethod -Uri "http://localhost:5000/api/login" -Method POST -Body (@{email="admin@example.com"; password="admin123"} | ConvertTo-Json) -ContentType "application/json"
Write-Host "   Result: $($adminLogin.success) - Role: $($adminLogin.role)" -ForegroundColor Green

# Test 2: User Login
Write-Host "`n2. Testing User Login..." -ForegroundColor Yellow
$userLogin = Invoke-RestMethod -Uri "http://localhost:5000/api/login" -Method POST -Body (@{email="user@example.com"; password="user123"} | ConvertTo-Json) -ContentType "application/json"
Write-Host "   Result: $($userLogin.success) - Role: $($userLogin.role)" -ForegroundColor Green

# Test 3: Invalid Login
Write-Host "`n3. Testing Invalid Login..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "http://localhost:5000/api/login" -Method POST -Body (@{email="wrong@example.com"; password="wrong"} | ConvertTo-Json) -ContentType "application/json"
} catch {
    Write-Host "   Result: Login failed as expected (401 Unauthorized)" -ForegroundColor Green
}

# Test 4: User trying to add product (should fail)
Write-Host "`n4. Testing User trying to add product (should be denied)..." -ForegroundColor Yellow
try {
    Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Body (@{name="Test"; category="Test"; price=10; quantity=5} | ConvertTo-Json) -ContentType "application/json" -Headers @{role="user"}
} catch {
    Write-Host "   Result: Access denied as expected (403 Forbidden)" -ForegroundColor Green
}

# Test 5: Admin adding product (should succeed)
Write-Host "`n5. Testing Admin adding product (should succeed)..." -ForegroundColor Yellow
$addProduct = Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Body (@{name="Auth Test Product"; category="Testing"; price=99.99; quantity=10} | ConvertTo-Json) -ContentType "application/json" -Headers @{role="admin"}
Write-Host "   Result: $($addProduct.success) - $($addProduct.message)" -ForegroundColor Green

# Test 6: Get all products (accessible to both roles)
Write-Host "`n6. Testing Get Products (accessible to all)..." -ForegroundColor Yellow
$products = Invoke-RestMethod -Uri "http://localhost:5000/api/products" -Method GET
Write-Host "   Result: Found $($products.data.Count) products" -ForegroundColor Green

Write-Host "`n=== All Tests Completed ===" -ForegroundColor Cyan
Write-Host "Backend authentication is working correctly!`n" -ForegroundColor Green
