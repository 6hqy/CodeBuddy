// src/components/ChatInterface.jsx
import React, { useState, useRef, useEffect } from 'react';
import { sendMessageToCodey } from '../lib/deepseek';

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 发送消息处理
  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // 添加用户消息
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // 获取AI回复
      const aiResponse = await sendMessageToCodey(messages, userMessage);
      
      // 添加AI回复
      setMessages([...newMessages, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      // 添加错误消息
      setMessages([...newMessages, { 
        role: 'assistant', 
        content: `😅 抱歉，我遇到了一点问题：${error.message}` 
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
    <div style={styles.chatContainer}>
      <div style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={styles.welcomeMessage}>
            <h3>👋 嗨！我是Codey，你的编程小伙伴！</h3>
            <p>你可以问我任何关于编程的问题，或者让我帮你解决代码难题～</p>
            <p>试试问我："怎么让电脑说你好？"</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              style={{
                ...styles.message,
                ...(message.role === 'user' ? styles.userMessage : styles.aiMessage)
              }}
            >
              <div style={styles.avatar}>
                {message.role === 'user' ? '👦' : '🤖'}
              </div>
              <div style={styles.messageContent}>
                {message.content}
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div style={{...styles.message, ...styles.aiMessage}}>
            <div style={styles.avatar}>🤖</div>
            <div style={styles.messageContent}>
              <div style={styles.typingIndicator}>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputContainer}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="输入你的问题或想法..."
          disabled={isLoading}
          style={styles.input}
        />
        <button 
          onClick={handleSendMessage} 
          disabled={isLoading || !inputMessage.trim()}
          style={styles.sendButton}
        >
          {isLoading ? '⚡' : '🚀'}
        </button>
      </div>
    </div>
  );
};

// 样式定义
const styles = {
  chatContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '500px',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    overflow: 'hidden',
    background: 'white'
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
    padding: '40px 20px'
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
    fontSize: '24px',
    margin: '0 12px'
  },
  messageContent: {
    padding: '12px 16px',
    borderRadius: '18px',
    maxWidth: '70%',
    lineHeight: '1.4'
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
    padding: '16px',
    borderTop: '1px solid #e2e8f0',
    background: 'white'
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    border: '1px solid #cbd5e0',
    borderRadius: '20px',
    outline: 'none',
    fontSize: '16px'
  },
  sendButton: {
    marginLeft: '12px',
    padding: '12px 20px',
    border: 'none',
    borderRadius: '20px',
    background: '#4299e1',
    color: 'white',
    cursor: 'pointer',
    fontSize: '16px'
  }
};

export default ChatInterface;