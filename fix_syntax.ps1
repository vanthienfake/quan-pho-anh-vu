$path = "game-data.js"
$content = Get-Content $path -Raw -Encoding UTF8
# The broken line ends with }}} before const SHOP_RECIPES
# We need to replace }}} followed by newline + const SHOP_RECIPES with }]; + newline + const SHOP_RECIPES
$fixed = $content -replace "(\x27Búa Bình An — Cu Vàng được bảo vệ!\x27\})\}\}", '$1}]'
Set-Content $path $fixed -Encoding UTF8
Write-Host "Fixed! Lines around 134:"
(Get-Content $path)[131..136] | ForEach-Object { Write-Host $_ }
