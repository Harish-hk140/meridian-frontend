@echo off
set BASE=C:\Users\V.Harish kumar\Downloads\category-product-catalog-main\category-product-catalog-main
cd /d "%BASE%"
node_modules\.bin\tsc --noEmit 1>"%BASE%\tsc.log" 2>&1
echo %ERRORLEVEL% > "%BASE%\tsc_exit.txt"
