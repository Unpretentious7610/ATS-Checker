# ATS Resume Score Checker

Simple static website to check a resume for ATS-friendly content and give a score.

## Kaise chalaye

1. PowerShell open karein aur project folder mein aayen:
   `cd "C:\Users\adity\OneDrive\ドキュメント\ATS Checker"`
2. Local server start karein:
   `powershell -ExecutionPolicy Bypass -File .\serve.ps1`
3. Browser mein `http://localhost:8080` open karein.
4. Resume ka text paste karein, ya `Upload Resume PDF` se PDF file bhejein.
5. Keywords add karein (optional).
6. `Check ATS Score` button pe click karein.

## Quick fallback

Agar server start nahi karna hai, to `index.html` ko direct browser mein open karke text-paste mode use kar sakte hain. PDF upload ke liye internet connection zaroori ho sakta hai kyunki PDF reader CDN se load hota hai.

## Files

- `index.html` - website structure
- `styles.css` - design
- `script.js` - score calculation logic
- `serve.ps1` - zero-dependency local server for Windows PowerShell
