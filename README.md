# 🎟️ Kazı Kazan Simülasyon Oyunu

Modern ve şık arayüze sahip, interaktif bir kazı kazan simülasyon oyunu.

## ✨ Özellikler

### 🎬 Para Kazanma Sistemi
- Reklam izleme butonu ile para kazanma
- 5 saniye geri sayım
- Her reklamdan 50 TL ödül

### 🎫 Kazı Kazan Kartları
Beş farklı fiyat kategorisi:
- **100 TL** - Kazanma şansı %15
- **300 TL** - Kazanma şansı %10
- **600 TL** - Kazanma şansı %7
- **800 TL** - Kazanma şansı %5
- **10.000 TL** - Kazanma şansı %2

### 🎨 Kazı Kazan Mekaniği
- 3x3 grid (9 kapalı alan)
- Gerçekçi kazıma efekti
- 3 aynı rakamı tamamla ve kazan
- Yatay, dikey veya çapraz kazanma hattı
- Her kart için farklı kazanma oranları
- Ödül otomatik olarak bakiyeye eklenir

### 💰 Para Yönetimi
- Gerçek zamanlı bakiye gösterimi
- Otomatik bakiye güncelleme
- Yetersiz bakiye uyarısı
- Para kazanma animasyonları

### 💾 Veri Kalıcılığı
- LocalStorage ile otomatik veri kaydetme
- Sayfa yenilendiğinde veriler korunur
- Tarayıcı kapatılıp açıldığında bakiye kalır

### 🔄 Reset Özelliği
- Oyunu sıfırlama butonu
- Onay penceresi ile güvenli reset
- Tüm veriler silinir ve sıfırdan başlama

### 🎭 Arayüz Tasarımı
- Modern, şık ve gerçekçi tasarım
- Gerçek kazı kazan biletlerine benzer kartlar
- Altın, gümüş tonları ve yeşil renk paleti
- Responsive tasarım (mobil uyumlu)
- Smooth animasyonlar ve geçişler
- Gerçekçi kazıma efekti

## 🎮 Nasıl Oynanır?

1. **Para Kazan**: "Reklamı İzle" butonuna tıklayarak para kazanın
2. **Kart Al**: İstediğiniz fiyat aralığındaki kartı satın alın
3. **Kazı**: Kartın üzerindeki kapalı alanları tıklayarak kazıyın
4. **Kazan**: 3 aynı rakam yakalarsanız ödül sizin!
5. **Devam Et**: Kazandığınız para bakiyeye eklenir, döngü devam eder

## 🚀 Kurulum ve Çalıştırma

Kurulum gerektirmez! Basitçe `index.html` dosyasını tarayıcınızda açın.

```bash
# Dosyaları klonlayın veya indirin
git clone <repo-url>

# index.html'i tarayıcınızda açın
# veya live server kullanın
```

## 🛠️ Teknolojiler

- **HTML5** - Semantic markup
- **CSS3** - Modern styling, gradients, animations
- **Vanilla JavaScript** - ES6+ syntax
- **LocalStorage API** - Veri kalıcılığı
- **Responsive Design** - Mobil uyumlu tasarım

## 📱 Tarayıcı Desteği

Modern tarayıcıların tümünü destekler:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🎉 Geliştirici Notları

Oyun tamamen frontend teknolojileri ile geliştirilmiştir. Backend sunucu gerektirmez ve statik olarak host edilebilir.

### Kazanma Oranları
Her kart için önceden tanımlanmış kazanma oranları vardır. Ödüller kart fiyatının katları olarak hesaplanır:
- 100 TL kartı: 800 TL ödül (8x)
- 300 TL kartı: 2100 TL ödül (7x)
- 600 TL kartı: 3600 TL ödül (6x)
- 800 TL kartı: 5200 TL ödül (6.5x)
- 10.000 TL kartı: 50.000 TL ödül (5x)

Gerçekçi bir simülasyon için kazanma şansı fiyat arttıkça azalır.
