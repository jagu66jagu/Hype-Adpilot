# 🚀 Hype-Adpilot

Unified Performance Marketing Intelligence Platform.  
Google Ads · Meta · TikTok · DV360 verilerini tek ekranda toplar, AI ile analiz eder.

---

## Mimari

```
GitHub Repo
├── backend/     → Python (FastAPI) — API'ları çeker, DB'ye yazar
└── frontend/    → Next.js (React) — Dashboard UI
```

- **Frontend** → Vercel'e deploy edilir (otomatik)
- **Backend** → Ajans sunucusunda veya Railway'de çalışır

---

## 1. Backend Kurulum

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# .env dosyasını oluştur
cp .env.example .env
# .env içindeki API key'leri doldur

# DB'yi başlat
python models.py

# Sunucuyu çalıştır
uvicorn main:app --reload --port 8000
```

### API Key Nereden Alınır?

| Platform | Nereye gidilir |
|----------|----------------|
| Google Ads | [Google Ads API Center](https://developers.google.com/google-ads/api/docs/get-started/overview) |
| Meta | [Meta for Developers](https://developers.facebook.com/) → App → Marketing API |
| TikTok | [TikTok Marketing API](https://business-api.tiktok.com/) |

---

## 2. Frontend Kurulum

```bash
cd frontend
npm install

# .env.local oluştur
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

npm run dev
# → http://localhost:3000
```

---

## 3. Vercel Deploy (Frontend)

```bash
cd frontend
npx vercel --prod
# Vercel dashboard'dan NEXT_PUBLIC_API_URL environment variable'ını ekle
```

---

## 4. Sunucuya Backend Deploy

```bash
# Sunucuda (ajans sunucusu veya Railway)
git pull
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000

# PM2 ile sürekli çalıştırma (opsiyonel)
pm2 start "uvicorn main:app --host 0.0.0.0 --port 8000" --name adpilot-backend
```

---

## 5. Müşteri + Hesap Ekleme

```python
# Yeni müşteri ekle (bir kere çalıştır)
from models import get_session, Client, AdAccount

session = get_session()

# Müşteriyi ekle
client = Client(id="marka-xyz", name="Marka XYZ", industry="E-ticaret", currency="TRY")
session.add(client)

# Reklam hesaplarını ekle
session.add(AdAccount(id="1234567890", client_id="marka-xyz", platform="google_ads", account_name="Marka XYZ - Search"))
session.add(AdAccount(id="act_9876543", client_id="marka-xyz", platform="meta", account_name="Marka XYZ - Meta"))

session.commit()
print("✅ Müşteri eklendi")
```

---

## Sonraki Sprint

- [ ] Anomali detection agent
- [ ] AI insight writer (Claude API entegrasyonu)  
- [ ] Müşteri bazlı dashboard URL'leri
- [ ] PDF rapor çıktısı
- [ ] Slack/Mail alert sistemi
