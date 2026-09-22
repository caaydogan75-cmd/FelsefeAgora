# Agora Felsefe Portföyü - Windows Executable (.exe) Kullanım Kılavuzu

Bu proje, Windows işletim sisteminde Node.js kurulumu gerektirmeden doğrudan çalıştırılabilen bir `.exe` (çalıştırılabilir dosya) haline getirilmiştir.

---

## 📁 Dosya Konumu

Oluşturulan çalıştırılabilir dosyalar `dist/` klasörü içerisinde yer almaktadır:
- **Windows (64-bit)**: `dist/felsefe_portfoyu-win-x64.exe`
- **macOS (Apple Silicon)**: `dist/felsefe_portfoyu-macos-arm64`
- **macOS (Intel)**: `dist/felsefe_portfoyu-macos-x64`

---

## 🚀 Çalıştırma Adımları (Windows)

1. **`.env` Dosyasını Hazırlama**:
   - `dist/` klasörüne `felsefe_portfoyu-win-x64.exe` dosyasının yanına `.env` dosyanızı koyun.
   - `.env` içeriğinde `GEMINI_API_KEY` değişkenini kendi API anahtarınızla tanımlayın:
     ```env
     GEMINI_API_KEY=AIzaSy...
     GEMINI_MODEL=gemini-2.0-flash
     PORT=8080
     ```

2. **Uygulamayı Başlatma**:
   - `felsefe_portfoyu-win-x64.exe` dosyasına çift tıklayın.
   - Sunucu arka planda başlayacak ve varsayılan internet tarayıcınız otomatik olarak **`http://localhost:8080`** adresini açacaktır.

3. **Uygulamayı Kapatma**:
   - Açılan komut satırı (Terminal) penceresini kapattığınızda uygulama ve sunucu sonlanır.

---

## 🛠️ Yeniden Derleme (Re-build) Komutları

Gelecekte kodlarda değişiklik yaptığınızda yeniden `.exe` dosyası üretmek için terminalde şu komutları kullanabilirsiniz:

- **Sadece Windows Exe Derleme**:
  ```bash
  npm run build:win
  ```

- **Sadece macOS Binary Derleme**:
  ```bash
  npm run build:mac
  ```

- **Tüm Platformlar İçin Derleme**:
  ```bash
  npm run build:all
  ```
