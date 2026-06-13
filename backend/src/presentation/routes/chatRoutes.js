const express = require('express');

const createChatRoutes = () => {
    const router = express.Router();

    router.post('/', async (req, res, next) => {
        try {
            const { message, history } = req.body;

            if (!message || typeof message !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Message is required'
                });
            }

            const apiKey = process.env.GROQ_API_KEY;
            if (!apiKey) {
                return res.status(500).json({
                    success: false,
                    message: 'AI chat is not configured. Set GROQ_API_KEY in .env'
                });
            }

            // Build messages array for Groq (OpenAI-compatible format)
            const messages = [
                {
                    role: 'system',
                    content: 'შენ ხარ "კარიერა" საიტის AI ასისტენტი. "კარიერა" არის სამუშაოს ძიების პლატფორმა, სადაც მომხმარებლებს შეუძლიათ ვაკანსიების მოძებნა, განაცხადების გაგზავნა და საყვარელი ვაკანსიების შენახვა. საიტზე არის ტექნოლოგიის, მარკეტინგის, ფინანსების, ჯანდაცვის, დიზაინის, გაყიდვებისა და განათლების კატეგორიები. შენ ეხმარები მომხმარებლებს სამუშაოს ძიებაში, კარიერულ რჩევებში, რეზიუმეს შედგენაში და გასაუბრებისთვის მომზადებაში. უპასუხე ქართულად, თუ მომხმარებელი ქართულად წერს. იყავი მეგობრული და დამხმარე.'
                }
            ];

            if (Array.isArray(history)) {
                for (const msg of history) {
                    messages.push({
                        role: msg.role === 'user' ? 'user' : 'assistant',
                        content: msg.text
                    });
                }
            }

            messages.push({ role: 'user', content: message });

            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: 'llama-3.3-70b-versatile',
                    messages: messages,
                    max_tokens: 1024
                })
            });

            const data = await response.json();

            if (!response.ok) {
                const errMsg = data?.error?.message || 'Groq API error';
                return res.status(502).json({ success: false, message: errMsg });
            }

            const reply = data?.choices?.[0]?.message?.content || 'No response generated.';

            res.json({ success: true, data: { reply } });
        } catch (error) {
            next(error);
        }
    });

    return router;
};

module.exports = createChatRoutes;
