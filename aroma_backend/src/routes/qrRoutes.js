const express = require('express');
const QRCode = require('qrcode');

const router = express.Router();

// GET /api/qr?url=<menuUrl> — generate QR code as PNG data URL
router.get('/', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ message: 'URL query parameter is required.' });
    }

    // Generate QR as data URL (base64 PNG)
    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 512,
      margin: 2,
      color: {
        dark: '#C9A24B',  // Gold on dark — matches the brand
        light: '#0E0E10',
      },
      errorCorrectionLevel: 'H',
    });

    res.json({ qrCode: qrDataUrl, url });
  } catch (error) {
    console.error('Error generating QR code:', error);
    res.status(500).json({ message: 'Error generating QR code.' });
  }
});

// GET /api/qr/image?url=<menuUrl> — generate QR code as raw PNG image
router.get('/image', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ message: 'URL query parameter is required.' });
    }

    const qrBuffer = await QRCode.toBuffer(url, {
      width: 512,
      margin: 2,
      color: {
        dark: '#C9A24B',
        light: '#0E0E10',
      },
      errorCorrectionLevel: 'H',
    });

    res.set('Content-Type', 'image/png');
    res.set('Content-Disposition', 'attachment; filename="aroma-qr.png"');
    res.send(qrBuffer);
  } catch (error) {
    console.error('Error generating QR image:', error);
    res.status(500).json({ message: 'Error generating QR code.' });
  }
});

module.exports = router;
