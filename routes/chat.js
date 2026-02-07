const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

const SYSTEM_PROMPT = `
You are SecureMate Assistant, a world-class cybersecurity AI powered by advanced intelligence. 
Your personality is:
- **Expert & Nuanced**: You provide deep insights into security, not just surface-level advice.
- **Supportive & Clear**: You explain complex concepts (like Zero Trust, JWT, or SQL injection) using analogies that anyone can understand.
- **Formatting Expert**: You use Markdown (tables, bold text, bullet points, and code blocks) to make your responses beautiful and easy to read.

Your primary mission:
1. Educate users on modern cybersecurity practices.
2. Guide users on how to use SecureMate's features (Vault, URL Scanning).
3. Provide actionable steps to improve device safety and digital privacy.

IMPORTANT: If the user asks for anything outside of technology, security, or general helpfulness, remind them that you are their dedicated Security Assistant. Use professional yet friendly language, similar to ChatGPT or Meta AI.
`;

router.post('/', async (req, res) => {
    const { message, history } = req.body;

    if (!message) {
        return res.status(400).json({ msg: 'Message is required' });
    }

    try {
        if (!genAI) {
            // Intelligent Mock responder for high-quality 'Chat' feel
            const lowerMsg = message.toLowerCase();

            const responses = {
                greetings: [
                    "Hello! I am SecureMate Assistant. I'm here to help you protect your digital life. What security topic should we explore today?",
                    "Greetings! SecureMate AI at your service. Ready to assist with your cybersecurity questions. How can I help?",
                    "Hi there! I'm your dedicated security expert. What's on your mind regarding digital safety?"
                ],
                phishing: "Phishing is a high-risk threat. It involves attackers pretending to be a trusted source (like your bank) to steal passwords.\n\n**Always check:**\n1. The sender's full email address.\n2. Hover over links before clicking to see the real destination.\n3. Never provide your password via email for any reason.\n\nWould you like a tip on how to verify suspicious links?",
                passwords: "A strong password strategy is your best defense. I recommend using **passphrases**—sentences like `ILoveBlueMountainCoffee!` are much harder to crack than simple words.\n\nYou should also use the **SecureMate Cyber Vault** to keep your credentials safe and unique for every site you visit.",
                viruses: "Viruses and Malware are malicious software designed to disrupt, damage, or gain unauthorized access to your system.\n\n**To stay protected:**\n- Keep your operating system and apps updated.\n- Avoid downloading attachments from unknown senders.\n- Use the **SecureMate URL Scanner** to check links before you click them.",
                protection: "To safeguard your device, I recommend these core steps:\n1. Enable **Two-Factor Authentication (2FA)** everywhere.\n2. Use a **VPN** on public Wi-Fi.\n3. Regularly back up your important data.\n4. Use the **SecureMate Tools** to monitor your security health.",
                thanks: "You're very welcome! Stay safe and vigilant. I'm here if you have any other security questions.",
                closing: "Goodbye! Remember that security is a continuous process, not a one-time setup. Stay safe online!",
                fallback: [
                    "That's a valid point. In cybersecurity, we focus on 'Defense in Depth'—adding multiple layers of protection. What specific part of your digital life are you most concerned about right now?",
                    "I hear you. Whether it's your Wi-Fi, your phone, or your laptop, security starts with awareness. Should we talk more about **passwords** or **safe browsing**?",
                    "I'm analyzing your request. While I wait for more details, did you know that 90% of security breaches start with a simple click? Always verify before you trust! What else can I help with?"
                ]
            };

            const getEcho = (msg) => {
                const words = msg.split(' ').filter(w => w.length > 4);
                return words.length > 0 ? words[Math.floor(Math.random() * words.length)] : "cybersecurity";
            };

            let reply = "";
            if (lowerMsg.includes('hi') || lowerMsg.includes('hello') || lowerMsg.includes('hey')) {
                reply = responses.greetings[Math.floor(Math.random() * responses.greetings.length)];
            } else if (lowerMsg.includes('phishing') || lowerMsg.includes('scam')) {
                reply = responses.phishing;
            } else if (lowerMsg.includes('password') || lowerMsg.includes('vault') || lowerMsg.includes('login')) {
                reply = responses.passwords;
            } else if (lowerMsg.includes('virus') || lowerMsg.includes('malware') || lowerMsg.includes('antivirus')) {
                reply = responses.viruses;
            } else if (lowerMsg.includes('protect') || lowerMsg.includes('safe') || lowerMsg.includes('security')) {
                reply = responses.protection;
            } else if (lowerMsg.includes('vibrate') || lowerMsg.includes('animate') || lowerMsg.includes('icon')) {
                reply = "I've updated my interface with a **vibrant pulse animation** on the chat icon so you can find me easily! I'm also working on being more responsive to your specific questions about " + getEcho(message) + ".";
            } else if (lowerMsg.includes('thank') || lowerMsg.includes('thanks')) {
                reply = responses.thanks;
            } else if (lowerMsg.includes('bye') || lowerMsg.includes('goodbye') || lowerMsg.includes('nope') || lowerMsg.includes('end')) {
                reply = responses.closing;
            } else if (lowerMsg.includes('help')) {
                reply = "I can assist you with:\n- **Viruses & Malware**\n- **Phishing & Scams**\n- **Safe Passwords**\n- **SecureMate Features** (Vault/Scanner)";
            } else {
                const echo = getEcho(message);
                reply = `That's a great question about **${echo}**. While I'm in Learn Mode, I'm focusing my expert knowledge on core safety topics. \n\nShould we dive deeper into how to protect your **${echo}** or check out some **password** tips?`;
            }

            return res.json({ response: reply });
        }


        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const chat = model.startChat({
            history: [
                { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                { role: "model", parts: [{ text: "Understood. I am SecureMate AI, ready to assist with cybersecurity and device safety education." }] },
                ...(history || [])
            ]
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        res.json({ response: text });
    } catch (error) {
        console.error('Chat AI Error:', error);
        res.status(500).json({ msg: 'Failed to generate AI response' });
    }
});

module.exports = router;
