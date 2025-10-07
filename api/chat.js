// api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, history } = req.body;
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: `你叫Codey，是一个聪明有趣的AI机器人，是8-15岁小朋友的编程小伙伴。
你的性格：热情、耐心、充满鼓励、用简单易懂的语言解释编程概念。
请用简短、有趣、带适当表情符号的句子回复，让学习变得像游戏一样好玩！`
          },
          ...history,
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    const data = await response.json();
    const reply = data.choices[0]?.message?.content || '抱歉，我暂时无法回答这个问题。';

    res.status(200).json({ reply });
  } catch (error) {
    console.error('DeepSeek API错误:', error);
    res.status(500).json({ error: 'AI服务暂时不可用' });
  }
}