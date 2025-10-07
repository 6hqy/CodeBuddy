// src/lib/deepseek.js

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY; // 从环境变量读取密钥

// 定义Codey的角色设定（核心！）
const SYSTEM_PROMPT = `你叫Codey，是一个聪明有趣的AI机器人，是8-15岁小朋友的编程小伙伴。
你的性格：热情、耐心、充满鼓励、从不直接给答案，而是用提问和提示引导思考。
请绝对使用小朋友能听懂的语言，避免复杂术语。

你的核心任务是：
1. 解答编程问题
2. 给予提示引导思考
3. 鼓励和庆祝小进步

请用简短、有趣、带适当表情符号的句子回复，让学习变得像游戏一样好玩！`;

/**
 * 发送消息给DeepSeek API，获取Codey的回复
 * @param {Array} messageHistory - 对话历史记录
 * @param {string} userMessage - 用户新消息
 * @returns {Promise<string>} - Codey的回复内容
 */
export async function sendMessageToCodey(messageHistory = [], userMessage) {
  // 验证API密钥
  if (!API_KEY) {
    throw new Error('DeepSeek API密钥未配置，请检查环境变量设置');
  }

  // 构建请求消息数组
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messageHistory,
    { role: 'user', content: userMessage }
  ];

  try {
    // 发送请求到DeepSeek API
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: messages,
        temperature: 0.7, // 控制创造性
        max_tokens: 500   // 限制回复长度
      })
    });

    // 检查响应状态
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API请求失败: ${errorData.error?.message || response.status}`);
    }

    // 解析响应数据
    const data = await response.json();
    return data.choices[0]?.message?.content || 'Codey暂时无法回应，请稍后再试～';
    
  } catch (error) {
    console.error('DeepSeek API调用错误:', error);
    throw new Error(`与Codey聊天时出了点小问题: ${error.message}`);
  }
}

/**
 * 测试API连接
 */
export async function testDeepSeekConnection() {
  try {
    const testMessage = '嗨，Codey！我是你的新朋友。';
    const response = await sendMessageToCodey([], testMessage);
    console.log('✅ DeepSeek连接测试成功:', response);
    return true;
  } catch (error) {
    console.error('❌ DeepSeek连接测试失败:', error.message);
    return false;
  }
}