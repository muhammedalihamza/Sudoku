# Hamza ve Berre — Sudoku ve Puzzle

Sudoku ve resimli puzzle, üç zorluk seviyesi, ipuçları, sıra bazlı oyun ve ortak oda.

## GitHub Pages

Bu depo doğrudan statik olarak yayımlanabilir; derleme gerektirmez.

1. Depoda **Settings → Pages** bölümünü aç.
2. **Build and deployment / Source:** Deploy from a branch.
3. Branch olarak **main**, klasör olarak **/ (root)** seçip **Save** tıkla.
4. Yayın tamamlandığında: https://muhammedalihamza.github.io/Sudoku/

## Ortak oda

Ön yüz GitHub Pages'ten çalışır. Ayrı cihazlardan oynama işlemleri, mevcut https://berre-ve-ben-oyun-kosesi.leanamber34.chatgpt.site/api/room servisinde senkronize edilir. ChatGPT hesabı gerekmez. Hizmet kapatılırsa aynı cihazda oyun çalışmaya devam eder; çevrimiçi oda için yeni bir sunucu gerekir.

## Geliştirme

Kaynak dosyaları `src/` içinde, üretim dosyaları `assets/` içinde yer alır. Tasarımı değiştirdikten sonra `npm install` ve `npm run build` ile JavaScript paketini güncelle. `index.html` doğrudan statik olarak servis edilir.
