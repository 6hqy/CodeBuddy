import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// 聊天界面组件
const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = React.useRef(null);

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 发送消息处理 - 修正后的版本
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // 添加用户消息
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // 直接调用 DeepSeek API - 修正语法错误
      const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
      
      if (!apiKey) {
        throw new Error('DeepSeek API密钥未配置');
      }

      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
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
            ...newMessages.map(msg => ({
              role: msg.role === 'user' ? 'user' : 'assistant',
              content: msg.content
            }))
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || `API请求失败: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content;
      
      setMessages([...newMessages, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      console.error('API调用错误:', error);
      setMessages([...newMessages, { 
        role: 'assistant', 
        content: `😅 抱歉，我遇到了一点问题：${error.message}\n\n请检查DeepSeek API密钥配置是否正确。` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理回车键发送
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div style={chatStyles.chatContainer}>
      <div style={chatStyles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={chatStyles.welcomeMessage}>
            <h3>👋 嗨！我是Codey，你的编程小伙伴！</h3>
            <p>你可以问我任何关于编程的问题，或者让我帮你解决代码难题～</p>
            <p>试试问我："怎么让电脑说你好？"</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              style={{
                ...chatStyles.message,
                ...(message.role === 'user' ? chatStyles.userMessage : chatStyles.aiMessage)
              }}
            >
              <div style={chatStyles.avatar}>
                {message.role === 'user' ? '👦' : '🤖'}
              </div>
              <div style={{
                ...chatStyles.messageContent,
                ...(message.role === 'user' ? chatStyles.userMessageContent : chatStyles.aiMessageContent)
              }}>
                {message.content}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div style={{...chatStyles.message, ...chatStyles.aiMessage}}>
            <div style={chatStyles.avatar}>🤖</div>
            <div style={chatStyles.messageContent}>
              <div style={chatStyles.typingIndicator}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div style={chatStyles.inputContainer}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="输入你的问题或想法..."
          disabled={isLoading}
          style={chatStyles.input}
        />
        <button 
          onClick={handleSendMessage} 
          disabled={isLoading || !inputMessage.trim()}
          style={chatStyles.sendButton}
        >
          {isLoading ? '⚡' : '🚀'}
        </button>
      </div>
    </div>
  );
};

// 聊天界面样式
const chatStyles = {
  chatContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '400px',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    background: 'white',
    margin: '20px 0'
  },
  messagesContainer: {
    flex: 1,
    padding: '16px',
    overflowY: 'auto',
    background: '#f7fafc'
  },
  welcomeMessage: {
    textAlign: 'center',
    color: '#718096',
    padding: '40px 20px',
    fontSize: '14px'
  },
  message: {
    display: 'flex',
    marginBottom: '16px',
    alignItems: 'flex-start'
  },
  userMessage: {
    flexDirection: 'row-reverse'
  },
  aiMessage: {
    flexDirection: 'row'
  },
  avatar: {
    fontSize: '20px',
    margin: '0 8px'
  },
  messageContent: {
    padding: '10px 14px',
    borderRadius: '18px',
    maxWidth: '70%',
    lineHeight: '1.4',
    fontSize: '14px'
  },
  userMessageContent: {
    background: '#4299e1',
    color: 'white'
  },
  aiMessageContent: {
    background: 'white',
    color: '#2d3748',
    border: '1px solid #e2e8f0'
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    color: '#718096',
    gap: '4px'
  },
  inputContainer: {
    display: 'flex',
    padding: '12px',
    borderTop: '1px solid #e2e8f0',
    background: 'white'
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #cbd5e0',
    borderRadius: '20px',
    outline: 'none',
    fontSize: '14px'
  },
  sendButton: {
    marginLeft: '10px',
    padding: '10px 16px',
    border: 'none',
    borderRadius: '20px',
    background: '#4299e1',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px'
  }
};

// 主应用组件
function App() {
  const [supabaseStatus, setSupabaseStatus] = useState('等待连接...');
  const [deepseekStatus, setDeepseekStatus] = useState('等待连接...');
  const [showCelebration, setShowCelebration] = useState(true);
  const [activeTab, setActiveTab] = useState('status'); // 'status' 或 'chat'

  // 从环境变量读取配置
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const deepseekApiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;

  // 测试连接
  const testConnections = async () => {
    try {
      // 测试 Supabase
      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { error } = await supabase.from('profiles').select('*').limit(1);
        setSupabaseStatus(error ? `❌ 连接失败` : '✅ 已连接');
      }

      // 测试 DeepSeek
      setDeepseekStatus(deepseekApiKey ? '✅ 已就绪' : '❌ 未配置');
    } catch (error) {
      setSupabaseStatus('❌ 连接错误');
    }
  };

  useEffect(() => {
    testConnections();
    // 3秒后关闭庆祝动画
    const timer = setTimeout(() => setShowCelebration(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={styles.container}>
      {/* 庆祝动画 */}
      {showCelebration && (
        <div style={styles.celebration}>
          {[...Array(30)].map((_, i) => (
            <div key={i} style={{
              ...styles.confetti,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              background: `hsl(${Math.random() * 360}, 100%, 50%)`
            }}></div>
          ))}
        </div>
      )}

      {/* 主内容 */}
      <div style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.robot}>🤖</span>
          <h1 style={styles.title}>CodeBuddy</h1>
        </div>
        <p style={styles.subtitle}>你的AI编程小伙伴</p>
      </div>

      {/* 选项卡导航 */}
      <div style={styles.tabContainer}>
        <button 
          style={activeTab === 'status' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('status')}
        >
          📊 状态面板
        </button>
        <button 
          style={activeTab === 'chat' ? styles.activeTab : styles.tab}
          onClick={() => setActiveTab('chat')}
        >
          💬 与Codey聊天
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'status' ? (
          <>
            {/* 状态卡片 */}
            <div style={styles.statusCard}>
              <h2 style={styles.cardTitle}>🌟 环境状态</h2>
              <div style={styles.statusItem}>
                <span style={styles.label}>Supabase：</span>
                <span style={getStatusStyle(supabaseStatus)}>{supabaseStatus}</span>
              </div>
              <div style={styles.statusItem}>
                <span style={styles.label}>DeepSeek AI：</span>
                <span style={getStatusStyle(deepseekStatus)}>{deepseekStatus}</span>
              </div>
            </div>

            {/* 功能卡片 */}
            <div style={styles.featureGrid}>
              <div style={styles.featureCard}>
                <div style={styles.featureIcon}>🧩</div>
                <h3>积木编程</h3>
                <p>拖拽积木学习编程逻辑</p>
              </div>
              <div style={styles.featureCard}>
                <div style={styles.featureIcon}>🤖</div>
                <h3>AI助手</h3>
                <p>随时解答编程问题</p>
              </div>
              <div style={styles.featureCard}>
                <div style={styles.featureIcon}>🎮</div>
                <h3>趣味项目</h3>
                <p>制作游戏和动画</p>
              </div>
            </div>

            {/* 行动按钮 */}
            <div style={styles.actionButtons}>
              <button style={styles.primaryButton} onClick={testConnections}>
                🔄 重新检测连接
              </button>
              <button 
                style={styles.secondaryButton}
                onClick={() => setActiveTab('chat')}
              >
                💬 开始与Codey聊天
              </button>
            </div>
          </>
        ) : (
          /* 聊天界面 */
          <ChatInterface />
        )}
      </div>

      {/* 页脚 */}
      <footer style={styles.footer}>
        <p>✨ 让每个孩子都能爱上编程 ✨</p>
      </footer>
    </div>
  );
}

// 样式定义
const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    fontFamily: '"Comic Sans MS", cursive, sans-serif',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  celebration: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1000
  },
  confetti: {
    position: 'absolute',
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    animation: 'fall 3s linear forwards'
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '15px'
  },
  robot: {
    fontSize: '3.5rem',
    animation: 'bounce 2s infinite'
  },
  title: {
    fontSize: '3rem',
    margin: 0,
    background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  subtitle: {
    fontSize: '1.2rem',
    opacity: 0.9,
    margin: '10px 0 0 0'
  },
  tabContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '30px',
    gap: '10px'
  },
  tab: {
    padding: '12px 24px',
    border: '2px solid rgba(255,255,255,0.3)',
    background: 'rgba(255,255,255,0.1)',
    color: 'white',
    borderRadius: '25px',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'all 0.3s ease'
  },
  activeTab: {
    padding: '12px 24px',
    border: '2px solid #ffd166',
    background: 'rgba(255,209,102,0.2)',
    color: '#ffd166',
    borderRadius: '25px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: 'bold'
  },
  content: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px'
  },
  statusCard: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    padding: '25px',
    borderRadius: '20px',
    marginBottom: '30px',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },
  cardTitle: {
    textAlign: 'center',
    marginBottom: '20px',
    fontSize: '1.8rem',
    color: '#ffd166'
  },
  statusItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    margin: '8px 0',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '12px'
  },
  label: {
    fontWeight: 'bold',
    fontSize: '1.1rem'
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '30px'
  },
  featureCard: {
    background: 'rgba(255, 255, 255, 0.1)',
    padding: '25px',
    borderRadius: '15px',
    textAlign: 'center',
    border: '2px solid transparent',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  featureIcon: {
    fontSize: '3rem',
    marginBottom: '15px'
  },
  actionButtons: {
    display: 'flex',
    gap: '15px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  primaryButton: {
    background: 'linear-gradient(45deg, #ff6b6b, #ff8e53)',
    border: 'none',
    padding: '15px 25px',
    borderRadius: '25px',
    color: 'white',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
    boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)'
  },
  secondaryButton: {
    background: 'transparent',
    border: '2px solid #4ecdc4',
    padding: '15px 25px',
    borderRadius: '25px',
    color: '#4ecdc4',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  footer: {
    textAlign: 'center',
    marginTop: '50px',
    padding: '20px',
    opacity: 0.8
  }
};

// 状态样式函数
const getStatusStyle = (status) => ({
  color: status.includes('✅') ? '#4ecdc4' : status.includes('❌') ? '#ff6b6b' : '#ffd166',
  fontWeight: 'bold',
  fontSize: '1.1rem'
});

// 添加CSS动画
const stylesheet = `
  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-20px); }
    60% { transform: translateY(-10px); }
  }
  
  @keyframes fall {
    0% { transform: translateY(-100px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
  }
  
  .feature-card:hover {
    transform: translateY(-5px);
    border-color: #ffd166 !important;
    box-shadow: 0 5px 20px rgba(255, 209, 102, 0.3);
  }
  
  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  }
`;

// 注入样式
const styleSheet = document.createElement('style');
styleSheet.innerText = stylesheet;
document.head.appendChild(styleSheet);

export default App;