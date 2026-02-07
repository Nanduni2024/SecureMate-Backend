const express = require('express');
const router = express.Router();
const Scan = require('../models/Scan');

// Get all scans for a user
router.get('/user/:id', async (req, res) => {
    try {
        const scans = await Scan.find({ user_id: req.params.id }).sort({ created_at: -1 });
        res.json(scans);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get scan by ID
router.get('/:id', async (req, res) => {
    try {
        const scan = await Scan.findById(req.params.id);
        if (!scan) {
            return res.status(404).json({ msg: 'Scan not found' });
        }
        res.json(scan);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Scan not found' });
        }
        res.status(500).send('Server error');
    }
});

const axios = require('axios');

// Create a new scan
router.post('/', async (req, res) => {
    try {
        const { user_id, url } = req.body;

        if (!process.env.VIRUSTOTAL_API_KEY || process.env.VIRUSTOTAL_API_KEY === 'your_virustotal_api_key_here') {
            console.warn('VirusTotal API Key not configured. Using mock logic.');
            const threat_score = Math.floor(Math.random() * 100);
            const risk_level = threat_score > 75 ? 'dangerous' : threat_score > 40 ? 'warning' : 'safe';
            const ai_summary = `[MOCK] Analysis for ${url} completed. Detected risk level: ${risk_level}. Please configure VirusTotal API Key for real results.`;

            const newScan = new Scan({
                user_id,
                url,
                threat_score,
                risk_level,
                ai_summary
            });

            const scan = await newScan.save();
            return res.json(scan);
        }

        // 1. Submit URL for scanning
        const params = new URLSearchParams();
        params.append('url', url);

        const submitRes = await axios.post('https://www.virustotal.com/api/v3/urls', params, {
            headers: {
                'x-apikey': process.env.VIRUSTOTAL_API_KEY,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        const analysisId = submitRes.data.data.id;

        // 2. Get Analysis Results (with a small delay for free tier processing)
        // Note: For a production app, this should be handled asynchronously via webhooks or polling.
        // For simplicity, we'll wait a few seconds and then try to fetch.
        await new Promise(resolve => setTimeout(resolve, 3000));

        const resultRes = await axios.get(`https://www.virustotal.com/api/v3/analyses/${analysisId}`, {
            headers: {
                'x-apikey': process.env.VIRUSTOTAL_API_KEY
            }
        });

        const stats = resultRes.data.data.attributes.stats;
        const total = stats.harmless + stats.malicious + stats.suspicious + stats.undetected;
        const maliciousCount = stats.malicious + stats.suspicious;

        const threat_score = total > 0 ? Math.min(100, Math.round((maliciousCount / total) * 100 * 2)) : 0; // Weighted multiplier
        const risk_level = maliciousCount > 2 ? 'dangerous' : maliciousCount > 0 ? 'warning' : 'safe';

        const ai_summary = `VirusTotal analysis complete. Engines reporting: Malicious (${stats.malicious}), Suspicious (${stats.suspicious}), Harmless (${stats.harmless}), Undetected (${stats.undetected}). Total engines checked: ${total}. Overall assessment: ${risk_level.toUpperCase()}.`;

        const newScan = new Scan({
            user_id,
            url,
            threat_score,
            risk_level,
            ai_summary
        });

        const scan = await newScan.save();
        res.json(scan);

    } catch (err) {
        console.error('Scan Error:', err.response?.data || err.message);
        res.status(500).json({ msg: 'Scanning failed', error: err.message });
    }
});

module.exports = router;
