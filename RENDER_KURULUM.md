# ☁️ Render.com Bulut Yayınlama (Deployment) Kılavuzu

Bu proje, **Render.com** üzerinde ücretsiz **Web Service** olarak çalışmaya %100 uyumludur.

---

## 🚀 1. Adım: GitHub Reposunun Bağlanması

1. [https://dashboard.render.com](https://dashboard.render.com) adresine giriş yapın.
2. **New +** butonuna tıklayın ve **Web Service** (veya Blueprints) seçeneğini seçin.
3. GitHub hesabınızı bağlayın ve şu depoyu seçin:
   👉 **`caaydogan75-cmd/FelsefeAgora`**

---

## ⚙️ 2. Adım: Servis Ayarları (Otomatik veya Manuel)

### A. Otomatik Kurulum (Blueprints):
Eğer **Blueprints** seçeneğini seçerseniz, projedeki `render.yaml` dosyası ayarları otomatik olarak okuyacaktır.

### B. Manuel Web Service Ayarları:
Eğer Manuel Web Service seçerseniz ayarları şu şekilde yapın:
- **Name**: `felsefe-agora`
- **Region**: Frankfurt / Oregon (size en yakın olanı)
- **Branch**: `main`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: `Free`

---

## 🔑 3. Adım: Ortam Değişkenleri (Environment Variables)

Render paneline aşağıdaki değişkenleri **Environment Variables** bölümünden ekleyin:

| Key | Value / Açıklama |
|---|---|
| `ANTHROPIC_API_KEY` | Kendi Anthropic (Claude) API anahtarınız (Örn: `sk-ant-...`) |
| `CLAUDE_MODEL` | `claude-sonnet-5-5` |
| `MONGODB_URI` | `mongodb+srv://...` (MongoDB Atlas bağlantı cümleniz) |

> ⚠️ **Not**: `ANTHROPIC_API_KEY` ve `MONGODB_URI` değerlerini Render paneline ekledikten sonra **Deploy** butonuna basarak canlıya alabilirsiniz!

---

## 🌐 4. Canlı Adresiniz
Deployment tamamlandığında Render size özel bir alan adı verecektir:
👉 **`https://felsefeagora.onrender.com`**
