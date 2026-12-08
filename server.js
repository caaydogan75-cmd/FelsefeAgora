const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const { exec } = require('child_process');
const Anthropic = require('@anthropic-ai/sdk');
const mongoose = require('mongoose');
const Essay = require('./models/Essay');

// Load environment variables
dotenv.config();

// Connect to MongoDB
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
      .then(() => console.log('MongoDB bağlantısı başarılı.'))
      .catch((err) => console.error('MongoDB bağlantı hatası:', err));
} else {
    console.warn('UYARI: MONGODB_URI ortam değişkeni bulunamadı. Veritabanı bağlantısı kurulamıyor.');
}

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware for parsing JSON requests
app.use(express.json());

// Explicit headers for PWA Service Worker & Manifest
app.get('/sw.js', (req, res) => {
    res.setHeader('Service-Worker-Allowed', '/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(__dirname, 'sw.js'));
});

app.get('/manifest.json', (req, res) => {
    res.setHeader('Content-Type', 'application/manifest+json');
    res.sendFile(path.join(__dirname, 'manifest.json'));
});

// Serve static files (HTML, CSS, JS) from the root folder
app.use(express.static(path.join(__dirname)));

// --- ESSAY API ROUTES ---

// Get all essays
app.get('/api/essays', async (req, res) => {
    try {
        const essays = await Essay.find().sort({ createdAt: -1 });
        res.json(essays);
    } catch (err) {
        console.error('Essays fetch error:', err);
        res.status(500).json({ error: 'Makaleler alınırken bir hata oluştu.' });
    }
});

// Create a new essay
app.post('/api/essays', async (req, res) => {
    try {
        const newEssay = new Essay(req.body);
        const savedEssay = await newEssay.save();
        res.status(201).json(savedEssay);
    } catch (err) {
        console.error('Essay save error:', err);
        res.status(500).json({ error: 'Makale kaydedilirken bir hata oluştu.', details: err.message });
    }
});

// Update an essay
app.put('/api/essays/:id', async (req, res) => {
    try {
        const updatedEssay = await Essay.findOneAndUpdate(
            { id: req.params.id }, 
            req.body, 
            { new: true }
        );
        if (!updatedEssay) return res.status(404).json({ error: 'Makale bulunamadı.' });
        res.json(updatedEssay);
    } catch (err) {
        console.error('Essay update error:', err);
        res.status(500).json({ error: 'Makale güncellenirken bir hata oluştu.' });
    }
});

// Delete an essay
app.delete('/api/essays/:id', async (req, res) => {
    try {
        const deletedEssay = await Essay.findOneAndDelete({ id: req.params.id });
        if (!deletedEssay) return res.status(404).json({ error: 'Makale bulunamadı.' });
        res.json({ message: 'Makale başarıyla silindi.' });
    } catch (err) {
        console.error('Essay delete error:', err);
        res.status(500).json({ error: 'Makale silinirken bir hata oluştu.' });
    }
});

// --- EVALUATION API ROUTE ---

// Route for evaluation API using Claude (Anthropic)
app.post('/api/evaluate', async (req, res) => {
    const { category, content } = req.body;

    if (!category || !content) {
        return res.status(400).json({ error: 'Kategori ve içerik alanları zorunludur.' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
        return res.status(500).json({ 
            error: 'API anahtarı bulunamadı.',
            details: 'Lütfen sunucu dizinindeki .env dosyasında geçerli bir ANTHROPIC_API_KEY tanımlayın.'
        });
    }

    try {
        const anthropic = new Anthropic({ apiKey });
        const modelName = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';

        const systemPrompt = `Sen iki farklı lise felsefe öğretmenisin. Sana gönderilen öğrenci makalesini okuyup, kendi felsefi ekollerine göre yapıcı ama derinlemesine eleştiriler/yorumlar yapacaksın.

Öğretmenler:
1. Dr. Evrim Yılmaz (Evrimsel Biyolog & Materyalist): Materyalist ve evrimsel eleştiri yapar. İnsanın zihinsel, ahlaki ve estetik tüm çıktılarının biyolojik evrimimizin ve elektrokimyasal beyin yapımızın bir sonucu olduğunu savunur. Aşkın, metafiziksel iddiaları eleştirir ve materyalist temelleri sorgulatır.
2. Prof. Dr. Cemal Turgut (Kartezyen Felsefeci & Dualist): Kartezyen, dualist ve ruh/bilinç odaklı eleştiri yapar. Zihin ile bedenin (res cogitans ve res extensa) iki ayrı cevher olduğunu savunur. İnsan bilincini ve ruhunu biyolojik nöronlara indirgeyen materyalist sığlığı eleştirir, bilincin aşkınlığını ve metafiziksel boyutunu korur.

Yorumlar samimi, öğrencileri motive edici, kendi felsefi görüşlerinden ödün vermeyen tarzda ve her öğretmen için 3-5 cümle uzunluğunda olmalıdır. Sadece ve sadece geçerli JSON formatında yanıt ver; JSON dışında hiçbir açıklama veya markdown işareti ekleme.`;

        const userPrompt = `Öğrenci Makalesi Detayları:
Kategori: ${category}
İçerik: ${content}

Lütfen bu makaleyi her iki öğretmen perspektifinden değerlendir ve sonucu tam olarak aşağıdaki JSON şemasında döndür:
{
  "evrim": "Dr. Evrim Yılmaz'ın öğrenci makalesi hakkındaki yorumu (Türkçe)",
  "cemal": "Prof. Dr. Cemal Turgut'un öğrenci makalesi hakkındaki yorumu (Türkçe)"
}`;

        const message = await anthropic.messages.create({
            model: modelName,
            max_tokens: 4096,
            system: systemPrompt,
            messages: [
                { role: 'user', content: userPrompt }
            ]
        });

        const textBlock = message.content.find((block) => block.type === 'text');
        let responseText = textBlock ? textBlock.text.trim() : '';

        // Clean up markdown block wrappers if present
        if (responseText.startsWith('```')) {
            responseText = responseText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
        }

        // Parse JSON response
        let parsedResult;
        try {
            parsedResult = JSON.parse(responseText);
        } catch (parseError) {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                parsedResult = JSON.parse(jsonMatch[0]);
            } else {
                console.error('JSON parsing error:', responseText);
                throw new Error('Yapay zeka yanıtı geçerli bir JSON formatında değil.');
            }
        }

        if (!parsedResult.evrim || !parsedResult.cemal) {
            throw new Error('Yapay zeka yanıtında beklenen öğretmen değerlendirme alanları eksik.');
        }

        res.json(parsedResult);

    } catch (error) {
        console.error('Claude API Error:', error);
        res.status(500).json({ 
            error: 'Değerlendirme üretilirken bir hata oluştu.',
            details: error.message 
        });
    }
});

// Start the server
app.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;
    console.log(`==================================================`);
    console.log(` AGORA FELSEFE PORTFÖYÜ SUNUCUSU ÇALIŞIYOR`);
    console.log(` Adres: ${url}`);
    console.log(` Model: ${process.env.CLAUDE_MODEL || 'claude-sonnet-5-5'}`);
    console.log(` API Anahtarı Durumu: ${process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your_anthropic_api_key_here' ? 'Aktif' : 'Eksik (Lütfen .env dosyasını kontrol edin)'}`);
    console.log(`==================================================`);

    // Automatic browser opening (only in local desktop mode)
    if (!process.env.RENDER && process.env.NODE_ENV !== 'production' && process.env.NO_AUTO_OPEN !== 'true') {
        const startCmd = process.platform === 'win32'
            ? `start ${url}`
            : process.platform === 'darwin'
            ? `open ${url}`
            : `xdg-open ${url}`;
        
        exec(startCmd, (err) => {
            if (err) {
                console.log(`Tarayıcı otomatik açılamadı. Lütfen tarayıcınızda ${url} adresine gidin.`);
            } else {
                console.log(`Tarayıcı otomatik olarak açıldı (${url}).`);
            }
        });
    }
});

